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
// 第三章劇情全程：從第二章結束的狀態開始（自動戰鬥、自動選答）：node tools/ch3test.mjs [截圖資料夾] [等級]
await page.goto('http://local.test/index.html?fast&notitle', { waitUntil: 'load' }); await wait(2000);
const lv = Number(process.argv[3] || 12);
await ev((lv) => {
  const G = WL.G; G.reset();
  ['zhuge', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun'].forEach(id => G.join(id, id === 'zhuge' ? lv + 1 : lv));
  G.join('shenlie', lv); G.leave('shenlie');
  for (const k of ['lz_intro', 'lz_visit', 'lz_done', 'xy_meet', 'sl_join', 'bw_trap', 'bowang_done', 'bw_praise', 'xy_fire', 'xiang_seen', 'cb_gan', 'cb_solo', 'cb_found', 'sl_rear', 'sl_dead', 'sl_grief', 'cb_done', 'jx_end']) G.flags[k] = 1;
  for (const k of ['c2_start', 'c2_hall', 'c2_zhouyu', 'c2_jianggan', 'c2_vow', 'c2_arrows', 'c2_kurou', 'c2_lianhuan', 'c2_ill', 'c2_wind', 'c2_escape', 'c2_fire', 'c2_wulin', 'c2_huarong', 'c2_end']) G.flags[k] = 1;
  G.chapter = 3; G.items = { salve2: 6, ration: 2, incense: 2, book: 3 }; G.gold = 1500;
  WL.battle.autoplay = true; WL.ui.autoAdv = true;
  WL.ui.choose = async (who, text, opts) => 0;
}, lv);
await ev(() => WL.field.enter('jiangdong', 6, 25, 0));
await wait(1500);
const step = async (name, fn, flagName, ms = 400000) => {
  const t0 = Date.now();
  await ev((src) => { window._c2err = null; window._c2run = 1; Promise.resolve((0, eval)('(' + src + ')')()).catch(e => window._c2err = String(e.stack || e)).finally(() => window._c2run = 0); }, fn.toString()).catch(e => console.log('ERR in', name, e.message));
  await wait(800);
  const t1 = Date.now(); while (Date.now() - t1 < ms) { if (await ev(() => !window._c2run && !WL.field.scripted)) break; await wait(300); }
  const er = await ev(() => window._c2err); if (er) console.log('ERR in', name, er);
  const lost = await ev(() => WL.battle.losses || 0); if (lost) console.log('  losses so far:', lost);
  const okf = flagName ? await ev((f) => !!WL.G.flags[f], flagName) : true;
  ok(okf, `${name} → ${flagName || ''} (${((Date.now() - t0) / 1000).toFixed(0)}s) map=${await ev(() => WL.G.map)} party=${await ev(() => WL.G.party.map(id => id + ':' + WL.G.mem[id].lvl).join(','))}`);
};
await step('出發', () => WL.ch3.sceneStart(), 'c3_start');
await step('馬良', () => WL.ch3.sceneMaliang(), 'c3_maliang');
await step('零陵', async () => { await WL.field.enter('jingnan', 14, 29, 3); await WL.ch3.conquer('lingling'); }, 'c3_lingling');
if (shots) await page.screenshot({ path: path.join(shots, 'c3-jingnan.png') });
await step('桂陽', async () => { await WL.field.enter('jingnan', 40, 29, 3); await WL.ch3.conquer('guiyang'); }, 'c3_guiyang');
await step('武陵', async () => { await WL.field.enter('jingnan', 6, 14, 3); await WL.ch3.conquer('wuling'); }, 'c3_wuling');
await step('長沙', async () => { await WL.field.enter('jingnan', 40, 11, 3); await WL.ch3.conquer('changsha'); }, 'c3_changsha');
await step('瘴氣村', async () => { await WL.field.enter('jingnan', 24, 24, 0); await WL.ch3.sceneMiasma(); }, 'c3_miasma');
await step('終章', async () => { await WL.field.enter('youjiang', 15, 11, 0); await WL.ch3.sceneEnding(); }, 'c3_end');
ok(await ev(() => WL.G.chapter === 4), 'chapter 4');
ok(await ev(() => ['zhuge', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'maliang', 'huangzhong', 'weiyan'].every(id => WL.G.party.includes(id))), 'party: ' + await ev(() => WL.G.party.join()));
console.log('battles:', JSON.stringify(await ev(() => (WL.battle.log || []).map(l => l.foes + ' ' + l.result + ' r' + l.round))));
console.log('losses:', await ev(() => WL.battle.losses || 0));
ok(!errs.length, 'no errors ' + errs.slice(0, 4).join(' | '));
await b.close();
