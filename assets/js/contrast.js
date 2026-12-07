/* ContrastKit — WCAG 2.x contrast engine (pure, no DOM).
   Exact WCAG mathematics: sRGB channel linearisation, relative luminance
   L = 0.2126R + 0.7152G + 0.0722B, ratio (L1 + 0.05) / (L2 + 0.05).
   Works in the browser (window.ContrastKit) and in Node tests (module.exports). */
(function (root) {
  "use strict";

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function normaliseHex(input) {
    if (typeof input !== "string") return null;
    var s = input.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(s)) s = s.split("").map(function (c) { return c + c; }).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    return "#" + s.toUpperCase();
  }

  function hexToRgb(hex) {
    var n = normaliseHex(hex);
    if (!n) return null;
    return {
      r: parseInt(n.slice(1, 3), 16),
      g: parseInt(n.slice(3, 5), 16),
      b: parseInt(n.slice(5, 7), 16)
    };
  }

  function rgbToHex(r, g, b) {
    function p(v) { return clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0").toUpperCase(); }
    return "#" + p(r) + p(g) + p(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var l = (max + min) / 2, h = 0, s = 0;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s * 100, l: l * 100 };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
    if (s === 0) { var v = Math.round(l * 255); return { r: v, g: v, b: v }; }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    function hue(t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return {
      r: Math.round(hue(h + 1 / 3) * 255),
      g: Math.round(hue(h) * 255),
      b: Math.round(hue(h - 1 / 3) * 255)
    };
  }

  function hslToHex(h, s, l) {
    var c = hslToRgb(h, s, l);
    return rgbToHex(c.r, c.g, c.b);
  }

  function hexToHsl(hex) {
    var c = hexToRgb(hex);
    if (!c) return null;
    return rgbToHsl(c.r, c.g, c.b);
  }

  /* WCAG relative luminance: linearise each sRGB channel, then weight. */
  function linearise(v) {
    var c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(rgb) {
    return 0.2126 * linearise(rgb.r) + 0.7152 * linearise(rgb.g) + 0.0722 * linearise(rgb.b);
  }

  function contrastRatio(hexA, hexB) {
    var a = hexToRgb(hexA), b = hexToRgb(hexB);
    if (!a || !b) return null;
    var la = relativeLuminance(a), lb = relativeLuminance(b);
    var hi = Math.max(la, lb), lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  var LEVELS = {
    aaNormal: { label: "AA normal text", threshold: 4.5 },
    aaLarge: { label: "AA large text", threshold: 3 },
    aaaNormal: { label: "AAA normal text", threshold: 7 },
    aaaLarge: { label: "AAA large text", threshold: 4.5 },
    ui: { label: "UI components & graphics", threshold: 3 }
  };

  function verdicts(hexFg, hexBg) {
    var ratio = contrastRatio(hexFg, hexBg);
    if (ratio === null) return null;
    var out = { ratio: ratio };
    Object.keys(LEVELS).forEach(function (k) { out[k] = ratio >= LEVELS[k].threshold; });
    return out;
  }

  /* Fix my colour: step the HSL lightness of the colour being adjusted in
     fine 0.1-point steps, in BOTH directions, and return the NEAREST shade
     (smallest lightness change) whose real, rounded hex actually passes the
     target ratio against the fixed other colour. Hue and saturation are
     preserved. Returns null when no lightness-only shade can pass. */
  function fixColour(adjustHex, otherHex, target) {
    var hsl = hexToHsl(adjustHex);
    if (!hsl || contrastRatio(adjustHex, otherHex) === null) return null;
    if (contrastRatio(adjustHex, otherHex) >= target) {
      return { hex: normaliseHex(adjustHex), ratio: contrastRatio(adjustHex, otherHex), deltaL: 0 };
    }
    var best = null;
    for (var dir = -1; dir <= 1; dir += 2) {
      for (var step = 1; step <= 1000; step++) {
        var l = hsl.l + dir * step * 0.1;
        if (l < 0 || l > 100) break;
        var cand = hslToHex(hsl.h, hsl.s, l);
        var ratio = contrastRatio(cand, otherHex);
        if (ratio >= target) {
          if (!best || Math.abs(l - hsl.l) < Math.abs(best.deltaL)) {
            best = { hex: cand, ratio: ratio, deltaL: l - hsl.l };
          }
          break; /* first pass in this direction is the nearest in it */
        }
      }
    }
    return best;
  }

  /* Full pair matrix for a palette: every unique pair (i < j), symmetric. */
  function paletteMatrix(hexes) {
    var pairs = [];
    for (var i = 0; i < hexes.length; i++) {
      for (var j = i + 1; j < hexes.length; j++) {
        pairs.push({
          a: normaliseHex(hexes[i]), b: normaliseHex(hexes[j]),
          ratio: contrastRatio(hexes[i], hexes[j])
        });
      }
    }
    return pairs;
  }

  function worstPairs(hexes, limit) {
    return paletteMatrix(hexes)
      .slice()
      .sort(function (x, y) { return x.ratio - y.ratio; })
      .slice(0, limit || 3);
  }

  var api = {
    normaliseHex: normaliseHex, hexToRgb: hexToRgb, rgbToHex: rgbToHex,
    rgbToHsl: rgbToHsl, hslToRgb: hslToRgb, hslToHex: hslToHex, hexToHsl: hexToHsl,
    relativeLuminance: relativeLuminance, contrastRatio: contrastRatio,
    LEVELS: LEVELS, verdicts: verdicts, fixColour: fixColour,
    paletteMatrix: paletteMatrix, worstPairs: worstPairs
  };
  root.ContrastKit = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
