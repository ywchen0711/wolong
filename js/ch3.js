// 第三章　荊南 — 地圖配置、台詞、原創支線（阿禾、瘴氣村）皆為本作原創；人物與事件取自三國歷史與《三國演義》
//   夏口 → 油江口：孔明先取南郡、周瑜氣倒、魯肅討荊州、馬良獻策
//   → 零陵（邢道榮、劉賢）→ 桂陽（趙雲、趙範、陳應鮑隆）、武陵（張飛、金旋、鞏志）→ 長沙（關羽戰黃忠、魏延）→ 油江口
//   旗標一律 c3_ 開頭。
(function () {
  const WL = window.WL; const D = WL.data, G = WL.G, U = WL.ui, C = WL.core, M = WL.maps;
  const F = () => WL.field;
  const L = D.LOOK, H = D.HEROES;
  const flag = k => !!G.flags[k];
  const setf = k => { G.flags[k] = 1; };
  const narr = t => U.narr(t);

  // ════════════════ 人物、敵軍、道具 ════════════════
  Object.assign(L, {
    maliang: { skin: '#e0b994', hair: '#2a2420', brow: '#d8d0c0', hat: 'guan', hatC: '#3a3a34', robe: '#5a6a5c', trim: '#8a7a4a', belt: '#4a3a2a', weapon: 'fan', gentle: 1 },
    huangzhong: { skin: '#d4ab84', hair: '#b8b2a8', hat: 'helmet', hatC: '#6a5a3a', plume: '#8a6a3a', robe: '#6a5a3a', armor: '#7a6a48', weapon: 'bow', beard: 'long', beardC: '#c0bab0', stern: 1 },
    weiyan: { skin: '#b8865e', hair: '#1e1a18', hat: 'helmet', hatC: '#4a3a34', plume: '#6a2e2a', robe: '#5a2e2a', armor: '#4e4440', weapon: 'glaive', beard: 'bushy', stern: 1, big: 1 },
    yiji: { skin: '#dcb48e', hair: '#2a2420', hat: 'guan', hatC: '#3a3a34', robe: '#5a5a4c', trim: '#7a6a48', beard: 'thin', gentle: 1 },
    liudu: { skin: '#dcb48e', hair: '#9a948a', hat: 'guan', hatC: '#3e3a2e', robe: '#5a5240', trim: '#8a7a4a', beard: 'long', beardC: '#9a948a' },
    liuxian: { skin: '#e0b994', hair: '#2a2420', hat: 'helmet', hatC: '#5a5a3a', robe: '#5a6a3a', armor: '#6a6a50', weapon: 'spear' },
    xingdaorong: { skin: '#b8865e', hair: '#1e1a18', hat: 'band', hatC: '#4a4a2a', robe: '#4a4a30', armor: '#5a5a48', weapon: 'axe', beard: 'bushy', stern: 1, big: 1 },
    zhaofan: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#4a3a30', robe: '#6a4a3a', trim: '#8a7a4a', beard: 'thin' },
    fanshi: { skin: '#e6c4a2', hair: '#221c1a', hat: 'bun', hatC: '#5a3a3a', robe: '#6a5a6a', trim: '#8a7a6a', gentle: 1 },
    chenying: { skin: '#c49a74', hair: '#1e1a18', hat: 'helmet', hatC: '#4a4a3a', robe: '#4a5a3a', armor: '#5a5a48', weapon: 'spear', beard: 'short', stern: 1 },
    baolong: { skin: '#b8865e', hair: '#1e1a18', hat: 'band', hatC: '#5a3a2a', robe: '#5a4a30', armor: '#4e4a40', weapon: 'axe', beard: 'bushy', stern: 1 },
    jinxuan: { skin: '#dcb48e', hair: '#2a2420', hat: 'helmet', hatC: '#5a4a3a', robe: '#5a4a3a', armor: '#6a5a48', weapon: 'sword', beard: 'short', stern: 1 },
    gongzhi: { skin: '#dcb48e', hair: '#2a2420', hat: 'guan', hatC: '#3a3a34', robe: '#4e5a58', trim: '#7a6a48', beard: 'thin', gentle: 1 },
    hanxuan: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#4a2a2a', robe: '#6a3a3a', trim: '#8a7a4a', beard: 'thin', stern: 1 },
    yangling: { skin: '#d4ab84', hair: '#1e1a18', hat: 'helmet', hatC: '#5a4a3a', robe: '#5a4430', armor: '#6a5a48', weapon: 'glaive', beard: 'short', stern: 1 },
    jn_s: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#5a5a3a', robe: '#5a5a3a', armor: '#6a6a50', weapon: 'spear' },
    jn_a: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#4e5a3a', robe: '#4e5a3a', armor: '#5e644c', weapon: 'bow' },
    man: { skin: '#b0825a', hair: '#1e1a18', hat: 'band', hatC: '#6a4a2a', robe: '#5a4a2a', weapon: 'staff' },
    manboss: { skin: '#a8784e', hair: '#1e1a18', hat: 'band', hatC: '#7a3a2a', robe: '#5a3a24', armor: '#5a4a38', weapon: 'axe', beard: 'bushy', big: 1, stern: 1 },
    villager3: { skin: '#c9a07a', hair: '#3a3028', hat: 'hood', hatC: '#6a6a54', robe: '#6a6a54' },
  });
  Object.assign(H, {
    maliang: { name: '馬良', zi: '季常', title: '從事', str: 42, int: 90, lead: 70, agi: 60, troops: 300, grow: 40, tac: ['heal', 'confuse', 'guard', 'mend'], look: L.maliang,
      bio: '襄陽宜城人。兄弟五人皆有才名，鄉里諺曰：「馬氏五常，白眉最良。」眉中有白毛，故稱白眉。' },
    huangzhong: { name: '黃忠', zi: '漢升', title: '老將', str: 93, int: 60, lead: 86, agi: 74, troops: 440, grow: 52, tac: ['e_arrow'], look: L.huangzhong,
      bio: '南陽人，年近六十，仍能開二石之弓，百發百中。原為長沙太守韓玄部將。' },
    weiyan: { name: '魏延', zi: '文長', title: '猛將', str: 92, int: 66, lead: 82, agi: 78, troops: 420, grow: 50, look: L.weiyan,
      bio: '義陽人。身長九尺，面如重棗。曾在襄陽城頭砍開城門要迎劉備入城，後流落長沙。' },
  });
  // 黃忠的齊射用的是敵方戰術，給他一個我方版本
  if (D.TACTICS && !D.TACTICS.volley) D.TACTICS.volley = { name: '連珠箭', cost: 4, tgt: 'enemies', pow: .7, fx: 'arrow', lvl: 1, desc: '對全體敵軍放箭' };
  H.huangzhong.tac = ['volley'];
  Object.assign(D.ENEMIES, {
    jn_s: { name: '荊南兵', look: L.jn_s, str: 70, int: 34, lead: 56, agi: 58, troops: 420, exp: 38, gold: 34 },
    jn_a: { name: '荊南弓兵', look: L.jn_a, str: 64, int: 50, lead: 50, agi: 56, troops: 380, exp: 40, gold: 36, tac: ['e_arrow'], tacP: .35 },
    man: { name: '山越蠻兵', look: L.man, str: 76, int: 28, lead: 50, agi: 72, troops: 400, exp: 42, gold: 40 },
    manboss: { name: '蠻族首領', look: L.manboss, army: 'man', str: 88, int: 40, lead: 70, agi: 74, troops: 1600, exp: 360, gold: 300, boss: 1, tac: ['e_rally'], tacP: .2 },
    liuxian: { name: '劉賢', look: L.liuxian, army: 'jn_s', str: 72, int: 50, lead: 66, agi: 62, troops: 1300, exp: 260, gold: 240, boss: 1 },
    xingdaorong: { name: '邢道榮', look: L.xingdaorong, army: 'jn_s', str: 90, int: 26, lead: 70, agi: 62, troops: 1900, exp: 380, gold: 300, boss: 1 },
    chenying: { name: '陳應', look: L.chenying, army: 'jn_s', str: 84, int: 44, lead: 70, agi: 76, troops: 1500, exp: 320, gold: 280, boss: 1 },
    baolong: { name: '鮑隆', look: L.baolong, army: 'jn_s', str: 86, int: 30, lead: 64, agi: 64, troops: 1400, exp: 300, gold: 260, boss: 1 },
    jinxuan: { name: '金旋', look: L.jinxuan, army: 'jn_s', str: 78, int: 44, lead: 74, agi: 60, troops: 1800, exp: 360, gold: 320, boss: 1, tac: ['e_arrow'], tacP: .25 },
    yangling: { name: '楊齡', look: L.yangling, army: 'jn_s', str: 80, int: 40, lead: 70, agi: 66, troops: 1500, exp: 320, gold: 280, boss: 1 },
    huangzhong_e: { name: '黃忠', look: L.huangzhong, army: 'jn_a', str: 93, int: 60, lead: 86, agi: 74, troops: 2600, exp: 500, gold: 0, boss: 1, tac: ['e_arrow'], tacP: .35 },
  });
  Object.assign(D.ITEMS, {
    w_bow2: { name: '鐵胎弓', price: 0, slot: 'wpn', atk: 22, desc: '武力 +22。黃忠年輕時用的弓，要兩石的力氣才拉得開（劇情取得）' },
    a_jn: { name: '藤甲', price: 560, slot: 'arm', def: 18, desc: '統率 +18。南方山中的藤條浸油編成，輕而堅韌（怕火）' },
    w_jn: { name: '湘竹長槍', price: 680, slot: 'wpn', atk: 23, desc: '武力 +23' },
    herb: { name: '辟瘴草', price: 0, use: 'healall', val: 400, desc: '全軍兵力 +400。瘴氣村的老藥師送的藥草（劇情取得）' },
  });
  Object.assign(D.SHOPS, {
    youjiang: ['w_jn', 'a_jn', 'w_jiang', 'a_wu', 'salve2', 'ration', 'incense', 'book'],
    jncity: ['w_jn', 'a_jn', 'salve2', 'ration', 'incense', 'book'],
  });
  Object.assign(D.ENCOUNTERS, {
    jingnan: [['jn_s'], ['jn_s', 'jn_a'], ['bandit', 'bandit', 'jn_s'], ['man', 'man'], ['jn_a', 'jn_a']],
    jnHill: [['man', 'man'], ['man', 'man', 'man'], ['banditboss', 'man'], ['man']],
  });
  const NAMES = { yiji: '伊籍', liudu: '劉度', liuxian: '劉賢', xingdaorong: '邢道榮', zhaofan: '趙範', fanshi: '樊氏', chenying: '陳應', baolong: '鮑隆', jinxuan: '金旋', gongzhi: '鞏志', hanxuan: '韓玄', yangling: '楊齡', zhouyu: '周瑜', lusu: '魯肅', liuqi: '劉琦' };
  const say = (id, text) => U.say(H[id] ? H[id].name : (NAMES[id] || id), text, L[id] || null);
  const ahe = () => flag('sl_dead');
  const topLvl = () => Math.max(...Object.keys(G.mem).map(id => G.mem[id].lvl));
  function join(id, msg) { const lv = Math.max(1, topLvl() - 1); if (!G.mem[id]) G.join(id, lv); else if (!G.party.includes(id)) G.party.push(id); G.mem[id].troops = G.maxT(id); WL.sfx.ok(); if (F().refreshParty) F().refreshParty(); return narr(msg || `${H[id].name} 加入了隊伍！`); }
  function solo(id, key) { G.flags[key] = G.party.join(','); G.party = [id]; G.mem[id].troops = G.maxT(id); }
  function unsolo(key) { const ids = String(G.flags[key] || '').split(',').filter(id => G.mem[id]); if (ids.length) G.party = ids; G.healAll(); }

  // ════════════════ 荊南（第三章的世界地圖）════════════════
  const WPOS3 = { youjiang: [14, 5], wuling: [6, 15], changsha: [40, 12], lingling: [14, 30], guiyang: [40, 30] };
  (function () {
    const g = new WL.Grid(50, 36, ',');
    g.scatter(0, 0, 49, 35, '.', .45, ',');
    g.fill(0, 0, 49, 2, '~').scatter(0, 3, 49, 3, '~', .4);                      // 長江
    g.ellipse(24, 9, 6, 3, '~', null, 1);                                         // 洞庭湖
    g.line([[31, 3], [31, 12], [30, 20], [31, 28], [32, 35]], '~', 2);           // 湘江
    g.fill(30, 13, 32, 13, '=').fill(30, 27, 32, 27, '=');                       // 兩座橋
    const mh = d => d < .3 ? 3 : d < .6 ? 2 : 1;
    g.ellipse(4, 22, 4, 6, 'M', mh, .9).ellipse(22, 20, 4, 3, 'M', mh, .85).ellipse(46, 20, 4, 4, 'M', mh, .85).ellipse(26, 33, 6, 2, 'M', mh, .8);
    g.scatter(0, 6, 12, 20, 'T', .3, ',.').scatter(16, 22, 28, 32, 'T', .22, ',.').scatter(34, 18, 49, 35, 'T', .2, ',.').scatter(36, 4, 49, 10, 'B', .18, ',.');
    g.scatter(16, 12, 28, 16, 'R', .12, ',.').scatter(33, 4, 49, 6, 'R', .1, ',.');
    // 道路
    g.line([[14, 5], [14, 10], [8, 14], [6, 15]], ':').line([[14, 10], [18, 15], [26, 14], [31, 13], [36, 12], [40, 12]], ':');
    g.line([[18, 15], [16, 22], [14, 30]], ':').line([[16, 22], [24, 26], [31, 27], [36, 28], [40, 30]], ':');
    g.line([[24, 26], [24, 23]], ':');
    for (const [x, y] of Object.values(WPOS3)) g.fill(x - 1, y - 1, x + 1, y + 1, ':');
    g.fill(13, 3, 15, 3, '=');                                                    // 油江口渡口
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.r[y][x] === ':' || g.r[y][x] === '=') g.hr[y][x] = '0';
    M.jingnan = Object.assign(g.done(), {
      id: 'jingnan', name: '荊南', music: 'world', actorScale: .62, camH: 9.5, camD: 11.5, fov: 34, outer: 'grass2', speed: 1.15,
      light: { sky: '#a0b4b0', fog: '#a8bab2', fogNear: 26, fogFar: 54, sun: '#ffe2b8', amb: .64, parts: 'leaves', warm: 1.06 },
      dofRange: 3.5, dofBlur: 7, deepWater: 1,
      props: [
        { t: 'fort', x: 14, y: 5, walk: 1 }, { t: 'castle', x: 6, y: 15, walk: 1, roof: 'tile' }, { t: 'castle', x: 40, y: 12, walk: 1, roof: 'red' },
        { t: 'castle', x: 14, y: 30, walk: 1, roof: 'tile' }, { t: 'castle', x: 40, y: 30, walk: 1, roof: 'red' }, { t: 'village', x: 24, y: 23, walk: 1 },
        { t: 'ship', x: 10, y: 1, len: 3, flag: '#6a2e2a' }, { t: 'ship', x: 18, y: 1, len: 3, flag: '#8a3a30' },
      ],
      enc: (x, y) => (Math.abs(x - 24) < 7 && y > 18 && y < 26) || x < 9 && y > 16 ? { table: 'jnHill', rate: .05, lvl: 9, terrain: 'forest' } : { table: 'jingnan', rate: .04, lvl: 8, terrain: 'field' },
      exits: [
        { x: 14, y: 5, to: 'youjiang', tx: 15, ty: 20, dir: 3, walkIn: 1 },
        { x: 14, y: 30, to: 'lingling', tx: 15, ty: 21, dir: 3, cond: () => flag('c3_lingling'), deny: () => conquer('lingling') },
        { x: 40, y: 30, to: 'guiyang', tx: 15, ty: 21, dir: 3, cond: () => flag('c3_guiyang'), deny: () => conquer('guiyang') },
        { x: 6, y: 15, to: 'wuling', tx: 15, ty: 21, dir: 3, cond: () => flag('c3_wuling'), deny: () => conquer('wuling') },
        { x: 40, y: 12, to: 'changsha', tx: 15, ty: 21, dir: 3, cond: () => flag('c3_changsha'), deny: () => conquer('changsha') },
      ],
      events: [
        { id: 'zhangqi', x: 24, y: 23, run: () => sceneMiasma() },
        { id: 'ferry', x: 13, y: 3, w: 3, run: async () => {
          const k = await U.list([{ label: '乘船往夏口（長江）' }, { label: '算了' }], { title: '油江口渡口', info: 1 });
          if (k === 0) { await C.fadeOut(.4); await F().enter('jiangdong', 6, 25, 0, { quiet: true }); } else F().teleport(14, 4, 0);
        } },
      ],
    });
  })();
  // 走到還沒拿下的城下：依劇情進度開打，否則說明
  const CITY = { lingling: [14, 30], guiyang: [40, 30], wuling: [6, 15], changsha: [40, 12] };
  async function conquer(id) {
    const [x, y] = CITY[id], back = () => F().teleport(x, y - 1, 0);
    if (!flag('c3_maliang')) { await narr('城門緊閉，城頭上的守軍警戒地看著這邊。'); back(); return; }
    if (id !== 'lingling' && !flag('c3_lingling')) { await say('maliang', '主公，先取最近的零陵，再圖其他各郡。零陵在西南方。'); back(); return; }
    if (id === 'changsha' && !(flag('c3_guiyang') && flag('c3_wuling'))) { await say('maliang', '長沙兵精糧足，又有老將黃忠。先取桂陽、武陵，再合兵攻長沙不遲。'); back(); return; }
    const scene = { lingling: sceneLingling, guiyang: sceneGuiyang, wuling: sceneWuling, changsha: sceneChangsha }[id];
    const done = await scene();
    if (!done || id !== 'changsha') back();
  }

  // 由夏口出發（第二章結束後）
  async function fromXiakou() {
    const f = F();
    const k = await U.list([{ label: '進城（住宿・商店）' }, { label: '前往油江口（荊南）', sub: flag('c3_start') ? '' : '第三章' }, { label: '乘船回江夏（荊州）' }, { label: '離開' }], { title: '夏口', info: 1 });
    if (k === 0) { await WL.story.townMenu('夏口', 'xiakou'); f.teleport(6, 25, 0); }
    else if (k === 1) { if (!flag('c3_start')) return sceneStart(); await C.fadeOut(.4); await F().enter('jingnan', 14, 6, 0, { quiet: true }); }
    else if (k === 2) { await C.fadeOut(.4); await F().enter('world', 44, 31, 3, { quiet: true }); }
    else f.teleport(6, 25, 0);
  }

  // ════════════════ 油江口（劉備軍的大本營）════════════════
  (function () {
    const g = new WL.Grid(30, 22, 'd');
    g.scatter(0, 0, 29, 21, ',', .25, 'd');
    g.fill(0, 0, 29, 2, '~').fill(0, 3, 29, 3, 's').fill(13, 0, 15, 3, '=');
    g.fill(0, 4, 0, 21, 'F').fill(29, 4, 29, 21, 'F').fill(0, 21, 29, 21, 'F').fill(14, 21, 16, 21, 'd');
    g.fill(14, 4, 16, 20, ':').fill(3, 12, 26, 12, ':');
    for (const [x, y] of [[3, 6], [6, 6], [3, 16], [6, 18], [23, 6], [26, 6], [23, 17], [26, 17]]) g.set(x, y, 'A');
    for (const [x, y] of [[9, 5], [20, 5], [12, 14], [18, 14], [9, 19], [21, 19]]) g.set(x, y, 'v');
    for (const [x, y] of [[8, 9], [21, 10], [5, 14]]) g.set(x, y, 'p');
    for (const [x, y] of [[1, 5], [28, 5], [1, 20], [28, 20]]) g.set(x, y, 'k');
    g.set(12, 17, 'n').set(25, 13, 'e').set(4, 9, 'W').set(25, 9, 'W');
    M.youjiang = Object.assign(g.done(), {
      id: 'youjiang', name: '油江口', music: 'town', terrain: 'town', deepWater: 1,
      light: { sky: '#a0b0b0', fog: '#acb4b0', sun: '#ffe4c0', amb: .64, parts: 'leaves', warm: 1.08 },
      props: [
        { t: 'house', x: 11, y: 6, w: 8, d: 4, roof: 'red', wall: 'log', door: 4, wh: 1.8, lantern: 1 },
        { t: 'house', x: 2, y: 9, w: 4, d: 3, roof: 'thatch', wall: 'log', door: 2 },
        { t: 'house', x: 22, y: 13, w: 5, d: 3, roof: 'tile', wall: 'plaster', door: 2, lantern: 1, lit: 1 },
        { t: 'ship', x: 4, y: 1, len: 3, flag: '#6a2e2a' }, { t: 'ship', x: 22, y: 1, len: 3, flag: '#6a2e2a' },
      ],
      signs: [{ x: 12, y: 17, text: '告示：「劉皇叔駐兵油江口，改名公安。凡荊州流民，皆可來此墾荒，官府借給種子、耕牛。」' }],
      chests: [{ x: 28, y: 15, item: 'salve2', n: 2 }],
      exits: [
        { x: 14, y: 21, w: 3, to: 'jingnan', tx: 14, ty: 6, dir: 0, cond: () => flag('c3_maliang'), deny: async () => { await narr('（先到中軍帳與主公議事。）'); F().teleport(15, 19, 3); } },
      ],
      npcs: [
        { id: 'smith', look: L.smith, x: 8, y: 15, dir: 0, name: '鐵匠', talk: () => WL.story.shop('youjiang', '軍中鐵匠鋪', '湘竹做的槍桿，又韌又輕。') },
        { id: 'inn', look: L.inn, x: 24, y: 17, dir: 0, name: '客棧掌櫃', talk: () => WL.story.inn(30) },
        { id: 'liuqi', look: L.liuqi, x: 20, y: 10, dir: 3, name: '劉琦', cond: () => !flag('c3_end'), talk: () => say('liuqi', '（咳嗽）……叔父待琦如子。琦這身子，怕是撐不了多久了。荊州……就託付給叔父了。') },
        { id: 'yiji', look: L.yiji, x: 10, y: 11, dir: 0, name: '伊籍', talk: () => say('yiji', flag('c3_maliang') ? '季常是我的同鄉。他們馬家五兄弟，個個都是人才。' : '主公在中軍帳，好像有要事商議。') },
        { id: 'farmer', look: L.farmer, x: 18, y: 18, wander: 2, name: '流民', talk: () => U.say('流民', flag('c3_changsha') ? '聽說荊南四郡都歸了皇叔，以後不用再逃了吧？' : '從當陽一路逃過來，總算有塊地能種了。', L.farmer) },
        { id: 'kid', look: L.child, x: 7, y: 13, wander: 2, name: '孩子', talk: () => U.say('孩子', ahe() ? '阿禾姊姊教我寫「烈」字！可是好難寫……' : '我長大也要當趙將軍那樣的大將軍！', L.child) },
        { id: 'sold', look: L.soldier, x: 16, y: 5, dir: 0, name: '守衛', talk: () => U.say('守衛', '對岸就是江陵。周都督還在跟曹仁打呢。', L.soldier) },
      ],
      events: [
        { id: 'hall', x: 15, y: 10, cond: () => flag('c3_start'), run: () => sceneHall() },
      ],
    });
  })();

  async function sceneStart() {
    const f = F();
    f.scripted = true;
    WL.sfx.music('town');
    await U.banner('第三章　荊南', '建安十四年・春', 3200);
    await narr('赤壁一戰之後，周瑜乘勝進攻南郡，與曹仁苦戰一年，自己也中了一箭。');
    await narr('就在周瑜好不容易打退曹仁的那天——南郡城頭，忽然插滿了劉備軍的旗號。');
    await F().enter('youjiang', 15, 14, 3, { quiet: true });
    await say('zhaoyun', '軍師，末將奉命取了南郡。又用曹仁的兵符，騙開了荊州、襄陽的城門。');
    await say('zhuge', '辛苦子龍了。');
    await say('zhangfei', '哈哈哈！周郎打了一年，俺們一天就拿下三座城！痛快！');
    await say('liubei', '……先生，這樣做，會不會對不起東吳？');
    await say('zhuge', '主公，荊州本是劉表之地，劉琦公子尚在，由他繼承，名正言順。');
    await narr('消息傳到周瑜營中。周瑜大叫一聲，箭瘡迸裂，昏倒在地。');
    await C.fadeOut(.5); await C.fadeIn(.5);
    await say('lusu', '（嘆氣）孔明先生……吳侯為了赤壁一戰，花了多少錢糧、死了多少將士。荊州理當歸還東吳。');
    await say('zhuge', '子敬是有見識的人。荊州是劉景升的基業，景升雖亡，長子劉琦還在。叔叔輔佐姪兒取回自家的土地，有什麼不對？');
    await say('lusu', '……若是劉琦公子不在了呢？');
    await say('zhuge', '公子在一日，守一日；公子若不在，再商量。');
    await say('lusu', '（苦笑）先生的話，肅記下了。');
    await narr('魯肅回去覆命。劉備移兵油江口駐紮，將這裡改名為「公安」。');
    if (ahe()) {
      await narr('營地的一角，阿禾正教一群流民的孩子寫字。地上用樹枝劃滿了歪歪扭扭的「烈」字。');
      await say('ahe', '先生！這些孩子都是從當陽逃過來的。我想……讓他們也加入新野義勇。');
      await say('zhuge', '他們還小。先教他們識字吧。會寫自己的名字，才知道自己是為了什麼而戰。');
    }
    setf('c3_start');
    f.scripted = false;
    await narr('（到中軍帳與主公議事。）');
  }
  async function sceneHall() {
    const f = F();
    if (f.scripted) return;
    if (!flag('c3_maliang')) return sceneMaliang();
    if (flag('c3_changsha') && !flag('c3_end')) return sceneEnding();
    if (flag('c3_end') && WL.ch4 && !flag('c4_end')) return WL.ch4.hall();
    await narr(flag('c3_end') ? '中軍帳裡掛起了荊南四郡的地圖。' : '中軍帳。牆上掛著一張荊南的地圖。');
    if (!flag('c3_end')) await say('maliang', !flag('c3_lingling') ? '零陵在西南方，太守劉度。' : !(flag('c3_guiyang') && flag('c3_wuling')) ? '東南的桂陽、西邊的武陵，主公想先取哪一郡？' : '只剩下長沙了。長沙在湘江東岸。');
  }
  async function sceneMaliang() {
    const f = F();
    f.scripted = true;
    await say('liubei', '先生，荊州雖得，終非長久之計。可有什麼良策？');
    await say('yiji', '主公若要長策，何不訪求賢士？襄陽有馬氏兄弟五人，皆有才名。最小的叫馬謖，字幼常；最賢的叫馬良，字季常，眉間有白毛。鄉里人說：「馬氏五常，白眉最良。」');
    await say('liubei', '請先生快請他來！');
    await C.fadeOut(.4); f.addNpc({ id: 'maliang_n', look: L.maliang, x: 15, y: 12, dir: 3 }); await C.fadeIn(.4);
    await say('maliang', '襄陽馬良，見過皇叔。');
    await say('liubei', '季常先生，備正為荊州之事苦惱。請先生指教。');
    await say('maliang', '荊襄四面受敵之地，恐不可久守。可令公子劉琦在此養病，招諭舊人守之；表奏公子為荊州刺史，以安民心。');
    await say('maliang', '然後——南征武陵、長沙、桂陽、零陵四郡，積收錢糧，以為根本。此久遠之計也。');
    await say('zhuge', '（輕搖羽扇）……季常與亮所見略同。');
    await say('liubei', '四郡之中，先取哪一郡？');
    await say('maliang', '湘江之西，零陵最近，可以先取；其次武陵。然後湘江之東取桂陽，長沙最後。');
    await C.fadeOut(.4); f.removeNpc('maliang_n'); await C.fadeIn(.4);
    await join('maliang', '馬良加入了隊伍！');
    setf('c3_maliang');
    f.scripted = false;
    await narr('（出營往南，先取西南方的零陵。）');
  }

  // ════════════════ 四郡的城（共用版型）════════════════
  function city(id, name, o) {
    const g = new WL.Grid(30, 23, ':');
    g.scatter(0, 0, 29, 22, 'd', .1, ':');
    g.fill(0, 0, 29, 0, 'c').fill(0, 0, 0, 22, 'c').fill(29, 0, 29, 22, 'c').fill(0, 22, 29, 22, 'c').fill(14, 22, 16, 22, ';');
    g.fill(14, 6, 16, 21, ';').fill(2, 13, 27, 14, ';').fill(10, 6, 20, 7, ';');
    for (const [x, y, c] of o.deco) g.set(x, y, c);
    g.set(11, 6, 'L').set(19, 6, 'L').set(13, 20, 'L').set(17, 20, 'L').set(8, 10, 'n');
    M[id] = Object.assign(g.done(), {
      id, name, music: 'town', terrain: 'town',
      light: Object.assign({ sky: '#a4b2ae', fog: '#b0b8b2', sun: '#ffe4c0', amb: .64, parts: 'leaves', warm: 1.08 }, o.light || {}),
      props: [
        { t: 'house', x: 10, y: 1, w: 10, d: 4, roof: o.roof, wall: 'plaster', door: 4, wh: 2, rh: 1.3, lantern: 1 },
        { t: 'house', x: 2, y: 7, w: 5, d: 3, roof: 'tile', wall: o.wall || 'plaster', door: 2 },
        { t: 'house', x: 23, y: 7, w: 5, d: 3, roof: 'thatch', wall: 'log', door: 2 },
        { t: 'house', x: 2, y: 16, w: 6, d: 3, roof: o.roof, wall: 'plaster', door: 2, lantern: 1, lit: 1 },
        { t: 'house', x: 22, y: 16, w: 6, d: 3, roof: 'tile', wall: o.wall || 'brick', door: 3 },
        { t: 'gate', x: 13, y: 22, w: 5, roof: o.roof },
      ],
      signs: [{ x: 8, y: 10, text: o.sign }],
      chests: o.chests || [],
      exits: [{ x: 14, y: 22, w: 3, to: 'jingnan', tx: CITY[id][0], ty: CITY[id][1] + 1, dir: 0 }],
      npcs: [
        { id: id + '_smith', look: L.smith, x: 5, y: 11, dir: 0, name: '鐵匠', talk: () => WL.story.shop('jncity', name + '兵器鋪', '南方的藤甲，刀砍不入。只是千萬別靠近火。') },
        { id: id + '_inn', look: L.inn, x: 5, y: 20, dir: 0, name: '客棧掌櫃', talk: () => WL.story.inn(35) },
        ...o.npcs,
      ],
      events: o.events || [],
    });
  }
  city('lingling', '零陵', {
    roof: 'tile', sign: '「零陵郡」——湘水、瀟水在此交會。', chests: [{ x: 28, y: 1, item: 'incense', n: 2 }],
    deco: [[3, 3, 'B'], [4, 3, 'B'], [26, 3, 'B'], [27, 3, 'B'], [11, 18, 'B'], [19, 18, 'P'], [24, 11, 'k'], [25, 11, 'K'], [3, 13, 'W']],
    npcs: [
      { id: 'liudu', look: L.liudu, x: 15, y: 8, dir: 0, name: '劉度', talk: () => say('liudu', '老夫的兒子不懂事，冒犯了皇叔。……零陵的百姓，就拜託了。') },
      { id: 'll1', look: L.farmer2, x: 20, y: 15, wander: 2, name: '百姓', talk: () => U.say('百姓', '邢道榮那傢伙，仗著一把大斧橫行霸道，死了倒好。', L.farmer2) },
      { id: 'll2', look: L.granny, x: 9, y: 17, wander: 1, name: '老婦', talk: () => U.say('老婦', '劉公子被抓的時候，老身還擔心皇叔會殺了他……沒想到又放回來了。', L.granny) },
    ],
  });
  city('guiyang', '桂陽', {
    roof: 'red', wall: 'brick', sign: '「桂陽郡」——城外桂樹成林，秋天滿城飄香。', chests: [{ x: 1, y: 1, item: 'salve2', n: 2 }],
    deco: [[3, 3, 'O'], [26, 3, 'O'], [11, 18, 'O'], [19, 18, 'O'], [24, 11, 'k'], [3, 13, 'Y'], [26, 13, 'Y']],
    npcs: [
      { id: 'zhaofan_n', look: L.zhaofan, x: 15, y: 8, dir: 0, name: '趙範', talk: () => say('zhaofan', '（訕笑）趙將軍……下官一時糊塗。以後再也不敢了。') },
      { id: 'fanshi_n', look: L.fanshi, x: 20, y: 9, dir: 0, name: '樊氏', talk: () => say('fanshi', '……趙將軍是個正直的人。妾身並不怨他。') },
      { id: 'gy1', look: L.merchant, x: 21, y: 15, wander: 2, name: '商人', talk: () => U.say('商人', '趙子龍將軍一人一槍，殺了陳應、鮑隆，嚇得趙範連夜開城——真是條漢子！', L.merchant) },
    ],
  });
  city('wuling', '武陵', {
    roof: 'thatch', sign: '「武陵郡」——往西是連綿的山，山裡住著五溪蠻。', light: { sky: '#98aaa4', fog: '#a2b0a8' }, chests: [{ x: 28, y: 21, item: 'book', n: 2 }],
    deco: [[3, 3, 'T'], [4, 4, 'T'], [26, 3, 'T'], [25, 4, 'T'], [11, 18, 'T'], [19, 18, 'B'], [24, 11, 'K'], [3, 13, 'b'], [26, 13, 'b']],
    npcs: [
      { id: 'gongzhi_n', look: L.gongzhi, x: 15, y: 8, dir: 0, name: '鞏志', talk: () => say('gongzhi', '金太守不聽良言，終於自取滅亡。……鞏志願為皇叔守好武陵。') },
      { id: 'wl1', look: L.villager3, x: 20, y: 15, wander: 2, name: '山民', talk: () => U.say('山民', '那位黑臉將軍一聲吼，金太守的馬都嚇得腿軟了！', L.villager3) },
    ],
  });
  city('changsha', '長沙', {
    roof: 'red', sign: '「長沙郡」——湘江東岸的大城。城外的嶽麓山，楓葉正紅。', chests: [{ x: 28, y: 1, item: 'book', n: 3 }],
    deco: [[3, 3, 'O'], [4, 3, 'O'], [26, 3, 'O'], [27, 3, 'O'], [11, 18, 'O'], [19, 18, 'W'], [24, 11, 'k'], [25, 11, 'K'], [3, 13, 'O'], [26, 13, 'Y']],
    npcs: [
      { id: 'cs1', look: L.soldier, x: 12, y: 15, wander: 1, name: '長沙兵', talk: () => U.say('長沙兵', '黃老將軍那一箭，正中關將軍的盔纓，差半寸都不行——那是故意留情啊。', L.soldier) },
      { id: 'cs2', look: L.farmer, x: 21, y: 15, wander: 2, name: '百姓', talk: () => U.say('百姓', '韓玄那人疑心病重，動不動就殺人。魏將軍砍了他，大家心裡都暗暗叫好。', L.farmer) },
      { id: 'cs3', look: L.child, x: 18, y: 18, wander: 2, name: '孩子', talk: () => U.say('孩子', '黃爺爺的弓好大！我連弦都拉不動！', L.child) },
    ],
  });

  // ════════════════ 零陵：邢道榮 ════════════════
  async function sceneLingling() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('battle');
      await narr('零陵城外。太守劉度之子劉賢，與上將邢道榮引兵一萬，在城外三十里依山靠水下寨。');
      await say('xingdaorong', '（手持開山大斧，厲聲大叫）反賊安敢侵我境界！');
      await say('zhuge', '（端坐車上，搖扇）吾乃南陽諸葛孔明也。曹操引百萬之眾，被吾聊施小計，殺得片甲不回。汝等豈堪與我對敵？我今來招安汝等，何不早降？');
      await say('xingdaorong', '（大笑）赤壁鏖兵，乃周郎之謀也，干汝何事，敢來誑語！');
      let r = await WL.battle.run(['jn_s', 'xingdaorong', 'jn_a'], { story: 1, boss: 1, terrain: 'field', lvl: 8, hp: .75, intro: [['邢道榮', '看斧！', L.xingdaorong]] });
      if (r !== 'win') return false;
      await narr('邢道榮大敗，被趙雲生擒。孔明卻放他回去，要他去捉劉賢來降——邢道榮滿口答應，回營卻與劉賢定下夜襲之計。');
      await say('zhuge', '（望著邢道榮遠去的背影）此人回去，必來劫營。……子龍、翼德，今夜依計而行。');
      if (ahe()) { await say('ahe', '先生明知道他會騙人，為什麼還放他走？'); await say('zhuge', '因為亮要的不是邢道榮，是零陵城。讓他把劉賢一起帶來，省得攻城。'); }
      await C.fadeOut(.5); await C.fadeIn(.5);
      WL.sfx.music('boss');
      await narr('當夜二更。劉賢、邢道榮果然引兵來劫寨——寨中空無一人，只有草把上插著旗幟。');
      await say('liuxian', '中計了！快退！');
      await say('zhangfei', '燕人張翼德在此！哪裡走！');
      r = await WL.battle.run(['liuxian', 'xingdaorong', 'jn_a'], { story: 1, boss: 1, terrain: 'field', lvl: 9, hp: .7, musicName: 'boss', intro: [['趙雲', '常山趙子龍在此！邢道榮，這回可沒人放你了！', L.zhaoyun]] });
      if (r !== 'win') return false;
      await narr('趙雲一槍刺邢道榮於馬下，張飛生擒劉賢。');
      await say('zhuge', '（親解其縛）公子受驚了。回去勸令尊早降，免得城中百姓受苦。');
      await say('liuxian', '……孔明先生不殺之恩，賢銘記在心。');
      await narr('劉度見兒子平安歸來，感激涕零，開城投降。劉備仍令劉度為零陵太守。');
      setf('c3_lingling');
      G.addItem('ration', 2); await narr('得到「乾糧」×2。');
      await say('maliang', '主公，接下來可取東南的桂陽，或是西邊的武陵。');
      return true;
    } finally { f.scripted = false; }
  }

  // ════════════════ 桂陽：趙雲與趙範 ════════════════
  async function sceneGuiyang() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('battle');
      await say('liubei', '誰敢取桂陽？');
      await say('zhaoyun', '某願往。');
      await say('zhangfei', '俺也願往！');
      await say('zhuge', '是子龍先應，讓子龍去。');
      await say('zhaoyun', '某只用三千軍。如不得城，甘受軍令。');
      await narr('桂陽太守趙範，手下有管軍校尉陳應、鮑隆——二人曾在嶺山射殺雙虎，自恃勇力。');
      await say('chenying', '（舞飛叉出陣）趙雲！我主公是劉景升故吏，豈會降你！');
      const save = G.party.slice(); solo('zhaoyun', 'c3_gy_party');
      let r = await WL.battle.run(['chenying'], { story: 1, boss: 1, terrain: 'field', lvl: 7, hp: .55, intro: [['趙雲', '來得好！', L.zhaoyun]] });
      G.party = save; G.healAll();
      if (r !== 'win') return false;
      await narr('不到四五合，陳應就被趙雲一把從馬上活捉過來。趙雲放他回城，勸趙範投降。');
      await C.fadeOut(.5); await C.fadeIn(.5);
      WL.sfx.music('town');
      await narr('趙範開城投降，設宴款待趙雲。酒至半酣——');
      await say('zhaofan', '將軍姓趙，某亦姓趙，五百年前同是一家。……下官的嫂嫂樊氏，守寡三年，有傾國之色。將軍若不嫌棄——');
      await say('zhaoyun', '（推案而起）吾既與汝結為兄弟，汝嫂即吾嫂也，豈可作此亂人倫之事！');
      await narr('趙雲一拳打倒趙範，拂袖出城。');
      await say('zhaofan', '（捂著臉）……好個不識抬舉的！陳應、鮑隆，你們去詐降，今夜裡應外合，殺了趙雲！');
      await C.fadeOut(.5); await C.fadeIn(.5);
      WL.sfx.music('boss');
      await say('zhaoyun', '（冷笑）你們兩個，昨日被我生擒，今日又來投降？……分明是詐降！');
      r = await WL.battle.run(['chenying', 'baolong', 'jn_s'], { story: 1, boss: 1, terrain: 'field', lvl: 9, hp: .75, musicName: 'boss', intro: [['鮑隆', '被看穿了！一起上，殺了趙雲！', L.baolong]] });
      if (r !== 'win') return false;
      await narr('趙雲斬了陳應、鮑隆，賺開城門。趙範大驚，只得出降。');
      await say('liubei', '子龍，那樊氏……其實是個好女子，你何必如此？');
      await say('zhaoyun', '趙範既與某結為兄弟，若娶其嫂，惹人唾罵；二者，其婦再嫁，便失大節；三者，趙範初降，其心難測。主公新定江漢，枕席未安，雲安敢以一婦人而廢主公之大事？');
      await say('liubei', '……子龍真丈夫也！');
      setf('c3_guiyang');
      G.addItem('salve2', 2); await narr('得到「金創藥」×2。');
      return true;
    } finally { f.scripted = false; }
  }

  // ════════════════ 武陵：張飛與金旋 ════════════════
  async function sceneWuling() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('battle');
      await say('zhangfei', '子龍取了桂陽，俺老張也要取一郡！武陵交給俺！');
      await say('zhuge', '翼德要立軍令狀。');
      await say('zhangfei', '立就立！');
      await narr('武陵太守金旋，聽說張飛來攻，點齊軍馬要出城迎戰。從事鞏志苦勸：「劉玄德乃大漢皇叔，仁義布於天下；加之張翼德驍勇非常，不可迎敵，不如投降為上。」');
      await say('jinxuan', '汝欲與賊通連為內變耶！推出去斬了！');
      await narr('眾官求情，金旋才饒了鞏志，親自引兵出城二十里，迎戰張飛。');
      await say('zhangfei', '（挺矛大喝）燕人張翼德在此！');
      const r = await WL.battle.run(['jn_s', 'jinxuan', 'jn_a'], { story: 1, boss: 1, terrain: 'forest', lvl: 9, hp: .8, intro: [['金旋', '……這、這聲音……眾軍，給我頂住！', L.jinxuan]] });
      if (r !== 'win') return false;
      await narr('金旋大敗，逃回城下，大叫開門。城頭上卻亂箭齊下——');
      await say('gongzhi', '汝不順天時，自取敗亡！吾與百姓自降劉皇叔了！');
      await narr('一箭射中金旋面門，金旋墜於馬下。鞏志開城，迎張飛入城。');
      await say('zhangfei', '（摸摸鬍子）……這就完了？俺的矛還沒熱呢。');
      await say('zhuge', '翼德能讓一城不戰而降，比殺人更了不起。');
      setf('c3_wuling');
      G.addItem('incense', 2); await narr('得到「安神香」×2。');
      return true;
    } finally { f.scripted = false; }
  }

  // ════════════════ 長沙：關羽戰黃忠 ════════════════
  async function sceneChangsha() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('battle');
      await say('guanyu', '子龍取桂陽、翼德取武陵，皆是三千軍。關某只要本部五百校刀手，便取長沙。');
      await say('zhuge', '雲長不可輕敵。長沙有一員老將，姓黃名忠，雖年近六旬，卻有萬夫不當之勇。');
      await say('guanyu', '軍師何故長別人銳氣、滅自己威風？一個老卒，何足道哉！');
      await narr('關羽引五百校刀手，直抵長沙城下。太守韓玄派管軍校尉楊齡出戰。');
      let r = await WL.battle.run(['jn_a', 'yangling', 'jn_s'], { story: 1, boss: 1, terrain: 'field', lvl: 10, hp: .75, intro: [['楊齡', '紅臉賊，休得猖狂！', L.yangling]] });
      if (r !== 'win') return false;
      await narr('關羽刀起處，楊齡落馬。韓玄大驚，只得派出黃忠。');
      await say('huangzhong', '（提刀縱馬，白鬚飄飄）來將莫非關某？');
      await say('guanyu', '既知姓名，何敢犯我境！');
      await say('huangzhong', '老夫在此，安敢無禮！');
      // 第一日：關羽獨鬥黃忠，撐過三回合
      await narr('（關羽與黃忠單挑！撐過三回合。）');
      solo('guanyu', 'c3_cs_party');
      r = await WL.battle.run(['huangzhong_e'], { story: 1, boss: 1, terrain: 'field', lvl: 8, survive: 3, musicName: 'boss', intro: [['黃忠', '老夫的刀，還沒老！', L.huangzhong]] });
      if (r !== 'win') { unsolo('c3_cs_party'); return false; }
      await narr('二人鬥了一百餘合，不分勝負。韓玄恐黃忠有失，鳴金收軍。');
      await say('guanyu', '（暗想）老將黃忠，名不虛傳。……明日用拖刀計，背砍贏他。');
      await C.fadeOut(.5); await C.fadeIn(.5);
      await narr('次日。又戰五六十合，關羽撥馬便走，黃忠趕來。關羽正要回身拖刀砍去——忽聽背後一聲響，黃忠的馬前失，把黃忠掀在地上。');
      const k = await U.choose('關羽', '（雙手舉刀，猛喝一聲）……', ['「我且饒你性命！快換馬來廝殺！」', '「……」（揮刀砍下）'], L.guanyu);
      if (k === 1) { await narr('刀到半空——關羽卻硬生生收住了。勝之不武，非大丈夫所為。'); }
      await say('guanyu', '我且饒你性命！快換馬來廝殺！');
      await narr('黃忠急忙提起馬蹄，飛身上馬，奔入城中。');
      await C.fadeOut(.5); await C.fadeIn(.5);
      await say('hanxuan', '汝箭百發百中，何不射之？明日再戰，可詐敗引他到吊橋邊，以箭射之！');
      await say('huangzhong', '……（關羽不殺之恩，我又怎能用暗箭害他？）');
      await narr('第三日。黃忠詐敗，關羽追來。黃忠拽滿弓弦——虛拽一下，沒有箭。再拽一下，還是沒有箭。');
      await narr('關羽以為黃忠不會射箭，放心趕來。黃忠第三次拽弓，弦響箭到——');
      WL.sfx.hit(); C.flash(.25, .3);
      await narr('正中關羽的盔纓根上。');
      await say('guanyu', '（摸著盔纓，愣住了）……百步穿楊，卻只射我盔纓。這是在報昨日不殺之恩啊。');
      await C.fadeOut(.5); await C.fadeIn(.5);
      WL.sfx.music('sad');
      await say('hanxuan', '（大怒）吾看你三日，汝敢欺我！昨日不力戰，必有私心；今日兩番虛拽弓弦，第三箭卻只射他盔纓，如何不是外通內連？刀斧手，推出去斬了！');
      await say('huangzhong', '…………');
      await narr('刀斧手剛要動手，忽然一將揮刀殺入，砍翻刀斧手，救起黃忠——');
      await say('weiyan', '黃漢升乃長沙之保障，今殺漢升，是殺長沙百姓也！韓玄殘暴不仁，輕賢慢士，當眾共殛之！願隨我者便來！');
      await narr('百姓、軍士一呼百應。魏延直上城頭，一刀砍韓玄為兩段，提頭出城，投降關羽。');
      unsolo('c3_cs_party');
      setf('c3_changsha');
      await C.fadeOut(.5);
      await F().enter('changsha', 15, 12, 3, { quiet: true });
      await sceneChangshaAfter();
      return true;
    } finally { f.scripted = false; }
  }
  async function sceneChangshaAfter() {
    const f = F();
    f.scripted = true;
    f.addNpc({ id: 'weiyan_n', look: L.weiyan, x: 14, y: 9, dir: 0 });
    f.addNpc({ id: 'huangzhong_n', look: L.huangzhong, x: 18, y: 9, dir: 0 });
    WL.sfx.music('rise');
    await narr('長沙府衙。黃忠託病不出，劉備親自登門去請。');
    await say('liubei', '老將軍，備久聞大名。長沙百姓，還要靠老將軍守護。');
    await say('huangzhong', '……韓玄雖不仁，終是舊主。老夫……願葬韓玄於長沙之東，然後再拜見皇叔。');
    await say('liubei', '老將軍忠義，備敬佩萬分。');
    await narr('黃忠葬了韓玄，這才來降。');
    await join('huangzhong', '黃忠加入了隊伍！');
    await narr('關羽引魏延來見。孔明一見魏延，忽然喝令——');
    await say('zhuge', '刀斧手！推出去斬了！');
    await say('liubei', '先生！魏延乃有功無罪之人，為何要殺他？');
    await say('zhuge', '食其祿而殺其主，是不忠；居其土而獻其地，是不義。亮觀魏延腦後有反骨，久後必反，故先斬之，以絕禍根。');
    await say('liubei', '若斬此人，恐降者人人自危。望軍師恕之。');
    await say('zhuge', '（凝視魏延良久，以指點之）……吾今饒汝性命。汝可盡忠報主，勿生異心。若生異心，我好歹取汝首級。');
    await say('weiyan', '（喏喏連聲）……末將不敢。');
    await join('weiyan', '魏延加入了隊伍！');
    if (ahe()) {
      await narr('府衙後院。黃忠一個人在擦拭那張大弓，阿禾在一旁看得目不轉睛。');
      await say('huangzhong', '小丫頭，想學？');
      await say('ahe', '我、我拉不動……');
      await say('huangzhong', '（哈哈大笑）老夫像你這麼大的時候，也拉不動。弓不是用手拉的，是用背、用腰、用心。');
      await say('huangzhong', '……這張是老夫年輕時用的鐵胎弓。你先拿去，替你家先生軍中那個最壯的小子背著。等你哪天拉得開，就是你的了。');
      G.addItem('w_bow2'); WL.sfx.ok(); await narr('得到「鐵胎弓」。');
    } else { G.addItem('w_bow2'); WL.sfx.ok(); await say('huangzhong', '這張鐵胎弓，老夫用了四十年。送給軍中用得上的人吧。'); await narr('得到「鐵胎弓」。'); }
    f.removeNpc('weiyan_n'); f.removeNpc('huangzhong_n');
    f.scripted = false;
    await narr('荊南四郡盡歸劉備。（回油江口的中軍帳。隊伍超過五人時，可在選單調整出戰順序。）');
  }

  // ════════════════ 支線：瘴氣村（原創）════════════════
  async function sceneMiasma() {
    const f = F();
    if (f.scripted) return;
    if (flag('c3_miasma')) { await narr('瘴氣村。村口的老藥師朝這邊揮了揮手，空氣裡有草藥的清香。'); F().teleport(24, 24, 0); return; }
    if (!flag('c3_lingling')) { await narr('山腳下的小村子，籠罩在一層灰綠色的霧氣裡。村口有人在咳嗽。'); F().teleport(24, 24, 0); return; }
    f.scripted = true;
    try {
      await narr('山腳下的小村子，籠罩在一層灰綠色的霧氣裡。村民一個個面黃肌瘦，咳個不停。');
      await U.say('老藥師', '（咳）……外地人，快走吧。每年春天，山裡的瘴氣就飄下來。今年特別重……山上的蠻兵又佔了採藥的谷口，我們連辟瘴草都採不到。', L.granny);
      await say('maliang', '主公，荊南多瘴癘。這種病，北方來的士兵最怕。若不解決，日後南征必受其害。');
      const k = await U.choose('', '要幫村民奪回採藥的谷口嗎？', ['奪回谷口（戰鬥）', '下次再說'], null);
      if (k !== 0) { F().teleport(24, 24, 0); return; }
      const r = await WL.battle.run(['man', 'manboss', 'man'], { story: 1, boss: 1, terrain: 'forest', lvl: 9, hp: .6, intro: [['蠻族首領', '這座山是我們的！漢人滾出去！', L.manboss]] });
      if (r !== 'win') { F().teleport(24, 24, 0); return; }
      await say('zhuge', '（扶起倒地的蠻族首領）你們佔了谷口，是因為山上的獵物也被瘴氣毒死了，對嗎？');
      await U.say('蠻族首領', '……你怎麼知道？', L.manboss);
      await say('zhuge', '辟瘴草長在谷裡，採多了，山裡的人沒得用；採少了，山下的人沒得用。不如兩邊各採一季，誰也不必餓死、病死。');
      await U.say('蠻族首領', '（沉默許久）……漢人裡，也有講道理的。好，就這麼辦。', L.manboss);
      await U.say('老藥師', '多謝將軍們！這些辟瘴草，請帶在身上。行軍的時候煮水喝，瘴氣就不怕了。', L.granny);
      G.addItem('herb', 3); WL.sfx.ok(); await narr('得到「辟瘴草」×3。');
      if (ahe()) await say('ahe', '先生，原來不打仗也能讓大家回家。……我要把這個記下來。');
      setf('c3_miasma');
      F().teleport(24, 24, 0);
    } finally { f.scripted = false; }
  }

  // ════════════════ 終章：油江口 ════════════════
  async function sceneEnding() {
    const f = F();
    if (flag('c3_end')) return;
    f.scripted = true;
    WL.sfx.music('title');
    await narr('油江口，中軍帳。荊南四郡的地圖上，插滿了劉備軍的小旗。');
    await say('liubei', '武陵、長沙、桂陽、零陵……備半生飄零，今日終於有了立足之地。');
    await say('maliang', '四郡錢糧充足，又得黃忠、魏延兩員大將。主公的基業，已經打下了。');
    await say('zhuge', '主公，荊州雖得，北有曹操，東有孫權。此地只是起點。亮在隆中說過的「跨有荊、益」，還有一半沒完成。');
    await say('liubei', '……益州。');
    await C.fadeOut(.6); await C.fadeIn(.6);
    WL.sfx.music('sad');
    await narr('這年冬天，劉琦公子病逝於公安。劉備親自為他守靈。');
    await say('liubei', '（撫棺痛哭）賢姪……');
    await narr('消息傳到東吳。不久，魯肅又來了——這一次，他帶來的不是討要荊州的文書，而是一封提親的書信。');
    await say('lusu', '吳侯有一妹，年方十八，願嫁與皇叔，永結兩家之好。');
    await say('zhangfei', '提親？東吳打的什麼主意？');
    await say('zhuge', '（輕搖羽扇，微微一笑）……美人計罷了。主公，放心去吧。亮自有安排。');
    if (ahe()) {
      await narr('夜。阿禾在燈下寫完了今天的字：「烈」、「歸」，還有新學的一個——「和」。');
      await say('ahe', '先生，瘴氣村的事，我寫下來了。蠻族的人和村裡的人，現在一起採藥。');
      await say('zhuge', '……阿禾。這個字，比亮教你的任何一個字都難。');
    }
    await U.banner('第三章　荊南　完', '下一章：甘露寺', 3600);
    await narr('感謝遊玩！荊南四郡的城中都有商店與客棧。（瘴氣村的支線，四郡拿下之後也還能去。）');
    setf('c3_end');
    G.chapter = 4;
    f.scripted = false;
  }

  WL.ch3 = { fromXiakou, sceneStart, sceneMaliang, sceneLingling, sceneGuiyang, sceneWuling, sceneChangsha, sceneChangshaAfter, sceneMiasma, sceneEnding, WPOS3, conquer };
})();
