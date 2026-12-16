/* ContrastKit — tool pages (link / image / gradient / APCA / palette matrix).
   Same verified engine as the homepage (assets/js/contrast.js); everything
   runs on this device — colours and images are never sent anywhere. */
(function () {
  "use strict";
  var CK = window.ContrastKit;
  if (!CK) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var WHITE = { r: 255, g: 255, b: 255 };
  var ERROR_TEXT = "That colour can't be read — try a hex like #2962FF, rgb(41,98,255), hsl(224,100%,58%) or a colour name like blue.";

  function composite(front, back) {
    var a = front.a == null ? 1 : front.a;
    return { r: Math.round(front.r * a + back.r * (1 - a)),
             g: Math.round(front.g * a + back.g * (1 - a)),
             b: Math.round(front.b * a + back.b * (1 - a)) };
  }
  function effHex(parsed, overRgb) {
    var c = composite(parsed, overRgb || WHITE);
    return CK.rgbToHex(c.r, c.g, c.b);
  }
  function yn(b) { return b ? "PASS" : "FAIL"; }
  function badgeRow(label, ratio, threshold, note) {
    var pass = ratio >= threshold;
    return "<tr><td>" + label + "</td><td><strong>" + ratio.toFixed(2) + ":1</strong></td>" +
      "<td>needs " + threshold + ":1</td>" +
      '<td><span class="verdict ' + (pass ? "pass" : "fail") + '">' + yn(pass) + "</span>" +
      (note ? ' <span class="small">' + note + "</span>" : "") + "</td></tr>";
  }
  function resultsTable(rows) {
    return '<table class="data"><thead><tr><th>Check</th><th>Ratio</th><th>Target</th><th>Verdict</th></tr></thead><tbody>' +
      rows.join("") + "</tbody></table>";
  }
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
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    if (window.noteGenuineDownload) window.noteGenuineDownload();
  }
  /* Nearest lightness shade of hex satisfying test(candidateHex) — same
     0.1-point both-directions search as the engine fixer, generalised. */
  function nearestShade(hex, test) {
    if (test(hex)) return { hex: hex, deltaL: 0 };
    var hsl = CK.hexToHsl(hex);
    if (!hsl) return null;
    var best = null;
    for (var dir = -1; dir <= 1; dir += 2) {
      for (var step = 1; step <= 1000; step++) {
        var l = hsl.l + dir * step * 0.1;
        if (l < 0 || l > 100) break;
        var cand = CK.hslToHex(hsl.h, hsl.s, l);
        if (test(cand)) {
          if (!best || Math.abs(l - hsl.l) < Math.abs(best.deltaL)) best = { hex: cand, deltaL: l - hsl.l };
          break;
        }
      }
    }
    return best;
  }

  /* Generic colour fields: [data-cfield] with picker + text + swatch + error.
     Invalid input shows an error and reports invalid — never a stale verdict. */
  function wireFields(root, names, onChange) {
    var state = {};
    names.forEach(function (name) {
      var el = $('[data-cfield="' + name + '"]', root);
      var pick = $("[data-cpick]", el), text = $("[data-ctext]", el),
          sw = $("[data-cswatch]", el), err = $("[data-cerror]", el);
      var parsed = CK.parseColour(text.value);
      state[name] = { parsed: parsed, valid: !!parsed, el: el, pick: pick, text: text };
      function apply(p, fromText) {
        state[name].parsed = p; state[name].valid = !!p;
        if (p) {
          text.removeAttribute("aria-invalid"); text.classList.remove("invalid");
          err.setAttribute("hidden", "");
          pick.value = CK.rgbToHex(p.r, p.g, p.b);
          sw.style.background = "rgba(" + p.r + "," + p.g + "," + p.b + "," + (p.a == null ? 1 : p.a) + ")";
          if (!fromText) text.value = CK.rgbToHex(p.r, p.g, p.b);
        } else {
          text.setAttribute("aria-invalid", "true"); text.classList.add("invalid");
          err.textContent = ERROR_TEXT; err.removeAttribute("hidden");
        }
        onChange(state);
      }
      state[name].set = function (hex) { var p = CK.parseColour(hex); if (p) apply(p, false); };
      pick.addEventListener("input", function () { apply(CK.parseColour(pick.value), false); });
      text.addEventListener("input", function () { apply(CK.parseColour(text.value), true); });
      text.addEventListener("blur", function () {
        if (state[name].valid) text.value = CK.rgbToHex(state[name].parsed.r, state[name].parsed.g, state[name].parsed.b);
      });
      if (parsed) sw.style.background = CK.rgbToHex(parsed.r, parsed.g, parsed.b);
    });
    return state;
  }
  function allValid(state) {
    return Object.keys(state).every(function (k) { return state[k].valid; });
  }
  function stale(root, on) {
    var r = $("[data-results]", root);
    if (r) r.classList.toggle("is-stale", on);
  }

  /* ---------------- link contrast ---------------- */
  var linkRoot = $('[data-tool="link"]');
  if (linkRoot) {
    var linkCopy = "";
    var renderLink = function (state) {
      var box = $("[data-results]", linkRoot), fixBox = $("[data-link-fix]", linkRoot);
      if (!allValid(state)) {
        stale(linkRoot, true);
        box.innerHTML = "<p>Enter valid colours to see the result.</p>"; fixBox.innerHTML = "";
        return;
      }
      stale(linkRoot, false);
      var bgRgb = composite(state.bg.parsed, WHITE);
      var bg = CK.rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);
      var link = effHex(state.link.parsed, bgRgb);
      var body = effHex(state.body.parsed, bgRgb);
      var underlined = $("[data-link-underline]", linkRoot).checked;
      var rLinkBg = CK.contrastRatio(link, bg);
      var rBodyBg = CK.contrastRatio(body, bg);
      var rLinkBody = CK.contrastRatio(link, body);
      var pv = $("[data-link-preview]", linkRoot);
      pv.style.background = bg; pv.style.color = body;
      var sample = $("[data-link-sample]", linkRoot);
      sample.style.color = link;
      sample.style.textDecoration = underlined ? "underline" : "none";
      box.innerHTML = resultsTable([
        badgeRow("Link on background (normal text)", rLinkBg, 4.5),
        badgeRow("Body text on background", rBodyBg, 4.5),
        badgeRow("Link against surrounding text", rLinkBody, 3,
          underlined ? "informational — links are underlined" : "required — colour alone marks the link")
      ]);
      linkCopy = "Link " + link + " on " + bg + ": " + rLinkBg.toFixed(2) + ":1 (" + yn(rLinkBg >= 4.5) +
        " AA) · body " + body + " on " + bg + ": " + rBodyBg.toFixed(2) + ":1 (" + yn(rBodyBg >= 4.5) +
        ") · link vs body: " + rLinkBody.toFixed(2) + ":1 (" + yn(rLinkBody >= 3) + " 3:1" +
        (underlined ? ", informational — underlined" : "") + ")";
      var fix = nearestShade(link, function (cand) {
        return CK.contrastRatio(cand, bg) >= 4.5 && (underlined || CK.contrastRatio(cand, body) >= 3);
      });
      if (!fix) {
        fixBox.innerHTML = "<p><strong>No lightness-only link shade passes " +
          (underlined ? "4.5:1 against this background" : "both 4.5:1 against the background and 3:1 against the body text") +
          ".</strong> Underline the links, change the hue, or adjust the body/background colours.</p>";
      } else if (fix.deltaL === 0) {
        fixBox.innerHTML = "<p><strong>Your link colour already passes</strong> — no change needed.</p>";
      } else {
        fixBox.innerHTML = '<div class="fix-row"><span class="fix-swatch" style="background:' + fix.hex + '"></span>' +
          "<p><strong>Nearest passing link colour:</strong> " + fix.hex + " — " +
          CK.contrastRatio(fix.hex, bg).toFixed(2) + ":1 on the background" +
          (underlined ? "" : ", " + CK.contrastRatio(fix.hex, body).toFixed(2) + ":1 against body text") +
          " (lightness moved " + Math.abs(fix.deltaL).toFixed(1) + " points " +
          (fix.deltaL < 0 ? "darker" : "lighter") + ").</p>" +
          '<button type="button" class="btn ghost list-btn" data-apply-link="' + fix.hex + '">Use ' + fix.hex + "</button></div>";
        $("[data-apply-link]", fixBox).addEventListener("click", function () {
          linkState.link.set(fix.hex);
        });
      }
    };
    var linkState = wireFields(linkRoot, ["link", "body", "bg"], renderLink);
    $("[data-link-underline]", linkRoot).addEventListener("change", function () { renderLink(linkState); });
    $("[data-copy-tool]", linkRoot).addEventListener("click", function () { copyText(linkCopy, this); });
    renderLink(linkState);
  }

  /* ---------------- gradient contrast ---------------- */
  var gradRoot = $('[data-tool="gradient"]');
  if (gradRoot) {
    var gradCopy = "";
    function worstOverGradient(textHex, fromRgb, toRgb) {
      var worst = { ratio: Infinity, t: 0, hex: null };
      for (var i = 0; i <= 200; i++) {
        var t = i / 200;
        var hex = CK.rgbToHex(
          fromRgb.r + (toRgb.r - fromRgb.r) * t,
          fromRgb.g + (toRgb.g - fromRgb.g) * t,
          fromRgb.b + (toRgb.b - fromRgb.b) * t);
        var r = CK.contrastRatio(textHex, hex);
        if (r < worst.ratio) worst = { ratio: r, t: t, hex: hex };
      }
      return worst;
    }
    var renderGrad = function (state) {
      var box = $("[data-results]", gradRoot), fixBox = $("[data-grad-fix]", gradRoot);
      if (!allValid(state)) {
        stale(gradRoot, true);
        box.innerHTML = "<p>Enter valid colours to see the result.</p>"; fixBox.innerHTML = "";
        return;
      }
      stale(gradRoot, false);
      var fromRgb = composite(state.from.parsed, WHITE);
      var toRgb = composite(state.to.parsed, WHITE);
      var from = CK.rgbToHex(fromRgb.r, fromRgb.g, fromRgb.b);
      var to = CK.rgbToHex(toRgb.r, toRgb.g, toRgb.b);
      var text = effHex(state.text.parsed, fromRgb);
      var pv = $("[data-grad-preview]", gradRoot);
      pv.style.background = "linear-gradient(90deg," + from + "," + to + ")";
      pv.style.color = text;
      var worst = worstOverGradient(text, fromRgb, toRgb);
      var rFrom = CK.contrastRatio(text, from), rTo = CK.contrastRatio(text, to);
      box.innerHTML = '<p class="ratio-line">Worst-case ratio<br><span class="ratio-big">' +
        worst.ratio.toFixed(2) + ":1</span></p>" +
        "<p>Weakest at <strong>" + Math.round(worst.t * 100) + "%</strong> along the gradient, where the background is <strong>" +
        worst.hex + "</strong>. For comparison: " + rFrom.toFixed(2) + ":1 at the start (" + from +
        ") and " + rTo.toFixed(2) + ":1 at the end (" + to + ") — the ends can pass while the middle fails.</p>" +
        resultsTable([
          badgeRow("Worst point — AA normal text", worst.ratio, 4.5),
          badgeRow("Worst point — AA large text / UI", worst.ratio, 3),
          badgeRow("Worst point — AAA normal text", worst.ratio, 7)
        ]);
      gradCopy = "Text " + text + " over gradient " + from + " → " + to + ": worst case " +
        worst.ratio.toFixed(2) + ":1 at " + Math.round(worst.t * 100) + "% (" + worst.hex + ") — AA normal " +
        yn(worst.ratio >= 4.5) + ", AA large " + yn(worst.ratio >= 3) + ", AAA " + yn(worst.ratio >= 7);
      var target = parseFloat($("[data-grad-level]", gradRoot).value);
      var fix = nearestShade(text, function (cand) {
        return worstOverGradient(cand, fromRgb, toRgb).ratio >= target;
      });
      if (!fix) {
        fixBox.innerHTML = "<p><strong>No lightness-only text shade reaches " + target +
          ":1 everywhere on this gradient.</strong> Darken the light end, add a scrim, or move the text off the gradient.</p>";
      } else if (fix.deltaL === 0) {
        fixBox.innerHTML = "<p><strong>Your text colour already passes " + target + ":1 everywhere</strong> — no change needed.</p>";
      } else {
        var fw = worstOverGradient(fix.hex, fromRgb, toRgb);
        fixBox.innerHTML = '<div class="fix-row"><span class="fix-swatch" style="background:' + fix.hex + '"></span>' +
          "<p><strong>Nearest text colour passing everywhere:</strong> " + fix.hex + " — worst case " +
          fw.ratio.toFixed(2) + ":1 (lightness moved " + Math.abs(fix.deltaL).toFixed(1) + " points " +
          (fix.deltaL < 0 ? "darker" : "lighter") + ").</p>" +
          '<button type="button" class="btn ghost list-btn" data-apply-grad="' + fix.hex + '">Use ' + fix.hex + "</button></div>";
        $("[data-apply-grad]", fixBox).addEventListener("click", function () { gradState.text.set(fix.hex); });
      }
    };
    var gradState = wireFields(gradRoot, ["text", "from", "to"], renderGrad);
    $("[data-grad-level]", gradRoot).addEventListener("change", function () { renderGrad(gradState); });
    $("[data-copy-tool]", gradRoot).addEventListener("click", function () { copyText(gradCopy, this); });
    renderGrad(gradState);
  }

  /* ---------------- APCA ---------------- */
  var apcaRoot = $('[data-tool="apca"]');
  if (apcaRoot) {
    var apcaCopy = "";
    function apcaBand(abs) {
      if (abs >= 90) return "preferred for body text";
      if (abs >= 75) return "minimum for body text";
      if (abs >= 60) return "content text — not small body copy";
      if (abs >= 45) return "large headlines and bold text";
      if (abs >= 30) return "spot text only";
      if (abs >= 15) return "non-text elements only";
      return "not readable as text";
    }
    var renderApca = function (state) {
      var box = $("[data-results]", apcaRoot);
      if (!allValid(state)) {
        stale(apcaRoot, true);
        box.innerHTML = "<p>Enter valid colours to see the result.</p>";
        return;
      }
      stale(apcaRoot, false);
      var bgRgb = composite(state.bg.parsed, WHITE);
      var bg = CK.rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);
      var fg = effHex(state.fg.parsed, bgRgb);
      var pv = $("[data-apca-preview]", apcaRoot);
      pv.style.background = bg; pv.style.color = fg;
      var lc = CK.apcaContrast(fg, bg);
      var v = CK.verdicts(fg, bg);
      var lcText = "Lc " + (lc >= 0 ? "+" : "−") + Math.abs(Math.round(lc));
      box.innerHTML = '<p class="ratio-line">APCA score<br><span class="ratio-big">' + lcText + "</span></p>" +
        "<p><strong>" + fg + "</strong> on <strong>" + bg + "</strong>: " + apcaBand(Math.abs(lc)) +
        " by APCA guidance" + (lc < 0 ? " (negative Lc = light text on dark)" : " (positive Lc = dark text on light)") +
        ". WCAG 2 ratio <strong>" + v.ratio.toFixed(2) + ":1</strong>.</p>" +
        resultsTable([
          badgeRow("WCAG AA normal text", v.ratio, 4.5),
          badgeRow("WCAG AA large text / UI", v.ratio, 3),
          badgeRow("WCAG AAA normal text", v.ratio, 7)
        ]) +
        '<p class="small">APCA bands are readability guidance for the WCAG 3 candidate method, not a legal threshold — audits use the WCAG 2 verdicts.</p>';
      apcaCopy = fg + " on " + bg + ": APCA " + lcText + " (" + apcaBand(Math.abs(lc)) + "), WCAG " +
        v.ratio.toFixed(2) + ":1 — AA normal " + yn(v.aaNormal) + ", AA large " + yn(v.aaLarge) + ", AAA " + yn(v.aaaNormal);
      $("[data-apca-open-pair]", apcaRoot).href = "/?fg=" + encodeURIComponent(fg) + "&bg=" + encodeURIComponent(bg) + "#pair-checker";
    };
    var apcaState = wireFields(apcaRoot, ["fg", "bg"], renderApca);
    $$("[data-preset-fg]", apcaRoot).forEach(function (btn) {
      btn.addEventListener("click", function () {
        apcaState.fg.set(btn.getAttribute("data-preset-fg"));
        apcaState.bg.set(btn.getAttribute("data-preset-bg"));
      });
    });
    $("[data-apca-swap]", apcaRoot).addEventListener("click", function () {
      var f = effHex(apcaState.fg.parsed, WHITE), b = effHex(apcaState.bg.parsed, WHITE);
      apcaState.fg.set(b); apcaState.bg.set(f);
    });
    $("[data-copy-tool]", apcaRoot).addEventListener("click", function () { copyText(apcaCopy, this); });
    renderApca(apcaState);
  }

  /* ---------------- image sampling ---------------- */
  var imgRoot = $('[data-tool="image"]');
  if (imgRoot) {
    var imgCopy = "";
    var canvas = $("[data-img-canvas]", imgRoot);
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    function drawDemo() {
      canvas.width = 960; canvas.height = 420;
      var g = ctx.createLinearGradient(0, 0, 960, 0);
      g.addColorStop(0, "#0D47A1"); g.addColorStop(0.55, "#2962FF"); g.addColorStop(1, "#90CAF9");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 420);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 54px Arial, sans-serif";
      ctx.fillText("Demo headline", 48, 120);
      ctx.font = "400 28px Arial, sans-serif";
      ctx.fillText("White body text over a blue gradient —", 48, 190);
      ctx.fillText("click the letters, then the background behind them.", 48, 232);
      ctx.fillStyle = "#FFC400"; ctx.fillRect(48, 280, 260, 76);
      ctx.fillStyle = "#171A21"; ctx.font = "700 30px Arial, sans-serif";
      ctx.fillText("Button label", 76, 330);
    }
    var renderImg = function (state) {
      var box = $("[data-results]", imgRoot);
      if (!allValid(state)) {
        stale(imgRoot, true);
        box.innerHTML = "<p>Enter valid colours to see the result.</p>";
        return;
      }
      stale(imgRoot, false);
      var bgRgb = composite(state.bg.parsed, WHITE);
      var bg = CK.rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);
      var fg = effHex(state.fg.parsed, bgRgb);
      var pv = $("[data-img-preview]", imgRoot);
      pv.style.background = bg; pv.style.color = fg;
      var v = CK.verdicts(fg, bg);
      box.innerHTML = '<p class="ratio-line">Sampled contrast ratio<br><span class="ratio-big">' +
        v.ratio.toFixed(2) + ":1</span></p><p>Text <strong>" + fg + "</strong> on background <strong>" + bg + "</strong>.</p>" +
        resultsTable([
          badgeRow("AA normal text", v.ratio, 4.5),
          badgeRow("AA large text / UI components", v.ratio, 3),
          badgeRow("AAA normal text", v.ratio, 7),
          badgeRow("AAA large text", v.ratio, 4.5)
        ]);
      imgCopy = "Sampled " + fg + " on " + bg + ": " + v.ratio.toFixed(2) + ":1 — AA normal " + yn(v.aaNormal) +
        ", AA large " + yn(v.aaLarge) + ", AAA normal " + yn(v.aaaNormal) + ", AAA large " + yn(v.aaaLarge);
      $("[data-img-open-pair]", imgRoot).href = "/?fg=" + encodeURIComponent(fg) + "&bg=" + encodeURIComponent(bg) + "#pair-checker";
    };
    var imgState = wireFields(imgRoot, ["fg", "bg"], renderImg);
    drawDemo();
    renderImg(imgState);
    canvas.addEventListener("click", function (e) {
      var rect = canvas.getBoundingClientRect();
      var x = Math.floor((e.clientX - rect.left) * canvas.width / rect.width);
      var y = Math.floor((e.clientY - rect.top) * canvas.height / rect.height);
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
      var d;
      try { d = ctx.getImageData(x, y, 1, 1).data; } catch (err) { return; }
      var hex = CK.rgbToHex(d[0], d[1], d[2]);
      var mode = ($('input[name="sample-mode"]:checked', imgRoot) || {}).value || "fg";
      imgState[mode].set(hex);
      $("[data-img-note]", imgRoot).textContent = "Sampled " + hex + " as the " +
        (mode === "fg" ? "text" : "background") + " colour. Click again to re-sample, or switch the mode above.";
      /* Alternate mode so text-then-background is the natural flow. */
      var other = $('input[name="sample-mode"][value="' + (mode === "fg" ? "bg" : "fg") + '"]', imgRoot);
      if (other) other.checked = true;
    });
    $("[data-img-file]", imgRoot).addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, 1400 / img.naturalWidth);
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        $("[data-img-note]", imgRoot).textContent = "Your image is loaded on this device only. Click the text, then the background behind it.";
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        $("[data-img-note]", imgRoot).textContent = "That file could not be read as an image. Try a PNG, JPG or WebP screenshot.";
      };
      img.src = url;
    });
    $("[data-img-demo]", imgRoot).addEventListener("click", function () {
      drawDemo();
      $("[data-img-note]", imgRoot).textContent = "Demo image shown. Click the white letters, then the gradient behind them.";
    });
    $("[data-img-swap]", imgRoot).addEventListener("click", function () {
      var f = effHex(imgState.fg.parsed, WHITE), b = effHex(imgState.bg.parsed, WHITE);
      imgState.fg.set(b); imgState.bg.set(f);
    });
    $("[data-copy-tool]", imgRoot).addEventListener("click", function () { copyText(imgCopy, this); });
  }

  /* ---------------- palette matrix page ---------------- */
  var palRoot = $('[data-tool="palette"]');
  if (palRoot) {
    var palette = ["#2962FF", "#777777", "#FFFFFF", "#111111"];
    var MAXC = 8;
    function extractColours(raw) {
      var re = /rgba?\([^)]*\)|hsla?\([^)]*\)|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|\b[0-9a-fA-F]{8}\b|\b[0-9a-fA-F]{6}\b/g;
      var found = raw.match(re) || [];
      var hexes = [], alphaCount = 0;
      found.forEach(function (tok) {
        var p = CK.parseColour(tok);
        if (!p) return;
        if (p.a < 1) { alphaCount++; }
        var hex = effHex(p, WHITE);
        if (hexes.indexOf(hex) === -1) hexes.push(hex);
      });
      return { hexes: hexes, alphaCount: alphaCount };
    }
    function cellClass(r) { return r >= 7 ? "cell-aaa" : r >= 4.5 ? "cell-aa" : r >= 3 ? "cell-large" : "cell-fail"; }
    function renderPalette() {
      var chips = $("[data-pal-chips]", palRoot);
      chips.innerHTML = palette.map(function (hex, i) {
        return '<span class="chip pal-chip"><span class="pal-swatch" style="background:' + hex + '"></span>' +
          '<span class="chip-word">' + hex + '</span>' +
          '<button type="button" class="chip-remove" data-pal-remove="' + i + '" aria-label="Remove ' + hex + '">×</button></span>';
      }).join("");
      $$("[data-pal-remove]", chips).forEach(function (btn) {
        btn.addEventListener("click", function () {
          palette.splice(parseInt(btn.getAttribute("data-pal-remove"), 10), 1);
          renderPalette();
        });
      });
      var table = $("[data-pal-matrix]", palRoot);
      if (palette.length < 2) {
        table.innerHTML = "<p>Add at least two colours to see the matrix.</p>";
        $("[data-pal-worst]", palRoot).innerHTML = "";
        return;
      }
      var html = '<table class="data matrix"><thead><tr><th>Text ↓ / Background →</th>' +
        palette.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>";
      palette.forEach(function (a, i) {
        html += "<tr><th>" + a + "</th>";
        palette.forEach(function (b, j) {
          if (i === j) { html += '<td class="cell-self">—</td>'; return; }
          var r = CK.contrastRatio(a, b);
          html += '<td class="' + cellClass(r) + '"><a class="cell-link" href="/?fg=' +
            encodeURIComponent(a) + "&bg=" + encodeURIComponent(b) + '#pair-checker" title="Check and fix this pair">' +
            r.toFixed(2) + "</a></td>";
        });
        html += "</tr>";
      });
      table.innerHTML = html + "</tbody></table>";
      var worst = CK.worstPairs(palette, 3);
      $("[data-pal-worst]", palRoot).innerHTML = "<h3>Worst pairs — fix these first</h3><ul class='notes'>" +
        worst.map(function (p) {
          var v = CK.verdicts(p.a, p.b);
          var level = v.aaNormal ? "passes AA normal" : (v.aaLarge ? "only passes AA large text / UI (3:1)" : "fails every WCAG level");
          return "<li><strong>" + p.a + " on " + p.b + "</strong> — " + p.ratio.toFixed(2) + ":1, " + level + ".</li>";
        }).join("") + "</ul>";
    }
    $("[data-pal-form]", palRoot).addEventListener("submit", function (e) {
      e.preventDefault();
      var ex = extractColours($("[data-pal-input]", palRoot).value);
      var note = $("[data-pal-note]", palRoot);
      if (!ex.hexes.length) { note.textContent = "No colours found in that text. Paste values like #2962FF."; return; }
      var added = 0;
      ex.hexes.forEach(function (hex) {
        if (palette.indexOf(hex) === -1 && palette.length < MAXC) { palette.push(hex); added++; }
      });
      var msg = added ? ("Added " + added + " colour" + (added === 1 ? "" : "s") + ". The palette holds " + palette.length + " of " + MAXC + ".")
        : "Nothing new added — duplicates are skipped and the palette caps at " + MAXC + " colours.";
      if (ex.alphaCount) msg += " " + ex.alphaCount + " transparent colour" + (ex.alphaCount === 1 ? " was" : "s were") + " read over white.";
      note.textContent = msg;
      $("[data-pal-input]", palRoot).value = "";
      renderPalette();
    });
    $("[data-pal-clear]", palRoot).addEventListener("click", function () {
      palette = [];
      $("[data-pal-note]", palRoot).textContent = "Palette cleared. Paste your colours to start again.";
      renderPalette();
    });
    $("[data-pal-csv]", palRoot).addEventListener("click", function () {
      if (palette.length < 2) { $("[data-pal-note]", palRoot).textContent = "Add at least two colours before exporting."; return; }
      var lines = ["text,background,ratio,aa_normal_4_5,aa_large_3,aaa_normal_7,aaa_large_4_5,ui_3"];
      palette.forEach(function (a) {
        palette.forEach(function (b) {
          if (a === b) return;
          var v = CK.verdicts(a, b);
          lines.push([a, b, v.ratio.toFixed(2), yn(v.aaNormal), yn(v.aaLarge), yn(v.aaaNormal), yn(v.aaaLarge), yn(v.ui)].join(","));
        });
      });
      download("contrastkit-palette-matrix.csv", lines.join("\n") + "\n", "text/csv");
    });
    $("[data-pal-css]", palRoot).addEventListener("click", function () {
      if (!palette.length) { $("[data-pal-note]", palRoot).textContent = "Add colours before copying CSS variables."; return; }
      var css = ":root {\n" + palette.map(function (hex, i) {
        return "  --color-" + (i + 1) + ": " + hex + ";";
      }).join("\n") + "\n}";
      copyText(css, this);
    });
    renderPalette();
  }

  /* ---------------- non-text contrast (WCAG 1.4.11) ---------------- */
  var ntRoot = $('[data-tool="nontext"]');
  if (ntRoot) {
    var ntCopy = "";
    var NT_LABELS = {
      input: "Input border", focus: "Focus ring", checkbox: "Checkbox outline & tick",
      icon: "Icon-only button icon", button: "Button fill/outline", chart: "Chart line"
    };
    var NT_CSS = {
      input: function (c) { return "input { border: 2px solid " + c + "; }"; },
      focus: function (c) { return ":focus-visible { outline: 3px solid " + c + "; outline-offset: 2px; }"; },
      checkbox: function (c) { return "input[type=checkbox] { accent-color: " + c + "; } /* plus outline " + c + " */"; },
      icon: function (c) { return ".icon-button { color: " + c + "; }"; },
      button: function (c) { return ".button { border: 2px solid " + c + "; }"; },
      chart: function (c) { return ".chart-line { stroke: " + c + "; }"; }
    };
    function ntMock(kind, comp, adj) {
      var inner = "";
      if (kind === "input") inner = '<label style="display:block;font-weight:600;margin-bottom:6px">Email address</label>' +
        '<div style="border:2px solid ' + comp + ';border-radius:8px;padding:12px 14px;background:' + adj + '">you@example.com</div>';
      else if (kind === "focus") inner = '<div style="display:inline-block;border:2px solid #171A21;border-radius:8px;padding:12px 20px;outline:3px solid ' + comp + ';outline-offset:3px;background:' + adj + ';font-weight:700">Focused button</div>';
      else if (kind === "checkbox") inner = '<div style="display:flex;gap:10px;align-items:center"><span style="width:26px;height:26px;border:2px solid ' + comp + ';border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:' + comp + ';font-weight:900;background:' + adj + '">✓</span><span style="font-weight:600">Subscribe</span></div>';
      else if (kind === "icon") inner = '<div style="display:inline-flex;width:52px;height:52px;border-radius:12px;align-items:center;justify-content:center;background:' + adj + ';color:' + comp + ';font-size:30px;font-weight:900">⌕</div>';
      else if (kind === "button") inner = '<div style="display:inline-block;border:2px solid ' + comp + ';border-radius:10px;padding:12px 26px;background:' + adj + ';font-weight:700">Continue</div>';
      else inner = '<svg width="260" height="90" viewBox="0 0 260 90" role="img" aria-label="Chart line preview"><polyline points="8,78 60,52 110,62 160,28 210,38 252,12" fill="none" stroke="' + comp + '" stroke-width="4" stroke-linejoin="round"/></svg>';
      return inner;
    }
    var renderNt = function (state) {
      var box = $("[data-results]", ntRoot), fixBox = $("[data-nt-fix]", ntRoot);
      var kind = $("[data-nt-kind]", ntRoot).value;
      if (!allValid(state)) {
        stale(ntRoot, true);
        box.innerHTML = "<p>Enter valid colours to see the result.</p>"; fixBox.innerHTML = "";
        return;
      }
      stale(ntRoot, false);
      var adjRgb = composite(state.adj.parsed, WHITE);
      var adj = CK.rgbToHex(adjRgb.r, adjRgb.g, adjRgb.b);
      var comp = effHex(state.comp.parsed, adjRgb);
      var ratio = CK.contrastRatio(comp, adj);
      var pass = ratio >= 3;
      var pv = $("[data-nt-preview]", ntRoot);
      pv.style.background = adj;
      pv.innerHTML = ntMock(kind, comp, adj);
      box.innerHTML = resultsTable([badgeRow(
        NT_LABELS[kind] + " " + comp + " against adjacent " + adj + " (WCAG 1.4.11)",
        ratio, 3, pass ? "identifiable at 3:1" : "below 3:1 — hard to identify for low-vision users")]) +
        (kind === "button" ? '<p class="small">Note: if the button label already identifies it, this boundary check is informational — the label needs 4.5:1 against the fill instead. It is required when the fill/outline is the only cue.</p>' : "");
      var fix = nearestShade(comp, function (cand) { return CK.contrastRatio(cand, adj) >= 3; });
      var useHex = comp;
      if (!fix) {
        fixBox.innerHTML = "<p><strong>No lightness-only shade reaches 3:1 against " + adj +
          ".</strong> Change the hue, or change the adjacent colour.</p>";
      } else if (fix.deltaL === 0) {
        fixBox.innerHTML = "<p><strong>Your component colour already passes 3:1</strong> — no change needed.</p>";
      } else {
        useHex = fix.hex;
        fixBox.innerHTML = '<div class="fix-row"><span class="fix-swatch" style="background:' + fix.hex + '"></span>' +
          "<p><strong>Nearest passing colour:</strong> " + fix.hex + " — " +
          CK.contrastRatio(fix.hex, adj).toFixed(2) + ":1 against " + adj +
          " (lightness moved " + Math.abs(fix.deltaL).toFixed(1) + " points " +
          (fix.deltaL < 0 ? "darker" : "lighter") + ").</p>" +
          '<button type="button" class="btn ghost list-btn" data-apply-nt="' + fix.hex + '">Use ' + fix.hex + "</button></div>";
        $("[data-apply-nt]", fixBox).addEventListener("click", function () { ntState.comp.set(fix.hex); });
      }
      ntCopy = NT_LABELS[kind] + " " + comp + " vs adjacent " + adj + ": " + ratio.toFixed(2) +
        ":1 — " + (pass ? "PASS" : "FAIL") + " WCAG 1.4.11 (needs 3:1)" +
        (useHex !== comp ? " · nearest passing: " + useHex : "") +
        "\n" + NT_CSS[kind](useHex) + "\nChecked free at https://contrast-kit.pages.dev/non-text-contrast-checker/";
      try {
        localStorage.setItem("ck-nontext", JSON.stringify({ kind: kind, comp: comp, adj: adj }));
        $("[data-nt-note]", ntRoot).textContent = "Saved on this device only — reopening this page restores your check.";
      } catch (e) { /* storage unavailable */ }
    };
    var ntState = wireFields(ntRoot, ["comp", "adj"], renderNt);
    try {
      var savedNt = JSON.parse(localStorage.getItem("ck-nontext") || "null");
      if (savedNt && NT_LABELS[savedNt.kind]) {
        $("[data-nt-kind]", ntRoot).value = savedNt.kind;
        if (savedNt.adj) ntState.adj.set(savedNt.adj);
        if (savedNt.comp) ntState.comp.set(savedNt.comp);
      }
    } catch (e) { /* ignore */ }
    $("[data-nt-kind]", ntRoot).addEventListener("change", function () { renderNt(ntState); });
    $("[data-copy-tool]", ntRoot).addEventListener("click", function () { copyText(ntCopy, this); });
    $("[data-nt-clear]", ntRoot).addEventListener("click", function () {
      try { localStorage.removeItem("ck-nontext"); } catch (e) { /* ignore */ }
      $("[data-nt-note]", ntRoot).textContent = "Saved check cleared from this device.";
    });
    renderNt(ntState);
  }
})();
