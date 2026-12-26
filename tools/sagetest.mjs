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
// 演義台詞與 AI 對話：node tools/sagetest.mjs
await press('z');
await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { window._say = []; const s0 = WL.ui.say; WL.ui.say = function (w, t) { window._say.push((w || '') + '：' + t); return s0.apply(this, arguments); }; });
// 一般戰鬥：開場喊話（內建）
await ev(() => { const G = WL.G; G.join('zhuge'); G.join('liubei', 2); G.join('guanyu', 2); G.join('zhangfei', 2); WL.battle.autoplay = true; window._b = WL.battle.run(['scout', 'scout'], { terrain: 'field', lvl: 1 }); });
await until(() => WL.mode !== WL.field, 10000, null);
const fin = await until(() => WL.mode === WL.field && !WL.ui.busy(), 60000);
const says = await ev(() => window._say);
const named = ['諸葛亮', '劉備', '關羽', '張飛'];
ok(fin && says.some(t => named.some(n => t.startsWith(n + '：'))), 'battle start quote: ' + says.filter(t => named.some(n => t.startsWith(n))).slice(0, 2).join(' / '));
// 軍議（內建）
await ev(() => { window._say = []; window._c = WL.sage.council('zhangfei'); });
await until(() => !WL.ui.busy(), 10000);
ok(await ev(() => window._say.some(t => t.startsWith('張飛：') && (t.includes('隆中') || t.includes('新野')))), 'council hint: ' + await ev(() => window._say.join(' / ')));
// 模擬 WebLLM：進場景就預先生成；用的時候不再呼叫模型
await ev(() => { localStorage.removeItem('wolong-lines'); window._calls = 0; const L = WL.llm; L.state = 'ready'; L.busy = false;
  L.engine = { chat: { completions: { create: async o => { window._calls++; window._prompt = o.messages; const u = o.messages[1].content; let c;
    if (u.includes('開戰前')) c = '諸葛亮：預備開戰甲\n劉備：預備開戰乙\n關羽：預備開戰丙\n張飛：預備開戰丁\n諸葛亮：預備開戰戊\n張飛：預備開戰己';
    else if (u.includes('打贏')) c = '諸葛亮：預備勝利甲\n劉備：預備勝利乙\n關羽：預備勝利丙\n張飛：預備勝利丁';
    else if (u.includes('軍議')) c = '張飛：預備軍議甲\n諸葛亮：翼德稍安\n---\n劉備：預備軍議乙\n---\n關羽：預備軍議丙\n---\n諸葛亮：預備軍議丁';
    else c = '農夫：預備閒談甲\n牧童：預備閒談乙\n老婦人：預備閒談丙\n老農：預備閒談丁';
    await new Promise(r => setTimeout(r, 300)); return { choices: [{ message: { content: c } }] }; } } } };
  WL.sage.prefetch(); });
await until(() => window._calls >= 4 && !WL.llm.busy, 20000, null);
const pre = await ev(() => ({ calls: window._calls, n: WL.sage.count(), sys: window._prompt[0].content }));
ok(pre.n >= 10 && pre.sys.includes('目前劇情') && pre.sys.includes('目前場景'), 'prefetched ' + pre.n + ' lines in ' + pre.calls + ' calls');
const c0 = await ev(() => window._calls);
await ev(() => { window._say = []; window._b = WL.battle.run(['bandit'], { terrain: 'field', lvl: 1 }); });
await until(() => WL.mode !== WL.field, 10000, null);
await until(() => WL.mode === WL.field && !WL.ui.busy(), 60000);
const bs = await ev(() => window._say.filter(t => t.includes('預備')));
ok(bs.some(t => t.includes('預備開戰')), 'battle uses prefetched line: ' + bs.join(' / '));
await ev(() => { window._say = []; window._c = WL.sage.council('zhangfei'); });
await until(() => !WL.ui.busy() && window._say.length, 10000);
ok(await ev(() => window._say.some(t => t.includes('預備軍議甲'))), 'council uses prefetched group: ' + await ev(() => window._say.join(' / ')));
await ev(() => { window._say = []; window._t = WL.field.talk(WL.field.npc('farmer')); });
await until(() => window._say.length >= 3 && !WL.ui.busy(), 15000);
ok(await ev(() => window._say.some(t => t.includes('預備閒談甲'))), 'villager uses prefetched line');
ok(await ev(() => typeof WL.sage.take('nope') === 'object'), 'take() is synchronous; background refills: ' + (await ev(() => window._calls) - c0));
ok(errs.length === 0, 'no errors ' + errs.slice(0, 5).join(' | '));
await b.close();
