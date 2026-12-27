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
// 自動練功：node tools/grindtest.mjs [截圖資料夾]
await page.goto('http://local.test/index.html', { waitUntil: 'load' }); await wait(2500);
await press('z'); await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { const G = WL.G; ['zhuge','liubei','guanyu','zhangfei'].forEach(i => G.join(i, 6)); G.healAll(); G.flags.lz_done = 1; G.items.salve = 3; window._p = WL.field.enter('world', 22, 11, 0); });
await until(() => WL.G.map === 'world' && !WL.field.lock, 15000, null); await wait(800);
for (let i = 0; i < 20 && await ev(() => WL.ui.busy()); i++) { await press('z'); await wait(300); }
// 從選單開始
await press('x'); await wait(400);
const idx = await ev(() => [...document.querySelectorAll('.mainmenu .item, .mainmenu li, .mainmenu > div')].findIndex(e => e.textContent.includes('自動練功')));
await press('ArrowDown', 6); await press('z'); await wait(300); await press('z'); await wait(500);
ok(await ev(() => WL.field.grinding === true && !!document.getElementById('grindbar')), 'grind started from the menu');
const t0 = Date.now();
while (Date.now() - t0 < 150000 && await ev(() => WL.field.grinding && (document.getElementById('grindbar') || {}).textContent.match(/戰鬥 (\d+)/)[1] < 3)) await wait(500);
await shot('grind-bar');
const n = await ev(() => +(document.getElementById('grindbar') || { textContent: '戰鬥 0' }).textContent.match(/戰鬥 (\d+)/)[1]);
ok(n >= 3, 'fought ' + n + ' battles by itself without any key presses');
ok(await ev(() => Math.abs(WL.field.pos.x - 22) <= 4 && Math.abs(WL.field.pos.y - 11) <= 4 && WL.G.map === 'world'), 'stayed near the start point');
// 按鍵停止
await until(() => WL.mode === WL.field && !WL.field.lock, 60000, null);
await press('ArrowLeft');
await until(() => !WL.field.grinding && WL.ui.busy(), 60000, null);
await wait(2500); await shot('grind-stop');
const msg = await ev(() => (document.querySelector('.dlg .txt') || {}).textContent || '');
ok(!(await ev(() => WL.field.grinding || WL.battle.autoplay)) && msg.includes('戰鬥'), 'a key press stops it with a summary: ' + msg.replace(/\n/g, ' '));
await press('z'); await wait(400);
// 沒藥、兵力不足時自己停
await ev(() => { const G = WL.G; G.items.salve = 0; G.party.forEach(id => G.mem[id].troops = Math.ceil(G.maxT(id) * .31)); WL.field.grindStart(); });
await until(() => !WL.field.grinding, 150000, null);
await until(() => WL.ui.busy(), 20000, null);
await wait(2500); const msg2 = await ev(() => (document.querySelector('.dlg .txt') || {}).textContent || '');
ok(/兵力不足|潰散|潰敗/.test(msg2), 'stops by itself when troops run low: ' + msg2.replace(/\n/g, ' '));
ok(errs.length === 0, 'no errors ' + errs.join('|'));
await b.close();
