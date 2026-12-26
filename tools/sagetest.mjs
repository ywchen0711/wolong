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
// 模擬 WebLLM
await ev(() => { const L = WL.llm; L.state = 'ready'; L.busy = false; L.engine = { chat: { completions: { create: async o => { window._prompt = o.messages; return { choices: [{ message: { content: '張飛：先生，俺看那新野城牆該修修了！\n諸葛亮：（搖扇）翼德莫急，亮自有安排。' } }] }; } } } }; });
await ev(() => { window._say = []; window._c = WL.sage.council('zhangfei'); });
await until(() => !WL.ui.busy() && window._say.length, 10000);
const c2 = await ev(() => ({ say: window._say, sys: window._prompt && window._prompt[0].content }));
ok(c2.sys && c2.sys.includes('翼德') && c2.sys.includes('目前劇情'), 'prompt has persona + progress');
ok(c2.say.some(t => t.includes('新野城牆')), 'AI council shown: ' + c2.say.join(' / '));
// 村民閒談：AI 多一句
await ev(() => { WL.llm.engine.chat.completions.create = async () => ({ choices: [{ message: { content: '農夫：聽說曹兵又要南下，今年的麥子可別糟蹋了。' } }] }); window._say = []; const n = WL.field.npc('farmer'); window._t = WL.field.talk(n); });
await until(() => window._say.length >= 3 && !WL.ui.busy(), 15000);
ok(await ev(() => window._say.some(t => t.includes('今年的麥子可別糟蹋'))), 'villager AI line: ' + await ev(() => window._say.join(' / ')));
ok(errs.length === 0, 'no errors ' + errs.slice(0, 5).join(' | '));
await b.close();
