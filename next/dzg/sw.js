// Keeps the last DZG on the phone, so it opens without network and does not wait for a weak one. It only touches this folder.
// The network goes first; if it does not answer in time, the kept copy is shown and the new one is stored for the next time.
const KEEP = 'dzg-4', PATIENCE = 900, mine = u => u.href.startsWith(self.registration.scope) || /\/fonts\/onest\.woff2$|\/(nav|pull)\.js$|\/dzg\/icons\/[\w-]+\.jpg$/.test(u.pathname) && u.origin === location.origin;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => Promise.all(['./', 'store.css', 'store.js', 'icon.svg', '../nav.js', '../pull.js', '../fonts/onest.woff2'].map(x => c.add(x).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dzg-') && x !== KEEP).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !mine(u)) return; const name = u.href.split(/[?#]/)[0].replace(/index\.html$/, '');
  const net = fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(KEEP).then(k => k.put(name, c))); } return r; }); e.waitUntil(net.catch(() => {}));
  if (e.request.cache === 'reload') return e.respondWith(net);   // pulled to refresh: only the real answer counts
  const late = new Promise((_, no) => setTimeout(no, PATIENCE));
  e.respondWith(Promise.race([net, late]).then(r => r.status < 500 ? r : Promise.reject(r)).catch(async () => await caches.match(name, { ignoreVary: true }) || net));
});
