/* Frames collection filter + FAQ accordion */
import { $$ } from './utils.js';

export function initFilters() {
  const filterChips = $$('.filter-chip');
  const frameCards = $$('#framesGrid .frame-card');
  if (!filterChips.length || !frameCards.length) return;

  filterChips.forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('is-active')));
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', String(c === chip));
      });
      chip.classList.add('is-active');
      const f = chip.dataset.filter;
      frameCards.forEach((card) => {
        const cats = card.dataset.cat.split(' ');
        const show = f === 'all' || cats.includes(f);
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.style.animation = 'none';
          void card.offsetWidth;
          card.style.animation = 'fadeInUp .45s var(--ease)';
        }
      });
    });
  });
}

export function initFaq() {
  const faqItems = $$('.faq__item');
  faqItems.forEach((item) => {
    const q = item.querySelector('.faq__q');
    if (!q) return;
    q.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((it) => {
        it.classList.remove('is-open');
        it.querySelector('.faq__q')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
