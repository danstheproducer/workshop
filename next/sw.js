// Keeps the last Workshop on the phone, so it opens without network and does not wait for a weak one.
// The network goes first: a new version wins whenever it answers in time. If it does not, the kept copy is shown at once and the new one is stored for the next time.
// The apps always wait for the network, so nobody uses an old one by surprise. Without network, the last copy of those that were opened; if there is none, a page that says so and has the way back.
const KEEP = 'ws3-3', PATIENCE = 800, S = new URL(self.registration.scope), PREVIEW = S.pathname.endsWith('/next/'), ROOT = PREVIEW ? new URL('..', S) : S;
const SHELL = ['./', 'home.css', 'home.js', 'page.js', 'things.js', 'nav.js', 'pull.js'];
const ES = /^es/i.test(self.navigator.language || '') ? 'es' : 'en', SHOP = ['dzg/', 'dzg/store.css', 'dzg/store.js', 'dzg/icon.svg', ...['mexico-2004', 'hondo-magma', 'tripalabra-' + ES, 'timbiriche-' + ES, 'promo', 'qr', 'dzcentral'].map(x => 'dzg/pictures/' + x + '.webp'), new URL('dzg/icons/mexico-s.jpg', ROOT).href];   // DZG opens without network too, and with it the old links to it, before it has been opened once
const PARTS = /^(home\.css|home\.js|page\.js|things\.js|nav\.js|pull\.js|apple-touch-icon\.png|fonts\/onest\.woff2|dzg\/apps\.json|dzg\/icons\/[\w-]+\.jpg|pics\/[\w-]+\.webp)$/, APPS = /^([\w-]+\.html|mexico\/(index\.html|js\/[\w-]+\.js|img\/[\w-]+\.jpg|[\w-]+\.(png|jpg))?|[\w-]+-(icon\.svg|apple-touch-icon\.png)|fonts\/[\w.-]+|dzg\/(index\.html|store\.(css|js)|icon\.svg|icon-180\.png|pictures\/[\w-]+\.webp)?)$/, LEFT = /^(pulse|node-mesh)\.html$/;
// 'home' = what the home is made of, 'app' = an app of ours, 'left' = not kept, but it says when there is no network, '' = none of our business. In the preview, what is not in next/ yet comes from the folder above
const kind = u => {
  if (u.origin !== S.origin) return ''; const at = b => u.pathname.startsWith(b.pathname) ? u.pathname.slice(b.pathname.length) : null, p = at(S), q = at(ROOT);
  if (p === '' || p === 'index.html') return 'home'; if (PARTS.test(p) || PREVIEW && PARTS.test(q)) return 'home'; return LEFT.test(p) ? 'left' : APPS.test(p) ? 'app' : '';
};
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(async c => {
  const html = await fetch('./').then(r => r.text()).catch(() => ''), parts = html.match(/(\.\.\/)?(dzg\/icons\/[\w-]+\.jpg|pics\/[\w-]+\.webp|dzg\/apps\.json|fonts\/onest\.woff2|apple-touch-icon\.png)/g) || [];   // and every picture the home shows
  await Promise.all([...new Set([...SHELL, ...SHOP, ...parts])].map(x => c.add(x).catch(() => {})));
})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KEEP && (x.startsWith('ws3-') || !PREVIEW && x.startsWith('workshop-'))).map(x => caches.delete(x)))).then(() => self.clients.claim())));   // the preview leaves the store of the live site alone
const ALONE = `<!DOCTYPE html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><title>No connection</title><style>@font-face{font-family:Onest;font-weight:400 800;src:url(${S.pathname}fonts/onest.woff2)}:root{color-scheme:light dark;--bg:#ffffff;--ink:#16161a}@media(prefers-color-scheme:dark){:root{--bg:#0e0e11;--ink:#f4f4f6}}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:500 17px/1.4 Onest,system-ui,sans-serif;text-align:center}</style><script src="${S.pathname}nav.js"></script><body><p>No connection.<br>Open it once with internet and it stays here.</p></body></html>`;
let weak = 0;   // when the network last failed to answer in time: for a few seconds after that nothing waits for it, so a page and its files come from the same moment
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return; const u = new URL(e.request.url), what = kind(u), alone = () => new Response(ALONE, { headers: { 'content-type': 'text/html; charset=utf-8' } }); if (!what) return;
  if (what === 'left') { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(alone)); return; }
  const name = u.href.split(/[?#]/)[0].replace(/index\.html$/, ''), kept = () => caches.match(name, { ignoreVary: true });
  const net = fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(KEEP).then(k => k.put(name, c)).catch(() => {})); } return r; });
  e.waitUntil(net.catch(() => {}));
  if (e.request.cache === 'reload') return e.respondWith(net);   // pulled to refresh: only the real answer counts
  if (what === 'app') return e.respondWith(net.catch(async () => await kept() || (e.request.mode === 'navigate' ? alone() : Response.error())));
  const late = new Promise(z => setTimeout(z, Date.now() - weak < 8000 ? 0 : PATIENCE)).then(() => { throw 0; });
  e.respondWith(Promise.race([net, late]).then(r => r.status < 500 ? r : Promise.reject(r)).catch(async () => { const k = await kept(); if (!k) return net; weak = Date.now(); return k; }));
});
