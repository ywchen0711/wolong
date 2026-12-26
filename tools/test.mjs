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
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' });
await wait(2500);
await shot('01-title');
ok(await ev(() => !!document.querySelector('.titlemenu')), 'title menu shown');
// 開始新遊戲：一直按確定直到能走動
const press = async (k, n = 1, gap = 60) => { for (let i = 0; i < n; i++) { await page.keyboard.down(k); await wait(30); await page.keyboard.up(k); await wait(gap); } };
const until = async (fn, ms = 20000, key = 'z') => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(fn)) return true; if (key) await press(key, 1, 80); else await wait(100); } return false; };
await press('z');
ok(await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0), 'entered 隆中');
await wait(800); await shot('02-longzhong');
console.log('pos', await ev(() => [WL.G.x, WL.G.y, WL.G.map]));
// 交談：往右轉面向諸葛均（他在 14,5；玩家在 12,6）
await ev(() => { WL.field.teleport(13, 5, 2); });
await press('z'); await wait(300);
for (let i = 0; i < 30 && await ev(() => WL.ui.busy() || WL.field.lock > 0); i++) { await press('z', 1, 30); await wait(150); }
await wait(400);
// 走下去觸發來訪
await ev(() => WL.field.teleport(12, 14, 0));
await page.keyboard.down('ArrowDown'); await wait(300); await page.keyboard.up('ArrowDown');
ok(await until(() => WL.mode && WL.mode !== WL.field, 30000), 'visit scene -> battle starts');
await wait(600); await shot('03-battle');
// 戰鬥：選總攻
const fightAuto = async () => {
  for (let i = 0; i < 400; i++) {
    const st = await ev(() => ({ field: WL.mode === WL.field, cmd: !!document.querySelector('.bcmd'), rows: [...document.querySelectorAll('.bcmd .row')].map(r => r.textContent) }));
    if (st.field) return true;
    if (st.cmd && st.rows[1] && st.rows[1].startsWith('總攻')) { await press('ArrowDown'); await press('z'); }
    else await press('z', 1, 50);
  }
  return false;
};
ok(await fightAuto(), 'battle finished');
ok(await until(() => WL.G.flags.lz_done && !WL.ui.busy() && WL.field.lock === 0 && !WL.field.scripted, 30000), 'lz_done');
console.log('party', await ev(() => WL.G.party.map(id => id + ':' + WL.G.mem[id].lvl + ':' + WL.G.mem[id].troops)));
await shot('04-after');
ok(errs.length === 0, 'no errors ' + errs.slice(0, 5).join(' | '));
await b.close();
