// An app's page: open it, test this build, send the results, its bugs, the way to the store, the automatic tests, what changed.
// home.js calls Page(app, world) and puts what it returns on top of the home. The list is dzg/apps.json; the robot's results live on the branch apps-data.
(() => {
  'use strict';
  const DATA = 'https://raw.githubusercontent.com/danstheproducer/workshop/apps-data/', T = window.Things;
  const h = (t, a, ...k) => { const e = document.createElement(t); for (const n in a || {}) { const v = a[n]; if (v == null || v === false) continue; if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v); } k.flat(9).forEach(c => c != null && c !== false && c !== '' && e.append(c)); return e; };
  const G = { down: '<path d="M6 9.5l6 6 6-6"/>', ok: '<path d="M5.5 12.5l4.3 4.3L18.5 8"/>', no: '<path d="M7 7l10 10"/><path d="M17 7L7 17"/>', y: '<path d="M4 12.5l5 5L20 6.5"/>', h: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>', n: '<circle cx="12" cy="12" r="8.5"/>', f: '<path d="M6 6l12 12M18 6L6 18"/>', send: '<path d="M12 15V3.8M7.6 8 12 3.6 16.4 8M5.5 12.5v6a1.8 1.8 0 0 0 1.8 1.8h9.4a1.8 1.8 0 0 0 1.8-1.8v-6"/>' };
  const html = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild; }, svg = (k, z = 20) => html(`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[k]}</svg>`);
  // the same notes as always: what he marked in DZG is still marked here
  const isMap = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const mem = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('dzac-' + k)); localStorage.setItem('dzac-' + k, JSON.stringify(v)); } catch { return null; } };
  const noon = i => /^\d{4}-\d\d-\d\d$/.test(i) ? i + 'T12:00:00' : i, days = i => (Date.now() - Date.parse(noon(i))) / 864e5;
  const ago = i => { const d = days(i); return d < 1 / 24 ? 'just now' : d < 1 ? Math.round(d * 24) + 'h ago' : d < 14 ? Math.round(d) + (Math.round(d) === 1 ? ' day ago' : ' days ago') : new Date(noon(i)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const out = { target: '_blank', rel: 'noopener' }, phone = /iPhone|iPad|Android|Mobile/.test(navigator.userAgent);
  const device = () => { const u = navigator.userAgent, m = /iPhone|iPad|Android [\d.]+|Macintosh|Windows/.exec(u) || [''], v = /OS (\d+[_\d]*) like/.exec(u) || /Version\/([\d.]+)/.exec(u); return m[0] + (v ? ' ' + v[1].replace(/_/g, '.') : '') + ', ' + screen.width + '×' + screen.height; };
  const row = x => h('div', { class: 'r ' + x.s }, svg(x.s), h('div', null, x.t, x.why ? h('span', { class: 'quiet' }, x.why) : null));

  // world = { R, L, missed, icon(id), href(app), link(address in apps.json) }
  const live = (a, L) => L.apps && L.apps[a.id] || {}, key = (a, L) => live(a, L).hash || a.updated || '0';
  // ready for the store: what people sign off and what the robot tested. The same scale for all, also for an app the robot cannot test
  function ready(a, { R, L }) {
    if (!a.store) return null; const robots = Math.max(0, ...Object.values(L.apps || {}).map(d => (d.checks || []).length));
    const own = Object.entries(R.checks).map(([k, t]) => { const [v, why] = a.store[k] || ['no', '']; return { t, s: v === 'done' ? 'y' : v === 'wip' ? 'h' : 'n', why }; }), robot = (live(a, L).checks || []).map(c => ({ s: c.ok ? 'y' : 'f' }));
    return { own, n: [...own, ...robot].filter(x => x.s === 'y').length, of: own.length + Math.max(robot.length, robots) };
  }
  // what counts as a change of this app: not the quiet ones, and not one commit that touched many apps
  const news = L => { const many = {}; Object.values(L.apps || {}).forEach(x => (x.log || []).forEach(l => { many[l[2]] = (many[l[2]] || 0) + 1; })); return l => !/^auto: /.test(l[1]) && !(l[2] && many[l[2]] > 2); };
  const rule = r => h('span', { class: 'rule', role: 'img', 'aria-label': r.n + ' of ' + r.of + ' steps to the store' }, Array.from({ length: r.of }, (_, i) => h('i', i < r.n ? { class: 'y' } : null)));

  function Page(a, world, was) {
    const { R, L, missed } = world, mac = R.mac && a.id === R.mac.id, d = live(a, L), on = new Set(was || []), ver = [a.version, d.build && 'build ' + d.build].filter(Boolean).join(', ');
    const parts = h('div', { class: 'parts' }), say = h('p', { class: 'quiet say', role: 'status' });
    const part = (id, name, val, body, bar) => { const v = h('i', null, val), b = h('button', { 'aria-expanded': String(on.has(id)), onclick: () => b.setAttribute('aria-expanded', String(p.classList.toggle('on'))) }, name, h('span', null, v, svg('down', 16))), p = h('section', { class: 'part' + (on.has(id) ? ' on' : ''), id }, b, bar, h('div', { class: 'fold' }, h('div', null, body))); parts.append(p); return v; };
    const pic = live => { const s = live && T.svg(a.id); return h('span', { class: 'pic' }, h('img', { src: world.icon(a.id), alt: '' }), s ? html(s) : null); };
    let head, go, herop = h('span', { class: 'herop' }); const hear = () => { const s = T.svg(a.id); herop.replaceChildren(pic(true), a.id === 'motif' && s ? h('button', { class: 'hear', 'aria-label': 'Play your melody', onclick: e => world.hear(herop, e.currentTarget) }) : ''); }; hear();
    if (mac) {   // DZ Central's download: always the newest version, read from its own release list
      const send = async () => { try { if (navigator.share) await navigator.share({ title: a.name, url: a.url }); else { await navigator.clipboard.writeText(a.url); say.textContent = 'Link copied. Open it on your Mac.'; } } catch {} };
      head = [phone ? h('button', { class: 'go', onclick: send }, 'Send to my Mac') : h('a', { class: 'go', href: a.url }, 'Download for Mac'), phone ? h('a', { class: 'link', href: a.url }, 'Download it here') : null, say, h('p', { class: 'next' }, a.what), h('p', { class: 'next' }, h('span', null, a.first))];
    } else {
      const r = ready(a, world), K = 'test-' + a.id, kept = mem(K), N = isMap(kept) ? kept : {}; if (!isMap(N.a)) N.a = {}; if (N.k !== key(a, L)) { N.k = key(a, L); N.a = {}; N.n = ''; } mem('seen-' + a.id, key(a, L));
      const lend = a.public && !a.private && h('button', { class: 'send', 'aria-label': 'Send ' + a.name + ' to a friend', onclick: async () => {   // the address is always the public one, also from the preview
        const url = new URL(a.page, new URL(location.pathname.replace(/next\/(index\.html)?$/, ''), location.href)).href; try { if (navigator.share) await navigator.share({ title: a.name, url }); else { await navigator.clipboard.writeText(url); lent.textContent = 'Link copied'; } } catch {}
      } }, svg('send', 23)), lent = h('p', { class: 'quiet say', role: 'status' });
      go = a.stage === 'building' ? null : h('a', { class: 'go open', href: world.href(a), ...(a.private ? out : {}) }, T.made(a.id) ? T.again(a.id) : 'Open');
      head = [lend && go ? h('div', { class: 'do' }, go, lend) : go, lend ? lent : null, a.private ? h('p', { class: 'quiet' }, a.private) : null, (a.links || []).map(([n, u]) => h('a', { class: 'link', href: world.link(u) }, n)), a.next ? h('p', { class: 'next' }, h('span', null, 'Next: '), a.next) : null];
      // one note, written in either place: while testing, or straight under Bugs and ideas
      const notes = [], note = () => { const e = h('textarea', { placeholder: 'What happened, or what you’d change', 'aria-label': 'Notes', oninput: () => { N.n = e.value; mem(K, N); notes.forEach(x => { if (x !== e) x.value = e.value; }); } }); e.value = typeof N.n === 'string' ? N.n : ''; notes.push(e); return e; };
      const report = async (bug, field, tell) => {
        const some = (a.test || []).some((_, i) => i in N.a); if (!some && !(N.n || '').trim()) { tell.textContent = bug ? 'Write it first.' : 'Nothing marked yet.'; if (bug) field.focus(); return; }   // an unanswered question goes only with answered ones
        const txt = ['DZG test: ' + a.name + ' ' + ver + (d.hash ? ' (' + d.hash + ')' : ''), device(), ...(a.test || []).map((s, i) => N.a[i] === true ? '✓ ' + s : N.a[i] === false ? '✗ ' + s : some && !bug ? '– ' + s : ''), N.n ? 'Notes: ' + N.n : ''].filter(Boolean).join('\n');
        try { if (navigator.share && phone) { await navigator.share({ text: txt }); tell.textContent = 'Sent. Claude turns it into bugs here.'; } else { await navigator.clipboard.writeText(txt); tell.textContent = 'Copied. Paste it in any Claude chat.'; } }
        catch (e) { if (e.name === 'AbortError') return; field.value = txt; field.select(); tell.textContent = 'Copy the text above and paste it in a Claude chat.'; }
      };
      if ((a.test || []).length && a.stage !== 'building') {
        const tally = () => { const v = Object.values(N.a), bad = v.filter(x => !x).length; count.textContent = v.length + ' of ' + a.test.length + (bad ? ', ' + bad + ' bad' : ''); };
        const t = (s, i) => { const p = h('button', { class: 'g', 'aria-label': 'Good: ' + s }, svg('ok', 22)), q = h('button', { class: 'q', 'aria-label': 'Bad: ' + s }, svg('no', 22)), paint = () => { p.setAttribute('aria-pressed', String(N.a[i] === true)); q.setAttribute('aria-pressed', String(N.a[i] === false)); }, set = v => { if (N.a[i] === v) delete N.a[i]; else N.a[i] = v; mem(K, N); paint(); tally(); }; p.onclick = () => set(true); q.onclick = () => set(false); paint(); return h('div', { class: 't' }, h('span', null, s), p, q); };
        const field = note(), count = part('test', 'Test this build', '', [a.test.map(t), field, h('button', { class: 'go', onclick: () => report(false, field, say) }, 'Send results to Claude'), say]); tally();
      }
      const bugs = (Array.isArray(d.bugs) ? [...d.bugs] : []).sort((x, y) => y.open - x.open || y.n - x.n), n = bugs.filter(b => b.open).length;
      if (a.stage !== 'building') { const idea = note(), told = h('p', { class: 'quiet say', role: 'status' }); part('bugs', 'Bugs and ideas', n ? n + ' open' : 'none', [idea, h('button', { class: 'go', onclick: () => report(true, idea, told) }, 'Send to Claude'), told, bugs.length ? h('div', { class: 'list' }, bugs.slice(0, 20).map(b => { const k = b.open ? (b.idea ? 'n' : 'f') : 'y'; return h('a', { class: 'r ' + k, href: /^https:/.test(b.url) ? b.url : '#', ...out }, svg(k), h('div', null, b.t, h('span', { class: 'quiet' }, b.open ? (b.idea ? 'Idea, ' : 'Open, ') + ago(b.at) : 'Fixed ' + ago(b.done)))); })) : null]); }
      if (r) part('store', 'Ready for the store', r.n + ' of ' + r.of, [r.own.map(row), r.of > r.own.length ? h('p', { class: 'p quiet' }, 'The other ' + (r.of - r.own.length) + ' steps are the automatic tests' + ((d.checks || []).length ? '.' : ', and nothing runs them on this app yet.')) : null, R.blocker ? h('p', { class: 'p quiet' }, R.blocker.title + '. ' + R.blocker.text) : null], rule(r));
      const late = L.updated && (missed || days(L.updated) > 8) ? (missed ? ' No connection now.' : '') + ' Last check ' + ago(L.updated) + '.' : '';   // it checks at every change and once a week: silence means all is well
      if ((d.checks || []).length) part('auto', 'Automatic tests', d.checks.filter(c => c.ok).length + ' of ' + d.checks.length, [d.checks.map(c => row({ t: c.t, s: c.ok ? 'y' : 'f', why: c.why })), d.tested ? h('p', { class: 'p quiet' }, 'They ran ' + ago(d.tested) + '.' + late) : null, h('img', { class: 'shot', src: DATA + 'shots/' + a.id + '.jpg?' + (d.hash || ''), alt: a.name + ' on an iPhone, build ' + d.build, loading: 'lazy', onerror: e => { e.target.hidden = true; } })]);
      const log = [].concat(d.log || a.log || []).filter(x => Array.isArray(x) && !/^auto: /.test(x[1]));   // all of them, also what changed many apps at once; the dot on the home is stricter
      if (log.length) part('log', 'What changed', ago(log[0][0]), log.slice(0, 10).map(([w, s]) => h('div', { class: 'l' }, s, h('span', { class: 'quiet' }, ago(w)))));
      part('about', 'About', [a.kind, a.price === 'Free' ? 'will be free' : ''].filter(Boolean).join(', '), h('p', { class: 'p' }, a.what));
      if (T.can(a.id)) {   // what the home shows in the place of its icon
        const box = h('div'), word = part('home-pic', 'On your home', '', box), flight = a.id === 'mexico', paint = () => {
          const m = T.made(a.id), hid = T.hidden(a.id), is = T.is(a.id); word.textContent = m && !hid ? flight ? T.year() : is : 'its icon'; if (go) { go.textContent = m ? T.again(a.id) : 'Open'; go.setAttribute('href', world.href(a)); }
          box.replaceChildren(h('div', { class: 'keep' }, pic(true), h('div', null, h('p', null, m ? hid ? 'The home shows its icon.' : 'The home shows ' + is + '.' : T.none(a.id) + ' and it takes the place of the icon.'), h('p', { class: 'quiet' }, 'Kept on this phone only.'))), m ? h('button', { class: 'go alt', onclick: () => { T.hide(a.id, !hid); hear(); paint(); } }, hid ? 'Show ' + is : 'Show the icon instead') : '');
        }; paint();
      }
    }
    const sub = mac ? 'Mac app ' + a.version + ', ' + (a.size / 1e6).toFixed(0) + ' MB, ' + ago(a.date).replace(/ /g, ' ') : [R.stages[a.stage], ver].filter(Boolean).join(', ').replace(/^(\w+), (\d+\.)/, '$1 $2');
    return [h('div', { class: 'haze' }), h('div', { class: 'scroll' }, h('div', { class: 'hero' }, herop, h('div', null, h('h1', { tabindex: '-1', id: 'one-name' }, a.name), h('p', { class: 'quiet' }, sub))), head.flat().filter(Boolean), mac ? null : parts)];
  }
  window.Page = Object.assign(Page, { news, ready, live, key, mem, days, ago, DATA });
})();
