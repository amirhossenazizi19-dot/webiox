# -*- coding: utf-8 -*-
"""Generate 4 dedicated lens pages for webiox from lens.html template."""
import re, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = 'https://amirhossenazizi19-dot.github.io/webiox'
src = (ROOT / 'lens.html').read_text(encoding='utf-8')

# ---------- split lens.html into reusable blocks ----------
# body top: skip-link + sprite + header + drawer (up to <main id="main">)
BODY_TOP = src[src.index('  <a class="skip-link"'):src.index('  <main id="main">')]
# tail: </main> ... </html>
TAIL = src[src.index('  </main>'):]
# business JSON-LD graph (first ld+json script)
m = re.search(r'  <script type="application/ld\+json">\n  (\{.*?"\@graph".*?\})\n  </script>', src, re.S)
BUSINESS_JSON = m.group(1)

LENSES = [
    {
        'slug': 'lens-1.56-hydrophobic.html',
        'series': 'S.HMC', 'index_label': '1.56',
        'name': 'عدسی 1.56 سوپر هیدروفوبیک', 'name_fa': 'عدسی ۱.۵۶ سوپر هیدروفوبیک',
        'img': 'assets/img/lens-macro.webp',
        'img_alt': 'عدسی 1.56 سوپر هیدروفوبیک ابدام با پوشش چندلایه',
        'title': 'عدسی 1.56 سوپر هیدروفوبیک ابدام | خرید و فروش عمده عدسی طبی',
        'desc': 'عدسی ۱.۵۶ سوپر هیدروفوبیک ابدام با پوشش چندلایه ضد انعکاس، ضدخش و محافظت UV400؛ انتخاب اقتصادی و باکیفیت برای نمرات سبک تا متوسط با گارانتی یک‌ساله و فروش عمده.',
        'kw': 'عدسی 1.56, عدسی سوپر هیدروفوبیک, خرید عدسی طبی, فروش عمده عدسی, عدسی ابدام',
        'lead': 'عدسی ۱.۵۶ سوپر هیدروفوبیک ابدام، انتخابی هوشمندانه برای افرادی است که به دنبال یک عدسی باکیفیت، مقاوم و مقرون‌به‌صرفه برای استفاده روزمره هستند؛ پوشش چندلایه سطح، دید شفاف و عاری از لک را در تمام طول روز تضمین می‌کند.',
        'crumb': 'عدسی 1.56 سوپر هیدروفوبیک',
    },
    {
        'slug': 'lens-1.56-photochromic.html',
        'series': 'PHOTO', 'index_label': 'CHROMIC',
        'name': 'عدسی 1.56 فتوکرومیک', 'name_fa': 'عدسی ۱.۵۶ فتوکرومیک',
        'img': 'assets/img/lens-1.webp',
        'img_alt': 'عدسی 1.56 فتوکرومیک ابدام با تطبیق خودکار با نور',
        'title': 'عدسی 1.56 فتوکرومیک ابدام | عینک روشن و تیره در یک عدسی',
        'desc': 'عدسی ۱.۵۶ فتوکرومیک ابدام با تطبیق خودکار با شدت نور محیط، پوشش سوپر هیدروفوبیک و محافظت UV400؛ یک عینک برای فضای باز و بسته با گارانتی یک‌ساله و فروش عمده.',
        'kw': 'عدسی فتوکرومیک, عدسی 1.56 فتوکرومیک, عینک فتوکرومیک, عدسی ترنزیشن, خرید عدسی طبی',
        'lead': 'با عدسی ۱.۵۶ فتوکرومیک ابدام دیگر نیازی به تعویض عینک بین فضای باز و بسته ندارید؛ این عدسی هوشمند به‌طور خودکار با شدت نور محیط تیره یا روشن می‌شود و تجربه‌ای بی‌نظیر از راحتی و محافظت می‌سازد.',
        'crumb': 'عدسی 1.56 فتوکرومیک',
    },
    {
        'slug': 'lens-1.60-hydrophobic.html',
        'series': 'S.HMC', 'index_label': '1.60',
        'name': 'عدسی 1.60 سوپر هیدروفوبیک', 'name_fa': 'عدسی ۱.۶۰ سوپر هیدروفوبیک',
        'img': 'assets/img/lens-3.webp',
        'img_alt': 'عدسی 1.60 سوپر هیدروفوبیک ابدام با ضریب شکست بالا',
        'title': 'عدسی 1.60 سوپر هیدروفوبیک ابدام | نازک‌تر و سبک‌تر از 1.56',
        'desc': 'عدسی ۱.۶۰ سوپر هیدروفوبیک ابدام با ضریب شکست ۱.۶۰؛ نازک‌تر و سبک‌تر از ۱.۵۶ برای نمرهٔ متوسط تا نسبتاً بالا، همراه پوشش چندلایه ضد انعکاس و UV400 با گارانتی یک‌ساله.',
        'kw': 'عدسی 1.60, عدسی 1.60 سوپر هیدروفوبیک, عدسی نازک, خرید عدسی طبی, فروش عمده عدسی',
        'lead': 'عدسی ۱.۶۰ سوپر هیدروفوبیک ابدام، گام بعدی در تکامل عدسی‌های باکیفیت است؛ ضریب شکست بالاتر یعنی نازکی و سبکی بیشتر برای افرادی با نمرهٔ چشم متوسط تا نسبتاً بالا، بدون ذره‌ای کوتاهی در شفافیت دید.',
        'crumb': 'عدسی 1.60 سوپر هیدروفوبیک',
    },
    {
        'slug': 'lens-1.67-hydrophobic.html',
        'series': 'S.HMC', 'index_label': '1.67',
        'name': 'عدسی 1.67 سوپر هیدروفوبیک', 'name_fa': 'عدسی ۱.۶۷ سوپر هیدروفوبیک',
        'img': 'assets/img/lens-2.webp',
        'img_alt': 'عدسی 1.67 سوپر هیدروفوبیک ابدام با پوشش سبز فوق‌نازک',
        'title': 'عدسی 1.67 سوپر هیدروفوبیک ابدام | فوق‌نازک برای نمرات بالا',
        'desc': 'عدسی ۱.۶۷ سوپر هیدروفوبیک ابدام با بالاترین ضریب شکست مجموعه؛ فوق‌نازک و فوق‌سبک برای نمرات بالا، با پوشش چندلایه ضد انعکاس و UV400 و گارانتی یک‌ساله.',
        'kw': 'عدسی 1.67, عدسی فوق نازک, عدسی نمره بالا, عدسی سوپر هیدروفوبیک, خرید عدسی طبی',
        'lead': 'عدسی ۱.۶۷ سوپر هیدروفوبیک ابدام، پیشرفته‌ترین گزینه در میان محصولات معرفی‌شده است؛ برای افرادی با نمرات چشم بالا طراحی شده تا نازک‌ترین، سبک‌ترین و زیباترین عدسی ممکن را تجربه کنند.',
        'crumb': 'عدسی 1.67 سوپر هیدروفوبیک',
    },
]

def features(l):
    idx = l['index_label']
    return [
        ('i-drop', 'پوشش سوپر هیدروفوبیک چندلایه',
         'پوشش‌دهی کامل سطح عدسی، آن را از لک و چسبندگی گردوغبار دور نگه می‌دارد و تمیز کردن آن را به‌شدت آسان می‌کند.'),
        ('i-shield', 'محافظت UV400',
         'بلوکه‌کردن اشعه‌های مضر فرابنفش برای محافظت از سلامت چشم در محیط‌های باز و پرنور.'),
        ('i-precision', 'ضریب شکست ' + idx,
         'تعادل دقیق بین نازکی عدسی، شفافیت دید و هزینه؛ متناسب با نمرهٔ چشم و سبک زندگی شما.' if idx == '1.56' else
         'ضریب شکست بالاتر یعنی عدسی نازک‌تر و سبک‌تر با حفظ کامل شفافیت دید؛ متناسب با نمرهٔ چشم شما.'),
        ('i-badge', 'گارانتی یک‌ساله',
         'گارانتی بی‌قید و شرط ابدام اپتیک شامل تضمین لایه‌های نوری، مقاومت در برابر خش و خدمات پس از فروش رایگان.'),
    ]

BENEFITS = {
    'lens-1.56-hydrophobic.html': [
        'تعادل عالی بین کیفیت، دوام و هزینه برای استفادهٔ روزمره',
        'دید شفاف و عاری از لک با پوشش چندلایه سطح',
        'مقاومت بالا در برابر خش و ضربه‌های سبک روزمره',
        'تمیز کردن آسان با یک دستمال نرم',
        'وزن سبک و راحتی در استفادهٔ تمام‌روز',
        'مناسب نمرات سبک تا متوسط و بودجهٔ اقتصادی',
    ],
    'lens-1.56-photochromic.html': [
        'تطبیق خودکار با شدت نور محیط؛ بدون تعویض عینک',
        'یک عینک برای فضای باز و بسته — صرفه‌جویی در خرید عینک آفتابی جداگانه',
        'محافظت از چشم در برابر نور شدید خورشید و اشعهٔ UV',
        'پوشش سوپر هیدروفوبیک برای دید شفاف و بدون لک',
        'راحتی چشم در تغییرات ناگهانی نور',
        'ظاهر مدرن و استایل متفاوت در فضای باز',
    ],
    'lens-1.60-hydrophobic.html': [
        'نازک‌تر و سبک‌تر از عدسی‌های ۱.۵۶',
        'انتخاب ایده‌آل برای نمرهٔ متوسط تا نسبتاً بالا',
        'ظاهر زیباتر چشم پشت عدسی به‌دلیل ضخامت کمتر لبه',
        'پوشش چندلایه سوپر هیدروفوبیک و دید بدون لک',
        'مقاومت بالا در برابر خش و ضربه',
        'راحتی گردن و بینی در استفادهٔ طولانی به‌دلیل وزن کمتر',
    ],
    'lens-1.67-hydrophobic.html': [
        'فوق‌نازک و فوق‌سبک؛ بالاترین ضریب شکست مجموعه ابدام',
        'بهترین انتخاب برای نمرات بالا و عینک‌های شیک',
        'کاهش محسوس ضخامت ظاهری عدسی در فریم‌های بزرگ',
        'پوشش سوپر هیدروفوبیک چندلایه با دید بی‌نقص',
        'محافظت کامل UV400 و مقاومت در برابر خش',
        'ترکیب زیبایی، سبکی و کیفیت در یک عدسی',
    ],
}

USECASES = {
    'lens-1.56-hydrophobic.html': [
        ('i-eye', 'عینک روزمره', 'استفادهٔ روزانه در خانه، محل کار، دانشگاه و خرید؛ گزینهٔ اقتصادی برای هر سنی.'),
        ('i-glasses', 'کار با نمایشگر', 'دید شفاف و بدون لک هنگام کار طولانی با موبایل و رایانه.'),
        ('i-user', 'خرید اولین عینک', 'برای کسانی که اولین عینک خود را با نمرهٔ سبک تهیه می‌کنند، تعادلی عالی از کیفیت و قیمت است.'),
        ('i-tool', 'عینک‌فروشی‌ها و کارگاه‌ها', 'انتخاب پرتقاضا برای تراش روزمره با حاشیهٔ سود مناسب برای همکاران.'),
    ],
    'lens-1.56-photochromic.html': [
        ('i-sun', 'فضای باز و بسته', 'از اتاق اداری تا پیاده‌روی در آفتاب، بدون نیاز به تعویض عینک.'),
        ('i-eye', 'فعالیت روزانه در آفتاب', 'محافظت خودکار از چشم در ساعت‌های پرنور روز.'),
        ('i-user', 'کسانی که عینک آفتابی نمره‌دار می‌خواهند', 'یک عدسی، دو نقش: عینک طبی در داخل و عینک تیره در فضای باز.'),
        ('i-glasses', 'استایل روزمره', 'ظاهر متفاوت و مدرن عدسی تیره‌شونده در فضای باز.'),
    ],
    'lens-1.60-hydrophobic.html': [
        ('i-precision', 'نمرهٔ متوسط تا بالا', 'وقتی عدسی ۱.۵۶ ضخیم به‌نظر می‌رسد، ۱.۶۰ نازکی و سبکی بیشتری می‌دهد.'),
        ('i-glasses', 'فریم‌های بزرگ‌تر', 'در فریم‌های عریض، ضخامت کمتر لبه ظاهر عینک را زیباتر می‌کند.'),
        ('i-eye', 'استفادهٔ تمام‌روز', 'وزن کمتر یعنی فشار کمتر روی بینی و راحتی بیشتر در طول روز.'),
        ('i-tool', 'سفارش‌های عمده همکاران', 'گزینهٔ محبوب برای عینک‌فروشی‌هایی که کیفیت و زیبایی را با هم می‌خواهند.'),
    ],
    'lens-1.67-hydrophobic.html': [
        ('i-precision', 'نمرات بالا', 'برای نمرات چشم بالا، نازک‌ترین عدسی ممکن را تجربه کنید.'),
        ('i-glasses', 'فریم‌های بزرگ و شیک', 'ترکیب فریم بزرگ با عدسی فوق‌نازک، زیباترین نتیجه را می‌سازد.'),
        ('i-user', 'اهمیت به ظاهر عدسی', 'وقتی ضخامت لبهٔ عدسی در ظاهر عینک برایتان مهم است، ۱.۶۷ بهترین پاسخ است.'),
        ('i-tool', 'عرضهٔ عمده به همکاران', 'سری لوکس ابدام برای مشتریان ویژهٔ عینک‌فروشی‌ها.'),
    ],
}

FAQS = {
    'lens-1.56-hydrophobic.html': [
        ('عدسی ۱.۵۶ سوپر هیدروفوبیک برای چه نمره‌هایی مناسب است؟',
         'این عدسی برای نمرات سبک تا متوسط انتخابی اقتصادی و باکیفیت است. برای نمرات بالاتر، سری‌های ۱.۶۰ و ۱.۶۷ ابدام نازکی و سبکی بیشتری ارائه می‌دهند؛ برای انتخاب دقیق می‌توانید از مشاورهٔ رایگان ابدام اپتیک استفاده کنید.'),
        ('پوشش سوپر هیدروفوبیک چه فایده‌ای دارد؟',
         'پوشش چندلایهٔ سوپر هیدروفوبیک باعث می‌شود لک، گردوغبار و قطرات آب به سطح عدسی نچسبند؛ عدسی تمیزتر می‌ماند و تمیز کردن آن به‌مراتب آسان‌تر می‌شود.'),
        ('آیا این عدسی گارانتی دارد؟',
         'بله؛ تمام عدسی‌های ابدام با گارانتی یک‌سالهٔ بی‌قید و شرط عرضه می‌شوند که شامل تضمین لایه‌های نوری، مقاومت در برابر خش و خدمات پس از فروش رایگان است.'),
        ('چطور می‌توانم قیمت و موجودی را استعلام کنم؟',
         'از طریق صفحهٔ تماس، تلفن ۰۹۱۷-۹۵۲۲۶۶۴ یا پیام‌رسان‌های واتساپ و بله می‌توانید قیمت روز، موجودی و شرایط فروش عمده را استعلام کنید.'),
    ],
    'lens-1.56-photochromic.html': [
        ('عدسی فتوکرومیک چطور کار می‌کند؟',
         'عدسی فتوکرومیک به‌طور خودکار با شدت نور محیط سازگار می‌شود؛ در فضای باز و پرنور تیره و در محیط بسته شفاف می‌شود و دیگر نیازی به تعویض عینک ندارید.'),
        ('آیا عدسی فتوکرومیک محافظت UV دارد؟',
         'بله؛ در کنار تطبیق خودکار با نور، محافظت UV400 نیز چشم شما را در برابر اشعه‌های مضر فرابنفش محافظت می‌کند.'),
        ('آیا این عدسی گارانتی دارد؟',
         'بله؛ عدسی‌های فتوکرومیک ابدام شامل گارانتی یک‌سالهٔ بی‌قید و شرط، تضمین لایه‌های نوری و خدمات پس از فروش رایگان هستند.'),
        ('برای خرید عمده عدسی فتوکرومیک با چه کسی تماس بگیرم؟',
         'عینک‌فروشی‌ها و همکاران می‌توانند قیمت عمده و موجودی را از طریق صفحهٔ تماس، تلفن یا واتساپ و بله استعلام کنند؛ ارسال به سراسر کشور انجام می‌شود.'),
    ],
    'lens-1.60-hydrophobic.html': [
        ('تفاوت عدسی ۱.۶۰ با ۱.۵۶ چیست؟',
         'ضریب شکست بالاتر ۱.۶۰ یعنی عدسی نازک‌تر و سبک‌تر با ضخامت کمتر لبه؛ برای نمرهٔ متوسط تا نسبتاً بالا، ظاهر و راحتی بهتری می‌دهد. کیفیت پوشش هر دو سری یکسان است.'),
        ('عدسی ۱.۶۰ برای چه نمره‌ای پیشنهاد می‌شود؟',
         'برای نمرات متوسط تا نسبتاً بالا که عدسی ۱.۵۶ در آن‌ها ضخیم به‌نظر می‌رسد. برای نمرات خیلی بالا، سری ۱.۶۷ فوق‌نازک‌ترین انتخاب است.'),
        ('آیا این عدسی گارانتی دارد؟',
         'بله؛ مانند تمام سری‌های ابدام، گارانتی یک‌سالهٔ بی‌قید و شرط شامل لایه‌های نوری و خدمات پس از فروش رایگان ارائه می‌شود.'),
        ('شرایط فروش عمده چگونه است؟',
         'ابدام اپتیک عرضه‌کنندهٔ عمدهٔ عدسی به عینک‌فروشی‌های سراسر کشور است؛ قیمت رقابتی، موجودی واقعی و ارسال فوری از مزایای همکاری است.'),
    ],
    'lens-1.67-hydrophobic.html': [
        ('عدسی ۱.۶۷ برای چه کسانی مناسب است؟',
         'برای افرادی با نمرات چشم بالا که نازک‌ترین و سبک‌ترین عدسی ممکن را می‌خواهند؛ به‌خصوص در فریم‌های بزرگ‌تر، زیبایی و ظرافت عدسی ۱.۶۷ کاملاً محسوس است.'),
        ('چقدر از ۱.۶۰ نازک‌تر است؟',
         'ضریب شکست ۱.۶۷ بالاترین مقدار در مجموعهٔ ابدام است و ضخامت لبه را نسبت به ۱.۶۰ بیشتر کاهش می‌دهد؛ برای نمرات بالا، تفاوت در ظاهر و وزن عینک به‌وضوح حس می‌شود.'),
        ('آیا این عدسی گارانتی دارد؟',
         'بله؛ گارانتی یک‌سالهٔ بی‌قید و شرط ابدام شامل تضمین لایه‌های نوری، مقاومت در برابر خش و ضربه و خدمات پس از فروش رایگان است.'),
        ('قیمت عدسی ۱.۶۷ چگونه محاسبه می‌شود؟',
         'قیمت بسته به نمره و سایز تراش متفاوت است؛ قیمت دقیق را می‌توانید از صفحهٔ تماس، تلفن ۰۹۱۷-۹۵۲۲۶۶۴ یا پیام‌رسان‌های واتساپ و بله استعلام کنید.'),
    ],
}

def build_faq_json(slug):
    items = []
    for q, a in FAQS[slug]:
        items.append({
            '@type': 'Question', 'name': q,
            'acceptedAnswer': {'@type': 'Answer', 'text': a},
        })
    return json.dumps({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': items,
    }, ensure_ascii=False, indent=2)

def build_product_json(l):
    return json.dumps({
        '@context': 'https://schema.org',
        '@type': 'Product',
        'name': l['name_fa'] + ' ابدام',
        'image': f"{BASE}/{l['img']}",
        'description': l['desc'],
        'brand': {'@type': 'Brand', 'name': 'ابدام اپتیک | EBDAM OPTIC'},
        'category': 'عدسی طبی',
        'manufacturer': {'@id': f'{BASE}/#business'},
        'additionalProperty': [
            {'@type': 'PropertyValue', 'name': 'ضریب شکست', 'value': l['index_label']},
            {'@type': 'PropertyValue', 'name': 'پوشش سطح', 'value': 'سوپر هیدروفوبیک'},
            {'@type': 'PropertyValue', 'name': 'محافظت', 'value': 'UV400'},
        ],
    }, ensure_ascii=False, indent=2)

def build_breadcrumb_json(l):
    return json.dumps({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'خانه', 'item': f'{BASE}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'عدسی', 'item': f'{BASE}/lens.html'},
            {'@type': 'ListItem', 'position': 3, 'name': l['crumb'], 'item': f'{BASE}/{l["slug"]}'},
        ],
    }, ensure_ascii=False, indent=2)

def head(l):
    ogimg = f'{BASE}/assets/img/og-cover.png'
    return f'''<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{l['title']}</title>
    <meta name="description" content="{l['desc']}" />
<meta name="author" content="ابدام اپتیک | EBDAM OPTIC" />
<meta name="publisher" content="ابدام اپتیک | EBDAM OPTIC" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="theme-color" content="#F9FBFF" />
  <link rel="canonical" href="{BASE}/{l['slug']}" />
  <link rel="manifest" href="manifest.json" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="ابدام اپتیک | EBDAM OPTIC" />
  <meta property="og:locale" content="fa_IR" />
  <meta property="og:title" content="{l['title']}" />
  <meta property="og:description" content="{l['desc']}" />
  <meta property="og:url" content="{BASE}/{l['slug']}" />
  <meta property="og:image" content="{ogimg}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="{l['name_fa']} ابدام اپتیک" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{l['title']}" />
  <meta name="twitter:description" content="{l['desc']}" />
<meta name="twitter:image" content="{ogimg}" />
<meta name="twitter:image:alt" content="{l['name_fa']} ابدام اپتیک" />

  <link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg" />
  <link rel="icon" type="image/png" sizes="64x64" href="assets/img/logo-64.png" />
  <link rel="icon" type="image/webp" sizes="64x64" href="assets/img/logo-64.webp" />
  <link rel="apple-touch-icon" sizes="180x180" href="assets/img/logo-180.png" />
  <script>(function(){{try{{var t=localStorage.getItem('ebdam-theme');if(!t){{t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}}document.documentElement.setAttribute('data-theme',t);}}catch(e){{document.documentElement.setAttribute('data-theme','light');}}}})();</script>

  <link rel="preload" href="assets/fonts/noto-sans-arabic-arabic-wght.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="assets/fonts/noto-sans-arabic-latin-wght.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="css/styles.min.css?v=20261217" />
  <!-- dev stylesheet: css/styles.css -->

  <script type="application/ld+json">
{BUSINESS_JSON}
  </script>

  <script type="application/ld+json">
{build_breadcrumb_json(l)}
  </script>

  <script type="application/ld+json">
{build_product_json(l)}
  </script>

  <script type="application/ld+json">
{build_faq_json(l['slug'])}
  </script>
<meta name="keywords" content="{l['kw']}" />
</head>
<body>
'''

def hero(l):
    return f'''  <main id="main">

    <!-- ============ PAGE HERO ============ -->
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="مسیر صفحه"><ol><li><a href="index.html">خانه</a></li><li><a href="lens.html">عدسی</a></li><li aria-current="page">{l['crumb']}</li></ol></nav>
        <p class="kicker" data-reveal="fade">سری {l['series']} {l['index_label']}</p>
        <h1 class="section-title" data-reveal="up">{l['name_fa']} <span class="grad-text">ابدام اپتیک</span></h1>
        <p class="section-lead" data-reveal="up" data-delay="100">{l['lead']}</p>
        <div class="about__actions" data-reveal="up" data-delay="180">
          <a href="contact.html" class="btn btn--primary">مشاوره و استعلام قیمت<svg class="icon"><use href="#i-chevron-left"/></svg></a>
          <a href="lens.html" class="btn btn--ghost">مشاهده همهٔ عدسی‌ها</a>
        </div>
      </div>
    </section>

    <!-- ============ LENS INTRO ============ -->
    <section class="section lens-showcase" id="lens-intro" style="padding-top: 0">
      <div class="container lens-showcase__inner">
        <div class="lens-showcase__visual" data-reveal="right" data-delay="150">
          <figure class="lens-showcase__photo">
            <img src="{l['img']}" alt="{l['img_alt']}" width="900" height="676" loading="lazy" decoding="async" />
          </figure>
          <span class="float-chip float-chip--s1"><svg class="icon"><use href="#i-shield"/></svg> UV400</span>
          <span class="float-chip float-chip--s2"><svg class="icon"><use href="#i-drop"/></svg> سوپر هیدروفوبیک</span>
          <span class="float-chip float-chip--s3"><svg class="icon"><use href="#i-precision"/></svg> ضریب شکست {l['index_label']}</span>
        </div>
        <div class="lens-showcase__content">
          <p class="kicker" data-reveal="fade">در یک نگاه</p>
          <h2 class="section-title" data-reveal="up">چرا {l['name_fa']}؟</h2>
          <div class="lens-showcase__chips" data-reveal="up" data-delay="140">
            <span class="chip"><svg class="icon"><use href="#i-shield"/></svg> پوشش چندلایه</span>
            <span class="chip"><svg class="icon"><use href="#i-drop"/></svg> آب‌گریز و ضدخش</span>
            <span class="chip"><svg class="icon"><use href="#i-eye"/></svg> دید شفاف</span>
          </div>
          <dl class="lens-showcase__stats" data-reveal="up" data-delay="200">
            <div class="stat"><dt class="stat__num">{l['index_label']}</dt><dd class="stat__label">ضریب شکست</dd></div>
            <div class="stat"><dt class="stat__num" data-count="1" data-suffix="+">۰</dt><dd class="stat__label">سال گارانتی بی‌قید و شرط</dd></div>
            <div class="stat"><dt class="stat__num" data-count="4">۰</dt><dd class="stat__label">لایهٔ محافظ سطح</dd></div>
          </dl>
          <p class="section-lead" data-reveal="up" data-delay="240">{l['lead']}</p>
        </div>
      </div>
    </section>
'''

def features_section(l):
    cards = []
    for i, (icon, t, p) in enumerate(features(l)):
        d = '' if i == 0 else f' data-delay="{i*60}"'
        cards.append(f'''          <article class="service-card" data-reveal="up"{d}>
            <span class="service-card__icon"><svg class="icon"><use href="#{icon}"/></svg></span>
            <h3>{t}</h3>
            <p>{p}</p>
          </article>''')
    return f'''
    <!-- ============ FEATURES ============ -->
    <section class="section services" id="lens-features" style="padding-top: 0">
      <div class="container">
        <header class="section-head">
          <p class="kicker" data-reveal="fade">ویژگی‌های فنی</p>
          <h2 class="section-title" data-reveal="up">ویژگی‌های <span class="grad-text">{l['name_fa']}</span></h2>
        </header>
        <div class="services__grid">
{chr(10).join(cards)}
        </div>
      </div>
    </section>
'''

def benefits_section(l):
    lis = ''.join(f'\n            <li><svg class="icon"><use href="#i-check"/></svg> {b}</li>' for b in BENEFITS[l['slug']])
    return f'''
    <!-- ============ BENEFITS ============ -->
    <section class="section" id="lens-benefits" style="padding-top: 0">
      <div class="container about__inner">
        <div class="about__content">
          <p class="kicker" data-reveal="fade">مزایا</p>
          <h2 class="section-title" data-reveal="up">مزایای انتخاب <span class="grad-text">{l['name_fa']}</span></h2>
          <ul class="check-list" data-reveal="up" data-delay="120">{lis}
          </ul>
          <div class="about__actions" data-reveal="up" data-delay="200">
            <a href="contact.html" class="btn btn--dark">درخواست مشاوره رایگان<svg class="icon"><use href="#i-chevron-left"/></svg></a>
          </div>
        </div>
        <div class="about__visual" data-reveal="left" data-delay="120">
          <figure class="lens-showcase__photo">
            <img src="assets/img/lens-hero.webp" alt="بسته‌بندی سری عدسی‌های ابدام اپتیک" width="1600" height="1199" loading="lazy" decoding="async" />
          </figure>
        </div>
      </div>
    </section>
'''

def usecases_section(l):
    cards = []
    for i, (icon, t, p) in enumerate(USECASES[l['slug']]):
        d = '' if i == 0 else f' data-delay="{i*60}"'
        cards.append(f'''          <article class="service-card" data-reveal="up"{d}>
            <span class="service-card__icon"><svg class="icon"><use href="#{icon}"/></svg></span>
            <h3>{t}</h3>
            <p>{p}</p>
          </article>''')
    return f'''
    <!-- ============ USE CASES ============ -->
    <section class="section services" id="lens-usecases" style="padding-top: 0">
      <div class="container">
        <header class="section-head">
          <p class="kicker" data-reveal="fade">کاربردها</p>
          <h2 class="section-title" data-reveal="up">{l['name_fa']} برای <span class="grad-text">چه کاربردی مناسب است؟</span></h2>
        </header>
        <div class="services__grid">
{chr(10).join(cards)}
        </div>
      </div>
    </section>
'''

def related_section(l):
    others = [x for x in LENSES if x['slug'] != l['slug']]
    items = []
    for i, o in enumerate(others):
        d = '' if i == 0 else f' data-delay="{i*60}"'
        items.append(f'''          <article class="service-card" data-reveal="up"{d}>
            <span class="service-card__icon"><svg class="icon"><use href="#i-lens"/></svg></span>
            <h3>{o['name_fa']}</h3>
            <p>{o['desc'].split('؛')[0]}.</p>
            <a class="lens-item__more" href="{o['slug']}">مشاهده صفحهٔ اختصاصی<svg class="icon"><use href="#i-chevron-left"/></svg></a>
          </article>''')
    return f'''
    <!-- ============ RELATED LENSES ============ -->
    <section class="section services" id="lens-related" style="padding-top: 0">
      <div class="container">
        <header class="section-head">
          <p class="kicker" data-reveal="fade">سایر سری‌ها</p>
          <h2 class="section-title" data-reveal="up">سایر <span class="grad-text">عدسی‌های ابدام</span></h2>
          <p class="section-lead" data-reveal="up" data-delay="100">سری‌های دیگر ابدام را هم ببینید تا عدسی متناسب با نمره و بودجهٔ خود را انتخاب کنید؛ راهنمای کامل انتخاب در صفحهٔ عدسی‌ها موجود است.</p>
        </header>
        <div class="services__grid">
{chr(10).join(items)}
        </div>
        <div class="frames__more"><a href="lens.html" class="btn btn--dark btn--lg" data-reveal="fade">مقایسه سری‌ها و راهنمای انتخاب<svg class="icon"><use href="#i-chevron-left"/></svg></a></div>
      </div>
    </section>
'''

def faq_section(l):
    items = []
    for i, (q, a) in enumerate(FAQS[l['slug']]):
        d = '' if i == 0 else f' data-delay="{i*80}"'
        items.append(f'''          <div class="faq__item" data-reveal="up"{d}>
            <button type="button" class="faq__q" aria-expanded="false">
              <span>{q}</span>
              <svg class="icon"><use href="#i-plus"/></svg>
            </button>
            <div class="faq__panel"><div class="faq__panel-inner"><p>{a}</p></div></div>
          </div>''')
    return f'''
    <!-- ============ FAQ ============ -->
    <section class="section faq" id="lens-faq" aria-label="سؤالات متداول">
      <div class="container">
        <header class="section-head">
          <p class="kicker" data-reveal="fade">سؤالات متداول</p>
          <h2 class="section-title" data-reveal="up">پرسش‌های پرتکرار دربارهٔ <span class="grad-text">{l['name_fa']}</span></h2>
        </header>
        <div class="faq__list">
{chr(10).join(items)}
        </div>
      </div>
    </section>
'''

def warranty_section(l):
    return f'''
    <section class="section faq" id="lens-warranty" style="padding-top: 0">
      <div class="container">
        <div class="warranty-card" data-reveal="zoom">
          <div class="warranty-card__bg" aria-hidden="true"><span class="orb orb--5"></span><span class="orb orb--6"></span></div>
          <span class="warranty-card__icon"><svg class="icon"><use href="#i-shield"/></svg></span>
          <h2>گارانتی محصولات</h2>
          <p>
            ابدام اپتیک با افتخار <b>گارانتی یک‌ساله بی‌قید و شرط</b> را برای تمامی عدسی‌ها و فریم‌های وارداتی خود ارائه می‌دهد؛ شامل تضمین لایه‌های نوری، مقاومت در برابر خش و ضربه، و خدمات پس از فروش رایگان (تنظیم و سرویس دوره‌ای). خیالتان از بابت کیفیت و دوام محصول راحت باشد.
          </p>
          <div class="cta-band__actions">
            <a href="contact.html" class="btn btn--white btn--lg"><svg class="icon"><use href="#i-message"/></svg> مشاوره و انتخاب عدسی</a>
            <a href="tel:+989179522664" class="btn btn--ink btn--lg"><svg class="icon"><use href="#i-phone"/></svg> ۰۹۱۷-۹۵۲۲۶۶۴</a>
          </div>
        </div>
      </div>
    </section>
'''

for l in LENSES:
    page = (head(l)
            + BODY_TOP
            + hero(l)
            + features_section(l)
            + benefits_section(l)
            + usecases_section(l)
            + related_section(l)
            + faq_section(l)
            + warranty_section(l)
            + TAIL)
    (ROOT / l['slug']).write_text(page, encoding='utf-8')
    print('wrote', l['slug'], len(page), 'bytes')

# validate all ld+json blocks parse
for l in LENSES:
    html = (ROOT / l['slug']).read_text(encoding='utf-8')
    blocks = re.findall(r'<script type="application/ld\+json">\n(.*?)\n  </script>', html, re.S)
    for b in blocks:
        json.loads(b)
    print(l['slug'], 'JSON-LD ok,', len(blocks), 'blocks')
