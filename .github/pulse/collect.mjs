// Refreshes pulse-data.json from the public YouTube and TikTok pages. No keys, no sign-in.
// node collect.mjs <in.json> <out dir>   — anything that can't be read keeps its last known value.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const num = s => { const m = /([\d.,]+)\s*([KMB])?/i.exec(s || ''); if (!m) return null; const k = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()]; return k ? Math.round(parseFloat(m[1].replace(/,/g, '')) * k) : parseInt(m[1].replace(/[.,]/g, ''), 10); };
const day = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
const walk = (o, f) => { if (!o || typeof o !== 'object') return; if (f(o) === true) return true; for (const k in o) if (walk(o[k], f)) return true; };

async function api(ep, body) {
  const r = await fetch('https://www.youtube.com/youtubei/v1/' + ep + '?prettyPrint=false', {
    method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA },
    body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: '2.20261222.00.00', hl: 'en', gl: 'US' } }, ...body })
  });
  if (!r.ok) throw new Error(ep + ' HTTP ' + r.status);
  return r.text();
}

export function parseWatch(text) {
  const j = JSON.parse(text), o = { title: null, views: null, likes: 0, token: null };
  walk(j, x => {
    if (x.videoPrimaryInfoRenderer && !o.title) o.title = (x.videoPrimaryInfoRenderer.title?.runs || []).map(r => r.text).join('');
    if (x.videoViewCountRenderer && o.views == null) { const s = x.videoViewCountRenderer.viewCount?.simpleText || ''; o.views = /^no views/i.test(s) ? 0 : num(s); }
    if (x.sectionIdentifier === 'comment-item-section' && !o.token) o.token = (/"token":"([^"]+)"/.exec(JSON.stringify(x)) || [])[1] || null;
  });
  const l = /like this video along with ([\d.,]+[KMB]?) other/i.exec(text); if (l) o.likes = num(l[1]);
  return o;
}
export function parseComments(text, now = Date.now()) {
  const U = { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5, week: 6048e5, month: 2592e6, year: 31536e6 };
  const ago = w => { const m = /(\d+)\s+(second|minute|hour|day|week|month|year)/.exec(w || ''); return new Date(now - (m ? m[1] * U[m[2]] : 0)).toISOString(); };
  const n = /"countText":\{"runs":\[\{"text":"([^"]+)"/.exec(text), list = [];
  walk(JSON.parse(text), x => { const c = x.commentEntityPayload; if (c?.properties?.commentId) list.push({ id: c.properties.commentId, by: c.author?.displayName || '', x: c.properties.content?.content || '', p: ago(c.properties.publishedTime), l: num(c.toolbar?.likeCountNotliked) || 0, r: num(c.toolbar?.replyCount) || 0 }); });
  return { n: n ? num(n[1]) : null, list };
}

async function youtube(a, D) {
  const home = await api('browse', { browseId: a.cid });
  const subs = num((/"content":"([^"]+?) subscribers?"/.exec(home) || [])[1]);
  const av = /https:\/\/yt3\.(?:ggpht|googleusercontent)\.com\/[^"=\\]+/.exec(home);
  const pl = await api('browse', { browseId: 'VLUU' + a.cid.slice(2) });
  const ids = [...new Set([...pl.matchAll(/"videoId":"([\w-]{11})"/g)].map(m => m[1]))];
  const len = [...pl.matchAll(/"text":"(\d+:\d\d(?::\d\d)?)"/g)].map(m => m[1].split(':').reduce((s, x) => s * 60 + +x, 0));
  if (!ids.length) throw new Error('no videos found');
  const dates = {};
  try { const rss = await (await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + a.cid)).text(); for (const m of rss.matchAll(/<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<published>([^<]+)</g)) dates[m[1]] = new Date(m[2]).toISOString(); } catch {}
  const old = new Map(D.videos.filter(v => v.a === a.id).map(v => [v.id, v])), seen = new Map(D.comments.map(c => [c.id, c]));
  let failed = 0;
  const one = async (id, i) => {
    const v = old.get(id) || { a: a.id, id, t: '', p: dates[id] || new Date().toISOString(), d: null, v: 0, c: 0, l: 0 };
    try {
      const w = parseWatch(await api('next', { videoId: id }));
      if (w.views == null) throw new Error('no view count');
      v.v = Math.max(w.views, v.v || 0); v.l = w.likes; if (w.title) v.t = w.title;
      if (w.token) { const c = parseComments(await api('next', { continuation: w.token })); if (c.n != null) v.c = c.n; for (const x of c.list) { const o = seen.get(x.id); seen.set(x.id, { a: a.id, v: id, ...x, p: o ? o.p : x.p }); } }
    } catch (e) { failed++; console.log('  ' + id + ': ' + e.message); }
    if (dates[id]) v.p = dates[id];
    if (len.length === ids.length) v.d = len[i];
    old.set(id, v);
  };
  for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map((id, k) => one(id, i + k)));
  if (failed > ids.length / 2) throw new Error(failed + ' of ' + ids.length + ' videos unreadable');
  if (ids.length < 100) for (const id of [...old.keys()]) if (!ids.includes(id)) old.delete(id);   // taken down or made private
  const mine = [...old.values()];
  D.videos = D.videos.filter(v => v.a !== a.id).concat(mine);
  D.comments = [...seen.values()].filter(c => c.a !== a.id || old.has(c.v));
  if (subs != null) a.subs = subs;
  if (av) a.avatar = av[0] + '=s160';
  a.views = sum(mine, 'v'); a.comments = sum(mine, 'c'); a.likes = sum(mine, 'l'); a.count = mine.length;
  a.at = new Date().toISOString();
}
const sum = (l, k) => l.reduce((s, v) => s + (v[k] || 0), 0);

async function tiktok(a, D, out) {
  const url = 'https://www.tiktok.com/' + a.handle;
  const html = await (await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } })).text();
  const s = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  const st = s && JSON.parse(s[1]).__DEFAULT_SCOPE__?.['webapp.user-detail']?.userInfo?.statsV2;
  if (st?.followerCount != null) { a.subs = +st.followerCount; a.likes = +st.heartCount; a.at = new Date().toISOString(); } else console.log('  profile numbers not in the page');
  let list = [];
  try { list = (JSON.parse(execFileSync('yt-dlp', ['--flat-playlist', '-J', '--no-warnings', url], { maxBuffer: 1 << 28, timeout: 240000, encoding: 'utf8' })).entries || []).filter(e => e && e.id && e.view_count != null); }
  catch (e) { console.log('  video list: ' + String(e.stderr || e.message).slice(0, 300)); }
  if (!list.length) return;
  const old = new Map(D.videos.filter(v => v.a === a.id).map(v => [v.id, v]));
  for (const e of list) {
    const v = old.get(e.id) || { a: a.id, id: e.id, t: '', p: new Date((e.timestamp || Date.now() / 1000) * 1000).toISOString(), d: e.duration || null, v: 0, c: 0, l: 0 };
    const t = String(e.description || e.title || '').replace(/#\S+/g, '').replace(/\s+/g, ' ').trim();
    if (!v.t) v.t = (t || String(e.description || e.title || 'TikTok')).slice(0, 110);
    v.v = Math.max(e.view_count, v.v || 0); v.c = e.comment_count ?? v.c; v.l = e.like_count ?? v.l;
    const pic = (e.thumbnails || []).find(x => x.id === 'cover') || (e.thumbnails || [])[0];
    if (v.s == null && !v.th && pic?.url) try {
      const f = 'pulse-tt/' + e.id + '.jpg';
      if (!existsSync(out + '/' + f)) { const r = await fetch(pic.url, { headers: { 'user-agent': UA } }); if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error('HTTP ' + r.status); mkdirSync(out + '/pulse-tt', { recursive: true }); writeFileSync(out + '/' + f, Buffer.from(await r.arrayBuffer())); }
      v.th = f;
    } catch (x) { console.log('  cover ' + e.id + ': ' + x.message); }
    old.set(e.id, v);
  }
  const mine = [...old.values()];
  D.videos = D.videos.filter(v => v.a !== a.id).concat(mine);
  a.views = sum(mine, 'v'); a.comments = sum(mine, 'c'); a.count = mine.length; a.at = new Date().toISOString();
}

export async function run(D, out) {
  const before = day(Date.parse(D.updated)), today = day(), ok = [];
  if (before !== today) D.base = { at: D.updated, v: Object.fromEntries(D.videos.map(v => [v.a + v.id, v.v])) };   // "gained since" starts from the last look on an earlier day
  for (const a of D.accounts) {
    try { const was = a.at; await (a.platform === 'tiktok' ? tiktok(a, D, out) : youtube(a, D)); if (a.at !== was) { ok.push(a.id); (D.history[a.id] ||= {})[today] = [a.subs, a.views, a.comments, a.likes]; } console.log(a.name, [a.subs, a.views, a.comments, a.likes, a.count].join(' / ')); }
    catch (e) { console.log(a.name + ' NOT refreshed: ' + e.message); }
  }
  if (!ok.length) throw new Error('nothing could be refreshed');
  D.videos.sort((x, y) => y.p.localeCompare(x.p));
  D.comments = D.comments.sort((x, y) => y.p.localeCompare(x.p)).slice(0, 300);
  D.updated = new Date().toISOString();
  return ok;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [, , input, out] = process.argv;
  const D = JSON.parse(readFileSync(input, 'utf8'));
  const ok = await run(D, out);
  writeFileSync(out + '/pulse-data.json', JSON.stringify(D));
  console.log('refreshed: ' + ok.join(', '));
}
