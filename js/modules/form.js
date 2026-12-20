/* Contact form: validation → e-mail delivery (admin + user) → messenger handoff
 *
 * DELIVERY CHAIN (see js/config.js)
 *  1) FormSubmit.co — free, no signup, no key. The first request mails a
 *     one-time activation link to the receiver inbox; after it is clicked
 *     every later request arrives automatically.
 *  2) Web3Forms — free key from https://web3forms.com, used when a key is
 *     configured in js/config.js.
 *  3) Fallback that always works: the visitor's own mail app (mailto with
 *     the complete request) + WhatsApp / Bale links.
 *
 * Nothing is lost in any of the three cases: the request text is always
 * preserved and offered to the visitor through the fallback buttons.
 */
import { $, $$, toast, normalizeDigits, reduceMotion } from './utils.js';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const CONFIG_DEFAULTS = {
  contactReceiverEmail: 'amirhossenazizi19@gmail.com',
  provider: 'formsubmit',
  web3formsAccessKey: '',
  ccVisitor: true,
};
const THROTTLE_MS = 60 * 1000; /* simple client-side rate limit */
const THROTTLE_KEY = 'ebdam_contact_last_submit';

/* js/config.js is a plain script; load it on demand so the order between the
   bootstrap and the ES modules can never drop the configuration. */
function loadConfig() {
  if (window.EBDAM_CONFIG) return Promise.resolve(window.EBDAM_CONFIG);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'js/config.js';
    s.onload = () => resolve(window.EBDAM_CONFIG || CONFIG_DEFAULTS);
    s.onerror = () => resolve(CONFIG_DEFAULTS);
    document.head.appendChild(s);
  });
}

const TOPIC_LABELS = {
  products: 'خرید حضوری و مشاوره (عدسی / فریم)',
  wholesale: 'همکاری عمده (عینک‌فروشی‌ها)',
  technical: 'خدمات فنی: تراش، تعمیر، رنگ عدسی',
  other: 'سایر موارد',
};
const CHANNEL_LABELS = { whatsapp: 'واتساپ', ble: 'بله' };

export async function initForm() {
  const form = $('#contactForm');
  if (!form) return;
  const config = await loadConfig();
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

    /* formal, complete request summary — the same body is delivered to the
       admin inbox and (on plans with CC/Autoresponder) copied to the visitor */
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
      payload: {
        access_key: config.web3formsAccessKey,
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
      },
      summary,
      name,
      email,
      phone,
      city,
      province,
      address,
      topic,
      channel,
      subject: `درخواست تماس از سایت — ${topic}`,
    };
  }

  /* pre-filled mailto + messenger links — the fallback that always works */
  function buildFallbackLinks(summary, name, phone, email, topic) {
    const subject = `درخواست تماس از سایت — ${topic}`;
    const mailto = `mailto:${config.contactReceiverEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
    const text =
      `درخواست تماس از سایت:%0A` +
      `نام: ${encodeURIComponent(name)}%0A` +
      `شماره: ${encodeURIComponent(phone)}%0A` +
      `ایمیل: ${encodeURIComponent(email)}%0A` +
      `موضوع: ${encodeURIComponent(topic)}%0A` +
      `متن: ${encodeURIComponent(summary)}`;

    const mail = $('#mailFallback');
    if (mail) mail.href = mailto;
    const wa = $('#waFallback');
    if (wa) wa.href = `https://wa.me/989179522664?text=${text}`;
    const ble = $('#bleFallback');
    if (ble) ble.href = `https://ble.ir/+989179522664?text=${text}`;
  }

  /* Web3Forms — free key from https://web3forms.com (no confirmation mail:
     the key is shown on screen right away). The API prefers JSON, but an
     anti-bot challenge can answer with HTML; in that case the same payload is
     retried as application/x-www-form-urlencoded, which needs no CORS
     preflight and is accepted by the endpoint as well. */
  async function sendViaWeb3Forms(data) {
    const payload = { ...data.payload, access_key: config.web3formsAccessKey };
    if (!config.ccVisitor) delete payload.ccemail;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(config.requestTimeoutMs) || 20000);

    const attempts = [
      { headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) },
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: new URLSearchParams(payload).toString(),
      },
    ];

    let lastErr = null;
    try {
      for (const attempt of attempts) {
        let res;
        try {
          res = await fetch(config.web3formsEndpoint || WEB3FORMS_ENDPOINT, { method: 'POST', headers: attempt.headers, body: attempt.body, signal: controller.signal });
        } catch (err) {
          lastErr = new Error(err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network error'));
          lastErr.timeout = err?.name === 'AbortError';
          throw lastErr;
        }

        const raw = await res.text();
        let body = {};
        try { body = JSON.parse(raw); } catch (e) { body = {}; }

        if (res.ok && body.success !== false) return body;

        const isHtml = /^\s*</.test(raw);
        lastErr = new Error(body.message || (isHtml ? 'the endpoint returned an anti-bot challenge' : `HTTP ${res.status}`));
        lastErr.status = res.status;
        lastErr.challenge = isHtml;
        lastErr.auth = res.status === 401 || res.status === 403;
        /* a challenge (HTML) is worth one more try with the other encoding */
        if (!isHtml) throw lastErr;
      }
    } finally {
      clearTimeout(timer);
    }
    throw lastErr || new Error('Web3Forms request failed');
  }

  /* FormSubmit.co — free, keyless. The first submission activates the
     receiver inbox with a one-time confirmation link.
     Sent as multipart/form-data (a CORS-safelisted content type) so the
     browser does not have to send a CORS preflight, which FormSubmit's
     API does not answer for cross-origin JSON requests. */
  async function sendViaFormSubmit(data, withCc) {
    const base = config.formsubmitEndpointBase || 'https://formsubmit.co/ajax/';
    const endpoint = `${base}${encodeURIComponent(config.contactReceiverEmail)}`;
    const fd = new FormData();
    fd.append('_subject', data.subject);
    fd.append('_template', 'table');
    fd.append('_captcha', 'false');
    fd.append('_replyto', data.email);
    fd.append('name', data.name);
    fd.append('email', data.email);
    fd.append('phone', data.phone);
    fd.append('city', data.city || '');
    fd.append('province', data.province || '');
    fd.append('address', data.address || '');
    fd.append('cooperation_type', data.topic);
    fd.append('preferred_channel', data.channel);
    fd.append('message', data.summary);
    if (withCc) fd.append('_cc', data.email);

    /* FormSubmit can take a long time (it waits on the recipient side), so the
       request gets a hard timeout — a visitor must never stare at a spinner. */
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(config.requestTimeoutMs) || 25000);

    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fd,
        signal: controller.signal,
      });
    } catch (err) {
      const e = new Error(err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network error'));
      e.timeout = err?.name === 'AbortError';
      e.network = err?.name !== 'AbortError';
      throw e;
    } finally {
      clearTimeout(timer);
    }

    const raw = await res.text();
    let out = {};
    try { out = JSON.parse(raw); } catch (e) { out = {}; }

    /* FormSubmit answers { success: "true" | "false", message }.
       A "false" that only asks for activation means the request was NOT
       delivered — the owner inbox has to click the activation link once. */
    const message = out.message || '';
    const pendingActivation = /activat/i.test(message) && !/error/i.test(message);

    if (pendingActivation) {
      const err = new Error(message);
      err.activationPending = true;
      throw err;
    }

    /* an unverified CC address can hold the whole submission back — in that
       case the caller retries once without the copy */
    if (withCc && /cc|copy|copied|server error/i.test(message)) {
      const err = new Error(message);
      err.status = res.status;
      err.ccProblem = true;
      throw err;
    }

    const ok = res.ok && (out.status === 'success' || out.success === true || out.success === 'true');
    if (!ok) {
      const err = new Error(message || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return out;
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

    const data = buildPayload();
    buildFallbackLinks(data.summary, data.name, data.phone, data.email, data.topic);

    setBusy(true);
    try {
      /* provider chain — the first one that really delivers wins:
         Web3Forms (fast, needs the free key) → FormSubmit (keyless, needs a
         one-time activation click in the owner inbox) */
      let delivered = false;
      let lastErr = null;

      const tryWeb3Forms = async () => {
        try {
          await sendViaWeb3Forms(data);
          delivered = true;
          lastErr = null;
        } catch (err) { lastErr = err; }
      };

      const tryFormSubmit = async () => {
        try {
          await sendViaFormSubmit(data, !!config.ccVisitor);
          delivered = true;
          lastErr = null;
        } catch (err) {
          lastErr = err;
          /* an unverified CC address can make the whole submission fail —
             retry once without the copy so the owner still gets the request */
          if (err?.ccProblem) {
            try {
              await sendViaFormSubmit(data, false);
              delivered = true;
              lastErr = null;
            } catch (err2) { lastErr = err2; }
          }
        }
      };

      if (config.web3formsAccessKey && config.provider !== 'formsubmit') await tryWeb3Forms();
      if (!delivered && config.provider !== 'web3forms') await tryFormSubmit();
      if (!delivered && config.web3formsAccessKey && config.provider === 'formsubmit') await tryWeb3Forms();

      if (!delivered) throw lastErr || new Error('no delivery provider succeeded');

      localStorage.setItem(THROTTLE_KEY, String(Date.now()));
      form.reset();
      showBox(successBox);
      toast('درخواست شما با موفقیت ثبت و ایمیل شد.');
    } catch (err) {
      /* graceful degradation: mail app + messenger fallbacks stay available */
      const textEl = $('#formErrorText');
      if (textEl) {
        if (err?.activationPending) {
          textEl.textContent = 'ارسال خودکار ایمیل در این لحظه فعال نیست؛ برای اینکه درخواست شما ثبت شود، دکمهٔ «ارسال با ایمیل» (یا واتساپ / بله) را بزنید — متن درخواست شما از قبل آماده شده است.';
        } else if (err?.timeout) {
          textEl.textContent = 'پاسخ سرویس ایمیل بیش از حد طول کشید. برای ثبت فوری درخواست، دکمهٔ «ارسال با ایمیل» یا واتساپ / بله را بزنید.';
        } else if (!navigator.onLine) {
          textEl.textContent = 'اتصال اینترنت قطع به نظر می‌رسد؛ پس از بازگرداندن اتصال دوباره تلاش کنید یا از دکمه‌های زیر استفاده کنید.';
        } else if (err?.status === 401 || err?.status === 403) {
          textEl.textContent = 'سرویس ایمیل موقتاً پاسخ معتبر برنگرداند (احتمالاً کلید دسترسی هنوز تنظیم نشده است). برای اینکه درخواست شما ثبت شود، از دکمهٔ «ارسال با ایمیل» یا واتساپ / بله استفاده کنید.';
        } else if (err?.challenge) {
          textEl.textContent = 'سرویس ایمیل در حال حاضر در دسترس نیست. لطفاً از دکمهٔ «ارسال با ایمیل» یا واتساپ / بله استفاده کنید تا درخواست شما بدون تأخیر ثبت شود.';
        } else {
          textEl.textContent = 'در ارسال ایمیل مشکلی پیش آمد؛ لطفاً دوباره تلاش کنید یا از دکمهٔ «ارسال با ایمیل» و راه‌های زیر مستقیماً با ما در تماس باشید.';
        }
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
