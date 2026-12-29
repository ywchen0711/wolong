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
const ev = (f, ...a) => page.evaluate(f, ...a);
page.setDefaultTimeout(0);
// 第二章劇情全程：從第一章結束的狀態開始，依序跑每一段劇情（自動戰鬥、自動選答），檢查旗標與戰鬥結果：node tools/ch2test.mjs [截圖資料夾]
await page.goto('http://local.test/index.html?fast&notitle', { waitUntil: 'load' }); await wait(2000);
const lv = Number(process.argv[3] || 10);
await ev((lv) => {
  const G = WL.G; G.reset();
  ['zhuge', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun'].forEach(id => G.join(id, id === 'zhuge' ? lv + 1 : lv));
  G.join('shenlie', lv); G.leave('shenlie');
  for (const k of ['lz_intro', 'lz_visit', 'lz_done', 'xy_meet', 'sl_join', 'bw_trap', 'bowang_done', 'bw_praise', 'xy_fire', 'xiang_seen', 'cb_gan', 'cb_solo', 'cb_found', 'sl_rear', 'sl_dead', 'sl_grief', 'cb_done', 'jx_end']) G.flags[k] = 1;
  G.items = { salve2: 6, ration: 2, incense: 2, book: 3 }; G.gold = 800;
  WL.battle.autoplay = true; WL.ui.autoAdv = true;
  // 自動選答：選最長的選項（劇情裡正確或關鍵的答案都比較長）；祭風選東南
  WL.ui.choose = async (who, text, opts) => { let k = opts.findIndex(o => o === '東南'); if (k < 0) { k = 0; opts.forEach((o, i) => { if (o.length > opts[k].length) k = i; }); } return k; };
  window._log = [];
}, lv);
await ev(() => WL.field.enter('world', 44, 31, 3));
await wait(1500);
const step = async (name, fn, flagName, ms = 240000) => {
  const t0 = Date.now();
  await ev((src) => { window._c2err = null; window._c2run = 1; Promise.resolve((0, eval)('(' + src + ')')()).catch(e => window._c2err = String(e.stack || e)).finally(() => window._c2run = 0); }, fn.toString()).catch(e => console.log('ERR in', name, e.message));
  await wait(800);
  const t1 = Date.now(); while (Date.now() - t1 < ms) { if (await ev(() => !window._c2run && !WL.field.scripted)) break; await wait(300); }
  const er = await ev(() => window._c2err); if (er) console.log('ERR in', name, er);
  const lost = await ev(() => WL.battle.losses || 0); if (lost) console.log('  losses so far:', lost);
  const okf = flagName ? await ev((f) => !!WL.G.flags[f], flagName) : true;
  ok(okf, `${name} → ${flagName || ''} (${((Date.now() - t0) / 1000).toFixed(0)}s) map=${await ev(() => WL.G.map)} party=${await ev(() => WL.G.party.map(id => id + ':' + WL.G.mem[id].lvl).join(','))}`);
};
await step('魯肅來訪', () => WL.ch2.fromJiangxia(), 'c2_start');
if (shots) await page.screenshot({ path: path.join(shots, 'c2-jiangdong.png') });
await step('柴桑', async () => { await WL.field.enter('chaisang', 17, 9, 3); await WL.ch2.sceneHall(); }, 'c2_zhouyu');
await step('甘寧', async () => { await WL.field.enter('sanjiang', 17, 16, 3); await WL.ch2.sceneGanning(); }, 'c2_spar');
await step('群英會', () => WL.ch2.sceneJianggan(), 'c2_vow');
await step('草船借箭', () => WL.ch2.sceneArrows(), 'c2_arrows');
await step('苦肉計', () => WL.ch2.sceneKurou(), 'c2_kurou');
await step('連環計', () => WL.ch2.scenePangtong(), 'c2_lianhuan');
await step('周瑜病', () => WL.ch2.sceneIll(), 'c2_ill');
await step('借東風', async () => { await WL.field.enter('nanping', 14, 9, 3); await WL.ch2.sceneWind(); }, 'c2_wind');
await step('脫身＋火燒赤壁', () => WL.ch2.sceneEscape(), 'c2_fire', 400000);
await step('烏林伏兵', async () => { await WL.field.enter('wulin', 30, 10, 1); await WL.ch2.sceneAmbush(); }, null);
await step('烏林決戰', () => WL.ch2.sceneWulinBoss(), 'c2_wulin');
await step('華容道', () => WL.ch2.sceneHuarong(), 'c2_end', 400000);
ok(await ev(() => WL.G.chapter === 3), 'chapter 3');
ok(await ev(() => ['zhuge', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun'].every(id => WL.G.party.includes(id)) && !WL.G.party.includes('lusu')), 'party restored: ' + await ev(() => WL.G.party.join()));
console.log('battles:', JSON.stringify(await ev(() => (WL.battle.log || []).map(l => l.foes + ' ' + l.result + ' r' + l.round))));
console.log('losses:', await ev(() => WL.battle.losses || 0));
ok(!errs.length, 'no errors ' + errs.slice(0, 4).join(' | '));
await b.close();
