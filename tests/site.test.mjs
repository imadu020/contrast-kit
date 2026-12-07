/* ContrastKit site tests — built output, ads placeholders, app wiring. */
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert";

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }
const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");

check("ads.js: slots empty placeholders, smartlink empty, download hook present and inert-safe", () => {
  const ads = read("assets/js/ads.js");
  assert.ok(ads.includes("window.noteGenuineDownload"), "noteGenuineDownload defined");
  assert.ok(/smartlink:\s*""/.test(ads), "smartlink must be empty");
  assert.ok(!/PASTE_728x90_KEY[\s\S]{0,40}invoke\.js/.test(ads.replace(/\/\*[\s\S]*?\*\//g, "")),
    "no live (uncommented) placeholder invoke code");
});
check("app.js calls noteGenuineDownload after the report download", () => {
  const app = read("assets/js/app.js");
  const clickIdx = app.indexOf("a.click()");
  const hookIdx = app.indexOf("noteGenuineDownload");
  assert.ok(clickIdx > -1 && hookIdx > clickIdx, "hook fires after the genuine download click");
  assert.ok(app.includes('a.download = "contrastkit-report.txt"'));
});
check("homepage carries every required feature hook", () => {
  const html = read("index.html");
  for (const hook of ['data-panel="fg"', 'data-panel="bg"', "data-swap", "data-ratio",
    "data-badge=\"aaNormal\"", "data-badge=\"aaaLarge\"", "data-badge=\"ui\"",
    "data-fix-level", "data-fix-result", "data-palette-form", "data-matrix",
    "data-worst", "data-export", "data-save-form", "data-saved-list", "data-add-pair",
    "data-slot=\"page-top\"", "data-slot=\"in-content\"", "data-slot=\"page-bottom\""]) {
    assert.ok(html.includes(hook), `missing hook ${hook}`);
  }
  assert.ok(html.includes("colours never leave your device") || html.includes("Colours never leave your device"));
  assert.ok(html.includes("accessibility is more than contrast"));
  assert.ok(html.includes("28 June 2025"));
  assert.ok(html.includes("https://contrast-kit.pages.dev/"), "canonical BASE present");
  assert.ok(html.includes("https://webmintpk.pages.dev"), "WebMint hub linked");
});
check("sitemap + robots derive from BASE", () => {
  const sm = read("sitemap.xml");
  assert.ok(sm.includes("<loc>https://contrast-kit.pages.dev/</loc>"));
  assert.ok(sm.includes("<loc>https://contrast-kit.pages.dev/wcag-guide/</loc>"));
  assert.ok(read("robots.txt").includes("Sitemap: https://contrast-kit.pages.dev/sitemap.xml"));
});
check("IndexNow key file at root matches CHAIN_OWED key", () => {
  const key = "288beefc61ff507a5fb6c6aab225c274";
  assert.ok(existsSync(root + key + ".txt"), "key file exists");
  assert.equal(read(key + ".txt").trim(), key);
  assert.ok(read("CHAIN_OWED.md").includes(key), "key recorded in CHAIN_OWED.md");
});
check("guide + about + privacy + 404 exist", () => {
  for (const p of ["wcag-guide/index.html", "about/index.html", "privacy/index.html", "404.html"]) {
    assert.ok(existsSync(root + p), p);
  }
});

console.log(`\nsite.test.mjs: ${passed}/${passed} passed`);
