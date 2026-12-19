/* Day / night theme (init script in <head> sets data-theme) */
import { $$ } from './utils.js';

export function initTheme() {
  const themeBtns = $$('[data-theme-toggle]');

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ebdam-theme', t); } catch (e) { /* private mode */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0C1117' : '#F9FBFF');
    themeBtns.forEach((b) => {
      const label = t === 'dark' ? 'حالت روز' : 'حالت شب';
      b.setAttribute('aria-label', label);
      b.title = label;
    });
  }

  const storedTheme = (() => {
    try { return localStorage.getItem('ebdam-theme'); } catch (e) { return null; }
  })();
  applyTheme(storedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  themeBtns.forEach((b) => b.addEventListener('click', () => {
    const de = document.documentElement;
    const next = de.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      de.classList.add('theme-anim');
      setTimeout(() => de.classList.remove('theme-anim'), 420);
    }
    applyTheme(next);
  }));
}
