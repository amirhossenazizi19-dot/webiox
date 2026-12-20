# -*- coding: utf-8 -*-
"""Apply SEO internal-link patches to existing pages (idempotent).

- adds 4 dedicated-lens-page links to the footer quick-access list
- lens.html: point the 4 lens product cards at their detail pages
- testimonials.html: three-reasons grid becomes four reasons
  (adds the 10-year track-record card, 1394 founding year)
Run from the repository root:  python3 scripts/apply_seo_patches.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

FOOTER_LINKS = (
    '            <li><a href="lens-1.56-hydrophobic.html">عدسی ۱.۵۶ سوپر هیدروفوبیک</a></li>\n'
    '            <li><a href="lens-1.56-photochromic.html">عدسی ۱.۵۶ فتوکرومیک</a></li>\n'
    '            <li><a href="lens-1.60-hydrophobic.html">عدسی ۱.۶۰ سوپر هیدروفوبیک</a></li>\n'
    '            <li><a href="lens-1.67-hydrophobic.html">عدسی ۱.۶۷ سوپر هیدروفوبیک</a></li>\n'
)
ANCHOR = '            <li><a href="products.html">محصولات</a></li>\n'

FOOTER_PAGES = ['index.html', 'about.html', 'services.html', 'frames.html',
                'products.html', 'why.html', 'testimonials.html', 'lens.html',
                'contact.html']

# --- 1) footer quick-access links ---
for name in FOOTER_PAGES:
    p = ROOT / name
    t = p.read_text(encoding='utf-8')
    if 'lens-1.56-hydrophobic.html' in t:
        print(name, 'footer links already present, skipped')
        continue
    if ANCHOR not in t:
        raise SystemExit(f'ERROR: footer anchor not found in {name}')
    t = t.replace(ANCHOR, ANCHOR + FOOTER_LINKS, 1)
    p.write_text(t, encoding='utf-8')
    print(name, 'footer links added')

# --- 2) lens.html: internal links on the 4 product cards ---
lens = ROOT / 'lens.html'
t = lens.read_text(encoding='utf-8')
CARDS = [
    ('عدسی 1.56 سوپر هیدروفوبیک', 'lens-1.56-hydrophobic.html', 'مشاهدهٔ صفحهٔ اختصاصی عدسی ۱.۵۶ سوپر هیدروفوبیک'),
    ('عدسی 1.56 فتوکرومیک', 'lens-1.56-photochromic.html', 'مشاهدهٔ صفحهٔ اختصاصی عدسی فتوکرومیک'),
    ('عدسی 1.60 سوپر هیدروفوبیک', 'lens-1.60-hydrophobic.html', 'مشاهدهٔ صفحهٔ اختصاصی عدسی ۱.۶۰'),
    ('عدسی 1.67 سوپر هیدروفوبیک', 'lens-1.67-hydrophobic.html', 'مشاهدهٔ صفحهٔ اختصاصی عدسی ۱.۶۷'),
]
BLOG_LINK = ('<a class="lens-item__more" href="https://ebdamoptic.ir/blog/" target="_blank" '
             'rel="noopener">دیدن مشخصات در وبلاگ ابدام<svg class="icon"><use href="#i-chevron-left"/></svg></a>')
for title, slug, label in CARDS:
    idx = t.find(f'<h3>{title}</h3>')
    if idx == -1:
        print(f'WARN: card "{title}" not found in lens.html')
        continue
    seg_end = t.index('</article>', idx)
    seg = t[idx:seg_end]
    if BLOG_LINK in seg:
        seg = seg.replace(BLOG_LINK,
            f'<a class="lens-item__more" href="{slug}">{label}'
            '<svg class="icon"><use href="#i-chevron-left"/></svg></a>', 1)
        t = t[:idx] + seg + t[seg_end:]
        print('lens.html card →', slug)
lens.write_text(t, encoding='utf-8')

# --- 3) testimonials.html: three reasons → four reasons ---
testi = ROOT / 'testimonials.html'
t = testi.read_text(encoding='utf-8')
OLD_TITLE = '<h2 class="section-title" data-reveal="up">سه دلیل <span class="grad-text">ساده</span></h2>'
NEW_TITLE = '<h2 class="section-title" data-reveal="up">چهار دلیل <span class="grad-text">ساده</span></h2>'
NEW_CARD = ('''          <article class="service-card" data-reveal="up" data-delay="180">
            <span class="service-card__icon"><svg class="icon"><use href="#i-clock"/></svg></span>
            <h3>سابقهٔ ۱۰ ساله</h3>
            <p>فعالیت مداوم از سال ۱۳۹۴؛ تجربه‌ای دهه‌ساله در تولید و عرضهٔ عینک.</p>
          </article>
''')
OLD_LAST_CARD_END = '''          <article class="service-card" data-reveal="up" data-delay="120">
            <span class="service-card__icon"><svg class="icon"><use href="#i-truck"/></svg></span>
            <h3>ارسال فوری</h3>
            <p>سفارش‌های همکاران با ارسال سریع به سراسر کشور می‌رسد.</p>
          </article>
        </div>'''
NEW_LAST_CARD_END = '''          <article class="service-card" data-reveal="up" data-delay="120">
            <span class="service-card__icon"><svg class="icon"><use href="#i-truck"/></svg></span>
            <h3>ارسال فوری</h3>
            <p>سفارش‌های همکاران با ارسال سریع به سراسر کشور می‌رسد.</p>
          </article>
''' + NEW_CARD + '        </div>'
if 'سابقهٔ ۱۰ ساله' in t:
    print('testimonials.html four-reasons already present, skipped')
else:
    if OLD_TITLE not in t or OLD_LAST_CARD_END not in t:
        raise SystemExit('ERROR: testimonials anchors not found')
    t = t.replace(OLD_TITLE, NEW_TITLE, 1).replace(OLD_LAST_CARD_END, NEW_LAST_CARD_END, 1)
    testi.write_text(t, encoding='utf-8')
    print('testimonials.html: fourth reason added')

print('done')

# --- 4) contact.html: email field, city/province row, address, error box ---
contact = ROOT / 'contact.html'
t = contact.read_text(encoding='utf-8')
if 'id="fEmail"' in t:
    print('contact.html already patched, skipped')
else:
    edits = [
        # form hint
        ('<p class="contact-form__hint">فرم زیر را پر کنید؛ پیام شما همراه نام و شمارهٔ تماس، برای ارسال در واتساپ یا بله آماده می‌شود.</p>',
         '<p class="contact-form__hint">فرم زیر را پر کنید؛ درخواست شما با مشخصات کامل برای تیم ابدام اپتیک ایمیل می‌شود و نسخه‌ای از آن به ایمیل شما ارسال خواهد شد.</p>'),
        # email field after name
        ('''              <div class="field">
                <label for="fPhone">شماره تماس <i>*</i></label>''',
         '''              <div class="field">
                <label for="fEmail">ایمیل <i>*</i></label>
                <input type="email" id="fEmail" name="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="you@example.com" />
                <span class="field__error" data-error-for="fEmail"></span>
              </div>

              <div class="field">
                <label for="fPhone">شماره تماس <i>*</i></label>'''),
        # city/province row + address after phone
        ('''                <input type="tel" id="fPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰" />
                <span class="field__error" data-error-for="fPhone"></span>
              </div>
''',
         '''                <input type="tel" id="fPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰" />
                <span class="field__error" data-error-for="fPhone"></span>
              </div>

              <div class="contact-form__row">
                <div class="field">
                  <label for="fCity">شهر</label>
                  <input type="text" id="fCity" name="city" autocomplete="address-level2" placeholder="مثلاً: شیراز" />
                </div>
                <div class="field">
                  <label for="fProvince">استان</label>
                  <input type="text" id="fProvince" name="province" autocomplete="address-level1" placeholder="مثلاً: فارس" />
                </div>
              </div>

              <div class="field">
                <label for="fAddress">آدرس (اختیاری)</label>
                <input type="text" id="fAddress" name="address" autocomplete="street-address" placeholder="آدرس فروشگاه یا محل ارسال" />
              </div>
'''),
        # topic select → cooperation types
        ('''                    <option value="products">مشاوره و خرید عدسی / فریم</option>
                    <option value="wholesale">ثبت سفارش عمده (همکاران)</option>''',
         '''                    <option value="products">خرید حضوری و مشاوره (عدسی / فریم)</option>
                    <option value="wholesale">همکاری عمده (عینک‌فروشی‌ها)</option>'''),
        # topic label
        ('<label for="fTopic">موضوع درخواست</label>', '<label for="fTopic">نوع همکاری</label>'),
        # privacy text
        ('<p class="contact-form__privacy">اطلاعات شما فقط برای تماس با شما استفاده می‌شود.</p>',
         '<p class="contact-form__privacy">اطلاعات شما فقط برای پاسخ‌گویی و تماس با شما استفاده می‌شود.</p>'),
        # error box after </form>
        ('''              <p class="contact-form__privacy">اطلاعات شما فقط برای پاسخ‌گویی و تماس با شما استفاده می‌شود.</p>
            </form>
''',
         '''              <p class="contact-form__privacy">اطلاعات شما فقط برای پاسخ‌گویی و تماس با شما استفاده می‌شود.</p>
            </form>

            <div class="form-success form-success--error" id="formError" hidden>
              <span class="form-success__icon"><svg class="icon"><use href="#i-close"/></svg></span>
              <h3>ارسال ایمیل با مشکل مواجه شد</h3>
              <p id="formErrorText">در ثبت درخواست مشکلی پیش آمد. لطفاً دوباره تلاش کنید یا از راه‌های زیر مستقیماً با ما در تماس باشید.</p>
              <a class="btn btn--whatsapp" id="waFallback" href="https://wa.me/989179522664" target="_blank" rel="noopener">
                <svg class="icon"><use href="#i-whatsapp"/></svg> پیام در واتساپ
              </a>
              <a class="btn btn--ble" id="bleFallback" href="https://ble.ir/+989179522664" target="_blank" rel="noopener">
                <svg class="icon"><use href="#i-ble"/></svg> پیام در بله
              </a>
              <button type="button" class="btn btn--ghost" id="formRetry">تلاش دوباره</button>
            </div>
'''),
        # success box copy
        ('''              <h3>پیام شما برای ارسال آماده شد</h3>
              <p>برای ارسال به کارشناسان ابدام اپتیک، دکمهٔ پایین را بزنید؛ پیام همراه مشخصات تماس شما ارسال می‌شود.</p>''',
         '''              <h3>درخواست شما ثبت شد</h3>
              <p>مشخصات کامل درخواست شما برای تیم ابدام اپتیک ایمیل شد و نسخه‌ای از آن به ایمیل شما ارسال می‌شود. کارشناسان ما در سریع‌ترین زمان با شما تماس می‌گیرند.</p>'''),
    ]
    for old, new in edits:
        if old not in t:
            raise SystemExit(f'ERROR: contact.html anchor missing: {old[:60]!r}')
        t = t.replace(old, new, 1)
    contact.write_text(t, encoding='utf-8')
    print('contact.html patched')

# --- 5) README.md: Web3Forms setup section ---
readme = ROOT / 'README.md'
t = readme.read_text(encoding='utf-8')
if 'Web3Forms' in t:
    print('README already patched, skipped')
else:
    section = '''## راه‌اندازی ایمیل فرم تماس (Web3Forms) — جدید ۱۴۰۵/۰۹/۲۹ (۲۰۲۶-۱۲-۲۰)

فرم تماس اکنون پس از ارسال، یک **ایمیل رسمی با مشخصات کامل** می‌سازد و به‌صورت JSON به سرویس Web3Forms پست می‌کند.

### متغیرهای پیکربندی (در `js/modules/form.js`)

| ثابت | مقدار | توضیح |
|---|---|---|
| `WEB3FORMS_ACCESS_KEY` | `YOUR_WEB3FORMS_ACCESS_KEY` ← باید جایگزین شود | کلید عمومی Web3Forms؛ جایگزین secret نیست و طبق رسمی سرویس، انتشار عمومی آن امن است |
| `CONTACT_RECEIVER_EMAIL` | `amirhossenazizi19@gmail.com` | ایمیل مدیر سایت؛ گیرندهٔ اعلان‌ها |
| `THROTTLE_MS` | `60000` | حداقل فاصلهٔ ارسال‌های متوالی (ضد اسپم ساده + honeypot) |

### مراحل فعال‌سازی (یک‌بار توسط مالک)

1. در [web3forms.com](https://web3forms.com) با ایمیل **amirhossenazizi19@gmail.com** ثبت‌نام کنید و Access Key بسازید.
2. کلید را در `js/modules/form.js` جای `YOUR_WEB3FORMS_ACCESS_KEY` قرار دهید و کامیت کنید.
3. تست: یک ارسال آزمایشی از صفحهٔ تماس انجام دهید؛ ایمیل باید در صندوق amirhossenazizi19@gmail.com برسد.

### ایمیل‌ها و دو گیرنده

- **مدیر سایت (همیشه):** اعلان کامل درخواست — نام، ایمیل، شماره تماس، شهر، استان، آدرس، نوع همکاری، پیام‌رسان و متن پیام؛ `replyto` روی ایمیل کاربر تنظیم می‌شود تا پاسخ مستقیم به همان ایمیل برود.
- **کاربر (نیازمند پلن دارای CC یا Autoresponder):** پارامتر `ccemail` با ایمیل کاربر ارسال می‌شود؛ در پلن‌های دارای قابلیت CC نسخه‌ای از درخواست برای کاربر می‌رود. در پلن رایگان Web3Forms، Autoresponder و CC فقط Pro هستند؛ در آن صورت برای تأییدیهٔ رسمی به کاربر، ارتقای پلن یا فعال‌سازی Autoresponder لازم است (کد آماده است و با فعال شدن قابلیت، بدون تغییر کد کار می‌کند).

### اعتبارسنجی و خطاها

- فیلد ایمیل اجباری با اعتبارسنجی قالب؛ شهر/استان/آدرس اختیاری.
- honeypot (`company`) + throttle ۶۰ ثانیه‌ای در localStorage در برابر ارسال تکراری.
- خطای شبکه/سرویس: پیام خطا، دکمهٔ «تلاش دوباره» و مسیر جایگزین واتساپ/بله نمایش داده می‌شود.

'''
    anchor = '## راهنمای انتشار'
    if anchor not in t:
        raise SystemExit('ERROR: README anchor missing')
    t = t.replace(anchor, section + anchor, 1)
    readme.write_text(t, encoding='utf-8')
    print('README.md patched')

# --- 6) main.min.js: bump injected CSS cache version ---
mm = ROOT / 'js' / 'main.min.js'
t = mm.read_text(encoding='utf-8')
if "var VERSION = '20261220';" in t:
    print('main.min.js version already bumped, skipped')
else:
    t = t.replace("var VERSION = '20261231';", "var VERSION = '20261220';", 1)
    mm.write_text(t, encoding='utf-8')
    print('main.min.js version bumped')
