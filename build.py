#!/usr/bin/env python3
"""ContrastKit — WCAG colour-contrast checker suite.
Static build, fleet pattern. Colour #2962FF (hard blue) on white.
The engine is exact WCAG 2.x contrast mathematics (assets/js/contrast.js);
everything runs in the visitor's browser — colours never leave the device."""
import json, os, re

BASE = "https://contrast-kit.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "7 December 2026"
INDEXNOW_KEY = "288beefc61ff507a5fb6c6aab225c274"

NAV = [("Pair Checker", "/#pair-checker"), ("Palette Matrix", "/#palette-matrix"),
       ("Saved Palettes", "/#saved-palettes"), ("WCAG Guide", "/wcag-guide/"), ("About", "/about/")]

DISCLAIMER = ("ContrastKit checks colour contrast only, using the WCAG 2.x formula. "
              "Automated contrast checks cover colour only — accessibility is more than contrast: "
              "keyboard access, focus order, labels, alt text and more all matter, and no automated "
              "checker can certify that a site is accessible or legally compliant.")


def head(title, desc, path, ld_extra="", noindex=False):
    url = BASE + path
    ld = ('{"@context":"https://schema.org","@type":"WebSite","name":"ContrastKit","url":"' + BASE + '/"}')
    robots = '<meta name="robots" content="noindex, follow">' if noindex else ''
    canon = '' if noindex else f'<link rel="canonical" href="{url}">'
    # GA property is created in the launch chain; the gtag block is added then (fleet pattern).
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="ContrastKit">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/style.css">
<script type="application/ld+json">{ld}</script>
{ld_extra}
</head>
<body>
<header class="site-head">
  <div class="head-in">
    <a class="brand" href="/"><span class="logo-mark"><img src="/assets/img/logo.svg" alt="" width="38" height="38"></span>Contrast<span>Kit</span></a>
    <nav>{''.join(f'<a href="{h}">{t}</a>' for t, h in NAV)}</nav>
  </div>
</header>
<main>
<div class="ad-slot leader-slot" data-slot="page-top" data-size="728x90"></div>
"""


SISTERS = [
    ("Data File Workbench", "D", "#5D4037", "https://datafileworkbench.pages.dev", "Convert & clean data files in your browser"),
    ("Image Tools Hub", "I", "#6A1B9A", "https://imagetoolshub-38j.pages.dev", "Image tools in your browser"),
    ("PDF Tools Hub", "P", "#B3261E", "https://pdftoolshub.pages.dev", "PDF tools in your browser"),
]


def sisters():
    cards = "".join(
        f'<a class="sister-card" style="--sc:{c}" href="{u}">'
        f'<span class="sister-mark">{m}</span><span class="sister-body"><strong>{n}</strong>'
        f'<span>{d}</span></span><span class="sister-go">Open →</span></a>'
        for n, m, c, u, d in SISTERS)
    return f"""<section class="sisters">
  <h2>Related sites</h2>
  <div class="sister-grid">{cards}</div>
</section>
"""


# ------------------------------------------------------------ fleet directory
DIRECTORY = [('Study & Scholarships',
  [('ScholarPath', 'https://web.scholarpath.workers.dev', 'Scholarships for Pakistani students'),
   ('Scholarship Deadline Wire', 'https://scholarship-deadline-wire.pages.dev', 'Verified scholarship deadlines, dated'),
   ('Test Arena', 'https://test-arena-1nz.pages.dev', 'Every type of test, every level — timed mocks'),
   ('Result Hub', 'https://result-hub.pages.dev', 'Board notifications, past papers & study PDFs'),
   ('Meritwala', 'https://meritwala.pages.dev', 'MDCAT merit calculator'),
   ('GradeHisab', 'https://gradehisab.pages.dev', 'GPA & CGPA calculator'),
   ('Typing Test Hub', 'https://typingtesthub.pages.dev', 'Typing speed test & courses'),
   ('FundsProof', 'https://fundsproof.pages.dev', 'Proof-of-funds calculator for visas')]),
 ('Travel & Visas',
  [('ETA Atlas', 'https://eta-atlas.pages.dev', 'ETA, ESTA & ETIAS checker'),
   ('Arrival Atlas', 'https://arrival-atlas.pages.dev', 'Digital arrival forms guide'),
   ('Travel Rules Wire', 'https://travel-rules-wire.pages.dev', 'Travel rules, dated changes'),
   ('Descent Atlas', 'https://citizenship-atlas.pages.dev', 'Citizenship by descent checker'),
   ('Work-Abroad Finder', 'https://work-abroad-finder.pages.dev', 'Work abroad by passport & age'),
   ('UAE Fines Hub', 'https://uae-fines-hub.pages.dev', 'UAE fines & overstay costs'),
   ('Gulf Settlement Wire', 'https://gulf-settlement-wire.pages.dev', 'Gulf gratuity & settlement rights'),
   ('PaperChain', 'https://paperchain.pages.dev', 'Apostille & attestation chain builder'),
   ('CanIPackIt', 'https://canipackit.pages.dev', 'Food & customs packing checker'),
   ('Family Rights Atlas', 'https://family-rights-atlas.pages.dev', 'Spouse & dependant rights abroad')]),
 ('Creator Tools',
  [('CreatorFlow', 'https://creatorsflow-ai.pages.dev', 'Free tools for YouTubers'),
   ('SubtitleFlow', 'https://subtitleflow-ai.pages.dev', 'Subtitle tools & converters'),
   ('Creator Money Wire', 'https://creator-money-wire.pages.dev', 'YouTube pay & policy news'),
   ('YT Earnings', 'https://yt-earnings.pages.dev', 'YouTube money calculator'),
   ('PriceMyDeal', 'https://pricemydeal.pages.dev', 'Brand-deal price calculator'),
   ('CutMint', 'https://cutmint.pages.dev', 'Auto video editor in your browser'),
   ('SoundMint', 'https://soundmint-b7t.pages.dev', 'Beat maker & voice studio'),
   ('ToonMint', 'https://toonmint.pages.dev', 'Cartoon & animation maker'),
   ('PhotoMint', 'https://photomint.pages.dev', 'Photo editor & ID photos'),
   ('GuestMint', 'https://guestmint.pages.dev', 'Record podcast guests remotely'),
   ('ClipMint', 'https://clipmint-580.pages.dev', 'Shorts clipping & captions service')]),
 ('Money & Pakistan Tools',
  [('PakCalc', 'https://pakcalc.pages.dev', 'Pakistan income tax calculator'),
   ('BijliHisab', 'https://bijlihisab.pages.dev', 'Electricity bill calculator'),
   ('PhoneHisab', 'https://phonehisab.pages.dev', 'Mobile PTA tax calculator')]),
 ('Everyday Tools',
  [('Data File Workbench', 'https://datafileworkbench.pages.dev', 'Convert & clean data files'),
   ('PDF Tools Hub', 'https://pdftoolshub.pages.dev', 'PDF tools in your browser'),
   ('Image Tools Hub', 'https://imagetoolshub-38j.pages.dev', 'Image tools in your browser'),
   ('Text Tools Hub', 'https://texttoolshub.pages.dev', 'Word counter & text tools'),
   ('DraftMint', 'https://draftmint.pages.dev', 'Writing tools & word finder'),
   ('Datemint', 'https://datemint.pages.dev', 'Age & date calculators'),
   ('Qraftly', 'https://qraftly.pages.dev', 'QR code maker'),
   ('PehchanPhoto', 'https://pehchanphoto.pages.dev', 'ID photo maker'),
   ('Word Solver', 'https://word-solver-94j.pages.dev', 'Unscrambler, anagram solver & Wordle helper'),
   ('ContrastKit', 'https://contrast-kit.pages.dev', 'WCAG colour-contrast checker suite')]),
 ('Fun & Entertainment',
  [('Playpocket', 'https://playpocket.pages.dev', '200 free browser games'),
   ('Dreamland', 'https://dreamlandhd.pages.dev', 'Free legal movies & anime'),
   ('Dreamland Audio', 'https://dreamland-audio.pages.dev', 'Free audiobooks read aloud'),
   ('AniMint', 'https://animint.pages.dev', 'Anime charts, seasons & manga'),
   ('Anime Watch-Order Wire', 'https://anime-watch-order-wire.pages.dev', 'Anime watch orders & filler skips'),
   ('Mehndi Studio', 'https://mehndi-studio-bh9.pages.dev', 'Mehndi designs for every occasion'),
   ('Whirlpop', 'https://whirlpop.pages.dev', 'Spin wheel & name picker'),
   ('PartyMint', 'https://partymint.pages.dev', 'Multiplayer party games on phones')]),
 ('Hub', [('WebMint', 'https://webmintpk.pages.dev', 'All our sites in one hub')])]


def directory():
    def esc(s):
        return s.replace("&", "&amp;")
    groups = ""
    for gname, entries in DIRECTORY:
        links = "".join(
            f'<li><a href="{u}"><strong>{esc(n)}</strong> — {esc(l)}</a></li>'
            for n, u, l in entries)
        groups += f'<div class="fleet-group"><h3>{esc(gname)}</h3><ul>{links}</ul></div>'
    return ('<section class="fleet-dir" id="all-our-websites">\n'
            '  <h2>All our websites</h2>\n'
            '  <p class="small">Every free tool and guide in the WebMint fleet — one family, no sign-ups.</p>\n'
            f'  <div class="fleet-grid">{groups}</div>\n'
            '</section>\n')


def foot():
    # Smartlink: when this site's Adsterra Smartlink key exists, add the labelled
    # "Sponsored" footer link here (fleet pattern — see assets/js/ads.js config).
    return f"""<div class="ad-slot" data-slot="page-bottom" data-size="native"></div>
</main>
{sisters()}
<footer class="site-foot">
  <div class="site-foot-in">
  <p><strong>ContrastKit</strong> — every colour pair in your palette, checked against WCAG in your browser. Facts checked {CHECKED}.</p>
  <p class="foot-note">{DISCLAIMER}</p>
  <p class="small"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/wcag-guide/">WCAG Guide</a> · <a href="/#all-our-websites">All our websites</a></p>
  </div>
</footer>
<script src="/assets/js/ads.js" defer></script>
<script src="/assets/js/contrast.js" defer></script>
<script src="/assets/js/app.js" defer></script>
</body>
</html>
"""


def breadcrumb_ld(title, path):
    label = title.split(" — ")[0].split(" | ")[0]
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "ContrastKit", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": label, "item": BASE + path}]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def page(title, desc, path, body, ld_extra=""):
    if path != "/":
        ld_extra = ld_extra + breadcrumb_ld(title, path)
    return head(title, desc, path, ld_extra) + body + (directory() if path == "/" else "") + foot()


def faq_ld(faqs):
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q,
                            "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


def faq_html(faqs):
    return "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in faqs)


def app_ld(name, path):
    data = {"@context": "https://schema.org", "@type": "WebApplication",
            "name": name, "url": BASE + path, "applicationCategory": "DesignApplication",
            "operatingSystem": "Any (browser)", "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}
    return '<script type="application/ld+json">' + json.dumps(data) + '</script>'


# ------------------------------------------------------------ tool markup
def colour_panel(which, label, default):
    return f"""<div class="colour-panel" data-panel="{which}">
  <h3>{label}</h3>
  <div class="swatch" data-swatch></div>
  <label class="fld-label" for="hex-{which}">Colour — hex, rgb(), hsl() or a name</label>
  <div class="picker-row">
    <input type="color" data-picker value="{default}" aria-label="{label} colour picker">
    <input type="text" id="hex-{which}" data-hex value="{default}" placeholder="#RRGGBB" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="{label} — hex, rgb(), hsl() or a name">
  </div>
  <p class="field-error" id="{which}-error" hidden></p>
  <div class="hsl-row"><label for="hsl-{which}-h">Hue</label><input id="hsl-{which}-h" type="range" min="0" max="360" step="1" data-hsl="h"><span class="hsl-val" data-hsl-val="h">0°</span></div>
  <div class="hsl-row"><label for="hsl-{which}-s">Saturation</label><input id="hsl-{which}-s" type="range" min="0" max="100" step="1" data-hsl="s"><span class="hsl-val" data-hsl-val="s">0%</span></div>
  <div class="hsl-row"><label for="hsl-{which}-l">Lightness</label><input id="hsl-{which}-l" type="range" min="0" max="100" step="1" data-hsl="l"><span class="hsl-val" data-hsl-val="l">0%</span></div>
</div>"""


PAIR_TOOL = f"""
<div class="pair-grid">
  {colour_panel("fg", "Text colour", "#777777")}
  <div class="swap-wrap"><button type="button" class="btn swap-btn" data-swap title="Swap text and background colours" aria-label="Swap colours">⇄</button></div>
  {colour_panel("bg", "Background colour", "#FFFFFF")}
</div>
<div class="preview" data-preview>
  <p class="pv-large">Large text — headings and big UI type (18pt+, or 14pt+ bold)</p>
  <p class="pv-normal">Normal text — body copy like this sentence is judged at the strictest ratio, because small letterforms are the hardest to read at low contrast.</p>
  <p class="pv-meta">Text <span data-preview-fg>#777777</span> on background <span data-preview-bg>#FFFFFF</span></p>
</div>
<div class="pv-controls">
  <label>Text size <input type="range" id="pv-size" min="12" max="32" value="16"></label>
  <label><input type="checkbox" id="pv-bold"> Bold</label>
  <p id="pv-large-note"></p>
</div>
<p class="ratio-line">Contrast ratio<br><span class="ratio-big" data-ratio>4.48:1</span></p>
<div class="badges">
  <span class="badge" data-badge="aaNormal">AA · normal text (4.5:1)<b data-badge-state>—</b></span>
  <span class="badge" data-badge="aaLarge">AA · large text (3:1)<b data-badge-state>—</b></span>
  <span class="badge" data-badge="aaaNormal">AAA · normal text (7:1)<b data-badge-state>—</b></span>
  <span class="badge" data-badge="aaaLarge">AAA · large text (4.5:1)<b data-badge-state>—</b></span>
  <span class="badge" data-badge="ui">UI components &amp; graphics (3:1)<b data-badge-state>—</b></span>
</div>
<p id="verdict-live" aria-live="polite" class="vh"></p>
<div id="apca-box" class="apca-box"><span id="apca-value"></span><p id="apca-note"></p><p class="apca-caveat">APCA is the candidate method for a future WCAG 3 — it is not today's legal standard. The WCAG 2 verdicts above are the ones the law uses.</p></div>
<div class="cvd-block">
  <h3>How this pair looks with colour-vision differences</h3>
  <div id="cvd-strip" class="cvd-strip"></div>
  <p class="small">Simulations only change how the preview looks — every ratio and verdict on this page is calculated on the real colours you picked.</p>
</div>
<p class="copy-row"><button id="copy-result" class="btn">Copy result</button>
<button id="copy-link" class="btn">Copy link to this pair</button></p>
<section>
  <h2>Fix my colour</h2>
  <p>Failing a level? Pick the level you need and ContrastKit searches lightness in fine steps —
  hue and saturation untouched — for the <strong>nearest</strong> shade of the text colour, and
  separately of the background colour, that genuinely passes. No lookup tables: every candidate
  shade is run through the real WCAG formula.</p>
  <label class="fld fld-inline">Target level
    <select data-fix-level>
      <option value="3">AA large text &amp; UI components (3:1)</option>
      <option value="4.5" selected>AA normal text (4.5:1) — also AAA large</option>
      <option value="7">AAA normal text (7:1)</option>
    </select>
  </label>
  <div data-fix-result></div>
</section>
"""

MATRIX_TOOL = """
<form class="tool-form" data-palette-form autocomplete="off">
  <label class="fld">Add colours — paste hex values in any text (brand guidelines, CSS, a spec…)
    <textarea class="paste-box" data-palette-input placeholder="e.g. #2962FF, #111111, #F5F5F5 — up to 8 colours in the palette"></textarea>
  </label>
  <p><button class="btn" type="submit">Add colours</button>
  <button class="btn ghost" type="button" data-add-pair>Add the pair-checker colours</button></p>
  <p class="small" data-palette-note role="status"></p>
</form>
<div class="chips" data-palette-chips></div>
<div class="matrix-scroll"><div data-matrix></div></div>
<div class="legend">
  <span><i class="cell-aaa"></i> AAA (7:1+)</span>
  <span><i class="cell-aa"></i> AA normal (4.5:1+)</span>
  <span><i class="cell-large"></i> Large text / UI only (3:1+)</span>
  <span><i class="cell-fail"></i> Fails everything</span>
</div>
<div data-worst></div>
<p><button class="btn" type="button" data-export>Download the report (.txt)</button></p>
"""

SAVED_TOOL = """
<form class="list-create-form" data-save-form autocomplete="off">
  <input type="text" data-save-name maxlength="60" placeholder="Palette name — e.g. Brand blues" aria-label="Palette name">
  <button class="btn" type="submit">Save current palette</button>
</form>
<p class="small" data-save-note role="status"></p>
<div data-saved-list></div>
"""

FAQS = [
    ("What contrast ratio do I actually need?",
     "For WCAG 2.x AA — the level most laws and procurement rules point at — normal text needs "
     "4.5:1 against its background, and large text needs 3:1. AAA is stricter: 7:1 for normal text "
     "and 4.5:1 for large text. Icons, input borders, chart lines and other UI components and "
     "meaningful graphics need 3:1 against adjacent colours."),
    ("What counts as large text in WCAG?",
     "Text at 18 point (about 24 CSS pixels) or larger, or 14 point (about 18.66 CSS pixels) or "
     "larger if it is bold. Anything smaller is normal text and is judged at the stricter ratio."),
    ("How is the ratio calculated?",
     "Each colour's relative luminance is computed from its sRGB channels: every channel is "
     "linearised (c/12.92 at or below 0.03928, otherwise ((c+0.055)/1.055)^2.4), then weighted "
     "L = 0.2126R + 0.7152G + 0.0722B. The ratio is (L1 + 0.05) / (L2 + 0.05), lighter over darker, "
     "so it always falls between 1:1 (identical colours) and 21:1 (black on white). ContrastKit "
     "runs exactly this formula — the same one the WCAG specification defines."),
    ("Why does mid-grey text on white fail so often?",
     "#777777 on white is 4.48:1 — a hair under the 4.5:1 AA line for normal text, so it fails AA "
     "for body copy while passing for large text. One step darker, #767676, is 4.54:1 and passes. "
     "Grey body text is the single most common contrast failure on the web, and it is usually this close."),
    ("Does passing contrast mean my site is accessible?",
     "No. Contrast is one criterion among many — keyboard access, visible focus, form labels, alt "
     "text, heading structure, motion and more all matter. Automated contrast checks cover colour "
     "only — accessibility is more than contrast. Use this tool for the colour part, and test the rest too."),
    ("Is ContrastKit free? Where do my colours go?",
     "Completely free, no account, no sign-up. Every calculation runs in your browser and your "
     "colours never leave your device — there is no server receiving them. Saved palettes are "
     "stored in your browser's local storage only."),
]

PAGES = {}

# ------------------------------------------------------------ homepage
PAGES["index.html"] = page(
    "ContrastKit — WCAG Colour Contrast Checker & Fixer",
    "Free WCAG contrast checker: test any colour pair, fix a failing colour to the nearest passing shade, and check a whole palette in one matrix. No sign-up.",
    "/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>Every colour pair, checked — <span>and fixed</span></h1>
  <p class="lede">Low contrast is the most common accessibility failure on the web. ContrastKit
  checks a pair against every WCAG level, finds the nearest shade that passes when one fails,
  tests a whole palette in a single matrix, and exports the report — instantly, in your browser.</p>
</section>
<section id="pair-checker">
  <h2>Pair checker</h2>
  {PAIR_TOOL}
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section id="palette-matrix">
  <h2>Palette matrix — every pair at once</h2>
  <p>Most checkers test one pair at a time. Paste up to 8 colours and see all of them against all
  of them: every ratio, colour-coded by the highest level it passes, with the worst pairs called
  out first — those are the ones your visitors will struggle with.</p>
  {MATRIX_TOOL}
</section>
<section id="saved-palettes">
  <h2>Saved palettes</h2>
  <p>Keep the palettes you check often. They are stored in this browser only (localStorage) —
  no account, nothing uploaded — and load back into the matrix in one click.</p>
  {SAVED_TOOL}
</section>
<section>
  <h2>The WCAG contrast requirements, plainly</h2>
  <div class="steps">
    <div class="step"><strong>AA normal text — 4.5:1</strong>Body copy, links, labels, table text. This is the line most sites fail and the one that matters most.</div>
    <div class="step"><strong>AA large text — 3:1</strong>Headings and large type: 18pt (24px) or larger, or 14pt (18.66px) or larger in bold.</div>
    <div class="step"><strong>AAA — 7:1 / 4.5:1</strong>The enhanced level: 7:1 for normal text, 4.5:1 for large. Aimed at maximising readability, including for many low-vision readers.</div>
    <div class="step"><strong>UI components — 3:1</strong>Button and input borders, icon outlines, chart lines and focus indicators must reach 3:1 against the colours next to them (WCAG 1.4.11).</div>
  </div>
  <p>The full walkthrough — formula, worked examples and the pairs that fail most — is in the
  <a href="/wcag-guide/">WCAG contrast guide</a>.</p>
</section>
<section>
  <h2>Why this is suddenly a legal question, not just good design</h2>
  <p>In Europe, the European Accessibility Act (EAA) has applied since <strong>28 June 2025</strong>:
  covered products and services sold in the EU — including e-commerce and other consumer-facing
  digital services — must meet accessibility requirements, and WCAG-based standards are the usual
  technical reference. In the United States, the ADA has long been applied to websites by courts
  and regulators, with WCAG as the benchmark they cite. Which rules reach your specific site
  depends on what you sell, where, and how big you are — this page states the general picture only
  and is not legal advice. What is not in doubt: contrast is the most frequently failed requirement
  of all, and the cheapest one to check before it becomes someone else's complaint.</p>
  <p class="small">Honest limitation: automated contrast checks cover colour only — accessibility is more than contrast.</p>
</section>
<section>
  <h2>Questions, answered honestly</h2>
  {faq_html(FAQS)}
</section>""", faq_ld(FAQS) + app_ld("ContrastKit", "/"))

# ------------------------------------------------------------ guide
_guide_faqs = [
    ("Is #767676 really the lightest grey that passes AA on white?",
     "For a pure neutral grey used as normal text on pure white, yes: #767676 gives 4.54:1 and "
     "#777777 gives 4.48:1, just under the 4.5:1 line. Coloured greys differ, because luminance "
     "weights green far more than blue — always check the actual pair, which is what the checker is for."),
    ("Do links need 4.5:1 if they are underlined?",
     "The link text itself still needs 4.5:1 against its background as normal text. If a link is "
     "identified by colour alone (no underline or other cue), WCAG's use-of-colour guidance also "
     "looks at its contrast against the surrounding body text — one more reason underlines are the safer default."),
]
PAGES["wcag-guide/index.html"] = page(
    "WCAG Contrast Guide — Ratios, Thresholds & the Pairs That Fail | ContrastKit",
    "The WCAG 2.x contrast rules explained: AA and AAA thresholds, large-text rules, the ratio formula, and the colour pairs that fail most — with the numbers.",
    "/wcag-guide/", f"""
<section class="hero">
  <p class="kicker">WCAG Contrast Guide</p>
  <h1>Contrast, <span>explained with the numbers</span></h1>
  <p class="lede">Everything on this page can be verified in the <a href="/#pair-checker">pair checker</a> —
  type the colours in and the same ratios come out, because both use the one formula WCAG defines.</p>
</section>
<section>
  <h2>The thresholds</h2>
  <table class="data"><thead><tr><th>Level</th><th>Normal text</th><th>Large text</th><th>UI components &amp; graphics</th></tr></thead>
  <tbody>
    <tr><th>AA (WCAG 1.4.3)</th><td>4.5:1</td><td>3:1</td><td>3:1 (WCAG 1.4.11)</td></tr>
    <tr><th>AAA (WCAG 1.4.6)</th><td>7:1</td><td>4.5:1</td><td>—</td></tr>
  </tbody></table>
  <p><strong>Large text</strong> means at least 18 point (≈24px), or at least 14 point (≈18.66px)
  and bold. Logos and purely decorative text are exempt from the criteria, and so is text that is
  part of an inactive (disabled) component — but body copy, links, buttons and form labels are not.</p>
  <h2>How the formula works</h2>
  <p>WCAG measures <em>relative luminance</em> — how bright a colour is to human vision, not how
  bright it looks in a hex code. Green dominates the weighting (0.7152), red contributes 0.2126 and
  blue just 0.0722, which is why a vivid blue and a vivid green with the same hex brightness can
  have wildly different ratios. The ratio is (L1 + 0.05) / (L2 + 0.05): 1:1 for identical colours,
  21:1 for black on white, and nothing outside that range.</p>
  <h2>The pairs that fail, over and over</h2>
  <ul class="notes">
    <li><strong>Mid-grey text on white</strong> — the classic. #777777 on white is 4.48:1: fine for a headline, a fail for the body text it is usually used for. #767676 (4.54:1) is the lightest neutral grey that passes AA on white.</li>
    <li><strong>White text on a bright brand colour</strong> — saturated mid-tone blues, oranges and greens look bold, but white on them often lands between 2:1 and 3.5:1. It may pass for a large button label and fail for the small print right beside it.</li>
    <li><strong>Light grey on light grey</strong> — placeholder text, disabled-looking labels and footer small print layered on tinted backgrounds routinely sit near 2:1, below even the large-text line.</li>
    <li><strong>Coloured text on a tint of itself</strong> — a mid-blue link on a pale-blue panel shares hue, so the eye sees harmony while the luminance gap is tiny. Contrast is about luminance, not hue difference.</li>
  </ul>
  <p>None of these need a redesign: the <a href="/#pair-checker">fix-my-colour search</a> moves
  lightness the smallest possible amount until the pair passes, keeping the hue your brand chose.</p>
  <h2>The legal backdrop, stated carefully</h2>
  <p>The European Accessibility Act has been in force since 28 June 2025 for covered products and
  services in the EU, and the ADA is applied to websites in the US with WCAG as the usual technical
  benchmark. Whether a specific duty reaches a specific site is a legal question this guide does not
  answer — it is not legal advice. The practical point stands on its own: readers with low vision,
  ageing eyes or a phone in bright sunlight meet your contrast choices first.</p>
  <p class="small">Honest limitation: automated contrast checks cover colour only — accessibility is more than contrast.</p>
</section>
<section><h2>Common questions</h2>{faq_html(_guide_faqs)}</section>""",
    faq_ld(_guide_faqs))

# ------------------------------------------------------------ about / privacy / 404
PAGES["about/index.html"] = page(
    "About ContrastKit — Exact WCAG Math, Nothing Uploaded",
    "How ContrastKit works: the exact WCAG 2.x luminance formula, a computed nearest-shade fixer, a full palette matrix, and what the site deliberately does not claim.",
    "/about/", f"""
<section class="hero"><h1>About <span>ContrastKit</span></h1></section>
<section>
<p>ContrastKit exists because the standard contrast checkers stop at one pair and a pass/fail.
Real design work is a palette: a brand colour against white, black, two tints and a dark-mode
surface, in body text and headings and button borders at once. So this site checks the whole
matrix, calls out the worst pairs, and — when a pair fails — searches for the nearest shade that
passes instead of leaving you to drag a lightness slider by eye.</p>
<h2>How the numbers are produced</h2>
<ul class="notes">
<li><strong>The exact WCAG 2.x formula.</strong> sRGB channels are linearised, weighted 0.2126 / 0.7152 / 0.0722 into relative luminance, and combined as (L1 + 0.05) / (L2 + 0.05). Black on white is 21.00, white on white is 1.00, #777777 on white is 4.48 — check them yourself in the tool.</li>
<li><strong>A computed fixer, not a lookup.</strong> The fix search steps lightness in 0.1-point increments in both directions and returns the first shade whose real rounded hex passes — the nearest passing shade by construction.</li>
<li><strong>Everything on-device.</strong> The checker, matrix, fixer, saved palettes and report all run in your browser. Your colours are never sent to a server; saved palettes live in your browser's local storage only.</li>
</ul>
<h2>What ContrastKit is not</h2>
<p>{DISCLAIMER}</p>
<p class="small">Facts checked {CHECKED}.</p>
</section>""")

PAGES["privacy/index.html"] = page(
    "Privacy — ContrastKit",
    "Every check runs in your browser. Your colours are never sent to a server, and there is no account.",
    "/privacy/", """
<section class="hero"><h1>Privacy</h1></section>
<section>
<p>Every tool on ContrastKit runs entirely in your browser: the colours you type, paste or pick
are matched on your own device — they are never sent to a server, logged, or shared. Saved
palettes are stored in your browser's local storage only, never sent anywhere, and are deleted
if you clear this site's data. The report export is generated on your device and downloaded
directly. There is no account and we ask for no personal details. This site is built to show
ads served by Adsterra: ad slots are reserved on its pages, and when ads are active, Adsterra
and its partners may use cookies to show and measure those ads.</p>
</section>""")

PAGES["404.html"] = head("Page not found — ContrastKit", "That page is not here.", "/404.html", noindex=True) + """
<section class="hero"><h1>404 — <span>nothing to contrast here</span></h1>
<p class="lede">That page does not exist. The checker does:</p>
<p><a class="btn" href="/">Open ContrastKit</a></p></section>""" + foot()


def build():
    for rel, html in PAGES.items():
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
    urls = [BASE + ("/" if rel == "index.html" else "/" + rel.replace("index.html", "")) for rel in PAGES if rel != "404.html"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"<url><loc>{u}</loc><lastmod>2026-12-08</lastmod></url>" for u in sorted(urls)]
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    # IndexNow key file (fleet pattern — key recorded in CHAIN_OWED.md)
    with open(os.path.join(ROOT, INDEXNOW_KEY + ".txt"), "w", encoding="utf-8") as f:
        f.write(INDEXNOW_KEY)
    print(f"ContrastKit built: {len(PAGES)} pages (incl. 404)")


if __name__ == "__main__":
    build()
