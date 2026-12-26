// 大廳縮圖：node tools/thumb.mjs out.jpg
import { createRequire } from 'module';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core'); const fs = require('fs'), path = require('path');
const root = 'C:/pixellab/wolong';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await b.newPage(); await page.setViewport({ width: 960, height: 540 });
await page.setRequestInterception(true);
page.on('request', r => { const u = new URL(r.url()); if (u.host !== 'local.test') return r.abort(); const f = path.join(root, decodeURIComponent(u.pathname));
  r.respond({ status: fs.existsSync(f) ? 200 : 404, contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
const wait = ms => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/index.html?notitle', { waitUntil: 'load' }); await wait(1200);
await page.evaluate(async () => {
  const G = WL.G; G.reset(); G.join('zhuge', 3);
  Object.assign(G.flags, { lz_intro: 1, lz_visit: 1, lz_done: 1 });
  await WL.field.enter('longzhong', 12, 6, 0, { quiet: true, lead: 'zhuge', noFade: true });
  WL.core.post.fade = 0;
  WL.field.addNpc({ id: 'liubei', look: WL.data.LOOK.liubei, x: 12, y: 8, dir: 3 });
  WL.field.addNpc({ id: 'guanyu', look: WL.data.LOOK.guanyu, x: 11, y: 9, dir: 3 });
  WL.field.addNpc({ id: 'zhangfei', look: WL.data.LOOK.zhangfei, x: 13, y: 9, dir: 3 });
  document.getElementById('keys').style.display = 'none';
  const t = document.createElement('div'); t.className = 'logo'; t.style.top = '4vh'; t.innerHTML = '<div class="t1" style="font-size:64px">臥龍行</div><div class="t2">― 星落荊襄 ―</div>'; document.getElementById('ui').appendChild(t);
});
await wait(2500);
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 88 });
await b.close();
