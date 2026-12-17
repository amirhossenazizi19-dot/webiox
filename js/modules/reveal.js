/* Scroll reveals (JS fallback) + animated counters (Persian digits)
   Browsers with scroll-driven animations get the CSS path instead
   (see the @supports (animation-timeline: view()) block in styles.css). */
import { $$, reduceMotion, toFa } from './utils.js';

export function initReveal() {
  const revealEls = $$('[data-reveal]');
  const cssScrollDriven = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: view()');
  if (reduceMotion || cssScrollDriven) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.transitionDelay = `${+(el.dataset.delay || 0)}ms`;
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

function animateCount(el) {
  const target = +el.dataset.count || 0;
  const suffix = el.dataset.suffix || '';
  const done = () => { el.innerHTML = `${toFa(target)}<span class="suffix">${suffix}</span>`; };
  if (reduceMotion) { done(); return; }
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.innerHTML = `${toFa(Math.round(target * eased))}<span class="suffix">${suffix}</span>`;
    if (p < 1) requestAnimationFrame(tick); else done();
  };
  requestAnimationFrame(tick);
}

export function initCounters() {
  const els = $$('[data-count]');
  if (!els.length) return;
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );
  els.forEach((el) => countObserver.observe(el));
}
