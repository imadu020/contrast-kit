# ContrastKit

WCAG colour-contrast checker suite — pair checker with pass/fail badges for
AA/AAA (normal + large text) and UI components, a computed "fix my colour"
nearest-passing-shade search, a full palette matrix (up to 8 colours),
saved palettes in localStorage, and a downloadable .txt report.

Exact WCAG 2.x mathematics (relative luminance, (L1+0.05)/(L2+0.05)) in
`assets/js/contrast.js` — pure functions, unit-tested in `tests/`.
Everything runs client-side; colours never leave the visitor's device.

Build: `python3 build.py` · Tests: `node tests/engine.test.mjs && node tests/site.test.mjs`
(after building). Launch chain: see CHAIN_OWED.md.
