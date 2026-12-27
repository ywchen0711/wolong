// 瀏覽器測試：node tools/test.mjs [截圖資料夾] [步驟]
import { createRequire } from 'module';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const shots = process.argv[2]; const stage = process.argv[3] || 'all';
if (shots) fs.mkdirSync(shots, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage(); await page.setViewport({ width: 1280, height: 760 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setRequestInterception(true);
page.on('request', r => { const u = new URL(r.url()); if (u.host !== 'local.test') return r.abort(); const f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
  const ext = path.extname(f); r.respond({ status: fs.existsSync(f) ? 200 : 404, contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }[ext] || 'application/octet-stream', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
const wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'legend-' + n + '.png') }); };
const ev = f => page.evaluate(f);
const press = async (k, n = 1, gap = 60) => { for (let i = 0; i < n; i++) { await page.keyboard.down(k); await wait(30); await page.keyboard.up(k); await wait(gap); } };
const until = async (fn, ms = 30000, key = 'z') => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(fn)) return true; if (key) await press(key, 1, 70); else await wait(100); } return false; };
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' }); await wait(2500);
// 出城／進城過場：node tools/gateshot.mjs 資料夾
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' }); await wait(2500);
await press('z'); await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { const G = WL.G; ['zhuge','liubei','guanyu','zhangfei','zhaoyun'].forEach(i => G.join(i, 8)); Object.assign(G.flags, { lz_done: 1, xy_meet: 1, 'ev:xinye:arrive': 1, noEnc: 1 }); window._p = WL.field.enter('xinye', 17, 24, 0); });
await until(() => WL.G.map === 'xinye' && !WL.ui.busy() && !WL.field.lock, 15000, null);
// 出城：往南走到城門
const hold = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); };
await hold('ArrowDown', 1500);
for (let i = 0; i < 6; i++) { await wait(180); await shot('out' + i); }
await until(() => WL.G.map === 'world' && !WL.field.lock && !WL.ui.busy(), 10000, null);
ok(await ev(() => WL.G.map === 'world' && WL.field.pos.x === 24 && WL.field.pos.y === 7), 'left town, standing at the world map gate: ' + await ev(() => JSON.stringify([WL.field.pos.x, WL.field.pos.y])));
await wait(500); await shot('out-done'); await hold('ArrowDown', 700); await wait(400); await shot('out-walk'); await hold('ArrowUp', 700); await wait(300);
// 進城：往北走回新野
await hold('ArrowUp', 300);
for (let i = 0; i < 6; i++) { await wait(180); await shot('in' + i); }
await until(() => WL.G.map === 'xinye' && !WL.field.lock && !WL.ui.busy(), 10000, null);
ok(await ev(() => WL.G.map === 'xinye' && WL.field.pos.x === 17 && WL.field.pos.y >= 23 && WL.field.pos.y <= 25), 'entered town at the gate: ' + await ev(() => JSON.stringify([WL.field.pos.x, WL.field.pos.y])));
await wait(500); await shot('in-done');
ok(await ev(() => WL.field.followers.length === 4), 'followers walked in behind');
ok(errs.length === 0, 'no errors ' + errs.join('|'));
await b.close();
