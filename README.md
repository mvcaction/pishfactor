# Pishfactor (پیش‌فاکتور) landing page

Static marketing site for the **پیش‌فاکتور** Android app (Cafe Bazaar). Plain HTML, CSS, and vanilla JavaScript—no build step, no npm, no CDN.

**Live site (canonical):** https://pishfakctor.ir/  
**Hosting:** Cloudflare Pages (ریپو `mvcaction/pishfactor`). راه‌اندازی: `../docs-internal/CLOUDFLARE-PAGES-SETUP.md`

SEO check: `node scripts/seo-check.mjs .`

Internal notes (not published with the site) live in the parent repo: `../docs-internal/` (`IRAN-HOSTING.md`, `SEO-PLAN.md`, `PUBLISH-CHECKLIST.md`, `bazaar-listing-draft.md`, `GITHUB-PAGES-SETUP.md`).

## Preview locally

From this folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`. For production parity run `node scripts/build-dist.mjs` and serve `dist/`. Do not open `index.html` as `file://`.

## Replace placeholder assets

1. **Screenshots** — Drop PNG captures in `assets/screens/`, then run `python scripts/optimize_landing_assets.py` to generate `*.webp` (۴۴۰px wide for retina). `index.html` uses `<picture>` with WebP + PNG fallback.
2. **Hero / story images** — Same as above; keep `width`/`height` on `<img>` to avoid layout shift.
3. **Video** — `assets/promo_60s_fa.mp4` (۹:۱۶، ~۷۲۰p برای وب). After replacing the master file, run `python scripts/optimize_landing_assets.py` to re-encode (faststart, smaller bitrate). Playback loads lazily until the section is near the viewport or the user hits play.
4. **QR code** — Replace `assets/qr-placeholder.svg` with your Cafe Bazaar download QR (PNG/SVG).
5. **Open Graph image** — `assets/og-image.png` (۱۲۰۰×۶۳۰). Regenerate: `python scripts/build_og_image.py`.
6. **Fonts (optional)** — Download [Vazirmatn](https://github.com/rastikerdar/vazirmatn) and place `Vazirmatn-Regular.woff2` and `Vazirmatn-Bold.woff2` in `assets/fonts/`. Until then, Tahoma/system fonts apply.

## TODO checklist

| Item | Status | Where |
|------|--------|--------|
| Canonical / `og:url` / JSON-LD `url` | done | `index.html` |
| GitHub Pages deploy | done | `mvcaction/pishfactor` |
| Cafe Bazaar app URL | done | `https://cafebazaar.ir/app/ir.pishfactor.app` — `index.html` (`.bazaar-link`, footer, JSON-LD) |
| Pro price text | done (Bazaar wording) | `[data-price]` in `#pricing` |
| Support email | pending | `#contact` |
| Telegram handle | pending | `#contact` |
| Privacy page legal review | pending | `privacy.html` |
| `promo_60s_fa.mp4` or video embed | done (copy from `screenshots/…` after rebuild) | `assets/promo_60s_fa.mp4` or `js/main.js` |
| OG image PNG/JPG | pending | `assets/` + meta tags |
| Real QR | pending | `assets/qr-placeholder.svg` |
| Real screenshots | pending | `assets/screens/` |
| Optional Vazirmatn fonts | pending | `assets/fonts/` |

## Deploy (Cloudflare Pages)

- **Git (پیشنهادی):** اتصال ریپو در dashboard؛ هر `git push` روی `main`.
- **دستی:** `npm exec wrangler@latest login` سپس `.\scripts\deploy-cloudflare-pages.ps1`
- **راهنما:** `../docs-internal/CLOUDFLARE-PAGES-SETUP.md`

`.nojekyll` برای سازگاری با GitHub Pages مانده؛ روی Cloudflare بی‌اثر است.

Optional custom domain: add a `CNAME` file at the repo root with your hostname and configure DNS at your registrar.

## Structure

```
index.html
privacy.html
css/style.css
js/main.js
assets/
  favicon.svg
  og-image.svg
  qr-placeholder.svg
  screens/
  fonts/   (.gitkeep until woff2 files added)
README.md
.nojekyll
```

## License

Content and copy belong to the app owner. Vazirmatn is open-source (OFL) if you add those font files.