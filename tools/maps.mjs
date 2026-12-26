// 每張地圖截圖：node tools/maps.mjs 資料夾
import { createRequire } from 'module';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const root = 'C:/pixellab/wolong'; const shots = process.argv[2]; fs.mkdirSync(shots, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await b.newPage(); await page.setViewport({ width: 1280, height: 760 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setRequestInterception(true);
page.on('request', r => { const u = new URL(r.url()); if (u.host !== 'local.test') return r.abort(); const f = path.join(root, decodeURIComponent(u.pathname));
  r.respond({ status: fs.existsSync(f) ? 200 : 404, contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
const wait = ms => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/index.html?fast&notitle', { waitUntil: 'load' });
await wait(1500);
const list = [['world', 24, 9], ['xinye', 17, 20], ['bowang', 20, 11], ['changban', 20, 12], ['longzhong', 12, 10]];
for (const [m, x, y] of list) {
  await page.evaluate(async (m, x, y) => {
    const G = WL.G; G.reset(); G.join('zhuge', 5); G.join('liubei', 5); G.join('guanyu', 5); G.join('zhangfei', 5); G.join('zhaoyun', 5);
    Object.assign(G.flags, { lz_intro: 1, lz_visit: 1, lz_done: 1, xy_meet: 1, 'ev:xinye:arrive': 1, 'ev:changban:start': 1 });
    WL.ui.closeAll(); await WL.field.enter(m, x, y, 0, { quiet: true });
  }, m, x, y);
  await wait(1500);
  await page.screenshot({ path: path.join(shots, 'map-' + m + '.png') });
}
// 戰鬥畫面
await page.evaluate(() => { WL.battle.run(['yujin', 'xiahoudun', 'lidian'], { terrain: 'fire', boss: 1, lvl: 3 }); });
await wait(2500); await page.keyboard.press('z'); await wait(600);
await page.screenshot({ path: path.join(shots, 'battle-fire.png') });
console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
await b.close();
