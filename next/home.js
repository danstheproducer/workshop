// The home of the Workshop, and the movement from it to each app's page (page.js) and back. The pages are #id: index.html#lyric.
// index.html already carries the list, so it paints at once and without network; this file rereads dzg/apps.json and redraws only if something changed.
// After changing apps.json, or adding a page or a picture to this folder, `node home.js` writes the list into index.html again, and DZG's into its own.
(() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), NODE = typeof document === 'undefined';
  const svg = (d, z) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  /* each app's own color, chosen by hand from its picture: the color of its button, and what is written on it. One that is not here gets plain ink */
  const INK = { mexico: ['#C93D14', '#fff'], tripalabra: ['#FFCE32', '#1d1600'], timbiriche: ['#2346D6', '#fff'], hondo: ['#0E8F80', '#fff'], motif: ['#5548E0', '#fff'], lyric: ['#AD35BF', '#fff'], marea: ['#F4B41A', '#241700'], promo: ['#0C7F5C', '#fff'], qr: ['#F98A16', '#2a1300'], dzcentral: ['#F2E400', '#2a0d00'] };
  const group = a => a.group || (a.stage === 'bench' ? 'corner' : a.kind === 'Game' ? 'games' : 'create');
  // W = where things are. While this lives in next/, what is not here yet is used from the folder above
  const TABLE = ['tripalabra', 'timbiriche'];
  const drawer = W => {
    const at = p => W.here.has(p) ? p : W.up + p, icon = (id, z = 's') => at('dzg/icons/' + id + '-' + z + '.jpg');
    const href = a => /^https:/.test(a.page) ? a.page : at(a.page);
    const art = `<span class="win"><span class="art"><img src="pics/mexico-2076.webp" alt="" class="now"><img class="old" src="pics/mexico-1976.webp" alt=""><u></u></span></span>`;
    const road = a => { const u = href(a); return TABLE.includes(a.id) && W.here.has(a.page) && !NODE ? u + (window.Things.made(a.id) ? '#continue' : '#new') : u; };   // a game for several opens in the game you left, or with its code already on screen
    const img = (src, small) => `<img src="${esc(src)}" alt=""${small ? ` data-s="${esc(small)}"` : ''}>`;
    const item = (a, c, R, pic) => { const mac = a === R.mac, page = R.apps.includes(a) || mac, soon = a.stage === 'building', word = mac ? 'Mac' : soon ? 'building' : a.word, to = a.private || mac || soon ? '#' + a.id : href(a);   // what not everybody can open goes through its page, which says so
      return `<a class="${c}${soon ? ' soon' : ''}" href="${esc(to)}" data-id="${esc(a.id)}"${page ? ' data-page' : ''}><span class="pic">${pic || img(icon(a.id))}</span><b>${esc(!c.includes('lead') && a.short || a.name)}${word ? `<i class="kind">${esc(word)}</i>` : ''}</b></a>`; };
    const draw = R => {
      const apps = R.apps.filter(a => a.stage !== 'building'), of = g => apps.filter(a => group(a) === g), games = of('games');
      const tall = games.length > 3 && games.length % 3 === 1 && games.slice(1).find(a => a.tall), set = tall ? [games[0], ...games.slice(1).filter(a => a !== tall).slice(0, 2), tall] : [];   // one over: the first is wide, two go under it and the tall one runs down beside them
      const n = tall ? 4 : games.length % 3 || Math.min(3, games.length), lead = tall ? set : games.slice(0, n), rest = games.filter(a => !lead.includes(a)), how = ['', 'wide', 'half', 'big', 'four'][n];
      const big = a => a.id === 'mexico' ? art : n === 1 && a.wide ? img(at(a.wide)) : img(icon(a.id, 'b'), icon(a.id));
      const top = lead.map((a, i) => i && n > 2 ? item(a, a === tall ? 'i tall' : 'i', R, a === tall ? img(a.tall, icon(a.id)) : '') : item(a, 'i lead', R, big(a))).join(''), one = a => a.id === 'motif' ? `<div class="cell">${item(a, 'i', R)}<button class="hear" aria-label="Play your melody" hidden></button></div>` : item(a, 'i', R);
      const corner = [...of('corner'), ...(R.more || []), ...(R.mac ? [R.mac] : []), { id: 'dzg', name: 'DZG', page: 'dzg/', word: 'to share' }], soon = R.apps.filter(a => a.stage === 'building');   // what is not usable yet shows only while testing, at the end
      return `<section class="games"><h2>Games</h2><div class="row ${how}">${top}</div>${rest.length ? `<div class="row">${rest.map(a => item(a, 'i', R)).join('')}</div>` : ''}</section>`
        + [['create', 'Create'], ['utilities', 'Utilities']].map(([g, t]) => of(g).length ? `<section><h2>${t}</h2><div class="row">${of(g).map(one).join('')}</div></section>` : '').join('')
        + `<div class="corner"><button class="m more" aria-expanded="false" aria-controls="rest"><span class="pic folder">${corner.slice(0, 4).map(a => img(icon(a.id))).join('')}${svg('<path d="M6 9.5l6 6 6-6"></path>', 18)}</span><b>More</b></button><div class="rest" id="rest"><div>${[...corner, ...soon].map(a => item(a, 'm', R)).join('')}</div></div></div>`;
    };
    return { at, icon, road, draw };
  };

  if (NODE) {
    const fs = require('node:fs'), path = require('node:path'), is = p => fs.existsSync(path.join(__dirname, p)), f = __dirname + '/index.html', up = is('../dzg/icons') ? '../' : '', list = is('dzg/apps.json') ? 'dzg/apps.json' : up + 'dzg/apps.json', R = JSON.parse(fs.readFileSync(path.join(__dirname, list), 'utf8'));
    const all = [...R.apps, ...(R.more || [])], want = [...all.map(a => a.page), 'dzg/', ...[...all.map(a => a.id), R.mac && R.mac.id, 'dzg'].flatMap(id => [`dzg/icons/${id}-s.jpg`, `dzg/icons/${id}-b.jpg`]), ...all.map(a => a.wide), 'icon.svg', 'apple-touch-icon.png', 'fonts/onest.woff2'].filter(p => p && !/^https:/.test(p));
    const here = want.filter(p => is(p.endsWith('/') ? p + 'index.html' : p)), D = drawer({ up, here: new Set(here) });
    let t = fs.readFileSync(f, 'utf8').replace(/<main [^>]*id="home"[^>]*>[\s\S]*?<\/main>/, () => `<main class="home" id="home" data-up="${up}" data-list="${list}" data-here="${here.join(' ')}">${D.draw(R)}</main>`);
    for (const p of ['icon.svg', 'apple-touch-icon.png', 'fonts/onest.woff2']) t = t.replace(new RegExp('href="(?:\\.\\./)?' + p.replace(/\./g, '\\.') + '"', 'g'), `href="${D.at(p)}"`);
    fs.writeFileSync(f, t); if (is('dzg/store.js')) require('./dzg/store.js'); return;
  }

  /* ------------------------------------------------------------ in the page */
  const $ = (s, r = document) => r.querySelector(s), home = $('#home'), front = $('#front'), one = $('#one'), dim = $('#dim'), side = $('.side'), body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)'), Things = window.Things, { mem, days, key, live, ready } = Page;
  const W = drawer({ up: home.dataset.up || '', here: new Set((home.dataset.here || '').split(' ')) }), LIST = home.dataset.list || 'dzg/apps.json', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, x) => a + (b - a) * x;
  const keep = (k, v, s = 'localStorage') => { try { if (v === undefined) return window[s].getItem(k); window[s].setItem(k, v); } catch { return null; } };
  let R = null, L = { apps: {} }, missed = false, now = home.innerHTML, cur = null, sign = '';
  const app = id => R && (R.apps.find(a => a.id === id) || (R.mac && R.mac.id === id ? R.mac : null));

  /* ---- what is true right now, over the list that was already painted */
  // only true news: a change in this app since you last opened it, or an app that arrived. One commit that touched many apps is news of none
  function fresh(a) {
    const d = live(a, L), log = d.log || a.log || [], real = Page.news(L), seen = mem('seen-' + a.id);
    if (seen) { if (seen === key(a, L)) return false; const i = log.findIndex(l => l[2] === seen); return !log.length || log.slice(0, i < 0 ? log.length : i).some(l => real(l) && days(l[0]) < 30); }
    return !Things.made(a.id) && log.length > 0 && !(d.build > log.length) && days(log[log.length - 1][0]) < 4;
  }
  function refresh() {
    if (!R) return;
    for (const l of home.querySelectorAll('[data-id]')) {
      const a = app(l.dataset.id), p = $('.pic', l), b = $('b', l); if (!a) continue;
      if (!l.classList.contains('m')) {
        const s = Things.svg(a.id, l.classList.contains('tall')); if ((p.was || '') !== s) { p.was = s; const o = $('.liv', p); o && o.remove(); s && p.insertAdjacentHTML('beforeend', s); }
        const has = s || a.id === 'mexico' && Things.year(); has ? l.setAttribute('aria-label', a.name + ', ' + (s ? Things.is(a.id) : Things.year())) : l.removeAttribute('aria-label');
      }
      if (TABLE.includes(a.id)) l.setAttribute('href', W.road(a));
      const dot = $('.new', b), f = !a.private || mem('seen-' + a.id) ? fresh(a) : false; if (f && !dot) b.insertAdjacentHTML('afterbegin', '<i class="new" role="img" aria-label="New"></i>'); else if (!f && dot) dot.remove();
      const r = a.stage !== 'live' && R.apps.includes(a) && ready(a, { R, L }), bugs = (live(a, L).bugs || []).filter(x => x.open && !x.idea).length, t = bugs ? bugs + (bugs > 1 ? ' bugs' : ' bug') : r ? r.n + '/' + r.of : ''; let n = $('.steps', b);
      if (t) { if (!n) { n = document.createElement('span'); b.append(n); } n.className = 'steps' + (bugs ? ' hot' : ''); n.textContent = t; n.setAttribute('aria-hidden', String(!body.classList.contains('test'))); } else if (n) n.remove();
    }
    const play = $('.cell .hear', home); if (play) play.hidden = !Things.svg('motif');
    const y = Things.year(), im = $('.art .now', home); if (im) { const s = 'pics/mexico-' + (y || 2076) + '.webp'; if (im.getAttribute('src') !== s) im.src = s; const b = $('[data-id=mexico] b', home); let e = $('.yr', b); if (y && !e) { e = document.createElement('span'); e.className = 'yr'; b.insertBefore(e, $('.steps', b)); } if (e) y ? e.textContent = y : e.remove(); }
  }
  function show() {
    const h = W.draw(R); if (h !== now && !moving) { now = h; const on = F && F.on; home.innerHTML = h; F = folder(); if (on) F.turn(true); } refresh(); if (cur) { const t = tile(cur); t && t.classList.add('away'); }
    if (!cur || moving) return; const s = JSON.stringify([app(cur), L.apps[cur], missed]); if (s === sign || one.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return; const c = $('.scroll', one), y = c.scrollTop; fill(); $('.scroll', one).scrollTop = y;
  }
  home.addEventListener('error', e => { const s = e.target.dataset && e.target.dataset.s; if (s) { delete e.target.dataset.s; e.target.src = s; } }, true);   // no big icon yet: the small one

  /* ---- a page on top. It comes out of its picture and goes back into it */
  const SEE = e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', tile = id => { const p = $(`[data-id="${CSS.escape(id)}"] .pic`, home); return SEE(p) ? p : $('.more .pic', home); };
  const FULL = { s: 1, x: 0, y: 0, t: 0, r: 0, b: 0, l: 0, q: 0, f: 1 }, arrive = () => ({ ...FULL, q: innerWidth < 600 ? 44 : 0 });   // arriving, its corners are the screen's own
  let moving = null, at = FULL, going = false, soft = false;   // soft = it goes into a tall picture
  function small(t) {   // the pose in which the page IS the picture
    soft = !!t.closest('.tall'); const V = innerWidth, H = innerHeight, kt = front.style.transform, ot = one.style.transform; front.style.transform = ''; one.style.transform = 'none'; const o = t.getBoundingClientRect(), h = $('.hero .pic', one).getBoundingClientRect(), q = parseFloat(getComputedStyle(t).borderTopLeftRadius) / o.width; front.style.transform = kt; one.style.transform = ot;
    const away = o.bottom < 0 || o.top > H, s = o.width / h.width; if (away) return { s: .5, x: V * .25, y: H + 20, t: 0, r: 0, b: 0, l: 0, q: 44, f: 0 };
    return { s, x: o.x - h.x * s, y: o.y + (o.height - o.width) / 2 - h.y * s, t: h.y, l: h.x, r: V - h.right, b: H - h.bottom, q: q * h.width, f: 0 };
  }
  function pose(p) {
    at = p; const f = clamp(p.f), m = Math.max, full = p === FULL, k = 1 - .045 * f, cy = scrollY + innerHeight / 2, cx = front.offsetWidth / 2, n = $('#nav-back');
    one.style.transform = full ? '' : `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; one.style.clipPath = full ? '' : `inset(${m(0, p.t)}px ${m(0, p.r)}px ${m(0, p.b)}px ${m(0, p.l)}px round ${m(0, p.q)}px)`; one.classList.toggle('move', !full); one.style.opacity = soft && !full ? clamp(f * 6) : '';
    one.style.setProperty('--in', clamp((f - .2) * 4)); if (body.classList.contains('test')) one.style.setProperty('--liv', clamp((f - .3) * 3)); else one.style.removeProperty('--liv');
    front.style.transform = full || f === 0 ? '' : `translate(${cx * (1 - k)}px,${cy * (1 - k)}px) scale(${k})`; dim.style.opacity = f * .34; body.classList.toggle('still', full);
    if (n) { const x = n.offsetLeft, y = n.offsetTop; n.style.transform = full ? '' : `translate(${p.x + x * (p.s - 1)}px,${p.y + y * (p.s - 1)}px) scale(${p.s})`; n.style.opacity = full ? '' : clamp((f - .35) * 4); navFold(clamp((f - .45) * 1.9)); }
  }
  const blend = (a, b, x) => { const o = {}; for (const k in FULL) o[k] = mix(a[k], b[k], x); return o; };
  function settle(to, v, done) { moving && moving.stop(); const from = at; moving = { stop() {} }; const m = navSpring(x => pose(x === 1 ? to : blend(from, to === FULL ? arrive() : to, x)), () => { moving = null; done && done(); }, v); if (moving) moving = m; }
  function fill() { const a = app(cur), was = [...one.querySelectorAll('.part.on')].map(x => x.id); hush(); one.replaceChildren(...Page(a, { R, L, missed, icon: W.icon, href: W.road, link: u => W.at(u.replace(/^(\.\.\/)+/, '')), hear }, was)); sign = JSON.stringify([a, L.apps[cur], missed]); const c = $('.scroll', one), z = $('.haze', one); c.addEventListener('scroll', () => { z.style.opacity = c.scrollTop > 6 ? 1 : 0; }, { passive: true }); }
  function open(id, still) {
    if (cur || !app(id)) return; const a = app(id); cur = id; hush(); const c = INK[id] || ['var(--ink)', 'var(--bg)']; one.style.setProperty('--c', c[0]); one.style.setProperty('--on', c[1]);
    one.hidden = false; one.classList.remove('on'); one.style.pointerEvents = ''; fill(); one.setAttribute('aria-labelledby', 'one-name'); body.classList.add('in'); front.inert = true; document.title = a.name + ' · Workshop'; navPaint(); const t = tile(id);
    if (still) { pose(FULL); t.classList.add('away'); return; }
    at = small(t); t.classList.add('away'); pose(at); settle(FULL, 0); $('h1', one).focus({ preventScroll: true });
  }
  function shut(v = 0, still) {   // leaves the address alone
    if (!cur) return; hush(); body.classList.remove('still'); const id = cur, t = tile(id); front.inert = false; one.style.pointerEvents = 'none'; refresh();
    const end = () => { cur = null; one.hidden = true; one.replaceChildren(); home.querySelectorAll('.away').forEach(x => x.classList.remove('away')); body.classList.remove('in'); pose({ ...FULL, f: 0 }); body.classList.remove('still'); document.title = 'Workshop'; navPaint(); const l = t.closest('a,button'); l && l.focus({ preventScroll: true, focusVisible: false }); if (R) show(); };
    if (still) { moving && moving.stop(); moving = null; end(); } else { cur = id; settle(small(t), v, end); }
  }
  const where = () => location.pathname + location.search;
  function go(id) { if (cur || going) return; history.pushState({ home: 1 }, '', '#' + id); open(id); }
  function back(v) { const ours = history.state && history.state.home; shut(v); if (ours) { going = true; history.back(); setTimeout(() => { going = false; }, 500); } else history.replaceState(null, '', where()); }
  addEventListener('popstate', e => { if (going) { going = false; return; } const id = location.hash.slice(1); if (app(id)) { if (id !== cur) { cur && shut(0, true); open(id, true); } } else if (cur) shut(0, e.hasUAVisualTransition); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur && !moving) back(); });

  /* ---- what nav.js asks */
  window.navSheet = () => cur && !(one.style.pointerEvents === 'none') ? { el: one, slide: true, begin() { moving && moving.stop(); moving = null; body.classList.remove('still'); refresh(); },
    drag(dx, dy, y) { const p = navLift(dx, dy, y); pose({ ...FULL, s: p.s, x: p.x, y: p.y, q: p.q, f: 1 - .55 * p.k }); },
    close: v => back(clamp((v || 0) * 2.2, 0, 7)), cancel: () => settle(FULL, 0) } : null;
  window.navTile = () => { refresh(); return cur ? $('.hero .pic', one) : tile(keep('ws3-gone', undefined, 'sessionStorage') || ''); };
  const leave = (l, a) => { keep('ws3-gone', l ? l.dataset.id : a.id, 'sessionStorage'); if (a && R.apps.includes(a)) mem('seen-' + a.id, key(a, L)); hush(); if (l) { l.classList.add('slow'); setTimeout(() => l.classList.remove('slow'), 8000); } };   // still here after that: there is no network

  window.pullPage = () => moving ? null : cur ? $('.scroll', one) : front;   // what pull.js moves

  /* ---- taps */
  const lead = e => e.target.closest('.lead'), lean = (e, w) => { const r = w.getBoundingClientRect(); w.style.setProperty('--cut', 40 + clamp((e.clientX - r.x) / r.width * 100 - 40, -11, 11) + '%'); };   // the cut leans to the finger
  let press = 0, held = false, px = 0, py = 0; const let_ = () => { clearTimeout(press); const w = $('.win', home); w && w.style.removeProperty('--cut'); };
  home.addEventListener('pointerdown', e => { const l = e.target.closest('[data-id]'), w = l && $('.win', l); held = false; px = e.clientX; py = e.clientY; if (w) lean(e, w); if (l && e.pointerType !== 'mouse') { clearTimeout(press); if ('page' in l.dataset) press = setTimeout(() => { held = true; go(l.dataset.id); }, 480); }
    if (l && !l.warm && !l.target && !/^#/.test(l.getAttribute('href'))) { l.warm = 1; fetch(l.href).catch(() => {}); } });   // it starts to load while the finger is still down. Holding opens its page
  for (const t of ['pointerup', 'pointercancel', 'pointermove']) home.addEventListener(t, e => { if (t !== 'pointermove' || Math.hypot(e.clientX - px, e.clientY - py) > 8) let_(); }); home.addEventListener('pointerleave', let_);
  home.addEventListener('contextmenu', e => { if (e.pointerType === 'touch' || held) e.preventDefault(); });
  home.addEventListener('click', e => {
    if (held) { held = false; e.preventDefault(); return; } const h = e.target.closest('.hear'), l = e.target.closest('a'); if (h) return hear($('.cell', home), h); if (e.target.closest('.more')) return F.turn(); if (!l || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = app(l.dataset.id), test = body.classList.contains('test'); if (a && (test || /^#/.test(l.getAttribute('href')))) { e.preventDefault(); return go(a.id); } leave(l, a);
  });
  one.addEventListener('click', e => { const l = e.target.closest('.open'); if (!l || e.metaKey || e.ctrlKey || e.shiftKey) return; leave(null, app(cur)); if (!l.target) navGrow($('.hero .pic', one), l.getAttribute('href')); });
  const turn = on => { body.classList.toggle('test', on); side.setAttribute('aria-pressed', String(on)); $('b', side).textContent = on ? 'Done' : 'Test'; $('h1 span', front).setAttribute('aria-hidden', String(on)); $('h1 i', front).setAttribute('aria-hidden', String(!on)); keep('ws3-test', on ? '1' : '', 'sessionStorage'); hush(); refresh(); };
  side.addEventListener('click', () => turn(!body.classList.contains('test')));

  /* ---- hearing your melody where it is. Motif's own voices; only when you ask, once through, and silence when anything opens */
  let ear = null, playing = null;
  function hush() { if (!playing) return; const p = playing; playing = null; cancelAnimationFrame(p.raf); p.out.gain.cancelScheduledValues(0); p.out.gain.setTargetAtTime(0, ear.currentTime, .03); setTimeout(() => p.out.disconnect(), 300); p.el.classList.remove('on'); p.el.querySelectorAll('.lit').forEach(x => x.classList.remove('lit')); const r = $('.ring', p.el); r && r.setAttribute('stroke-dasharray', '0 100'); p.b.setAttribute('aria-label', 'Play your melody'); }
  function hear(el, b) {
    if (playing) return hush(); const m = Things.made('motif'); if (!m) return; try { ear = ear || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } ear.resume();
    const out = ear.createGain(), echo = ear.createDelay(), fb = ear.createGain(), wet = ear.createGain(); out.gain.value = .85; echo.delayTime.value = .28; fb.gain.value = wet.gain.value = .22; echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out); out.connect(ear.destination);
    const d = 30 / m.bpm, t0 = ear.currentTime + .08, all = m.steps * d, nts = [...el.querySelectorAll('.nt')], ring = $('.ring', el);
    for (const n of m.notes) { const f = 440 * 2 ** ((n[2] - 69) / 12), t = t0 + n[0] * d, len = n[1] * d * .92, g = ear.createGain(), lp = ear.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(7000, f * 6); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(n[4] ? .16 : .2, t + .008); g.gain.exponentialRampToValueAtTime(1e-4, t + len); lp.connect(g); g.connect(out); g.connect(echo); for (const [k, y] of [[1, n[4] ? 'sine' : 'triangle'], [1.004, 'sine']]) { const o = ear.createOscillator(); o.type = y; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(t + len + .05); } }
    el.classList.add('on'); b.setAttribute('aria-label', 'Stop'); const p = playing = { out, el, b, raf: 0 };
    const tick = () => { if (playing !== p) return; const t = ear.currentTime - t0; if (t > all + .15) return hush(); m.notes.forEach((n, i) => nts[i] && nts[i].classList.toggle('lit', t >= n[0] * d && t < (n[0] + n[1]) * d)); ring && ring.setAttribute('stroke-dasharray', clamp(t / all) * 100 + ' 100'); p.raf = requestAnimationFrame(tick); }; tick();
  }

  /* ---- More, in its place. It can be turned round halfway */
  const MINI = [[6, 6], [17, 6], [6, 17], [17, 17]];   // in the closed folder, 32 px
  function folder() {
    const b = $('.more', home), box = $('.folder', home), rest = $('.rest', home), minis = box.querySelectorAll('img'), down = $('svg', box), sc = document.scrollingElement, F = { x: 0, on: false }; let anim, h, tall, pics = [], ends;
    const measure = () => { const k = rest.style.height; pics = [...rest.querySelectorAll('.pic')].filter(p => p.offsetWidth); pics.forEach(p => { p.style.transform = ''; }); rest.style.height = 'auto'; h = rest.offsetHeight; const o = box.getBoundingClientRect(); ends = pics.map(p => { const r = p.getBoundingClientRect(); return { x: o.x - r.x, y: o.y - r.y, w: r.width }; }); tall = Math.max(0, sc.scrollHeight - sc.clientHeight); rest.style.height = k; };
    const put = x => { F.x = x; const f = clamp(x), still = x === 0 || x === 1; rest.style.visibility = x === 0 ? 'hidden' : 'visible'; rest.classList.toggle('fly', !still); rest.style.height = x === 1 ? 'auto' : f * h + 'px'; minis.forEach(m => { m.style.opacity = f > 0 ? 0 : 1; }); down.style.opacity = clamp(f * 3 - 1.2); down.style.transform = `rotate(${180 * f}deg)`;
      pics.forEach((p, i) => { const t = ends[i], m = MINI[Math.min(i, 3)]; p.style.transition = 'none'; p.style.transformOrigin = '0 0'; p.style.transform = x === 1 ? '' : `translate(${(t.x + m[0]) * (1 - x)}px,${(t.y + m[1]) * (1 - x)}px) scale(${mix(9 / t.w, 1, x)})`; if (x === 1) p.style.transition = p.style.transformOrigin = ''; p.nextElementSibling.style.opacity = clamp(f * 2.4 - 1.4); }); };
    F.turn = still => { measure(); F.on = !F.on; b.setAttribute('aria-expanded', String(F.on)); keep('home-more', F.on ? '1' : '', 'sessionStorage'); anim && anim.stop(); const a = F.x, z = +F.on, s0 = sc.scrollTop, s1 = F.on ? Math.max(s0, tall) : Math.min(s0, Math.max(0, tall - h)), step = x => { put(x === 1 ? z : mix(a, z, x)); if (!still) sc.scrollTop = mix(s0, s1, clamp(x)); }; if (still) step(1); else anim = navSpring(step); };
    return F;
  }
  let F = folder();

  /* ---- start: what the phone kept, then the network */
  const good = j => { const d = JSON.parse(j), m = o => !!o && typeof o === 'object' && !Array.isArray(o); if (!m(d)) throw 0; const apps = {}; for (const k in m(d.apps) ? d.apps : {}) { const x = d.apps[k]; if (!m(x)) continue; apps[k] = { ...x }; for (const n of ['log', 'checks', 'bugs']) if (!Array.isArray(x[n])) delete apps[k][n]; } return { ...d, apps }; };   // what has another shape is left out, never trusted
  try { const j = keep('dzg-data'); if (j) L = good(j); } catch {} try { const t = keep('ws3-apps'); if (t) R = JSON.parse(t); } catch {}
  if (keep('home-more', undefined, 'sessionStorage')) F.turn(true); if (keep('ws3-test', undefined, 'sessionStorage')) turn(true);
  const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject(r.status));
  async function newest() { const m = R.mac; if (!m || !m.list) return; try { const x = JSON.parse(await get(m.list)).items.find(i => i.name === m.name); if (x && /^https:\/\/github\.com\/danstheproducer\/dzs-releases\//.test(x.url)) Object.assign(m, { version: x.version, url: x.url, size: x.size, date: x.date }); } catch {} }
  let first = true; const begin = () => { show(); if (!first) return; first = false; const id = location.hash.slice(1); if (app(id)) open(id, true); document.documentElement.classList.remove('deep'); };
  async function load() {
    try { const t = await get(LIST), N = JSON.parse(t); if (R && R.mac && N.mac && R.mac.date > N.mac.date) Object.assign(N.mac, { version: R.mac.version, url: R.mac.url, size: R.mac.size, date: R.mac.date }); R = N; keep('ws3-apps', t); } catch { if (!R) return; }
    try { begin(); } catch { L = { apps: {} }; first = true; begin(); } await Promise.all([get(Page.DATA + 'data.json').then(j => { L = good(j); missed = false; keep('dzg-data', j); }, () => { missed = true; }), newest()]).catch(() => {}); show();
  }
  if (R) try { begin(); } catch { R = null; first = true; } load(); let t = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.hidden) return hush(); refresh(); if (Date.now() - t > 6e4) { t = Date.now(); load(); } });
  addEventListener('storage', e => { if (/^ws3:/.test(e.key || '') && !moving) { refresh(); } });   // the app that was just left may write its last thing now
  addEventListener('pageshow', e => { home.querySelectorAll('.slow').forEach(x => x.classList.remove('slow')); if (e.persisted) { refresh(); if (cur && !moving) { sign = ''; show(); } } });
  if (document.fonts) document.fonts.load('600 15px Onest').then(() => { home.querySelectorAll('.pic').forEach(p => { if (p.was) p.was = null; }); refresh(); }, () => {});   // the words are measured with their own letters
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) home.insertAdjacentHTML('afterend', '<p class="quiet tip">To keep it on your phone: Share, then Add to Home Screen.</p>');
  const win = $('.win', home); if (win && !calm.matches && !cur && !keep('ws3-in', undefined, 'sessionStorage')) { keep('ws3-in', '1', 'sessionStorage'); win.classList.add('start'); Promise.all([...win.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => setTimeout(() => { win.style.transition = '--cut 1100ms var(--out)'; win.classList.remove('start'); setTimeout(() => { win.style.transition = ''; }, 1150); }, 250)); }   // once: 1976 opens onto your year and stays still
  if (navigator.serviceWorker) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
