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
// 長坂坡：從大地圖真的走進去，四處走動遇敵（測試會不會亂掉）
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' }); await wait(2500);
await press('z'); await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { window._log = []; let L = 0; Object.defineProperty(WL.field, 'lock', { get: () => L, set: v => { if (v < 0) window._log.push('NEG ' + new Error().stack.split(String.fromCharCode(10)).slice(1, 6).join(' | ')); L = v; } });
  const b0 = WL.battle.run; WL.battle.run = function (en) { window._log.push('BATTLE ' + en.join(',') + ' party=' + WL.G.party.join(',') + ' lock=' + WL.field.lock); const r = b0.apply(this, arguments); r.then(x => window._log.push('END ' + x + ' mode=' + (WL.mode === WL.field ? 'field' : 'other'))); return r; };
  const G = WL.G; ['zhuge','liubei','guanyu','zhangfei','zhaoyun','shenlie'].forEach(i => G.join(i, 9)); G.healAll();
  Object.assign(G.flags, { lz_done: 1, xy_meet: 1, bowang_done: 1, xy_fire: 1, sl_join: 1, sl_ferry: 1, xiang_seen: 1 }); WL.battle.autoplay = true;
  window._p = WL.field.enter('world', 18, 27, 0); });
await until(() => WL.G.map === 'world' && !WL.ui.busy() && !WL.field.lock, 15000, null);
await ev(() => WL.field.walkPlayer([0]));
await until(() => WL.G.map === 'changban' && !WL.field.lock && !WL.ui.busy(), 20000);
console.log('in changban', await ev(() => JSON.stringify([WL.field.pos.x, WL.field.pos.y, WL.G.party])));
const hold = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); };
for (let i = 0; i < 40; i++) {
  await hold(['ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowUp'][i % 4], 700);
  for (let j = 0; j < 60 && await ev(() => WL.ui.busy() || WL.field.lock || WL.mode !== WL.field); j++) await press('z', 1, 150);
  const st = await ev(() => JSON.stringify({ map: WL.G.map, pos: [WL.field.pos.x, WL.field.pos.y], lock: WL.field.lock, mode: WL.mode === WL.field ? 'field' : WL.mode === WL.battle ? 'battle' : 'other', busy: WL.ui.busy(), scene: WL.core.scene === WL.field.world.scene }));
  if (i % 5 === 0 || !st.includes('"lock":0')) console.log(i, st);
}
await shot('cb');
console.log((await ev(() => window._log)).join('\n'));
console.log('errs', errs.slice(0, 5));
await b.close();
