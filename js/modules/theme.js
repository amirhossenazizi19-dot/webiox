/* Day / night theme (init script in <head> sets data-theme) */
import { $$ } from './utils.js';

export function initTheme() {
  const themeBtns = $$('[data-theme-toggle]');

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ebdam-theme', t); } catch (e) { /* private mode */ }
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

  // Current theme is tracked synchronously: the View Transitions API
  // applies DOM changes asynchronously, so reading data-theme at click
  // time could miss a toggle when clicks arrive in quick succession.
  let current = storedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  let revealBusy = false;

  themeBtns.forEach((b) => b.addEventListener('click', () => {
    const de = document.documentElement;
    const next = current === 'dark' ? 'light' : 'dark';
    current = next;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Preferred: circular reveal expanding from the clicked toggle
    // (View Transitions API — Chromium 111+). The clip-path keyframes
    // run on ::view-transition-new(root); see css/2026-polish.css.
    // While a reveal is still running, the next click switches instantly.
    if (document.startViewTransition && !reduce && !revealBusy) {
      revealBusy = true;
      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.then(() => {
        const r = b.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        de.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 480, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => { /* transition skipped — theme still applied */ });
      vt.finished.finally(() => { revealBusy = false; });
      return;
    }

    // Fallback: brief crossfade of colours (css/styles.css .theme-anim)
    if (!reduce) {
      de.classList.add('theme-anim');
      setTimeout(() => de.classList.remove('theme-anim'), 420);
    }
    applyTheme(next);
  }));
}
