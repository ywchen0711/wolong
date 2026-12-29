// 地圖與劇情（第一章　臥龍出山）— 地圖配置與台詞皆為本作原創
(function () {
  const WL = window.WL; const D = WL.data, G = WL.G, U = WL.ui, C = WL.core;
  const F = () => WL.field;
  const L = D.LOOK, H = D.HEROES;
  const M = WL.maps = {};
  const say = (id, text) => U.say(H[id] ? H[id].name : (NAMES[id] || id), text, L[id] || null);
  const NAMES = { zhugejun: '諸葛均', farmer: '農夫', farmer2: '老黃', granny: '黃大娘', child: '牧童', merchant: '商人', smith: '鐵匠', inn: '客棧掌櫃', soldier: '士兵', liuqi: '劉琦', ladygan: '甘夫人', xiahoudun: '夏侯惇', yujin: '于禁', lidian: '李典', caoren: '曹仁', caohong: '曹洪', zhanghe: '張郃', caochun: '曹純', ahe: '阿禾', yanchong: '閻崇', bandit: '山賊', banditboss: '山賊頭目', narr: '' };
  const narr = t => U.narr(t);
  const flag = k => !!G.flags[k];
  const setf = k => { G.flags[k] = 1; };
  const sayE = (id, text) => U.say(NAMES[id] || D.ENEMIES[id] && D.ENEMIES[id].name, text, L[id]);

  // 地圖繪製小工具
  class Grid {
    constructor(w, h, ch) { this.w = w; this.h = h; this.r = [...Array(h)].map(() => Array(w).fill(ch || '.')); this.hr = [...Array(h)].map(() => Array(w).fill('0')); this.rng = WL.pix.rng(w * 977 + h); }
    in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    set(x, y, ch, hh) { if (!this.in(x, y)) return this; if (ch) this.r[y][x] = ch; if (hh != null) this.hr[y][x] = String(hh); return this; }
    fill(x0, y0, x1, y1, ch, hh) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, ch, hh); return this; }
    scatter(x0, y0, x1, y1, ch, p, on) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.in(x, y) && (!on || on.includes(this.r[y][x])) && this.rng() < p) this.r[y][x] = ch; return this; }
    line(pts, ch, wdt, hh) { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = 0; k <= n; k++) { const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); for (let dy = 0; dy < (wdt || 1); dy++) for (let dx = 0; dx < (wdt || 1); dx++) this.set(x + dx, y + dy, ch, hh); } } return this; }
    ellipse(cx, cy, rx, ry, ch, hh, p) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1 && (!p || this.rng() < p)) this.set(x, y, ch, typeof hh === 'function' ? hh(d) : hh); } return this; }
    done() { return { w: this.w, h: this.h, rows: this.r.map(r => r.join('')), hrows: this.hr.map(r => r.join('')) }; }
  }
  WL.Grid = Grid;

  // 城中補給（沒有城鎮地圖的城池）
  async function townMenu(name, shop) {
    for (;;) {
      const k = await U.list([{ label: '住宿', right: '30 金', sub: '恢復全軍兵力與策略點' }, { label: '商店' }, { label: '離開' }], { title: name, info: 1 });
      if (k === 0) { if (G.gold < 30) { await narr('軍資不足。'); continue; } G.gold -= 30; await C.fadeOut(.4); G.healAll(); WL.sfx.heal(); await C.fadeIn(.4); await narr('全軍休整完畢。'); }
      else if (k === 1) await WL.story.shop(shop);
      else return;
    }
  }

  // ════════════════ 隆中 ════════════════
  (function () {
    const g = new Grid(30, 24, '.');
    g.fill(0, 0, 29, 0, 'T').fill(29, 0, 29, 23, 'T');
    g.fill(0, 0, 4, 23, 'B').scatter(4, 1, 6, 22, 'B', .45);
    g.fill(3, 11, 6, 11, ':').set(2, 11, ':');
    g.fill(21, 0, 22, 23, '~').fill(21, 14, 22, 14, '=');
    g.fill(23, 14, 28, 14, ':');
    // 台地與茅廬
    g.fill(7, 1, 17, 8, '.', 2).fill(7, 1, 17, 1, 'T', 2);
    g.set(12, 9, '^', 2);
    g.fill(12, 10, 12, 23, ':').fill(11, 22, 13, 23, ':');
    g.fill(9, 5, 15, 6, 'd', 2).set(12, 7, 'd', 2).set(12, 8, 'd', 2);
    g.set(8, 2, 'P', 2).set(16, 2, 'P', 2).set(16, 7, 'P', 2).set(8, 7, 'P', 2).set(15, 6, '*', 2).set(9, 7, '*', 2).set(14, 7, 'g', 2);
    g.set(16, 4, 'e', 2);
    // 田
    g.fill(6, 14, 10, 18, 'f').fill(6, 13, 10, 13, 'F').fill(23, 16, 28, 20, 'f');
    // 樹與草
    for (const [x, y, c] of [[17, 12, 'Y'], [15, 19, 'Y'], [7, 21, 'W'], [18, 18, 'Y'], [19, 10, 'W'], [24, 9, 'P'], [27, 10, 'Y'], [26, 2, 'O'], [24, 22, 'Y'], [9, 11, 'b'], [16, 15, 'r'], [19, 22, 'b'], [23, 12, 'r']]) g.set(x, y, c);
    g.scatter(5, 9, 20, 23, 'g', .07, '.').scatter(5, 9, 20, 23, '*', .03, '.').scatter(23, 1, 28, 23, 'g', .07, '.');
    g.set(13, 13, 'n');
    M.longzhong = Object.assign(g.done(), {
      id: 'longzhong', name: '隆中', music: 'field', terrain: 'grass',
      light: { sky: '#a9bcc0', fog: '#b4c0bc', sun: '#ffe2b8', sunI: 1, amb: .6, parts: 'petals', warm: 1.1 },
      props: [{ t: 'house', x: 9, y: 2, w: 5, d: 3, roof: 'thatch', wall: 'log', door: 2 }, { t: 'house', x: 24, y: 4, w: 4, d: 3, roof: 'thatch', wall: 'plaster', door: 1 }],
      signs: [{ x: 13, y: 13, text: '「臥龍岡」——南下可至官道。' }],
      chests: [{ x: 2, y: 11, item: 'book', n: 2 }],
      enc: () => flag('lz_done') ? { table: 'longzhong', rate: .05, lvl: 1 } : null,
      npcs: [
        { id: 'zhugejun', x: 14, y: 5, dir: 0, cond: () => true, talk: async () => {
          if (!flag('lz_visit')) { await say('zhugejun', '哥哥，前兩回來訪的那位劉將軍，今早又託人捎信，說這幾日還要再來。'); await say('zhuge', '……他倒是有耐性。'); await say('zhugejun', '我去溪邊打水的時候，看見官道上有人牽馬過來呢。哥哥不去看看？'); }
          else if (!flag('lz_done')) await say('zhugejun', '哥哥真要出山了？家裡的田和書，我會照看好的。');
          else await say('zhugejun', '哥哥一路保重。隆中的竹子，等你回來再一起砍。');
        } },
        { id: 'farmer', x: 7, y: 16, wander: 2, talk: ['今年雨水好，麥子長得旺。', '聽說北方的曹丞相又要南下了，唉，打仗最苦的是我們種田的。'] },
        { id: 'child', x: 16, y: 17, wander: 2, talk: () => flag('lz_done') ? say('child', '先生要去打仗了嗎？我長大也要跟著先生！') : say('child', '先生先生，今天也要教我認星星嗎？') },
        { id: 'granny', x: 25, y: 8, dir: 0, talk: ['孔明先生又在屋裡讀書到天亮了吧？', '年輕人要多吃飯，來，這是剛蒸好的餅。'] },
        { id: 'farmer2', x: 26, y: 18, wander: 1, talk: ['這溪水是從西山流下來的，冬天也不結冰。', '竹林深處有塊大石頭，我小時候在那兒撿過一卷舊書。'] },
      ],
      exits: [{ x: 11, y: 23, w: 3, to: 'world', tx: 10, ty: 9, dir: 0, cond: () => flag('lz_done'), deny: async () => { await say('zhuge', '（今天似乎有客人要來……先在附近走走吧。）'); F().teleport(12, 21, 3); } }],
      events: [
        { id: 'visit', x: 5, y: 15, w: 16, h: 6, once: true, cond: () => flag('lz_intro'), run: sceneVisit },
      ],
      onEnter: async () => { if (!flag('lz_intro')) await sceneIntro(); },
    });
  })();

  async function sceneIntro() {
    setf('lz_intro');
    await C.wait(.4);
    await say('zhuge', '（晨霧散了。昨夜觀星，將星東移……天下，怕是要變了。）');
    await say('zhuge', '（均弟在屋前，先去問問他今天的事吧。按 Z 交談，X 開選單。）');
  }

  async function sceneVisit() {
    setf('lz_visit');
    const f = F();
    f.scripted = true;
    await narr('官道上，三騎緩緩而來。為首的人在籬笆外就下了馬，徒步走進田間小路。');
    f.addNpc({ id: 'liubei', look: L.liubei, x: 12, y: 23, dir: 3, ghost: 1 });
    f.addNpc({ id: 'guanyu', look: L.guanyu, x: 11, y: 23, dir: 3, ghost: 1 });
    f.addNpc({ id: 'zhangfei', look: L.zhangfei, x: 13, y: 23, dir: 3, ghost: 1 });
    const p = f.pos;
    await Promise.all([f.walkNpc('liubei', 12, Math.min(22, p.y + 2)), f.walkNpc('guanyu', 11, Math.min(23, p.y + 3)), f.walkNpc('zhangfei', 13, Math.min(23, p.y + 3))]);
    f.facePlayer(0);
    await say('liubei', '在下新野劉備，字玄德。冒昧再三登門，只為求見臥龍先生一面。');
    await say('zhangfei', '大哥！前兩回咱們在雪地裡站了半天，連人影都沒見著。這回要是再不在，我就一把火——');
    await say('guanyu', '三弟，住口。');
    await say('zhuge', '……原來是劉將軍。在下便是諸葛亮。累將軍三番奔波，亮心中實在過意不去。');
    await say('liubei', '先生！（深深一揖）備雖不才，願聞先生一言，以解天下之惑。');
    await C.fadeOut(.6);
    f.teleport(12, 6, 0);
    f.removeNpc('liubei'); f.removeNpc('guanyu'); f.removeNpc('zhangfei');
    f.addNpc({ id: 'liubei', look: L.liubei, x: 12, y: 7, dir: 3 });
    f.addNpc({ id: 'guanyu', look: L.guanyu, x: 11, y: 8, dir: 3 });
    f.addNpc({ id: 'zhangfei', look: L.zhangfei, x: 13, y: 8, dir: 3 });
    WL.sfx.music('title');
    await C.fadeIn(.6);
    await narr('茅廬前，孔明取出一卷地圖，在石桌上緩緩攤開。');
    await say('zhuge', '將軍請看。北方曹操，挾天子以令諸侯，擁兵百萬，此時不可與之爭鋒。');
    await say('zhuge', '江東孫權，據長江之險，已歷三世，百姓歸附。此可以為援，而不可圖。');
    await say('zhuge', '唯有荊州——北據漢沔，南通南海，東連吳會，西通巴蜀。這是用武之地，而其主不能守。');
    await say('zhuge', '再往西，益州沃野千里，號稱天府。若將軍能跨有荊益，西和諸戎，南撫夷越，外結孫權，內修政理……');
    await say('zhuge', '待天下有變，一軍出宛洛，一軍出秦川。到那時，霸業可成，漢室可興。');
    await say('liubei', '……先生一席話，令備如撥雲霧而見青天！');
    await say('liubei', '備願請先生出山，共圖大事。百姓困苦已久，備一人之力，實在救不了他們。');
    await say('zhuge', '（將軍眼中的光，不像是為了自己……）');
    const k = await U.choose('諸葛亮', '要答應劉備嗎？', ['願效犬馬之勞', '容亮再想想']);
    if (k === 1) { await say('zhuge', '……亮本想再推辭。但將軍三顧茅廬，誠意如此，亮若再拒絕，便是不識天命了。'); }
    await say('zhuge', '將軍既不嫌亮山野之人，亮願隨將軍出山，鞠躬盡瘁。');
    await say('zhangfei', '哈！好！這下總算沒白跑！先生，往後可別讓俺老張失望啊！');
    await say('guanyu', '……但願先生的本事，配得上大哥這三趟路。');
    // 山賊來襲
    f.addNpc({ id: 'farmer', look: L.farmer, x: 12, y: 13, dir: 3, ghost: 1 });
    await f.walkNpc('farmer', 12, 10);
    await say('farmer', '先、先生！不好了！一夥山賊從北山下來，正在搶村裡的糧食！');
    await say('zhangfei', '來得正好！俺這長矛三天沒見血，手癢得很！');
    await say('zhuge', '將軍，這一仗就讓亮試試吧。');
    G.join('zhuge'); G.join('liubei', 2); G.join('guanyu', 2); G.join('zhangfei', 2);
    f.removeNpc('farmer');
    await narr('孔明、劉備、關羽、張飛成為同伴！\n戰鬥時先選「作戰」逐一下令，或「總攻」讓全員攻擊。孔明的「火計」很強，要善用策略點。');
    const r = await WL.battle.run(['bandit', 'banditboss', 'bandit'], { story: 1, terrain: 'field', lvl: 1, intro: [['山賊頭目', '哪來的書生？識相的把糧食交出來！', L.banditboss], ['諸葛亮', '三位將軍正面迎敵，亮在後方放火。', L.zhuge]] });
    await say('zhangfei', '嘿，先生那把火燒得真俐落！');
    await say('liubei', '先生，我們回新野吧。');
    await say('zhugejun', '哥哥……一路保重。');
    f.removeNpc('liubei'); f.removeNpc('guanyu'); f.removeNpc('zhangfei');
    f.refreshParty();
    setf('lz_done');
    f.scripted = false;
    WL.sfx.music('field');
    await narr('離開隆中，往東北方的新野前進吧。（從南邊小路走出隆中）');
  }

  // ════════════════ 世界地圖（荊州）════════════════
  (function () {
    const g = new Grid(56, 40, ',');
    g.scatter(0, 0, 55, 39, '.', .45, ',');
    // 長江與漢水
    g.fill(0, 36, 55, 39, '~');
    g.line([[0, 16], [12, 17], [24, 16], [34, 17], [55, 16]], '~', 2);
    g.line([[34, 18], [38, 24], [41, 30], [43, 36]], '~', 2);
    // 山
    const mh = d => d < .25 ? 4 : d < .5 ? 3 : d < .75 ? 2 : 1;
    g.ellipse(5, 5, 7, 6, 'M', mh, .9).ellipse(14, 2, 6, 3, 'M', mh, .85).ellipse(40, 2, 7, 3, 'M', mh, .9).ellipse(33, 7, 3, 2, 'M', mh, .8);
    g.ellipse(8, 26, 6, 5, 'M', mh, .85).ellipse(50, 9, 5, 5, 'M', mh, .85).ellipse(28, 33, 4, 2, 'M', mh, .7);
    // 森林
    g.scatter(0, 8, 20, 15, 'T', .3, ',.').scatter(30, 8, 46, 14, 'T', .25, ',.').scatter(0, 18, 14, 34, 'T', .25, ',.').scatter(44, 18, 55, 34, 'T', .25, ',.').scatter(22, 22, 34, 34, 'T', .12, ',.');
    // 道路
    g.line([[10, 9], [10, 11], [18, 11], [24, 8], [24, 7]], ':');
    g.line([[24, 8], [30, 6], [35, 5], [36, 5]], ':');
    g.line([[24, 8], [26, 13], [26, 15]], ':');
    g.line([[27, 18], [23, 21], [20, 25], [18, 27]], ':');
    g.line([[19, 29], [26, 31], [34, 31], [40, 31], [44, 32]], ':');
    g.fill(26, 16, 27, 17, '=');
    g.fill(40, 30, 42, 31, '=');   // 河在這裡寬三格，橋也要三格
    // 城池周圍清出空地
    for (const [x, y] of [[10, 8], [24, 6], [36, 4], [26, 14], [22, 20], [18, 28], [44, 32]]) g.fill(x - 1, y - 1, x + 1, y + 1, ':');
    g.fill(34, 3, 38, 6, '.').set(36, 4, ':').set(36, 5, ':');
    // 道路與城池空地一律壓平：山是先畫的，不然道路會卡在山腰的高台上（隆中草廬就在西山腳）
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.r[y][x] === ':' || g.r[y][x] === '=') g.hr[y][x] = '0';
    M.world = Object.assign(g.done(), {
      id: 'world', name: '荊州', music: 'world', actorScale: .62, camH: 9.5, camD: 11.5, fov: 34, outer: 'grass2', speed: 1.15,
      light: { sky: '#a4b6bc', fog: '#b0bcb8', fogNear: 26, fogFar: 54, sun: '#ffe4bc', amb: .64, parts: 'leaves', warm: 1.05 },
      dofRange: 3.5, dofBlur: 7,
      props: [
        { t: 'hut', x: 10, y: 8, walk: 1 }, { t: 'castle', x: 24, y: 6, walk: 1, roof: 'blue' }, { t: 'fort', x: 36, y: 4, walk: 1 },
        { t: 'castle', x: 26, y: 14, walk: 1 }, { t: 'castle', x: 22, y: 20, walk: 1, roof: 'red' }, { t: 'village', x: 18, y: 28, walk: 1 }, { t: 'castle', x: 44, y: 32, walk: 1, roof: 'red' },
      ],
      blockAt: (x, y) => (x >= 26 && x <= 27 && y >= 16 && y <= 17 && !flag('xy_fire')) || (x >= 40 && x <= 42 && y >= 30 && y <= 31 && !flag('cb_done')),
      enc: (x, y) => {
        if (y < 16) return x > 29 && y < 11 ? { table: 'bowang', rate: .07, lvl: 3, terrain: 'valley' } : { table: 'north', rate: .06, lvl: 2, terrain: (x < 20 ? 'forest' : 'grass') };
        if (x < 24 && y > 24) return { table: 'changban', rate: .07, lvl: 6, terrain: 'field' };
        return { table: 'south', rate: .065, lvl: 5, terrain: 'road' };
      },
      exits: [
        { x: 10, y: 8, to: 'longzhong', tx: 12, ty: 21, dir: 3 },
        { x: 24, y: 6, to: 'xinye', tx: 17, ty: 25, dir: 3, cond: () => !flag('xy_fire'), deny: async () => { await narr('新野已成一片焦土，城中只剩斷垣殘壁。'); F().teleport(24, 8, 0); } },
        { x: 36, y: 4, to: 'bowang', tx: 1, ty: 11, dir: 2, cond: () => flag('xy_meet') && !flag('bowang_done'), deny: async () => { await narr(flag('bowang_done') ? '博望坡只剩一片焦黑的山谷。' : '一條狹長的山谷，兩側山勢險峻，蘆葦茂密。（現在沒有理由進去）'); F().teleport(35, 5, 1); } },
        { x: 18, y: 28, to: 'changban', tx: 1, ty: 13, dir: 2, cond: () => flag('xy_fire') && !flag('cb_done'), deny: async () => { await narr('當陽長坂，四處仍有曹軍的旗幟。'); F().teleport(19, 29, 0); } },
      ],
      events: [
        { id: 'fan', x: 26, y: 14, run: async () => { if (!flag('xy_meet')) await narr('樊城：劉表麾下的城池，與新野互為唇齒。'); await townMenu('樊城', 'xinye_items'); F().teleport(26, 13, 3); } },
        { id: 'xiang', x: 22, y: 20, run: sceneXiangyang },
        { id: 'jx', x: 44, y: 32, run: async () => { if (flag('cb_done')) { if (!flag('jx_end')) await sceneEnding(); else if (WL.ch2) { await WL.ch2.fromJiangxia(); return; } else await townMenu('江夏', 'jiangxia'); F().teleport(44, 31, 3); } } },
        { id: 'bridge1', x: 26, y: 15, w: 2, run: async () => { if (!flag('xy_fire')) { await narr('漢水渡口。對岸是襄陽的地界。'); } } },
      ],
    });
  })();

  async function sceneXiangyang() {
    if (!flag('xy_fire')) { await narr('襄陽城：荊州牧劉表的居城，城門有重兵把守。'); F().teleport(22, 19, 3); return; }
    if (!flag('xiang_seen')) {
      setf('xiang_seen');
      await narr('襄陽城門緊閉。城樓上，守將高聲喊話。');
      await U.say('守將', '劉琮公子已經歸順曹丞相了！劉備，休想進城！', L.cao_c);
      await say('liubei', '……景升兄屍骨未寒，公子竟然——');
      await say('zhangfei', '大哥！讓俺打進去！');
      await say('zhuge', '主公，城中百姓何辜。此時攻城，曹軍追兵一到，我們便腹背受敵。');
      await say('liubei', '……我明白。我們往南，去江陵。願意跟我們走的百姓，一個也不能丟下。');
      await narr('數萬百姓扶老攜幼，跟隨劉備南行。一日只能走十餘里……\n（往西南方的長坂前進）');
    } else await narr('襄陽城門緊閉，城頭插滿了曹軍的旗幟。');
    F().teleport(22, 21, 0);
  }

  // ════════════════ 新野 ════════════════
  function xinyeGrid() {
    const g = new Grid(34, 28, ':');
    g.scatter(0, 0, 33, 27, 'd', .12, ':');
    g.fill(0, 0, 33, 0, 'c').fill(0, 0, 0, 27, 'c').fill(33, 0, 33, 27, 'c').fill(0, 27, 33, 27, 'c');
    g.fill(16, 27, 18, 27, ';');
    g.fill(16, 6, 18, 26, ';').fill(2, 13, 31, 14, ';');
    for (const [x, y, c] of [[3, 3, 'Y'], [30, 3, 'Y'], [3, 24, 'Y'], [30, 24, 'W'], [11, 22, 'Y'], [23, 22, 'Y'], [12, 6, 'L'], [21, 6, 'L'], [14, 16, 'k'], [15, 16, 'K'], [20, 16, 'k'], [20, 11, 'K'], [13, 11, 'k'], [1, 8, 'b'], [32, 8, 'b'], [15, 24, 'L'], [19, 24, 'L']]) g.set(x, y, c);
    g.set(17, 12, 'e');
    g.fill(2, 20, 8, 21, 'g').scatter(1, 1, 32, 26, 'g', .02, ':');
    return g;
  }
  const xyProps = [
    { t: 'house', x: 13, y: 1, w: 8, d: 4, roof: 'blue', wall: 'plaster', door: 3, wh: 1.8, rh: 1.3, lantern: 1 },
    { t: 'house', x: 3, y: 8, w: 5, d: 3, roof: 'tile', wall: 'plaster', door: 2 },
    { t: 'house', x: 25, y: 8, w: 5, d: 3, roof: 'tile', wall: 'plaster', door: 2 },
    { t: 'house', x: 3, y: 16, w: 6, d: 3, roof: 'red', wall: 'plaster', door: 2, lantern: 1, lit: 1 },
    { t: 'house', x: 25, y: 16, w: 5, d: 3, roof: 'thatch', wall: 'log', door: 1 },
    { t: 'house', x: 9, y: 2, w: 3, d: 3, roof: 'tile', wall: 'brick', door: 1 },
    { t: 'house', x: 23, y: 2, w: 3, d: 3, roof: 'tile', wall: 'brick', door: 1 },
    { t: 'gate', x: 15, y: 27, w: 5 },
  ];
  (function () {
    M.xinye = Object.assign(xinyeGrid().done(), {
      id: 'xinye', name: '新野', music: 'town', terrain: 'town',
      light: { sky: '#a8b6bc', fog: '#b4bcbc', sun: '#ffe2bc', amb: .62, parts: 'leaves', warm: 1.05 },
      props: xyProps,
      signs: [{ x: 5, y: 11, text: '「鐵器鋪」' }, { x: 27, y: 11, text: '「藥材行」' }, { x: 6, y: 19, text: '「新野客棧」' }],
      npcs: [
        { id: 'smith', x: 5, y: 11, dir: 0, name: '鐵匠', talk: () => WL.story.shop('xinye_arms', '鐵匠', '要什麼兵器？新野的鐵，硬得很。') },
        { id: 'merchant', x: 27, y: 11, dir: 0, name: '藥材商', talk: () => WL.story.shop('xinye_items', '藥材商', '金創藥、傷藥都有，行軍打仗少不了。') },
        { id: 'inn', x: 6, y: 19, dir: 0, name: '客棧掌櫃', talk: () => WL.story.inn(20) },
        { id: 'zhaoyun', x: 15, y: 6, dir: 0, cond: () => !G.party.includes('zhaoyun'), talk: sceneMeeting },
        { id: 'shenlie', x: 6, y: 20, dir: 2, cond: () => !flag('sl_join') && !flag('xy_fire'), talk: () => sceneShenlie() },
        { id: 'ahe', x: 4, y: 22, wander: 1, name: '阿禾', cond: () => !flag('xy_fire'), talk: () => say('ahe', !flag('sl_join') ? '哥哥每天都在這裡練槍，練到手都破皮了。' : flag('bowang_done') ? '旗子繡好啦！哥哥抱著它睡覺，像抱著寶貝一樣。' : '我在繡一面大旗給哥哥！要讓曹軍隔著十里都看得到！') },
        { id: 'soldier', x: 19, y: 6, dir: 0, name: '守衛', talk: () => say('soldier', flag('xy_meet') ? '主公在府中等候軍師的好消息。' : '主公正在府中，請進。') },
        { id: 'farmer', x: 10, y: 15, wander: 2, name: '百姓', talk: () => say('farmer', flag('bowang_done') ? '聽說博望坡那把火燒了三天三夜！新來的軍師真神了！' : '劉皇叔待我們很好，減了賦稅，還開倉賑濟。') },
        { id: 'granny', x: 24, y: 20, wander: 1, name: '老婦', talk: ['兒子在劉皇叔軍中當兵，說伙食比以前好多了。'] },
        { id: 'child', x: 19, y: 18, wander: 3, name: '孩童', talk: ['我看到張將軍一個人扛起兩罈酒！'] },
        { id: 'farmer2', x: 28, y: 22, wander: 1, name: '老農', talk: () => say('farmer2', flag('bowang_done') ? '曹操不會善罷甘休的……大軍要是來了，我們能逃去哪兒？' : '北邊博望坡那條山谷，蘆葦長得比人還高。') },
      ],
      exits: [{ x: 16, y: 27, w: 3, to: 'world', tx: 24, ty: 7, dir: 0, cond: () => !G.flags.xy_lock, deny: async () => { await say('zhuge', '（先去府中與主公商議。）'); F().teleport(17, 25, 3); } }],
      events: [
        { id: 'door', x: 16, y: 5, run: sceneMeeting },
        { id: 'arrive', x: 15, y: 20, w: 5, h: 6, once: true, run: async () => { await say('liubei', '這裡就是新野。城雖小，百姓都是好人。先生，請到府中歇息。'); if (!flag('sl_join') && !flag('xy_meet')) await sceneShenlie(); await narr('（北邊是劉備的府邸。城裡有兵器、藥材與客棧可以利用。）'); } },
        { id: 'return', x: 15, y: 20, w: 5, h: 6, cond: () => flag('bowang_done') && !flag('xy_fire'), run: sceneFireTown },
      ],
    });
  })();

  // ════════════════ 原創支線：新野義勇・沈烈 ════════════════
  const shenLvl = () => Math.max(2, ...G.party.map(id => G.mem[id] ? G.mem[id].lvl : 1));
  async function sceneShenlie() {
    if (flag('sl_join')) return;
    const f = F();
    f.scripted = true;
    await narr('西邊的校場上，傳來一陣響亮的吆喝聲。');
    await C.fadeOut(.4);
    if (!f.npc('shenlie')) f.addNpc({ id: 'shenlie', look: L.shenlie, x: 6, y: 20, dir: 2 });
    f.addNpc({ id: 'yy1', look: L.yiyong, x: 4, y: 20, dir: 2 }); f.addNpc({ id: 'yy2', look: L.yiyong, x: 4, y: 21, dir: 2 });
    f.addNpc({ id: 'liubei_s', look: L.liubei, x: 10, y: 21, dir: 1 });
    f.teleport(9, 20, 1);
    await C.fadeIn(.4);
    await say('shenlie', '再來！槍要穩，腳要紮！曹軍的騎兵可不會等你們喘氣！');
    await U.say('義勇', '隊長……我們從天亮練到現在了……', L.yiyong);
    await say('shenlie', '累？徐州那年，曹軍在後面追的時候，誰敢喊累！');
    await say('liubei', '是沈家的孩子。先生，他叫沈烈，字子熾，徐州人。曹操攻徐州那年，他爹娘死在泗水邊……');
    await say('liubei', '他背著妹妹，一路跟著我的兵逃出來。到了新野，就召集鄉里的少年，自稱「新野義勇」。');
    await say('shenlie', '主公！……這位就是三顧茅廬請來的軍師？（上下打量）——看起來，連槍都提不動嘛。');
    await say('zhangfei', '哈哈哈！小子，你說出了俺老張想說的話！');
    await say('guanyu', '三弟。');
    await say('zhuge', '沈烈。若是曹軍十萬到了新野城下，你打算怎麼辦？');
    await say('shenlie', '死戰！新野義勇三百人，人人不怕死！殺一個夠本，殺兩個賺一個！');
    await say('zhuge', '三百人都死光了，城後的百姓，誰來護？');
    await say('shenlie', '這……');
    await say('zhuge', '不怕死的人很多。肯為了別人，咬著牙活下去的人，才少。——比試一場如何？你帶義勇，亮帶三位將軍。');
    await say('shenlie', '好！我要是輸了，給軍師牽馬三年！');
    await WL.battle.run(['yiyong', 'shenlie_e', 'yiyong'], { story: 1, terrain: 'town', lvl: 2, hp: .55,
      intro: [['沈烈', '新野義勇，列陣！讓軍師看看我們的厲害！', L.shenlie], ['諸葛亮', '（他的陣，前面全是槍，後面空無一人……）', L.zhuge]] });
    await say('shenlie', '（喘氣）我……輸了。軍師的火，專挑我的後陣燒……');
    await say('zhuge', '你衝得很勇。可是你只想著往前，沒有一個人顧著身後。打仗，不是比誰先死。');
    await say('shenlie', '……（單膝跪下）軍師！沈烈服了。我不要牽馬三年——我要跟著軍師，學怎麼「活著守住大家」！');
    f.addNpc({ id: 'ahe_s', look: L.ahe, x: 7, y: 22, dir: 3 });
    await say('ahe', '哥哥輸了還這麼大聲……軍師先生，哥哥每天晚上都偷偷練到半夜。他很笨，可是他很認真。請你收下他！');
    await say('zhuge', '（微笑）好。從今天起，沈烈領新野義勇，隨軍聽令。');
    G.join('shenlie', shenLvl()); setf('sl_join'); WL.sfx.ok();
    await narr('沈烈成為同伴！\n（隊伍超過五人時，第六位在後方待命。可以在選單的「出陣順序」調換。）');
    await say('ahe', '哥哥，我要給你們繡一面大旗！');
    await say('shenlie', '繡大一點！要讓曹軍隔著十里就看得到！');
    await C.fadeOut(.4);
    ['shenlie', 'yy1', 'yy2', 'liubei_s', 'ahe_s'].forEach(id => f.removeNpc(id));
    f.refreshParty(); f.teleport(17, 21, 3);
    f.scripted = false;
    await C.fadeIn(.4);
  }

  // 白河夜渡（火燒新野之後）
  async function sceneFerry() {
    const f = F();
    f.scripted = true; setf('sl_ferry');
    WL.sfx.music('boss');
    await narr('白河渡口。夜色中，數萬百姓擠在岸邊等船，對岸是樊城的燈火。');
    await narr('忽然，北面傳來急促的馬蹄聲——一支曹軍輕騎繞過了火場，直撲渡口！');
    await sayE('yanchong', '我乃虎豹騎校尉閻崇！劉備帶著這群百姓，就是一群累贅——給我燒船！一個也不許放走！');
    await U.say('百姓', '曹軍來了！船……船還沒回來啊！', L.farmer);
    await say('shenlie', '新野義勇——舉旗！');
    WL.sfx.drum(); C.flash(.3, .4);
    await narr('一面赤色大旗在火光中展開，上面寫著四個大字：「新野義勇」。');
    await say('shenlie', '要過這個渡口，先過我沈烈的槍！');
    await say('zhangfei', '說得好！俺老張陪你！');
    await say('zhuge', '子熾，記住——守住渡口就好，不許追。');
    G.healAll();
    await WL.battle.run(['tiger', 'yanchong', 'archer'], { story: 1, boss: 1, terrain: 'bridge', lvl: 5, hp: .7,
      intro: [['沈烈', '兄弟們！身後就是爹娘妻兒——一步都不許退！', L.shenlie]] });
    await sayE('yanchong', '哼……劉備的兵，竟然這麼難纏。沈烈是吧？我記住你了！');
    await narr('最後一艘渡船離岸時，天邊已經泛白。沈烈站在船尾，那面大旗被火燎去了一角。');
    await C.fadeOut(.8);
    WL.sfx.music('title');
    await C.fadeIn(.8);
    await narr('樊城外的河灘上，篝火畢剝作響。阿禾枕著哥哥的膝蓋，睡得正熟。');
    await say('shenlie', '軍師，你說……天下太平，是什麼樣子？');
    await say('zhuge', '大概是……孩子們不用在半夜被叫醒逃命。田裡的麥子，割的人就是種的人。');
    await say('shenlie', '那阿禾能讀書嗎？她一直想認字，可是我只會耍槍。');
    await say('zhuge', '能。等天下定了，亮親自教她。');
    await say('shenlie', '（笑）那說好了！為了那一天，我沈烈就算死——');
    await say('zhuge', '不許說死。亮教你的第一課，忘了？');
    await say('shenlie', '……「活著守住大家」。記得，記得！');
    await narr('星空下，白河靜靜地流著。\n誰也不知道，這是他們最後一個安穩的夜晚。');
    G.healAll();
    f.scripted = false;
  }

  // 長坂坡：斷後
  function shenLeave() {
    const m = G.mem.shenlie; if (!m) return;
    if (m.wpn) G.addItem(m.wpn); if (m.arm) G.addItem(m.arm); m.wpn = m.arm = null;
    G.leave('shenlie');
  }
  async function sceneRearguard() {
    setf('sl_rear');
    await narr('長坂西坡。虎豹騎的鐵蹄碾過逃難的人群，哭喊聲震天。沈烈勒住馬，回頭望著那些百姓。');
    await say('shenlie', '主公！軍師！新野義勇留下斷後，給百姓爭取過橋的時間！');
    await say('zhuge', '子熾！你只有三百人，虎豹騎有五千——');
    await say('shenlie', '軍師教過我，打仗不是比誰先死。……我不是去死。我是去讓大家活。');
    await say('shenlie', '阿禾在亂軍裡走散了……要是看見她，請替我告訴她，哥哥很快就回來。');
    await say('shenlie', '新野義勇——跟我來！！');
    await say('zhuge', '（那是亮教他的話……亮卻沒辦法用同一句話，把他留下來。）');
    shenLeave();
  }
  async function sceneLastStand() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('一片被踏平的麥田。地上倒著無數曹兵與義勇的屍首。那面赤色大旗斜插在土裡，被箭射得千瘡百孔。');
    await sayE('yanchong', '三百個鄉巴佬，竟然擋了我虎豹騎半日……沈烈，你那面破旗，我拿回去墊馬鞍！');
    await U.say('沈烈', '（倒在旗下，滿身是箭）阿禾……躲好……不要出聲……', L.shenlie);
    await say('zhaoyun', '閻崇！住手！');
    await sayE('yanchong', '白袍的？懷裡還揣著個娃娃——正好，一起收拾！');
    await say('zhaoyun', '（小主人，再忍一忍。）……沈烈的債，子龍替他討！');
    G.mem.zhaoyun.troops = G.maxT('zhaoyun');
    await WL.battle.run(['yanchong'], { story: 1, boss: 1, terrain: 'field', lvl: 2, hp: .6,
      intro: [['趙雲', '常山趙子龍在此——擋我者死！', L.zhaoyun]] });
    await narr('閻崇被一槍挑落馬下，殘兵四散奔逃。');
    await narr('趙雲跳下馬，扶起沈烈。他身上中了七八支箭，手裡還緊握著那桿舊鐵槍。');
    await U.say('沈烈', '趙……將軍……百姓……都過橋了嗎……？', L.shenlie);
    await say('zhaoyun', '過了。都過了。翼德守著橋，誰也追不上他們。');
    await U.say('沈烈', '那就好……那就好……', L.shenlie);
    await say('ahe', '（從麥草堆裡跑出來）哥哥！哥哥你不要睡！你說過要帶我去江夏看大船的！');
    await U.say('沈烈', '阿禾……別哭……你看，哥哥這回……沒有逃……', L.shenlie);
    await U.say('沈烈', '趙將軍……幫我告訴軍師……我沒有死戰。我是為了讓大家活著……才留下來的……', L.shenlie);
    await U.say('沈烈', '我……守住了吧……？', L.shenlie);
    await say('zhaoyun', '……守住了。你守住了。');
    await U.say('沈烈', '這面旗……交給阿禾……軍師答應過……要教她認字……', L.shenlie);
    await narr('沈烈的手，慢慢鬆開了。');
    await C.fadeOut(1.4);
    setf('sl_dead');
    await narr('長坂西坡。新野義勇三百人斷後半日，無一人後退。');
    await say('ahe', '……（抱起殘破的大旗，用袖子擦乾眼淚）趙將軍，我們走吧。哥哥說過——這面旗在哪裡，百姓就在哪裡。');
    await say('zhaoyun', '好。抓緊馬鞍——子龍帶你們兩個，一起殺出去！');
    G.mem.zhaoyun.troops = G.maxT('zhaoyun');
    f.scripted = false;
    await C.fadeIn(.8);
    await narr('（往東邊的長坂橋前進）');
  }
  async function sceneBridgeGrief() {
    await narr('橋東。阿禾抱著殘旗，一步一步走到孔明面前。');
    await say('ahe', '軍師先生……哥哥要我告訴你：他沒有死戰。他是為了讓大家活著，才留下來的。');
    await say('zhuge', '…………');
    await say('zhuge', '（亮教他「活著守住大家」。他守住了。……只是沒能守住他自己。）');
    await say('zhangfei', '那小子……那小子說過，下回要跟俺一起殺在最前面的……！（一矛插進橋板）');
    await say('guanyu', '三百義勇，無一人退。此等壯士，雲長自愧不如。');
    await say('liubei', '子熾……是備無能。讓你們從徐州一路逃到這裡，最後還要拿命來換……');
    await say('zhuge', '主公。他不是為了誰而死的。是為了那些過了橋的人——我們要讓他們活下去，才不枉他留在那裡。');
    await say('zhaoyun', '軍師，這是他的槍。（雙手奉上一桿舊鐵槍，槍桿上刻著一個「烈」字）');
    G.addItem('w_lie'); WL.sfx.ok();
    await narr('得到「烈魂槍」。');
  }
  async function sceneRise() {
    WL.sfx.music('rise');
    await narr('數日後，江夏城下。從長坂逃出來的百姓，在城外搭起了一片連綿的草棚。');
    await narr('這一天，城門前聚滿了人。年輕的農夫、獵戶、漁家子弟……手裡拿著鋤頭、魚叉、柴刀。');
    await U.say('青年', '我們都是從長坂坡過橋的人。那天要不是沈隊長他們斷後，我們全家早就死在虎豹騎的馬蹄下了！', L.yiyong);
    await U.say('青年', '沈隊長的義勇沒了——那就由我們來當！請軍師收下我們！', L.farmer2);
    await narr('人群裡，阿禾走了出來。她捧著那面赤色大旗，燒焦的一角，已經用新布細細補好。');
    await say('ahe', '軍師先生，旗子我補好了。哥哥說，這面旗在哪裡，百姓就在哪裡。');
    await narr('孔明接過大旗，登上江夏城頭。');
    await say('zhuge', '諸位！');
    await say('zhuge', '沈烈沒有死在長坂。他活在每一個走過那座橋的人身上——活在你們每一個人身上！');
    await say('zhuge', '從今天起，新野義勇重建！不為死戰，只為守護——守住每一個人回家的路！');
    WL.sfx.drum(); C.flash(.35, .5);
    await narr('赤色大旗在江夏城頭迎風展開。城下千百人齊聲高呼——');
    WL.sfx.drum(); C.flash(.35, .5);
    await U.say('眾人', '願隨軍師！守護百姓！興復漢室！！', null);
    await say('zhangfei', '好！好啊！沈家小子，你聽見了沒有！！');
    await say('zhuge', '阿禾。明天起，每天早上到亮這裡來。你要學的第一個字——');
    await say('zhuge', '是「烈」。');
    await say('ahe', '（用力點頭）嗯！');
    WL.sfx.win();
  }
  WL.story = WL.story || {};
  Object.assign(WL.story, { sceneShenlie, sceneFerry, sceneRearguard, sceneLastStand, sceneBridgeGrief, sceneRise });

  async function sceneMeeting() {
    const f = F();
    if (flag('bowang_done')) { await narr('府中空無一人，眾將都在城門集合。'); return; }
    if (flag('xy_meet')) { await say('zhaoyun', '軍師，博望坡在東北。末將願為前鋒。'); return; }
    setf('xy_meet');
    f.scripted = true;
    await C.fadeOut(.4);
    f.teleport(17, 8, 3);
    f.removeNpc('zhaoyun');
    f.addNpc({ id: 'liubei', look: L.liubei, x: 17, y: 6, dir: 0 });
    f.addNpc({ id: 'guanyu', look: L.guanyu, x: 14, y: 8, dir: 2 });
    f.addNpc({ id: 'zhangfei', look: L.zhangfei, x: 20, y: 8, dir: 1 });
    f.addNpc({ id: 'zhaoyun', look: L.zhaoyun, x: 15, y: 9, dir: 3 });
    await C.fadeIn(.4);
    await say('liubei', '先生，這位是趙雲子龍，跟隨我多年，忠勇無雙。');
    await say('zhaoyun', '久聞軍師大名。子龍願聽軍師調遣。');
    await say('zhuge', '早聽說常山趙子龍一身是膽。往後，還要仰仗將軍。');
    G.join('zhaoyun', 3);
    WL.sfx.ok();
    await narr('趙雲成為同伴！');
    await U.say('探馬', '報——！曹操派夏侯惇為都督，領兵十萬，已經殺奔博望坡而來！', L.soldier);
    await say('zhangfei', '哼，大哥不是得了個「水」嗎？叫他去擋啊。');
    await say('liubei', '三弟！');
    await say('zhuge', '……無妨。主公，請借亮劍印一用。');
    await say('zhuge', '博望坡左有豫山，右有安林，谷中蘆葦叢生，正好用火。');
    await say('zhuge', '雲長將軍領一千兵伏於豫山，見南面火起，便從北殺出，燒其糧草。');
    await say('zhuge', '翼德將軍領一千兵伏於安林背後山谷，見火起，便往博望城舊屯糧處放火。');
    await say('zhuge', '子龍將軍為前鋒——只許敗，不許勝，把敵軍引進谷中。');
    await say('zhangfei', '那你呢？我們都出去打仗，你在家裡坐著？');
    await say('zhuge', '亮與主公，在谷中等候夏侯將軍。');
    await say('guanyu', '……好。我們就看看軍師的計策靈不靈。');
    await narr('（離開新野，前往東北方的博望坡。出發前可以在城中整備。）');
    f.removeNpc('liubei'); f.removeNpc('guanyu'); f.removeNpc('zhangfei'); f.removeNpc('zhaoyun');
    f.refreshParty();
    f.scripted = false;
  }

  // ════════════════ 博望坡 ════════════════
  (function () {
    const g = new Grid(42, 24, '.');
    g.scatter(0, 0, 41, 23, ',', .4, '.');
    g.fill(0, 0, 41, 4, '.', 3).fill(0, 19, 41, 23, '.', 3);
    // 隘口變窄
    g.fill(24, 5, 31, 8, '.', 3).fill(24, 15, 31, 18, '.', 3);
    g.scatter(0, 0, 41, 4, 'T', .5).scatter(0, 19, 41, 23, 'T', .5).scatter(24, 5, 31, 8, 'T', .35).scatter(24, 15, 31, 18, 'T', .35);
    g.scatter(0, 5, 41, 18, 'R', .16, '.,').scatter(0, 5, 41, 18, 'g', .1, '.,');
    g.line([[0, 11], [10, 12], [20, 11], [30, 12], [41, 11]], ':');
    for (const [x, y] of [[6, 7], [14, 16], [19, 6], [35, 7], [37, 16], [9, 15]]) g.set(x, y, 'r');
    g.set(4, 9, 'n');
    M.bowang = Object.assign(g.done(), {
      id: 'bowang', name: '博望坡', music: 'field', terrain: 'valley',
      light: { sky: '#c0a888', fog: '#b8a080', sun: '#ffc890', sunI: .95, amb: .55, parts: 'leaves', warm: 1.35, sat: 1.02 },
      signs: [{ x: 4, y: 9, text: '「博望坡」——谷深路狹，行人莫入。' }],
      chests: [{ x: 38, y: 6, item: 'salve2', n: 2 }],
      enc: { table: 'bowang', rate: .045, lvl: 3, terrain: 'valley' },
      exits: [{ x: 0, y: 5, h: 14, to: 'world', tx: 35, ty: 5, dir: 1, cond: () => !flag('bw_trap'), deny: async () => { await say('zhuge', '（計策已經發動，不能回頭。）'); F().teleport(2, F().pos.y, 2); } }],
      events: [
        { id: 'v1', x: 12, y: 5, h: 14, once: true, run: async () => {
          await say('zhaoyun', '軍師，曹軍前鋒到了！依計行事——邊戰邊退！');
          const sl = G.party.includes('shenlie'), sv = G.party.slice();
          if (sl) {
            await say('shenlie', '子龍將軍，誘敵這種事交給我們！義勇本來就是逃難出身——論逃，天下沒人比我們像！');
            await say('zhaoyun', '（笑）好。記住軍師的話：只許敗，不許勝。');
            G.party = ['zhaoyun', 'shenlie', 'zhuge', 'liubei'].filter(id => G.mem[id]);   // 雲長、翼德正在山上埋伏
          }
          await WL.battle.run(['scout', 'captain', 'scout'], { story: 1, terrain: 'valley', lvl: 2, intro: [['曹軍校尉', '劉備的兵就這點能耐？追！', L.cao_c]] });
          if (sl) { G.party = sv; await say('shenlie', '哈哈，他們追得眼睛都紅了！'); }
          await say('zhaoyun', '敵軍已經上鉤了，往谷裡退！');
          setf('bw_trap');
        } },
        { id: 'v2', x: 27, y: 9, h: 6, once: true, run: sceneBowangFire },
      ],
    });
  })();

  async function sceneBowangFire() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('boss');
    await narr('日落時分。谷口塵土飛揚，夏侯惇的大軍追了上來。');
    f.addNpc({ id: 'xiahoudun', look: L.xiahoudun, x: 21, y: 11, dir: 2, ghost: 1 });
    f.addNpc({ id: 'lidian', look: L.lidian, x: 20, y: 10, dir: 2, ghost: 1 });
    f.addNpc({ id: 'yujin', look: L.yujin, x: 20, y: 12, dir: 2, ghost: 1 });
    f.facePlayer(1);
    await sayE('xiahoudun', '哈哈哈！這就是諸葛亮的兵？驅犬羊與虎豹鬥！今日必擒劉備！');
    await sayE('lidian', '將軍且慢。此地南道狹窄，山川相逼，樹木叢雜……恐防火攻。');
    await sayE('yujin', '李典說得有理，不如先退出谷口——');
    await sayE('xiahoudun', '怕什麼！全軍給我衝！');
    await say('zhuge', '……風起了。');
    // 火攻演出
    f.world.scene.fog.color.set('#5a3020'); f.world.scene.background.set('#4a2a20');
    const pts = WL.world.particles(f.world.scene, f.map, { parts: 'embers' }); const prevU = f.world.update; f.world.update = (dt, t) => { prevU(dt, t); pts.update(dt, t); };
    C.post.warm = 2.2; C.post.bloom = 1.1; WL.sfx.fire(); C.flash(.6, .8);
    await C.wait(.6); WL.sfx.fire(); C.flash(.4, .6);
    await narr('剎那間，谷中四面火起！乾燥的蘆葦被風一吹，烈焰沖天而上。');
    await say('guanyu', '（北山之上）火起了——殺！');
    await say('zhangfei', '（安林背後）哈哈！燒他的糧草！給俺燒！');
    await sayE('xiahoudun', '中計了！不要亂！殺出去！');
    const r = await WL.battle.run(['yujin', 'xiahoudun', 'lidian'], { story: 1, boss: 1, terrain: 'fire', lvl: 3, hp: .72, drop: 'w_halberd',
      intro: [['諸葛亮', '敵軍已亂，此時不擊，更待何時！', L.zhuge]] });
    f.removeNpc('xiahoudun'); f.removeNpc('lidian'); f.removeNpc('yujin');
    await narr('夏侯惇殘兵冒煙突火而逃。博望坡一戰，曹軍十萬折損大半。');
    setf('bowang_done');
    await C.fadeOut(.5);
    f.scripted = false;
    await F().enter('xinye', 17, 22, 3, { quiet: true });
    await sceneFireTown();   // 回城直接接劇情，不必再走一步
  }

  async function sceneFireTown() {
    const f = F();
    if (f.scripted || flag('xy_fire') || G.map !== 'xinye') return;
    f.scripted = true;
    if (!flag('bw_praise')) {
      setf('bw_praise');
      f.addNpc({ id: 'guanyu', look: L.guanyu, x: 16, y: 20, dir: 0 });
      f.addNpc({ id: 'zhangfei', look: L.zhangfei, x: 18, y: 20, dir: 0 });
      f.addNpc({ id: 'liubei', look: L.liubei, x: 17, y: 19, dir: 0 });
      f.teleport(17, 22, 3);
      await say('zhangfei', '軍師！俺老張服了！真服了！');
      await say('guanyu', '（下馬拱手）軍師神算。雲長先前多有冒犯，請軍師見諒。');
      await say('zhuge', '兩位將軍言重了。勝在諸將用命，亮不過動動嘴罷了。');
      await say('liubei', '哈哈，我早說過，我得孔明，如魚得水！');
      if (flag('sl_join')) {
        await say('zhangfei', '還有你，沈家小子！你那一路逃得可真像，曹軍追得連頭盔都掉了！哈哈哈！');
        await say('shenlie', '張將軍過獎！下回，我要跟你一起殺在最前面！');
        f.addNpc({ id: 'ahe_s', look: L.ahe, x: 15, y: 21, dir: 2 });
        await narr('阿禾捧著一面連夜繡好的赤色大旗跑了過來，上面寫著四個大字——「新野義勇」。');
        await say('ahe', '哥哥！旗子繡好了！');
        await say('shenlie', '（高高舉起大旗）新野義勇！從今以後，這面旗在哪裡，百姓就在哪裡！');
        WL.sfx.drum();
      }
    }
    await U.say('探馬', '報——！荊州劉表病逝！次子劉琮已經獻城投降曹操！', L.soldier);
    await U.say('探馬', '曹操親率大軍五十萬，分八路南下，前鋒曹仁、曹洪已過博望！', L.soldier);
    await say('liubei', '景升兄……！');
    await say('zhuge', '新野城小，守不住了。主公，請即刻帶百姓渡河往樊城。');
    await say('zhuge', '至於曹仁——亮再借新野一把火。');
    await narr('新野城中，家家戶戶的屋頂都堆上了硫磺焰硝。城門大開，空無一人。');
    await C.fadeOut(.6);
    f.removeNpc('guanyu'); f.removeNpc('zhangfei'); f.removeNpc('liubei'); f.removeNpc('ahe_s');
    f.scripted = false;
    G.flags.xy_lock = 1;
    await F().enter('xinye_night', 17, 14, 0, { quiet: true });
  }

  // 新野・夜（火燒新野）
  (function () {
    M.xinye_night = Object.assign(xinyeGrid().done(), {
      id: 'xinye_night', name: '新野・夜', music: 'sad', terrain: 'fire', noFollow: true,
      light: { sky: '#141826', fog: '#1c2030', fogNear: 14, fogFar: 32, sun: '#8090b8', sunI: .35, amb: .32, skyC: '#5a6888', night: 1, warm: .5, bloom: .8 },
      props: xyProps.map(p => Object.assign({}, p, { lit: 0 })),
      npcs: [],
      exits: [],
      onEnter: async () => {
        const f = F();
        f.scripted = true;
        await say('zhuge', '（夜深。風向轉了……）');
        f.addNpc({ id: 'caoren', look: L.caoren, x: 17, y: 25, dir: 3, ghost: 1 });
        f.addNpc({ id: 'caohong', look: L.caohong, x: 16, y: 26, dir: 3, ghost: 1 });
        await f.walkNpc('caoren', 17, 19);
        await sayE('caoren', '城門大開，劉備已經逃了？哼，倉皇得連糧食都沒帶走。');
        await sayE('caohong', '兄長，兵士走了一天，就在城裡歇一晚吧！');
        await sayE('caoren', '也好。生火造飯，明早渡河追擊。');
        await narr('三更時分，城中忽然狂風大作。');
        f.world.scene.fog.color.set('#4a2418'); f.world.scene.background.set('#3a1c14');
        const pts = WL.world.particles(f.world.scene, f.map, { parts: 'embers' }); const prevU = f.world.update; f.world.update = (dt, t) => { prevU(dt, t); pts.update(dt, t); };
        C.post.warm = 2.4; C.post.bloom = 1.2; WL.sfx.fire(); C.flash(.7, .9);
        await C.wait(.5); WL.sfx.fire();
        await narr('西、南、北三門同時火起，屋頂上的焰硝一點就著。火借風勢，滿城通紅！');
        await sayE('caoren', '又是火！東門！往東門走！');
        await say('zhaoyun', '曹仁！常山趙子龍在此！');
        await WL.battle.run(['caohong', 'caoren', 'captain'], { story: 1, boss: 1, terrain: 'fire', lvl: 5, hp: .7,
          intro: [['諸葛亮', '東門外白河上游，雲長將軍已經用沙袋截住河水。只要把他們逼出東門——', L.zhuge]] });
        await narr('曹軍狼狽逃出東門，又遭白河決堤之水沖擊，人馬淹死無數。');
        const ferry = flag('sl_join') && !flag('sl_ferry');
        await narr(ferry ? '劉備率軍民連夜往南撤，要渡過白河，退往樊城……' : '劉備率軍民渡過白河，退入樊城。但曹操大軍緊追不捨……');
        setf('xy_fire'); delete G.flags.xy_lock;
        G.healAll();
        f.scripted = false;
        await C.fadeOut(.6);
        await F().enter('world', 26, 18, 0, { quiet: true });
        if (ferry) { await sceneFerry(); WL.sfx.music('world'); }
        await narr('（樊城也守不住了。往南渡過漢水，前往襄陽。）');
      },
    });
  })();

  // ════════════════ 長坂坡 ════════════════
  (function () {
    const g = new Grid(46, 26, '.');
    g.scatter(0, 0, 45, 25, ',', .35, '.');
    g.fill(38, 0, 40, 25, '~').fill(38, 12, 40, 13, '=');
    g.fill(41, 0, 45, 25, '.').scatter(41, 0, 45, 25, 'T', .3);
    g.fill(4, 3, 12, 7, 'f').fill(16, 17, 26, 21, 'f').fill(26, 3, 33, 6, 'f');
    g.line([[0, 13], [12, 13], [20, 10], [30, 12], [38, 12]], ':');
    g.scatter(0, 0, 45, 0, 'T', .8).scatter(0, 25, 37, 25, 'T', .8);
    for (const [x, y, c] of [[14, 6, 'W'], [22, 15, 'W'], [33, 18, 'Y'], [8, 20, 'Y'], [29, 9, 'b'], [5, 16, 'r'], [35, 8, 'W'], [36, 16, 'W'], [10, 10, 'b'], [24, 8, 'r']]) g.set(x, y, c);
    g.scatter(0, 1, 37, 24, 'R', .04, '.,').scatter(0, 1, 37, 24, 'g', .08, '.,');
    g.set(9, 22, 'e');
    M.changban = Object.assign(g.done(), {
      id: 'changban', name: '長坂坡', music: 'sad', terrain: 'field', noFollow: true,
      light: { sky: '#b0a898', fog: '#b0a690', sun: '#ffd8a8', amb: .58, parts: 'leaves', warm: 1.2, sat: .95 },
      enc: () => flag('cb_solo') && !flag('cb_found') ? { table: 'changban', rate: .05, lvl: 5, terrain: 'field' } : null,
      exits: [{ x: 0, y: 1, h: 24, to: 'world', tx: 19, ty: 29, dir: 0, cond: () => !flag('cb_solo') || flag('cb_done'), deny: async () => { await say('zhaoyun', '（主公的家眷還在亂軍之中……不能回頭！）'); F().teleport(2, F().pos.y, 2); } }],
      npcs: [
        { id: 'ladygan', x: 6, y: 18, dir: 0, cond: () => !flag('cb_gan'), talk: async () => {
          await say('ladygan', '子龍將軍！是你……我還以為再也見不到任何人了。');
          await say('zhaoyun', '夫人受驚了！小主人呢？糜夫人呢？');
          await say('ladygan', '亂軍衝散的時候，糜夫人抱著阿斗往南邊去了……好像在那口枯井旁邊。');
          await say('zhaoyun', '末將先送夫人到長坂橋，翼德將軍在那裡。');
          await C.fadeOut(.4); F().removeNpc('ladygan'); setf('cb_gan'); await C.fadeIn(.4);
          await narr('趙雲將甘夫人送到橋邊，又調轉馬頭，殺回亂軍之中。（去南邊的井邊找糜夫人）');
        } },
        { id: 'mi', look: Object.assign({}, L.ladygan, { robe: '#5a5a6a' }), name: '糜夫人', x: 10, y: 22, dir: 3, cond: () => !flag('cb_found'), talk: sceneMi },
        { id: 'refugee1', look: L.farmer, name: '百姓', x: 15, y: 12, dir: 0, talk: ['曹軍的騎兵一下子就衝過來了……我的孩子……', '有位白袍將軍往西邊殺過去了！'] },
        { id: 'refugee2', look: L.granny, name: '老婦', x: 24, y: 13, dir: 1, talk: ['老身走不動了……將軍，別管我，快去救皇叔的家人吧。'] },
        { id: 'refugee3', look: L.child, name: '孩童', x: 31, y: 14, dir: 1, talk: ['娘說，只要過了那座橋就安全了。'] },
        { id: 'zhangfei', look: L.zhangfei, x: 41, y: 12, dir: 1, cond: () => !flag('cb_done'), talk: async () => { if (!flag('cb_found')) await say('zhangfei', '子龍！大哥的家眷呢？俺守著這座橋，你快去找！'); } },
      ],
      events: [
        { id: 'start', x: 1, y: 1, w: 4, h: 24, once: true, run: sceneChangbanStart },
        { id: 'laststand', x: 22, y: 1, w: 2, h: 24, cond: () => flag('cb_found') && flag('sl_rear') && !flag('sl_dead'), run: sceneLastStand },
        { id: 'bridge', x: 34, y: 1, w: 4, h: 24, cond: () => flag('cb_found') && !flag('cb_done') && (!flag('sl_rear') || flag('sl_dead')), run: sceneBridge },
      ],
    });
  })();

  let savedParty = null;
  async function sceneChangbanStart() {
    const f = F();
    await narr('當陽長坂。天剛破曉，曹操的五千虎豹騎一日一夜追了三百餘里，衝進了逃難的人群。');
    await narr('哭喊聲四起。劉備身邊只剩百餘騎……混亂中，趙雲不見了蹤影。');
    await U.say('糜芳', '（滿身是血）主公！子龍……子龍他往北投曹去了！', L.soldier);
    await say('liubei', '胡說！子龍與我患難之交，豈會背我？他必有原因。');
    if (flag('sl_join') && !flag('sl_rear')) await sceneRearguard();
    await narr('——此刻的趙雲，正獨自一人，在亂軍之中尋找劉備的家眷。');
    savedParty = G.party.filter(id => id !== 'shenlie');
    G.flags.cb_party = savedParty.join(',');
    G.party = ['zhaoyun'];
    G.mem.zhaoyun.troops = G.maxT('zhaoyun');
    setf('cb_solo');
    f.player.group.parent.remove(f.player.group);
    const a = new WL.world.Actor(L.zhaoyun, {}); f.world.scene.add(a.group); f.player = a; f.teleport(f.pos.x, f.pos.y, 2);
    await say('zhaoyun', '（主公把家眷託付給我，我卻……不，絕不能就這樣回去！）');
    await narr('（操控趙雲，在長坂坡上尋找甘夫人與阿斗。路上可能遇到曹軍。）');
  }

  async function sceneMi() {
    const f = F();
    await U.say('糜夫人', '子龍將軍……阿斗在這裡。他睡著了，一路上都沒有哭。', Object.assign({}, L.ladygan, { robe: '#5a5a6a' }));
    await say('zhaoyun', '夫人快上馬！末將步行護送！');
    await U.say('糜夫人', '我腿上中了箭，走不動了。將軍只有一匹馬，帶上我，你們都逃不出去。', Object.assign({}, L.ladygan, { robe: '#5a5a6a' }));
    await U.say('糜夫人', '皇叔半生飄零，只有這一點骨血。請將軍……一定要把他帶到皇叔身邊。', Object.assign({}, L.ladygan, { robe: '#5a5a6a' }));
    await say('zhaoyun', '夫人——！');
    await C.fadeOut(.8);
    f.removeNpc('mi');
    setf('cb_found');
    await C.fadeIn(.8);
    await narr('趙雲解開勒甲絛，放下護心鏡，將阿斗緊緊揣在懷中。');
    await say('zhaoyun', '小主人，抓緊了。子龍就算拼了這條命，也要帶你出去！');
    await sayE('zhanghe', '那白袍小將，留下懷中之物！河北張郃在此！');
    G.mem.zhaoyun.troops = G.maxT('zhaoyun');
    await WL.battle.run(['zhanghe'], { story: 1, boss: 1, terrain: 'field', lvl: 2, hp: .65,
      intro: [['趙雲', '擋我者死！', L.zhaoyun]] });
    await narr('趙雲殺退張郃，在亂軍中七進七出，一路往東邊的長坂橋衝去。（往東走）');
  }

  async function sceneBridge() {
    const f = F();
    f.scripted = true;
    await say('zhaoyun', '翼德！救我！');
    await say('zhangfei', '子龍快過橋！追兵交給俺！');
    await C.fadeOut(.5);
    f.teleport(40, 12, 1);
    f.removeNpc('zhangfei');
    f.addNpc({ id: 'zhangfei', look: L.zhangfei, x: 37, y: 12, dir: 1 });
    f.addNpc({ id: 'caochun', look: L.caochun, x: 30, y: 12, dir: 2, ghost: 1 });
    f.addNpc({ id: 'soldier1', look: L.caochun, x: 29, y: 11, dir: 2, ghost: 1 });
    f.addNpc({ id: 'soldier2', look: L.cao_s, x: 29, y: 13, dir: 2, ghost: 1 });
    await C.fadeIn(.5);
    await narr('張飛獨自一人，橫矛立馬在長坂橋上。橋東的樹林裡，塵土飛揚，似有伏兵。');
    await sayE('caochun', '橋上那黑臉的是誰？……樹林裡好像有人。小心有詐！');
    WL.sfx.drum(); C.flash(.3, .4);
    await say('zhangfei', '燕人張翼德在此！誰敢與我決一死戰！！');
    WL.sfx.drum(); C.flash(.3, .4);
    await say('zhangfei', '戰又不戰，退又不退，卻是何故！！！');
    await narr('一聲大喝，如雷貫耳。曹軍前排的戰馬受驚，連連後退。');
    await sayE('caochun', '……慌什麼！他只有一個人！虎豹騎，衝過去！');
    G.party = (savedParty || (G.flags.cb_party || 'zhuge,liubei,guanyu,zhangfei,zhaoyun').split(',')).filter(id => id !== 'shenlie' && G.mem[id]);
    G.healAll();
    await say('zhuge', '（橋東）子龍、翼德，亮來了！');
    await WL.battle.run(['tiger', 'caochun', 'tiger'], { story: 1, boss: 1, terrain: 'bridge', lvl: 6,
      intro: [['張飛', '軍師！你來得正好，一起把他們趕回去！', L.zhangfei]] });
    f.removeNpc('caochun'); f.removeNpc('soldier1'); f.removeNpc('soldier2');
    await narr('虎豹騎敗退。張飛當即拆斷長坂橋，曹軍一時無法渡河。');
    await say('zhaoyun', '主公！小主人……平安無事。（雙手奉上阿斗）');
    await say('liubei', '……子龍。為了這孩子，險些折我一員大將！');
    await say('zhaoyun', '主公……！子龍就算肝腦塗地，也報答不了主公的恩情。');
    if (flag('sl_dead') && !flag('sl_grief')) { setf('sl_grief'); await sceneBridgeGrief(); }
    await say('zhuge', '主公，曹軍拆橋之後必定繞道追來。往東去漢津，雲長將軍已經去江夏借船了。');
    setf('cb_done');
    f.scripted = false;
    await C.fadeOut(.6);
    await F().enter('world', 34, 31, 2, { quiet: true });
    await narr('（往東走，渡河前往江夏。）');
  }

  async function sceneEnding() {
    setf('jx_end');
    WL.sfx.music('title');
    await narr('漢津口。前有大江，後有追兵。就在這時，上游駛來一列戰船。');
    await say('guanyu', '大哥！我向劉琦公子借得一萬水軍，來接大家了！');
    await U.say('劉琦', '叔父受苦了！江夏城中糧草充足，請叔父安心歇息。', L.liuqi);
    await say('liubei', '雲長、琦兒……好，好。');
    if (flag('sl_dead')) { await C.fadeOut(.6); await C.fadeIn(.6); await sceneRise(); WL.sfx.music('title'); }
    await C.fadeOut(.6); await C.fadeIn(.6);
    await narr('江夏城頭。孔明遙望東南，江水滔滔。');
    await say('liubei', '先生，曹操得了荊州水軍，順江而下，江夏也守不住啊。');
    await say('zhuge', '主公，曹操大軍壓境，最慌的不是我們——是江東的孫權。');
    await say('zhuge', '亮願借一葉扁舟，往江東走一趟。憑三寸不爛之舌，說孫權與我們聯手抗曹。');
    await say('zhuge', '到那時……南北之勢，便可見分曉。');
    await say('zhangfei', '軍師又要一個人去？俺陪你！');
    await say('zhuge', '翼德將軍那一嗓子，怕是會把江東的文武全嚇跑。哈哈。');
    await U.banner('第一章　臥龍出山　完', '下一章：赤壁', 3600);
    await narr('感謝遊玩！你可以繼續在荊州各地練功、存檔，江夏城中有商店與客棧。');
    G.chapter = 2;
  }

  WL.story = WL.story || {};
  WL.story.townMenu = townMenu;
})();
