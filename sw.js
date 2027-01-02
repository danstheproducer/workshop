// Keeps the last Workshop and DZG on the phone, so they open without network and do not wait for a weak one.
// The network goes first: a new version wins whenever it answers in time. If it does not, the kept copy is shown at once and the new one is stored for the next time.
// It only touches those two pages and what they are made of. The apps are left alone.
const KEEP = 'workshop-1', PATIENCE = 800, SHELL = ['./', 'dzg/', 'workshop.css', 'home.js', 'nav.js', 'pull.js', 'fonts/onest.woff2', 'apple-touch-icon.png', 'dzg/icon-180.png', 'dzg/apps.json', 'dzg/icons/dzg-s.jpg'];
const ours = u => { const b = new URL(self.registration.scope), p = u.origin === b.origin && u.pathname.startsWith(b.pathname) ? u.pathname.slice(b.pathname.length) : null; return p !== null && (/^(index\.html)?$|^dzg\/(index\.html)?$|^(workshop\.css|home\.js|nav\.js|pull\.js|apple-touch-icon\.png|fonts\/onest\.woff2|dzg\/icon-180\.png|dzg\/apps\.json)$|^dzg\/icons\/[\w-]+\.jpg$/.test(p)); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(async c => {
  const html = await fetch('./').then(r => r.text()).catch(() => ''), icons = new Set(html.match(/dzg\/icons\/[\w-]+\.jpg/g));   // and every icon the home shows
  await Promise.all([...new Set([...SHELL, ...icons])].map(x => c.add(x).catch(() => {})));
})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('workshop-') && x !== KEEP).map(x => caches.delete(x)))).then(() => self.clients.claim())));
let weak = 0;   // when the network last failed to answer in time: for a few seconds after that nothing waits for it, so a page and its files come from the same moment
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !ours(u)) return;
  const name = u.href.split(/[?#]/)[0].replace(/index\.html$/, ''), kept = () => caches.match(name, { ignoreVary: true });
  const net = fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(KEEP).then(k => k.put(name, c))); } return r; });
  const late = new Promise(z => setTimeout(z, Date.now() - weak < 8000 ? 0 : PATIENCE)).then(() => { throw 0; });
  e.waitUntil(net.catch(() => {}));
  if (e.request.cache === 'reload') { late.catch(() => {}); return e.respondWith(net); }   // he pulled to refresh: only the real answer counts
  e.respondWith(Promise.race([net, late]).then(r => r.status < 500 ? r : Promise.reject(r)).catch(async () => { const k = await kept(); if (!k) return net; weak = Date.now(); return k; }));
});
