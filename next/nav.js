/* The way back, the same on every page of the Workshop. From the Home Screen there is no browser bar, so without this nobody can leave a page.
   <script src="nav.js"></script> in the <head>. It adds a round button at the top left and, in the iPhone's Home Screen window, the swipe from the left edge.
   Back means: close what is open, else the previous page, else the Workshop (when the page was opened by itself, from its own icon).
   Somebody who opens a link they were sent, in a browser where the Workshop was never opened, gets no button: there is nothing of ours behind, and the browser has its own.
   A page can say:
   - html.has-nav in its CSS, to make room for the button (44 px, at --nav-x / --nav-y, 20 and 12 px unless it says otherwise).
   - body.some-state ~ #nav-back { display:none }, when back must not be there. The swipe goes with it.
   - window.navSheet = () => null, or { el, close() } when something is open. With slide:true, el moves as a page; begin() shows what is under it, cancel() hides it.
     With drag(dx, dy, y) it moves itself under the finger, and close(speed) and cancel() finish it.
   - window.navStill = () => true while the edge belongs to the page (a board that is drawn on): back is then only a tap.
   - window.navPaint() after changing any of that. window.navFrom is the page of ours that is behind this one, '' if there is none.
   Going in: a picture inside a link grows into the page it opens, and the page goes back into it. Only in browsers that can move between two documents
   (Safari 18.2 and later); the others open and go back as always. For it, the page that is opened needs this file in its <head>, written in the page or
   added with blocking = 'render' (see the games). A page can say:
   - window.navTile = href => the picture that page goes back into. Without it, the one inside the link with that href.
   - window.navGrow(picture, href) before opening a page by hand. It also leaves a drawing of what is on the screen, which is what shows behind the next page while a finger pulls it back.
   In the store editions this file is not there, or does nothing. */
(() => {
  'use strict';
  const W = window, D = document, R = D.documentElement, H = W.history, L = W.location, me = D.currentScript;   // pages may reuse the names history and location
  if (W.navPaint || W.Capacitor || W.TIENDA || !me || !me.src || !/^https?:$/.test(L.protocol) || (L.hostname === 'localhost' && L.protocol === 'https:')) return;
  const BASE = new URL('.', me.src).href, calm = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.22,.9,.24,1)', WAIT = 10000;
  const sheet = () => W.navSheet ? W.navSheet() : null;
  // the page of ours behind this one. After a reload the browser says that a page came from itself, so the first answer is remembered
  const from = (() => {
    const k = 'nav-from:' + L.pathname, n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], mem = v => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { return null; } };
    let f = D.referrer.split(/[?#]/)[0]; if (n && n.type !== 'navigate') { const was = mem(); if (was !== null) f = was; } else mem(f);
    return f.startsWith(BASE) && f !== L.href.split(/[?#]/)[0] ? f : '';
  })();
  W.navFrom = from; const came = () => H.length > 1 && !!from, AT = L.href.split(/[?#]/)[0];
  const used = () => { try { return !!(localStorage.getItem('ws3-apps') || localStorage.getItem('dzg-apps')); } catch { return false; } };   // the home leaves its list here
  const guest = !from && L.href.split(/[?#]/)[0].replace(/index\.html$/, '') !== BASE && W.navigator.standalone !== true && !(W.matchMedia && matchMedia('(display-mode: standalone)').matches) && !used();
  R.classList.toggle('has-nav', !guest);

  const css = D.createElement('style');
  css.textContent = '#nav-back{position:fixed;z-index:2147483000;left:max(var(--nav-x,20px),env(safe-area-inset-left,0px));top:calc(env(safe-area-inset-top,0px) + var(--nav-y,12px));width:44px;height:44px;border-radius:50%;display:grid;place-items:center;text-decoration:none;color:var(--nav-i,#16161a);background:var(--nav-b,#f1f1f3);-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}'
    + '#nav-back[hidden]{display:none}#nav-back:active{transform:scale(.94)}#nav-back:focus-visible{outline:3px solid #e4007c;outline-offset:3px}#nav-back svg{display:block}@media print{#nav-back{display:none}}'
    + '#nav-haze{position:fixed;z-index:2147482999;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + var(--nav-y,12px) + 68px);background:linear-gradient(var(--nav-p,#fff) 62%,transparent);opacity:0;transition:opacity .2s;pointer-events:none}'   // what scrolls goes out under the button, not across it
    + '#nav-peek{position:fixed;z-index:-1;left:0;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:14.4px;overflow:hidden;opacity:0;pointer-events:none}#nav-peek img{width:100%;height:100%;display:block}'
    + '#nav-under{position:fixed;z-index:-1;inset:0;overflow:hidden;opacity:.66;transform:scale(.955);pointer-events:none;visibility:hidden;text-align:left}html.nav-lift #nav-under,html.nav-lifted #nav-under{visibility:visible}'
    + 'html.nav-drag{overflow-x:hidden;-webkit-user-select:none;user-select:none}html.nav-drag body{box-shadow:0 0 44px rgba(0,0,0,.28)}html.nav-lift{overflow:hidden}'
    + '@view-transition{navigation:auto}::view-transition-group(nav-grow){z-index:2;width:100%;height:100%;transform:none;animation:none;transform-origin:0 0}::view-transition-image-pair(nav-grow){isolation:isolate;animation:none}'
    + '::view-transition-old(nav-grow),::view-transition-new(nav-grow){animation:none;mix-blend-mode:normal;opacity:1;width:100%;height:100%}'
    + 'html.nav-in::view-transition-old(nav-grow){z-index:1;left:var(--g-l);top:var(--g-t);width:var(--g-w);height:var(--g-h)}'
    + '::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}html.nav-in::view-transition,html.nav-out::view-transition{background:var(--g-b)}';
  (D.head || R).append(css);
  const draw = d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  // one rule of four arms: open it is the W of the Workshop, folded it is the arrow. It folds as you arrive
  const OPEN = [[3, 7.2], [7.5, 17], [12, 7.2], [16.5, 17], [21, 7.2]], SHUT = [[14.5, 5.5], [8, 12], [14.5, 18.5], [8, 12], [14.5, 5.5]], mix = (x, y, k) => x + (y - x) * k, clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const fold = k => 'M' + OPEN.map((p, i) => mix(p[0], SHUT[i][0], k).toFixed(2) + ' ' + mix(p[1], SHUT[i][1], k).toFixed(2)).join('L'), BACK = draw('<path d="' + fold(1) + '"/>'), HOME = draw('<path d="' + fold(0) + '"/>');
  W.navFold = k => { const p = a.querySelector('path'); if (p) p.setAttribute('d', fold(clamp(k))); };
  // the one spring that moves everything: on(x) from 0 to 1, it can be stopped halfway and starts with the speed of the finger
  const PULL = 300, DRAG = 32;
  W.navSpring = (on, done, v = 0) => {
    if (calm) { on(1); done && done(); return { stop() {} }; } let x = 0, t = performance.now(), dead = false;
    requestAnimationFrame(function f(n) { if (dead) return; let d = Math.min(.032, Math.max(0, n - t) / 1000); t = n; while (d > 0) { const h = Math.min(d, .004); v += (PULL * (1 - x) - DRAG * v) * h; x += v * h; d -= h; } if (Math.abs(1 - x) < .0008 && Math.abs(v) < .02) { on(1); done && done(); } else { on(x); requestAnimationFrame(f); } });
    return { stop() { dead = true; } };
  };
  const baked = (v = 0) => { const l = []; let x = 0, n = 0; for (; n < 1500 && !(Math.abs(1 - x) < .0008 && Math.abs(v) < .02); n++) { if (n % 4 === 0) l.push(x.toFixed(4)); v += (PULL * (1 - x) - DRAG * v) * .004; x += v * .004; } return { duration: n * 4, easing: 'linear(' + l.join(',') + ',1)' }; };

  const a = D.createElement('a'), peek = D.createElement('div'), haze = D.createElement('div'); haze.id = 'nav-haze'; a.id = 'nav-back'; a.href = BASE; peek.id = 'nav-peek'; peek.setAttribute('aria-hidden', 'true');
  let face = '', timer = 0, last = '', moving = null, under = null;
  const paint = () => {
    const back = !!sheet() || came(), f = back ? 'b' : 'h'; if (f !== face) { face = f; a.innerHTML = back ? BACK : HOME; a.setAttribute('aria-label', back ? 'Back' : 'Workshop'); }
    a.hidden = guest && !back;
    if (!D.body) return;
    const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), c = getComputedStyle(D.body), own = k => { const x = /^#([\da-f]{6})$/i.exec(c.getPropertyValue(k).trim()); return x && [0, 2, 4].map(n => parseInt(x[1].substr(n, 2), 16)); }, i = own('--ink') || rgb(c.color); let b = own('--bg') || rgb(c.backgroundColor);   // the page's own colors, or what it is painted with
    if (b.length < 3 || b[3] === 0) b = rgb(getComputedStyle(R).backgroundColor); if (b.length < 3 || b[3] === 0) b = [255, 255, 255];
    const t = 'rgb(' + i.slice(0, 3) + ')|rgb(' + [0, 1, 2].map(n => Math.round(b[n] + (i[n] - b[n]) * .07)) + ')'; if (t === last) return; last = t;
    a.style.setProperty('--nav-i', t.split('|')[0]); a.style.setProperty('--nav-b', t.split('|')[1]); haze.style.setProperty('--nav-p', 'rgb(' + b.slice(0, 3) + ')');
  };
  // one tap, one step: nothing else counts until the page is gone, nor in the first moment after arriving from another
  let leaving = false, deaf = 0; const stay = () => { leaving = false; clearTimeout(timer); };
  const leave = () => {
    if (leaving) return; leaving = true;
    if (came()) { H.back(); timer = setTimeout(() => { stay(); L.replace(BASE); }, WAIT); }   // if nothing was there after all, the Workshop
    else { L.replace(BASE); timer = setTimeout(stay, WAIT); }
  };
  a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (leaving || moving || performance.now() < deaf) return; const s = sheet(); if (!s) leave(); else if (s.drag) s.close(); else if (s.slide) { start(s); finish(s); } else { s.close(); paint(); deaf = performance.now() + 350; } });

  const ready = () => {
    R.append(haze, a, peek); paint(); setTimeout(paint, 300); addEventListener('scroll', mist, { passive: true }); mist();
    new MutationObserver(() => { paint(); setTimeout(paint, 260); }).observe(D.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    if (W.matchMedia) { const m = matchMedia('(prefers-color-scheme: dark)'); m.addEventListener && m.addEventListener('change', () => setTimeout(paint, 50)); }
    keepPlace();
  };
  const mist = () => { haze.style.opacity = !moving && scrollY > 6 ? 1 : 0; };
  W.navPaint = () => { paint(); mist(); };
  if (D.body) ready(); else D.addEventListener('DOMContentLoaded', ready);
  addEventListener('popstate', () => setTimeout(paint)); addEventListener('hashchange', () => setTimeout(paint));
  addEventListener('pagehide', () => clearTimeout(timer)); addEventListener('pageshow', e => { const n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; if (e.persisted || (n && n.type === 'back_forward')) deaf = performance.now() + 350; if (e.persisted) { stay(); reset(); paint(); } });

  // coming back to a page that fills itself late (its numbers, its list): return to the same height when there is enough page again
  function keepPlace() {
    const k = 'nav-y:' + L.pathname, get = () => { try { return +sessionStorage.getItem(k) || 0; } catch { return 0; } };
    addEventListener('pagehide', () => { try { sessionStorage.setItem(k, Math.round(scrollY)); } catch {} });
    const n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; if (!n || n.type !== 'back_forward' || H.scrollRestoration === 'manual') return;
    const y = get(), end = Date.now() + 4000; if (!y) return; let stop = false; for (const t of ['touchstart', 'wheel', 'keydown']) addEventListener(t, () => { stop = true; }, { once: true, passive: true });
    (function again() { if (stop || Date.now() > end || Math.abs(scrollY - y) < 2) return; if (R.scrollHeight - innerHeight >= y) scrollTo(0, y); else setTimeout(again, 60); })();
  }

  // ---- a picture that grows into a page. The two documents meet in the browser, which has a photo of each; here they are only moved
  const GROWS = 'onpagereveal' in W && !calm, tab = (() => { try { return W.sessionStorage; } catch { return null; } })(), note = (k, v) => { try { if (v === undefined) return JSON.parse(tab.getItem(k)); v ? tab.setItem(k, JSON.stringify(v)) : tab.removeItem(k); } catch { return null; } };
  const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 8 && r.bottom > 8 && r.top < innerHeight - 8 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden' ? { x: r.x, y: r.y, w: r.width, h: r.height, r: parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0 } : null; };
  const bare = u => new URL(u, L.href).href.split(/[?#]/)[0].replace(/index\.html$/, ''), HERE = bare(AT), name = (e, on) => { if (e) e.style.viewTransitionName = on ? 'nav-grow' : ''; };
  let named = null, pose = null;
  const grown = () => { const g = GROWS && came() && note('nav-go'); return g && g.to === HERE && g.at === bare(from) ? g : null; };   // this page came out of a picture of the page behind it
  // the screen as it is now, in plain boxes, pictures and words with their own places: enough to be seen behind another page, and it runs nothing
  const esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const sketch = up => {
    const px = n => +n.toFixed(1) + 'px', seen = c => c && !/^rgba\(.*, 0\)$|^transparent$/.test(c), out = [], V = innerWidth, Y = innerHeight; let n = 0;
    const at = (r, o, more) => `position:absolute;left:${px(r.left - o.x)};top:${px(r.top - o.y)};width:${px(r.width)};height:${px(r.height)};${more}`;
    const skin = c => (seen(c.backgroundColor) ? 'background-color:' + c.backgroundColor + ';' : '') + (/gradient/.test(c.backgroundImage) ? 'background-image:' + c.backgroundImage + ';' : '') + (c.boxShadow !== 'none' ? 'box-shadow:' + c.boxShadow + ';' : '') + (c.clipPath !== 'none' ? 'clip-path:' + c.clipPath + ';' : '') + (parseFloat(c.borderTopLeftRadius) ? 'border-radius:' + c.borderTopLeftRadius + ';' : '');
    const put = (tag, style, rest = '') => out.push(`<${tag} style="${esc(style)}"${rest}>`), side = (e, which, r, o) => { const c = getComputedStyle(e, which); if (c.content === 'none' || c.position !== 'absolute' || Math.abs(parseFloat(c.width) - r.width) > 2 || Math.abs(parseFloat(c.height) - r.height) > 2) return; const s = skin(c); if (s) { put('div', at(r, o, s + 'opacity:' + c.opacity)); out.push('</div>'); } };
    const walk = (e, o) => {
      const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || e.id === 'nav-under' || e.id === 'nav-peek' || ++n > 900) return;
      const r = e.getBoundingClientRect(), clip = c.overflowX !== 'visible' && e !== D.body, off = r.bottom < 0 || r.top > Y || r.right < 0 || r.left > V; if (off && (clip || !e.children.length)) return;
      const see = +c.opacity < 1 ? 'opacity:' + c.opacity + ';' : '', s = e === D.body ? '' : skin(c);
      if (e.tagName === 'IMG') { if (e.naturalWidth && r.width) put('img', at(r, o, see + s + 'object-fit:' + c.objectFit), ` alt="" src="${esc(new URL(e.currentSrc || e.src, L.href).href)}"`); return; }
      if (e.tagName === 'svg') {
        const k = e.cloneNode(true), from = [...e.querySelectorAll('*')]; [...k.querySelectorAll('*')].forEach((x, i) => { if (getComputedStyle(from[i]).opacity === '0') x.setAttribute('opacity', '0'); }); k.setAttribute('style', at(r, o, see + s + 'color:' + c.color + ';font-family:nav-onest,' + c.fontFamily));
        out.push(k.outerHTML.replace(/var\((--[\w-]+)\)/g, (t, v) => esc(c.getPropertyValue(v).trim() || 'none'))); return;
      }
      const group = clip || see, mask = c.maskImage && c.maskImage !== 'none' ? '-webkit-mask-image:' + c.maskImage + ';mask-image:' + c.maskImage + ';' : '', p = group ? { x: r.left, y: r.top } : o;
      if (group) put('div', at(r, o, s + see + mask + (clip ? 'overflow:hidden' : ''))); else if (s) { put('div', at(r, o, s)); out.push('</div>'); }
      if (r.width) side(e, '::before', r, p);
      for (const x of e.childNodes) {
        if (x.nodeType === 1) { if (!/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(x.tagName)) walk(x, p); continue; } if (x.nodeType !== 3 || !x.data.trim()) continue;
        const g = D.createRange(), rows = []; for (const w of x.data.matchAll(/\S+/g)) { g.setStart(x, w.index); g.setEnd(x, w.index + w[0].length); const q = g.getBoundingClientRect(), l = rows[rows.length - 1]; if (!q.width) continue; if (l && Math.abs(l.top - q.top) < 3) { l.t += ' ' + w[0]; l.width = q.right - l.left; } else rows.push({ left: q.left, top: q.top, width: q.width, height: q.height, t: w[0] }); }
        for (const l of rows) { put('div', at(l, p, `white-space:pre;color:${c.color};font:${c.fontWeight} ${c.fontSize}/${px(l.height)} nav-onest,${c.fontFamily};letter-spacing:${c.letterSpacing};text-shadow:${c.textShadow};text-align:${c.textAlign === 'center' ? 'center' : 'left'}`)); out.push(esc(l.t) + '</div>'); }
      }
      if (r.width) side(e, '::after', r, p);
      if (group) out.push('</div>');
    };
    const t = up && up.style.transform, s = up && up.style.transition; if (up) { up.style.transition = 'none'; up.style.transform = 'none'; }   // the one under the finger, at its full size
    try { walk(D.body, { x: 0, y: 0 }); walk(a, { x: 0, y: 0 }); } finally { if (up) { up.style.transform = t; up.style.transition = s; } }
    const b = [D.body, R].map(e => getComputedStyle(e).backgroundColor).find(seen) || '#fff'; return { w: V, h: Y, bg: b, html: out.join('') };
  };
  let below = null;   // that drawing, ready behind this page
  const lay = () => {
    if (below || !grown()) return below; const u = note('nav-under'); if (!u || u.to !== HERE || u.w !== innerWidth || u.h !== innerHeight) return null;
    below = D.createElement('div'); below.id = 'nav-under'; below.setAttribute('aria-hidden', 'true'); below.style.background = u.bg; below.innerHTML = u.html; R.append(below);
    if (W.FontFace && !D.querySelector('meta[http-equiv="Content-Security-Policy"]')) { const f = new FontFace('nav-onest', 'url(' + BASE + 'fonts/onest.woff2)', { weight: '400 800' }); f.load().then(() => D.fonts.add(f)).catch(() => {}); }   // a page that lets in only its own letters keeps them
    return below;
  };
  if (GROWS && W.navigator.standalone === true) addEventListener('load', () => setTimeout(lay, 700));
  W.navGrow = (e, href) => { const b = GROWS && e && box(e); if (b && W.navigator.standalone === true) { let u = null; try { u = sketch(e); } catch {} note('nav-under', u && u.html.length < 6e5 ? { to: bare(href), ...u } : null); } note('nav-go', b ? { at: HERE, to: bare(href), href, box: b, w: innerWidth, h: innerHeight } : null); named = b ? e : null; };
  D.addEventListener('click', e => { const l = e.target.closest && e.target.closest('a[href]'); if (!l || e.defaultPrevented || l.target || e.metaKey || e.ctrlKey || e.shiftKey || !/^https?:$/.test(l.protocol) || bare(l.href) === HERE) return; const p = l.querySelector('.pic'); if (p) W.navGrow(p, l.getAttribute('href')); });
  addEventListener('pageswap', e => {
    const t = e.viewTransition; if (!t) return; t.ready.catch(() => {}); t.finished.catch(() => {}); const to = e.activation && e.activation.entry && e.activation.entry.url ? bare(e.activation.entry.url) : '', g = note('nav-go');
    if (g && g.at === HERE && g.to === to && named) name(named, true);
    else if (g && g.to === HERE && g.at === to) { note('nav-pose', pose && { ...pose, seen: !!below }); name(R, true); }
    else t.skipTransition();
  });
  addEventListener('pagereveal', e => {
    const t = e.viewTransition; if (!t) return; const g = note('nav-go'), act = W.navigation && navigation.activation, was = act && act.from && act.from.url ? bare(act.from.url) : bare(D.referrer || L.href), W0 = innerWidth, H0 = innerHeight; t.ready.catch(() => {}); t.finished.catch(() => {});
    const open = g && g.to === HERE && g.at === was, back = !open && g && g.at === HERE && g.to === was; if (!open && !back) { t.skipTransition(); return; }
    // a page that opens again from nothing does not know yet which picture it was: the place it came out of is where it was
    const pic = back ? W.navTile ? W.navTile(g.href) : D.querySelector('a[href="' + CSS.escape(g.href) + '"] .pic') || ([...D.querySelectorAll('a[href]')].find(l => bare(l.href) === was && l.querySelector('.pic')) || D).querySelector('.pic') : null, p = back && note('nav-pose') || { x: 0, y: 0, s: 1 }; note('nav-pose', null);
    const spot = open ? g.box : box(pic) || (W.navTile || g.w !== W0 || g.h !== H0 ? null : g.box), b = spot || { x: W0 / 2 - 30, y: H0 + 20, w: 60, h: 60, r: 13 }, gone = !spot, dark = matchMedia('(prefers-color-scheme: dark)').matches;
    // the top of the page, in the shape of the picture, is what lies over the picture
    const s = Math.max(b.w / W0, b.h / H0), w = b.w / s * p.s, h = b.h / s * p.s, l = p.x + (W0 * p.s - w) / 2, k = s / p.s, px = n => n.toFixed(2) + 'px';
    const small = { transform: `translate(${px(b.x - l * k)},${px(b.y - p.y * k)}) scale(${k})`, clipPath: `inset(${px(p.y)} ${px(W0 - l - w)} ${px(H0 - p.y - h)} ${px(l)} round ${px(b.r / k)})` };
    const full = { transform: 'translate(0px,0px) scale(1)', clipPath: `inset(${px(p.y)} ${px(W0 - p.x - W0 * p.s)} ${px(H0 - p.y - H0 * p.s)} ${px(p.x)} round ${px(W0 < 600 ? 44 * p.s : 12)})` };
    for (const [x, v] of [['l', l], ['t', p.y], ['w', w], ['h', h]]) R.style.setProperty('--g-' + x, px(v)); R.style.setProperty('--g-b', VEIL(dark)); R.classList.add(open ? 'nav-in' : 'nav-out');
    if (open) name(R, true);
    t.ready.then(() => {
      const how = { ...baked(open ? 0 : p.v || 1), fill: 'both' }, on = (x, f, o) => R.animate(f, { ...how, ...o, pseudoElement: '::view-transition-' + x });
      on('group(nav-grow)', open ? [small, full] : [full, small]); const far = { opacity: .66, transform: 'scale(.955)' }, near = { opacity: 1, transform: 'none' };
      if (open) { on('old(nav-grow)', [{ opacity: 1 }, { opacity: 0 }], { duration: 230, delay: 30, easing: 'ease-in-out' }); on('old(root)', [near, far]); foldIn(); }
      else { on('old(nav-grow)', [{ opacity: 1 }, { opacity: 0 }], { duration: gone ? 200 : 150, delay: gone ? 60 : 170, easing: 'ease-in-out' });   // the picture is already there, under the page that arrives on it
        on('new(root)', [p.s < 1 && !p.seen ? { ...far, opacity: 0 } : far, near]); }
    }).catch(() => {});
    t.finished.finally(() => { name(R, false); R.classList.remove('nav-in', 'nav-out'); W.navBack && back && W.navBack(); });
  });
  const VEIL = dark => dark ? '#09090b' : '#a9a8ac';   // the page behind, as dark as it is while another one lies over it
  const foldIn = () => { if (face === 'b') { W.navFold(0); setTimeout(() => W.navSpring(W.navFold), 170); } };
  addEventListener('pageshow', e => { if (e.persisted) { name(named, false); name(R, false); named = null; pose = null; } });

  // ---- what moves: the page (with the button), or the sheet that is open. A page that grew from a picture lifts off and gets smaller under the finger; the others slide
  const parts = s => s ? [s.el] : [D.body, a];
  const put = (s, x, ms, y = 0, y0 = 0) => {
    if (s && s.drag) return s.drag(x, y, y0);
    if (!s && under && under.lift) { const p = pose = W.navLift(x, y, y0), z = p.s, q = p.q, b = under.box, t = ms ? 'transform ' + ms + 'ms ' + EASE + ',clip-path ' + ms + 'ms ' + EASE : 'none';
      for (const [e, o] of [[D.body, b], [a, under.a]]) { e.style.transition = t; e.style.transformOrigin = -o.x + 'px ' + -o.y + 'px'; e.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + z + ')'; } D.body.style.clipPath = 'inset(0 round ' + q + 'px)'; return; }
    parts(s).forEach(e => { e.style.transition = ms ? 'translate ' + ms + 'ms ' + EASE : 'none'; e.style.translate = x ? x + 'px 0' : ''; });
  };
  // lifted, the page gets smaller towards the other side and stays whole on the screen: the browser only keeps a photo of what is in view
  W.navLift = (dx, dy, y0) => { const k = clamp(dx / innerWidth), s = 1 - .5 * k, x = Math.max(0, innerWidth * (1 - s) - 10 * Math.min(1, k * 6)); return { x, y: clamp(y0 * (1 - s) + dy * .5 * Math.min(1, k * 4), 0, innerHeight * (1 - s)), s, k, q: Math.min(1, k * 8) * 44 }; };
  const KEEP = ['minHeight', 'height', 'maxHeight', 'overflow', 'transform', 'transformOrigin', 'clipPath', 'transition', 'boxSizing'];
  function start(s) {
    if (!s && grown()) lay(); moving = s || D.body; mist(); if (s) { s.begin && s.begin(); return; }
    const B = D.body, dark = matchMedia('(prefers-color-scheme: dark)').matches, to = came() && from.includes('/dzg/'), lift = !!grown(), y = scrollY; under = { lift, y, bg: R.style.background, css: KEEP.map(k => B.style[k]) };
    if (lift) {   // the page becomes exactly what is on the screen, at the same height, so that what is fixed stays where it was
      const c = getComputedStyle(B), r = B.getBoundingClientRect(), m = [parseFloat(c.marginTop) || 0, parseFloat(c.marginBottom) || 0]; under.box = { x: r.x, y: m[0] }; const q = a.getBoundingClientRect(); under.a = { x: q.x, y: q.y };
      if (R.scrollHeight > innerHeight + 1) { R.classList.add('nav-lift'); Object.assign(B.style, { boxSizing: 'border-box', minHeight: '0', maxHeight: 'none', height: innerHeight - m[0] - m[1] + 'px', overflow: 'hidden auto' }); B.scrollTop = y; }
      R.style.background = VEIL(dark); R.classList.add('nav-lifted');
    } else { B.style.minHeight = Math.max(R.scrollHeight, innerHeight) + 'px'; R.style.background = dark ? '#0e0e11' : '#fff'; R.classList.add('nav-drag'); }
    if (!peek.firstChild) peek.innerHTML = '<img alt="" src="' + BASE + (to ? 'dzg/icon-180.png' : 'apple-touch-icon.png') + '">';
  }
  function reset() {
    const s = moving && moving !== D.body ? moving : null; if (moving && !(s && s.drag)) parts(s).forEach(e => { e.style.transition = ''; e.style.translate = ''; });
    if (under) { const u = under; KEEP.forEach((k, i) => { D.body.style[k] = u.css[i]; }); for (const k of ['transform', 'transformOrigin', 'transition']) a.style[k] = ''; R.style.background = u.bg; const was = R.classList.contains('nav-lift'); R.classList.remove('nav-drag', 'nav-lift', 'nav-lifted'); if (was) scrollTo(0, u.y); peek.style.opacity = 0; under = null; } pose = null; moving = null; mist();
  }
  function finish(s, v) {
    if (s && s.drag) { s.close(v); moving = null; deaf = performance.now() + 350; return; }
    if (!s && under.lift) { pose = { ...pose, v: clamp(v * 2.2, 0, 7) }; leave(); timer2 = setTimeout(() => { stay(); reset(); }, WAIT + 500); return; }   // from where the finger left it, it goes back into its picture
    const ms = calm ? 0 : v > 1 ? 180 : 260; put(s, innerWidth, ms); if (!s) { peek.style.transition = 'opacity ' + ms + 'ms'; peek.style.opacity = 0; }
    setTimeout(() => { if (s) { s.close(); deaf = performance.now() + 350; setTimeout(() => { reset(); paint(); }, s.slide ? 0 : 60); } else { leave(); timer2 = setTimeout(() => { stay(); reset(); }, WAIT + 500); } }, ms);
  }
  function giveUp(s) { if (s && s.drag) { s.cancel(); moving = null; return; } const ms = calm ? 0 : 240; put(s, 0, ms); if (!s) { peek.style.transition = 'opacity ' + ms + 'ms'; peek.style.opacity = 0; } setTimeout(() => { s && s.cancel && s.cancel(); reset(); }, ms); }
  let timer2 = 0; addEventListener('pagehide', () => clearTimeout(timer2));

  // ---- the swipe. Only in the iPhone's Home Screen window: a browser tab and Android already have theirs.
  // It starts within 24 px of the edge and takes that touch for itself, so iOS does not start its own and the app under the finger sees nothing.
  if (W.navigator.standalone !== true) return;
  let g = null; const EDGE = 24, busy = () => !!moving;
  const on = () => a.isConnected && (getComputedStyle(a).display !== 'none' || !!sheet());
  const mine = t => t.clientX <= EDGE && !busy() && on() && !(W.navStill && W.navStill());
  const eat = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  const RAW = { passive: false }, far = [['touchmove', e => move(e)], ['touchend', e => up(e)], ['touchcancel', e => up(e)]];
  // the page may redraw itself under the finger: what was touched is then out of the page and its touches never reach the window, so it is listened to directly
  const hold = (el, on) => far.forEach(([n, f]) => on ? el.addEventListener(n, f, RAW) : el.removeEventListener(n, f, RAW));
  addEventListener('touchstart', e => {
    if (g && ![...e.touches].some(c => c.identifier === g.id)) { const q = g; drop(); if (q.how === 'back') giveUp(q.s); }   // that finger is long gone: the page is never left waiting for it
    if (g) { eat(e); return; } const t = e.changedTouches[0]; if (e.touches.length !== 1 || !mine(t)) return; eat(e);
    g = { id: t.identifier, x: t.clientX, y: t.clientY, px: t.clientX, py: t.clientY, t: e.timeStamp, t0: e.timeStamp, vx: 0, vy: 0, how: '', s: sheet(), el: e.target }; hold(g.el, true);
  }, { capture: true, passive: false });
  const drop = () => { hold(g.el, false); g = null; };
  const move = e => {
    if (!g) return; eat(e); const t = [...e.changedTouches].find(c => c.identifier === g.id); if (!t) return;
    const dx = t.clientX - g.x, dy = t.clientY - g.y, dt = Math.max(1, e.timeStamp - g.t); g.vx = g.vx * .4 + (t.clientX - g.px) / dt * .6; g.vy = g.vy * .4 + (t.clientY - g.py) / dt * .6;
    if (!g.how && Math.hypot(dx, dy) > 8) { g.how = dx > Math.abs(dy) ? 'back' : 'scroll'; if (g.how === 'back') start(g.s); else g.box = scroller(g.x, g.y); }
    if (g.how === 'back') { const x = Math.max(0, dx); put(g.s, x, 0, dy, g.y); if (!g.s && !under.lift) { const k = Math.min(1, x / (innerWidth * .35)); peek.style.transition = 'none'; peek.style.opacity = k; peek.style.transform = 'translateX(' + x / 2 + 'px) scale(' + (.6 + .4 * k) + ')'; } }
    else if (g.how === 'scroll') g.box.scrollTop -= t.clientY - g.py;   // a finger that goes up or down at the edge still scrolls
    g.px = t.clientX; g.py = t.clientY; g.t = e.timeStamp;
  };
  const up = e => {
    if (!g || ![...e.changedTouches].some(c => c.identifier === g.id)) return; eat(e); const q = g, dx = q.px - q.x, rest = e.timeStamp - q.t > 90; drop();
    if (q.how === 'back') { if (e.type === 'touchend' && (rest ? dx > innerWidth * .35 : q.vx > .35 ? dx > 24 : q.vx > -.1 && dx > innerWidth * .35)) finish(q.s, q.vx); else giveUp(q.s); }
    else if (q.how === 'scroll') glide(q.box, rest ? 0 : q.vy);
    else if (e.type === 'touchend' && e.timeStamp - q.t0 < 500) { const el = D.elementFromPoint(q.x, q.y); if (el) { const f = el.closest('input,textarea,select'); f ? f.focus() : el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y, view: W })); } }   // a tap is still a tap
  };
  addEventListener('touchmove', move, { capture: true, passive: false }); addEventListener('touchend', up, { capture: true, passive: false }); addEventListener('touchcancel', up, { capture: true, passive: false });
  const held = new Set();   // the same touch also arrives as a pointer: the app must not see it either
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && (g || (e.isPrimary && mine(e)))) { held.add(e.pointerId); e.stopImmediatePropagation(); } }, true);
  for (const t of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(t, e => { if (held.has(e.pointerId)) { e.stopImmediatePropagation(); if (t !== 'pointermove') held.delete(e.pointerId); } }, true);
  function scroller(x, y) { for (let e = D.elementFromPoint(x, y); e && e !== D.body && e !== R; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return D.scrollingElement; }
  function glide(box, v) { if (Math.abs(v) < .05) return; let t = performance.now(), stop = false; addEventListener('touchstart', () => { stop = true; }, { once: true, capture: true, passive: true }); requestAnimationFrame(function f(n) { const d = Math.min(40, n - t); t = n; box.scrollTop -= v * d; v *= Math.pow(.998, d); if (!stop && Math.abs(v) > .02) requestAnimationFrame(f); }); }
})();
