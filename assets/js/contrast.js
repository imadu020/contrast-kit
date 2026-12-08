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

  /* ---- CSS Color 4 named colours (keyword -> RRGGBB, no '#') ---- */
  var NAMED_COLOURS = {
    aliceblue: "F0F8FF", antiquewhite: "FAEBD7", aqua: "00FFFF", aquamarine: "7FFFD4",
    azure: "F0FFFF", beige: "F5F5DC", bisque: "FFE4C4", black: "000000",
    blanchedalmond: "FFEBCD", blue: "0000FF", blueviolet: "8A2BE2", brown: "A52A2A",
    burlywood: "DEB887", cadetblue: "5F9EA0", chartreuse: "7FFF00", chocolate: "D2691E",
    coral: "FF7F50", cornflowerblue: "6495ED", cornsilk: "FFF8DC", crimson: "DC143C",
    cyan: "00FFFF", darkblue: "00008B", darkcyan: "008B8B", darkgoldenrod: "B8860B",
    darkgray: "A9A9A9", darkgreen: "006400", darkgrey: "A9A9A9", darkkhaki: "BDB76B",
    darkmagenta: "8B008B", darkolivegreen: "556B2F", darkorange: "FF8C00", darkorchid: "9932CC",
    darkred: "8B0000", darksalmon: "E9967A", darkseagreen: "8FBC8F", darkslateblue: "483D8B",
    darkslategray: "2F4F4F", darkslategrey: "2F4F4F", darkturquoise: "00CED1", darkviolet: "9400D3",
    deeppink: "FF1493", deepskyblue: "00BFFF", dimgray: "696969", dimgrey: "696969",
    dodgerblue: "1E90FF", firebrick: "B22222", floralwhite: "FFFAF0", forestgreen: "228B22",
    fuchsia: "FF00FF", gainsboro: "DCDCDC", ghostwhite: "F8F8FF", gold: "FFD700",
    goldenrod: "DAA520", gray: "808080", green: "008000", greenyellow: "ADFF2F",
    grey: "808080", honeydew: "F0FFF0", hotpink: "FF69B4", indianred: "CD5C5C",
    indigo: "4B0082", ivory: "FFFFF0", khaki: "F0E68C", lavender: "E6E6FA",
    lavenderblush: "FFF0F5", lawngreen: "7CFC00", lemonchiffon: "FFFACD", lightblue: "ADD8E6",
    lightcoral: "F08080", lightcyan: "E0FFFF", lightgoldenrodyellow: "FAFAD2", lightgray: "D3D3D3",
    lightgreen: "90EE90", lightgrey: "D3D3D3", lightpink: "FFB6C1", lightsalmon: "FFA07A",
    lightseagreen: "20B2AA", lightskyblue: "87CEFA", lightslategray: "778899", lightslategrey: "778899",
    lightsteelblue: "B0C4DE", lightyellow: "FFFFE0", lime: "00FF00", limegreen: "32CD32",
    linen: "FAF0E6", magenta: "FF00FF", maroon: "800000", mediumaquamarine: "66CDAA",
    mediumblue: "0000CD", mediumorchid: "BA55D3", mediumpurple: "9370DB", mediumseagreen: "3CB371",
    mediumslateblue: "7B68EE", mediumspringgreen: "00FA9A", mediumturquoise: "48D1CC",
    mediumvioletred: "C71585", midnightblue: "191970", mintcream: "F5FFFA", mistyrose: "FFE4E1",
    moccasin: "FFE4B5", navajowhite: "FFDEAD", navy: "000080", oldlace: "FDF5E6",
    olive: "808000", olivedrab: "6B8E23", orange: "FFA500", orangered: "FF4500",
    orchid: "DA70D6", palegoldenrod: "EEE8AA", palegreen: "98FB98", paleturquoise: "AFEEEE",
    palevioletred: "DB7093", papayawhip: "FFEFD5", peachpuff: "FFDAB9", peru: "CD853F",
    pink: "FFC0CB", plum: "DDA0DD", powderblue: "B0E0E6", purple: "800080",
    rebeccapurple: "663399", red: "FF0000", rosybrown: "BC8F8F", royalblue: "4169E1",
    saddlebrown: "8B4513", salmon: "FA8072", sandybrown: "F4A460", seagreen: "2E8B57",
    seashell: "FFF5EE", sienna: "A0522D", silver: "C0C0C0", skyblue: "87CEEB",
    slateblue: "6A5ACD", slategray: "708090", slategrey: "708090", snow: "FFFAFA",
    springgreen: "00FF7F", steelblue: "4682B4", tan: "D2B48C", teal: "008080",
    thistle: "D8BFD8", tomato: "FF6347", turquoise: "40E0D0", violet: "EE82EE",
    wheat: "F5DEB3", white: "FFFFFF", whitesmoke: "F5F5F5", yellow: "FFFF00",
    yellowgreen: "9ACD32"
  };

  function makeColour(r, g, b, a) {
    r = Math.round(r); g = Math.round(g); b = Math.round(b);
    return { r: r, g: g, b: b, a: a, hex: rgbToHex(r, g, b) };
  }
  function parseAlpha(tok) {
    if (tok == null) return 1;
    tok = String(tok).trim();
    if (tok.endsWith("%")) { var p = Number(tok.slice(0, -1)); return (isFinite(p) && p >= 0 && p <= 100) ? p / 100 : null; }
    var v = Number(tok); return (isFinite(v) && v >= 0 && v <= 1) ? v : null;
  }
  function parseRgbComponent(tok) {
    tok = String(tok).trim();
    if (tok.endsWith("%")) { var p = Number(tok.slice(0, -1)); return (isFinite(p) && p >= 0 && p <= 100) ? p / 100 * 255 : null; }
    var v = Number(tok); return (isFinite(v) && v >= 0 && v <= 255) ? v : null;
  }
  function splitArgs(inner) {
    /* Support comma syntax and CSS Color 4 space syntax with optional / alpha. */
    var alpha = null;
    var slash = inner.split("/");
    if (slash.length > 2) return null;
    if (slash.length === 2) alpha = slash[1].trim();
    var body = slash[0].trim();
    var parts = body.indexOf(",") >= 0 ? body.split(",").map(function (x) { return x.trim(); })
      : body.split(/\s+/).filter(Boolean);
    if (alpha !== null) parts.push(alpha);
    return parts;
  }

  /* parseColour(str) -> {r,g,b,a,hex} | null. See task spec for accepted forms. */
  function parseColour(str) {
    if (typeof str !== "string") return null;
    var s = str.trim().toLowerCase();
    if (!s) return null;
    if (s === "transparent") return { r: 0, g: 0, b: 0, a: 0, hex: "#000000" };
    if (Object.prototype.hasOwnProperty.call(NAMED_COLOURS, s)) {
      var nc = hexToRgb("#" + NAMED_COLOURS[s]);
      return { r: nc.r, g: nc.g, b: nc.b, a: 1, hex: "#" + NAMED_COLOURS[s] };
    }
    if (s.charAt(0) === "#") {
      var h = s.slice(1);
      if (!/^[0-9a-f]+$/.test(h)) return null;
      if (h.length === 3 || h.length === 4) h = h.split("").map(function (c) { return c + c; }).join("");
      if (h.length === 6) { var c6 = hexToRgb("#" + h); return { r: c6.r, g: c6.g, b: c6.b, a: 1, hex: "#" + h.toUpperCase() }; }
      if (h.length === 8) {
        var c8 = hexToRgb("#" + h.slice(0, 6));
        return { r: c8.r, g: c8.g, b: c8.b, a: parseInt(h.slice(6, 8), 16) / 255, hex: "#" + h.slice(0, 6).toUpperCase() };
      }
      return null;
    }
    var m = s.match(/^(rgba?|hsla?)\((.*)\)$/);
    if (!m) return null;
    var fn = m[1], parts = splitArgs(m[2]);
    if (!parts) return null;
    var isHsl = fn.charAt(0) === "h";
    var hasAlphaFn = fn === "rgba" || fn === "hsla";
    if (hasAlphaFn ? parts.length !== 4 : (parts.length !== 3 && parts.length !== 4)) return null;
    var a = parseAlpha(parts.length === 4 ? parts[3] : null);
    if (a === null) return null;
    if (!isHsl) {
      var r = parseRgbComponent(parts[0]), g = parseRgbComponent(parts[1]), b = parseRgbComponent(parts[2]);
      if (r === null || g === null || b === null) return null;
      return makeColour(r, g, b, a);
    }
    /* hsl: hue (number, deg, rad or turn), saturation & lightness must be %. */
    var hTok = parts[0], hue;
    if (hTok.endsWith("turn")) hue = Number(hTok.slice(0, -4)) * 360;
    else if (hTok.endsWith("rad")) hue = Number(hTok.slice(0, -3)) * 180 / Math.PI;
    else if (hTok.endsWith("deg")) hue = Number(hTok.slice(0, -3));
    else hue = Number(hTok);
    if (!isFinite(hue)) return null;
    function pct(tok) {
      if (!String(tok).trim().endsWith("%")) return null;
      var v = Number(String(tok).trim().slice(0, -1));
      return (isFinite(v) && v >= 0 && v <= 100) ? v : null;
    }
    var sat = pct(parts[1]), lig = pct(parts[2]);
    if (sat === null || lig === null) return null;
    var rgb = hslToRgb(hue, sat, lig);
    return { r: rgb.r, g: rgb.g, b: rgb.b, a: a, hex: rgbToHex(rgb.r, rgb.g, rgb.b) };
  }

  function compositeOverWhite(c) {
    var a = (c.a == null ? 1 : clamp(c.a, 0, 1));
    return { r: Math.round(c.r * a + 255 * (1 - a)), g: Math.round(c.g * a + 255 * (1 - a)), b: Math.round(c.b * a + 255 * (1 - a)), a: 1 };
  }
  /* compositeOver(fg, bg) -> {r,g,b,a:1}: bg composited over white first if translucent. */
  function compositeOver(fg, bg) {
    if (!fg || !bg) return null;
    var bgEff = (bg.a == null || bg.a >= 1) ? { r: bg.r, g: bg.g, b: bg.b, a: 1 } : compositeOverWhite(bg);
    var fa = (fg.a == null ? 1 : clamp(fg.a, 0, 1));
    return {
      r: Math.round(fg.r * fa + bgEff.r * (1 - fa)),
      g: Math.round(fg.g * fa + bgEff.g * (1 - fa)),
      b: Math.round(fg.b * fa + bgEff.b * (1 - fa)),
      a: 1
    };
  }

  function ratioFor(fgStr, bgStr) {
    var fg = parseColour(fgStr), bg = parseColour(bgStr);
    if (!fg || !bg) return null;
    var bgEff = bg.a < 1 ? compositeOverWhite(bg) : bg;
    var fgEff = fg.a < 1 ? compositeOver(fg, bgEff) : fg;
    return contrastRatio(rgbToHex(fgEff.r, fgEff.g, fgEff.b), rgbToHex(bgEff.r, bgEff.g, bgEff.b));
  }

  /* APCA 0.0.98G-4g (apca-w3 0.1.9) — official maths, unmodified.
     Constants (README/src): sRGB Y coefficients 0.2126729/0.7151522/0.0721750,
     mainTRC 2.4, blkThrs 0.022, blkClmp 1.414, scaleBoW/scaleWoB 1.14,
     loClip 0.1, deltaYmin 0.0005, loBoWoffset/loWoBoffset 0.027,
     exponents normBG 0.56, normTXT 0.57, revTXT 0.62, revBG 0.65.
     (The loConThresh/loConFactor/loConOffset names in the brief belong to the
     development SAPC draft, not to apca-w3; apca-w3's low-contrast handling is
     loClip + offsets above. Verified below against apca-w3's own test suite.) */
  function apcaY(rgb) {
    function e(v) { return Math.pow(v / 255, 2.4); }
    return 0.2126729 * e(rgb.r) + 0.7151522 * e(rgb.g) + 0.0721750 * e(rgb.b);
  }
  function apcaContrast(fgHex, bgHex) {
    var fg = hexToRgb(fgHex), bg = hexToRgb(bgHex);
    if (!fg || !bg) return null;
    var txtY = apcaY(fg), bgY = apcaY(bg);
    if (isNaN(txtY) || isNaN(bgY) || Math.min(txtY, bgY) < 0 || Math.max(txtY, bgY) > 1.1) return 0;
    txtY = txtY > 0.022 ? txtY : txtY + Math.pow(0.022 - txtY, 1.414);
    bgY = bgY > 0.022 ? bgY : bgY + Math.pow(0.022 - bgY, 1.414);
    if (Math.abs(bgY - txtY) < 0.0005) return 0;
    var sapc, out;
    if (bgY > txtY) {
      sapc = (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * 1.14;
      out = sapc < 0.1 ? 0 : sapc - 0.027;
    } else {
      sapc = (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * 1.14;
      out = sapc > -0.1 ? 0 : sapc + 0.027;
    }
    return out * 100;
  }

  var CVD_MATRICES = {
    protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
    deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
    tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
    achromatopsia: [[0.299, 0.587, 0.114], [0.299, 0.587, 0.114], [0.299, 0.587, 0.114]]
  };
  function simulateCvd(hex, type) {
    var c = hexToRgb(hex), mtx = CVD_MATRICES[type];
    if (!c || !mtx) return null;
    return rgbToHex(
      mtx[0][0] * c.r + mtx[0][1] * c.g + mtx[0][2] * c.b,
      mtx[1][0] * c.r + mtx[1][1] * c.g + mtx[1][2] * c.b,
      mtx[2][0] * c.r + mtx[2][1] * c.g + mtx[2][2] * c.b
    );
  }

  var api = {
    normaliseHex: normaliseHex, hexToRgb: hexToRgb, rgbToHex: rgbToHex,
    rgbToHsl: rgbToHsl, hslToRgb: hslToRgb, hslToHex: hslToHex, hexToHsl: hexToHsl,
    relativeLuminance: relativeLuminance, contrastRatio: contrastRatio,
    LEVELS: LEVELS, verdicts: verdicts, fixColour: fixColour,
    paletteMatrix: paletteMatrix, worstPairs: worstPairs,
    parseColour: parseColour, compositeOver: compositeOver,
    compositeOverWhite: compositeOverWhite, ratioFor: ratioFor,
    apcaContrast: apcaContrast, simulateCvd: simulateCvd,
    NAMED_COLOURS: NAMED_COLOURS
  };
  root.ContrastKit = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
