// What you made, in the place of the icon. Each app keeps its last thing on this phone and the home only reads it.
//
// THE AGREEMENT. An app writes one record and nobody else touches it:
//   localStorage["ws3:<app id>"] = JSON.stringify({ v: 1, at: Date.now(), kind, title, data })      20 KB at most
//   localStorage["ws3:hide"]     = ["lyric", …]      apps whose plain icon he wants on the home. Written by the Workshop only.
// kind and data, by app. What does not fit is ignored and the icon stays, so a mistake here never breaks the home:
//   motif       'melody'  { steps, bpm, notes: [[step, length, midi, velocity, 0 | 1]] }   1 = the melody that answers
//   lyric       'line'    the last line is the title, or data.line. Without a record, the home reads the lyric itself
//   promo       'card'    { card: 'data:image/jpeg;base64,…' }   a small copy, 300 px is enough
//   qr          'code'    { n, bits: '0110…' n×n of them, ink: '#16161a' }
//   timbiriche  'game'    { me, phase, board, players, solo }   as the game keeps them; solo = against the machine, and then it does not get old. Without a record, the home reads the game's own
//   tripalabra  'game'    { me, S }                       the same
//   hondo       'depth'   nothing to write: the home reads the game's own best depth
//   mexico      'flight'  { year }                        the same, from mxv.run
// Nothing in progress any more: remove the record, or write data: null. With both, the newest one counts.
(() => {
  'use strict';
  const raw = k => { try { return localStorage.getItem(k); } catch { return null; } }, get = k => { try { return JSON.parse(raw(k)); } catch { return null; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const record = id => { const t = raw('ws3:' + id); if (!t || t.length > 24000) return null; try { const r = JSON.parse(t); return r && r.v === 1 && r.at > 0 ? r : null; } catch { return null; } };
  const color = (c, or) => /^#[\da-f]{3,8}$/i.test(c) ? c : or, whole = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;

  const ground = (a, b, id) => `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="104" height="104" fill="url(#g-${id})"/>`;
  let pen = null; const wide = (t, size, w = 600) => { pen = pen || document.createElement('canvas').getContext('2d'); pen.font = `${w} ${size}px Onest,system-ui`; return pen.measureText(t).width; };
  const wrap = (t, size, w, most) => { const out = []; let l = ''; for (const x of t.split(/\s+/)) { const n = l ? l + ' ' + x : x; if (l && wide(n, size) > w) { out.push(l); l = x; } else l = n; } out.push(l); return out.length > most || out.some(x => wide(x, size) > w) ? null : out; };
  const cut = (t, size, w, bold = 700) => { if (wide(t, size, bold) <= w) return t; while (t.length > 1 && wide(t + '…', size, bold) > w) t = [...t].slice(0, -1).join(''); return t.trim() + '…'; };
  const band = (fill, ink, t) => `<rect y="75" width="104" height="29" fill="${fill}"/><text x="52" y="94.5" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}">${esc(cut(t, 14, 92))}</text>`;
  // a game keeps its table under its own name and this phone's id. Too old, or finished: there is nothing to go back to
  const own = prefix => { let best = null; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith(prefix)) continue; const o = get(k); if (o && o.at > 0 && (!best || o.at > best.at)) best = { at: o.at, o, me: k.slice(prefix.length) }; } } catch {} return best; };
  const table = (id, prefix, life, shape) => { const r = record(id), g = own(prefix), x = r && (!g || r.at >= g.at) ? { at: r.at, ...(r.data || {}) } : g && { at: g.at, me: g.me, ...shape(g.o) }; return x && (x.solo || Date.now() - x.at < life) ? x : null; };   // solo: against the machine, or alone. It waits on this phone as long as it takes

  const YEARS = [1976, 1983, 1990, 1997, 2004, 2006, 2014, 2018, 2024, 2026, 2076, 2126];
  // Hondo: how deep each layer starts, in meters. After the center there is a new world every 732 km, and five pictures take turns
  const DEEP = [['raices', 0], ['metro', 20], ['templo', 45], ['cenote', 90], ['huesos', 210], ['cristal', 290], ['petroleo', 900], ['roca', 4000], ['magma', 16000], ['manto', 35000], ['externo', 289e4], ['interno', 515e4], ['centro', 6371e3]];
  const THING = {
    motif: { is: 'your last melody', none: 'Make a melody', see() { const r = record('motif'), d = r && r.data; if (!d || !whole(d.steps, 1, 512) || !(d.bpm > 0) || !Array.isArray(d.notes)) return null; const notes = d.notes.filter(n => Array.isArray(n) && n.slice(0, 3).every(Number.isFinite)).slice(0, 400).map(n => [n[0], n[1], n[2], n[3], n[4] ? 1 : 0]); return notes.length ? { steps: d.steps, bpm: clamp(d.bpm, 20, 400), notes } : null; }, draw(m) {
      // two lanes, as in its icon: the melody above in white, the one that answers below in yellow
      const u = 86 / m.steps, two = m.notes.some(n => n[4]), lane = (k, top, tall, most) => { const p = m.notes.filter(n => n[4] === k).map(n => n[2]), hi = Math.max(...p), lo = Math.min(...p), h = Math.min(most, tall / Math.min(k ? 3.4 : 6, Math.max(2, hi - lo))); return n => [top + (hi === lo ? (tall - h) / 2 : (tall - h) * (hi - n[2]) / (hi - lo)), h]; }, tall = Math.min(7, Math.max(2.8, u * .9)), L = [lane(0, 13, two ? 34 : 50, tall), lane(1, 53, 13, tall * .9)];
      return ground('#7c3aed', '#22d3ee', 'mo') + m.notes.map((n, i) => `<rect class="nt" data-i="${i}" x="${(9 + n[0] * u + u * .07).toFixed(2)}" y="${L[n[4]](n)[0].toFixed(2)}" width="${Math.max(.6, n[1] * u - u * .14).toFixed(2)}" height="${L[n[4]](n)[1].toFixed(2)}" rx="${Math.min(2, u / 3).toFixed(2)}" fill="${n[4] ? '#fde047' : '#fff'}"/>`).join('') +
        '<g class="pl"><circle cx="81" cy="81" r="16.5" fill="#fff"/><path class="tri" d="M76.6 73.8v14.4l11.6-7.2z" fill="#5548E0" stroke="#5548E0" stroke-width="1.6" stroke-linejoin="round"/><path class="sq" d="M76 76h10v10h-10z" fill="#5548E0" stroke="#5548E0" stroke-width="1.6" stroke-linejoin="round"/><circle class="ring" cx="81" cy="81" r="14.4" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 81 81)"/></g>'; } },
    lyric: { is: 'your last line', none: 'Write a line', see() { const r = record('lyric'), t = String((raw('lyrics') != null ? raw('lyrics').split('\n').map(x => x.trim()).filter(Boolean).pop() : r && r.data !== null && (r.title || r.data && r.data.line)) || '').trim(); return t ? { t: t.slice(0, 300) } : null; }, draw({ t }) {
      let z, L; for (z of [15, 13.5, 12, 10.5]) if (L = wrap(t, z, 72, z > 14 ? 3 : 4)) break;
      if (!L) { L = []; for (const x of t.slice(0, 90).split(/\s+/)) { const n = L.length ? L[L.length - 1] + ' ' + x : x; if (L.length && wide(n, 10.5) <= 72) L[L.length - 1] = n; else L.push(x); } const more = L.length > 4 || t.length > 90; L = L.slice(0, 4).map(x => cut(x, 10.5, 72, 600)); const e = L.length - 1; if (more && !L[e].endsWith('…')) L[e] = cut(L[e] + '…', 10.5, 74, 600); }
      const lh = z * 1.22, top = 36 + (60 - lh * L.length) / 2 + z * .82;
      return ground('#a855f7', '#ec4899', 'ly') + '<rect x="9" y="33" width="86" height="80" rx="9" fill="#fdf6e3"/>' + L.map((l, i) => `<text x="17" y="${(top + i * lh).toFixed(1)}" font-size="${z}" font-weight="600" letter-spacing="-.01em" fill="#3b1d4a">${esc(l)}</text>`).join('') +
        '<g transform="translate(84 31) rotate(24) scale(.155)"><rect x="-17" y="-250" width="34" height="184" rx="17" fill="#14b8a6"/><rect x="-17" y="-168" width="34" height="16" fill="#fcd34d"/><path d="M-17-70h34l-6 28h-22z" fill="#1e293b"/><path d="M-13-44h26l-8 70q-5 10-10 0z" fill="#e2e8f0"/></g><circle cx="22" cy="21" r="2" fill="#fbcfe8"/><circle cx="34" cy="14" r="1.4" fill="#fef3c7"/>'; } },
    promo: { is: 'your last card', none: 'Make a card', see() { const r = record('promo'), c = r && r.data && r.data.card; return /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(c) ? { c } : null; }, draw: m => ground('#10b981', '#0f766e', 'pr') + `<defs><clipPath id="c-pr"><rect x="9" y="9" width="86" height="86" rx="10"/></clipPath></defs><image href="${m.c}" x="9" y="9" width="86" height="86" preserveAspectRatio="xMidYMid slice" clip-path="url(#c-pr)"/>` },
    qr: { is: 'your last code', none: 'Make a code', see() { const r = record('qr'), d = r && r.data; return d && whole(d.n, 21, 177) && typeof d.bits === 'string' && d.bits.length === d.n * d.n ? d : null; }, draw(m) { const u = 74 / m.n; let d = ''; for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.bits[r * m.n + c] === '1') { let w = 1; while (c + w < m.n && m.bits[r * m.n + c + w] === '1') w++; d += `M${c} ${r}h${w}v1h-${w}z`; c += w; }
      return ground('#fbbf24', '#ea580c', 'qr') + `<rect x="9" y="9" width="86" height="86" rx="10" fill="#fff"/><path transform="translate(15 15) scale(${u})" d="${d}" fill="${color(m.ink, '#16161a')}" shape-rendering="crispEdges"/>`; } },
    timbiriche: { is: 'your game', none: 'Start a game', see() { const t = table('timbiriche', 'timbiriche.game.', 6 * 36e5, o => ({ phase: o.phase, board: o.board, players: o.players })); return t && t.phase === 'play' && t.board && t.board.lines && Array.isArray(t.players) ? { b: t.board, p: t.players, me: t.me, solo: t.solo } : null; }, draw({ b, p, me, solo }) {
      const C = [['#2346D6', '#FFC4D8'], ['#FFC22E', '#7C1031'], ['#B91C3A', '#FFD9C4'], ['#8FD3F5', '#182F96'], ['#17A077', '#04211F'], ['#F277AE', '#4A0630']], u = 25, l = b.last || { x: b.w / 2, y: b.h / 2 };
      const at = (v, n, room) => { const all = n * u; return all + 12 < room ? (room - all) / 2 : clamp(room / 2 - (v + .5) * u, room - all - 7, 7); }, ox = at(l.x, b.w, 104), oy = -Math.round(clamp(l.y - 1, 0, b.h - 3)) * u, X = x => ox + x * u, Y = y => oy + y * u, col = c => C[p[+c].color];
      let s = '<rect width="104" height="104" style="fill:var(--paper)"/>'; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.cells[y * b.w + x]; if (c !== '.') s += `<rect x="${X(x)}" y="${Y(y)}" width="${u}" height="${u}" fill="${col(c)[0]}"/><text x="${X(x) + u / 2}" y="${Y(y) + u / 2 + 5.8}" text-anchor="middle" font-size="16" font-weight="700" fill="${col(c)[1]}">${esc(p[+c].letter)}</text>`; }
      let d = ''; b.lines.h.split('').forEach((c, i) => { if (c !== '.') d += `M${X(i % b.w)} ${Y(Math.floor(i / b.w))}h${u}`; }); b.lines.v.split('').forEach((c, i) => { if (c !== '.') d += `M${X(i % (b.w + 1))} ${Y(Math.floor(i / (b.w + 1)))}v${u}`; }); s += `<path d="${d}" fill="none" style="stroke:var(--line)" stroke-width="2"/>`;
      for (let y = 0; y <= b.h; y++) for (let x = 0; x <= b.w; x++) s += `<circle cx="${X(x)}" cy="${Y(y)}" r="2.6" style="fill:var(--line)"/>`;
      const t = p[b.turn]; return s + band(...C[t.color], t.id === me ? 'Your turn' : solo ? 'Your game' : t.name + '’s turn'); } },
    tripalabra: { is: 'your game', none: 'Start a game', see() { const t = table('tripalabra', 'tp.game.', 12 * 36e5, o => ({ S: o.S })), S = t && t.S; return S && Array.isArray(S.players) && (S.phase === 'play' && S.grid || /^(words|countdown)$/.test(S.phase)) ? { S, me: t.me } : null; }, draw({ S, me }) {
      if (S.phase !== 'play') throw 0;   // still writing the words: there is a game to go back to, and nothing to show yet
      const INKS = ['#fe4986', '#ffce32', '#3186e9', '#4cd676', '#fe7831', '#d4a4f2', '#5eeae5', '#9eacbe'], my = S.players.find(p => p.id === me) || {}, done = (S.mode === 'race' ? my.done : S.done) || {}, E = S.grid.entries, u = 18.75, soup = S.game === 'soup', DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], way = e => soup ? [DX[e.dir], DY[e.dir]] : e.dir === 'd' ? [0, 1] : [1, 0], cells = e => [...e.text].map((c, i) => [e.x + way(e)[0] * i, e.y + way(e)[1] * i, c]), ink = e => INKS[e.color >= 0 ? e.color : (S.players.find(p => p.id === e.author) || { color: 7 }).color];   // the words of a word search go in eight directions, and only the found ones are in the record
      const last = E.filter(e => done[e.id]).sort((a, b) => b.text.length - a.text.length)[0] || (soup ? null : E[0]), mid = last ? cells(last)[last.text.length >> 1] : [S.grid.w >> 1, S.grid.h >> 1], at = (v, n, room) => n * u + 12 < room ? (room - n * u) / 2 : clamp(room / 2 - (v + .5) * u, room - n * u - 6, 6), ox = at(mid[0], S.grid.w, 104), oy = -Math.round(clamp(mid[1] - 1.5, 0, S.grid.h - 4)) * u;
      let s = `<rect width="104" height="104" style="fill:var(--${soup ? 'papel' : 'mesa'})"/>`;
      if (soup) {
        const on = E.filter(e => done[e.id]), full = new Set(on.flatMap(e => cells(e).map(c => c[0] + ',' + c[1]))), mx = x => (ox + (x + .5) * u).toFixed(1), my_ = y => (oy + (y + .5) * u).toFixed(1);
        for (let y = 0; y < S.grid.h; y++) for (let x = 0; x < S.grid.w; x++) if (!full.has(x + ',' + y)) s += `<circle cx="${mx(x)}" cy="${my_(y)}" r="2.1" fill="#14161c" fill-opacity=".2"/>`;
        for (const e of on) { const c = cells(e), z = c[c.length - 1]; s += `<path d="M${mx(c[0][0])} ${my_(c[0][1])}L${mx(z[0])} ${my_(z[1])}" stroke="${ink(e)}" stroke-width="16" stroke-linecap="square" style="mix-blend-mode:multiply"/>`; }
      } else for (const e of E) for (const [x, y] of cells(e)) s += `<rect x="${ox + x * u + .4}" y="${oy + y * u + .4}" width="${u - .8}" height="${u - .8}" style="fill:var(--papel)"/>`;
      if (!soup) for (const e of E) if (done[e.id]) { const k = e.text.length * u; s += `<rect x="${ox + e.x * u - (e.dir === 'd' ? 0 : 2)}" y="${oy + e.y * u - (e.dir === 'd' ? 2 : 0)}" width="${e.dir === 'd' ? u : k + 4}" height="${e.dir === 'd' ? k + 4 : u}" fill="${ink(e)}" style="mix-blend-mode:multiply"/>`; }
      for (const e of E) if (done[e.id]) for (const [x, y, c] of cells(e)) s += `<text x="${ox + (x + .5) * u}" y="${oy + y * u + 14.1}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#14161c">${esc(c)}</text>`;
      const turn = S.turn && S.players.find(p => p.id === S.turn.id), t = S.mode === 'race' ? `${my.n || 0} of ${my.total || E.filter(e => e.author !== me).length}` : turn ? (turn.id === me ? 'Your turn' : turn.name + '’s turn') : 'Waiting'; return `<g style="isolation:isolate">${s}</g>` + band(INKS[(turn || my).color || 0], '#14161c', t); } },
    hondo: { is: 'your best depth', none: 'Fall once', again: 'Play', see() { const h = get('hondo'), m = h && Math.floor(h.best); return m > 0 && m < 1e12 ? { m } : null; }, draw({ m }, tall) {
      // him in the layer where you got to, as the game draws it, and the number as the game says it
      const k = Math.floor((m - 6627200) / 732e3), at = k >= 0 ? 'mas' + k % 5 : DEEP.filter(d => m >= d[1]).pop()[0], t = m < 1e5 ? m.toLocaleString('en-US') + ' m' : Math.floor(m / 1000).toLocaleString('en-US') + ' km', src = new URL('pics/hondo-' + at + '.webp', document.baseURI).href;
      return `<image href="${src}" y="${tall ? 0 : -88}" width="104" height="320" preserveAspectRatio="xMidYMid slice"/>` + (tall ? `<g transform="translate(0 216)">${band('#2a0f22', '#ffdf9a', t)}</g>` : band('#2a0f22', '#ffdf9a', t)); } },
    mexico: { is: 'the year your flight is in', none: 'Leave a flight halfway', see() { const r = record('mexico'), k = get('mxv.run'); let y = r && r.data ? +r.data.year : 0; if (!YEARS.includes(y)) y = k && k.k > 0 ? YEARS[k.k % 12] : 0; return y > 0 ? { year: y } : null; } }
  };

  const hide = () => { const h = get('ws3:hide'); return Array.isArray(h) ? h : h && typeof h === 'object' ? Object.keys(h).filter(k => h[k]) : []; };
  const Things = window.Things = {
    YEARS, can: id => !!THING[id], is: id => THING[id].is, none: id => THING[id].none, again: id => THING[id].again || 'Continue',
    hidden: id => hide().includes(id),
    hide(id, on) { const h = hide().filter(x => x !== id); if (on) h.push(id); try { h.length ? localStorage.setItem('ws3:hide', JSON.stringify(h)) : localStorage.removeItem('ws3:hide'); } catch {} },
    made(id) { try { return THING[id] && THING[id].see() || null; } catch { return null; } },   // there is something, whether the home shows it or not
    shown(id) { return Things.hidden(id) ? null : Things.made(id); },
    svg(id, tall) { const m = THING[id] && THING[id].draw && Things.shown(id); if (!m) return ''; try { return `<svg class="liv" viewBox="0 0 104 ${tall ? 320 : 104}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${THING[id].draw(m, tall)}</svg>`; } catch { return ''; } },   // '' = the icon
    year() { const m = Things.shown('mexico'); return m ? m.year : 0; }
  };
})();
