# راه‌اندازی GitHub Pages برای پیش‌فاکتور

آدرس نهایی (اگر یوزرنیم GitHub شما `mvcaction` باشد):

**https://mvcaction.github.io/pishfactor/**

## پیش‌نیاز

1. حساب GitHub
2. نصب [GitHub CLI](https://cli.github.com/) (اختیاری ولی راحت‌تر)
3. ورود: `gh auth login`

## روش ۱ — با اسکریپت (پیشنهادی)

از پوشهٔ `pishfactor-landing`:

```powershell
gh auth login
.\scripts\deploy-github-pages.ps1
```

اگر ریپو از قبل وجود دارد، فقط `git push origin main` و سپس مرحلهٔ Pages در مرورگر (پایین).

## روش ۲ — دستی

### ۱) ساخت ریپو (فقط بار اول)

در [github.com/new](https://github.com/new):

- **Repository name:** `pishfactor`
- **Public** (برای Pages رایگان روی اکانت شخصی)
- بدون README (محتوا را از همین پوشه push می‌کنید)

یا با CLI:

```powershell
cd d:\invoice-android\pishfactor-landing
gh repo create pishfactor --public --source=. --remote=origin --push
```

اگر `origin` از قبل اضافه شده:

```powershell
git remote set-url origin https://github.com/YOUR_USERNAME/pishfactor.git
git push -u origin main
```

> ویدیو ~۳۵MB است؛ اولین push چند دقیقه طول می‌کشد.

### ۲) فعال‌کردن GitHub Pages

1. ریپو → **Settings** → **Pages**
2. **Build and deployment** → Source: **Deploy from a branch**
3. **Branch:** `main` ، پوشه: **`/ (root)`**
4. **Save**

چند دقیقه صبر کنید؛ لینک سبز `Visit site` ظاهر می‌شود.

### ۳) بررسی

- `index.html` در ریشهٔ ریپو باشد
- فایل `.nojekyll` در ریشه باشد (هست)
- `assets/promo_60s_fa.mp4` بعد از push روی GitHub دیده شود

## یوزرنیم غیر از mvcaction

در `index.html` این‌ها را با آدرس واقعی عوض کنید:

- `link rel="canonical"`
- `og:url` ، `og:image` ، `twitter:image`
- JSON-LD فیلد `url`

جستجو: `mvcaction.github.io/pishfactor`

## دامنهٔ اختصاصی (اختیاری)

فایل `CNAME` در ریشه با مثلاً `pishfactor.ir` و رکورد DNS طبق [راهنمای GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

## به‌روزرسانی بعدی

```powershell
cd d:\invoice-android\pishfactor-landing
git add -A
git commit -m "update landing"
git push origin main
```

Pages خودکار روی همان branch به‌روز می‌شود.