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
// 原創支線「新野義勇」：node tools/legendtest.mjs [截圖資料夾]
await page.goto('http://local.test/index.html?fast', { waitUntil: 'load' }); await wait(2500);
await press('z'); await until(() => WL.mode === WL.field && !WL.ui.busy() && WL.field.lock === 0);
await ev(() => { window._say = []; const s0 = WL.ui.say; WL.ui.say = function (w, t) { window._say.push((w || '') + '：' + t); return s0.apply(this, arguments); };
  const G = WL.G; G.join('zhuge', 8); G.join('liubei', 8); G.join('guanyu', 8); G.join('zhangfei', 8); G.healAll(); G.flags.lz_intro = G.flags.lz_visit = G.flags.lz_done = 1; WL.battle.autoplay = true; });
const run = async (label, js, done, ms = 120000) => { await ev(js); const r = await until(done, ms); ok(r, label); return r; };
// 1. 新野：抵達時自動遇到沈烈，比試後加入
await ev(() => { window._p = WL.field.enter('xinye', 17, 26, 3); });
await until(() => WL.mode === WL.field && WL.G.map === 'xinye' && !WL.ui.busy(), 15000, null);
await ev(() => { window._w = WL.field.walkPlayer([3]); });
await until(() => WL.G.flags.sl_join && !WL.field.scripted && !WL.ui.busy() && WL.mode === WL.field, 120000);
ok(await ev(() => WL.G.party.includes('shenlie') && WL.G.mem.shenlie.lvl >= 8), 'arriving in 新野 meets 沈烈; after the sparring battle he joins at Lv' + await ev(() => WL.G.mem.shenlie && WL.G.mem.shenlie.lvl));
await shot('1-xinye');
// 2. 博望之後：大旗（新野讚賞）
await ev(() => { WL.G.join('zhaoyun', 8); WL.G.flags.xy_meet = WL.G.flags.bowang_done = 1; WL.G.party.push(WL.G.party.splice(WL.G.party.indexOf('shenlie'), 1)[0]); });
await ev(() => { window._p = WL.field.enter('xinye', 17, 26, 3); });
await until(() => WL.G.map === 'xinye' && !WL.ui.busy() && !WL.field.lock, 15000, null);
await ev(() => { window._w = WL.field.walkPlayer([3]); });
await until(() => WL.G.map === 'xinye_night' || (WL.G.flags.bw_praise && WL.ui.busy() === false && WL.mode === WL.field), 60000);
ok(await ev(() => window._say.some(t => t.includes('這面旗在哪裡'))), 'banner scene after 博望');
// 3. 火燒新野 → 漢水夜渡
await until(() => WL.G.flags.sl_ferry && !WL.field.scripted && WL.G.map === 'world' && !WL.ui.busy(), 240000);
ok(await ev(() => WL.G.flags.xy_fire && WL.G.flags.sl_ferry && window._say.some(t => t.includes('最後一個安穩的夜晚') || t.includes('活著守住大家'))), 'night ferry battle + campfire talk');
await shot('3-ferry');
// 4. 長坂坡：斷後 → 最後一戰 → 橋邊
await ev(() => { WL.G.flags.xiang_seen = 1; window._p = WL.field.enter('changban', 1, 13, 2); });
await until(() => WL.G.map === 'changban' && !WL.ui.busy(), 15000, null);
await ev(() => { window._w = WL.field.walkPlayer([2]); });
await until(() => WL.G.flags.cb_solo && !WL.ui.busy() && !WL.field.scripted, 60000);
ok(await ev(() => WL.G.flags.sl_rear && !WL.G.party.includes('shenlie') && WL.G.party.join() === 'zhaoyun'), '沈烈 stays behind as rearguard; 趙雲 goes alone');
ok(await ev(() => WL.field.map.events.find(e => e.id === 'bridge').cond() === false), 'bridge is locked until the last stand');
await ev(() => { WL.G.flags.cb_gan = WL.G.flags.cb_found = 1; window._p = WL.story.sceneLastStand(); });
await until(() => WL.G.flags.sl_dead && !WL.field.scripted && !WL.ui.busy(), 180000);
ok(await ev(() => window._say.some(t => t.includes('我……守住了吧'))), 'last stand: 閻崇 defeated, 沈烈 dies');
await shot('4-laststand');
await ev(() => { WL.field.teleport(33, 12, 2); window._w = WL.field.walkPlayer([2]); });
await until(() => WL.G.flags.cb_done && WL.G.map === 'world' && !WL.ui.busy(), 240000);
ok(await ev(() => WL.G.flags.sl_grief && WL.G.items.w_lie === 1 && !WL.G.party.includes('shenlie') && WL.G.party.includes('zhuge')), 'bridge grief scene; 烈魂槍 received; party restored without 沈烈: ' + await ev(() => WL.G.party.join()));
// 5. 江夏：義勇重建
await ev(() => { WL.field.teleport(44, 31, 0); window._w = WL.field.walkPlayer([0]); });
await until(() => WL.G.flags.jx_end && !WL.ui.busy() && WL.G.chapter === 2, 120000);
ok(await ev(() => window._say.some(t => t.includes('興復漢室')) && window._say.some(t => t.includes('是「烈」'))), 'uplifting finale in 江夏, then chapter end');
await shot('5-end');
ok(errs.length === 0, 'no errors ' + errs.slice(0, 3).join(' | '));
await b.close();
