/* Shared helpers — EBDAM OPTIC 2026 */
export const $  = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer  = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
export const toFa = (n) => String(n).replace(/\d/g, (d) => FA_DIGITS[+d]);
export const normalizeDigits = (s) => String(s)
  .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/* Toast notifications */
export function toast(message, isError = false) {
  const stack = $('#toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' is-error' : '');
  el.innerHTML = `<svg class="icon"><use href="#${isError ? 'i-close' : 'i-check'}"/></svg><span></span>`;
  el.lastElementChild.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.translate = '0 10px';
    setTimeout(() => el.remove(), 420);
  }, 3200);
}
