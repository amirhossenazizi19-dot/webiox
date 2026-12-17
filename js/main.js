/* ============================================================
   EBDAM OPTIC — main.js (2026 module build)
   Entry point: js/main.js imports js/modules/*.js
   Production bundle: js/main.min.js (esbuild, IIFE)
   ============================================================ */

import { initTheme } from './modules/theme.js';
import { initNav } from './modules/nav.js';
import { initReveal, initCounters } from './modules/reveal.js';
import { initCarousels } from './modules/carousel.js';
import { initLightbox } from './modules/lightbox.js';
import { initFilters, initFaq } from './modules/filters.js';
import { initForm } from './modules/form.js';
import { initFab, initToTop } from './modules/fab.js';
import { initFx } from './modules/fx.js';
import { initServiceWorker } from './modules/sw-register.js';

initTheme();
initNav();
initReveal();
initCounters();
initCarousels();
initLightbox();
initFilters();
initFaq();
initForm();
initFab();
initToTop();
initFx();
initServiceWorker();
