/* ============================================================
   EBDAM OPTIC — Service Worker (2026)
   - Precache shell + fonts
   - Pages:  network-first  → cache → /offline.html
   - Assets: stale-while-revalidate (css/js), cache-first (fonts/img)
   Paths are resolved from the SW scope, so it works on the
   custom domain (ebdam.ir) and on github.io subpaths alike.
   ============================================================ */
'use strict';

const VERSION = 'ebdam-2026.12.43'; // 2026-12-24: rounded liquid-glass header with clear gap below topbar
const SCOPE = new URL(self.registration.scope);
const url = (p) => new URL(p, SCOPE).href;

const PRECACHE = [
  'offline.html',
  'css/styles.min.css',
  'css/2026-updates.css',
  'css/redesign.css',
  'css/liquid-glass-header.css',
  'js/main.min.js',
  'js/config.js',
  'manifest.json',
  'assets/fonts/noto-sans-arabic-arabic-wght.woff2',
  'assets/fonts/noto-sans-arabic-latin-wght.woff2',
  'assets/img/logo.svg',
  'assets/img/favicon.svg',
];

/* ---------- install: precache (fail-soft — one broken asset must not break install) ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(PRECACHE.map(async (p) => {
      try { await cache.add(new Request(url(p), { cache: 'reload' })); }
      catch (e) { /* ignore individual failures */ }
    }));
    await self.skipWaiting();
  })());
});

/* ---------- activate: purge old caches ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* ---------- fetch strategies ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const reqUrl = new URL(req.url);
  if (reqUrl.origin !== location.origin) return; // external (enamad, etc.)

  /* pages: network-first with offline fallback */
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) { // never cache 404s/redirects as pages
          const cache = await caches.open(VERSION);
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (e) {
        const cached = await caches.match(req, { ignoreSearch: true });
        return cached || caches.match(url('offline.html'));
      }
    })());
    return;
  }

  const isFont = req.destination === 'font' || reqUrl.pathname.endsWith('.woff2');
  const isImage = req.destination === 'image' || /\.(webp|png|svg|jpg|jpeg)$/i.test(reqUrl.pathname);

  /* fonts & images: cache-first (immutable, versioned names) */
  if (isFont || isImage) {
    event.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh.ok) {
          const cache = await caches.open(VERSION);
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (e) {
        return Response.error();
      }
    })());
    return;
  }

  /* css/js: network-first, cache fallback.
     Was stale-while-revalidate: after a deploy the FIRST page load still ran
     the previous build (e.g. the old contact-form script), so visitors hit a
     broken form until they reloaded a second time. The files are small and
     the service worker keeps a warm cache for offline use, so network-first
     is the better trade here. */
  if (req.destination === 'style' || req.destination === 'script') {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const fresh = await fetch(req);
        if (fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      } catch (e) {
        const cached = await cache.match(req, { ignoreSearch: true });
        return cached || Response.error();
      }
    })());
  }
});
