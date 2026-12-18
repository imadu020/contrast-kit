#!/usr/bin/env python3
"""ContrastKit — WCAG colour-contrast checker suite.
Static build, fleet pattern. Colour #2962FF (hard blue) on white.
The engine is exact WCAG 2.x contrast mathematics (assets/js/contrast.js);
everything runs in the visitor's browser — colours never leave the device."""
import json, os, re

BASE = "https://contrast-kit.pages.dev"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHECKED = "16 December 2026"
LASTMOD = "2026-12-16"
INDEXNOW_KEY = "288beefc61ff507a5fb6c6aab225c274"

NAV = [("Pair Checker", "/#pair-checker"), ("Palette Matrix", "/palette-contrast-matrix/"),
       ("Link Checker", "/link-contrast-checker/"), ("Image Checker", "/image-contrast-checker/"),
       ("WCAG Guide", "/wcag-guide/"), ("About", "/about/")]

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
<meta name="google-site-verification" content="4cG-Xgdo_r61ClE7yeh8MrbAPYSqcxFUXi9z2Y-alfo">
<meta name="theme-color" content="#2962FF">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}{canon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Contrast Kit">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="ContrastKit — free WCAG color contrast checker and fixer">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}/og-image.png">
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="stylesheet" href="/assets/css/style.css?v=rounded18">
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
    # Smartlink (placement 32792865, wired 11 Dec 2026) lives ONLY on the
    # genuine-download hook in assets/js/ads.js — deliberately no footer link.
    return f"""<div class="ad-slot" data-slot="page-bottom" data-size="native"></div>
</main>
{sisters()}
<footer class="site-foot">
  <div class="site-foot-in">
  <p><strong>ContrastKit</strong> — every colour pair in your palette, checked against WCAG in your browser. Facts checked {CHECKED}.</p>
  <p class="foot-note">{DISCLAIMER}</p>
  <p class="small"><a href="/">Color Contrast Checker</a> · <a href="/palette-contrast-matrix/">Palette Matrix</a> · <a href="/link-contrast-checker/">Link Contrast Checker</a> · <a href="/image-contrast-checker/">Image Contrast Checker</a> · <a href="/gradient-contrast-checker/">Gradient Contrast Checker</a> · <a href="/apca-contrast-checker/">APCA Checker</a> · <a href="/non-text-contrast-checker/">Non-Text Contrast Checker</a> · <a href="/wcag-guide/">WCAG Guide</a> · <a href="/contrast-exemptions-logos-disabled-buttons/">Contrast Exemptions</a></p>
  <p class="small"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/#all-our-websites">All our websites</a></p>
  </div>
</footer>
<script src="/assets/js/ads.js?v=ads16d" defer></script>
<script src="/assets/js/contrast.js" defer></script>
<script src="/assets/js/app.js" defer></script>
<script src="/assets/js/tools.js" defer></script>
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
    <button type="button" class="btn ghost list-btn" data-eyedropper="{which}" hidden>Pick from screen</button>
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
<p><button class="btn" type="button" data-export>Download the report (.txt)</button>
<button class="btn ghost" type="button" data-export-csv>Download matrix (.csv)</button>
<button class="btn ghost" type="button" data-copy-css>Copy CSS variables</button></p>
"""

SAVED_TOOL = """
<form class="list-create-form" data-save-form autocomplete="off">
  <input type="text" data-save-name maxlength="60" placeholder="Palette name — e.g. Brand blues" aria-label="Palette name">
  <button class="btn" type="submit">Save current palette</button>
</form>
<p class="small" data-save-note role="status"></p>
<div data-saved-list></div>
"""

def simple_panel(name, label, default):
    """Compact colour field wired by assets/js/tools.js on the tool pages."""
    return f"""<div class="colour-panel" data-cfield="{name}">
  <h3>{label}</h3>
  <div class="swatch" data-cswatch style="background:{default}"></div>
  <label class="fld-label" for="c-{name}">Colour — hex, rgb(), hsl() or a name</label>
  <div class="picker-row">
    <input type="color" data-cpick value="{default}" aria-label="{label} colour picker">
    <input type="text" id="c-{name}" data-ctext value="{default}" placeholder="#RRGGBB" autocomplete="off" spellcheck="false" aria-label="{label} — hex, rgb(), hsl() or a name">
  </div>
  <p class="field-error" data-cerror hidden></p>
</div>"""


def tool_cards():
    cards = [
        ("Pair checker & fixer", "/#pair-checker", "Any two colours: every WCAG verdict, APCA score, colour-vision preview and the nearest passing shade."),
        ("Palette contrast matrix", "/palette-contrast-matrix/", "Paste up to 8 brand colours and check every pair at once, worst first, with CSV and CSS export."),
        ("Link contrast checker", "/link-contrast-checker/", "Link vs background and link vs surrounding text — the 3:1 rule for links without underlines."),
        ("Image contrast checker", "/image-contrast-checker/", "Upload a screenshot or mockup and click the text and its background to sample the real colours."),
        ("Gradient contrast checker", "/gradient-contrast-checker/", "Text over a gradient fails at its weakest point — find that worst-case ratio and fix the text colour."),
        ("APCA contrast checker", "/apca-contrast-checker/", "The WCAG 3 candidate Lc score beside the WCAG 2 ratio, including pairs where the two disagree."),
        ("Non-text contrast checker", "/non-text-contrast-checker/", "Buttons, input borders, focus rings, icons and chart lines: the WCAG 1.4.11 3:1 rule, checked with a live mock component and a nearest-shade fix."),
        ("What is exempt from contrast?", "/contrast-exemptions-logos-disabled-buttons/", "Logos, disabled buttons and pure decoration — the three narrow WCAG exemptions, and what is not exempt."),
    ]
    inner = "".join(
        f'<a class="step tool-card" href="{u}"><strong>{t}</strong>{d}</a>' for t, u, d in cards)
    return ('<section><div class="ad-slot" data-slot="in-content"></div>'
            f'<h2>Every contrast job, one free toolkit</h2><div class="steps">{inner}</div></section>')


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
    ("What contrast do buttons, borders and focus indicators need?",
     "3:1 against the colours next to them, under WCAG 1.4.11 (non-text contrast) — input borders, "
     "checkbox outlines, icon-only buttons, focus rings and chart lines. A button whose text label "
     "already identifies it does not need a contrasting border, but its label still needs 4.5:1 "
     "against the fill. Test yours in the non-text contrast checker."),
    ("Are logos and disabled buttons exempt from contrast rules?",
     "Yes — logotypes, purely decorative content and inactive (disabled) components are the three "
     "narrow exemptions in WCAG 1.4.3. Taglines, placeholder text and enabled controls are not exempt."),
    ("Is ContrastKit free? Where do my colours go?",
     "Completely free, no account, no sign-up. Every calculation runs in your browser and your "
     "colours never leave your device — there is no server receiving them. Saved palettes are "
     "stored in your browser's local storage only."),
]

PAGES = {}

# ------------------------------------------------------------ homepage
PAGES["index.html"] = page(
    "Color Contrast Checker — Free WCAG AA/AAA & Fixer | ContrastKit",
    "Free online color contrast checker: test any pair against WCAG AA/AAA, fix a failing color to the nearest passing shade, and check a whole palette. No sign-up.",
    "/", f"""
<section class="hero">
  <h1>Color contrast checker — every pair checked, <span>and fixed</span></h1>
  <p class="lede">Pick two colours. See the ratio, every WCAG verdict, and the nearest shade that passes. Free — colours never leave your device.</p>
</section>
<section id="pair-checker">
  <h2>Pair checker</h2>
  {PAIR_TOOL}
</section>
<div class="ad-slot" data-slot="native"></div>
<div class="ad-slot leader-slot" data-slot="page-top"></div>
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
{tool_cards()}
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
</section>
<section class="qa10" aria-label="Answer in 10 seconds">
  <h2>Answer in 10 seconds</h2>
  <h3>What contrast ratio do I need for WCAG AA?</h3>
  <p>4.5:1 for normal text, 3:1 for large text (24px+, or 18.66px+ bold). AAA raises normal text to 7:1.</p>
  <h3>What contrast do buttons, borders and focus indicators need?</h3>
  <p>3:1 against adjacent colours under WCAG 1.4.11, where the boundary is needed to identify the
  component or its state. A pale #D1D5DB input border on white is only 1.47:1 — it fails.
  <a href="/non-text-contrast-checker/">Check yours</a>.</p>
  <h3>Are logos exempt from contrast requirements?</h3>
  <p>Yes — logotypes are exempt under WCAG 1.4.3. Surrounding text, including taglines, is not automatically exempt.</p>
  <h3>Do disabled buttons need to pass contrast?</h3>
  <p>Inactive components are exempt under 1.4.3. The moment the button becomes enabled, it must pass.</p>
  <p class="trust">✓ Free · ✓ No sign-up · ✓ Runs on your device — nothing uploaded</p>
  <div class="links"><a href="/non-text-contrast-checker/">Non-text contrast checker</a><a href="/contrast-exemptions-logos-disabled-buttons/">Contrast exemptions explained</a><a href="/wcag-guide/">WCAG guide</a><a href="/link-contrast-checker/">Link contrast checker</a><a href="/palette-contrast-matrix/">Palette matrix</a><a href="/apca-contrast-checker/">APCA checker</a></div>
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
    "WCAG Contrast Guide — AA/AAA Ratios & Thresholds | ContrastKit",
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
  <h2>Check the hard cases, not just flat pairs</h2>
  <p>Real interfaces rarely fail on a plain pair in isolation. Links identified by colour alone
  need 3:1 against the surrounding text as well as 4.5:1 against the background — test all three
  colours in the <a href="/link-contrast-checker/">link contrast checker</a>. Text over a gradient
  must pass at the gradient's weakest point, which the
  <a href="/gradient-contrast-checker/">gradient contrast checker</a> finds for you. Colours trapped
  in a screenshot or mockup can be sampled directly in the
  <a href="/image-contrast-checker/">image contrast checker</a>, a whole brand palette can be
  audited at once in the <a href="/palette-contrast-matrix/">palette contrast matrix</a>, and the
  <a href="/apca-contrast-checker/">APCA checker</a> shows how the WCAG 3 candidate method judges
  the same pair. Buttons, input borders, focus rings and icons follow the separate 3:1 non-text
  rule (1.4.11) — test them in the <a href="/non-text-contrast-checker/">non-text contrast
  checker</a> — and logos, disabled controls and pure decoration are covered in
  <a href="/contrast-exemptions-logos-disabled-buttons/">what is exempt from contrast</a>.</p>
</section>
<section><h2>Common questions</h2>{faq_html(_guide_faqs)}</section>""",
    faq_ld(_guide_faqs))

# ------------------------------------------------------------ tool pages (11 Dec 2026)
_link_faqs = [
    ("Do links need 3:1 against surrounding text if they are underlined?",
     "No. The 3:1 link-versus-surrounding-text requirement applies when colour is the only thing "
     "identifying the link. An underline (or another non-colour cue) satisfies the use-of-colour "
     "criterion on its own — but the link text still needs 4.5:1 against its background as normal text."),
    ("Why does my blue link fail against black body text?",
     "Because the ratio is about luminance distance, and a mid-blue sits between black and white: "
     "it can reach 4.5:1 against white while staying under 3:1 against near-black text. Darkening "
     "the link helps against the background but hurts against the body text — the fix search on "
     "this page finds the nearest shade that satisfies both at once, when one exists."),
]
PAGES["link-contrast-checker/index.html"] = page(
    "Link Contrast Checker — Link vs Text & Background | ContrastKit",
    "Free link contrast checker: test link colour against its background (4.5:1) and against surrounding body text (3:1), with a nearest-shade fix. No sign-up.",
    "/link-contrast-checker/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>Link contrast checker — <span>all three colours at once</span></h1>
  <p class="lede">A link has two contrast jobs, not one: 4.5:1 against its background like any
  normal text, and — if it is not underlined — 3:1 against the body text around it, so colour is
  not the only clue that it is a link. Most pair checkers test only the first. This one tests
  both, plus the body text itself, and finds the nearest link shade that passes everything.</p>
</section>
<section data-tool="link">
  <h2>Check your link colours</h2>
  <div class="pair-grid pair-grid-3">
    {simple_panel("link", "Link colour", "#2962FF")}
    {simple_panel("body", "Surrounding text colour", "#171A21")}
    {simple_panel("bg", "Background colour", "#FFFFFF")}
  </div>
  <label class="check-row"><input type="checkbox" data-link-underline> My links are underlined (or marked another non-colour way)</label>
  <div class="preview" data-link-preview>
    <p>This is ordinary body text with <a href="#" data-link-sample onclick="return false">a link inside the sentence</a>
    so you can see whether it stands out from the words around it, not just from the background.</p>
  </div>
  <div data-results aria-live="polite"></div>
  <div data-link-fix></div>
  <p class="copy-row"><button type="button" class="btn" data-copy-tool>Copy result</button></p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section>
  <h2>How to fix a failing link colour</h2>
  <ol class="notes">
    <li><strong>Underline first.</strong> It removes the 3:1-against-text requirement entirely and is the clearest signal for every reader, including in bright sunlight and print.</li>
    <li><strong>Then fix the background ratio.</strong> The link still needs 4.5:1 against its background; the fix above moves only lightness, keeping your brand hue.</li>
    <li><strong>Check hover and visited states too</strong> — each state is a different colour pair, and the visited purple is a classic failure.</li>
    <li><strong>Re-check in dark mode.</strong> A link that passes on white often fails both tests on a dark surface; swap the three colours and run it again.</li>
  </ol>
  <p>Checking a plain text pair instead? Use the <a href="/#pair-checker">pair checker</a>. The
  rules behind the numbers are in the <a href="/wcag-guide/">WCAG contrast guide</a>.</p>
</section>
<section><h2>Common questions</h2>{faq_html(_link_faqs)}</section>""",
    faq_ld(_link_faqs) + app_ld("ContrastKit Link Contrast Checker", "/link-contrast-checker/"))

_image_faqs = [
    ("Is my image uploaded anywhere?",
     "No. The image is read by your browser and drawn on a canvas on your device; sampling reads "
     "pixels locally. Nothing is sent to a server — close the tab and the image is gone."),
    ("Why sample a screenshot instead of using the design file's hex values?",
     "Because what ships is not always what was designed: compression, overlays, transparency and "
     "anti-aliasing change the rendered colour. Sampling the actual pixels checks what visitors "
     "really see. Sample from the middle of a letterform and a flat area of background, avoiding edges."),
]
PAGES["image-contrast-checker/index.html"] = page(
    "Image Contrast Checker — Sample a Screenshot | ContrastKit",
    "Free image contrast checker: upload a screenshot or mockup, click the text and background to sample their real colours, and get the WCAG ratio. Nothing uploaded.",
    "/image-contrast-checker/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Image never leaves your device</p>
  <h1>Image contrast checker — <span>sample the real pixels</span></h1>
  <p class="lede">Text over a photo, a button in a mockup, a chart label in a screenshot: the
  colours that matter are the rendered ones. Open your image, click the text, click its
  background, and get the exact WCAG ratio and verdicts. Try it on the built-in demo first —
  no file needed.</p>
</section>
<section data-tool="image">
  <h2>Sample your image</h2>
  <p><label class="btn" for="img-file">Open an image…</label>
  <input type="file" id="img-file" data-img-file accept="image/*" class="vh">
  <button type="button" class="btn ghost" data-img-demo>Use the demo image</button></p>
  <p class="small" data-img-note role="status">Demo image shown. Open your own screenshot or mockup to check real colours — it stays on this device.</p>
  <div class="pv-controls" role="radiogroup" aria-label="What the next click samples">
    <label><input type="radio" name="sample-mode" value="fg" checked> Next click samples the <strong>text</strong></label>
    <label><input type="radio" name="sample-mode" value="bg"> Next click samples the <strong>background</strong></label>
  </div>
  <div class="img-wrap"><canvas data-img-canvas width="960" height="420" aria-label="Image to sample. Click to pick a colour."></canvas></div>
  <div class="pair-grid">
    {simple_panel("fg", "Sampled text colour", "#FFFFFF")}
    <div class="swap-wrap"><button type="button" class="btn swap-btn" data-img-swap title="Swap sampled colours" aria-label="Swap sampled colours">⇄</button></div>
    {simple_panel("bg", "Sampled background colour", "#2962FF")}
  </div>
  <div class="preview" data-img-preview>
    <p class="pv-large">Sampled pair at large size</p>
    <p class="pv-normal">And at body-text size, where the strict 4.5:1 AA line applies.</p>
  </div>
  <div data-results aria-live="polite"></div>
  <p class="copy-row"><button type="button" class="btn" data-copy-tool>Copy result</button>
  <a class="btn ghost" data-img-open-pair href="/">Open this pair in the full checker &amp; fixer</a></p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section>
  <h2>How to sample honestly</h2>
  <ul class="notes">
    <li><strong>Sample the middle of a letter</strong>, not its anti-aliased edge — edge pixels are blends and flatter the result.</li>
    <li><strong>Sample the background right behind the text</strong>, especially over photos: the weakest spot behind the words is the one that counts.</li>
    <li><strong>Check several spots</strong> on a photo or gradient background and keep the worst ratio; the <a href="/gradient-contrast-checker/">gradient checker</a> does this automatically for CSS gradients.</li>
    <li><strong>JPEG artefacts shift colours</strong> slightly. For a borderline result, confirm with the source hex values in the <a href="/#pair-checker">pair checker</a>.</li>
  </ul>
</section>
<section><h2>Common questions</h2>{faq_html(_image_faqs)}</section>""",
    faq_ld(_image_faqs) + app_ld("ContrastKit Image Contrast Checker", "/image-contrast-checker/"))

_gradient_faqs = [
    ("Which point of the gradient does WCAG judge?",
     "WCAG does not name a single point — the text must be readable everywhere it sits, so the "
     "honest test is the weakest point behind the text: the place where the gradient colour is "
     "closest in luminance to the text colour. That worst-case ratio is what this checker reports."),
    ("Does the gradient angle matter?",
     "Not for the worst case. Angle changes where the weak point falls on screen, not which "
     "colours the gradient passes through. What matters is the two end colours and the text colour."),
]
PAGES["gradient-contrast-checker/index.html"] = page(
    "Gradient Contrast Checker — Worst-Case Text Ratio | ContrastKit",
    "Free gradient contrast checker: find the weakest point behind text on a CSS gradient, get the true worst-case WCAG ratio, and fix the text colour. No sign-up.",
    "/gradient-contrast-checker/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>Gradient contrast checker — <span>the worst point counts</span></h1>
  <p class="lede">White text on a blue-to-sky gradient can pass at the dark end and vanish at the
  light end. Checking one end — or the average — hides the failure. This checker samples the
  whole gradient, reports the weakest ratio your text actually sits on, and finds the nearest
  text shade that passes everywhere.</p>
</section>
<section data-tool="gradient">
  <h2>Check text over a gradient</h2>
  <div class="pair-grid pair-grid-3">
    {simple_panel("text", "Text colour", "#FFFFFF")}
    {simple_panel("from", "Gradient start", "#2962FF")}
    {simple_panel("to", "Gradient end", "#90CAF9")}
  </div>
  <div class="preview grad-preview" data-grad-preview>
    <p class="pv-large">Headline over your gradient</p>
    <p class="pv-normal">Body text over the same gradient — read the worst-case verdict below, not the prettiest spot.</p>
  </div>
  <div data-results aria-live="polite"></div>
  <label class="fld fld-inline">Fix target
    <select data-grad-level>
      <option value="3">AA large text &amp; UI (3:1)</option>
      <option value="4.5" selected>AA normal text (4.5:1)</option>
      <option value="7">AAA normal text (7:1)</option>
    </select>
  </label>
  <div data-grad-fix></div>
  <p class="copy-row"><button type="button" class="btn" data-copy-tool>Copy result</button></p>
  <p class="small">Sampling: 201 points along the gradient, interpolated in sRGB the way CSS
  renders a default linear-gradient. Multi-stop gradients: check each adjacent pair of stops —
  the worst segment is your answer.</p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section>
  <h2>Fixing gradient text without killing the design</h2>
  <ul class="notes">
    <li><strong>Darken the light end</strong> rather than the whole gradient — the weak point is almost always the end nearest the text luminance.</li>
    <li><strong>Add a scrim:</strong> a semi-transparent dark overlay behind the text block raises the worst case everywhere at once. Sample the result in the <a href="/image-contrast-checker/">image checker</a>.</li>
    <li><strong>Keep body text off gradients</strong> where you can; reserve gradient backgrounds for large headlines, which only need 3:1.</li>
    <li><strong>Never judge by the middle.</strong> The midpoint colour is the one place your text may never actually sit.</li>
  </ul>
</section>
<section><h2>Common questions</h2>{faq_html(_gradient_faqs)}</section>""",
    faq_ld(_gradient_faqs) + app_ld("ContrastKit Gradient Contrast Checker", "/gradient-contrast-checker/"))

_apca_faqs = [
    ("Should I use APCA or WCAG 2 to pass an audit?",
     "WCAG 2. Audits, laws and procurement rules cite WCAG 2.x ratios today; APCA is the "
     "candidate method being developed for WCAG 3 and has no compliance threshold yet. Use WCAG "
     "to pass, and APCA as a second opinion on how readable the pair really feels."),
    ("Why can a pair pass WCAG AA but score poorly on APCA?",
     "The WCAG ratio treats dark-on-light and light-on-dark identically and overstates contrast "
     "for dark pairs. #777777 on black passes AA at 4.69:1, yet APCA gives it only Lc −31 — "
     "spot-text territory. APCA models polarity and perceived lightness, so it catches that case."),
]
PAGES["apca-contrast-checker/index.html"] = page(
    "APCA Contrast Checker — Lc Score vs WCAG Ratio | ContrastKit",
    "Free APCA contrast checker: get the WCAG 3 candidate Lc score beside the WCAG 2 ratio, see the readability bands, and where the two methods disagree.",
    "/apca-contrast-checker/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>APCA contrast checker — <span>Lc beside the WCAG ratio</span></h1>
  <p class="lede">APCA (Accessible Perceptual Contrast Algorithm) is the candidate contrast
  method for WCAG 3. Instead of a ratio it gives a signed lightness-contrast score, Lc, that
  knows which colour is the text. Check any pair both ways — and see the pairs where today's
  legal standard and tomorrow's candidate disagree.</p>
</section>
<section data-tool="apca">
  <h2>Check a pair both ways</h2>
  <div class="pair-grid">
    {simple_panel("fg", "Text colour", "#767676")}
    <div class="swap-wrap"><button type="button" class="btn swap-btn" data-apca-swap title="Swap text and background colours" aria-label="Swap colours">⇄</button></div>
    {simple_panel("bg", "Background colour", "#FFFFFF")}
  </div>
  <p class="copy-row">
    <button type="button" class="btn ghost" data-preset-fg="#767676" data-preset-bg="#FFFFFF">Try #767676 on white</button>
    <button type="button" class="btn ghost" data-preset-fg="#777777" data-preset-bg="#000000">Try #777777 on black</button>
    <button type="button" class="btn ghost" data-preset-fg="#FFFFFF" data-preset-bg="#2962FF">Try white on brand blue</button>
  </p>
  <div class="preview" data-apca-preview>
    <p class="pv-large">Large text in your pair</p>
    <p class="pv-normal">Body text in your pair — the size APCA is strictest about, and the size most audits measure.</p>
  </div>
  <div data-results aria-live="polite"></div>
  <p class="copy-row"><button type="button" class="btn" data-copy-tool>Copy result</button>
  <a class="btn ghost" data-apca-open-pair href="/">Open this pair in the full checker &amp; fixer</a></p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section>
  <h2>Reading the Lc score</h2>
  <table class="data"><thead><tr><th>|Lc|</th><th>APCA guidance</th></tr></thead><tbody>
    <tr><td>90+</td><td>Preferred for body text</td></tr>
    <tr><td>75+</td><td>Minimum for body text</td></tr>
    <tr><td>60+</td><td>Content text — large or fluent reading, not small body copy</td></tr>
    <tr><td>45+</td><td>Large headlines and bold text</td></tr>
    <tr><td>30+</td><td>Spot text only</td></tr>
    <tr><td>15+</td><td>Non-text elements such as borders and icons</td></tr>
  </tbody></table>
  <p>The sign encodes polarity: positive Lc is dark text on a light background, negative is
  light text on dark. Strength is the absolute value — Lc −75 is as strong as Lc +75. These
  bands are APCA's own readability guidance, not a legal threshold; the WCAG 2 verdicts remain
  the ones audits use. The maths here is the official apca-w3 implementation, verified against
  its published test pairs.</p>
  <h2>Where the two methods disagree</h2>
  <ul class="notes">
    <li><strong>#767676 on white</strong> passes WCAG AA for normal text (4.54:1) but scores Lc +72 — below APCA's 75 body-text minimum.</li>
    <li><strong>#777777 on black</strong> passes WCAG AA (4.69:1) yet scores only Lc −31, because WCAG overstates dark pairs and ignores polarity.</li>
    <li><strong>White on #2962FF</strong> passes WCAG AA (4.90:1) and scores Lc −79, comfortably readable by both methods.</li>
  </ul>
  <p>Use the preset buttons above to see each case live, then fix any failing pair in the
  <a href="/#pair-checker">pair checker</a>.</p>
</section>
<section><h2>Common questions</h2>{faq_html(_apca_faqs)}</section>""",
    faq_ld(_apca_faqs) + app_ld("ContrastKit APCA Contrast Checker", "/apca-contrast-checker/"))

_palette_faqs = [
    ("How many colours can the matrix check?",
     "Up to 8 colours — 28 unique pairs, each shown in both directions because text-on-background "
     "is not the same design decision as background-on-text, even though the ratio is symmetric. "
     "For a larger design system, run the matrix per theme or per component family."),
    ("What do I do with the CSV and CSS export?",
     "The CSV drops into a spreadsheet or audit document with every pair's ratio and verdicts. "
     "The CSS variables paste straight into a stylesheet as design tokens, so the palette you "
     "checked is the palette that ships."),
]
PAGES["palette-contrast-matrix/index.html"] = page(
    "Palette Contrast Matrix — Check Every Colour Pair | ContrastKit",
    "Free accessible palette checker: paste up to 8 brand colours, see every pair's WCAG ratio in one matrix, worst pairs first, with CSV and CSS export.",
    "/palette-contrast-matrix/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>Palette contrast matrix — <span>every pair, at once</span></h1>
  <p class="lede">Brand palettes fail in combinations nobody checked: the accent on the tint,
  the grey on the dark surface. Paste up to 8 colours — from brand guidelines, CSS or a spec —
  and see all of them against all of them, colour-coded by WCAG level, worst pairs first.</p>
</section>
<section data-tool="palette">
  <h2>Check your palette</h2>
  <form class="tool-form" data-pal-form autocomplete="off">
    <label class="fld">Add colours — paste hex, rgb() or hsl() values in any text
      <textarea class="paste-box" data-pal-input placeholder="e.g. #2962FF, #111111, #F5F5F5 — up to 8 colours"></textarea>
    </label>
    <p><button class="btn" type="submit">Add colours</button>
    <button class="btn ghost" type="button" data-pal-clear>Clear palette</button></p>
    <p class="small" data-pal-note role="status"></p>
  </form>
  <div class="chips" data-pal-chips></div>
  <div class="matrix-scroll"><div data-pal-matrix></div></div>
  <div class="legend">
    <span><i class="cell-aaa"></i> AAA (7:1+)</span>
    <span><i class="cell-aa"></i> AA normal (4.5:1+)</span>
    <span><i class="cell-large"></i> Large text / UI only (3:1+)</span>
    <span><i class="cell-fail"></i> Fails everything</span>
  </div>
  <div data-pal-worst></div>
  <p><button class="btn" type="button" data-pal-csv>Download matrix (.csv)</button>
  <button class="btn ghost" type="button" data-pal-css>Copy CSS variables</button></p>
  <p class="small">Click any cell to open that pair in the full checker with the nearest-shade fixer.</p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section>
  <h2>How to use the matrix like a design system audit</h2>
  <ol class="notes">
    <li><strong>Paste the real tokens</strong> — text, background, surface, accent, muted, border — not the marketing swatches.</li>
    <li><strong>Read the worst pairs first.</strong> They are listed under the matrix; each one is a combination a visitor may actually meet.</li>
    <li><strong>Decide allowed combinations</strong> and write them down: which colours may carry body text (4.5:1+), which are large-text or decoration only.</li>
    <li><strong>Fix at the token level</strong> with the <a href="/#pair-checker">nearest-shade fixer</a>, then re-run the matrix — one token change can break a different pair.</li>
    <li><strong>Export the evidence:</strong> CSV for the audit file, CSS variables for the stylesheet.</li>
  </ol>
</section>
<section><h2>Common questions</h2>{faq_html(_palette_faqs)}</section>""",
    faq_ld(_palette_faqs) + app_ld("ContrastKit Palette Contrast Matrix", "/palette-contrast-matrix/"))



# ------------------------------------------------------------ non-text contrast (16 Dec 2026, mined Q7)
_nontext_faqs = [
    ("What contrast ratio do input borders need?",
     "3:1 against the adjacent background under WCAG 1.4.11, when the border is what shows the field "
     "exists. The popular pale border #D1D5DB on white measures only 1.47:1 and fails; #949494 on "
     "white is 3.03:1 and passes. W3C's own failing example is a #AAAAAA border at 2.32:1."),
    ("Does a filled button need 3:1 against the page background?",
     "Not if its text label already identifies it as a button. WCAG 1.4.11 covers the visual "
     "information needed to identify a component, so a labelled button needs no contrasting "
     "boundary — but the label still needs 4.5:1 against the fill as normal text (1.4.3), and its "
     "focus indicator still needs 3:1 against the colours next to it."),
    ("What contrast does a focus indicator need?",
     "A custom focus ring, outline or border change needs 3:1 against the adjacent colours under "
     "1.4.11 — the page colour if the ring sits outside the control, the control fill if it sits "
     "inside. A bright yellow ring like #FACC15 on white is only 1.53:1 and effectively invisible "
     "to many low-vision users. WCAG 2.2 also adds focus appearance at AAA (2.4.13): at least a "
     "2 CSS pixel perimeter with 3:1 between focused and unfocused states."),
    ("Are disabled buttons and decorative icons exempt?",
     "Yes. Inactive components are exempt from both 1.4.3 and 1.4.11, unmodified browser-default "
     "controls are exempt, and graphics that carry no information (pure decoration, logos, photos) "
     "do not need 3:1. The moment a control is enabled, or an icon is the only sign of an action, "
     "the rule applies."),
    ("Is 2.99:1 close enough for the 3:1 rule?",
     "No. W3C states the thresholds are exact and must not be rounded: 2.99:1 fails 3:1, just as "
     "4.499:1 fails 4.5:1. Aim a little past the line so anti-aliasing and colour-profile shifts "
     "do not drop you under it."),
]
PAGES["non-text-contrast-checker/index.html"] = page(
    "Non-Text Contrast Checker — Buttons, Borders & Focus | ContrastKit",
    "Free non-text contrast checker for WCAG 1.4.11: test input borders, button outlines, focus rings, icons and chart lines against the 3:1 rule, with a fix.",
    "/non-text-contrast-checker/", f"""
<section class="hero">
  <p class="kicker">Free · No sign-up · Colours never leave your device</p>
  <h1>Non-text contrast checker — <span>buttons, borders &amp; focus rings at 3:1</span></h1>
  <p class="lede">Text is only half the rule. WCAG 1.4.11 requires <strong>3:1 against adjacent
  colours</strong> for whatever a user needs to see to identify a control or its state: input
  borders, checkbox outlines, icon-only buttons, focus indicators and chart lines. Pick the
  component, enter its colour and the colour next to it, and see the verdict on a live mock —
  plus the nearest shade that passes.</p>
</section>
<section data-tool="nontext">
  <h2>Check your component</h2>
  <label class="fld fld-inline">Component
    <select data-nt-kind>
      <option value="input" selected>Text input border</option>
      <option value="focus">Focus ring / outline</option>
      <option value="checkbox">Checkbox or radio outline &amp; tick</option>
      <option value="icon">Icon-only button (search, close, menu)</option>
      <option value="button">Button fill or outline (only cue it is a button)</option>
      <option value="chart">Chart line or meaningful graphic</option>
    </select>
  </label>
  <div class="pair-grid">
    {simple_panel("comp", "Component colour", "#D1D5DB")}
    {simple_panel("adj", "Adjacent colour (next to it)", "#FFFFFF")}
  </div>
  <div class="preview" data-nt-preview aria-hidden="true"></div>
  <div data-results aria-live="polite"></div>
  <div data-nt-fix></div>
  <p class="copy-row"><button type="button" class="btn" data-copy-tool>Copy result &amp; CSS</button>
  <button type="button" class="btn ghost" data-nt-clear>Clear saved check</button></p>
  <p class="small" data-nt-note role="status"></p>
</section>
<div class="ad-slot" data-slot="in-content" data-size="300x250"></div>
<section class="qa10" aria-label="Answer in 10 seconds">
  <h2>Answer in 10 seconds</h2>
  <h3>What contrast do buttons, borders and focus indicators need?</h3>
  <p>3:1 against adjacent colours (WCAG 1.4.11) for the parts needed to identify the component or
  its state. Button <em>labels</em> are text: 4.5:1 against the fill. A labelled button needs no
  contrasting border; a disabled one is exempt.</p>
  <p class="trust">✓ Free · ✓ No sign-up · ✓ Runs on your device — nothing uploaded</p>
</section>
<section>
  <h2>What needs 3:1 — and what does not</h2>
  <table class="data"><thead><tr><th>Part of the page</th><th>What must reach 3:1</th><th>Against</th></tr></thead>
  <tbody>
    <tr><td>Text input with a visible border</td><td>The border</td><td>Colour outside the field</td></tr>
    <tr><td>Input shown only by its fill</td><td>The fill</td><td>Colour around the field</td></tr>
    <tr><td>Button with a text label</td><td>Nothing around it — the label is text (4.5:1 vs fill)</td><td>— (focus ring still needs 3:1)</td></tr>
    <tr><td>Icon-only button</td><td>The icon</td><td>Its background</td></tr>
    <tr><td>Checkbox / radio / toggle</td><td>Outline, and the tick, dot or thumb showing state</td><td>Page outside; box inside</td></tr>
    <tr><td>Focus indicator</td><td>The ring, outline or border change</td><td>Colour next to it (page or fill)</td></tr>
    <tr><td>Chart lines &amp; meaningful graphics</td><td>The parts needed to understand the content</td><td>Adjacent colours</td></tr>
    <tr><td>Disabled controls, decoration, logos</td><td>Exempt</td><td>—</td></tr>
  </tbody></table>
  <p>Worked examples, measured with the same formula this page uses: a #D1D5DB input border on
  white is <strong>1.47:1</strong> (fail — the most common design-system border), W3C's #AAAAAA
  example is <strong>2.32:1</strong> (fail), a #9D9D9D checkbox outline is <strong>2.71:1</strong>
  (fail), and #949494 on white is <strong>3.03:1</strong> (pass). Thresholds are exact — 2.99:1
  does not round up.</p>
  <h2>How to fix a failing component</h2>
  <ol class="notes">
    <li><strong>Darken (or lighten) only the boundary.</strong> The fix above moves lightness the smallest amount that reaches 3:1, keeping your hue — a border rarely needs a redesign.</li>
    <li><strong>Do not rely on a label to excuse a faint border.</strong> A label says what a field is for, not where it is; if the border is the only sign of the field, it needs 3:1.</li>
    <li><strong>Check every state.</strong> Hover, checked, selected and focused are separate colour pairs; the focus ring is the one most often forgotten.</li>
    <li><strong>Re-check in dark mode.</strong> A border that passes on white can vanish on a dark surface — swap the adjacent colour and run it again.</li>
  </ol>
  <p>Checking text instead? Use the <a href="/#pair-checker">pair checker</a> (4.5:1) or the
  <a href="/link-contrast-checker/">link contrast checker</a>. What is exempt is explained in
  <a href="/contrast-exemptions-logos-disabled-buttons/">contrast exemptions</a>, and the full
  thresholds table is in the <a href="/wcag-guide/">WCAG contrast guide</a>.</p>
  <p class="small">Honest limitation: automated contrast checks cover colour only — accessibility is more than contrast. This page explains a technical standard and is not legal advice.</p>
</section>
<section><h2>Common questions</h2>{faq_html(_nontext_faqs)}</section>""",
    faq_ld(_nontext_faqs) + app_ld("ContrastKit Non-Text Contrast Checker", "/non-text-contrast-checker/"))

# ------------------------------------------------------------ exemptions (12 Dec page, integrated into generator 16 Dec)
_exempt_faqs = [
    ("What contrast ratio do I need for WCAG AA?",
     "4.5:1 for normal text, 3:1 for large text (24px+, or 18.66px+ bold). AAA raises normal text to 7:1."),
    ("Are logos exempt from contrast requirements?",
     "Yes — logotypes are exempt under WCAG 1.4.3. Surrounding text, including taglines, is not automatically exempt."),
    ("Do disabled buttons need to pass contrast?",
     "Inactive components are exempt under 1.4.3. The moment the button becomes enabled, it must pass."),
    ("What contrast do buttons, borders and focus indicators need?",
     "3:1 against adjacent colours under WCAG 1.4.11, where the boundary is needed to identify the component or its focus state."),
]
PAGES["contrast-exemptions-logos-disabled-buttons/index.html"] = page(
    "What Is Exempt From WCAG Contrast? Logos, Disabled Buttons, Decoration",
    "WCAG 1.4.3 exemptions explained: logotypes, inactive components and pure decoration — and the 3:1 rule for buttons, borders and focus.",
    "/contrast-exemptions-logos-disabled-buttons/", f"""
<section class="hero">
  <p class="kicker">WCAG exemptions · Facts checked {CHECKED}</p>
  <h1>What is exempt from contrast requirements?</h1>
  <p class="lede">WCAG 2.1 criterion 1.4.3 has three narrow exemptions. Everything else — including
  placeholder text people must read — needs 4.5:1 for normal text and 3:1 for large text at AA.</p>
</section>
<section>
  <h2>The three exemptions (1.4.3, incidental text)</h2>
  <ul class="notes">
    <li><strong>Inactive user-interface components</strong> — a disabled button that cannot be operated.</li>
    <li><strong>Pure decoration</strong> — visual decoration that conveys no information and is not visible to assistive technology as content.</li>
    <li><strong>Logotypes</strong> — text that is part of a logo or brand name. Essential presentation of a logo is exempt; the tagline next to it usually is not.</li>
  </ul>
  <p>“Incidental” is the key word. If a user needs to read it to complete a task, it is not
  incidental, whatever it looks like.</p>
  <h2>Buttons, borders and focus indicators: 3:1</h2>
  <p>Criterion 1.4.11 (non-text contrast) requires 3:1 against adjacent colours for essential UI
  boundaries — input borders, button outlines that identify the control, icons that convey meaning,
  and focus indicators. Test yours in the <a href="/non-text-contrast-checker/">non-text contrast
  checker</a>, text pairs in the <a href="/#pair-checker">pair checker</a>, and links separately
  with the <a href="/link-contrast-checker/">link contrast checker</a>.</p>
  <h2>What counts as large text?</h2>
  <p>At least 24px regular, or about 18.66px (14pt) bold. Large text needs 3:1 at AA instead of
  4.5:1. The full table is in our <a href="/wcag-guide/">WCAG guide</a>.</p>
  <p class="small">Honest limitation: automated contrast checks cover colour only — accessibility is more than contrast. This page explains a technical standard and is not legal advice.</p>
</section>
<section class="qa10" aria-label="Answer in 10 seconds">
  <h2>Answer in 10 seconds</h2>
  <h3>Are logos exempt?</h3><p>Yes, logotypes are. Taglines next to them usually are not.</p>
  <h3>Are disabled buttons exempt?</h3><p>Yes, while inactive. Enabled, they must pass like everything else.</p>
  <p class="trust">✓ Free · ✓ No sign-up · ✓ Runs on your device — nothing uploaded</p>
  <div class="links"><a href="/non-text-contrast-checker/">Non-text contrast checker</a><a href="/wcag-guide/">WCAG guide</a><a href="/link-contrast-checker/">Link contrast checker</a><a href="/palette-contrast-matrix/">Palette matrix</a><a href="/apca-contrast-checker/">APCA checker</a></div>
</section>
<section><h2>Questions, answered</h2>{faq_html(_exempt_faqs)}</section>""",
    faq_ld(_exempt_faqs))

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
<li><strong>The hard cases too.</strong> Dedicated checkers cover link-vs-surrounding-text contrast, text over gradients (worst point, not the average), colours sampled from your own screenshot, a full palette matrix with CSV/CSS export, and the APCA score proposed for WCAG 3 — all from the same verified engine.</li>
<li><strong>Everything on-device.</strong> The checker, matrix, fixer, saved palettes and report all run in your browser. Your colours are never sent to a server; saved palettes live in your browser's local storage only.</li>
</ul>
<h2>What ContrastKit is not</h2>
<p>{DISCLAIMER}</p>
<p class="small">Facts checked {CHECKED}.</p>
</section>""")

PAGES["privacy/index.html"] = page(
    "Privacy — ContrastKit",
    "ContrastKit privacy: every check and image sample runs in your browser, colours are never sent to a server, saved palettes stay local, and there is no account.",
    "/privacy/", """
<section class="hero"><h1>Privacy</h1></section>
<section>
<p>Every tool on ContrastKit runs entirely in your browser: the colours you type, paste or pick
are matched on your own device — they are never sent to a server, logged, or shared. Saved
palettes are stored in your browser's local storage only, never sent anywhere, and are deleted
if you clear this site's data. The report export is generated on your device and downloaded
directly. There is no account and we ask for no personal details. This site shows ads served
by Adsterra, and Adsterra and its partners may use cookies to show and measure those ads.
Images you open in the image contrast checker are read on your device only and never uploaded.</p>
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
    sm += [f"<url><loc>{u}</loc><lastmod>{LASTMOD}</lastmod></url>" for u in sorted(urls)]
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
