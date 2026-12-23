/* update.js — finds a newer game on the website and loads it, but only on the first screen, so no pupil loses their work.
   VERSION is the number in sw.js (build.mjs puts it in). A new sw.js saves every new file first, so loading again is safe. */
/* global VERSION */
export const version = VERSION;
export function keepFresh(onTitle) {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return () => {};
  const sw = navigator.serviceWorker; let reg = null, asked = 0, found = 0;
  const go = () => {
    if (!found || !onTitle()) return;
    try { if (+sessionStorage.getItem('jentik-tried') >= found) return; sessionStorage.setItem('jentik-tried', found); } catch (e) { return; } /* once for each version, so it can never go round and round */
    location.reload();
  };
  const check = () => caches.keys().then(keys => { const n = Math.max(0, ...keys.map(k => +(/^jentik-v(\d+)$/.exec(k) || [])[1] || 0)); if (n > VERSION) { found = n; go(); } }).catch(() => {});
  const look = () => { go(); if (reg && !document.hidden && Date.now() - asked > 10000) { asked = Date.now(); reg.update().catch(() => {}); } }; /* no internet: nothing happens */
  sw.addEventListener('controllerchange', check);
  document.addEventListener('visibilitychange', look); addEventListener('pageshow', look);
  sw.register('sw.js').then(r => { reg = r; if (r.active && !r.installing && !r.waiting) check(); }).catch(() => {});
  return look; /* the first screen calls this each time it opens */
}
