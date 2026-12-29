// 第二章　赤壁 — 地圖配置、台詞、原創支線（新野義勇・阿禾）皆為本作原創；人物與事件取自三國歷史與《三國演義》
//   江夏 → 乘船到柴桑（舌戰群儒、智激孫權、夜訪周瑜）→ 三江口水寨（群英會、草船借箭、苦肉計、龐統連環計、周瑜病倒）
//   → 南屏山七星壇借東風 → 趙雲接應回夏口、調兵遣將 → 黃蓋火船（操作黃蓋、甘寧、周瑜）→ 烏林截擊 → 華容道（操作關羽）→ 回夏口
//   旗標一律 c2_ 開頭。
(function () {
  const WL = window.WL; const D = WL.data, G = WL.G, U = WL.ui, C = WL.core, M = WL.maps;
  const F = () => WL.field;
  const L = D.LOOK, H = D.HEROES;
  const flag = k => !!G.flags[k];
  const setf = k => { G.flags[k] = 1; };
  const narr = t => U.narr(t);

  // ════════════════ 人物、敵軍、道具 ════════════════
  Object.assign(L, {
    sunquan: { skin: '#e0b994', hair: '#3a2a26', hat: 'guan', hatC: '#6a2e2a', robe: '#7a3a34', trim: '#a08a50', belt: '#5a3a2a', weapon: 'sword', beard: 'short', beardC: '#5a3446', stern: 1 },
    zhouyu: { skin: '#e6c4a2', hair: '#221c1a', hat: 'guan', hatC: '#3a3632', robe: '#8a3c34', armor: '#6a5a50', trim: '#a08a50', weapon: 'sword', gentle: 1 },
    lusu: { skin: '#dcb48e', hair: '#2a2420', hat: 'guan', hatC: '#4a4038', robe: '#6a6248', trim: '#8a7a4a', belt: '#4a3a2a', beard: 'thin', gentle: 1 },
    huanggai: { skin: '#c9a07a', hair: '#8a847a', hat: 'helmet', hatC: '#6a4a3a', plume: '#8a3a30', robe: '#6a3a30', armor: '#5e5048', weapon: 'sword', beard: 'long', beardC: '#8a847a', stern: 1 },
    ganning: { skin: '#c49a74', hair: '#1e1a18', hat: 'band', hatC: '#8a3a30', robe: '#5a4a3a', armor: '#4c4a46', weapon: 'glaive', tassel: '#8a6a3a', beard: 'short', stern: 1 },
    pangtong: { skin: '#c49a74', hair: '#2a2420', hat: 'lunjin', hatC: '#3a3a34', robe: '#5a5444', trim: '#3a3a34', weapon: 'fan', beard: 'bushy' },
    jianggan: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#3a3a44', robe: '#5a6070', trim: '#8a7a4a', beard: 'thin' },
    zhangzhao: { skin: '#dcb48e', hair: '#9a948a', hat: 'guan', hatC: '#2e2c2a', robe: '#4a4a54', trim: '#8a7a4a', beard: 'long', beardC: '#9a948a', gentle: 1 },
    scholar: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#3a3a34', robe: '#5a5a4c', trim: '#7a6a48', beard: 'thin' },
    scholar2: { skin: '#dcb48e', hair: '#2a2420', hat: 'guan', hatC: '#4a3a30', robe: '#4e5a58', trim: '#7a6a48', beard: 'short' },
    chengpu: { skin: '#d4ab84', hair: '#7a7468', hat: 'helmet', hatC: '#6a4a3a', plume: '#6a3a30', robe: '#6a3a30', armor: '#5a5048', weapon: 'spear', beard: 'short', beardC: '#7a7468', stern: 1 },
    dingfeng: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#6a4a3a', plume: '#7a3a30', robe: '#7a4234', armor: '#6a5a4c', weapon: 'spear', stern: 1 },
    wu_s: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#6a4a3a', robe: '#7a4234', armor: '#6a5a4c', weapon: 'spear' },
    caocao: { skin: '#d8b08a', hair: '#1e1a18', hat: 'guan', hatC: '#2a2a32', robe: '#3a3e52', trim: '#8a7a4a', armor: '#4a5060', weapon: 'sword', beard: 'short', stern: 1 },
    zhangliao: { skin: '#d8b08a', hair: '#1e1a18', hat: 'helmet', hatC: '#4a4e5a', plume: '#3e4a63', robe: '#2e3648', armor: '#525a6c', weapon: 'glaive', beard: 'short', stern: 1 },
    xuhuang: { skin: '#c49a74', hair: '#1e1a18', hat: 'helmet', hatC: '#4a4a52', robe: '#36405a', armor: '#4e5668', weapon: 'axe', beard: 'bushy', stern: 1, big: 1 },
    navy: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#3e4a63', robe: '#3e4a63', armor: '#4f586a', weapon: 'spear' },
    navyarcher: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#36405a', robe: '#36405a', armor: '#4a5266', weapon: 'bow' },
    pirate: { skin: '#c49a74', hair: '#2a2420', hat: 'band', hatC: '#3a4a4a', robe: '#4e5a50', weapon: 'axe' },
    pirateboss: { skin: '#b88a64', hair: '#1e1a18', hat: 'band', hatC: '#2e4a4a', robe: '#3e4a44', armor: '#4e5048', weapon: 'glaive', beard: 'bushy', big: 1, stern: 1 },
    boatman: { skin: '#c9a07a', hair: '#3a3028', hat: 'cap', hatC: '#6a6048', robe: '#6a6a54', belt: '#4a3a2a' },
  });
  Object.assign(H, {
    lusu: { name: '魯肅', zi: '子敬', title: '江東謀士', str: 46, int: 88, lead: 76, agi: 58, troops: 300, grow: 40, tac: ['heal', 'guard'], look: L.lusu,
      bio: '臨淮東城人，家富而好施。力主孫劉聯合抗曹，為人忠厚，常在孔明與周瑜之間周旋。' },
    huanggai: { name: '黃蓋', zi: '公覆', title: '江東老將', str: 84, int: 62, lead: 84, agi: 58, troops: 440, grow: 50, tac: ['fire'], look: L.huanggai,
      bio: '零陵泉陵人，歷事孫堅、孫策、孫權三代。年過半百，仍願以身為餌，詐降曹營。' },
    ganning: { name: '甘寧', zi: '興霸', title: '江東猛將', str: 94, int: 58, lead: 80, agi: 92, troops: 410, grow: 50, look: L.ganning,
      bio: '巴郡臨江人，少時為江上遊俠，船繫錦帆、身佩鈴鐺，人稱「錦帆賊」。後歸孫權，驍勇冠絕江東。' },
    zhouyu: { name: '周瑜', zi: '公瑾', title: '大都督', str: 78, int: 96, lead: 95, agi: 76, troops: 460, grow: 52, tac: ['fire', 'blaze', 'rally'], look: L.zhouyu,
      bio: '廬江舒縣人，與孫策同年，總角之交。精通音律，人稱「美周郎」。統領江東水軍，主持赤壁之戰。' },
  });
  Object.assign(D.ENEMIES, {
    pirate: { name: '江賊', look: L.pirate, str: 64, int: 26, lead: 46, agi: 64, troops: 290, exp: 28, gold: 30 },
    pirateboss: { name: '江賊頭目', look: L.pirateboss, army: 'pirate', str: 82, int: 34, lead: 60, agi: 70, troops: 820, exp: 130, gold: 140, boss: 1 },
    navy: { name: '曹軍水兵', look: L.navy, str: 68, int: 40, lead: 54, agi: 56, troops: 380, exp: 32, gold: 30 },
    navyarcher: { name: '曹軍弩手', look: L.navyarcher, str: 62, int: 52, lead: 50, agi: 54, troops: 350, exp: 34, gold: 32, tac: ['e_arrow'], tacP: .35 },
    ncaptain: { name: '曹軍水軍校尉', look: L.cao_c, str: 78, int: 56, lead: 68, agi: 60, troops: 560, exp: 46, gold: 44 },
    routed: { name: '曹軍潰兵', look: L.cao_s, str: 60, int: 34, lead: 42, agi: 50, troops: 300, exp: 26, gold: 22 },
    bowwall: { name: '曹營弩陣', look: L.navyarcher, army: 'navyarcher', str: 26, int: 30, lead: 999, agi: 40, troops: 99999, exp: 90, gold: 0, boss: 1, tac: ['e_arrow'], tacP: .5 },
    mojie: { name: '毛玠', look: L.cao_c, army: 'navy', str: 72, int: 70, lead: 80, agi: 60, troops: 1500, exp: 300, gold: 260, boss: 1, tac: ['e_arrow', 'e_heal'], tacP: .3 },
    zhangliao: { name: '張遼', look: L.zhangliao, str: 94, int: 78, lead: 92, agi: 86, troops: 2300, exp: 480, gold: 400, boss: 1, tac: ['e_rally'], tacP: .2 },
    xuhuang: { name: '徐晃', look: L.xuhuang, str: 90, int: 64, lead: 86, agi: 70, troops: 2100, exp: 440, gold: 360, boss: 1 },
  });
  Object.assign(D.ITEMS, {
    w_fan2: { name: '羽扇', price: 0, slot: 'wpn', atk: 3, int: 14, desc: '智力 +14。舌戰群儒之後，魯肅所贈的白羽扇（劇情取得）' },
    w_bells: { name: '錦帆鈴', price: 0, slot: 'wpn', atk: 13, desc: '武力 +13。甘寧解下的一串鈴鐺，繫在兵器上叮噹作響（劇情取得）' },
    a_wu: { name: '江東皮鎧', price: 380, slot: 'arm', def: 14, desc: '統率 +14。江東水軍的輕甲，落水也浮得起來' },
    w_jiang: { name: '江東長刀', price: 520, slot: 'wpn', atk: 19, desc: '武力 +19' },
  });
  Object.assign(D.SHOPS, {
    chaisang: ['w_jiang', 'a_wu', 'w_halberd', 'salve2', 'ration', 'incense', 'book'],
    xiakou: ['w_jiang', 'a_wu', 'a_scale', 'salve2', 'ration', 'incense', 'book'],
  });
  Object.assign(D.ENCOUNTERS, {
    jiang: [['pirate'], ['pirate', 'pirate'], ['pirate', 'navyarcher'], ['pirate']],
    jiangN: [['navy', 'navyarcher'], ['routed', 'routed', 'navy'], ['ncaptain', 'routed'], ['navyarcher', 'navyarcher']],
    wulin: [['routed', 'routed'], ['navy', 'routed', 'navyarcher'], ['ncaptain', 'navy'], ['routed', 'ncaptain', 'routed']],
  });
  const NAMES = { sunquan: '孫權', zhouyu: '周瑜', pangtong: '龐統', jianggan: '蔣幹', zhangzhao: '張昭', chengpu: '程普', dingfeng: '丁奉', caocao: '曹操', zhangliao: '張遼', xuhuang: '徐晃', kanze: '闞澤' };
  const say = (id, text) => U.say(H[id] ? H[id].name : (NAMES[id] || id), text, L[id] || null);
  const sayAs = (name, look, text) => U.say(name, text, look);
  const ahe = () => flag('sl_dead');   // 沈烈戰死、阿禾成為孔明的學生，才有阿禾這條支線
  const topLvl = () => Math.max(...Object.keys(G.mem).map(id => G.mem[id].lvl));
  // 隊伍切換：存下原本的隊伍，之後再還原
  function stash(key) { G.flags[key] = G.party.filter(id => !['lusu', 'ganning', 'huanggai', 'zhouyu'].includes(id)).join(','); }
  function restore(key) {
    let ids = String(G.flags[key] || '').split(',').filter(id => G.mem[id]);
    if (!ids.length) ids = String(G.flags.c2_party || '').split(',').filter(id => G.mem[id]);
    G.party = ids.length ? ids : ['zhuge'];
    for (const id of G.party) G.mem[id].troops = Math.max(G.mem[id].troops, Math.round(G.maxT(id) * .6));
  }
  function guest(id) { const lv = Math.max(1, topLvl()); if (!G.mem[id]) G.join(id, lv); else { G.mem[id].lvl = Math.max(G.mem[id].lvl, lv - 1); if (!G.party.includes(id)) G.party.push(id); } G.mem[id].troops = G.maxT(id); }

  // ════════════════ 長江（第二章的世界地圖）════════════════
  const WPOS2 = { xiakou: [6, 24], chaisang: [48, 26], sanjiang: [30, 21], nanping: [22, 27], wulin: [26, 9], huarong: [8, 5] };
  (function () {
    const g = new WL.Grid(56, 36, ',');
    g.scatter(0, 0, 55, 35, '.', .45, ',');
    // 長江橫貫：南岸是江東，北岸是曹營
    g.fill(0, 15, 55, 18, '~').fill(0, 14, 55, 14, '~').set(0, 19, '~').set(1, 19, '~');
    g.scatter(0, 13, 55, 13, '~', .35); g.scatter(0, 19, 55, 19, '~', .25);
    // 北岸：赤壁的斷崖、烏林的林子、華容的沼澤
    const mh = d => d < .3 ? 3 : d < .6 ? 2 : 1;
    g.ellipse(36, 11, 6, 2, 'M', mh, .9).ellipse(48, 7, 6, 5, 'M', mh, .85).ellipse(16, 2, 5, 2, 'M', mh, .8);
    g.scatter(18, 4, 34, 12, 'T', .28, ',.').scatter(0, 0, 16, 12, 'm', .35, ',.').scatter(0, 0, 16, 12, 'R', .14, ',.m');
    // 南岸：南屏山、柴桑附近的丘陵、江邊的蘆葦
    g.ellipse(21, 31, 5, 4, 'M', mh, .9).ellipse(52, 32, 4, 3, 'M', mh, .8).ellipse(38, 32, 4, 2, 'M', mh, .7);
    g.scatter(0, 20, 55, 22, 'R', .16, ',.').scatter(10, 26, 40, 35, 'T', .14, ',.').scatter(0, 28, 12, 35, 'T', .25, ',.');
    // 道路
    g.line([[6, 25], [14, 25], [22, 27]], ':').line([[22, 27], [26, 24], [30, 22]], ':').line([[30, 22], [38, 24], [44, 22], [48, 26]], ':');
    g.line([[44, 20], [44, 22]], ':');
    g.line([[8, 13], [8, 9], [8, 6]], ':').line([[8, 12], [16, 12], [24, 11], [26, 10]], ':');
    g.fill(8, 19, 8, 20, ':').fill(7, 19, 9, 19, '=');      // 夏口渡口
    g.fill(7, 13, 9, 13, '=');                              // 北岸渡口
    g.fill(43, 19, 45, 19, '=');                            // 柴桑渡口
    for (const [x, y] of Object.values(WPOS2)) g.fill(x - 1, y - 1, x + 1, y + 1, ':');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.r[y][x] === ':' || g.r[y][x] === '=') g.hr[y][x] = '0';
    M.jiangdong = Object.assign(g.done(), {
      id: 'jiangdong', name: '長江', music: 'world', actorScale: .62, camH: 9.5, camD: 11.5, fov: 34, outer: 'grass2', speed: 1.15,
      light: { sky: '#9cb0b8', fog: '#a8b8b8', fogNear: 26, fogFar: 54, sun: '#ffe0b8', amb: .64, parts: 'leaves', warm: 1.05 },
      dofRange: 3.5, dofBlur: 7, deepWater: 1,
      prep: (m) => {
        const burnt = flag('c2_fire');
        m.props = [
          { t: 'castle', x: 6, y: 24, walk: 1, roof: 'red' }, { t: 'castle', x: 48, y: 26, walk: 1, roof: 'red' }, { t: 'fort', x: 30, y: 21, walk: 1 },
          { t: 'hut', x: 22, y: 27, walk: 1 }, { t: 'fort', x: 26, y: 9, walk: 1 }, { t: 'village', x: 8, y: 5, walk: 1 },
          // 江東的船隊停在三江口；曹軍的連環船在北岸（火攻之後只剩焦黑的殘骸）
          { t: 'ship', x: 28, y: 18, len: 3, flag: '#8a3a30' }, { t: 'ship', x: 32, y: 18, len: 3, flag: '#8a3a30' },
          ...[0, 1, 2, 3].map(k => ({ t: 'ship', x: 30 + k * 4, y: 14, len: 3, chain: k > 0, burn: burnt, flag: '#3e4a63', sail: '#6a6a62' })),
          { t: 'ship', x: 7, y: 17, len: 2, wid: 1, rot: 1 },
        ];
      },
      enc: (x, y) => y >= 19 ? { table: 'jiang', rate: .045, lvl: 6, terrain: 'shore' } : y <= 13 ? { table: 'jiangN', rate: .055, lvl: 8, terrain: 'marsh' } : null,
      exits: [
        { x: 48, y: 26, to: 'chaisang', tx: 17, ty: 24, dir: 3, walkIn: 1 },
        { x: 30, y: 21, to: 'sanjiang', tx: 17, ty: 23, dir: 3, cond: () => flag('c2_zhouyu'), deny: async () => { await narr('三江口：江東水軍的大寨，沒有都督的軍令，誰也進不去。'); F().teleport(30, 22, 0); } },
        { x: 22, y: 27, to: 'nanping', tx: 14, ty: 28, dir: 3, cond: () => flag('c2_ill') && !flag('c2_wind'), deny: async () => { await narr(flag('c2_wind') ? '南屏山上，七星壇的旗幡在東南風中獵獵作響。' : '南屏山：江邊的一座小山，山頂平坦，可以望見對岸的曹營。'); F().teleport(22, 26, 0); } },
        { x: 26, y: 9, to: 'wulin', tx: 42, ty: 10, dir: 1, cond: () => flag('c2_fire') && !flag('c2_wulin'), deny: async () => { await narr(flag('c2_wulin') ? '烏林只剩一片焦黑的營寨。' : '烏林：曹操的陸寨，旌旗連綿數十里。'); F().teleport(26, 10, 0); } },
      ],
      events: [
        { id: 'xiakou', x: 6, y: 24, run: () => sceneXiakou() },
        { id: 'huarong', x: 8, y: 5, run: async () => { await narr(flag('c2_huarong') ? '華容道：泥濘的小路通往北方的江陵。' : '華容小道，泥濘難行，兩旁盡是蘆葦和沼澤。'); F().teleport(8, 6, 0); } },
        { id: 'chibi', x: 36, y: 21, w: 2, run: async () => { await narr(flag('c2_fire') ? '赤壁的崖壁被大火燻得通紅。江面上，焦黑的船骸隨波漂盪。' : '對岸的崖壁赤紅如血，崖下是曹軍用鐵鍊連成一片的戰船。'); } },
        { id: 'ferryS', x: 8, y: 19, run: async () => {
          if (!flag('c2_fire')) { await narr('夏口渡口。對岸是曹軍的地界，現在渡江太危險了。'); F().teleport(8, 20, 0); return; }
          await narr('乘船渡江，往北岸去。'); await C.fadeOut(.4); F().teleport(8, 12, 3); await C.fadeIn(.4);
        } },
        { id: 'ferryN', x: 8, y: 13, run: async () => { await narr('乘船渡江，回南岸的夏口。'); await C.fadeOut(.4); F().teleport(8, 20, 0); await C.fadeIn(.4); } },
        { id: 'chaisangdock', x: 43, y: 19, w: 3, run: async () => { await narr('柴桑渡口。江東的船來來往往。'); F().teleport(44, 20, 0); } },
      ],
    });
  })();

  // 從荊州的江夏進入第二章
  async function fromJiangxia() {
    const f = F();
    if (!flag('c2_start')) return sceneLusu();
    const k = await U.list([{ label: '進城（住宿・商店）' }, { label: '乘船往夏口（長江）' }, { label: '離開' }], { title: '江夏', info: 1 });
    if (k === 0) { await WL.story.townMenu('江夏', 'jiangxia'); f.teleport(44, 31, 3); }
    else if (k === 1) { await C.fadeOut(.4); await F().enter('jiangdong', 6, 25, 0, { quiet: true }); }
    else f.teleport(44, 31, 3);
  }
  async function sceneXiakou() {
    const f = F();
    if (flag('c2_huarong') && !flag('c2_end')) return sceneEnding();
    if (flag('c2_end') && WL.ch3) return WL.ch3.fromXiakou();
    const opts = [{ label: '進城（住宿・商店）' }, { label: '乘船回江夏（荊州）', disabled: !flag('c2_escape') && !flag('c2_end'), sub: flag('c2_escape') ? '' : '現在正在江東，不能回去' }, { label: '離開' }];
    const k = await U.list(opts, { title: '夏口', info: 1 });
    if (k === 0) { await WL.story.townMenu('夏口', 'xiakou'); f.teleport(6, 25, 0); }
    else if (k === 1) { await C.fadeOut(.4); await F().enter('world', 44, 31, 3, { quiet: true }); }
    else f.teleport(6, 25, 0);
  }

  // ════════════════ 江夏：魯肅來訪 ════════════════
  async function sceneLusu() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('town');
    await U.banner('第二章　赤壁', '建安十三年・冬', 3200);
    await narr('江夏城。城外的草棚裡升起炊煙，從長坂逃出來的百姓總算有了落腳之處。');
    await narr('這天，一艘江東的快船停靠在城下。');
    await say('lusu', '在下江東魯肅，字子敬。聽說劉皇叔脫險，吳侯特命肅前來弔唁劉荊州，順道……拜見皇叔。');
    await say('liubei', '子敬先生遠道而來，備感激不盡。');
    await say('lusu', '皇叔，恕肅直言。曹操得了荊州，下一步必取江東。皇叔今後……有何打算？');
    await say('zhuge', '（搖扇）我主與蒼梧太守吳巨有舊，正打算前去投奔。');
    await say('lusu', '吳巨？那是個庸人，自身難保，如何能託付大事！不如與吳侯聯手，共抗曹操——');
    await say('zhuge', '……子敬此言，正合亮意。只是吳侯心意未定，江東文武又多主降。');
    await say('lusu', '所以肅想請先生，隨肅到柴桑走一趟。');
    await say('liubei', '先生一人前往？江東人生地不熟，萬一……');
    await say('zhuge', '主公放心。亮此去，三寸不爛之舌，勝過百萬之師。');
    await say('zhangfei', '俺不放心！讓俺陪軍師去！');
    await say('zhuge', '翼德將軍的嗓門，怕是一開口，江東的文官就全嚇跑了。哈哈。');
    if (ahe()) {
      await say('ahe', '軍師先生！我、我可以跟去嗎？我會幫先生拿書、磨墨……還有，旗子我也會帶著！');
      await say('zhuge', '……也好。你要學的字，路上也能教。');
      await say('lusu', '（笑）先生出使，還帶著一位小書童。');
    }
    await narr('劉備率眾將退守夏口，孔明則隨魯肅登上快船，順江東下，前往江東的都城——柴桑。');
    stash('c2_party');
    G.party = ['zhuge']; guest('lusu');
    G.mem.zhuge.troops = G.maxT('zhuge'); G.tp = G.tpMax();
    setf('c2_start');
    await C.fadeOut(.6);
    f.scripted = false;
    await F().enter('jiangdong', 44, 20, 0, { quiet: true });
    await say('lusu', '先生，柴桑就在東南不遠。這一帶江面常有江賊出沒，小心些。');
    await narr('（隊伍暫時只有孔明與魯肅。往東南走，進入柴桑城。）');
  }

  // ════════════════ 柴桑 ════════════════
  (function () {
    const g = new WL.Grid(34, 26, ':');
    g.scatter(0, 0, 33, 25, 'd', .1, ':');
    g.fill(0, 0, 33, 0, 'c').fill(0, 0, 0, 25, 'c').fill(33, 0, 33, 25, 'c').fill(0, 25, 33, 25, 'c');
    g.fill(16, 25, 18, 25, ';');
    g.fill(16, 7, 18, 24, ';').fill(2, 14, 31, 15, ';');
    // 吳侯府前的廣場
    g.fill(11, 6, 23, 8, ';');
    for (const [x, y, c] of [[3, 3, 'W'], [30, 3, 'Y'], [3, 22, 'W'], [30, 22, 'Y'], [11, 21, 'Y'], [23, 21, 'W'], [12, 7, 'L'], [22, 7, 'L'], [14, 17, 'k'], [15, 17, 'K'], [20, 17, 'k'], [21, 12, 'K'], [12, 12, 'k'], [1, 9, 'b'], [32, 9, 'b'], [15, 23, 'L'], [19, 23, 'L'], [9, 10, 'n']]) g.set(x, y, c);
    g.fill(25, 19, 30, 21, 'g').fill(2, 18, 6, 19, 'g');
    g.set(27, 12, 'e');
    M.chaisang = Object.assign(g.done(), {
      id: 'chaisang', name: '柴桑', music: 'town', terrain: 'town',
      light: { sky: '#a4b0b4', fog: '#b0b6b4', sun: '#ffe4c0', amb: .64, parts: 'petals', warm: 1.08 },
      props: [
        { t: 'house', x: 12, y: 1, w: 10, d: 4, roof: 'red', wall: 'plaster', door: 4, wh: 2, rh: 1.4, lantern: 1 },
        { t: 'house', x: 3, y: 8, w: 5, d: 3, roof: 'tile', wall: 'plaster', door: 2 },
        { t: 'house', x: 25, y: 8, w: 5, d: 3, roof: 'tile', wall: 'brick', door: 2, lantern: 1 },
        { t: 'house', x: 3, y: 16, w: 6, d: 3, roof: 'red', wall: 'plaster', door: 2, lantern: 1, lit: 1 },
        { t: 'house', x: 24, y: 16, w: 6, d: 3, roof: 'thatch', wall: 'log', door: 3 },
        { t: 'house', x: 7, y: 2, w: 3, d: 3, roof: 'tile', wall: 'brick', door: 1 },
        { t: 'house', x: 24, y: 2, w: 3, d: 3, roof: 'tile', wall: 'brick', door: 1 },
        { t: 'gate', x: 15, y: 25, w: 5, roof: 'red' },
      ],
      signs: [{ x: 9, y: 10, text: '告示：「曹丞相檄文——今統水軍八十萬，方與將軍會獵於吳。」底下不知被誰畫了一隻烏龜。' }],
      chests: [{ x: 31, y: 1, item: 'book', n: 2 }],
      exits: [{ x: 16, y: 25, w: 3, to: 'jiangdong', tx: 48, ty: 27, dir: 0, cond: () => flag('c2_zhouyu') || !flag('c2_hall'), deny: async () => { await say('lusu', '（先生，吳侯還在府中等候。）'); F().teleport(17, 23, 3); } }],
      npcs: [
        { id: 'lusu_n', look: L.lusu, name: '魯肅', x: 17, y: 9, dir: 0, cond: () => !flag('c2_hall'), talk: () => say('lusu', '吳侯府就在前面。先生……府中那些文官，嘴可厲害得很。') },
        { id: 'smith', look: L.smith, x: 5, y: 12, dir: 0, name: '鐵匠', talk: () => WL.story.shop('chaisang', '江東兵器鋪', '江東的刀，浸過江水，越磨越亮。') },
        { id: 'inn', look: L.inn, x: 6, y: 20, dir: 0, name: '客棧掌櫃', talk: () => WL.story.inn(30) },
        { id: 'guard', look: L.wu_s, x: 14, y: 6, dir: 0, name: '吳侯府衛士', talk: () => U.say('衛士', flag('c2_hall') ? '主公已決意抗曹，江東上下，同仇敵愾！' : '這幾天府裡吵翻了天：一邊說降，一邊說戰。', L.wu_s) },
        { id: 'fisher', look: L.boatman, x: 26, y: 20, wander: 2, name: '漁夫', talk: () => U.say('漁夫', flag('c2_zhouyu') ? '周都督回來了！只要周郎在，江東就倒不了！' : '曹操八十萬大軍？哼，北方人一上船就吐，看他們怎麼過江！', L.boatman) },
        { id: 'girl', look: L.ladygan, x: 20, y: 19, wander: 2, name: '姑娘', talk: () => U.say('姑娘', '聽說周都督彈琴的時候，只要彈錯一個音，他就會回頭看一眼——大家都故意彈錯呢。', L.ladygan) },
        { id: 'old', look: L.granny, x: 9, y: 13, wander: 1, name: '老婦', talk: ['老身的兒子在水軍裡，說北方的船連在一起，走在上面像走平地。……這是好事還是壞事啊？'] },
        { id: 'scholarN', look: L.scholar2, x: 28, y: 13, dir: 1, name: '書生', talk: () => U.say('書生', flag('c2_hall') ? '那諸葛孔明一人舌戰群儒，張子布都答不上話……真是開了眼界。' : '投降有什麼不好？曹丞相奉天子以令諸侯，順之者昌啊。', L.scholar2) },
      ],
      events: [
        { id: 'hall', x: 16, y: 5, w: 3, cond: () => flag('c2_start'), run: () => sceneHall() },
      ],
    });
  })();

  // 舌戰群儒：五位江東名士輪番發難，選出最好的回答
  const DEBATE = [
    { who: '張昭', look: 'zhangzhao', q: '聽說先生在隆中自比管仲、樂毅。可劉豫州得了先生之後，反倒棄新野、走樊城、敗當陽，連個立足之地都沒有——這也是管、樂之才嗎？',
      a: ['大鵬展翅萬里，豈是燕雀所能知？治重病要先用糜粥、再下猛藥。新野小縣，兵不滿千，尚能火燒博望、水淹曹仁；當陽之敗，是因不忍拋下數十萬百姓——這正是仁義。', '當陽那一仗確實打得不好，亮也很慚愧。', '勝敗乃兵家常事，張公何必計較？'], ok: 0,
      win: '張昭一時語塞，拂袖坐下。' },
    { who: '虞翻', look: 'scholar', q: '曹操兵屯百萬，將列千員，虎視江夏。先生以為該如何？',
      a: ['曹操收袁紹的蟻聚之兵、劉表的烏合之眾，雖數百萬也不足懼。倒是江東兵精糧足，又有長江天險，諸公卻勸主公屈膝降賊——不知羞恥嗎？', '曹操確實很強，所以才要聯手。', '百萬是虛數，曹軍頂多二十萬。'], ok: 0,
      win: '虞翻面紅耳赤，說不出話來。' },
    { who: '步騭', look: 'scholar2', q: '先生莫非想效仿蘇秦、張儀，憑一張嘴遊說東吳？',
      a: ['蘇秦佩六國相印，張儀兩次相秦，都是匡扶國家的豪傑。諸公一聽曹操虛發的詐偽之詞，就嚇得要投降，還敢笑蘇秦、張儀嗎？', '亮不是說客，是來求援的。', '先生說得是，亮正是學蘇秦。'], ok: 0,
      win: '步騭默然無語。' },
    { who: '陸績', look: 'scholar', q: '曹操雖挾天子，畢竟是相國曹參之後。劉豫州自稱漢室宗親，卻無可考證，不過是個織蓆販履之徒罷了！',
      a: ['公不就是袁術座上懷橘的陸郎嗎？曹操既是漢相之後，卻專權欺君，正是漢室的亂臣賊子。劉豫州堂堂帝胄，當今皇帝按譜賜爵——織蓆販履，又有什麼可羞的？高祖也是亭長出身！', '劉豫州的家譜，亮回去查給您看。', '出身不重要，品德才重要。'], ok: 0,
      win: '陸績語塞。滿堂寂然，竟沒有人再站起來。' },
    { who: '嚴畯', look: 'scholar2', q: '先生說了這麼多，到底治的是哪一部經典？',
      a: ['尋章摘句，是迂腐書生的事，哪能興邦立業？伊尹耕於莘野，子牙釣於渭水，張良、陳平、鄧禹、耿弇，都有匡扶宇宙之才，不曾聽說他們治什麼經典！', '亮讀的是《春秋》。', '經典太多了，一時說不完。'], ok: 0,
      win: '嚴畯低頭喪氣，不能對答。' },
  ];
  async function debate() {
    let score = 0;
    const order = [0, 1, 2, 3, 4];
    for (const i of order) {
      const d = DEBATE[i];
      // 選項順序打亂，答案不總在第一個
      const idx = d.a.map((_, k) => k); for (let k = idx.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [idx[k], idx[j]] = [idx[j], idx[k]]; }
      const pick = await U.choose(d.who, d.q, idx.map(k => d.a[k].length > 34 ? d.a[k].slice(0, 32) + '……' : d.a[k]), L[d.look]);
      const chosen = idx[pick];
      if (chosen === d.ok) { score++; await say('zhuge', d.a[d.ok]); await narr(d.win); }
      else {
        await say('zhuge', d.a[chosen]);
        await U.say(d.who, '哈哈，先生也不過如此！', L[d.look]);
        await say('lusu', '（低聲）先生……');
        await say('zhuge', '（輕搖羽扇，神色不改）方才是試探諸公。——' + d.a[d.ok]);
        await narr(d.win);
      }
    }
    return score;
  }

  async function sceneHall() {
    const f = F();
    if (flag('c2_zhouyu')) { await narr('吳侯府。廳上掛著一張被砍去一角的桌案。'); return; }
    if (f.scripted) return;
    f.scripted = true;
    setf('c2_hall');
    WL.sfx.music('title');
    await C.fadeOut(.4);
    f.removeNpc('lusu_n');
    await C.fadeIn(.4);
    await narr('吳侯府大堂。兩旁坐著張昭、虞翻、步騭等二十餘位江東文官，峨冠博帶，整衣端坐。');
    await say('lusu', '這位就是劉豫州的軍師，諸葛孔明先生。');
    await say('zhangzhao', '久聞先生高臥隆中，自比管仲、樂毅。老夫倒想請教幾句。');
    if (ahe()) await sayAs('文官', L.scholar, '（竊笑）咦，還帶著個小丫頭？劉豫州的軍中，連書童都湊不齊了嗎？');
    const score = await debate();
    if (ahe()) {
      await sayAs('文官', L.scholar2, '哼。小丫頭，你倒說說，你家先生打了那麼多敗仗，你跟著他做什麼？');
      await say('ahe', '……我哥哥死在長坂坡。他留下來斷後，讓幾千個百姓過了橋。');
      await say('ahe', '先生說，打仗不是為了贏，是為了讓大家能回家。……你們說要投降，那江東的百姓，要回哪個家？');
      await narr('大堂裡忽然安靜下來。魯肅轉過頭，眼眶微紅。');
    }
    await narr('忽然，堂外一人大步走入，聲如洪鐘——');
    await say('huanggai', '孔明乃當世奇才，諸公卻以唇舌相難，豈是待客之禮！曹操大軍壓境，不思退敵之策，只會鬥嘴嗎！');
    await say('lusu', '是黃公覆老將軍。……先生，請隨肅去見吳侯。');
    if (score >= 4) { G.addItem('w_fan2'); WL.sfx.ok(); await say('lusu', '先生舌戰群儒，肅佩服得五體投地。這柄白羽扇，請先生收下。'); await narr('得到「羽扇」。'); }
    await C.fadeOut(.5); await C.fadeIn(.5);
    // 智激孫權
    await narr('後堂。一位碧眼紫髯的年輕人站起身來——江東之主，孫權，年方二十七。');
    await say('sunquan', '久仰先生大名。曹操兵力究竟有多少？');
    await say('zhuge', '馬步水軍，約有一百餘萬。');
    await say('sunquan', '……莫非是詐言？');
    await say('zhuge', '青州軍二十萬，袁紹舊部五六十萬，中原新招三四十萬，再加荊州降兵二三十萬——亮說一百五十萬，還怕驚嚇了江東之士呢。');
    const k = await U.choose('孫權', '（臉色一沉）既然如此，依先生之見，我是戰，還是降？', ['「若能以吳越之眾與中國抗衡，不如早與之絕；若不能，何不按兵束甲，北面而事之？」', '「劉豫州與將軍同心，必能破曹。」', '「將軍不妨再考慮幾日。」'], L.sunquan);
    if (k === 0) {
      await say('sunquan', '那劉豫州為何不降？');
      await say('zhuge', '田橫不過齊國一壯士，尚且守義不辱；劉豫州乃王室之胄，英才蓋世，眾士仰慕。事之不濟，此乃天也，又怎能屈居人下！');
      await narr('孫權勃然變色，拂衣而起，退入後堂。');
      await say('lusu', '先生！您、您怎麼能這樣說話……');
      await say('zhuge', '（笑）子敬莫急。吳侯若是個甘心屈膝的人，聽了這話只會鬆一口氣——他越生氣，越說明他想戰。');
      await narr('果然，不多時，孫權又出來了。');
    } else await say('zhuge', '……不過，亮想先問將軍一句：劉豫州兵敗至此尚且不降，將軍坐擁江東六郡，又何必降？');
    await say('sunquan', '先生不要見怪，方才是孤失禮了。孤也不甘心把江東拱手讓人！只是劉豫州新敗之後，還能抗曹嗎？');
    await say('zhuge', '豫州雖敗，關羽尚有精兵萬人，劉琦江夏之兵亦不下萬人。曹操遠來疲憊，追豫州一日一夜行三百里——此所謂強弩之末，勢不能穿魯縞。');
    await say('zhuge', '北方之人不習水戰；荊州之民附操者，迫於兵勢，非心服也。將軍若與豫州同心，破曹必矣！');
    await say('sunquan', '……好！孤意已決——');
    await narr('然而當夜，張昭等人又入府苦勸投降。孫權寢食難安，終於下令：急召鄱陽湖練兵的周瑜回柴桑。');
    await C.fadeOut(.6); await C.fadeIn(.6);
    // 夜訪周瑜：智激
    WL.sfx.music('sad');
    await narr('夜。魯肅帶著孔明，來到周瑜的府邸。燭影之下，美周郎正在撫琴。');
    await say('zhouyu', '……子敬，主降者眾。瑜也以為，曹操以天子之名南征，拒之不順，且其勢大，不如降了。');
    await say('lusu', '都督！您怎麼也……！');
    await say('zhuge', '（微笑）公瑾說得對。亮倒有一計，不用一兵一卒，只要送兩個人過江，曹操便會撤兵。');
    await say('zhouyu', '哦？哪兩個人？');
    await say('zhuge', '曹操在漳河新造了一座銅雀台，發誓要得到江東喬公的兩個女兒——大喬、小喬，置之台上，以娛晚年。他這次南下，其實就是為了二喬。將軍何不買下這兩名女子送去？');
    await say('zhouyu', '……何以為證？');
    await say('zhuge', '曹植作〈銅雀台賦〉，其中有句：「攬二喬於東南兮，樂朝夕之與共。」');
    WL.sfx.drum(); C.flash(.3, .4);
    await say('zhouyu', '（拍案而起）老賊欺人太甚！');
    await say('lusu', '先生……大喬是孫伯符將軍的夫人，小喬……正是都督的夫人啊。');
    await say('zhuge', '（愕然起身）亮實不知！失言、失言，死罪死罪！');
    await say('zhouyu', '先生不必如此。瑜受伯符所託，豈能屈身降賊！方才不過試探而已。瑜自鄱陽湖回來，便有北伐之心——刀斧加頭，不易其志！');
    await say('zhouyu', '望先生助一臂之力，同破曹賊。');
    await say('zhuge', '亮願效犬馬之勞。');
    await C.fadeOut(.6); await C.fadeIn(.6);
    WL.sfx.music('rise');
    await narr('次日，吳侯府。孫權當著文武百官，拔出佩劍——');
    await say('sunquan', '諸官將有再言降曹者，與此案同！');
    WL.sfx.drum(); C.flash(.4, .5);
    await narr('一劍砍下，桌案應聲斷去一角。孫權拜周瑜為大都督，程普為副，魯肅為贊軍校尉，起兵三萬，往三江口迎擊曹操。');
    await say('zhouyu', '先生，請隨瑜到三江口水寨，共議破曹之策。');
    if (score >= 4) await narr('（舌戰群儒大獲全勝！）');
    setf('c2_zhouyu');
    WL.sfx.music('town');
    f.scripted = false;
    await narr('（往西走，前往三江口水寨。）');
  }

  // ════════════════ 三江口水寨 ════════════════
  (function () {
    const g = new WL.Grid(36, 26, 'd');
    g.scatter(0, 0, 35, 25, ':', .12, 'd');
    g.fill(0, 0, 35, 5, '~').fill(0, 6, 35, 7, 's');
    for (const x of [6, 18, 29]) g.fill(x, 3, x + 1, 6, '=');
    // 營寨木柵
    g.fill(0, 8, 0, 25, 'F').fill(35, 8, 35, 25, 'F').fill(0, 25, 35, 25, 'F').fill(16, 25, 19, 25, 'd');
    // 帳篷、軍旗、營火
    for (const [x, y] of [[3, 10], [6, 10], [3, 14], [6, 14], [27, 10], [30, 10], [27, 14], [30, 14], [3, 19], [6, 21], [26, 21]]) g.set(x, y, 'A');
    for (const [x, y] of [[9, 9], [25, 9], [13, 16], [22, 16], [9, 22], [25, 23]]) g.set(x, y, 'v');
    for (const [x, y] of [[8, 17], [27, 18], [12, 12]]) g.set(x, y, 'p');
    for (const [x, y] of [[33, 9], [33, 12], [1, 23], [24, 12]]) g.set(x, y, 'k');
    g.fill(16, 14, 19, 24, ':').fill(17, 7, 18, 9, ':');
    g.set(10, 20, 'n');
    M.sanjiang = Object.assign(g.done(), {
      id: 'sanjiang', name: '三江口水寨', music: 'field', terrain: 'shore', deepWater: 1,
      light: { sky: '#98a8b0', fog: '#a4b0b2', sun: '#ffe2bc', amb: .6, parts: 'leaves', warm: 1.02 },
      props: [
        { t: 'house', x: 15, y: 10, w: 6, d: 4, roof: 'red', wall: 'log', door: 3, wh: 1.8, lantern: 1 },
        { t: 'house', x: 30, y: 18, w: 3, d: 3, roof: 'thatch', wall: 'log', door: 1 },
        { t: 'ship', x: 3, y: 2, len: 4, flag: '#8a3a30' }, { t: 'ship', x: 11, y: 1, len: 4, flag: '#8a3a30' }, { t: 'ship', x: 22, y: 2, len: 4, flag: '#8a3a30' }, { t: 'ship', x: 32, y: 1, len: 3, flag: '#8a3a30' },
      ],
      signs: [{ x: 10, y: 20, text: '軍令：「擅離營寨者斬。夜間不得舉火。——大都督周」' }],
      chests: [{ x: 1, y: 9, item: 'salve2', n: 2 }, { x: 34, y: 24, item: 'incense', n: 1 }],
      exits: [{ x: 16, y: 25, w: 4, to: 'jiangdong', tx: 30, ty: 22, dir: 0, cond: () => !flag('c2_vow') || flag('c2_arrows'), deny: async () => { await say('lusu', '（先生，三天之期……您真的不打算準備嗎？到碼頭來吧。）'); F().teleport(17, 23, 3); } }],
      npcs: [
        { id: 'huanggai', x: 10, y: 13, dir: 0, cond: () => !flag('c2_kurou'), talk: () => say('huanggai', flag('c2_arrows') ? '先生借箭之事，老夫聽說了。哈哈，大都督臉都綠了。……老夫這把老骨頭，也該派上用場了。' : '老夫跟隨孫家三代，從沒怕過誰。曹操？來一個殺一個！') },
        { id: 'ganning', x: 25, y: 11, dir: 1, cond: () => !flag('c2_spar'), talk: () => sceneGanning() },
        { id: 'chengpu', x: 21, y: 15, dir: 1, talk: () => say('chengpu', flag('c2_arrows') ? '……老夫原本瞧不起周郎年輕，如今看來，連那孔明也不是凡人。' : '大都督年紀輕輕，就壓在老夫頭上。哼，看他怎麼打這一仗。') },
        { id: 'wu1', look: L.wu_s, name: '江東兵', x: 12, y: 18, wander: 2, talk: () => U.say('江東兵', flag('c2_lianhuan') ? '聽說曹營那邊把船都用鐵鍊連起來了，北方兵站在船上，就跟站在平地一樣穩。' : '曹軍的船上全是北方人，一刮風就吐得七葷八素，哈哈！', L.wu_s) },
        { id: 'wu2', look: L.wu_s, name: '江東兵', x: 24, y: 20, wander: 1, talk: () => U.say('江東兵', '每天都在操練，手都划出泡了。什麼時候才打啊？', L.wu_s) },
        { id: 'cook', look: L.farmer, name: '伙夫', x: 9, y: 16, dir: 2, talk: () => U.say('伙夫', flag('c2_kurou') ? '黃老將軍……挨了五十脊杖，皮開肉綻。都督也太狠了。' : '多吃點！吃飽了才有力氣打曹賊！', L.farmer) },
        { id: 'boatman', look: L.boatman, name: '船工', x: 20, y: 7, dir: 3, talk: () => U.say('船工', flag('c2_vow') && !flag('c2_arrows') ? '魯大夫交代的二十艘快船都備好了，每船三十個軍士，船上紮滿了草人，還用青布幔子圍著……這是要做什麼啊？' : '江上的風向，老漢看了一輩子。冬天只有西北風，哪來的東南風？', L.boatman) },
      ],
      events: [
        { id: 'arrive', x: 14, y: 20, w: 8, h: 5, once: true, run: () => sceneCamp() },
        { id: 'tent', x: 17, y: 14, w: 2, run: () => sceneTent() },
        { id: 'dock', x: 18, y: 6, w: 2, cond: () => flag('c2_vow') && !flag('c2_arrows'), run: () => sceneArrows() },
        { id: 'hut', x: 31, y: 21, run: () => scenePangtong() },
      ],
    });
  })();

  async function sceneCamp() {
    await narr('三江口。江面上戰船林立，旌旗蔽日。江東三萬水軍，在此與北岸的曹操大軍隔江對峙。');
    await say('lusu', '先生，那邊最大的營帳就是都督的中軍帳。');
    await say('zhuge', '（遙望對岸）……曹操的水寨，佈置得倒也嚴整。是荊州降將蔡瑁、張允的手筆吧。');
    await say('lusu', '正是。這兩人深通水戰，都督也很頭痛。');
  }
  async function sceneGanning() {
    if (flag('c2_spar')) return;
    await say('ganning', '你就是那個舌戰群儒的諸葛亮？書生打嘴仗，我甘興霸可不服。');
    await say('ganning', '有本事，跟我手下的弟兄過兩招！');
    const k = await U.choose('甘寧', '來不來？', ['奉陪（戰鬥）', '改天吧'], L.ganning);
    if (k !== 0) { await say('ganning', '哼，怕了吧。想通了再來。'); return; }
    await say('lusu', '興霸！先生是客……唉，罷了，點到為止啊。');
    const r = await WL.battle.run(['pirate', 'pirateboss', 'pirate'], { story: 1, terrain: 'river', lvl: 6, hp: .6, intro: [['甘寧', '弟兄們，拿出當年在江上的本事！', L.ganning]] });
    if (r !== 'win') return;
    setf('c2_spar');
    await say('ganning', '好！好！書生也有這等用兵的手段，我服了！');
    await say('ganning', '這串鈴鐺跟了我十年，送你。——以後在江上，誰敢動你，先問問我甘寧的錦帆！');
    G.addItem('w_bells'); WL.sfx.ok(); await narr('得到「錦帆鈴」。');
    await say('ganning', '這段日子，我跟你們一起走！');
    guest('ganning'); WL.sfx.ok(); await narr('甘寧暫時加入了隊伍。');
    F().refreshParty();
  }
  async function sceneTent() {
    const f = F();
    if (f.scripted) return;
    if (!flag('c2_jianggan')) return sceneJianggan();
    if (flag('c2_arrows') && !flag('c2_kurou')) return sceneKurou();
    if (flag('c2_lianhuan') && !flag('c2_ill')) return sceneIll();
    if (!flag('c2_arrows')) { await say('zhouyu', '三日之期，先生莫忘了。'); return; }
    if (!flag('c2_lianhuan')) { await narr('中軍帳裡，周瑜與魯肅低聲商議著什麼。帳外，黃蓋的營帳一片沉寂。'); await say('lusu', '先生……營東的草廬裡，來了一位怪人。您去看看吧。'); return; }
    await narr('周瑜臥病在床，帳中瀰漫著藥味。');
  }
  async function sceneJianggan() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('town');
    await narr('中軍帳。周瑜正要開口，帳外來報：曹營派來一位說客，是周瑜的同窗故友——九江蔣幹。');
    await say('zhouyu', '（嘴角一揚）說客來了。……先生，請在屏風後稍坐，看一齣好戲。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await say('jianggan', '公瑾！別來無恙！');
    await say('zhouyu', '子翼良苦，遠涉江湖，是為曹氏作說客嗎？');
    await say('jianggan', '這、這……我與足下久別，特來敘舊，怎說是說客呢！');
    await say('zhouyu', '哈哈，那就好！今日群英會，只許敘舊，誰提曹操，斬！');
    await narr('周瑜大宴賓客，佯裝大醉，拉著蔣幹同榻而眠。半夜，蔣幹偷偷爬起，在桌上翻出一封書信——');
    await sayAs('（書信）', null, '「某等降曹，非圖仕祿，迫於勢耳……早晚取老賊之首，獻於麾下——蔡瑁、張允謹封。」');
    await say('jianggan', '（大驚失色）蔡瑁、張允……竟然私通東吳！');
    await narr('蔣幹連夜盜書逃回北岸。次日傳來消息：曹操大怒，斬了蔡瑁、張允——北軍之中，再沒有懂水戰的人了。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await say('zhouyu', '（大笑）曹操中計了！……先生，你看出來了嗎？');
    await say('zhuge', '都督妙計。只是曹操此刻已經醒悟過來，只是不肯認錯罷了。');
    await say('zhouyu', '（笑容一僵）……先生果然明察秋毫。');
    await say('zhouyu', '（略一沉吟）水上交戰，以弓箭為先。軍中正缺箭，煩請先生監造十萬枝箭——十天之內，可辦得到？');
    await say('lusu', '（都督……這分明是刁難！）');
    await say('zhuge', '曹軍即日將至，若候十日，必誤大事。');
    await say('zhouyu', '那先生要幾日？');
    await say('zhuge', '只消三日，便可拜納十萬枝箭。');
    await say('zhouyu', '軍中無戲言！');
    await say('zhuge', '亮願立軍令狀。三日不辦，甘當重罰。');
    WL.sfx.drum();
    await narr('孔明寫下軍令狀，從容出帳。');
    await say('lusu', '先生！三天造十萬枝箭，這怎麼可能！都督分明是想藉機害您啊！');
    await say('zhuge', '子敬，借我二十艘快船，每船三十名軍士，用青布為幔，各束草人千餘個，分佈兩邊。——只是，千萬不能讓公瑾知道。');
    await say('lusu', '……要船？不要竹子、羽毛、膠漆？');
    await say('zhuge', '第三天夜裡，到碼頭來找亮。');
    setf('c2_jianggan'); setf('c2_vow');
    f.scripted = false;
    WL.sfx.music('field');
    await narr('（三日後的夜裡，到江邊的碼頭去。）');
  }
  async function sceneArrows() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('第三天，四更時分。大霧瀰漫江上，伸手不見五指。');
    await say('lusu', '先生找肅來，到底是要做什麼？');
    await say('zhuge', '請子敬同去取箭。');
    await narr('二十艘快船用長索相連，徑往北岸駛去。船上的軍士擂鼓吶喊，聲震江面。');
    await say('lusu', '萬一曹軍殺出來，我們怎麼辦！');
    await say('zhuge', '（斟了一杯酒）霧這麼大，曹操必不敢出。我們只管飲酒取樂，等霧散了便回去。');
    if (ahe()) { await say('ahe', '（緊緊抱著旗子）先生……我、我不怕。'); await say('zhuge', '好孩子。把耳朵捂起來，等一下會很吵。'); }
    await narr('北岸，曹營。');
    await sayAs('曹操', L.caocao, '重霧迷江，彼軍忽至，必有埋伏，切不可輕動。叫水軍弓弩手亂箭射之！');
    await narr('（撐過四回合，讓曹軍把箭射在草人上！敵軍太多，打不完——選「防禦」可以減少損失。）');
    G.party = G.party.filter(id => G.mem[id]);
    const r = await WL.battle.run(['bowwall', 'bowwall'], { story: 1, terrain: 'mist', lvl: 3, survive: 4, musicName: 'boss',
      intro: [['諸葛亮', '擂鼓！吶喊！讓他們射！', L.zhuge]] });
    if (r !== 'win') { f.scripted = false; return; }
    const got = 100000 + Math.round((WL.battle.lastLost || 0) * 9) + 3000;
    await narr(`日出霧散。二十艘船兩邊的草人上，密密麻麻插滿了箭——每船五六千枝，共得箭 ${got.toLocaleString()} 枝！`);
    await say('zhuge', '（立於船頭）謝丞相箭！');
    await narr('船上眾軍士齊聲高喊：「謝丞相箭——！」等曹軍追出來時，二十艘輕舟早已順流而下，追之不及。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await say('zhouyu', '……（看著堆積如山的箭）孔明神機妙算，吾不如也。');
    await say('zhuge', '亮不過是三日前便算到今夜有大霧罷了。為將而不通天文、不識地利、不知奇門、不曉陰陽、不看陣圖、不明兵勢，是庸才也。');
    setf('c2_arrows');
    G.addItem('book', 3); await narr('得到「兵書殘卷」×3。');
    f.scripted = false;
    WL.sfx.music('field');
    await narr('（回中軍帳去見周瑜。）');
  }
  async function sceneKurou() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('中軍帳。周瑜召集眾將，商議破曹之策。');
    await say('zhouyu', '曹操兵多，非一日可破。諸將各領三個月糧草，準備禦敵！');
    await say('huanggai', '莫說三個月，就是三十個月也不濟事！若是這個月破得了，便破；破不了，不如依張子布之言，棄甲倒戈，北面而降！');
    await say('zhouyu', '（大怒）吾奉主公之命督兵破曹，再有言降者斬！兩軍相敵之際，你敢出此言，慢我軍心——推出去斬了！');
    await say('chengpu', '都督！公覆是三代老臣，望寬恕他這一次！');
    await say('zhouyu', '……看在眾將面上，死罪可免，活罪難饒——打一百脊杖！');
    await narr('眾將苦苦求情，周瑜仍命人打了五十脊杖。黃蓋皮開肉綻，鮮血迸流，扶歸本寨，昏絕幾次。');
    await say('lusu', '（出帳後）先生方才為何一言不發？');
    await say('zhuge', '子敬何必瞞我。今日公瑾怒打公覆，正是他的計策。周瑜打黃蓋——一個願打，一個願挨。');
    await say('lusu', '……！');
    await say('zhuge', '子敬見了公瑾，千萬不要說亮已經知道了。');
    await C.fadeOut(.6); await C.fadeIn(.6);
    await narr('當夜，黃蓋的帳中。');
    await say('huanggai', '（伏在榻上，咬牙）……吾受孫氏厚恩，雖肝腦塗地，亦無怨悔。這頓打，換曹操的八十萬大軍，值了。');
    await narr('參謀闞澤扮作漁翁，帶著黃蓋的降書，駕一葉小舟夜渡北岸。曹操反覆盤問，終於信了：黃蓋將在某夜，插青牙旗為號，率糧船來降。');
    if (ahe()) {
      await say('ahe', '（端著一碗藥進帳）黃將軍……這是伙房熬的藥。');
      await say('huanggai', '……小丫頭，聽說你哥哥是在長坂斷後的？');
      await say('ahe', '嗯。');
      await say('huanggai', '好漢子。……你哥哥用命換了幾千人過橋。老夫這一身皮肉，要換的是整個江東。你說，值不值？');
      await say('ahe', '（用力點頭）值！可是……將軍一定要活著回來。哥哥就是沒回來。');
      await say('huanggai', '（愣了一下，大笑）好！老夫答應你！');
    }
    setf('c2_kurou');
    f.removeNpc('huanggai');
    f.scripted = false;
    WL.sfx.music('field');
    await narr('（營東的草廬裡，好像來了一位客人。）');
  }
  async function scenePangtong() {
    const f = F();
    if (!flag('c2_kurou')) { await narr('營東的一間草廬。門上落了鎖，裡面堆著些舊兵書。'); return; }
    if (flag('c2_lianhuan')) { await narr('草廬裡空無一人，桌上留著半杯冷酒。'); return; }
    f.scripted = true;
    await narr('草廬中，一位相貌古怪的人正自斟自飲：濃眉掀鼻，黑面短髯。');
    await say('pangtong', '……臥龍兄，久違了。');
    await say('zhuge', '士元！果然是你。');
    await say('lusu', '這位是……？');
    await say('zhuge', '襄陽龐統，龐士元，道號鳳雛。水鏡先生說過：「臥龍、鳳雛，二人得一，可安天下。」');
    await say('pangtong', '哈哈，那是水鏡先生抬舉。公瑾托我一件事：曹軍的船分散在江上，火一燒，各自散開逃了，燒不盡。須得讓他們的船連成一片才行。');
    await say('pangtong', '剛巧那個蔣幹又過江來了，想打探虛實。我就跟他回去，給曹操出個主意——');
    await say('zhuge', '「北方人不習水戰，在船上暈吐不止。不如以鐵環連鎖大船，三十為一排，上鋪闊板，人馬可行——任他風浪潮水上下，復何懼哉？」');
    await say('pangtong', '（放聲大笑）知我者，孔明也！');
    await say('pangtong', '……只是，連環計成了之後，你可要早作打算。周公瑾這個人，容得下曹操，不見得容得下你。');
    await say('zhuge', '亮心中有數。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await narr('龐統隨蔣幹過江。不久，消息傳來：曹操大喜，命軍中鐵匠連夜打造連環大釘，將戰船鎖在一起。');
    await narr('北軍在連環船上如履平地，再也不暈船了。曹操在船頭橫槊賦詩：「月明星稀，烏鵲南飛……」');
    setf('c2_lianhuan');
    f.scripted = false;
    await narr('（回中軍帳去見周瑜。）');
  }
  async function sceneIll() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('周瑜登上山頂，遠望曹營。忽然一陣狂風吹過，旗角拂過他的臉——周瑜大叫一聲，口吐鮮血，往後便倒。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await say('lusu', '先生！都督忽然病倒，藥石無效……這可如何是好！');
    await say('zhuge', '亮有一方，可治都督之病。');
    await narr('周瑜帳中。孔明屏退左右，取紙筆，寫下十六個字：');
    await sayAs('（藥方）', null, '「欲破曹公，宜用火攻；萬事俱備，只欠東風。」');
    await say('zhouyu', '（從榻上坐起，大驚）……先生真乃神人！事已至此，望先生賜教！');
    await say('zhuge', '隆冬之時，只有西北風。火攻若起，反燒自己。……亮曾遇異人，傳授奇門遁甲天書，可以呼風喚雨。');
    await say('zhuge', '都督可在南屏山建一座臺，名曰七星壇。亮於臺上作法，借三日三夜東南大風，助都督破曹。');
    await say('zhouyu', '休道三日三夜，只一夜大風，大事可成矣！');
    setf('c2_ill');
    f.scripted = false;
    WL.sfx.music('field');
    await narr('（離開水寨，往西南的南屏山。）');
  }

  // ════════════════ 南屏山・七星壇 ════════════════
  (function () {
    const g = new WL.Grid(30, 30, ',');
    g.scatter(0, 0, 29, 29, '.', .4, ',');
    // 由下往上四層台地，每層都有階梯
    g.fill(6, 16, 26, 21, ',', 1).fill(8, 10, 24, 15, ',', 2).fill(9, 3, 21, 9, ',', 3);
    g.fill(10, 3, 18, 8, ';', 3);
    g.scatter(6, 16, 26, 21, 'T', .1, ',.').scatter(8, 10, 24, 15, 'T', .1, ',.').scatter(9, 3, 21, 9, 'B', .1, ',.');
    g.fill(12, 9, 16, 27, ',').scatter(12, 9, 16, 27, 'g', .15, ',');
    g.scatter(22, 0, 29, 29, 'T', .3, ',.').scatter(0, 0, 8, 14, 'T', .3, ',.');
    // 山路與階梯
    g.fill(14, 21, 14, 29, ':').set(14, 21, '^', 1).fill(14, 16, 14, 20, ':', 1).set(14, 15, '^', 2).fill(14, 10, 14, 14, ':', 2).set(14, 9, '^', 3).fill(14, 8, 14, 8, ';', 3);
    // 七星壇：四周的旗幡、燈
    for (const [x, y] of [[10, 3], [12, 3], [16, 3], [18, 3], [10, 7], [18, 7], [11, 5], [17, 5]]) g.set(x, y, 'v', 3);
    g.set(12, 7, 'L', 3).set(16, 7, 'L', 3).fill(13, 8, 15, 8, ';', 3);
    // 西邊的江岸與小碼頭（趙雲的船在這裡等）
    g.fill(0, 18, 3, 29, '~').fill(4, 18, 5, 29, 's').fill(2, 24, 3, 24, '=').set(4, 24, 's');
    g.line([[6, 24], [10, 24], [14, 26]], ':');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.r[y][x] === ':' && y > 21) g.hr[y][x] = '0';
    M.nanping = Object.assign(g.done(), {
      id: 'nanping', name: '南屏山', music: 'sad', terrain: 'forest', deepWater: 1,
      light: { sky: '#7a86a0', fog: '#848ca0', sun: '#c8b8c8', sunI: .6, amb: .5, parts: 'leaves', warm: .9, sat: .95 },
      prep: (m) => { m.props = [{ t: 'ship', x: 0, y: 23, len: 3, wid: 1.1, rot: 0, sail: '#7a6a5a' }]; },
      exits: [{ x: 14, y: 29, to: 'jiangdong', tx: 22, ty: 28, dir: 0, cond: () => !flag('c2_wind'), deny: async () => { await say('zhuge', '（周瑜不會放過亮的……往西邊的江岸去，子龍應該在那裡等著。）'); F().teleport(14, 27, 3); } }],
      events: [
        { id: 'altar', x: 13, y: 8, w: 3, cond: () => !flag('c2_wind'), run: () => sceneWind() },
        { id: 'shore', x: 4, y: 22, h: 5, cond: () => flag('c2_wind') && !flag('c2_escape'), run: () => sceneEscape() },
      ],
    });
  })();

  async function sceneWind() {
    const f = F();
    if (f.scripted) return;
    f.scripted = true;
    await narr('七星壇。壇高九尺，作三層，用軍士一百二十人，執旗守壇。東方七面青旗，北方七面皂旗，西方七面白旗，南方七面紅旗。');
    await say('zhuge', '（沐浴齋戒，身披道衣，跣足散髮）守壇將士，不許擅離方位，不許交頭接耳，不許失口亂言，不許失驚打怪。違令者斬！');
    // 祭風：三次步罡踏斗，每次選對方位
    const steps = [['第一日。孔明焚香於爐，注水於盂，仰天暗祝。該朝哪個方位步罡？', ['東南', '西北', '正北']], ['第二日。風還是從西北吹來。孔明再上壇，這次手指向何方？', ['正西', '東南', '正南']], ['第三日，三更時分。孔明披髮仗劍，最後一次——', ['正北', '西北', '東南']]];
    for (const [q, opts] of steps) {
      let k; do { k = await U.choose('', q, opts); if (opts[k] !== '東南') await narr('……旗幡紋絲不動。（東南風，才能讓火燒向北岸。）'); } while (opts[k] !== '東南');
      WL.sfx.drum(); C.flash(.2, .3);
    }
    await narr('將近三更時分，忽聽風聲響、旗幡轉動——');
    WL.sfx.fire(); C.flash(.5, .6);
    await narr('東南風大起！');
    if (WL.world.particles) { const pts = WL.world.particles(f.world.scene, f.map, { parts: 'leaves' }); const prevU = f.world.update; f.world.update = (dt, t) => { prevU(dt, t); if (pts) pts.update(dt, { x: f.pos.fx + 6 * Math.sin(t), z: f.pos.fy }); }; }
    await say('zhuge', '（收劍，望向北岸）……曹孟德，這陣風，是為你吹的。');
    if (ahe()) {
      await say('ahe', '先生！山下來了好多兵，拿著刀……他們說是周都督派來的，要「請」先生下山！');
      await say('zhuge', '……來得真快。阿禾，跟緊亮。');
    } else await narr('山下隱約傳來兵馬之聲——周瑜派丁奉、徐盛帶兵上山，要殺孔明。');
    await say('zhuge', '（周瑜果然容不下亮。往西邊的江岸走，子龍的船應該到了。）');
    setf('c2_wind');
    f.scripted = false;
    await narr('（趁周瑜的兵還沒上山，往西邊的江岸走！）');
  }
  async function sceneEscape() {
    const f = F();
    if (f.scripted) return;
    f.scripted = true;
    f.addNpc({ id: 'zhaoyun_b', look: L.zhaoyun, x: 4, y: 24, dir: 2 });
    await say('zhaoyun', '軍師！末將奉主公之命，在此等候多時了！');
    await say('zhuge', '子龍來得正好。快上船！');
    f.addNpc({ id: 'dingfeng', look: L.dingfeng, x: 10, y: 24, dir: 1 });
    await say('dingfeng', '軍師休走！都督有請！');
    await say('zhuge', '上覆都督：好好用兵。諸葛亮暫回夏口，異日再容相見！');
    await say('zhaoyun', '我乃常山趙子龍！奉令特來接軍師，你如何來追？本待一箭射死你，顯得兩家失了和氣——教你知我手段！');
    WL.sfx.drum(); C.flash(.3, .4);
    await narr('趙雲拈弓搭箭，一箭射斷了丁奉船上的篷索。篷布落水，船身打橫。趙雲卻令自家船上拽起滿帆，乘東南風而去，其行如飛。');
    await say('dingfeng', '……（望著遠去的帆影）諸葛亮神機妙算，又有趙雲之勇……回去稟報都督吧。');
    await C.fadeOut(.6);
    f.removeNpc('zhaoyun_b'); f.removeNpc('dingfeng');
    setf('c2_escape');
    // 魯肅、甘寧留在江東；孔明回到劉備軍
    restore('c2_party');
    if (!G.party.includes('zhuge')) G.party.unshift('zhuge');
    G.healAll();
    f.scripted = false;
    await F().enter('jiangdong', 6, 25, 0, { quiet: true });
    await sceneDispatch();
  }

  // ════════════════ 夏口：調兵遣將 ════════════════
  async function sceneDispatch() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('rise');
    await narr('夏口。劉備親自到江邊迎接，眾將早已等候多時。');
    await say('liubei', '先生！先生平安歸來，備……備如得寶玉啊！');
    await say('zhuge', '主公，此時沒有工夫敘話了。今夜東南風起，周瑜必用火攻。我軍也要出兵，截殺曹操的敗兵。');
    await say('zhuge', '子龍，帶三千軍馬，渡江往烏林小路，埋伏在樹木蘆葦茂密之處。今夜四更以後，曹操必從那裡經過。');
    await say('zhaoyun', '得令！');
    await say('zhuge', '翼德，領三千兵渡江，截斷彝陵這條路，去葫蘆谷口埋伏。曹操不敢走南彝陵，必望北彝陵去。');
    await say('zhangfei', '好！俺老張這次一定要親手捉住曹賊！');
    await narr('孔明一一分派已畢，卻偏偏不叫關羽的名字。');
    await say('guanyu', '……關某自隨兄長征戰，未嘗落後。今日逢大敵，軍師卻不委用，是何意思？');
    await say('zhuge', '雲長勿怪。本欲煩足下把一個最緊要的隘口——只是有些違礙，不敢叫去。');
    await say('guanyu', '有何違礙？');
    await say('zhuge', '昔日曹操待足下甚厚，足下當報之。今日曹操兵敗，必走華容道；若令足下去時，必然放他過去。');
    await say('guanyu', '軍師好多心！當日曹操重待某，某已斬顏良、誅文醜，解白馬之圍，報過他了。今日撞見，豈肯放過！');
    await say('zhuge', '倘若放了時，卻如何？');
    await say('guanyu', '願依軍法！');
    WL.sfx.drum();
    await narr('關羽寫下軍令狀，引五百校刀手，往華容道埋伏去了。');
    await say('liubei', '先生……吾弟義氣深重，若曹操果然投華容道去，只恐端的放了。');
    await say('zhuge', '亮夜觀乾象，操賊未合身亡。留這人情，教雲長做了，亦是美事。');
    if (ahe()) { await say('ahe', '先生，我也想去烏林！新野義勇的大家都要去，我要把旗子帶上！'); await say('zhuge', '……好。這面旗，就插在曹營的旗桿上吧。'); }
    G.leave('guanyu');
    await C.fadeOut(.6); await C.fadeIn(.4);
    await sceneFireShips();
    f.scripted = false;
  }

  // 黃蓋火船（暫時操作黃蓋、甘寧、周瑜）
  async function sceneFireShips() {
    WL.sfx.music('fire');
    await narr('同一時刻，長江之上。');
    await narr('建安十三年十一月二十日，夜。東南風大作，波浪洶湧。黃蓋的二十艘火船插著青龍牙旗，船上滿載蘆葦乾柴，灌以魚油，上鋪硫黃焰硝，用青布油單遮蓋。');
    await sayAs('曹操', L.caocao, '（立於船頭，大笑）青龍牙旗——是黃公覆來降了！此天助我也！');
    await sayAs('程昱', L.lidian, '丞相！來船必詐！糧在船中，船必穩重；今觀來船，輕而且浮。更兼今夜東南風甚緊，倘有詐謀，何以當之？');
    await sayAs('曹操', L.caocao, '…………！快，叫船停下！');
    await narr('離曹軍水寨只隔二里水面。黃蓋把刀一招，前船一齊發火——');
    WL.sfx.fire(); C.flash(.7, .9);
    await say('huanggai', '火趁風威，風助火勢！船如箭發，燒他的連環船！');
    const save = G.party.slice();
    G.party = [];
    guest('huanggai'); guest('ganning'); guest('zhouyu');
    G.party = ['huanggai', 'ganning', 'zhouyu'];
    G.tp = Math.max(G.tp, 24);
    const r = await WL.battle.run(['navy', 'mojie', 'navyarcher'], { story: 1, boss: 1, terrain: 'fleet', lvl: 8, hp: .7, musicName: 'fire',
      intro: [['周瑜', '全軍出擊！今日便是曹賊授首之時！', L.zhouyu], ['甘寧', '弟兄們，跟我殺上連環船！', L.ganning]] });
    G.party = save.filter(id => G.mem[id] && !['huanggai', 'ganning', 'zhouyu', 'lusu'].includes(id));
    if (r !== 'win') return;
    await narr('火逐風飛，一派通紅，漫天徹地。曹軍的連環船被鐵鍊鎖在一起，一隻也逃不開——');
    await narr('三江面上，火逐風飛；赤壁山前，烈焰沖天。');
    await say('huanggai', '（被流矢射中，墜入江中，又被韓當撈起）咳……咳！小丫頭，老夫……說到做到，活著回來了……！');
    await narr('曹操八十三萬大軍，在火光與江水中灰飛煙滅。曹操在張遼護衛下棄船登岸，往烏林方向倉皇逃去。');
    setf('c2_fire');
    await narr('（劉備軍出擊！從夏口的渡口乘船，到北岸的烏林截擊曹操。）');
  }

  // ════════════════ 烏林 ════════════════
  (function () {
    const g = new WL.Grid(44, 22, 'd');
    g.scatter(0, 0, 43, 21, ',', .3, 'd');
    g.fill(0, 17, 43, 21, '~').fill(0, 15, 43, 16, 's');
    g.fill(0, 0, 43, 1, 'T').scatter(0, 2, 43, 4, 'T', .5);
    g.line([[43, 10], [32, 9], [22, 11], [12, 9], [0, 10]], ':', 2);
    for (const [x, y] of [[30, 5], [33, 5], [36, 6], [26, 13], [29, 13], [18, 5], [15, 6], [8, 13], [5, 5], [38, 13]]) g.set(x, y, 'A');
    for (const [x, y] of [[27, 6], [35, 13], [20, 13], [10, 6], [3, 13]]) g.set(x, y, 'v');
    for (const [x, y] of [[24, 7], [31, 13], [13, 13], [6, 7], [40, 6]]) g.set(x, y, 'p');
    g.scatter(0, 2, 43, 14, 'R', .06, 'd,').scatter(0, 2, 43, 14, 'k', .03, 'd,');
    M.wulin = Object.assign(g.done(), {
      id: 'wulin', name: '烏林', music: 'fire', terrain: 'fire', deepWater: 1,
      light: { sky: '#2a1c1c', fog: '#3a2420', fogNear: 14, fogFar: 34, sun: '#c87850', sunI: .55, amb: .38, night: 1, parts: 'embers', warm: 1.6, bloom: .9 },
      prep: (m) => { m.props = [0, 1, 2, 3, 4, 5].map(k => ({ t: 'ship', x: 2 + k * 7, y: 18 + (k % 2), len: 4, chain: k > 0, burn: 1 })); },
      enc: () => flag('c2_wulin') ? null : { table: 'wulin', rate: .05, lvl: 8, terrain: 'fire' },
      exits: [{ x: 43, y: 8, h: 5, to: 'jiangdong', tx: 27, ty: 10, dir: 2 }],
      events: [
        { id: 'enter', x: 38, y: 6, w: 4, h: 8, once: true, run: async () => {
          await narr('烏林。曹營的寨柵在火中崩塌，滿地都是丟棄的盔甲和旗幟。江面上，連環船還在燃燒。');
          await say('zhaoyun', '主公、軍師，曹操往西邊逃了！末將的伏兵就在前面的林子裡。');
          await say('zhuge', '走！今夜，叫曹操知道什麼是「強弩之末」。');
        } },
        { id: 'ambush', x: 22, y: 6, h: 9, once: true, run: () => sceneAmbush() },
        { id: 'boss', x: 6, y: 6, h: 9, cond: () => !flag('c2_wulin'), run: () => sceneWulinBoss() },
      ],
    });
  })();
  async function sceneAmbush() {
    await narr('林中一聲砲響，趙雲的伏兵殺出！');
    await say('zhaoyun', '趙子龍在此等候多時！');
    await WL.battle.run(['routed', 'ncaptain', 'navyarcher'], { story: 1, terrain: 'fire', lvl: 6, hp: .75, intro: [['曹軍校尉', '是趙雲！快護住丞相！', L.cao_c]] });
    await narr('曹軍大亂。曹操在徐晃、張遼的拚死護衛下，衝開一條血路，繼續往西逃。');
  }
  async function sceneWulinBoss() {
    const f = F();
    if (f.scripted) return;
    f.scripted = true;
    WL.sfx.music('boss');
    f.addNpc({ id: 'zhangliao', look: L.zhangliao, x: 3, y: 10, dir: 2, ghost: 1 });
    f.addNpc({ id: 'xuhuang', look: L.xuhuang, x: 3, y: 9, dir: 2, ghost: 1 });
        f.facePlayer(1);
    await say('zhangliao', '丞相先走！張文遠在此斷後！');
    await say('xuhuang', '劉備！我徐公明的大斧，可不認得什麼仁義！');
    await say('zhangfei', '（從後面趕上）哈哈哈！燕人張翼德在此！曹賊，哪裡走！');
    await say('zhuge', '張遼、徐晃……曹營的猛將都在這裡了。諸位，此戰之後，曹操再無力南下！');
    const r = await WL.battle.run(['xuhuang', 'zhangliao', 'ncaptain'], { story: 1, boss: 1, terrain: 'fire', lvl: 6, hp: .55, drop: 'a_wu',
      intro: [['張遼', '保護丞相！一步也不許退！', L.zhangliao]] });
    f.removeNpc('zhangliao'); f.removeNpc('xuhuang');
    if (r !== 'win') { f.scripted = false; return; }
    await narr('張遼等人且戰且走，護著曹操往華容道方向退去。');
    if (ahe()) {
      WL.sfx.music('rise');
      await narr('曹營中軍的旗桿下，曹字大旗燒得只剩半面。');
      await narr('阿禾爬上旗桿，把那面赤色大旗綁了上去。燒焦的一角補過的布，在東南風裡呼呼地響。');
      await say('ahe', '哥哥——你看見了嗎！新野義勇的旗子，插在曹操的營裡了！');
      await U.say('義勇們', '新野義勇！守護百姓！！', L.yiyong);
      await say('zhangfei', '（抹了一把臉）……這煙，真嗆人。');
      await say('zhuge', '（望著旗子，久久不語）……子熾，亮答應過你的事，一件一件，都會做到。');
    }
    setf('c2_wulin');
    await C.fadeOut(.6);
    await narr('此時，華容道上——');
    stash('c2_party2');
    G.party = ['guanyu']; G.mem.guanyu.troops = G.maxT('guanyu');
    f.scripted = false;
    await F().enter('huarong', 1, 7, 2, { quiet: true });
  }

  // ════════════════ 華容道（操作關羽）════════════════
  (function () {
    const g = new WL.Grid(40, 15, 'm');
    g.scatter(0, 0, 39, 14, 'u', .3, 'm').scatter(0, 0, 39, 14, 'R', .22, 'mu');
    g.fill(0, 0, 39, 1, '#', 2).scatter(0, 2, 39, 3, 'T', .55);
    g.fill(0, 14, 39, 14, 'b').scatter(0, 12, 39, 13, 'R', .4, 'mu').scatter(0, 13, 39, 14, 'r', .1);
    g.line([[0, 7], [8, 6], [16, 8], [24, 7], [32, 8], [39, 7]], 'u', 2);
    g.set(9, 4, 'n');
    M.huarong = Object.assign(g.done(), {
      id: 'huarong', name: '華容道', music: 'sad', terrain: 'marsh', noFollow: true,
      light: { sky: '#6a7078', fog: '#747a80', fogNear: 10, fogFar: 28, sun: '#a8a8b0', sunI: .5, amb: .5, parts: 'leaves', warm: .85, sat: .85 },
      signs: [{ x: 9, y: 4, text: '「華容道」——往北通江陵。路窄泥深，人馬難行。' }],
      exits: [],
      events: [
        { id: 'meet', x: 22, y: 2, h: 11, once: true, run: () => sceneHuarong() },
      ],
      onEnter: async () => { if (!flag('c2_hr_in')) { setf('c2_hr_in'); await narr('華容道。關羽引五百校刀手，在山路旁埋伏了一夜。'); await say('guanyu', '（撫髯）……軍令狀已立。曹操若來，關某絕不容情。'); await narr('（操控關羽，往東走。）'); } },
    });
  })();
  async function sceneHuarong() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('五更時分。泥濘的小路上，傳來雜亂的馬蹄聲。三百餘騎殘兵敗將，衣甲濕透，人困馬乏。');
    f.addNpc({ id: 'caocao', look: L.caocao, x: 28, y: 7, dir: 1 });
    f.addNpc({ id: 'zhangliao2', look: L.zhangliao, x: 29, y: 6, dir: 1 });
    f.addNpc({ id: 'xuchu2', look: L.xuchu, x: 29, y: 8, dir: 1 });
    f.facePlayer(2);
    await sayAs('曹操', L.caocao, '（勒馬大笑）人皆言周瑜、諸葛亮足智多謀，以吾觀之，到底是無能之輩。若使此處伏一旅之師，吾等皆束手受縛矣——');
    WL.sfx.drum(); C.flash(.3, .4);
    await narr('話音未落，一聲砲響，五百校刀手兩邊擺開。為首大將，提青龍刀，跨赤兔馬，截住去路——');
    await say('guanyu', '曹操！關某在此等候多時了！');
    await sayAs('曹操', L.caocao, '……雲長。');
    await say('xuchu', '（拔刀）丞相退後！俺跟他拚了！');
    await WL.battle.run(['routed', 'xuchu', 'routed'], { story: 1, terrain: 'marsh', lvl: 6, hp: .5, intro: [['關羽', '來得好！', L.guanyu]] });
    await narr('曹軍殘兵已無力再戰。眾人面面相覷，皆垂淚。');
    await sayAs('程昱', L.lidian, '丞相，某素知雲長傲上而不忍下，欺強而不凌弱，恩怨分明，信義素著。丞相舊日有恩於彼，今只親自告之，可脫此難。');
    await sayAs('曹操', L.caocao, '（縱馬向前，欠身）將軍別來無恙！');
    await say('guanyu', '關某奉軍師將令，等候丞相多時。');
    await sayAs('曹操', L.caocao, '曹操兵敗勢危，到此無路，望將軍以昔日之情為重。……將軍還記得五關斬將之時嗎？大丈夫以信義為重，將軍深明《春秋》，豈不知庾公之斯追子濯孺子之事乎？');
    await narr('關羽是個義重如山之人，想起當日曹操許多恩義，與後來五關斬將之事，如何不動心？又見曹軍惶惶，皆欲垂淚，越發心中不忍。');
    const k = await U.choose('關羽', '（握刀的手，微微發抖）……', ['「……放他們過去。」', '「軍令如山——拿下曹操！」'], L.guanyu);
    if (k === 1) {
      await say('guanyu', '眾軍聽令——拿下……');
      await narr('關羽舉起青龍刀。曹操身後，一個滿臉泥污的少年兵縮在馬下發抖，看起來不過十四五歲。');
      await say('guanyu', '…………');
      await narr('刀，終究沒有落下。');
    }
    await say('guanyu', '（把馬頭一勒，長嘆一聲）……四散擺開！');
    await narr('關羽回身時，曹操已和眾將衝過去了。關羽大喝一聲，眾軍皆下馬，哭拜於地——關羽愈加不忍，終於，放他們都過去了。');
    await sayAs('曹操', L.caocao, '（回頭，遙遙一拜）……雲長，後會有期。');
    f.removeNpc('caocao'); f.removeNpc('zhangliao2'); f.removeNpc('xuchu2');
    await say('guanyu', '（望著北方，良久）……關某這顆頭，回去交給軍師便是。');
    setf('c2_huarong');
    await C.fadeOut(.7);
    restore('c2_party2');
    if (!G.party.includes('guanyu')) G.party.push('guanyu');
    G.healAll();
    f.scripted = false;
    await F().enter('jiangdong', 6, 25, 0, { quiet: true });
    await sceneEnding();
  }

  // ════════════════ 終章：夏口 ════════════════
  async function sceneEnding() {
    const f = F();
    if (flag('c2_end')) return;
    f.scripted = true;
    WL.sfx.music('title');
    await narr('夏口。眾將陸續歸來：趙雲奪得馬匹器械無數，張飛在葫蘆口殺得曹軍丟盔棄甲。');
    await narr('最後，關羽回來了。他沒有帶回一兵一卒，也沒有帶回曹操。');
    await say('zhuge', '（離座執杯）且喜將軍立此蓋世之功，與普天下除大害。合宜遠接慶賀！');
    await say('guanyu', '關某特來請死。');
    await say('zhuge', '莫非曹操不曾投華容道來？');
    await say('guanyu', '是從那裡來。關某無能，因此被他走脫。');
    await say('zhuge', '既然如此——推出去斬了！');
    await say('liubei', '先生！昔吾三人結義時，誓同生死。今雲長雖犯法，不忍違卻前盟。望先生權記過，容將功贖罪！');
    await say('zhuge', '（凝視關羽良久，輕搖羽扇）……罷了。');
    await say('zhuge', '亮夜觀天象，曹操壽數未盡。雲長義重如山，這份人情，就讓他還了吧。');
    await say('guanyu', '（深深一拜）……謝軍師。');
    await C.fadeOut(.6); await C.fadeIn(.6);
    WL.sfx.music('rise');
    await narr('赤壁一戰，曹操北還，天下三分之勢自此而定。');
    await narr('周瑜乘勝進兵南郡，與曹仁相持。劉備則依孔明之計，表劉琦為荊州刺史，引兵南下——武陵、長沙、桂陽、零陵，荊南四郡，正等著新的主人。');
    await say('liubei', '先生。從隆中的草廬到今天……備終於有了一片可以讓百姓安身的土地了嗎？');
    await say('zhuge', '主公，這才剛剛開始。');
    if (ahe()) {
      await narr('夜。夏口城頭，孔明在燈下批閱軍書。阿禾趴在一旁的小桌上，一筆一劃地寫字。');
      await say('ahe', '先生，你看！');
      await narr('紙上是一個端端正正的「烈」字。旁邊，還歪歪扭扭地多寫了一個字——「歸」。');
      await say('zhuge', '……這個字，亮還沒教過你。');
      await say('ahe', '黃將軍說，他答應我會活著回來，他就回來了。所以我想，打完仗，大家都要回家。');
      await say('ahe', '哥哥沒能回家……那我就替他，把大家一個一個送回家。');
      await say('zhuge', '（放下筆，望向窗外的星空）……好。這兩個字，就是新野義勇的軍旗了。');
    }
    await U.banner('第二章　赤壁　完', '下一章：荊南', 3600);
    await narr('感謝遊玩！可以在長江、荊州各地練功、存檔；夏口與柴桑城中有商店與客棧。');
    setf('c2_end');
    G.chapter = 3;
    f.scripted = false;
  }

  WL.ch2 = { fromJiangxia, sceneLusu, sceneHall, sceneJianggan, sceneArrows, sceneKurou, scenePangtong, sceneIll, sceneWind, sceneEscape, sceneDispatch, sceneFireShips, sceneAmbush, sceneWulinBoss, sceneHuarong, sceneEnding, sceneGanning, WPOS2, debate };
})();
