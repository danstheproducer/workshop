// DZG, the shop window for people who do not know Dan. Who appears is decided by one field of apps.json: "public": true.
// index.html already carries the shop, so it paints at once; this file rereads apps.json and redraws only if who appears has changed.
// After changing apps.json, or the texts here, `node home.js` (or this file by itself) writes the shop into index.html again.
(() => {
  'use strict';
  const NODE = typeof document === 'undefined', esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  /* what each one says and its color: c = the screen, t = what is written on it, on = the word on its button (if not c).
     two = there is a picture in each language. full = its pictures fill the screen: [the name of the file, what its button says], one after another. An app that is not here gets its icon and the text of apps.json. Motif and Lyric are ready for the day they come in */
  const SAY = {
    mexico: { c: '#041622', t: '#ffffff', full: [2004, 2076, 1976, 1990].map(y => [y, y]), es: 'Un vuelo por doce años de México. Cada uno se ve y se juega como los juegos de su época.', en: 'A flight through twelve years of Mexico. Each one looks and plays like the games of its time.' },
    tripalabra: { c: '#ff5a92', t: '#1d0610', two: 1, es: 'Tres palabras cada quien y sale un crucigrama o una sopa de letras. También para jugar solo.', en: 'Three words each make a crossword or a word search. You can play alone too.' },
    timbiriche: { c: '#2346d9', t: '#ffffff', two: 1, es: 'Cierra un cuadro y es tuyo. De\u00a02\u00a0a\u00a06, cada quien en su teléfono, o tú contra la máquina.', en: 'Close a square and it’s yours. 2\u00a0to\u00a06\u00a0players, each on their own phone, or you against the machine.' },
    hondo: { c: '#1f0a14', t: '#ffffff', full: [['magma', '19,707 m'], ['centro', '6,533 km'], ['metro', '24 m'], ['cristal', '412 m']], es: 'Un tlacuache con la cola encendida cae hasta el centro de la Tierra, y sigue. Entre más rápido, más arde.', en: 'A possum with his tail on fire falls to the center of the Earth, and keeps going. The faster, the brighter.' },
    promo: { c: '#0a7553', t: '#ffffff', es: 'Pega el link de tu canción y sale una tarjeta para publicarla.', en: 'Paste the link to your song and get a card to post.' },
    qr: { c: '#f79f1f', t: '#1f1200', es: 'Un link o un texto, hecho código. Nunca caduca.', en: 'Any link or text, made into a code. It never expires.' },
    motif: { c: '#5548e0', t: '#ffffff', es: 'Escribe una melodía y otra que le contesta.', en: 'Writes a melody, and a second one that answers it.' },
    lyric: { c: '#a22fb3', t: '#ffffff', es: 'Una hoja para escribir canciones, con frases para empezar.', en: 'A sheet to write songs on, with phrases to get you started.' },
    dzcentral: { c: '#ffff00', t: '#16160a', es: 'Instala los plug-ins de Dead Zero en tu Mac y los mantiene al día.', en: 'Installs the Dead Zero plug-ins on your Mac and keeps them up to date.',
      first: 'La primera vez, si la Mac dice que no puede revisarla: Ajustes del Sistema, Privacidad y seguridad, Abrir de todos modos.' }
  };
  const ORDER = ['games', 'create', 'utilities'], FULL = id => SAY[id] && SAY[id].full, PHOTO = (id, n) => 'pictures/' + id + '-' + FULL(id)[n][0];
  const both = (es, en) => `<span lang="es">${esc(es)}</span><span lang="en">${esc(en)}</span>`;
  const SEND = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.800M7.600 8 12 3.600 16.400 8M5.500 12.500v6A1.800 1.800 0 0 0 7.300 20.300h9.400a1.800 1.800 0 0 0 1.800-1.800v-6"/></svg>';
  const who = R => [...R.apps.filter(a => a.public && !a.private && a.stage !== 'building').map((a, i) => [a, ORDER.indexOf(a.group) + 1 || 9, i]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map(x => x[0]), ...(R.mac && R.mac.public ? [R.mac] : [])];
  const sign = R => who(R).map(a => [a.id, a.name, a.page || ''].join('|')).join(' '), mb = m => (m.size / 1e6).toFixed(0) + ' MB';

  // W = where things are: while this lives in next/, what is not there yet is used from the folder above
  function draw(R, W) {
    const at = p => '../' + (W.here.has(p) ? '' : W.up) + p, L = who(R);
    const one = (a, i) => {
      const s = SAY[a.id] || { c: '#26262c', t: '#ffffff', es: a.what, en: a.what, icon: 1 }, mac = a === R.mac, full = !!s.full, lazy = i ? ' loading="lazy"' : ' fetchpriority="high"';
      const img = (src, l = '') => `<img src="${esc(src)}" alt=""${l}${lazy} decoding="async">`, photo = n => `<picture><source media="(orientation:landscape)" srcset="${PHOTO(a.id, n)}-wide.webp"><img src="${PHOTO(a.id, n)}.webp" alt=""${lazy}></picture>`;
      const pic = full ? photo(0) : `<div class="screen">${s.icon ? img(at(`dzg/icons/${a.id}.png`)) : s.two ? img(`pictures/${a.id}-es.webp`, ' lang="es"') + img(`pictures/${a.id}-en.webp`, ' lang="en"') : img(`pictures/${a.id}.webp`)}</div>`;
      const send = `<button class="send" data-id="${esc(a.id)}"><span hidden>${both('Mandar ' + a.name, 'Send ' + a.name)}</span>${SEND}</button>`;
      const act = mac ? `<a class="go mac get" href="${esc(a.url)}">${both('Descargar para Mac', 'Download for Mac')}</a><button class="go mob tomac">${both('Mandar a mi Mac', 'Send to my Mac')}</button>${send}`
        : `<a class="go" href="${esc(at(a.page))}">${a.kind === 'Game' ? both('Jugar', 'Play') : both('Abrir', 'Open')}</a>${send}`;
      const fine = mac ? `<p class="fine"><span class="ver">${esc(a.version)}, ${mb(a)}</span>. <span class="mac">${both(s.first, a.first)}</span><a class="mob get" href="${esc(a.url)}">${both('Descargarla aquí', 'Download it here')}</a></p>` : '';
      return `<section class="app${full ? ' full' : mac ? ' win' : s.icon ? ' icon' : ''}" data-id="${esc(a.id)}" style="--c:${s.c};--t:${s.t}" aria-labelledby="n-${esc(a.id)}">`
        + (i ? '' : `<header class="top"><img src="icon.svg" alt="">DZG<small>${both('juegos y apps', 'games and apps')}</small></header>`) + (full ? `<button class="year">${s.full[0][1]}</button>` : '')
        + `<div class="stage">${pic}</div><div class="words"><h2 id="n-${esc(a.id)}">${esc(a.name)}</h2><p>${both(s.es, s.en)}</p><div class="do">${act}</div>${fine}</div></section>`;
    };
    return { shop: L.map(one).join(''), dock: L.map((a, i) => `<button data-id="${esc(a.id)}" aria-label="${esc(a.name)}" title="${esc(a.name)}" aria-current="${!i}"><img src="${esc(at(`dzg/icons/${a.id}-s.jpg`))}" alt=""></button>`).join('') };
  }

  if (NODE) {
    const fs = require('node:fs'), path = require('node:path'), up = fs.existsSync(path.join(__dirname, 'apps.json')) ? '' : '../', R = JSON.parse(fs.readFileSync(path.join(__dirname, up ? '../../dzg/apps.json' : 'apps.json'), 'utf8'));
    const here = [...R.apps.map(a => a.page), ...[...R.apps, R.mac].flatMap(a => [`dzg/icons/${a.id}-s.jpg`, `dzg/icons/${a.id}.png`])].filter(p => p && fs.existsSync(path.join(__dirname, '..', p, p.endsWith('/') ? 'index.html' : ''))), H = draw(R, { up, here: new Set(here) });
    const f = path.join(__dirname, 'index.html'), t = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, t.replace(/<main id="shop"[\s\S]*?<\/main>/, () => `<main id="shop" data-up="${up}" data-here="${up ? here.join(' ') : '*'}" data-sign="${esc(sign(R))}">${H.shop}</main>`).replace(/<nav id="dock"[\s\S]*?<\/nav>/, () => `<nav id="dock" aria-label="Apps">${H.dock}</nav>`));
    return;
  }

  /* ------------------------------------------------------------ in the page */
  const $ = (s, r = document) => r.querySelector(s), shop = $('#shop'), dock = $('#dock'), say = $('#say'), es = document.documentElement.lang === 'es', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const near = (shop.dataset.here || '').split(' '), W = { up: shop.dataset.up || '', here: near[0] === '*' ? { has: () => true } : new Set(near) };
  const keep = v => { try { if (v === undefined) return sessionStorage.getItem('dzg-at'); sessionStorage.setItem('dzg-at', v); } catch { return null; } };
  const app = id => $(`.app[data-id="${CSS.escape(id)}"]`, shop), all = () => [...shop.children];
  let now = '', quiet = 0;

  /* ---- which one is on the screen */
  function set(id) {
    if (id === now) return; now = id; keep(id); for (const b of dock.children) b.setAttribute('aria-current', String(b.dataset.id === id));
    const c = app(id).style.getPropertyValue('--c'); $('meta[name=theme-color]').content = c; document.documentElement.style.background = document.body.style.background = c; const t = document.body.style.color = app(id).style.getPropertyValue('--t'), h = document.documentElement; h.style.setProperty('--c', c); h.style.setProperty('--t', t); h.classList.toggle('over', app(id).classList.contains('full')); flight();
  }
  const look = () => { const i = Math.round(shop.scrollTop / shop.clientHeight), a = all(); set(a[Math.max(0, Math.min(a.length - 1, i))].dataset.id); };
  const to = (id, still) => { const e = app(id); if (e) shop.scrollTo({ top: e.offsetTop, behavior: still || calm.matches ? 'instant' : 'smooth' }); }, step = n => { const a = all(), i = a.findIndex(e => e.dataset.id === now) + n; if (a[i]) to(a[i].dataset.id); };
  shop.addEventListener('scroll', look, { passive: true });
  addEventListener('resize', () => { const id = now; if (id) requestAnimationFrame(() => to(id, true)); });
  dock.addEventListener('click', e => { const b = e.target.closest('button'); if (b) to(b.dataset.id); });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest('a,button') ? (e.shiftKey ? -1 : 1) : 0); if (k) { e.preventDefault(); step(k); }
  });
  shop.addEventListener('focusin', e => { const a = e.target.closest('.app'); if (a && a.dataset.id !== now && e.target.matches(':focus-visible')) to(a.dataset.id, true); });

  window.pullPage = () => shop; window.pullWith = () => [dock];   // what pull.js moves

  /* ---- México goes once through its years and Hondo once to the center, and both end where they began. Touching the year, or the depth, shows the next one */
  const turn = {}, done = {}; let timer = 0, busy = false;
  async function year(id) {
    const L = FULL(id), e = app(id), s = L && e && $('.stage', e), b = s && $('.year', e); if (!s || busy) return; busy = true; const was = turn[id] || 0, y = turn[id] = (was + 1) % L.length, p = s.firstElementChild, n = p.cloneNode(true), i = $('img', n); i.removeAttribute('loading');
    $('source', n).srcset = PHOTO(id, y) + '-wide.webp'; i.src = PHOTO(id, y) + '.webp'; try { await i.decode(); } catch { turn[id] = was; busy = false; return; }   // no network: the year stays
    s.append(n); b.textContent = L[y][1]; const end = () => { p.remove(); busy = false; }; if (calm.matches || !n.animate) return end();
    n.style.cssText = 'position:absolute;inset:0;display:block'; n.animate([{ clipPath: 'polygon(118% 0,118% 0,118% 100%,100% 100%)' }, { clipPath: 'polygon(0 0,118% 0,118% 100%,-18% 100%)' }], { duration: 760, easing: 'cubic-bezier(.5,0,.15,1)' }).onfinish = () => { n.removeAttribute('style'); end(); };
  }
  function flight() {
    clearTimeout(timer); const id = now; if (!FULL(id) || done[id] || calm.matches || document.hidden) return;
    timer = setTimeout(async () => { await year(id); if (!turn[id]) done[id] = true; flight(); }, turn[id] ? 1900 : 2600);
  }
  document.addEventListener('visibilitychange', flight);

  /* ---- sending. The address is always the public one, also from the preview */
  const open = u => new URL(u, location.href).href.replace('/workshop/next/', '/workshop/');
  const tell = t => { say.textContent = t; say.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => say.classList.remove('on'), 2600); };
  async function send(data, copied) {
    try { if (navigator.share) return await navigator.share(data); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(data.url); tell(copied); } catch { tell(data.url); }
  }
  shop.addEventListener('click', e => {
    const s = e.target.closest('.send'), m = e.target.closest('.tomac'), g = e.target.closest('a.go:not(.get)');
    const y = e.target.closest('.year'); if (y) { const id = y.closest('.app').dataset.id; done[id] = true; clearTimeout(timer); return year(id); }
    if (m) return send({ title: 'DZ Central', url: $('.win .get', shop).href }, es ? 'Link copiado. Ábrelo en tu Mac.' : 'Link copied. Open it on your Mac.');
    if (s) { const a = app(s.dataset.id), go = $('a.go:not(.get)', a), t = $(`.words p [lang=${es ? 'es' : 'en'}]`, a).textContent; return send({ title: $('h2', a).textContent, text: t, url: go ? open(go.getAttribute('href')) : open('./#dzcentral') }, es ? 'Link copiado' : 'Link copied'); }
    if (g && window.navGrow && !e.metaKey && !e.ctrlKey && !e.shiftKey) navGrow(face(g.closest('.app')), g.getAttribute('href'));   // the picture grows into the app; the one that fills the screen melts into it
  });
  const face = a => $('.screen', a) || document.body; window.navTile = () => now && face(app(now));

  /* ---- start */
  const names = () => { for (const b of shop.querySelectorAll('.send')) b.setAttribute('aria-label', $(`[lang=${es ? 'es' : 'en'}]`, b).textContent); for (const y of shop.querySelectorAll('.year')) y.setAttribute('aria-label', y.closest('.app').dataset.id === 'mexico' ? es ? 'Ver otro año' : 'See another year' : es ? 'Ver otra profundidad' : 'See another depth'); };
  document.title = es ? 'DZG, juegos y apps' : 'DZG, games and apps'; names(); if (window.navFrom) { document.body.classList.remove('alone'); window.navPaint && navPaint(); }
  const nav = performance.getEntriesByType('navigation')[0], was = keep(); if (location.hash === '#dzcentral') to('dzcentral', true); else if (was && nav && nav.type !== 'navigate') to(was, true); look();
  const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status));
  // DZ Central: always the newest version, read from its own release list
  async function newest(m) {
    if (!m || !m.list) return; const x = (await get(m.list)).items.find(i => i.name === m.name); if (!x || !/^https:\/\/github\.com\/danstheproducer\/dzs-releases\//.test(x.url)) return;
    for (const a of shop.querySelectorAll('.get')) a.href = x.url; const v = $('.ver', shop); if (v) v.textContent = x.version + ', ' + mb(x);
  }
  (async () => {
    let R; try { R = await get(W.up ? '../../dzg/apps.json' : 'apps.json'); } catch { return; }
    if (sign(R) !== shop.dataset.sign) { const id = now, H = draw(R, W); shop.innerHTML = H.shop; dock.innerHTML = H.dock; shop.dataset.sign = sign(R); names(); now = ''; for (const k in turn) turn[k] = 0; to(app(id) ? id : shop.firstElementChild.dataset.id, true); look(); }
    newest(R.mac).catch(() => {});
  })();
  if (navigator.serviceWorker) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
