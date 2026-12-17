/* Lightbox (products carousel + frames collection) */
import { $, $$ } from './utils.js';

export function initLightbox() {
  const lightbox = $('#lightbox');
  if (!lightbox) return;
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbSources = $$('[data-caption]');
  let lbIndex = 0;

  function openLightbox(i) {
    lbIndex = (i + lbSources.length) % lbSources.length;
    const src = lbSources[lbIndex];
    const img = $('img', src);
    lbImage.src = img.currentSrc || img.src;
    lbImage.alt = img.alt;
    lbCaption.textContent = src.dataset.caption || img.alt;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    setTimeout(() => { lightbox.hidden = true; }, 300);
    document.body.style.overflow = '';
  }
  lbSources.forEach((src, i) => src.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const root = src.closest('[data-carousel]');
    if (root && root._suppressClickUntil > Date.now()) return;
    openLightbox(i);
  }));
  $('#lbClose')?.addEventListener('click', closeLightbox);
  $('#lbPrev')?.addEventListener('click', () => openLightbox(lbIndex - 1));
  $('#lbNext')?.addEventListener('click', () => openLightbox(lbIndex + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(lbIndex + 1);
    if (e.key === 'ArrowRight') openLightbox(lbIndex - 1);
  });
}
