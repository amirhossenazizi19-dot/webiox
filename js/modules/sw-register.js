/* PWA service worker registration (offline support — see /sw.js) */
export function initServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!location.protocol.startsWith('http')) return; // file:// etc.
  const register = () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* SW is an enhancement; ignore registration failures */
    });
  };
  /* modules may finish loading after the window load event (dynamic import),
     so register immediately when the document is already complete */
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
