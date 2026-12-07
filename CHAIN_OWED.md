# Launch chain owed — ContrastKit (built 7 Dec 2026, repo-complete, NOT live)

Assumed live URL: https://contrast-kit.pages.dev (BASE in build.py).
All steps need the owner's signed-in Chrome / fleet accounts, per the
standard fleet chain. Nothing here blocks the build; the site is complete
and verified locally (engine tests + site tests, all green — see tests/).

1. **GitHub repo** `imadu020/contrast-kit` — create in the cloud browser
   (the fleet PAT cannot create repos), then push this repo (branch `main`).
2. **Cloudflare Pages** project `contrast-kit` (production branch `main`,
   framework None, build command EMPTY, output `/`) → confirms the live URL
   https://contrast-kit.pages.dev. If the name is taken and a suffixed URL
   is issued instead, update `BASE` in build.py, rebuild, and re-push
   before continuing.
3. **IndexNow** — ping all sitemap URLs once live (key
   `288beefc61ff507a5fb6c6aab225c274`, key file already at repo root).
4. **GSC** — create property, verify, submit sitemap. (No verification meta
   yet — add the account token to `head()` in build.py when issued, as with
   sibling sites.)
5. **Bing** — add + verify, submit sitemap. (Add the msvalidate meta to
   `head()` when issued.)
6. **GA4** — create a property in account "Imad's Websites" (417567704),
   then add the gtag block to `head()` in build.py (marked in code), rebuild, push.
7. **Adsterra** — register the site under its real live domain (step 2's
   confirmed URL; adult OFF; NO popunder/social bar) and collect:
   - 728×90 banner invoke key → `page-top` slot
   - 300×250 banner invoke key → `in-content` slot
   - Native banner invoke key + container id → `page-bottom` slot
   - Smartlink (direct link) URL → paste into the ONE constant
     `ADS_CONFIG.smartlink` in `assets/js/ads.js`, and add the labelled
     footer "Sponsored" link in build.py `foot()` with the same URL.
   Paste the invoke snippets into the matching commented placeholders in
   `assets/js/ads.js` `ADS_CONFIG.slots`, rebuild, push. NEVER invent keys.
   The download pattern needs NO further code: the palette report .txt
   export already calls `window.noteGenuineDownload()` (assets/js/ads.js),
   which is inert while `ADS_CONFIG.smartlink` is empty and — once the real
   URL is pasted into that one constant — opens the Smartlink once per
   session in a new tab on a genuine export click, never blocking the download.
8. **WebMint hub card** — add ContrastKit to webmintpk.pages.dev (colour
   #2962FF) and bump the hub service worker version.
9. **Sibling directories** — sibling sites add ContrastKit to their fleet
   directories on their next rebuild (its own directory already lists the
   whole fleet).
