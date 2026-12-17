/* Expandable contact FAB + back-to-top button */
import { $, $$, reduceMotion } from './utils.js';

export function initFab() {
  const fabGroup = $('#fabGroup');
  if (!fabGroup) return;
  const fabToggle = $('#fabToggle');
  if (!fabToggle) return;
  const setFab = (open) => {
    fabGroup.classList.toggle('is-open', open);
    fabToggle.setAttribute('aria-expanded', String(open));
  };
  fabToggle.addEventListener('click', () => setFab(!fabGroup.classList.contains('is-open')));
  document.addEventListener('click', (e) => {
    if (!fabGroup.contains(e.target)) setFab(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fabGroup.classList.contains('is-open')) setFab(false);
  });
  $$('.fab--mini', fabGroup).forEach((a) => a.addEventListener('click', () => setFab(false)));
}

export function initToTop() {
  const toTop = $('#toTop');
  if (!toTop) return;
  const onTopScroll = () => toTop.classList.toggle('is-visible', window.scrollY > 650);
  onTopScroll();
  window.addEventListener('scroll', onTopScroll, { passive: true });
  toTop.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  );
}
