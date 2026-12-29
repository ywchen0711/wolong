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
const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
const ev = f => page.evaluate(f);
// 每張地圖：從入口用 F.blocked 做 BFS，檢查出口、事件、寶箱、NPC 都走得到：node tools/reach.mjs
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' }); await wait(2000);
const res = await page.evaluate(() => {
  const F = WL.field, M = WL.maps, out = [];
  const saveMap = F.map, saveN = F.npcs, saveFlags = Object.assign({}, WL.G.flags);
  Object.assign(WL.G.flags, { xy_fire: 1, cb_done: 1 });
  F.npcs = [];
  const entries = {};
  for (const id in M) for (const e of M[id].exits || []) if (e.to && M[e.to]) (entries[e.to] = entries[e.to] || []).push([e.tx, e.ty, id]);
  entries.longzhong = (entries.longzhong || []).concat([[12, 6, 'start']]);
  // 第二章：由劇情進入的地圖
  entries.jiangdong = (entries.jiangdong || []).concat([[6, 25, 'script'], [44, 20, 'script'], [8, 12, 'ferry']]); entries.huarong = [[1, 7, 'script']];
  entries.jingnan = [[14, 6, 'script']]; entries.nanxu = [[17, 23, 'script']]; entries.liulang = [[46, 7, 'script']]; entries.youjiang = (entries.youjiang || []).concat([[15, 14, 'script']]);
  for (const id in M) {
    const m = M[id]; if (!m.rows) continue;
    F.map = m; F.pos = { x: -9, y: -9 };
    const seen = new Set(), q = [];
    for (const [x, y] of entries[id] || []) { seen.add(x + ',' + y); q.push([x, y]); }
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; if (F.blocked(nx, ny, x, y, 'player')) { if ((m.exits || []).some(e => ny === e.y && nx >= e.x && nx < e.x + (e.w || 1))) seen.add(k); continue; } seen.add(k); q.push([nx, ny]); } }
    const near = (x, y, w = 1, h = 1) => { for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++) if (seen.has(xx + ',' + yy)) return true; return false; };
    const bad = [];
    for (const e of m.exits || []) if (!near(e.x, e.y, e.w || 1, 1)) bad.push('exit→' + e.to + '@' + e.x + ',' + e.y);
    for (const e of m.events || []) if (!near(e.x, e.y, e.w || 1, e.h || 1)) bad.push('event ' + e.id + '@' + e.x + ',' + e.y);
    for (const c of m.chests || []) if (!near(c.x, c.y)) bad.push('chest@' + c.x + ',' + c.y);
    for (const n of m.npcs || []) if (!near(n.x, n.y)) bad.push('npc ' + n.id + '@' + n.x + ',' + n.y);
    out.push({ id, n: seen.size, entries: (entries[id] || []).length, bad });
  }
  F.map = saveMap; F.npcs = saveN; WL.G.flags = saveFlags;
  return out;
});
for (const r of res) ok(!r.entries || r.bad.length === 0, r.id + ' reach ' + r.n + ' tiles' + (r.bad.length ? ' UNREACHABLE: ' + r.bad.join(', ') : '') + (r.entries ? '' : ' (no entries)'));
ok(errs.length === 0, 'no errors ' + errs.slice(0, 3).join(' | '));
await b.close();
