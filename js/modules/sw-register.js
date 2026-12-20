/* PWA service worker registration (offline support — see /sw.js)
 *
 * Update handling: when a new service worker takes control (a deploy), the
 * page reloads once so the visitor immediately gets the new build instead of
 * running the cached one (which could be a broken form). The reload is
 * guarded by a session flag so it can happen only once per visit.
 */
export function initServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!location.protocol.startsWith('http')) return; // file:// etc.

  const RELOAD_FLAG = 'ebdam_sw_reloaded';

  const register = () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      /* a worker is already installed and waiting → activate it now */
      if (reg.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        return;
      }
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            sw.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
    }).catch(() => {
      /* SW is an enhancement; ignore registration failures */
    });

    /* the new worker took control → reload once with the fresh assets */
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return;
      reloaded = true;
      try {
        if (sessionStorage.getItem(RELOAD_FLAG)) return;
        sessionStorage.setItem(RELOAD_FLAG, '1');
      } catch (e) { /* ignore */ }
      location.reload();
    });
  };

  /* modules may finish loading after the window load event (dynamic import),
     so register immediately when the document is already complete */
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
