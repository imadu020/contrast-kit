# Launch chain — ContrastKit (built 7 Dec 2026)

**LIVE 8 Dec 2026** at https://contrast-kit.pages.dev — repo pushed,
Pages deployed, live-verified, IndexNow accepted.

## Done
1. ✅ **GitHub repo** `imadu020/contrast-kit` — created in the launch
   sitting; pushed branch `main` (HEAD e7bd29d), ls-remote verified.
2. ✅ **Cloudflare Pages** project `contrast-kit` (production branch
   `main`, framework None, build command EMPTY, output `/`) — live URL
   confirmed as the plain https://contrast-kit.pages.dev, matching
   `BASE` in build.py. Homepage, /wcag-guide/ and sitemap.xml verified
   serving real content.
3. ✅ **IndexNow** — submitted homepage + all sitemap URLs 8 Dec 2026
   (key `288beefc61ff507a5fb6c6aab225c274`, key file at repo root);
   API returned HTTP 202 Accepted.

## Still owed (owner's signed-in Chrome / fleet accounts)
4. **GSC** — create property, verify, submit sitemap. (No verification meta
   yet — add the account token to `head()` in build.py when issued, as with
   sibling sites.)
5. **Bing** — add + verify, submit sitemap. (Add the msvalidate meta to
   `head()` when issued.)
6. **GA4** — create a property in account "Imad's Websites" (417567704),
   then add the gtag block to `head()` in build.py (marked in code), rebuild, push.
7. **Adsterra** — register the site under https://contrast-kit.pages.dev
   (adult OFF; NO popunder/social bar) and collect:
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
