/* ContrastKit site tests — built output, ads placeholders, app wiring. */
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert";

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("ok -", name); }
const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");

check("ads.js: keys kept, exactly one Native, no Smartlink (20 Dec standard)", () => {
  const ads = read("assets/js/ads.js");
  assert.ok(ads.includes('"page-top"') && ads.includes("75f863381d8c08c4d722d3c3b6ec4287"), "728x90 key kept");
  assert.ok(ads.includes('"in-content"') && ads.includes("692e8ad0501b9b61c92c01872bfb616d"), "300x250 key kept");
  assert.ok(ads.includes('"native"') && ads.includes("container-2c7fbcf60b2715e7f36e56df564c39a1"), "Native key kept");
  const banned = "arap" + "lhn";
  for (const f of ["assets/js/ads.js", "assets/js/app.js", "assets/js/tools.js", "index.html"]) {
    const src = read(f);
    assert.ok(!src.includes(banned), f + " must not contain the Smartlink host");
    assert.ok(!src.includes("noteGenuine" + "Download"), f + " must not contain the download hook");
  }
  assert.ok(!/smartlink\s*:/i.test(ads), "no smartlink config");
  assert.ok(!ads.includes("PASTE_"), "no placeholders left");
  assert.ok(!/popunder|social.?bar/i.test(ads.replace(/No popunder, no social bar/g, "")), "no popunder/social bar code");
  // one Native per page: loader dedupes + inserts only when absent, near tool
  assert.ok(ads.includes('querySelectorAll(\'.ad-slot[data-slot="native"]\')'), "native dedupe");
  assert.ok(ads.includes("tool.insertAdjacentElement"), "native inserted after tool/result");
  assert.ok(ads.includes('el.classList.add("filled")') && ads.includes("el.remove()"), "label on fill + collapse unfilled");
  const css = read("assets/css/style.css");
  assert.ok(css.includes(".ad-label{display:none!important}"), "label hidden until fill");
  assert.ok(css.includes(".ad-slot.filled .ad-label{display:block!important"), "label shown only on fill");
});
check("downloads still work without the Smartlink hook", () => {
  const app = read("assets/js/app.js");
  assert.ok(app.includes("a.click()"), "report download click present");
  assert.ok(app.includes('a.download = "contrastkit-report.txt"'));
  assert.ok(app.includes('a.download = "contrastkit-palette-matrix.csv"'));
  const tools = read("assets/js/tools.js");
  assert.ok(tools.includes("a.click()") && tools.includes("a.download = name"), "tools download helper intact");
});
check("every page: <=1 static Native, homepage exactly one page-top + one Native", () => {
  const pages = ["index.html", "404.html", "about/index.html", "privacy/index.html",
    "wcag-guide/index.html", "link-contrast-checker/index.html", "image-contrast-checker/index.html",
    "gradient-contrast-checker/index.html", "apca-contrast-checker/index.html",
    "palette-contrast-matrix/index.html", "non-text-contrast-checker/index.html",
    "contrast-exemptions-logos-disabled-buttons/index.html"];
  for (const p of pages) {
    const html = read(p);
    assert.ok((html.match(/data-slot="native"/g) || []).length <= 1, p + " >1 native");
    assert.equal((html.match(/data-slot="page-top"/g) || []).length, 1, p + " page-top count");
    assert.ok(!html.includes("arap" + "lhn"), p + " smartlink host");
  }
  const home = read("index.html");
  assert.equal((home.match(/data-slot="native"/g) || []).length, 1, "homepage one native");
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
check("static HTML truth: bg panel ships #FFFFFF, fg panel ships #777777", () => {
  const html = read("index.html");
  const bgPanel = html.slice(html.indexOf('data-panel="bg"'), html.indexOf('data-panel="bg"') + 1200);
  const fgPanel = html.slice(html.indexOf('data-panel="fg"'), html.indexOf('data-panel="fg"') + 1200);
  assert.ok(bgPanel.includes('value="#FFFFFF"'), "bg picker + hex must ship #FFFFFF");
  assert.ok(!bgPanel.includes('value="#777777"'), "bg panel must not ship the fg default");
  assert.ok(fgPanel.includes('value="#777777"'), "fg panel keeps #777777");
  assert.ok(html.includes("on background <span data-preview-bg>#FFFFFF</span>"), "preview story matches");
});
check("pair-checker carries the new static containers (app.js wires behaviour)", () => {
  const html = read("index.html");
  for (const frag of ['id="fg-error"', 'id="bg-error"', 'id="verdict-live"', 'aria-live="polite"',
    'id="apca-box"', 'id="apca-value"', 'id="apca-note"', "apca-caveat",
    "APCA is the candidate method for a future WCAG 3",
    'id="cvd-strip"', "How this pair looks with colour-vision differences",
    "calculated on the real colours",
    'id="pv-size"', 'type="range" id="pv-size" min="12" max="32" value="16"',
    'id="pv-bold"', 'id="pv-large-note"',
    'id="copy-result"', "Copy result", 'id="copy-link"', "Copy link to this pair",
    "Colour — hex, rgb(), hsl() or a name",
    '<div class="matrix-scroll"><div data-matrix></div></div>']) {
    assert.ok(html.includes(frag), `missing ${frag}`);
  }
});
check("fixer select: three distinct targets, no duplicate 4.5", () => {
  const html = read("index.html");
  const sel = html.slice(html.indexOf("data-fix-level"), html.indexOf("</select>", html.indexOf("data-fix-level")));
  const values = [...sel.matchAll(/<option value="([\d.]+)"/g)].map((m) => m[1]);
  assert.deepEqual(values, ["3", "4.5", "7"]);
  assert.ok(sel.includes("AA large text &amp; UI components (3:1)"));
  assert.ok(sel.includes("AA normal text (4.5:1) — also AAA large"));
  assert.ok(sel.includes("AAA normal text (7:1)"));
});
check("SEO: description lengths, og:image dims, title lead, sitemap lastmod", () => {
  const desc = (html) => html.match(/<meta name="description" content="([^"]*)">/)[1];
  assert.ok(desc(read("index.html")).length <= 165, "homepage description ≤165");
  assert.ok(desc(read("wcag-guide/index.html")).length <= 165, "guide description ≤165");
  assert.notEqual(desc(read("index.html")), desc(read("wcag-guide/index.html")), "descriptions unique");
  const html = read("index.html");
  assert.ok(html.includes('<meta property="og:image:width" content="1200">'));
  assert.ok(html.includes('<meta property="og:image:height" content="630">'));
  assert.ok(html.includes('<meta property="og:image:type" content="image/png">'));
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.startsWith("Color Contrast Checker — Free WCAG"), "title leads with the query");
  assert.ok(title.length <= 65, `homepage title ≤65 chars (got ${title.length})`);
  const sm = read("sitemap.xml");
  assert.ok((sm.match(/<lastmod>2026-12-16<\/lastmod>/g) || []).length >= 9, "lastmod on every sitemap entry");
});
check("CSS: no dead fleet-template selectors, motion/focus/44px systems present", () => {
  const css = read("assets/css/style.css");
  for (const dead of [".wordle-boxes", ".daily-", ".save-menu", ".chip-score", ".tabs", ".tab{",
    ".letter-card", ".score-table", ".chip-wrap", ".chip-save", ".save-note", ".wordflow",
    ".dict-status", ".tool-hint", ".no-results", ".result-count", ".show-all", ".flow-head",
    ".fld-big", ".list-add-form", ".list-rename-form", "outline:none"]) {
    assert.ok(!css.includes(dead), `dead CSS still present: ${dead}`);
  }
  assert.ok(css.includes("--ease:cubic-bezier(.2,.7,.2,1)"), "single easing variable");
  assert.ok(css.includes("prefers-reduced-motion: reduce"), "reduced-motion block");
  assert.ok(css.includes(":focus-visible"), "focus-visible rings");
  assert.ok(css.includes(".matrix-scroll{overflow-x:auto"), "matrix scrolls inside its wrapper");
  assert.ok(css.includes(".chip-remove") && css.includes("min-height:44px"), "44px targets");
  assert.ok(css.includes('.ad-slot[data-size="728x90"]{min-height:90px}'), "ad reserve 728x90");
  assert.ok(css.includes('.ad-slot[data-size="300x250"]{min-height:250px}'), "ad reserve 300x250");
  assert.ok(css.includes('.ad-slot[data-size="native"]{min-height:120px}'), "ad reserve native");
});
check("privacy: honest ads wording, colours-never-leave line intact", () => {
  const html = read("privacy/index.html");
  assert.ok(html.includes("shows ads served"), "ads are live since 11 Dec — privacy says so");
  assert.ok(html.includes("may use cookies"), "ad cookies disclosed");
  assert.ok(html.includes("never uploaded"), "image checker privacy stated");
  assert.ok(html.includes("never sent to a server"), "colours never leave the device");
  assert.ok(html.includes("local storage only"), "localStorage-only line kept");
});
check("guide + about + privacy + 404 exist", () => {
  for (const p of ["wcag-guide/index.html", "about/index.html", "privacy/index.html", "404.html"]) {
    assert.ok(existsSync(root + p), p);
  }
});
check("tool pages: exist, canonical, unique titles/descriptions, ad slots, tools.js", () => {
  const pages = ["link-contrast-checker", "image-contrast-checker", "gradient-contrast-checker",
    "apca-contrast-checker", "palette-contrast-matrix", "non-text-contrast-checker"];
  const titles = new Set(), descs = new Set();
  const sm = read("sitemap.xml");
  for (const slug of pages) {
    const html = read(slug + "/index.html");
    assert.ok(html.includes(`<link rel="canonical" href="https://contrast-kit.pages.dev/${slug}/">`), slug + " canonical");
    assert.ok(sm.includes(`<loc>https://contrast-kit.pages.dev/${slug}/</loc>`), slug + " in sitemap");
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const desc = html.match(/<meta name="description" content="([^"]*)">/)[1];
    assert.ok(title.length <= 70, slug + " title ≤70 (" + title.length + ")");
    assert.ok(desc.length >= 120 && desc.length <= 165, slug + " desc 120-165 (" + desc.length + ")");
    assert.ok(!titles.has(title) && !descs.has(desc), slug + " title/desc unique");
    titles.add(title); descs.add(desc);
    for (const slot of ["page-top", "in-content", "page-bottom"]) {
      assert.ok(html.includes(`data-slot="${slot}"`), slug + " slot " + slot);
    }
    assert.equal((html.match(/data-slot="page-bottom"/g) || []).length, 1, slug + " one page-bottom slot");
    assert.ok((html.match(/data-slot="native"/g) || []).length <= 1, slug + " at most one static native (loader inserts the one)");
    assert.ok(html.includes("/assets/js/tools.js"), slug + " loads tools.js");
    assert.ok(html.includes("accessibility is more than contrast"), slug + " honest limitation");
    assert.ok(html.includes('"@type":"WebApplication"') || html.includes('"@type": "WebApplication"'), slug + " app schema");
  }
});
check("tool pages carry their working hooks", () => {
  assert.ok(read("link-contrast-checker/index.html").includes('data-tool="link"'));
  assert.ok(read("link-contrast-checker/index.html").includes("data-link-underline"));
  assert.ok(read("image-contrast-checker/index.html").includes("data-img-canvas"));
  assert.ok(read("image-contrast-checker/index.html").includes('accept="image/*"'));
  assert.ok(read("gradient-contrast-checker/index.html").includes("data-grad-level"));
  assert.ok(read("apca-contrast-checker/index.html").includes("data-preset-fg"));
  assert.ok(read("palette-contrast-matrix/index.html").includes("data-pal-csv"));
  assert.ok(read("non-text-contrast-checker/index.html").includes('data-tool="nontext"'));
  assert.ok(read("non-text-contrast-checker/index.html").includes("data-nt-kind"));
  assert.ok(read("contrast-exemptions-logos-disabled-buttons/index.html").includes("/non-text-contrast-checker/"));
  assert.ok(read("index.html").includes("Answer in 10 seconds"));
  assert.ok(read("sitemap.xml").includes("contrast-exemptions-logos-disabled-buttons"));
  const tools = read("assets/js/tools.js");
  for (const frag of ["worstOverGradient", "nearestShade", "getImageData", "apcaContrast"]) {
    assert.ok(tools.includes(frag), "tools.js missing " + frag);
  }
});
check("homepage: eyedropper + exports + tool cards, theme-color", () => {
  const html = read("index.html");
  for (const frag of ["data-eyedropper", "data-export-csv", "data-copy-css",
    "/link-contrast-checker/", "/image-contrast-checker/", "/gradient-contrast-checker/",
    "/apca-contrast-checker/", "/palette-contrast-matrix/", 'name="theme-color"']) {
    assert.ok(html.includes(frag), "missing " + frag);
  }
  assert.ok(read("assets/js/app.js").includes("EyeDropper"), "eyedropper wired feature-detected");
});

console.log(`\nsite.test.mjs: ${passed}/${passed} passed`);
