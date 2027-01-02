/* The way back, the same on every page of the Workshop. From the Home Screen there is no browser bar, so without this nobody can leave a page.
   <script src="nav.js"></script> in the <head>. It adds a round button at the top left and, in the iPhone's Home Screen window, the swipe from the left edge.
   Back means: close what is open, else the previous page, else the Workshop (when the page was opened by itself, from its own icon).
   A page can say:
   - html.has-nav in its CSS, to make room for the button (44 px, at --nav-x / --nav-y, 20 and 12 px unless it says otherwise).
   - body.some-state ~ #nav-back { display:none }, when back must not be there. The swipe goes with it.
   - window.navSheet = () => null, or { el, close() } when something is open. With slide:true, el moves as a page; begin() shows what is under it, cancel() hides it.
   - window.navPaint() after changing any of that. window.navFrom is the page of ours that is behind this one, '' if there is none.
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
  W.navFrom = from; const came = () => H.length > 1 && !!from;
  R.classList.add('has-nav');

  const css = D.createElement('style');
  css.textContent = '#nav-back{position:fixed;z-index:2147483000;left:max(var(--nav-x,20px),env(safe-area-inset-left,0px));top:calc(env(safe-area-inset-top,0px) + var(--nav-y,12px));width:44px;height:44px;border-radius:50%;display:grid;place-items:center;text-decoration:none;color:var(--nav-i,#16161a);background:var(--nav-b,#f1f1f3);-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}'
    + '#nav-back:active{transform:scale(.94)}#nav-back:focus-visible{outline:3px solid #e4007c;outline-offset:3px}#nav-back svg{display:block}@media print{#nav-back{display:none}}'
    + '#nav-haze{position:fixed;z-index:2147482999;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + var(--nav-y,12px) + 68px);background:linear-gradient(var(--nav-p,#fff) 62%,transparent);opacity:0;transition:opacity .2s;pointer-events:none}'   // what scrolls goes out under the button, not across it
    + '#nav-peek{position:fixed;z-index:-1;left:0;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:14.4px;overflow:hidden;opacity:0;pointer-events:none}#nav-peek img{width:100%;height:100%;display:block}'
    + 'html.nav-drag{overflow-x:hidden;-webkit-user-select:none;user-select:none}html.nav-drag body{box-shadow:0 0 44px rgba(0,0,0,.28)}';
  (D.head || R).append(css);
  const draw = d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const BACK = draw('<path d="M14.5 5.5 8 12l6.5 6.5"/>'), HOME = draw('<path d="M3 7.2 7.5 17 12 7.2 16.500 17 21 7.2"/>');   // the W of the Workshop

  const a = D.createElement('a'), peek = D.createElement('div'), haze = D.createElement('div'); haze.id = 'nav-haze'; a.id = 'nav-back'; a.href = BASE; peek.id = 'nav-peek'; peek.setAttribute('aria-hidden', 'true');
  let face = '', timer = 0, last = '', moving = null, under = null;
  const paint = () => {
    const back = !!sheet() || came(), f = back ? 'b' : 'h'; if (f !== face) { face = f; a.innerHTML = back ? BACK : HOME; a.setAttribute('aria-label', back ? 'Back' : 'Workshop'); }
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
  a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (leaving || moving || performance.now() < deaf) return; const s = sheet(); if (!s) leave(); else if (s.slide) { start(s); finish(s); } else { s.close(); paint(); deaf = performance.now() + 350; } });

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

  // ---- what moves: the page (with the button), or the sheet that is open
  const parts = s => s ? [s.el] : [D.body, a];
  const put = (s, x, ms) => parts(s).forEach(e => { e.style.transition = ms ? 'translate ' + ms + 'ms ' + EASE : 'none'; e.style.translate = x ? x + 'px 0' : ''; });
  function start(s) {
    moving = s || D.body; mist(); if (s) { s.begin && s.begin(); return; }
    under = { min: D.body.style.minHeight, bg: R.style.background }; const dark = matchMedia('(prefers-color-scheme: dark)').matches, to = came() && from.includes('/dzg/');
    D.body.style.minHeight = Math.max(R.scrollHeight, innerHeight) + 'px'; R.style.background = dark ? '#0e0e11' : '#fff'; R.classList.add('nav-drag');
    if (!peek.firstChild) peek.innerHTML = '<img alt="" src="' + BASE + (to ? 'dzg/icon-180.png' : 'apple-touch-icon.png') + '">';
  }
  function reset() {
    const s = moving && moving !== D.body ? moving : null; if (moving) parts(s).forEach(e => { e.style.transition = ''; e.style.translate = ''; });
    if (under) { D.body.style.minHeight = under.min; R.style.background = under.bg; R.classList.remove('nav-drag'); peek.style.opacity = 0; under = null; } moving = null; mist();
  }
  function finish(s, v) {
    const ms = calm ? 0 : v > 1 ? 180 : 260; put(s, innerWidth, ms); if (!s) { peek.style.transition = 'opacity ' + ms + 'ms'; peek.style.opacity = 0; }
    setTimeout(() => { if (s) { s.close(); deaf = performance.now() + 350; setTimeout(() => { reset(); paint(); }, s.slide ? 0 : 60); } else { leave(); timer2 = setTimeout(() => { stay(); reset(); }, WAIT + 500); } }, ms);
  }
  function giveUp(s) { const ms = calm ? 0 : 240; put(s, 0, ms); if (!s) { peek.style.transition = 'opacity ' + ms + 'ms'; peek.style.opacity = 0; } setTimeout(() => { s && s.cancel && s.cancel(); reset(); }, ms); }
  let timer2 = 0; addEventListener('pagehide', () => clearTimeout(timer2));

  // ---- the swipe. Only in the iPhone's Home Screen window: a browser tab and Android already have theirs.
  // It starts within 24 px of the edge and takes that touch for itself, so iOS does not start its own and the app under the finger sees nothing.
  if (W.navigator.standalone !== true) return;
  let g = null; const EDGE = 24, busy = () => !!moving;
  const on = () => a.isConnected && (getComputedStyle(a).display !== 'none' || !!sheet());
  const mine = t => t.clientX <= EDGE && !busy() && on();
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
    if (g.how === 'back') { const x = Math.max(0, dx); put(g.s, x); if (!g.s) { const k = Math.min(1, x / (innerWidth * .35)); peek.style.transition = 'none'; peek.style.opacity = k; peek.style.transform = 'translateX(' + x / 2 + 'px) scale(' + (.6 + .4 * k) + ')'; } }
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
