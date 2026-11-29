# ابدام اپتیک | EBDAM OPTIC — نسخه آماده انتشار روی GitHub Pages

این پوشه شامل فایل‌های کامل سایت ابدام اپتیک است و برای انتشار رایگان روی **GitHub Pages** آماده شده است. نیازی به نصب هیچ ابزاری نیست؛ فقط فایل‌ها را آپلود کنید.

---

## روش ۱ — آپلود از مرورگر (ساده‌ترین راه، بدون نصب چیزی)

1. در GitHub یک حساب بسازید (اگر ندارید): https://github.com/signup
2. یک مخزن (Repository) جدید عمده بسازید:
   - آدرس: https://github.com/new
   - نام مخزن: `ebdam-optic`
   - حالت: **Public**
   - گزینه «Add a README» را تیک نزنید (فایل README از قبل موجود است).
3. در صفحه مخزن روی **«uploading an existing file»** یا دکمه **Add file → Upload files** کلیک کنید.
4. **تمام محتویات این پوشه** (همه فایل‌ها و پوشه‌های `css`, `js`, `assets`, `index.html`, ... اما خودِ این پوشه و README را لازم نیست جدا کنید — README جزو فایل‌هاست) را بکشید و رها کنید.
5. پیام کامیت بنویسید (مثلاً `Initial site`) و روی **Commit changes** بزنید.
6. فعال‌سازی GitHub Pages:
   - **Settings → Pages** (منوی سمت راست مخزن)
   - قسمت **Build and deployment → Source**: گزینه **Deploy from a branch** را انتخاب کنید.
   - **Branch**: `main` و پوشه `/ (root)` → **Save**
7. بعد از ۱ تا ۲ دقیقه سایت شما روی این آدرس فعال می‌شود:
   `https://<نام‌کاربری-github>.github.io/ebdam-optic/`
   (آدرس دقیق در همان صفحه Settings → Pages نمایش داده می‌شود.)

## روش ۲ — با Git (اگر Git نصب دارید)

```bash
cd "github-files"
git init
git add .
git commit -m "Ebdam Optic website"
git branch -M main
git remote add origin https://github.com/<USERNAME>/ebdam-optic.git
git push -u origin main
```
سپس مرحله ۶ روش ۱ را برای فعال‌سازی Pages انجام دهید.

---

## نکته‌های مهم بعد از انتشار

1. **به‌روزرسانی آدرس‌های SEO**: بعد از انتشار، آدرس نهایی سایت (مثلاً `https://USERNAME.github.io/ebdam-optic/`) را به ما بگویید تا فایل‌های `sitemap.xml`، `robots.txt`، تگ‌های canonical و OG را به همان آدرس تغییر دهیم (الان به آدرس پیش‌نمایش فعلی اشاره می‌کنند).
2. **نشان اعتماد (اینماد)**: تصویر رسمی اینماد فقط روی دامنه `ebdamoptic.ir` نمایش داده می‌شود (سرویس اینماد دامنه را whitelist کرده است). روی GitHub Pages جای لوگو خالی می‌افتد — بعد از اتصال دامنه اصلی درست می‌شود.
3. **دامنه اختصاصی**: اگر می‌خواهید سایت روی دامنه خودتان (مثلاً `ebdamoptic.ir`) بالا بیاید: در Settings → Pages → Custom domain، دامنه را وارد کنید و در تنظیمات DNS دامنه، یک رکورد CNAME به `<USERNAME>.github.io` اضافه کنید.
4. **به‌روزرسانی سایت**: هر بار که فایل‌های جدید آپلود/کامیت کنید، GitHub Pages به‌صورت خودکار سایت را به‌روز می‌کند.
5. **فایل `404.html`**: به‌صورت خودکار توسط GitHub Pages برای آدرس‌های اشتباه نمایش داده می‌شود.

## ساختار فایل‌ها

```
├── index.html            ← صفحه اصلی
├── about.html            ← درباره ما
├── services.html         ← خدمات (ساخت عینک، تراش، تعمیر، رنگ)
├── lens.html             ← عدسی‌ها (1.56 / 1.60 / 1.67 / فتوترانزیشن)
├── why.html              ← چرا ابدام؟
├── frames.html           ← کالکشن فریم‌ها + قیمت‌های باسلام
├── products.html         ← محصولات و نمونه‌کارها
├── testimonials.html     ← نظرات مشتریان
├── contact.html          ← تماس + فرم + سوالات متداول
├── 404.html              ← صفحه خطا
├── css/  js/  assets/    ← استایل، اسکریپت، تصاویر و فونت‌ها (همه محلی و WebP)
├── manifest.json         ← اطلاعات PWA
├── robots.txt / sitemap.xml
└── .nojekyll             ← لازم برای GitHub Pages (پردازش Jekyll را خاموش می‌کند)
```

اینماد: https://trustseal.enamad.ir/?id=7770358&Code=yNyfeieUGTHQtTMtZW7qVn1pBDcfhoJj
فروشگاه: https://ebdamoptic.com | غرفه باسلام: https://basalam.com/ebdamoptic | تلگرام: @Ebdamoptic_pv
