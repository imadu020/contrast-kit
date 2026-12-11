/* ContrastKit — app wiring. Everything runs on this device: the colours you
   type are never sent anywhere. Saved palettes live in localStorage only. */
(function () {
  "use strict";
  var CK = window.ContrastKit;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!$("[data-panel='fg']")) return; /* tools live on the homepage only */

  var ERROR_TEXT = "That colour can't be read — try a hex like #2962FF, rgb(41,98,255), hsl(224,100%,58%) or a colour name like blue.";
  var WHITE = { r: 255, g: 255, b: 255 };

  /* ---------------- colour parsing helpers ----------------
     Prefer the engine's parseColour (hex 3/6/8-digit, rgb()/rgba(),
     hsl()/hsla(), named colours). Fall back to plain hex so the app still
     works if an older engine is ever served. */
  function parseInput(str) {
    if (typeof str !== "string") return null;
    if (CK && typeof CK.parseColour === "function") {
      var p = CK.parseColour(str);
      if (p) return { r: p.r, g: p.g, b: p.b, a: (typeof p.a === "number" ? p.a : 1), hex: p.hex };
      return null;
    }
    var n = CK.normaliseHex(str);
    if (!n) return null;
    var rgb = CK.hexToRgb(n);
    return { r: rgb.r, g: rgb.g, b: rgb.b, a: 1, hex: n };
  }

  function byteHex(v) { return ("0" + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2).toUpperCase(); }
  /* Canonical display hex: 6-digit, or 8-digit when the colour has alpha. */
  function displayHex(p) {
    var h = "#" + byteHex(p.r) + byteHex(p.g) + byteHex(p.b);
    if (p.a < 1) h += byteHex(p.a * 255);
    return h;
  }
  function opaqueHex(p) { return CK.rgbToHex(p.r, p.g, p.b); }
  /* String form ratioFor can re-parse (keeps alpha). */
  function colourString(p) {
    return p.a < 1 ? "rgba(" + p.r + "," + p.g + "," + p.b + "," + p.a + ")" : opaqueHex(p);
  }
  function compositeOver(front, back) {
    var a = front.a;
    return {
      r: Math.round(front.r * a + back.r * (1 - a)),
      g: Math.round(front.g * a + back.g * (1 - a)),
      b: Math.round(front.b * a + back.b * (1 - a))
    };
  }

  /* ---------------- pair checker ---------------- */
  var state = {
    fg: "#777777", bg: "#FFFFFF",
    parsed: { fg: parseInput("#777777"), bg: parseInput("#FFFFFF") },
    valid: { fg: true, bg: true }
  };
  var lastVerdicts = null; /* verdicts for the effective colours */
  var lastEff = null;      /* {fg, bg} effective (composited) hexes */

  /* Effective colours: background composited over white, text composited
     over that background — what a visitor actually sees. */
  function effective() {
    var bgRgb = compositeOver(state.parsed.bg, WHITE);
    var fgRgb = compositeOver(state.parsed.fg, bgRgb);
    return { fg: CK.rgbToHex(fgRgb.r, fgRgb.g, fgRgb.b), bg: CK.rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b) };
  }

  function verdictsFor(eff) {
    var ratio = null;
    if (CK && typeof CK.ratioFor === "function") {
      ratio = CK.ratioFor(colourString(state.parsed.fg), colourString(state.parsed.bg));
    }
    if (typeof ratio !== "number" || !isFinite(ratio)) ratio = CK.contrastRatio(eff.fg, eff.bg);
    if (ratio === null) return null;
    var levels = CK.LEVELS || {
      aaNormal: { threshold: 4.5 }, aaLarge: { threshold: 3 },
      aaaNormal: { threshold: 7 }, aaaLarge: { threshold: 4.5 }, ui: { threshold: 3 }
    };
    var out = { ratio: ratio };
    Object.keys(levels).forEach(function (k) { out[k] = ratio >= levels[k].threshold; });
    return out;
  }

  function panelEls(which) {
    var root = $("[data-panel='" + which + "']");
    return {
      root: root,
      picker: $("[data-picker]", root),
      hex: $("[data-hex]", root),
      swatch: $("[data-swatch]", root),
      h: $("[data-hsl='h']", root), s: $("[data-hsl='s']", root), l: $("[data-hsl='l']", root),
      hv: $("[data-hsl-val='h']", root), sv: $("[data-hsl-val='s']", root), lv: $("[data-hsl-val='l']", root)
    };
  }

  function syncPanel(which) {
    var p = state.parsed[which], els = panelEls(which), hsl = CK.hexToHsl(opaqueHex(p));
    els.picker.value = opaqueHex(p);
    if (document.activeElement !== els.hex) els.hex.value = displayHex(p);
    els.swatch.style.background = "rgba(" + p.r + "," + p.g + "," + p.b + "," + p.a + ")";
    els.h.value = Math.round(hsl.h); els.s.value = Math.round(hsl.s); els.l.value = Math.round(hsl.l);
    els.hv.textContent = Math.round(hsl.h) + "°";
    els.sv.textContent = Math.round(hsl.s) + "%";
    els.lv.textContent = Math.round(hsl.l) + "%";
  }

  /* ---------------- invalid-input truthfulness ---------------- */
  function staleEls() {
    var els = [];
    var pv = $("[data-preview]"); if (pv) els.push(pv);
    var b = $("[data-badge]"); if (b && b.parentNode) els.push(b.parentNode);
    var r = $("[data-ratio]"); if (r && r.parentNode) els.push(r.parentNode);
    var sec = $("#pair-checker"); if (sec) els.push(sec);
    return els;
  }
  function setStale(on) {
    staleEls().forEach(function (el) { el.classList.toggle("is-stale", on); });
  }
  function errorEl(which) { return document.getElementById(which + "-error"); }
  function showError(which) {
    var els = panelEls(which);
    els.hex.setAttribute("aria-invalid", "true");
    els.hex.classList.add("invalid");
    var err = errorEl(which);
    if (err) { err.textContent = ERROR_TEXT; err.removeAttribute("hidden"); }
  }
  function clearError(which) {
    var els = panelEls(which);
    els.hex.removeAttribute("aria-invalid");
    els.hex.classList.remove("invalid");
    var err = errorEl(which);
    if (err) err.setAttribute("hidden", "");
  }
  function applyInvalid(which) {
    state.valid[which] = false;
    showError(which);
    setStale(true);
    var live = $("#verdict-live");
    if (live) live.textContent = "Enter a valid colour to see the result.";
  }

  function setParsed(which, p) {
    state.parsed[which] = p;
    state[which] = opaqueHex(p);
    state.valid[which] = true;
    clearError(which);
    syncPanel(which);
    renderPair();
    return true;
  }

  function setColour(which, hex) {
    var p = parseInput(hex);
    if (!p) return false;
    return setParsed(which, p);
  }

  function setPair(fgHex, bgHex) {
    var f = parseInput(fgHex), b = parseInput(bgHex);
    if (!f || !b) return false;
    state.parsed.fg = f; state.parsed.bg = b;
    state.fg = opaqueHex(f); state.bg = opaqueHex(b);
    state.valid.fg = state.valid.bg = true;
    clearError("fg"); clearError("bg");
    syncPanel("fg"); syncPanel("bg");
    renderPair();
    return true;
  }

  function badge(key, pass) {
    var el = $("[data-badge='" + key + "']");
    if (!el) return;
    el.classList.toggle("pass", pass);
    el.classList.toggle("fail", !pass);
    el.querySelector("[data-badge-state]").textContent = pass ? "PASS" : "FAIL";
  }

  function pf(b) { return b ? "pass" : "fail"; }
  function yn(b) { return b ? "PASS" : "FAIL"; }

  function announce(v) {
    var live = $("#verdict-live");
    if (!live) return;
    live.textContent = v.ratio.toFixed(2) + " to 1. " +
      "AA normal " + pf(v.aaNormal) + ", AA large " + pf(v.aaLarge) +
      ", AAA normal " + pf(v.aaaNormal) + ", AAA large " + pf(v.aaaLarge) +
      ", UI components " + pf(v.ui) + ".";
  }

  function updateUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      params.set("fg", displayHex(state.parsed.fg));
      params.set("bg", displayHex(state.parsed.bg));
      window.history.replaceState(null, "", window.location.pathname + "?" + params.toString() + window.location.hash);
    } catch (e) { /* history unavailable — the checker still works */ }
  }

  function renderPair() {
    if (!state.valid.fg || !state.valid.bg) { setStale(true); return; }
    setStale(false);
    var eff = effective();
    var v = verdictsFor(eff);
    if (!v) return;
    lastVerdicts = v; lastEff = eff;
    $("[data-ratio]").textContent = v.ratio.toFixed(2) + ":1";
    badge("aaNormal", v.aaNormal); badge("aaLarge", v.aaLarge);
    badge("aaaNormal", v.aaaNormal); badge("aaaLarge", v.aaaLarge); badge("ui", v.ui);
    var prev = $("[data-preview]");
    prev.style.background = eff.bg;
    prev.style.color = eff.fg;
    $("[data-preview-fg]").textContent = eff.fg + (state.parsed.fg.a < 1 ? " (over the other colour)" : "");
    $("[data-preview-bg]").textContent = eff.bg + (state.parsed.bg.a < 1 ? " (over white)" : "");
    announce(v);
    updateUrl();
    renderApca(eff);
    renderCvd(eff);
    renderFix(); /* keep any fix result honest against the current pair */
  }

  /* ---------------- APCA (WCAG 3 draft) display ---------------- */
  function apcaNote(abs) {
    if (abs >= 90) return "comfortable for body text";
    if (abs >= 75) return "fine for body text";
    if (abs >= 60) return "okay for large or fluent text, not small body text";
    if (abs >= 45) return "large headlines only";
    if (abs >= 30) return "spot text only — hard to read";
    return "not readable as text";
  }
  function renderApca(eff) {
    var box = $("#apca-box");
    if (!box) return;
    if (!CK || typeof CK.apcaContrast !== "function") { box.setAttribute("hidden", ""); return; }
    var lc = null;
    try { lc = CK.apcaContrast(eff.fg, eff.bg); } catch (e) { lc = null; }
    if (typeof lc !== "number" || !isFinite(lc)) { box.setAttribute("hidden", ""); return; }
    box.removeAttribute("hidden");
    var val = $("#apca-value"), note = $("#apca-note");
    if (val) val.textContent = "Lc " + (lc >= 0 ? "+" : "−") + Math.abs(Math.round(lc));
    if (note) note.textContent = apcaNote(Math.abs(lc)) + ".";
  }

  /* ---------------- colour-vision-deficiency preview ---------------- */
  var CVD_TYPES = [
    ["protanopia", "Protanopia"], ["deuteranopia", "Deuteranopia"],
    ["tritanopia", "Tritanopia"], ["achromatopsia", "Achromatopsia"]
  ];
  function renderCvd(eff) {
    var strip = $("#cvd-strip");
    if (!strip) return;
    if (!CK || typeof CK.simulateCvd !== "function") { strip.setAttribute("hidden", ""); return; }
    var html = "";
    CVD_TYPES.forEach(function (t) {
      var sf = null, sb = null;
      try { sf = CK.simulateCvd(eff.fg, t[0]); sb = CK.simulateCvd(eff.bg, t[0]); } catch (e) { /* skip tile */ }
      if (!sf || !sb) return;
      html += '<div class="cvd-tile"><span class="cvd-sample" style="color:' + sf + ";background:" + sb + '">Aa</span>' +
        '<span class="cvd-label">' + t[1] + '</span>' +
        '<span class="cvd-hexes">' + sf + " on " + sb + "</span></div>";
    });
    if (!html) { strip.setAttribute("hidden", ""); return; }
    strip.removeAttribute("hidden");
    strip.innerHTML = html +
      '<p class="small cvd-note">Simulated view only — ratios are calculated on the real colours, not the simulated ones.</p>';
  }

  ["fg", "bg"].forEach(function (which) {
    var els = panelEls(which);
    els.hex.removeAttribute("maxlength"); /* rgb()/hsl()/named colours need room */
    els.picker.addEventListener("input", function () { setColour(which, els.picker.value); });
    els.hex.addEventListener("input", function () {
      var p = parseInput(els.hex.value);
      if (!p) { applyInvalid(which); return; }
      setParsed(which, p);
    });
    els.hex.addEventListener("blur", function () { if (state.valid[which]) syncPanel(which); });
    ["h", "s", "l"].forEach(function (ch) {
      els[ch].addEventListener("input", function () {
        var hsl = CK.hexToHsl(opaqueHex(state.parsed[which]));
        hsl[ch] = parseFloat(els[ch].value);
        var rgb = CK.hslToRgb(hsl.h, hsl.s, hsl.l);
        setParsed(which, { r: rgb.r, g: rgb.g, b: rgb.b, a: state.parsed[which].a, hex: null });
      });
    });
  });

  $("[data-swap]").addEventListener("click", function () {
    var tp = state.parsed.fg; state.parsed.fg = state.parsed.bg; state.parsed.bg = tp;
    var t = state.fg; state.fg = state.bg; state.bg = t;
    var tv = state.valid.fg; state.valid.fg = state.valid.bg; state.valid.bg = tv;
    if (state.valid.fg) clearError("fg"); else showError("fg");
    if (state.valid.bg) clearError("bg"); else showError("bg");
    syncPanel("fg"); syncPanel("bg"); renderPair();
  });

  /* ---------------- preview size / weight ---------------- */
  var pvSize = $("#pv-size"), pvBold = $("#pv-bold"), pvNote = $("#pv-large-note");
  function updatePreviewControls() {
    var prev = $("[data-preview]");
    if (!prev) return;
    var normal = $(".pv-normal", prev), large = $(".pv-large", prev);
    var size = pvSize ? parseFloat(pvSize.value) : 16;
    if (!isFinite(size)) size = 16;
    var bold = pvBold ? !!pvBold.checked : false;
    if (normal) normal.style.fontSize = size + "px";
    [normal, large].forEach(function (el) { if (el) el.style.fontWeight = bold ? "700" : ""; });
    if (pvNote) {
      var isLarge = size >= 24 || (size >= 18.66 && bold);
      pvNote.textContent = isLarge
        ? ("At " + size + "px" + (bold ? " bold" : "") + " the sample counts as WCAG large text — read the AA large and AAA large badges for it.")
        : ("At " + size + "px" + (bold ? " bold" : "") + " the sample is normal text — read the AA normal and AAA normal badges for it.");
    }
  }
  if (pvSize) pvSize.addEventListener("input", updatePreviewControls);
  if (pvBold) pvBold.addEventListener("change", updatePreviewControls);

  /* ---------------- copy buttons ---------------- */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var orig = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", orig);
      btn.textContent = "Copied";
      setTimeout(function () { btn.textContent = orig; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* clipboard unavailable */ }
      ta.remove(); done();
    }
  }
  var copyLinkBtn = $("#copy-link"), copyResultBtn = $("#copy-result");
  if (copyLinkBtn) copyLinkBtn.addEventListener("click", function () { copyText(window.location.href, copyLinkBtn); });
  if (copyResultBtn) copyResultBtn.addEventListener("click", function () {
    if (!lastVerdicts || !lastEff) return;
    copyText(lastEff.fg + " on " + lastEff.bg + ": " + lastVerdicts.ratio.toFixed(2) + ":1 — " +
      "AA normal " + yn(lastVerdicts.aaNormal) + ", AA large " + yn(lastVerdicts.aaLarge) +
      ", AAA normal " + yn(lastVerdicts.aaaNormal) + ", AAA large " + yn(lastVerdicts.aaaLarge) +
      ", UI " + yn(lastVerdicts.ui), copyResultBtn);
  });

  /* ---------------- fix my colour ---------------- */
  function renderFix() {
    var box = $("[data-fix-result]");
    if (!state.valid.fg || !state.valid.bg) { box.innerHTML = ""; return; }
    var target = parseFloat($("[data-fix-level]").value);
    var eff = effective();
    var fgFix = CK.fixColour(eff.fg, eff.bg, target);
    var bgFix = CK.fixColour(eff.bg, eff.fg, target);
    if (!fgFix && !bgFix) {
      box.innerHTML = "<p>No lightness-only shade of either colour reaches " + target +
        ":1 against the other — change the hue or saturation as well, or pick a lower level.</p>";
      return;
    }
    var rows = [["fg", "Text colour", fgFix], ["bg", "Background colour", bgFix]];
    /* Smaller lightness change first — that is the fix most people want. */
    rows.sort(function (a, b) {
      var da = a[2] ? Math.abs(a[2].deltaL) : Infinity;
      var db = b[2] ? Math.abs(b[2].deltaL) : Infinity;
      return da - db;
    });
    var fixCount = rows.filter(function (r) { return !!r[2]; }).length;
    var html = "";
    rows.forEach(function (row, idx) {
      if (!row[2]) {
        html += "<p><strong>" + row[1] + ":</strong> no lightness-only fix reaches " + target + ":1.</p>";
        return;
      }
      var smallest = (fixCount > 1 && idx === 0) ? " <em>(smallest change)</em>" : "";
      html += '<div class="fix-row"><span class="fix-swatch" style="background:' + row[2].hex + '"></span>' +
        "<p><strong>" + row[1] + ":</strong> " + row[2].hex + " — ratio " + row[2].ratio.toFixed(2) +
        ":1 (lightness moved " + (row[2].deltaL === 0 ? "not at all — it already passes" :
          Math.abs(row[2].deltaL).toFixed(1) + " points " + (row[2].deltaL < 0 ? "darker" : "lighter")) + ")." + smallest + "</p>";
      if (row[2].deltaL === 0) {
        html += "<p class='small'>Already passes — no change needed</p>";
      } else {
        html += '<button type="button" class="btn ghost list-btn" data-apply-fix="' + row[0] + '" data-fix-hex="' + row[2].hex + '">Use ' + row[2].hex + "</button>";
      }
      html += "</div>";
    });
    box.innerHTML = html;
    $$("[data-apply-fix]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        setColour(btn.getAttribute("data-apply-fix"), btn.getAttribute("data-fix-hex"));
      });
    });
  }
  $("[data-fix-level]").addEventListener("change", renderFix);

  /* ---------------- palette matrix ---------------- */
  var palette = ["#2962FF", "#777777", "#FFFFFF", "#111111"];
  var MAXC = 8;

  function renderPaletteChips() {
    var wrap = $("[data-palette-chips]");
    wrap.innerHTML = palette.map(function (hex, i) {
      return '<span class="chip pal-chip"><span class="pal-swatch" style="background:' + hex + '"></span>' +
        '<span class="chip-word">' + hex + '</span>' +
        '<button type="button" class="chip-remove" data-remove-colour="' + i + '" aria-label="Remove ' + hex + '">×</button></span>';
    }).join("");
    $$("[data-remove-colour]", wrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        palette.splice(parseInt(btn.getAttribute("data-remove-colour"), 10), 1);
        renderMatrix();
      });
    });
  }

  function cellClass(ratio) {
    if (ratio >= 7) return "cell-aaa";
    if (ratio >= 4.5) return "cell-aa";
    if (ratio >= 3) return "cell-large";
    return "cell-fail";
  }

  function renderMatrix() {
    renderPaletteChips();
    var table = $("[data-matrix]");
    if (palette.length < 2) {
      table.innerHTML = "<p>Add at least two colours to see the matrix.</p>";
      $("[data-worst]").innerHTML = "";
      return;
    }
    var html = '<table class="data matrix"><thead><tr><th></th>' +
      palette.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>";
    palette.forEach(function (a, i) {
      html += "<tr><th>" + a + "</th>";
      palette.forEach(function (b, j) {
        if (i === j) { html += '<td class="cell-self">—</td>'; return; }
        var r = CK.contrastRatio(a, b);
        html += '<td class="' + cellClass(r) + '" data-cell-pair data-cell-fg="' + a + '" data-cell-bg="' + b +
          '" tabindex="0" role="button" title="Check this pair" aria-label="Check this pair: ' + a + " on " + b + '">' + r.toFixed(2) + "</td>";
      });
      html += "</tr>";
    });
    table.innerHTML = html + "</tbody></table>";
    $$("[data-cell-pair]", table).forEach(function (cell) {
      function load() {
        if (!setPair(cell.getAttribute("data-cell-fg"), cell.getAttribute("data-cell-bg"))) return;
        var target = $("#pair-checker") || $("[data-panel='fg']");
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      cell.addEventListener("click", load);
      cell.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); load(); }
      });
    });
    var worst = CK.worstPairs(palette, 3);
    $("[data-worst]").innerHTML = "<h3>Worst pairs — fix these first</h3><ul class='notes'>" +
      worst.map(function (p) {
        var v = CK.verdicts(p.a, p.b);
        var level = v.aaNormal ? "passes AA normal" : (v.aaLarge ? "only passes AA large text / UI (3:1)" : "fails every WCAG level");
        return "<li><strong>" + p.a + " on " + p.b + "</strong> — " + p.ratio.toFixed(2) + ":1, " + level + ".</li>";
      }).join("") + "</ul>";
  }

  function addColours(list) {
    var added = 0;
    list.forEach(function (raw) {
      var n = CK.normaliseHex(raw);
      if (n && palette.indexOf(n) === -1 && palette.length < MAXC) { palette.push(n); added++; }
    });
    return added;
  }

  /* Longest-first extraction: 8-digit RGBA forms (with and without #) are
     matched BEFORE 6- and 3-digit forms, so #12345678 is read as ONE colour
     and never corrupted into #345678. Functional rgb()/hsl() values too.
     Alpha colours are composited over white for the matrix. */
  function extractColours(raw) {
    var re = /rgba?\([^)]*\)|hsla?\([^)]*\)|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|\b[0-9a-fA-F]{8}\b|\b[0-9a-fA-F]{6}\b/g;
    var found = raw.match(re) || [];
    var hexes = [], alphaCount = 0;
    found.forEach(function (tok) {
      var p = parseInput(tok);
      if (!p) return;
      if (p.a < 1) {
        alphaCount++;
        var c = compositeOver(p, WHITE);
        p = { r: c.r, g: c.g, b: c.b, a: 1, hex: null };
      }
      var hex = opaqueHex(p);
      if (hexes.indexOf(hex) === -1) hexes.push(hex);
    });
    return { hexes: hexes, alphaCount: alphaCount, found: found.length };
  }

  $("[data-palette-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var raw = $("[data-palette-input]").value;
    var ex = extractColours(raw);
    var note = $("[data-palette-note]");
    if (!ex.hexes.length) { note.textContent = "No colours found in that text. Paste values like #2962FF."; return; }
    var added = addColours(ex.hexes);
    var msg = added ? ("Added " + added + " colour" + (added === 1 ? "" : "s") + ". The palette holds " + palette.length + " of " + MAXC + ".")
      : "Nothing new added — duplicates are skipped and the palette caps at " + MAXC + " colours.";
    if (ex.alphaCount) {
      msg += " " + ex.alphaCount + " colour" + (ex.alphaCount === 1 ? " was" : "s were") + " read over white (it had transparency).";
    }
    note.textContent = msg;
    $("[data-palette-input]").value = "";
    renderMatrix();
  });

  $("[data-add-pair]").addEventListener("click", function () {
    var eff = effective();
    addColours([eff.fg, eff.bg]);
    renderMatrix();
    $("[data-palette-note]").textContent = "Pair colours added — the palette holds " + palette.length + " of " + MAXC + ".";
  });

  /* ---------------- report export ---------------- */
  function reportLine(a, b, v) {
    return a + " on " + b + ": " + v.ratio.toFixed(2) + ":1" +
      " | AA normal (4.5) " + yn(v.aaNormal) +
      " | AA large (3) " + yn(v.aaLarge) +
      " | AAA normal (7) " + yn(v.aaaNormal) +
      " | AAA large (4.5) " + yn(v.aaaLarge) +
      " | UI components (3) " + yn(v.ui);
  }

  function buildReport() {
    var lines = ["ContrastKit — WCAG contrast report", "Generated " + new Date().toISOString().slice(0, 10), ""];
    /* The pair checker comes first — it is the pair the visitor just checked. */
    var eff = effective();
    var pv = verdictsFor(eff);
    lines.push("Pair checker");
    if (pv) lines.push(reportLine(eff.fg, eff.bg, pv));
    lines.push("");
    if (palette.length >= 2) {
      lines.push("Palette pairs", "Palette: " + palette.join(", "), "");
      CK.paletteMatrix(palette).forEach(function (p) {
        lines.push(reportLine(p.a, p.b, CK.verdicts(p.a, p.b)));
      });
      lines.push("");
    }
    lines.push("Thresholds per WCAG 2.x: AA normal text 4.5:1, AA large text 3:1,",
      "AAA normal text 7:1, AAA large text 4.5:1, UI components and graphics 3:1.",
      "Automated contrast checks cover colour only — accessibility is more than contrast.");
    return lines.join("\n");
  }

  $("[data-export]").addEventListener("click", function () {
    var blob = new Blob([buildReport()], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "contrastkit-report.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    if (window.noteGenuineDownload) window.noteGenuineDownload();
  });


  /* ---------------- eyedropper (feature-detected, honest when absent) ---------------- */
  if ("EyeDropper" in window) {
    $$("[data-eyedropper]").forEach(function (btn) {
      btn.removeAttribute("hidden");
      btn.addEventListener("click", function () {
        var which = btn.getAttribute("data-eyedropper");
        new window.EyeDropper().open().then(function (result) {
          if (result && result.sRGBHex) setColour(which, result.sRGBHex);
        }).catch(function () { /* visitor cancelled — nothing changes */ });
      });
    });
  }

  /* ---------------- palette CSV + CSS variables export ---------------- */
  var csvBtn = $("[data-export-csv]");
  if (csvBtn) csvBtn.addEventListener("click", function () {
    var note = $("[data-palette-note]");
    if (palette.length < 2) { if (note) note.textContent = "Add at least two colours before exporting."; return; }
    var lines = ["text,background,ratio,aa_normal_4_5,aa_large_3,aaa_normal_7,aaa_large_4_5,ui_3"];
    palette.forEach(function (a) {
      palette.forEach(function (b) {
        if (a === b) return;
        var v = CK.verdicts(a, b);
        lines.push([a, b, v.ratio.toFixed(2), yn(v.aaNormal), yn(v.aaLarge), yn(v.aaaNormal), yn(v.aaaLarge), yn(v.ui)].join(","));
      });
    });
    var blob = new Blob([lines.join("\n") + "\n"], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "contrastkit-palette-matrix.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    if (window.noteGenuineDownload) window.noteGenuineDownload();
  });
  var cssBtn = $("[data-copy-css]");
  if (cssBtn) cssBtn.addEventListener("click", function () {
    if (!palette.length) return;
    copyText(":root {\n" + palette.map(function (hex, i) {
      return "  --color-" + (i + 1) + ": " + hex + ";";
    }).join("\n") + "\n}", cssBtn);
  });

  /* ---------------- saved palettes (localStorage) ---------------- */
  var KEY = "contrastkit-palettes";
  function loadSaved() {
    try { return JSON.parse(window.localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function storeSaved(obj) {
    try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* private mode */ }
  }
  function renderSaved() {
    var saved = loadSaved(), names = Object.keys(saved), wrap = $("[data-saved-list]");
    if (!names.length) {
      wrap.innerHTML = "<p class='small'>No saved palettes yet. Build a palette above, name it and save — it stays in this browser only.</p>";
      return;
    }
    wrap.innerHTML = names.map(function (name) {
      var swatches = saved[name].map(function (h) {
        return '<span class="pal-swatch" style="background:' + h + '" title="' + h + '"></span>';
      }).join("");
      return '<div class="list-card"><div class="list-head"><h3 class="list-title">' +
        name.replace(/</g, "&lt;") + '</h3><span class="saved-swatches">' + swatches + "</span>" +
        '<span class="list-actions"><button type="button" class="btn ghost list-btn" data-load-pal="' +
        name.replace(/"/g, "&quot;") + '">Load</button>' +
        '<button type="button" class="btn ghost list-btn danger" data-del-pal="' +
        name.replace(/"/g, "&quot;") + '">Delete</button></span></div></div>';
    }).join("");
    $$("[data-load-pal]", wrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var s = loadSaved()[btn.getAttribute("data-load-pal")];
        if (s) { palette = s.slice(0, MAXC); renderMatrix(); }
      });
    });
    $$("[data-del-pal]", wrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var s = loadSaved();
        delete s[btn.getAttribute("data-del-pal")];
        storeSaved(s); renderSaved();
      });
    });
  }
  $("[data-save-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("[data-save-name]").value.trim();
    var note = $("[data-save-note]");
    if (!name) { note.textContent = "Give the palette a name first."; return; }
    if (palette.length < 2) { note.textContent = "Add at least two colours before saving."; return; }
    var s = loadSaved();
    s[name] = palette.slice();
    storeSaved(s);
    $("[data-save-name]").value = "";
    note.textContent = "Saved “" + name + "” — in this browser only.";
    renderSaved();
  });

  /* ---------------- init (permalink) ---------------- */
  (function initFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var fgP = params.get("fg"), bgP = params.get("bg");
      if (fgP) { var f = parseInput(fgP); if (f) { state.parsed.fg = f; state.fg = opaqueHex(f); } }
      if (bgP) { var b = parseInput(bgP); if (b) { state.parsed.bg = b; state.bg = opaqueHex(b); } }
      var pal = params.get("pal");
      if (pal) {
        var list = [];
        pal.split(",").forEach(function (tok) {
          var p = parseInput(tok.trim());
          if (!p) return;
          if (p.a < 1) { var c = compositeOver(p, WHITE); p = { r: c.r, g: c.g, b: c.b, a: 1, hex: null }; }
          var hex = opaqueHex(p);
          if (list.indexOf(hex) === -1 && list.length < MAXC) list.push(hex);
        });
        if (list.length) palette = list;
      }
    } catch (e) { /* malformed query — defaults stand */ }
  })();

  syncPanel("fg"); syncPanel("bg");
  renderPair(); renderMatrix(); renderSaved();
  updatePreviewControls();
  /* Hide optional blocks whose engine support never arrived. */
  if (!CK || typeof CK.apcaContrast !== "function") { var ab = $("#apca-box"); if (ab) ab.setAttribute("hidden", ""); }
  if (!CK || typeof CK.simulateCvd !== "function") { var cs = $("#cvd-strip"); if (cs) cs.setAttribute("hidden", ""); }
})();
