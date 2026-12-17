/* PWA service worker registration (offline support — see /sw.js) */
export function initServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!location.protocol.startsWith('http')) return; // file:// etc.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* SW is an enhancement; ignore registration failures */
    });
  });
}
