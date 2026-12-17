/* Contact form validation → WhatsApp / Bale handoff */
import { $, $$, toast, normalizeDigits, reduceMotion } from './utils.js';

export function initForm() {
  const form = $('#contactForm');
  if (!form) return;
  const successBox = $('#formSuccess');
  const submitBtn = $('#formSubmit');

  const validators = {
    fName: (v) => {
      if (!v.trim()) return 'لطفاً نام و نام خانوادگی را وارد کنید.';
      if (v.trim().length < 3) return 'نام واردشده کوتاه به نظر می‌رسد.';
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

  form.addEventListener('submit', (e) => {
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

    submitBtn.classList.add('is-loading');
    submitBtn.querySelector('span').textContent = 'در حال ارسال…';

    /* static site: build the message, then hand it over to the chosen messenger */
    const data = new FormData(form);
    const channel = data.get('channel') === 'ble' ? 'ble' : 'whatsapp';
    const text =
      `درخواست تماس از سایت:%0A` +
      `نام: ${encodeURIComponent(data.get('name'))}%0A` +
      `شماره: ${encodeURIComponent(normalizeDigits(data.get('phone')))}%0A` +
      `موضوع: ${encodeURIComponent(data.get('topic'))}%0A` +
      `پیام: ${encodeURIComponent(data.get('message'))}`;

    const waLink = $('#waFollowUp');
    const bleLink = $('#bleFollowUp');
    if (waLink) waLink.href = `https://wa.me/989179522664?text=${text}`;
    if (bleLink) bleLink.href = `https://ble.ir/+989179522664?text=${text}`;
    [waLink, bleLink].forEach((el) => {
      if (!el) return;
      el.classList.toggle('is-selected', el === (channel === 'ble' ? bleLink : waLink));
    });

    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.querySelector('span').textContent = 'ارسال درخواست تماس';
      form.hidden = true;
      successBox.hidden = false;
      toast('پیام شما برای ارسال آماده شد.');
      successBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }, 1100);
  });

  $('#formReset')?.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    successBox.hidden = true;
    $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
  });
}
