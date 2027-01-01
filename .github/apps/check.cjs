// DZ App Central: for every app in apps/apps.json, works out the build number and what changed (from git),
// tests it the way an iPhone would open it, takes its picture and lists its open bugs.
// node check.cjs <out dir>      needs playwright; GITHUB_TOKEN is optional (bugs)
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { execFileSync } = require('node:child_process');
const pw = require('playwright'), out = process.argv[2], root = process.cwd();
const R = JSON.parse(fs.readFileSync('apps/apps.json', 'utf8'));
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 }).trim();
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', ttf: 'font/ttf', wasm: 'application/wasm', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', mp4: 'video/mp4' };

const server = http.createServer((q, s) => {
  let p = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || p.includes('/.') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
});

const pngWidth = f => { try { const b = fs.readFileSync(f); return b.toString('latin1', 1, 4) === 'PNG' ? b.readUInt32BE(16) : 0; } catch { return 0; } };
const inPage = () => {
  const seen = x => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' && r.top < innerHeight && r.bottom > 0; };
  const tap = [...document.querySelectorAll('button,a[href],select,input:not([type=hidden]):not([type=range]),[role=button]')].filter(seen);
  return { over: document.documentElement.scrollWidth - innerWidth, small: tap.filter(x => { const r = (x.closest('label') || x).getBoundingClientRect(); return Math.min(r.width, r.height) < 32; }).length,
    zoom: [...document.querySelectorAll('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]),textarea,select')].filter(x => seen(x) && parseFloat(getComputedStyle(x).fontSize) < 16).length };
};

async function test(browser, a) {
  const url = 'http://127.0.0.1:8123/' + a.page, seen = { errors: new Set(), missing: new Set(), hosts: new Set() };
  const open = async (size, block) => {
    const c = await browser.newContext({ ...pw.devices['iPhone 15'], ...size && { viewport: size, screen: size }, locale: 'es-MX' }), p = await c.newPage();
    await c.route(u => u.protocol.startsWith('http') && u.hostname !== '127.0.0.1', r => { seen.hosts.add(new URL(r.request().url()).hostname); return block ? r.abort() : r.continue(); });
    p.on('pageerror', e => seen.errors.add(e.message.slice(0, 160)));
    p.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1') && !r.url().endsWith('favicon.ico')) seen.missing.add(new URL(r.url()).pathname); });
    await p.goto(url, { waitUntil: 'load', timeout: 45000 });
    if (a.kind === 'Game') {   // the runner draws without a graphics card, so a game loads slowly: wait until it says <body class="ready">
      const t = Date.now(), is = await p.waitForFunction(() => /\b(ready|nogl)\b/.exec(document.body.className)?.[1], null, { timeout: 120000, polling: 500 }).then(x => x.jsonValue(), () => '');
      console.log('  ' + a.id + ': ' + (is || 'not ready') + ' after ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
      if (is !== 'ready') seen.errors.add(is ? 'no graphics (WebGL 2)' : 'still loading after 2 minutes');
    }
    await p.waitForTimeout(1800);
    return { c, p };
  };
  const one = await open(null, false), m = await one.p.evaluate(inPage);
  await one.p.screenshot({ path: out + '/shots/' + a.id + '.jpg', type: 'jpeg', quality: 78, scale: 'device', timeout: 90000 }).catch(e => console.log('  ' + a.id + ' picture: ' + e.message.split('\n')[0]));
  await one.c.close();
  const online = [...seen.errors, ...[...seen.missing].map(x => 'missing ' + x)], hosts = [...seen.hosts];
  seen.errors.clear(); seen.missing.clear();
  const sides = [];
  for (const s of [{ width: 375, height: 667 }, { width: 440, height: 956 }]) { const o = await open(s, true), x = await o.p.evaluate(inPage); if (x.over > 1) sides.push(s.width + ' px wide: ' + x.over + ' px too wide'); m.small = Math.max(m.small, x.small); await o.c.close(); }
  const off = [...seen.errors, ...[...seen.missing].map(x => 'missing ' + x)], w = pngWidth('apps/icons/' + a.id + '.png');
  return [
    ['Opens with no errors', !online.length, online[0] || ''],
    ['Works without internet', !off.length, off[0] || ''],
    ['Carries everything inside', !hosts.length, hosts.length ? 'loads from ' + hosts.join(', ') : ''],
    ['Fits small and large iPhones', !sides.length, sides[0] || ''],
    ['Buttons big enough for a finger', !m.small, m.small ? m.small + ' too small' : ''],
    ['Typing doesn’t zoom the screen', !m.zoom, m.zoom ? m.zoom + ' fields with small text' : ''],
    ['Icon at store size, 1024 px', w >= 1024, w ? 'now ' + w + ' px' : 'no icon']
  ].map(([t, ok, why]) => a.covered?.[t] ? { t, ok: true, why: a.covered[t] } : { t, ok, why: ok ? '' : why });
}

async function bugs() {
  const tok = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY, by = {}; if (!tok || !repo) return null;
  for (let page = 1; page < 6; page++) {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${page}`, { headers: { authorization: 'Bearer ' + tok, accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('issues HTTP ' + r.status);
    const l = await r.json();
    for (const i of l) { if (i.pull_request) continue; for (const x of i.labels) { const m = /^app:(.+)$/.exec(x.name); if (m) (by[m[1]] ||= []).push({ n: i.number, t: i.title, open: i.state === 'open', at: i.created_at, done: i.closed_at, url: i.html_url, idea: i.labels.some(y => y.name === 'idea') }); } }
    if (l.length < 100) break;
  }
  return by;
}

(async () => {
  fs.mkdirSync(out + '/shots', { recursive: true });
  let old = {}; try { old = JSON.parse(fs.readFileSync(out + '/data.json', 'utf8')).apps || {}; } catch {}
  const B = await bugs().catch(e => (console.log(e.message), null)), D = { updated: new Date().toISOString(), commit: git('rev-parse', '--short', 'HEAD'), apps: {} };
  await new Promise(r => server.listen(8123, '127.0.0.1', r));
  const browser = await pw[process.env.BROWSER || 'webkit'].launch();
  for (const a of R.apps) {
    const o = old[a.id] || {}, d = D.apps[a.id] = { bugs: B ? B[a.id] || [] : o.bugs || [] };
    if (!a.paths) continue;
    const log = git('log', '--format=%h%x1f%cI%x1f%s', '--', ...a.paths).split('\n').filter(Boolean).map(l => l.split('\x1f'));
    d.build = log.length; d.at = log[0]?.[1]; d.hash = log[0]?.[0]; d.log = log.slice(0, 15).map(([h, t, s]) => [t, s, h]);
    try { d.checks = await test(browser, a); d.tested = D.updated; } catch (e) { d.checks = [{ t: 'Opens with no errors', ok: false, why: e.message.split('\n')[0].slice(0, 160) }]; }
    console.log(`${a.name} · build ${d.build}\n` + d.checks.map(c => '  ' + (c.ok ? 'ok   ' : 'FAIL ') + c.t + (c.why ? ' · ' + c.why : '')).join('\n'));
  }
  await browser.close(); server.close();
  fs.writeFileSync(out + '/data.json', JSON.stringify(D));
})().catch(e => { console.error(e); process.exit(1); });
