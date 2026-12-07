/* ContrastKit engine tests — golden WCAG values, fixer, matrix. */
import { createRequire } from "node:module";
import assert from "node:assert";
const require = createRequire(import.meta.url);
const CK = require("../assets/js/contrast.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }
function approx(actual, expected, tol, label) {
  assert.ok(Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} ±${tol}, got ${actual}`);
}

check("black on white = 21.00", () => {
  approx(CK.contrastRatio("#000000", "#FFFFFF"), 21.00, 0.005, "black/white");
});
check("white on white = 1.00", () => {
  approx(CK.contrastRatio("#FFFFFF", "#FFFFFF"), 1.00, 0.0001, "white/white");
});
check("#777777 on white ≈ 4.48 — fails AA normal, passes AA large", () => {
  approx(CK.contrastRatio("#777777", "#FFFFFF"), 4.48, 0.01, "#777777");
  const v = CK.verdicts("#777777", "#FFFFFF");
  assert.equal(v.aaNormal, false);
  assert.equal(v.aaLarge, true);
  assert.equal(v.aaaNormal, false);
  assert.equal(v.ui, true);
});
check("#767676 on white ≈ 4.54 — passes AA normal", () => {
  approx(CK.contrastRatio("#767676", "#FFFFFF"), 4.54, 0.01, "#767676");
  assert.equal(CK.verdicts("#767676", "#FFFFFF").aaNormal, true);
});
check("ratio is symmetric", () => {
  approx(CK.contrastRatio("#2962FF", "#F5F5F5"), CK.contrastRatio("#F5F5F5", "#2962FF"), 1e-12, "symmetry");
});
check("hex normalisation: 3-digit and lowercase", () => {
  assert.equal(CK.normaliseHex("#fff"), "#FFFFFF");
  assert.equal(CK.normaliseHex("2962ff"), "#2962FF");
  assert.equal(CK.normaliseHex("#12"), null);
  assert.equal(CK.normaliseHex("red"), null);
});
check("HSL round-trip preserves the hex", () => {
  for (const hex of ["#2962FF", "#777777", "#00BFA5", "#E91E63", "#111111"]) {
    const hsl = CK.hexToHsl(hex);
    assert.equal(CK.hslToHex(hsl.h, hsl.s, hsl.l), hex, `round-trip ${hex}`);
  }
});
check("fixer: #777777 text on white @ AA normal passes ≥4.5 and is darker", () => {
  const fix = CK.fixColour("#777777", "#FFFFFF", 4.5);
  assert.ok(fix, "a fix must exist");
  assert.ok(CK.contrastRatio(fix.hex, "#FFFFFF") >= 4.5, `fixed ${fix.hex} must pass, got ${CK.contrastRatio(fix.hex, "#FFFFFF")}`);
  assert.ok(fix.deltaL < 0, "fix must be darker on a white background");
  const before = CK.hexToRgb("#777777"), after = CK.hexToRgb(fix.hex);
  assert.ok(after.r < before.r && after.g < before.g && after.b < before.b, "fixed shade is darker channel-wise");
});
check("fixer: background direction also works (white bg behind #777777 text)", () => {
  const fix = CK.fixColour("#FFFFFF", "#777777", 4.5);
  assert.ok(fix, "a fix must exist");
  assert.ok(CK.contrastRatio("#777777", fix.hex) >= 4.5);
});
check("fixer: already-passing colour returns itself with deltaL 0", () => {
  const fix = CK.fixColour("#000000", "#FFFFFF", 4.5);
  assert.equal(fix.hex, "#000000");
  assert.equal(fix.deltaL, 0);
});
check("fixer: impossible target returns null (white vs white @ AAA)", () => {
  // white can only darken — actually grey CAN reach 7:1 vs white, so use a mid pair:
  // #808080 vs #7F7F7F: lightness-only on either can reach 7:1 at extremes? black vs #7F7F7F is ~5.2 — no.
  const fix = CK.fixColour("#808080", "#7F7F7F", 7);
  assert.equal(fix, null);
});
check("fixer: fix is the NEAREST passing shade (one step back fails)", () => {
  const fix = CK.fixColour("#777777", "#FFFFFF", 4.5);
  const hsl = CK.hexToHsl("#777777");
  const oneBack = CK.hslToHex(hsl.h, hsl.s, hsl.l + fix.deltaL + 0.1); // 0.1 lighter than the fix
  assert.ok(CK.contrastRatio(oneBack, "#FFFFFF") < 4.5 || oneBack === "#777777",
    `one step nearer the original (${oneBack}) should not pass`);
});
check("matrix of 3 colours yields 3 unique pairs with symmetric ratios", () => {
  const pairs = CK.paletteMatrix(["#000000", "#FFFFFF", "#2962FF"]);
  assert.equal(pairs.length, 3);
  const keys = new Set(pairs.map(p => [p.a, p.b].sort().join("|")));
  assert.equal(keys.size, 3);
  for (const p of pairs) approx(p.ratio, CK.contrastRatio(p.b, p.a), 1e-12, "matrix symmetry");
});
check("matrix of 8 colours yields 28 pairs", () => {
  const eight = ["#000000", "#FFFFFF", "#2962FF", "#777777", "#E91E63", "#00BFA5", "#FF8F00", "#111111"];
  assert.equal(CK.paletteMatrix(eight).length, 28);
});
check("worstPairs ranks the lowest ratio first", () => {
  const w = CK.worstPairs(["#000000", "#FFFFFF", "#FEFEFE"], 1);
  assert.equal(w.length, 1);
  assert.ok(w[0].ratio < 1.02, "white vs near-white is the worst pair");
});
check("verdict thresholds: black on white passes everything", () => {
  const v = CK.verdicts("#000000", "#FFFFFF");
  assert.ok(v.aaNormal && v.aaLarge && v.aaaNormal && v.aaaLarge && v.ui);
});

console.log(`\nengine.test.mjs: ${passed}/${passed} passed`);
