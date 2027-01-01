# Frank Mesa personal website

Canonical checkout: `C:\FranklyApps\frankly-sites\frankmesa`.

This repository is linked to Vercel project `v0-personal-website-build` (`prj_ukJ7vOMpDqM4qqf31OgwFIz65KkR`) under Team Mesa. Its existing domain configuration redirects `frankmesa.com` to `www.frankmesa.com`.

## Current site

- `/` serves `public/frank/index.html` through the Next.js rewrite in `next.config.mjs`.
- `/privacy` serves `public/frank/privacy.html`.
- `/writing/what-25-years-in-business-taught-me-before-becoming-a-founder` serves the first published article from `public/frank/writing/`, with reading styles in `public/frank/article.css`. The homepage links to it and the sitemap includes it.
- Styles, scripts, fonts, and images are self-contained in `public/frank/`.
- The contact form prepares an email draft to `frank@franklyaf.com`; the visitor reviews and sends it in their email application.
- The homepage is the approved page originally developed at `franklyaf.com/frank`. Future production edits belong in this repository.

Serving the approved HTML directly preserves its appearance and behavior without applying the archived site's React layout or global styles. The archive continues to use the existing Next.js components and assets.

## Archived site

`/old` preserves the commercial-talent homepage from commit `985247d1f07dc88695ab03a28c9f1012d8636ce5`. It is intentionally unlinked and omitted from the sitemap. Both page metadata and response headers specify `noindex, nofollow, noarchive`. It remains publicly accessible to anyone with the URL; it is not password-protected.

The original source and full repository history are also saved locally outside this deployed repository:

`C:\FranklyApps\frankly-sites\.backups\frankmesa-2026-09-10\`

That folder contains a source ZIP, a verified Git bundle, SHA-256 checksums, and a manifest of the previous deployment. The original production deployment is `dpl_3hxJS2sbWDHXs1LVHwvPPDcwsthz`.

## Development and verification

Use the existing lockfile with `pnpm install --frozen-lockfile`, then `pnpm build` and `pnpm start`. Verify `/`, `/old`, `/privacy`, `/robots.txt`, and `/sitemap.xml` before publishing. The historical crawler `410` rules in `proxy.ts` are retained.

## Search and sharing

Legacy `/frank` HTML URLs permanently redirect to their clean canonical URLs, while internal rewrites still serve the static files. Keep `/frank/` asset URLs available. The apex-to-www 308 is also configured separately in Vercel's project-domain settings.

The homepage and articles share Person/Organization schema. Article publication dates are September 11 and September 14, 2026, confirmed by Frank. The sitemap includes only the three indexable URLs and uses verified content modification dates. Update lastModified in app/sitemap.ts when editing those pages. Conventional icons, `/llms.txt`, a 1200x630 share image, and scoped security headers are included.

Run `SEO_CHECK_BASE` against a running server with `node scripts/verify-seo-audit.mjs` (default `http://localhost:3126`). `scripts/verify-seo-live-browser.js` runs through Playwright CLI's `run-code --filename` option to inspect live redirects and metadata. The browser check also reports the separate Frankly family URL cleanup without changing those sites.
