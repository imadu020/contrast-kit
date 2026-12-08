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

/* ---- Phase 2: parseColour / compositeOver / ratioFor / APCA / CVD ---- */
check("parseColour: #rgb, #rrggbb, #rrggbbaa", () => {
  assert.deepEqual(CK.parseColour("#f00"), { r: 255, g: 0, b: 0, a: 1, hex: "#FF0000" });
  assert.deepEqual(CK.parseColour(" #2962FF "), { r: 41, g: 98, b: 255, a: 1, hex: "#2962FF" });
  const c = CK.parseColour("#FF000080");
  assert.equal(c.hex, "#FF0000"); approx(c.a, 128 / 255, 1e-9, "hex alpha");
});
check("parseColour: rgb()/rgba() incl. percentage components", () => {
  assert.deepEqual(CK.parseColour("rgb(255, 0, 0)"), { r: 255, g: 0, b: 0, a: 1, hex: "#FF0000" });
  assert.deepEqual(CK.parseColour("RGB(100%,0%,0%)"), { r: 255, g: 0, b: 0, a: 1, hex: "#FF0000" });
  const c = CK.parseColour("rgba(0,0,0,0.5)");
  assert.deepEqual([c.r, c.g, c.b], [0, 0, 0]); assert.equal(c.a, 0.5);
});
check("parseColour: hsl()/hsla()", () => {
  assert.equal(CK.parseColour("hsl(120, 100%, 50%)").hex, "#00FF00");
  assert.equal(CK.parseColour("hsl(0,0%,100%)").hex, "#FFFFFF");
  assert.equal(CK.parseColour("hsla(240,100%,50%,0.25)").a, 0.25);
  assert.equal(CK.parseColour("hsla(240,100%,50%,0.25)").hex, "#0000FF");
});
check("parseColour: named colours + transparent", () => {
  assert.equal(CK.parseColour("red").hex, "#FF0000");
  assert.equal(CK.parseColour("RebeccaPurple").hex, "#663399");
  assert.equal(CK.parseColour("aliceblue").hex, "#F0F8FF");
  assert.deepEqual(CK.parseColour("transparent"), { r: 0, g: 0, b: 0, a: 0, hex: "#000000" });
});
check("parseColour: invalid input returns null, never a wrong colour", () => {
  for (const bad of ["", "notacolour", "#12", "#GGGGGG", "rgb(1,2)", "rgb(300,0,0)", "hsl(120,100,50)", "rgb(a,b,c)", null, 42, "#FF00000"])
    assert.equal(CK.parseColour(bad), null, `invalid: ${bad}`);
});
check("compositeOver: 50% black over white = #808080 (127.5 rounds to 128)", () => {
  const out = CK.compositeOver({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(out, { r: 128, g: 128, b: 128, a: 1 });
  const opaque = CK.compositeOver({ r: 10, g: 20, b: 30, a: 1 }, { r: 200, g: 200, b: 200, a: 1 });
  assert.deepEqual(opaque, { r: 10, g: 20, b: 30, a: 1 });
});
check("compositeOver: translucent bg is composited over white first", () => {
  // bg rgba(0,0,0,0.5) over white = 128 grey; opaque red over it stays red.
  const out = CK.compositeOver({ r: 255, g: 0, b: 0, a: 1 }, { r: 0, g: 0, b: 0, a: 0.5 });
  assert.deepEqual(out, { r: 255, g: 0, b: 0, a: 1 });
  assert.deepEqual(CK.compositeOverWhite({ r: 0, g: 0, b: 0, a: 0.5 }), { r: 128, g: 128, b: 128, a: 1 });
});
check("ratioFor equals contrastRatio exactly for opaque pairs", () => {
  for (const [f, b] of [["#000000", "#FFFFFF"], ["red", "#FFFFFF"], ["rgb(41,98,255)", "hsl(0,0%,96%)"], ["#777777", "white"]])
    assert.equal(CK.ratioFor(f, b), CK.contrastRatio(CK.parseColour(f).hex, CK.parseColour(b).hex));
});
check("ratioFor alpha case, hand-computed: rgba(0,0,0,0.5) on white = #808080 on white", () => {
  // By hand: 0*0.5 + 255*0.5 = 127.5 -> 128 = #808080, so ratio must equal contrastRatio(#808080,#FFFFFF).
  approx(CK.ratioFor("rgba(0,0,0,0.5)", "#FFFFFF"), CK.contrastRatio("#808080", "#FFFFFF"), 1e-12, "alpha ratio");
  approx(CK.ratioFor("rgba(0,0,0,0.5)", "#FFFFFF"), 3.9494, 0.001, "alpha ratio value");
  assert.equal(CK.ratioFor("bogus", "#FFFFFF"), null);
});
check("APCA: black on white ≈ +106, white on black ≈ -107 (published references)", () => {
  approx(CK.apcaContrast("#000000", "#FFFFFF"), 106, 1.5, "APCA BoW");
  approx(CK.apcaContrast("#FFFFFF", "#000000"), -107, 1.5, "APCA WoB");
});
check("APCA: official apca-w3 test-suite pairs (test/index.js) match to 1e-9", () => {
  // Reference values copied verbatim from Myndex/apca-w3 test/index.js contrastResult[].
  const refs = [
    ["#888888", "#FFFFFF", 63.056469930209424], ["#FFFFFF", "#888888", -68.54146436644962],
    ["#000000", "#AAAAAA", 58.146262578561334], ["#AAAAAA", "#000000", -56.24113336839742],
    ["#112233", "#DDEEFF", 91.66830811481631], ["#DDEEFF", "#112233", -93.06770049484275],
    ["#112233", "#444444", 8.32326136957393], ["#444444", "#112233", -7.526878460278154]
  ];
  for (const [f, b, ref] of refs) approx(CK.apcaContrast(f, b), ref, 1e-9, `APCA ${f}/${b}`);
});
check("APCA: identical colours give 0 and polarity sign flips with order", () => {
  assert.equal(CK.apcaContrast("#777777", "#777777"), 0);
  assert.ok(CK.apcaContrast("#000000", "#FFFFFF") > 0 && CK.apcaContrast("#FFFFFF", "#000000") < 0);
  assert.equal(CK.apcaContrast("bogus", "#FFFFFF"), null);
});
check("CVD protanopia: pure red by hand from Machado matrix", () => {
  // By hand: r'=0.567*255=144.585->145=0x91, g'=0.558*255=142.29->142=0x8E, b'=0 -> #918E00
  assert.equal(CK.simulateCvd("#FF0000", "protanopia"), "#918E00");
});
check("CVD deuteranopia/tritanopia/achromatopsia: pure red by hand", () => {
  // deut: r'=0.625*255=159.375->159=0x9F, g'=0.7*255=178.5->179=0xB3, b'=0 -> #9FB300
  assert.equal(CK.simulateCvd("#FF0000", "deuteranopia"), "#9FB300");
  // trit: r'=0.95*255=242.25->242=0xF2, g'=0, b'=0 -> #F20000
  assert.equal(CK.simulateCvd("#FF0000", "tritanopia"), "#F20000");
  // achroma: 0.299*255=76.245->76=0x4C on every channel -> #4C4C4C
  assert.equal(CK.simulateCvd("#FF0000", "achromatopsia"), "#4C4C4C");
});
check("CVD: white and black are invariant; invalid type/hex returns null", () => {
  for (const t of ["protanopia", "deuteranopia", "tritanopia", "achromatopsia"]) {
    assert.equal(CK.simulateCvd("#FFFFFF", t), "#FFFFFF", t);
    assert.equal(CK.simulateCvd("#000000", t), "#000000", t);
  }
  assert.equal(CK.simulateCvd("#FF0000", "bogus"), null);
  assert.equal(CK.simulateCvd("bogus", "protanopia"), null);
});

console.log(`\nengine.test.mjs: ${passed}/${passed} passed`);
