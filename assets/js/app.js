/* ContrastKit — app wiring. Everything runs on this device: the colours you
   type are never sent anywhere. Saved palettes live in localStorage only. */
(function () {
  "use strict";
  var CK = window.ContrastKit;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!$("[data-panel='fg']")) return; /* tools live on the homepage only */

  /* ---------------- pair checker ---------------- */
  var state = { fg: "#777777", bg: "#FFFFFF" };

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
    var hex = state[which], els = panelEls(which), hsl = CK.hexToHsl(hex);
    els.picker.value = hex;
    if (document.activeElement !== els.hex) els.hex.value = hex;
    els.swatch.style.background = hex;
    els.h.value = Math.round(hsl.h); els.s.value = Math.round(hsl.s); els.l.value = Math.round(hsl.l);
    els.hv.textContent = Math.round(hsl.h) + "°";
    els.sv.textContent = Math.round(hsl.s) + "%";
    els.lv.textContent = Math.round(hsl.l) + "%";
  }

  function setColour(which, hex) {
    var n = CK.normaliseHex(hex);
    if (!n) return false;
    state[which] = n;
    syncPanel(which);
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

  function renderPair() {
    var v = CK.verdicts(state.fg, state.bg);
    if (!v) return;
    $("[data-ratio]").textContent = v.ratio.toFixed(2) + ":1";
    badge("aaNormal", v.aaNormal); badge("aaLarge", v.aaLarge);
    badge("aaaNormal", v.aaaNormal); badge("aaaLarge", v.aaaLarge); badge("ui", v.ui);
    var prev = $("[data-preview]");
    prev.style.background = state.bg;
    prev.style.color = state.fg;
    $("[data-preview-fg]").textContent = state.fg;
    $("[data-preview-bg]").textContent = state.bg;
    renderFix(); /* keep any fix result honest against the current pair */
  }

  ["fg", "bg"].forEach(function (which) {
    var els = panelEls(which);
    els.picker.addEventListener("input", function () { setColour(which, els.picker.value); });
    els.hex.addEventListener("input", function () {
      var n = CK.normaliseHex(els.hex.value);
      els.hex.classList.toggle("invalid", !n);
      if (n) setColour(which, n);
    });
    ["h", "s", "l"].forEach(function (ch) {
      els[ch].addEventListener("input", function () {
        var hsl = CK.hexToHsl(state[which]);
        hsl[ch] = parseFloat(els[ch].value);
        setColour(which, CK.hslToHex(hsl.h, hsl.s, hsl.l));
      });
    });
  });

  $("[data-swap]").addEventListener("click", function () {
    var t = state.fg; state.fg = state.bg; state.bg = t;
    syncPanel("fg"); syncPanel("bg"); renderPair();
  });

  /* ---------------- fix my colour ---------------- */
  var lastFix = null; /* {which, hex} */
  function renderFix() {
    var box = $("[data-fix-result]");
    var target = parseFloat($("[data-fix-level]").value);
    var fgFix = CK.fixColour(state.fg, state.bg, target);
    var bgFix = CK.fixColour(state.bg, state.fg, target);
    lastFix = null;
    if (!fgFix && !bgFix) {
      box.innerHTML = "<p>No lightness-only shade of either colour reaches " + target +
        ":1 against the other — change the hue or saturation as well, or pick a lower level.</p>";
      return;
    }
    var html = "";
    [["fg", "Text colour", fgFix], ["bg", "Background colour", bgFix]].forEach(function (row) {
      if (!row[2]) {
        html += "<p><strong>" + row[1] + ":</strong> no lightness-only fix reaches " + target + ":1.</p>";
        return;
      }
      html += '<div class="fix-row"><span class="fix-swatch" style="background:' + row[2].hex + '"></span>' +
        "<p><strong>" + row[1] + ":</strong> " + row[2].hex + " — ratio " + row[2].ratio.toFixed(2) +
        ":1 (lightness moved " + (row[2].deltaL === 0 ? "not at all — it already passes" :
          Math.abs(row[2].deltaL).toFixed(1) + " points " + (row[2].deltaL < 0 ? "darker" : "lighter")) + ").</p>" +
        '<button type="button" class="btn ghost list-btn" data-apply-fix="' + row[0] + '" data-fix-hex="' + row[2].hex + '">Use ' + row[2].hex + "</button></div>";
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
        html += '<td class="' + cellClass(r) + '">' + r.toFixed(2) + "</td>";
      });
      html += "</tr>";
    });
    table.innerHTML = html + "</tbody></table>";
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

  $("[data-palette-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var raw = $("[data-palette-input]").value;
    var found = raw.match(/#?[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
    var note = $("[data-palette-note]");
    if (!found.length) { note.textContent = "No hex colours found in that text. Paste values like #2962FF."; return; }
    var added = addColours(found);
    note.textContent = added ? ("Added " + added + " colour" + (added === 1 ? "" : "s") + ". The palette holds " + palette.length + " of " + MAXC + ".")
      : "Nothing new added — duplicates are skipped and the palette caps at " + MAXC + " colours.";
    $("[data-palette-input]").value = "";
    renderMatrix();
  });

  $("[data-add-pair]").addEventListener("click", function () {
    addColours([state.fg, state.bg]);
    renderMatrix();
    $("[data-palette-note]").textContent = "Pair colours added — the palette holds " + palette.length + " of " + MAXC + ".";
  });

  /* ---------------- report export ---------------- */
  function buildReport() {
    var lines = ["ContrastKit — WCAG contrast report", "Generated " + new Date().toISOString().slice(0, 10),
      "Palette: " + palette.join(", "), ""];
    CK.paletteMatrix(palette).forEach(function (p) {
      var v = CK.verdicts(p.a, p.b);
      function yn(b) { return b ? "PASS" : "FAIL"; }
      lines.push(p.a + " on " + p.b + ": " + p.ratio.toFixed(2) + ":1" +
        " | AA normal (4.5) " + yn(v.aaNormal) +
        " | AA large (3) " + yn(v.aaLarge) +
        " | AAA normal (7) " + yn(v.aaaNormal) +
        " | AAA large (4.5) " + yn(v.aaaLarge) +
        " | UI components (3) " + yn(v.ui));
    });
    lines.push("", "Thresholds per WCAG 2.x: AA normal text 4.5:1, AA large text 3:1,",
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

  /* ---------------- init ---------------- */
  syncPanel("fg"); syncPanel("bg");
  renderPair(); renderMatrix(); renderSaved();
})();
