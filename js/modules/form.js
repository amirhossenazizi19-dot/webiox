/* Contact form: validation → email delivery (FormSubmit) + WhatsApp/Bale handoff
   Delivery target: amirhossenazizi19@gmail.com (owner). The submitter gets a
   formal confirmation email via FormSubmit's _autoResponse field. */
import { $, $$, toast, normalizeDigits, reduceMotion } from './utils.js';

const OWNER_EMAIL = 'amirhossenazizi19@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;
const RATE_LIMIT_MS = 60 * 1000; // 1 minute between submissions (anti-spam)

const TOPIC_LABELS = {
  products: 'مشاوره و خرید عدسی / فریم',
  wholesale: 'ثبت سفارش عمده (همکاران)',
  technical: 'خدمات فنی: تراش، تعمیر، رنگ عدسی',
  other: 'سایر موارد',
};
const COOP_LABELS = {
  'optical-shop': 'عینک‌فروشی',
  workshop: 'کارگاه تراش عینک',
  clinic: 'کلینیک بینایی‌سنجی',
  personal: 'استفاده شخصی',
  'other-corp': 'سایر',
};

export function initForm() {
  const form = $('#contactForm');
  if (!form) return;
  const successBox = $('#formSuccess');
  const errorBox = $('#formError');
  const submitBtn = $('#formSubmit');

  const validators = {
    fName: (v) => {
      if (!v.trim()) return 'لطفاً نام و نام خانوادگی را وارد کنید.';
      if (v.trim().length < 3) return 'نام واردشده کوتاه به نظر می‌رسد.';
      return '';
    },
    fEmail: (v) => {
      const val = v.trim();
      if (!val) return 'لطفاً ایمیل خود را وارد کنید.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return 'ایمیل معتبر نیست (مثال: name@example.com).';
      return '';
    },
    fPhone: (v) => {
      const digits = normalizeDigits(v).replace(/[\s-]/g, '');
      if (!digits) return 'لطفاً شماره تماس را وارد کنید.';
      if (!/^0\d{9,10}$/.test(digits)) return 'شماره تماس معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).';
      return '';
    },
    fCity: (v) => {
      if (!v.trim()) return 'لطفاً شهر را وارد کنید.';
      return '';
    },
    fProvince: (v) => {
      if (!v) return 'لطفاً استان را انتخاب کنید.';
      return '';
    },
    fMessage: (v) => {
      if (!v.trim()) return 'لطفاً متن پیام را بنویسید.';
      if (v.trim().length < 10) return 'پیام خیلی کوتاه است؛ کمی بیشتر توضیح دهید.';
      return '';
    },
  };

  function setFieldError(input, msg) {
    const field = input.closest('.field');
    const errorEl = $(`[data-error-for="${input.id}"]`);
    field?.classList.toggle('has-error', !!msg);
    if (errorEl) errorEl.textContent = msg;
  }

  Object.keys(validators).forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => setFieldError(input, validators[id](input.value)));
    input.addEventListener('input', () => {
      if (input.closest('.field')?.classList.contains('has-error')) {
        setFieldError(input, validators[id](input.value));
      }
    });
    input.addEventListener('change', () => {
      if (input.closest('.field')?.classList.contains('has-error')) {
        setFieldError(input, validators[id](input.value));
      }
    });
  });

  function setLoading(on) {
    submitBtn.classList.toggle('is-loading', on);
    submitBtn.disabled = on;
    const span = submitBtn.querySelector('span');
    if (span) span.textContent = on ? 'در حال ارسال…' : 'ارسال درخواست تماس';
  }

  function buildMessengerText(data) {
    return (
      `درخواست تماس از سایت:%0A` +
      `نام: ${encodeURIComponent(data.get('name'))}%0A` +
      `ایمیل: ${encodeURIComponent(data.get('email'))}%0A` +
      `شماره: ${encodeURIComponent(normalizeDigits(data.get('phone')))}%0A` +
      `شهر: ${encodeURIComponent(data.get('city'))} — استان: ${encodeURIComponent(data.get('province'))}%0A` +
      `نوع همکاری: ${encodeURIComponent(COOP_LABELS[data.get('coop')] || data.get('coop'))}%0A` +
      `موضوع: ${encodeURIComponent(TOPIC_LABELS[data.get('topic')] || data.get('topic'))}%0A` +
      (data.get('address') ? `آدرس: ${encodeURIComponent(data.get('address'))}%0A` : '') +
      `پیام: ${encodeURIComponent(data.get('message'))}`
    );
  }

  function buildAutoResponse(data) {
    const name = data.get('name');
    const coop = COOP_LABELS[data.get('coop')] || data.get('coop');
    const topic = TOPIC_LABELS[data.get('topic')] || data.get('topic');
    return (
      `ابدام اپتیک — تأیید دریافت درخواست شما\n` +
      `--------------------------------------\n\n` +
      `${name} عزیز، سلام.\n\n` +
      `درخواست شما با مشخصات زیر در ابدام اپتیک ثبت شد و کارشناسان ما در اولین فرصت با شما تماس خواهند گرفت:\n` +
      `• نوع همکاری: ${coop}\n` +
      `• موضوع: ${topic}\n` +
      `• شهر: ${data.get('city')} — استان: ${data.get('province')}\n` +
      `• شماره تماس: ${normalizeDigits(data.get('phone'))}\n\n` +
      `راه‌های تماس مستقیم با ما:\n` +
      `• شعبه شیراز: ۰۷۱-۳۲۳۱۲۶۶۴\n` +
      `• شعبه پارسیان: ۰۷۶-۴۴۶۲۵۱۵۸\n` +
      `• واتساپ و بله: ۰۹۱۷-۹۵۲۲۶۶۴\n` +
      `• تلگرام: @Ebdamoptic_pv\n` +
      `• ایمیل: info@ebdamoptic.com\n\n` +
      `با احترام، تیم ابدام اپتیک\n` +
      `«ابدام اپتیک؛ انتخابی مطمئن برای دیدی روشن‌تر»`
    );
  }

  async function deliverByEmail(data) {
    const payload = {
      name: data.get('name'),
      email: data.get('email'),
      phone: normalizeDigits(data.get('phone')),
      city: data.get('city'),
      province: data.get('province'),
      address: data.get('address') || '—',
      coop: COOP_LABELS[data.get('coop')] || data.get('coop'),
      topic: TOPIC_LABELS[data.get('topic')] || data.get('topic'),
      message: data.get('message'),
      _subject: `درخواست جدید از سایت ابدام اپتیک — ${COOP_LABELS[data.get('coop')] || ''}`,
      _template: 'table',
      _captcha: 'false',
      _autoResponse: buildAutoResponse(data),
    };
    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`FormSubmit HTTP ${res.status}`);
    return res.json();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    /* honeypot — bots fill the hidden field, humans never see it */
    const honeypot = $('#fCompany');
    if (honeypot && honeypot.value.trim() !== '') {
      form.hidden = true;
      successBox.hidden = false;
      return;
    }

    let firstInvalid = null;
    Object.keys(validators).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      const msg = validators[id](input.value);
      setFieldError(input, msg);
      if (msg && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      toast('لطفاً خطاهای فرم را برطرف کنید.', true);
      return;
    }

    /* simple client-side rate limit — blocks rapid resubmits/spam */
    const last = +(localStorage.getItem('ebdam-form-last') || 0);
    const now = Date.now();
    if (now - last < RATE_LIMIT_MS) {
      const waitSec = Math.ceil((RATE_LIMIT_MS - (now - last)) / 1000);
      toast(`لطفاً ${waitSec} ثانیه دیگر دوباره تلاش کنید.`, true);
      return;
    }

    const data = new FormData(form);

    /* prepare messenger handoff links (kept as an instant alternative) */
    const text = buildMessengerText(data);
    const waLink = $('#waFollowUp');
    const bleLink = $('#bleFollowUp');
    const errWaLink = $('#errWaLink');
    const errBleLink = $('#errBleLink');
    if (waLink) waLink.href = `https://wa.me/989179522664?text=${text}`;
    if (bleLink) bleLink.href = `https://ble.ir/+989179522664?text=${text}`;
    if (errWaLink) errWaLink.href = `https://wa.me/989179522664?text=${text}`;
    if (errBleLink) errBleLink.href = `https://ble.ir/+989179522664?text=${text}`;

    setLoading(true);
    try {
      await deliverByEmail(data);
      localStorage.setItem('ebdam-form-last', String(now));
      form.hidden = true;
      errorBox.hidden = true;
      successBox.hidden = false;
      toast('درخواست شما ثبت و ایمیل شد.');
      successBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } catch (err) {
      form.hidden = true;
      successBox.hidden = true;
      errorBox.hidden = false;
      toast('ارسال ایمیل انجام نشد؛ لطفاً از راه‌های جایگزین استفاده کنید.', true);
      errorBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } finally {
      setLoading(false);
    }
  });

  $('#formRetry')?.addEventListener('click', () => {
    errorBox.hidden = true;
    form.hidden = false;
    form.querySelector('input, select, textarea')?.focus();
  });

  $('#formReset')?.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    successBox.hidden = true;
    errorBox.hidden = true;
    $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
  });
}
