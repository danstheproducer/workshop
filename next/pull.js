// Pull down at the top and hold a moment: the page looks for what is new and opens again with it.
// Only in the iPhone's Home Screen window. Safari and Android already do it by themselves.
// window.pullPage() is what moves: the home, an app's page on top of it, or the shop of DZG. null = not now. What floats over it, window.pullWith(), goes along. The mark takes the color of the page.
(() => {
  'use strict';
  if (navigator.standalone !== true) return;
  const FULL = 64, HOLD = 220, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ring = document.createElement('div'); ring.setAttribute('role', 'status');
  ring.style.cssText = 'position:fixed;z-index:7;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 14px);height:28px;display:flex;justify-content:center;align-items:center;pointer-events:none;opacity:0;color:var(--soft,inherit);font-size:15px;line-height:20px';
  const DRAW = '<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="14" cy="14" r="10" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 14 14)"></circle></svg>';
  ring.innerHTML = DRAW; document.body.append(ring);
  let el = null, x = 0, y = 0, far = 0, on = false, busy = false, timer = 0;
  const page = () => window.pullPage ? window.pullPage() : null, down = e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) ? e.scrollTop : e.matches('#front') ? scrollY : 0;
  const arc = n => { const c = ring.querySelector('circle'); if (c) c.setAttribute('stroke-dasharray', n + ' 100'); };
  const all = e => [e, ...(window.pullWith ? window.pullWith() : [])];
  const put = (n, soft) => { far = n; if (!el) return; const t = ring.style.transition = soft && !calm ? 'translate .32s cubic-bezier(.22,.9,.24,1), opacity .2s' : 'none'; for (const e of all(el)) { e.style.transition = t; e.style.translate = n ? `0 ${n}px` : ''; } ring.style.opacity = Math.max(0, Math.min(1, (n - 16) / 32)); };
  const home = () => { clearTimeout(timer); timer = 0; on = false; put(0, true); const was = el; el = null; setTimeout(() => { if (was && el !== was) for (const e of all(was)) e.style.transition = e.style.translate = ''; }, 340); };

  async function look() {
    if (busy) return; busy = true; on = false; clearTimeout(timer); timer = 0; put(FULL, true); arc(28); ring.firstChild.setAttribute('aria-label', 'Refreshing');
    const turn = ring.firstChild.animate ? ring.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: calm ? 2400 : 800, iterations: Infinity }) : null;
    const here = location.href.split(/[?#]/)[0], files = [here, ...performance.getEntriesByType('resource').map(r => r.name.split(/[?#]/)[0]).filter(u => u.startsWith(location.origin) && !/\/sw\.js$/.test(u))];   // the page and everything it is made of
    const give = new AbortController(), late = setTimeout(() => give.abort(), 10000);
    const get = f => fetch(f, { cache: 'reload', signal: give.signal }).then(r => { if (!r.ok) throw 0; return r.blob(); });
    try {
      if (navigator.onLine === false) throw 0;
      await Promise.all([Promise.all([...new Set(files)].map((f, i) => !i ? get(f) : get(f).catch(() => {}))), new Promise(r => setTimeout(r, 500))]);   // the page itself has to arrive, the rest may fail
      if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
      location.reload(); setTimeout(() => { busy = false; home(); }, 4000);
    } catch { if (turn) turn.cancel(); ring.textContent = 'No connection'; setTimeout(() => { home(); setTimeout(() => { ring.innerHTML = DRAW; busy = false; }, 340); }, 1300); }
    finally { clearTimeout(late); }
  }

  addEventListener('touchstart', e => {
    if (on) return home(); if (busy || e.defaultPrevented || e.touches.length !== 1) return void (el = busy ? el : null);
    const t = e.touches[0]; if (t.clientX < 28) return void (el = null);   // the edge belongs to the way back
    el = page() || null; if (el && down(el) > 0) el = null; x = t.clientX; y = t.clientY;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!el || busy) return; const t = e.touches[0], dy = t.clientY - y, dx = Math.abs(t.clientX - x);
    if (!on) { if (!dy && !dx) return; if (e.touches.length > 1 || dy <= 0 || dx > dy || down(el) > 0 || !e.cancelable || e.defaultPrevented) { el = null; return; } on = true; }
    e.preventDefault(); const n = Math.max(0, dy); put(n < 1 ? 0 : 130 * (1 - Math.exp(-n / 170)));   // it gets heavier the further it goes
    arc(Math.min(100, far / FULL * 100));
    if (far >= FULL) { if (!timer) timer = setTimeout(look, HOLD); } else { clearTimeout(timer); timer = 0; }
  }, { passive: false });
  const end = () => { if (!on || busy) return; far >= FULL ? look() : home(); };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', () => { if (on && !busy) home(); }, { passive: true });
})();
