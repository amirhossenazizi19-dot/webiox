/* Visual FX 2026 — 3D scenes, glare, tilt, parallax, greeting, footer year
   Upgraded for the redesign layer (css/redesign.css). */
import { $, $$, reduceMotion, finePointer, toFa } from './utils.js';

/* ---------- parallax orbs (lerp-smoothed mousemove) ---------- */
function initParallax() {
  if (reduceMotion || !finePointer) return;
  const pxEls = $$('[data-parallax]');
  if (!pxEls.length) return;
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  const loop = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    pxEls.forEach((el) => {
      const depth = +el.dataset.parallax || 0;
      el.style.translate = `${(cx * depth).toFixed(2)}px ${(cy * depth).toFixed(2)}px`;
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop);
    else raf = null;
  };
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX / window.innerWidth - 0.5;
    ty = e.clientY / window.innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
}

/* ---------- 3D hero / about scenes (mouse-tracked, spring-lerped) ----------
   The stage gets perspective (CSS); this only feeds --rx/--ry (or --arx/--ary),
   so the whole photo stack rotates in true 3D with per-layer translateZ. */
function initScene3D() {
  if (reduceMotion || !finePointer) return;
  if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('rotate: x 1deg')) return;

  const scenes = [
    { root: $('.hero'), stage: $('.hero__visual'), x: '--rx', y: '--ry', max: 7 },
    { root: $('.about'), stage: $('.about__visual'), x: '--arx', y: '--ary', max: 6 },
  ].filter((s) => s.root && s.stage);

  scenes.forEach(({ root, stage, x, y, max }) => {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      stage.style.setProperty(x, `${(-cy * max).toFixed(2)}deg`);
      stage.style.setProperty(y, `${(cx * max * 1.4).toFixed(2)}deg`);
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop);
      else raf = null;
    };
    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    root.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  });
}

/* ---------- glare highlights (span injected, position fed on hover) ---------- */
const GLARE_HOSTS = '.frame-card__media, .service-card, .quote-card, .workshop-item, .office-card';

function initGlare() {
  if (reduceMotion || !finePointer) return;
  const hosts = $$(GLARE_HOSTS);
  hosts.forEach((host) => {
    if (host.querySelector(':scope > .glare')) return;
    const glare = document.createElement('span');
    glare.className = 'glare';
    glare.setAttribute('aria-hidden', 'true');
    host.appendChild(glare);
  });
  document.addEventListener('pointermove', (e) => {
    const host = e.target.closest(GLARE_HOSTS);
    if (!host) return;
    const r = host.getBoundingClientRect();
    host.style.setProperty('--gx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
    host.style.setProperty('--gy', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
  }, { passive: true });
}

/* ---------- 3D tilt on cards (CSS does the spring; JS feeds vars) ---------- */
function initTilt() {
  if (reduceMotion || !finePointer) return;
  if (typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('rotate: x 1deg')) return;
  const els = $$('.frame-card, .workshop-item, .service-card, .quote-card, .cta-band__inner');
  els.forEach((el) => {
    let raf = null;
    el.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const amp = el.classList.contains('cta-band__inner') ? 2.2 : 9;
        el.style.setProperty('--tilt-x', `${(-py * amp).toFixed(2)}deg`);
        el.style.setProperty('--tilt-y', `${(px * amp).toFixed(2)}deg`);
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

/* ---------- time-aware hero greeting ---------- */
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

/* ---------- Popover API fallback for older browsers ---------- */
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
  initScene3D();
  initGlare();
  initTilt();
  initGreeting();
  initPopoverFallback();
  const yearEl = $('#copyYear');
  if (yearEl) yearEl.textContent = toFa(new Date().getFullYear());
}
