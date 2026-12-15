# Pishfactor (پیش‌فاکتور) landing page

Static marketing site for the **پیش‌فاکتور** Android app (Cafe Bazaar). Plain HTML, CSS, and vanilla JavaScript—no build step, no npm, no CDN.

**Live site:** https://mvcaction.github.io/pishfactor/

## Preview locally

From this folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`. Any static file server works; do not open `index.html` as `file://` if you want video paths and relative assets to behave like production.

## Replace placeholder assets

1. **Screenshots** — Swap files in `assets/screens/` with real WebP captures (~720px wide, under 100KB each). Update `src` in `index.html` if filenames change (e.g. `02-invoice.webp`).
2. **Hero / story images** — Same as above; keep `width`/`height` on `<img>` to avoid layout shift.
3. **Video** — `assets/promo_60s_fa.mp4` (۹:۱۶؛ موبایل و دسکتاپ عمودی وسط‌چین). Regenerate from repo root: `python tmp/build_promo_clip.py`, then copy into `assets/`. Or edit `js/main.js` for Aparat/YouTube iframe.
4. **QR code** — Replace `assets/qr-placeholder.svg` with your Cafe Bazaar download QR (PNG/SVG).
5. **Open Graph image** — Replace `assets/og-image.svg` with a **1200×630** PNG/JPG; update `og:image` and `twitter:image` in `index.html` (many apps ignore SVG).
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

## GitHub Pages

Deployed from branch `main`, folder `/ (root)`. `.nojekyll` is included so Jekyll does not skip paths.

**First-time setup (Persian):** see [docs/GITHUB-PAGES-SETUP.md](docs/GITHUB-PAGES-SETUP.md) or run `gh auth login` then `.\scripts\deploy-github-pages.ps1`.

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