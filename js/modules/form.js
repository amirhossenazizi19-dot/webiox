/* Contact form: validation → Web3Forms email (admin + user) → messenger handoff
 *
 * SETUP (one-time, owner):
 *   1. Create a free access key at https://web3forms.com using the email
 *      CONTACT_RECEIVER_EMAIL (amirhossenazizi19@gmail.com).
 *   2. Paste the key below (WEB3FORMS_ACCESS_KEY). The access key is an alias
 *      to the receiving inbox and is safe to publish (Web3Forms official FAQ).
 *   3. Optional (Pro plan): enable "Autoresponder" / "CC Email" in the
 *      Web3Forms dashboard so the visitor gets a branded confirmation email.
 *      On the free plan ccemail is ignored and only the admin notification
 *      is delivered — the form still works either way.
 */
import { $, $$, toast, normalizeDigits, reduceMotion } from './utils.js';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
/* TODO(owner): replace with your Web3Forms access key (see README §contact email).
   No other secret is needed; this value is public by design. */
const WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';
const CONTACT_RECEIVER_EMAIL = 'amirhossenazizi19@gmail.com';
const THROTTLE_MS = 60 * 1000; /* simple client-side rate limit */
const THROTTLE_KEY = 'ebdam_contact_last_submit';

const TOPIC_LABELS = {
  products: 'خرید حضوری و مشاوره (عدسی / فریم)',
  wholesale: 'همکاری عمده (عینک‌فروشی‌ها)',
  technical: 'خدمات فنی: تراش، تعمیر، رنگ عدسی',
  other: 'سایر موارد',
};
const CHANNEL_LABELS = { whatsapp: 'واتساپ', ble: 'بله' };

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
      const value = v.trim().toLowerCase();
      if (!value) return 'لطفاً ایمیل خود را وارد کنید.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'قالب ایمیل معتبر نیست (مثال: name@gmail.com).';
      return '';
    },
    fPhone: (v) => {
      const digits = normalizeDigits(v).replace(/[\s-]/g, '');
      if (!digits) return 'لطفاً شماره تماس را وارد کنید.';
      if (!/^0\d{9,10}$/.test(digits)) return 'شماره تماس معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).';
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
  });

  function validateAll() {
    let firstInvalid = null;
    Object.keys(validators).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      const msg = validators[id](input.value);
      setFieldError(input, msg);
      if (msg && !firstInvalid) firstInvalid = input;
    });
    return firstInvalid;
  }

  function buildPayload() {
    const data = new FormData(form);
    const email = data.get('email').trim().toLowerCase();
    const phone = normalizeDigits(data.get('phone')).replace(/[\s-]/g, '');
    const city = (data.get('city') || '').trim();
    const province = (data.get('province') || '').trim();
    const address = (data.get('address') || '').trim();
    const topic = TOPIC_LABELS[data.get('topic')] || data.get('topic');
    const channel = CHANNEL_LABELS[data.get('channel')] || 'واتساپ';
    const name = data.get('name').trim();
    const message = data.get('message').trim();

    /* formal, complete request summary — same body is delivered to the admin
       inbox and (on plans with CC/Autoresponder) copied to the visitor */
    const summary = [
      'درخواست تماس از فرم سایت ابدام اپتیک',
      '————————————————',
      `نام و نام خانوادگی: ${name}`,
      `ایمیل: ${email}`,
      `شماره تماس: ${phone}`,
      city ? `شهر: ${city}` : null,
      province ? `استان: ${province}` : null,
      address ? `آدرس: ${address}` : null,
      `نوع همکاری: ${topic}`,
      `پیام‌رسان مورد نظر: ${channel}`,
      '————————————————',
      'متن پیام:',
      message,
    ].filter(Boolean).join('\n');

    return {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `درخواست تماس از سایت — ${topic}`,
      from_name: 'ابدام اپتیک | EBDAM OPTIC',
      replyto: email,
      /* visitor confirmation copy (delivered on plans with CC feature) */
      ccemail: email,
      /* honeypot */
      botcheck: '',
      /* readable fields (labels in the notification email) */
      name,
      email,
      phone,
      city,
      province,
      address,
      cooperation_type: topic,
      preferred_channel: channel,
      message: summary,
    };
  }

  async function sendEmail(payload) {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.success === false) {
      throw new Error(body.message || `HTTP ${res.status}`);
    }
    return body;
  }

  function setBusy(busy) {
    submitBtn.classList.toggle('is-loading', busy);
    submitBtn.disabled = busy;
    submitBtn.querySelector('span').textContent = busy ? 'در حال ارسال…' : 'ارسال درخواست تماس';
  }

  function showBox(box) {
    [form, successBox, errorBox].forEach((el) => { if (el) el.hidden = true; });
    box.hidden = false;
    box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    /* honeypot — bots fill the hidden field, humans never see it */
    const honeypot = $('#fCompany');
    if (honeypot && honeypot.value.trim() !== '') {
      showBox(successBox);
      return;
    }

    const firstInvalid = validateAll();
    if (firstInvalid) {
      firstInvalid.focus();
      toast('لطفاً خطاهای فرم را برطرف کنید.', true);
      return;
    }

    /* simple throttle against accidental double submits */
    const last = Number(localStorage.getItem(THROTTLE_KEY) || 0);
    if (Date.now() - last < THROTTLE_MS) {
      toast('به‌تازگی درخواستی ثبت کرده‌اید؛ لطفاً یک دقیقه صبر کنید.', true);
      return;
    }

    setBusy(true);
    try {
      await sendEmail(buildPayload());
      localStorage.setItem(THROTTLE_KEY, String(Date.now()));
      form.reset();
      showBox(successBox);
      toast('درخواست شما با موفقیت ثبت و ایمیل شد.');
    } catch (err) {
      /* graceful degradation: messenger fallback stays available */
      const textEl = $('#formErrorText');
      if (textEl) {
        textEl.textContent = navigator.onLine
          ? 'در ارسال ایمیل مشکلی پیش آمد؛ لطفاً دوباره تلاش کنید یا از راه‌های زیر مستقیماً با ما در تماس باشید.'
          : 'اتصال اینترنت قطع به نظر می‌رسد؛ پس از بازگرداندن اتصال دوباره تلاش کنید.';
      }
      showBox(errorBox);
      toast('ارسال ایمیل ناموفق بود.', true);
      if (window.console?.warn) console.warn('Web3Forms error:', err);
    } finally {
      setBusy(false);
    }
  });

  $('#formRetry')?.addEventListener('click', () => {
    [successBox, errorBox].forEach((el) => { if (el) el.hidden = true; });
    form.hidden = false;
  });

  $('#formReset')?.addEventListener('click', () => {
    form.reset();
    [successBox, errorBox].forEach((el) => { if (el) el.hidden = true; });
    form.hidden = false;
    $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
  });

  /* keep messenger handoff links in sync while typing (still useful as fallback) */
  form.addEventListener('input', () => {
    const data = new FormData(form);
    const text =
      `درخواست تماس از سایت:%0A` +
      `نام: ${encodeURIComponent((data.get('name') || '').trim())}%0A` +
      `شماره: ${encodeURIComponent(normalizeDigits(data.get('phone') || ''))}%0A` +
      `ایمیل: ${encodeURIComponent((data.get('email') || '').trim())}%0A` +
      `موضوع: ${encodeURIComponent(TOPIC_LABELS[data.get('topic')] || '')}%0A` +
      `پیام: ${encodeURIComponent((data.get('message') || '').trim())}`;
    const waLink = $('#waFollowUp');
    const bleLink = $('#bleFollowUp');
    if (waLink) waLink.href = `https://wa.me/989179522664?text=${text}`;
    if (bleLink) bleLink.href = `https://ble.ir/+989179522664?text=${text}`;
  });
}
