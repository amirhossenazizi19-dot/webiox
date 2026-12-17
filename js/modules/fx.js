/* Visual FX: parallax orbs, 3D tilt cards, time-aware greeting, footer year */
import { $, $$, reduceMotion, finePointer, toFa } from './utils.js';

/* subtle parallax on hero orbs (mousemove) */
function initParallax() {
  if (reduceMotion || !finePointer) return;
  const pxEls = $$('[data-parallax]');
  if (!pxEls.length) return;
  let raf = null;
  window.addEventListener('mousemove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      pxEls.forEach((el) => {
        const depth = +el.dataset.parallax || 0;
        el.style.translate = `${cx * depth}px ${cy * depth}px`;
      });
      raf = null;
    });
  }, { passive: true });
}

/* 3D tilt on product / service cards (CSS does the spring; JS only feeds vars) */
function initTilt() {
  if (reduceMotion || !finePointer) return;
  if (typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('rotate: x 1deg')) return;
  const els = $$('.frame-card, .workshop-item, .service-card');
  els.forEach((el) => {
    let raf = null;
    el.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--tilt-x', `${(-py * 7).toFixed(2)}deg`);
        el.style.setProperty('--tilt-y', `${(px * 7).toFixed(2)}deg`);
        el.classList.add('is-tilting');
        raf = null;
      });
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    });
  });
}

/* time-aware hero greeting (morning / noon / afternoon / evening) */
function initGreeting() {
  const el = $('#dayGreet');
  if (!el) return;
  const h = new Date().getHours();
  const part =
    h >= 5 && h < 12  ? 'صبح بخیر؛' :
    h >= 12 && h < 17 ? 'ظهر بخیر؛' :
    h >= 17 && h < 21 ? 'عصر بخیر؛' : 'شب بخیر؛';
  el.textContent = part;
}

/* Popover API fallback for browsers without popovertarget (older Safari) */
function initPopoverFallback() {
  if (typeof HTMLElement !== 'undefined' && HTMLElement.prototype.hasOwnProperty('popover')) return;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[popovertarget]');
    if (!btn) return;
    const pop = document.getElementById(btn.getAttribute('popovertarget'));
    if (!pop) return;
    pop.hidden = !pop.hidden;
    if (!pop.hidden) {
      pop.style.position = 'fixed';
      pop.style.inset = 'auto';
      pop.style.left = '50%';
      pop.style.top = '30%';
      pop.style.transform = 'translateX(-50%)';
      pop.style.zIndex = '2200';
    }
  });
}

export function initFx() {
  initParallax();
  initTilt();
  initGreeting();
  initPopoverFallback();
  const yearEl = $('#copyYear');
  if (yearEl) yearEl.textContent = toFa(new Date().getFullYear());
}
