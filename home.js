// The home of the Workshop. index.html already carries the list, so it paints at once and without network;
// this file rereads dzg/apps.json and redraws only if something changed.
// After changing apps.json, `node home.js` writes the list into index.html again.
(() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), ICONS = 'dzg/icons/';
  const DOWN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5l6 6 6-6"></path></svg>';
  const group = a => a.group || (a.stage === 'bench' ? 'corner' : a.kind === 'Game' ? 'games' : 'create');
  const img = (src, small) => `<img src="${esc(src)}" alt=""${small ? ` data-s="${esc(small)}"` : ''}>`;
  const item = (a, c, pic) => { const to = a.private ? 'dzg/#' + a.id : a.page;   // what not everybody can open goes through its page in DZG, which says so
    return `<a class="${c}" href="${esc(to)}"${/^https:/.test(to) ? ' target="_blank" rel="noopener"' : ''}><span class="pic">${pic || img(ICONS + a.id + '-s.jpg')}</span><b>${esc(!c.includes('lead') && a.short || a.name)}</b></a>`; };

  function draw(R) {
    const apps = R.apps.filter(a => a.stage !== 'building'), of = g => apps.filter(a => group(a) === g), games = of('games');
    const n = games.length % 3 || Math.min(3, games.length), big = a => img(ICONS + a.id + '-b.jpg', ICONS + a.id + '-s.jpg');
    const lead = games.slice(0, n), rest = games.slice(n), how = ['', 'wide', 'half', 'big'][n];
    const top = lead.map((a, i) => i && n === 3 ? item(a, 'i') : item(a, 'i lead', n === 1 && a.wide ? img(a.wide) : big(a))).join('');
    const corner = [...of('corner'), ...(R.more || []), ...(R.mac ? [{ ...R.mac, page: 'dzg/#' + R.mac.id }] : [])];
    const more = `<button class="m more" aria-expanded="false" aria-controls="rest"><span class="pic folder">${corner.slice(0, 4).map(a => img(ICONS + a.id + '-s.jpg')).join('')}${DOWN}</span><b>More</b></button>`;
    return `<section class="games"><h2>Games</h2><div class="row ${how}">${top}</div>${rest.length ? `<div class="row">${rest.map(a => item(a, 'i')).join('')}</div>` : ''}</section>`
      + `<section><h2>Create</h2><div class="row">${of('create').map(a => item(a, 'i')).join('')}</div></section>`
      + `<section><h2>Utilities</h2><div class="row">${of('utilities').map(a => item(a, 'i')).join('')}</div></section>`
      + (corner.length ? `<div class="corner">${more}<div class="rest" id="rest"><div>${corner.map(a => item(a, 'm')).join('')}</div></div></div>` : '');
  }

  if (typeof document === 'undefined') {
    const fs = require('node:fs'), f = __dirname + '/index.html', R = JSON.parse(fs.readFileSync(__dirname + '/dzg/apps.json', 'utf8'));
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(<main id="home">)[\s\S]*?(<\/main>)/, (_, a, b) => a + draw(R) + b)); return;
  }

  const home = document.getElementById('home'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let now = home.innerHTML;
  const mem = (s, k, v) => { try { if (v === undefined) return s().getItem(k); s().setItem(k, v); } catch { return null; } };

  function open(on, still) {
    const row = document.getElementById('rest'), b = home.querySelector('.more'); if (!row || !b) return;
    const minis = [...b.querySelectorAll('img')], from = minis.map(m => m.getBoundingClientRect());
    row.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); mem(() => sessionStorage, 'home-more', on ? '1' : '');
    if (still) { row.style.transition = 'none'; row.offsetHeight; row.style.transition = ''; }   // already open: the page has its full height at once
    if (!on || still || calm.matches || !row.animate) return;
    row.style.transition = 'none'; const pics = [...row.querySelectorAll('.pic')], end = pics.map(p => p.getBoundingClientRect()); row.style.transition = '';
    row.classList.add('fly');   // the little pictures leave the folder and land in their places
    pics.forEach((p, i) => { const f = from[Math.min(i, from.length - 1)], t = end[i], ease = { duration: 420, delay: i * 18, easing: 'cubic-bezier(.22,.9,.24,1)', fill: 'backwards' };
      p.animate([{ transform: `translate(${f.x - t.x}px,${f.y - t.y}px) scale(${f.width / t.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], ease); p.nextElementSibling.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], ease); });
    setTimeout(() => { row.classList.remove('fly'); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 500);
  }
  home.addEventListener('click', e => { const b = e.target.closest('.more'); if (b) open(b.getAttribute('aria-expanded') !== 'true'); });
  home.addEventListener('error', e => { const s = e.target.dataset && e.target.dataset.s; if (s) { delete e.target.dataset.s; e.target.src = s; } }, true);   // no big icon yet: the small one

  const show = R => { try { const h = draw(R); if (h === now) return; now = h; const on = !!home.querySelector('.rest.on'); home.innerHTML = h; if (on) open(true, true); } catch {} };
  const kept = mem(() => localStorage, 'dzg-apps'); if (kept) { try { show(JSON.parse(kept)); } catch {} }
  if (mem(() => sessionStorage, 'home-more')) open(true, true);
  const load = () => fetch('dzg/apps.json', { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject()).then(t => { const R = JSON.parse(t); mem(() => localStorage, 'dzg-apps', t); show(R); }).catch(() => {});
  let t = Date.now(); load(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - t > 6e4) { t = Date.now(); load(); } });
  if (navigator.serviceWorker) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
