/* Header state, mobile drawer, active nav link */
import { $, $$ } from './utils.js';

export function initNav() {
  /* scrolled header */
  const header = $('#siteHeader');
  if (header) {
    const onHeaderScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
    onHeaderScroll();
    window.addEventListener('scroll', onHeaderScroll, { passive: true });
  }

  /* mobile drawer */
  const drawer = $('#mobileDrawer');
  const backdrop = $('#drawerBackdrop');
  const burger = $('#navBurger');
  const closeBtn = $('#drawerClose');

  function setDrawer(open) {
    if (!drawer || !backdrop || !burger) return;
    drawer.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    requestAnimationFrame(() => backdrop.classList.toggle('is-open', open));
    drawer.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (drawer && backdrop && burger) {
    burger.addEventListener('click', () => setDrawer(true));
    closeBtn?.addEventListener('click', () => setDrawer(false));
    backdrop.addEventListener('click', () => setDrawer(false));
    $$('.drawer__links a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  /* mark current page in drawer */
  const drawerCurrent = $('#mobileDrawer .drawer__links a[href$="' + (location.pathname.split('/').pop() || 'index.html') + '"]');
  if (drawerCurrent) drawerCurrent.setAttribute('aria-current', 'page');

  /* active nav link while scrolling (single-page anchors) */
  const navLinks = $$('.nav-link');
  const sectionForLink = new Map(
    navLinks.filter((a) => a.getAttribute('href').startsWith('#'))
            .map((a) => [a.getAttribute('href').slice(1), a])
  );
  if (sectionForLink.size) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const link = sectionForLink.get(entry.target.id);
          if (!link) return;
          navLinks.forEach((a) => a.classList.remove('is-active'));
          link.classList.add('is-active');
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    [...sectionForLink.keys()].forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) sectionObserver.observe(sec);
    });
  }
}
