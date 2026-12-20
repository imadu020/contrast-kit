# Adsterra wiring — 11 Dec 2026

Adsterra website **6270529** (contrast-kit.pages.dev, Approved). Keys wired
into `assets/js/ads.js` `ADS_CONFIG` (codes captured 11 Dec 2026):

- `page-top` → Banner 728×90, placement 32792867, bauval.org
- `in-content` → Banner 300×250, placement 32792866, bauval.org
- `page-bottom` → Native Banner, placement 32792864, bauval.org
- Smartlink, placement 32792865 → `ADS_CONFIG.smartlink`, genuine-download
  hook ONLY: the palette report .txt export (`contrastkit-report.txt`)
  already calls `window.noteGenuineDownload()` after the download click —
  opens once per session in a new tab, download never blocked. Deliberately
  NO labelled footer "Sponsored" link (build.py `foot()` comment updated to
  record this; there was no footer auto-render to remove).

NO Popunder, NO Social Bar (fleet rule). Site rebuilt with `python3 build.py`;
no page output changed (slots were already in the built HTML — only
`assets/js/ads.js` content changed, plus comments in build.py/ads.js).

Tests: engine 31/31 · site 12/12 (ads check updated from empty-placeholder
assertions to wired-key assertions).

## Update 20 Dec 2026 (ChatGPT ads standard)

Smartlink REMOVED entirely: config + `noteGenuineDownload` hook + its
calls in app.js/tools.js deleted; downloads open nothing extra. Exactly
one Native slot per page near tool/result (homepage static, loader-inserted
after the tool elsewhere, duplicates dropped), label only on fill,
unfilled slots collapse. Homepage duplicate `page-top` removed (one left).
Native/banner keys unchanged. Do not re-add a Smartlink.
