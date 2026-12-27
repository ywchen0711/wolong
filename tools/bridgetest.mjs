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
// 長坂橋：真的走過去、手動按鍵打完，結束後畫面上不能殘留戰鬥指令
await page.goto('http://local.test/index.html', { waitUntil: 'load' }); await wait(2500);
await press('z'); await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { window._log = [];
  const b0 = WL.battle.run; WL.battle.run = function (en) { window._log.push('BATTLE ' + en.join(',') + ' lock=' + WL.field.lock); const r = b0.apply(this, arguments); r.then(x => window._log.push('END ' + x)); return r; };
  const G = WL.G; ['zhuge','liubei','guanyu','zhangfei','zhaoyun'].forEach(i => G.join(i, 12)); G.healAll();
  Object.assign(G.flags, { lz_done: 1, xy_meet: 1, bowang_done: 1, xy_fire: 1, xiang_seen: 1, 'ev:changban:start': 1, cb_solo: 1, cb_gan: 1, cb_found: 1, cb_party: 'zhuge,liubei,guanyu,zhangfei,zhaoyun' });
  G.party = ['zhaoyun']; window._p = WL.field.enter('changban', 32, 12, 2); });
await until(() => WL.G.map === 'changban' && !WL.field.lock, 15000, null); await wait(800);
await ev(() => { const e = WL.field.map.events.find(e => e.id === 'bridge'); const r0 = e.run; e.run = function () { window._log.push('BRIDGE pos=' + WL.field.pos.x + ',' + WL.field.pos.y + ' lock=' + WL.field.lock + ' ' + new Error().stack.split(String.fromCharCode(10)).slice(2, 5).join(' | ')); return r0.apply(this, arguments); }; });
for (let i = 0; i < 20 && await ev(() => WL.ui.busy()); i++) { await press('z'); await wait(300); }
await page.keyboard.down('ArrowRight'); await wait(900); await page.keyboard.up('ArrowRight');
// 一直按 Z（對話與戰鬥指令都用預設選項）直到回到大地圖
const t0 = Date.now();
while (Date.now() - t0 < 400000 && !(await ev(() => WL.G.flags.cb_done && WL.G.map === 'world' && WL.mode === WL.field && !WL.ui.busy() && !WL.field.lock))) await press('z', 1, 120);
await wait(1500);
await shot('bridge-after');
const st = await ev(() => ({ lock: WL.field.lock, scripted: WL.field.scripted, bcmd: document.querySelectorAll('.bcmd').length, lists: document.querySelectorAll('#ui > *').length, ui: [...document.querySelectorAll('#ui > *')].map(e => e.className + ':' + e.textContent.slice(0, 30)), mode: WL.mode === WL.field }));
console.log(JSON.stringify(st));
console.log((await ev(() => window._log)).join('\n'));
ok(st.bcmd === 0 && st.lock === 0 && st.mode, 'after the bridge battle: back on the world map, no battle menu left');
// 走幾步看看會不會冒出戰鬥
await page.keyboard.down('ArrowRight'); await wait(1500); await page.keyboard.up('ArrowRight'); await wait(800);
const st2 = await ev(() => ({ bcmd: document.querySelectorAll('.bcmd').length, mode: WL.mode === WL.field, pos: [WL.field.pos.x, WL.field.pos.y] }));
console.log(JSON.stringify(st2)); await shot('bridge-walk');
ok(errs.length === 0, 'no errors ' + errs.join('|'));
await b.close();
