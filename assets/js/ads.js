/* ContrastKit — ad loader (fleet pattern).
   Adsterra website 6270529 (registered 11 Dec 2026, Approved) — the site's
   own invoke keys are pasted into ADS_CONFIG below exactly like sibling sites.
   page-top = 728x90 banner · in-content = 300x250 · page-bottom = Native banner.
   No popunder, no social bar — ever. Empty slots remove themselves. */
window.ADS_CONFIG = {
  slots: {
    "page-top": "<script>atOptions={'key':'75f863381d8c08c4d722d3c3b6ec4287','format':'iframe','height':90,'width':728,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/75f863381d8c08c4d722d3c3b6ec4287/invoke.js\"></script>",
    "in-content": "<script>atOptions={'key':'692e8ad0501b9b61c92c01872bfb616d','format':'iframe','height':250,'width':300,'params':{}};</script><script data-cfasync=\"false\" src=\"https://bauval.org/22/692e8ad0501b9b61c92c01872bfb616d/invoke.js\"></script>",
    "page-bottom": "<script async fetchpriority=\"high\" data-cfasync=\"false\" src=\"https://bauval.org/21/2c7fbcf60b2715e7f36e56df564c39a1/invoke.js\"></script><div id=\"container-2c7fbcf60b2715e7f36e56df564c39a1\"></div>"
  },
  /* Smartlink (placement 32792865) — genuine-download hook ONLY (see
     noteGenuineDownload below); deliberately NOT rendered as a footer link. */
  smartlink: "https://araplhn.org/4/dab16543ca39ba84c0e7cb79417b93eb"
};
/* Genuine-download Smartlink hook (the ScholarPath pattern): when a visitor
   clicks a REAL download on this site — the palette report .txt export — the
   Smartlink opens ONCE per session in a new tab. The download itself is
   never blocked, delayed, replaced or faked, and this function never
   throws. Activated 11 Dec 2026 by the real Smartlink URL in
   ADS_CONFIG.smartlink above (see ADS_WIRE_11DEC.md). */
window.noteGenuineDownload = function () {
  try {
    var url = (window.ADS_CONFIG || {}).smartlink;
    if (!url) return false;
    if (window.sessionStorage.getItem("ck-smartlink-shown")) return false;
    window.sessionStorage.setItem("ck-smartlink-shown", "1");
    window.open(url, "_blank", "noopener");
    return true;
  } catch (e) { return false; }
};
(function () {
  var cfg = window.ADS_CONFIG || { slots: {} };
  function fill(slot) {
    var code = cfg.slots[slot.getAttribute("data-slot")];
    if (!code) return false;
    var label = document.createElement("div");
    label.className = "ad-label";
    label.textContent = "Advertisement";
    slot.appendChild(label);
    var box = document.createElement("div");
    box.innerHTML = code;
    slot.appendChild(box);
    /* Adsterra codes are script tags — re-run them so they execute */
    box.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) {
        s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      }
      s.textContent = old.textContent;
      old.replaceWith(s);
    });
    slot.classList.add("filled");
    return true;
  }
  function run() {
    document.querySelectorAll(".ad-slot[data-slot]").forEach(function (slot) {
      if (!fill(slot)) {
        /* No code yet: remove the empty slot so no blank box ever shows */
        setTimeout(function () { slot.remove(); }, 4500);
      }
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else { run(); }
})();
