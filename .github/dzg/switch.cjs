// Puts what is in next/ in the place of the live site, in one step. Run it from the root of the repo:
//   node .github/dzg/switch.cjs        says what it would do and changes nothing
//   node .github/dzg/switch.cjs --go   does it. It does not commit or push: look at `git diff` first
// Nothing is thrown away: what stops being used goes to ../_to_delete/, beside the repo.
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
const BASE = 'dc2dc76', go = process.argv.includes('--go');   // BASE = the live version that the copies in next/ were made from
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim(), has = f => fs.existsSync(f), read = f => fs.readFileSync(f, 'utf8'), stop = t => { console.error(t); process.exit(1); };
if (!has('next/home.js') || !has('dzg/apps.json')) stop('There is no next/ here. Run it from the root of the repo.');

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
// the live site has its own manifest, and México in next/ is only a copy for the preview: the real one gets the single line that lets its picture grow
const files = walk('next').map(f => f.slice(5)).filter(f => f !== 'app.webmanifest' && !f.startsWith('mexico/'));
const plain = t => t.replace(/<meta name="robots" content="noindex">\n/, ''), hidden = t => /<meta name="robots" content="noindex"/.test(t);
const want = f => { const b = fs.readFileSync('next/' + f); if (!f.endsWith('.html')) return b; const t = b.toString('utf8'); return Buffer.from(has(f) && hidden(read(f)) ? t : plain(t)); };   // a page is hidden from search engines only if it already was
const change = files.filter(f => !has(f) || !want(f).equals(fs.readFileSync(f))), apps = JSON.parse(read('dzg/apps.json')).apps.map(a => a.page).filter(p => files.includes(p));

// somebody improved an app, or the shared files, on the live site after the copies were made: bring that into next/ first
const moved = git('diff', '--name-only', BASE, '--', ...apps, 'nav.js', 'pull.js', 'sw.js', 'home.js', 'index.html', 'dzg/index.html').split('\n').filter(Boolean);
if (moved.length) stop('These changed on the live site after ' + BASE + ' and next/ does not know it:\n  ' + moved.join('\n  ') + '\nBring each change into next/, then write the new commit in BASE, in this file.');

const list = JSON.parse(read('dzg/apps.json')), motif = list.apps.find(a => a.id === 'motif'), old = '"next": "Save and reopen ideas, so nothing gets lost when you close it."', now = '"next": "Try it on a real iPhone, and open its MIDI file in Logic and in GarageBand."';
const lines = [['"The MIDI file opens in Logic or GarageBand"\n', '"The MIDI file opens in Logic or GarageBand",\n        "Your last melody is there when you open it again"\n'], [old, now]].filter(([a]) => read('dzg/apps.json').includes(a));
const sky = 'mexico/index.html', wait = ['s.src="../nav.js";document', 's.src="../nav.js";s.setAttribute("blocking","render");document'], grow = has(sky) && read(sky).includes(wait[0]);
if (has(sky) && !grow && !read(sky).includes(wait[1])) stop('México loads nav.js in another way now. Its tag needs blocking="render", or its picture does not grow the first time.');
console.log((go ? 'Writing' : 'Would write') + ' ' + change.length + ' files:\n  ' + change.join('\n  ') + (motif && lines.length ? '\n  dzg/apps.json (Motif already keeps your melody)' : '') + (grow ? '\n  mexico/index.html (nav.js before the first picture)' : '') + '\nOut of use: workshop.css, next/');
if (!go) return;

for (const f of change) { const b = want(f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); }
if (grow) fs.writeFileSync(sky, read(sky).replace(...wait));
fs.writeFileSync('dzg/apps.json', lines.reduce((t, [a, b]) => t.replace(a, b), read('dzg/apps.json')));
const away = path.resolve('..', '_to_delete', 'workshop-next-' + new Date().toISOString().slice(0, 19).replace(/:/g, '')); fs.mkdirSync(away, { recursive: true });
fs.renameSync('next', away + '/next'); if (has('workshop.css')) fs.renameSync('workshop.css', away + '/workshop.css');
// a phone that has the preview on its Home Screen ends up in the real one, and lets go of what it kept
const send = to => `<!DOCTYPE html><meta charset="UTF-8"><meta name="robots" content="noindex"><title>Workshop</title><script>location.replace('${to}' + location.hash)</script><a href="${to}">Workshop</a>\n`;
const quit = `self.addEventListener('install', () => self.skipWaiting());\nself.addEventListener('activate', e => e.waitUntil(self.registration.unregister()));\n`;
fs.mkdirSync('next/dzg', { recursive: true }); fs.writeFileSync('next/index.html', send('../')); fs.writeFileSync('next/sw.js', quit); fs.writeFileSync('next/dzg/index.html', send('../../dzg/')); fs.writeFileSync('next/dzg/sw.js', quit);
execFileSync(process.execPath, ['home.js'], { stdio: 'inherit' });
console.log('Done. What was replaced is in ' + away + ' and in git. Look at it, then commit and push.');
