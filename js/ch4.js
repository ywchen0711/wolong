// 第四章　甘露寺 — 地圖配置、台詞、原創情節（與孫尚香比武、阿禾）皆為本作原創；人物與事件取自三國歷史與《三國演義》
//   油江口：東吳提親、孔明授趙雲三個錦囊 → 南徐：錦囊一（喬國老）、吳國太大怒 → 甘露寺：相親、伏兵、試劍石
//   → 洞房、與孫尚香比武 → 錦囊二（荊州告急）→ 逃出南徐：錦囊三（夫人叱退追兵）→ 孔明接應、周瑜追擊 →「賠了夫人又折兵」
//   旗標一律 c4_ 開頭。
(function () {
  const WL = window.WL; const D = WL.data, G = WL.G, U = WL.ui, C = WL.core, M = WL.maps;
  const F = () => WL.field;
  const L = D.LOOK, H = D.HEROES;
  const flag = k => !!G.flags[k];
  const setf = k => { G.flags[k] = 1; };
  const narr = t => U.narr(t);

  // ════════════════ 人物、敵軍、道具 ════════════════
  Object.assign(L, {
    sunshangxiang: { skin: '#e6c4a2', hair: '#221c1a', hat: 'bun', hatC: '#8a3a30', robe: '#8a4a3e', armor: '#6a5048', trim: '#a08a50', weapon: 'swords', gentle: 1 },
    guotai: { skin: '#e0bc9a', hair: '#a8a29a', hat: 'bun', hatC: '#5a3a3a', robe: '#5a3e4a', trim: '#a08a50', gentle: 1 },
    qiaoguolao: { skin: '#dcb48e', hair: '#c0bab0', hat: 'guan', hatC: '#3a3632', robe: '#6a6250', trim: '#8a7a4a', beard: 'long', beardC: '#c0bab0', gentle: 1 },
    lufan: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#3a3a44', robe: '#4e5a58', trim: '#7a6a48', beard: 'thin' },
    jiahua: { skin: '#c49a74', hair: '#1e1a18', hat: 'helmet', hatC: '#6a4a3a', robe: '#6a3a30', armor: '#5e5048', weapon: 'axe', beard: 'bushy', stern: 1 },
    chenwu: { skin: '#b8865e', hair: '#1e1a18', hat: 'helmet', hatC: '#6a4a3a', plume: '#7a3a30', robe: '#6a3a30', armor: '#5a5048', weapon: 'spear', beard: 'short', stern: 1 },
    panzhang: { skin: '#d4ab84', hair: '#1e1a18', hat: 'helmet', hatC: '#6a4a3a', robe: '#7a4234', armor: '#5e5048', weapon: 'glaive', beard: 'short', stern: 1 },
    xusheng: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#6a4a3a', plume: '#7a3a30', robe: '#7a4234', armor: '#6a5a4c', weapon: 'sword', stern: 1 },
    maid: { skin: '#e6c6a6', hair: '#2a2420', hat: 'bun', hatC: '#6a3a34', robe: '#7a4a40', armor: '#5e4a44', weapon: 'sword' },
    monk: { skin: '#d4ab84', hair: '#2a2420', hat: 'bald', robe: '#7a6a4a', trim: '#5a4a30', gentle: 1 },
    assassin: { skin: '#c9a07a', hair: '#1e1a18', hat: 'hood', hatC: '#3a3632', robe: '#3e3a36', weapon: 'axe' },
  });
  Object.assign(H, {
    sunshangxiang: { name: '孫尚香', zi: '', title: '弓腰姬', str: 82, int: 62, lead: 72, agi: 90, troops: 380, grow: 48, tac: ['rally', 'wind'], look: L.sunshangxiang,
      bio: '孫堅之女、孫權之妹。才捷剛猛，有諸兄之風；侍婢百餘人，皆執刀侍立。自幼好觀武事，房中遍列兵器。（遊戲中為正式隊員）' },
  });
  Object.assign(D.ENEMIES, {
    wu_e: { name: '江東兵', look: L.wu_s, str: 74, int: 40, lead: 60, agi: 62, troops: 470, exp: 46, gold: 40 },
    wu_a: { name: '江東弓兵', look: L.navyarcher, str: 66, int: 52, lead: 56, agi: 60, troops: 430, exp: 48, gold: 42, tac: ['e_arrow'], tacP: .35 },
    assassin: { name: '刀斧手', look: L.assassin, str: 80, int: 26, lead: 46, agi: 74, troops: 380, exp: 50, gold: 44 },
    maid: { name: '侍婢', look: L.maid, str: 66, int: 46, lead: 54, agi: 80, troops: 360, exp: 30, gold: 0 },
    jiahua: { name: '賈華', look: L.jiahua, army: 'assassin', str: 84, int: 34, lead: 66, agi: 66, troops: 1700, exp: 380, gold: 300, boss: 1 },
    shx_e: { name: '孫尚香', look: L.sunshangxiang, army: 'maid', str: 82, int: 62, lead: 72, agi: 90, troops: 1600, exp: 300, gold: 0, boss: 1, tac: ['e_arrow'], tacP: .3 },
    chenwu: { name: '陳武', look: L.chenwu, army: 'wu_s', str: 86, int: 50, lead: 76, agi: 72, troops: 1900, exp: 400, gold: 320, boss: 1 },
    panzhang: { name: '潘璋', look: L.panzhang, army: 'wu_s', str: 84, int: 54, lead: 74, agi: 70, troops: 1800, exp: 380, gold: 320, boss: 1 },
    zhouyu_e: { name: '周瑜', look: L.zhouyu, army: 'wu_s', str: 78, int: 96, lead: 95, agi: 76, troops: 2800, exp: 700, gold: 600, boss: 1, tac: ['e_fire', 'e_rally'], tacP: .35 },
    xusheng_e: { name: '徐盛', look: L.xusheng, army: 'wu_s', str: 82, int: 70, lead: 80, agi: 68, troops: 1900, exp: 400, gold: 320, boss: 1 },
  });
  Object.assign(D.ITEMS, {
    w_xiang: { name: '弓腰雙劍', price: 0, slot: 'wpn', atk: 25, desc: '武力 +25。孫夫人房中的一對短劍，劍鞘上刻著一隻小小的鶴（劇情取得）' },
    a_wed: { name: '江東錦袍', price: 0, slot: 'arm', def: 20, desc: '統率 +20。吳國太親手賜的錦袍（劇情取得）' },
    a_wu2: { name: '江東鐵鎧', price: 900, slot: 'arm', def: 22, desc: '統率 +22' },
    w_wu2: { name: '吳鉤', price: 980, slot: 'wpn', atk: 27, desc: '武力 +27' },
  });
  Object.assign(D.SHOPS, { nanxu: ['w_wu2', 'a_wu2', 'w_jn', 'a_jn', 'salve2', 'ration', 'incense', 'book'] });
  const NAMES = { guotai: '吳國太', qiaoguolao: '喬國老', lufan: '呂範', jiahua: '賈華', chenwu: '陳武', panzhang: '潘璋', xusheng: '徐盛', dingfeng: '丁奉', sunquan: '孫權', zhouyu: '周瑜', lusu: '魯肅' };
  const say = (id, text) => U.say(H[id] ? H[id].name : (NAMES[id] || id), text, L[id] || null);
  const ahe = () => flag('sl_dead');
  const topLvl = () => Math.max(...Object.keys(G.mem).map(id => G.mem[id].lvl));
  function bag(n) { WL.sfx.ok(); C.flash(.2, .3); return narr(`趙雲拆開了第${'一二三'[n - 1]}個錦囊。`); }

  // ════════════════ 油江口：東吳提親 ════════════════
  async function hall() {
    const f = F();
    if (f.scripted) return;
    if (flag('c4_zhouyu') && !flag('c4_end')) return sceneEnding();
    if (flag('c4_start')) { await narr('中軍帳。孔明正在地圖上比劃著西邊的益州。'); return; }
    f.scripted = true;
    WL.sfx.music('town');
    await U.banner('第四章　甘露寺', '建安十四年・冬', 3200);
    await narr('劉琦病逝後不久，東吳的使者呂範渡江而來。');
    await say('lufan', '吳侯有一妹，美而賢，堪奉箕帚。若兩家共結秦晉之好，則曹賊不敢正視東南。此事家國兩便，請皇叔勿疑。');
    await say('liubei', '……備年已半百，鬢髮斑白。吳侯之妹正是妙齡，恐非配偶。');
    await say('lufan', '吳侯之妹，身雖女子，志勝男兒。常言：「若非天下英雄，吾不事之。」今皇叔名聞四海，正所謂淑女配君子。');
    await narr('劉備請呂範到館驛歇息，回頭問孔明。');
    await say('zhuge', '（笑）此是周瑜的美人計——騙主公過江，軟禁起來，好換回荊州。');
    await say('liubei', '那備還去嗎？');
    await say('zhuge', '去。亮已算定，此親必成。主公只管放心前往，荊州有亮在。');
    await say('zhuge', '子龍，你隨主公同去。亮有三個錦囊，內藏三條妙計，你依次而行。');
    await narr('孔明將三個錦囊交給趙雲，貼身藏好。');
    await say('zhuge', '一到南徐，便拆第一個；住到年終，拆第二個；危急無路之時，拆第三個。');
    await say('zhaoyun', '雲謹記。');
    await say('zhangfei', '大哥，你一個人去東吳？萬一他們……');
    await say('liubei', '有子龍在，三弟放心。');
    if (ahe()) {
      await say('ahe', '主公要娶親了嗎？聽說孫家的小姐很會用劍……');
      await say('zhuge', '（搖扇）是啊。阿禾，等她來了荊州，你就有第二位師父了。');
    }
    // 只帶趙雲與五百軍士
    G.flags.c4_party = G.party.join(',');
    G.party = ['liubei', 'zhaoyun']; G.healAll();
    setf('c4_start');
    f.scripted = false;
    await C.fadeOut(.6);
    await narr('建安十四年冬十月。劉備與趙雲、孫乾，帶五百軍士，乘快船十隻，順流往南徐而去。');
    await F().enter('nanxu', 17, 23, 3, { quiet: true });
    await sceneArrive();
  }

  // ════════════════ 南徐 ════════════════
  (function () {
    const g = new WL.Grid(34, 26, ':');
    g.scatter(0, 0, 33, 25, 'd', .1, ':');
    g.fill(0, 0, 33, 0, 'c').fill(0, 0, 0, 25, 'c').fill(33, 0, 33, 25, 'c').fill(0, 25, 33, 25, 'c');
    g.fill(16, 25, 18, 25, ';').fill(33, 11, 33, 13, ';');
    g.fill(16, 6, 18, 24, ';').fill(2, 12, 32, 13, ';').fill(11, 5, 23, 7, ';');
    for (const [x, y, c] of [[3, 3, 'W'], [30, 3, 'O'], [3, 22, 'W'], [30, 22, 'O'], [12, 21, 'O'], [22, 21, 'W'], [12, 6, 'L'], [22, 6, 'L'], [15, 23, 'L'], [19, 23, 'L'], [9, 10, 'n'], [26, 15, 'e'], [21, 16, 'k'], [22, 16, 'K'], [13, 16, 'k'], [1, 8, 'b'], [32, 8, 'b']]) g.set(x, y, c);
    g.fill(25, 19, 30, 21, 'g').fill(2, 18, 6, 19, 'g');
    M.nanxu = Object.assign(g.done(), {
      id: 'nanxu', name: '南徐', music: 'town', terrain: 'town', noFollow: true,
      light: { sky: '#a8b0b4', fog: '#b2b6b4', sun: '#ffe2c4', amb: .64, parts: 'petals', warm: 1.1 },
      prep: (m) => {
        const night = flag('c4_bag2') && !flag('c4_flee');
        m.light = night ? { sky: '#2a3040', fog: '#2e3444', sun: '#8a90b0', sunI: .4, amb: .36, night: 1, parts: 'fireflies', warm: .8 } : { sky: '#a8b0b4', fog: '#b2b6b4', sun: '#ffe2c4', amb: .64, parts: 'petals', warm: 1.1 };
      },
      props: [
        { t: 'house', x: 12, y: 1, w: 10, d: 4, roof: 'red', wall: 'plaster', door: 4, wh: 2, rh: 1.4, lantern: 1 },
        { t: 'house', x: 25, y: 7, w: 6, d: 4, roof: 'tile', wall: 'brick', door: 3, lantern: 1, lit: 1 },
        { t: 'house', x: 3, y: 7, w: 6, d: 4, roof: 'red', wall: 'plaster', door: 3, lantern: 1 },
        { t: 'house', x: 3, y: 15, w: 6, d: 3, roof: 'tile', wall: 'plaster', door: 2, lantern: 1, lit: 1 },
        { t: 'house', x: 25, y: 16, w: 5, d: 3, roof: 'thatch', wall: 'log', door: 2 },
        { t: 'house', x: 24, y: 1, w: 5, d: 3, roof: 'red', wall: 'plaster', door: 2, lantern: 1, lit: 1 },
        { t: 'gate', x: 15, y: 25, w: 5, roof: 'red' },
      ],
      signs: [{ x: 9, y: 10, text: '告示：「吳侯之妹將與劉皇叔成親。城中百姓，張燈結綵三日。」' }],
      chests: [{ x: 31, y: 1, item: 'book', n: 2 }, { x: 1, y: 24, item: 'salve2', n: 2 }],
      exits: [
        { x: 16, y: 25, w: 3, to: 'youjiang', tx: 15, ty: 19, dir: 3, cond: () => false, deny: async () => { await say('zhaoyun', flag('c4_bag2') ? '（主公，從東門出城，往柴桑方向走！南門的守軍太多了。）' : '（主公，現在回去，豈不是讓東吳笑話？）'); F().teleport(17, 23, 3); } },
        { x: 33, y: 11, h: 3, to: 'ganlu', tx: 1, ty: 15, dir: 1, cond: () => flag('c4_guotai') && !flag('c4_bag2'), deny: async () => { if (flag('c4_bag2') && !flag('c4_flee')) return sceneFlee(); await narr(flag('c4_ganlu') ? '東門外是北固山，山上就是甘露寺。' : '東門外是北固山。'); F().teleport(31, 12, 2); } },
      ],
      npcs: [
        { id: 'zhaoyun_n', look: L.zhaoyun, x: 6, y: 12, dir: 0, name: '趙雲', talk: () => talkZhao() },
        { id: 'smith', look: L.smith, x: 9, y: 19, dir: 0, name: '鐵匠', talk: () => WL.story.shop('nanxu', '南徐兵器鋪', '吳鉤越劍，天下第一。') },
        { id: 'inn', look: L.inn, x: 5, y: 20, dir: 0, name: '客棧掌櫃', talk: () => WL.story.inn(40) },
        { id: 'nx1', look: L.merchant, x: 20, y: 15, wander: 2, name: '商人', talk: () => U.say('商人', flag('c4_qiao') ? '劉皇叔的軍士一進城就到處買喜酒、紅綢，現在全城都知道孫小姐要出嫁了！' : '聽說荊州的劉皇叔要來？來做什麼的？', L.merchant) },
        { id: 'nx2', look: L.ladygan, x: 13, y: 18, wander: 2, name: '姑娘', talk: () => U.say('姑娘', flag('c4_wed') ? '孫小姐的房裡掛滿了刀槍，新郎官進去的時候，腿都軟了吧？' : '孫小姐從小就愛舞刀弄劍，侍女個個都帶著刀。誰敢娶她呀？', L.ladygan) },
        { id: 'nx3', look: L.wu_s, x: 14, y: 8, dir: 0, name: '吳侯府衛士', talk: () => U.say('衛士', flag('c4_wed') ? '主公最近天天派人送美女、金玉、錦繡給皇叔……這是什麼意思？' : '吳侯府，閒人勿近。', L.wu_s) },
        { id: 'nx4', look: L.granny, x: 28, y: 12, wander: 1, name: '老婦', talk: () => U.say('老婦', '吳國太最疼小女兒了。誰要是敢拿她女兒的婚事開玩笑，國太可是會發火的。', L.granny) },
      ],
      events: [
        { id: 'qiao', x: 28, y: 11, run: () => sceneQiao() },
        { id: 'wuhou', x: 16, y: 5, w: 3, run: () => sceneWuhou() },
        { id: 'bride', x: 26, y: 4, run: () => sceneBride() },
      ],
    });
  })();

  async function sceneArrive() {
    const f = F();
    f.scripted = true;
    await narr('南徐。江東的國都之一，城頭上遍插紅旗。');
    await say('zhaoyun', '主公，軍師說，一到南徐，便拆第一個錦囊。');
    await bag(1);
    await say('zhaoyun', '……軍師說：先去拜見喬國老——就是大喬、小喬的父親。再讓五百軍士披紅掛綵，入城買辦禮物，傳說劉備入贅東吳，使城中人盡知其事。');
    await narr('五百軍士依計而行，滿城都在傳：「劉皇叔要娶孫小姐了！」');
    await say('liubei', '子龍，備先去喬國老府上（城東）。');
    await say('zhaoyun', '雲在館驛等候主公。有事隨時來找雲。');
    f.scripted = false;
    await narr('（劉備單獨行動。去城東拜訪喬國老；有事可回館驛找趙雲。）');
  }
  async function talkZhao() {
    if (flag('c4_wed') && !flag('c4_bag2')) return sceneBag2();
    if (flag('c4_bag2') && !flag('c4_flee')) { await say('zhaoyun', '主公，快去找夫人，從東門出城！'); return; }
    if (!flag('c4_qiao')) await say('zhaoyun', '喬國老的府邸在城東。');
    else if (!flag('c4_guotai')) await say('zhaoyun', '消息已經傳開了。主公，進吳侯府去吧。');
    else if (!flag('c4_ganlu')) await say('zhaoyun', '明日在甘露寺相親。雲帶五百軍士，貼身護衛主公。出東門，就是北固山。');
    else if (!flag('c4_wed')) await say('zhaoyun', '國太已經允婚了！主公，回吳侯府吧。');
    const k = await U.choose('趙雲', '主公，要讓雲同行嗎？（戰鬥時趙雲會一起出戰）', ['好', '先這樣'], L.zhaoyun);
    if (k === 0 && !G.party.includes('zhaoyun')) G.party.push('zhaoyun');
  }
  async function sceneQiao() {
    const f = F();
    if (flag('c4_qiao')) { await narr('喬國老府。院子裡種著兩株梅樹。'); return; }
    f.scripted = true;
    WL.sfx.music('town');
    await say('qiaoguolao', '劉皇叔！老夫聽說皇叔要與吳侯之妹結親，特來道喜！');
    await say('liubei', '國老，備此來，正為此事。區區薄禮，不成敬意。');
    await narr('喬國老收下禮物，滿心歡喜，立刻入府去向吳國太道賀。');
    setf('c4_qiao');
    f.scripted = false;
    await narr('（進吳侯府。）');
  }
  async function sceneWuhou() {
    const f = F();
    if (f.scripted) return;
    if (!flag('c4_qiao')) { await U.say('衛士', '吳侯府，閒人勿近。', L.wu_s); F().teleport(17, 7, 0); return; }
    if (flag('c4_ganlu') && !flag('c4_wed')) return sceneWedding();
    if (flag('c4_guotai')) { await narr('吳侯府。明日要在甘露寺相親，府中上下都在準備。'); F().teleport(17, 7, 0); return; }
    f.scripted = true;
    WL.sfx.music('sad');
    await narr('吳侯府後堂。吳國太正為喬國老的道賀一頭霧水——');
    await say('guotai', '有何喜事？');
    await say('qiaoguolao', '令愛已許劉玄德為夫人，今玄德已到，何故相瞞？');
    await say('guotai', '老身不知此事！快喚吳侯來！');
    await say('sunquan', '母親……這是周瑜之計。借招親為名，賺劉備來此，囚在南徐，好換回荊州。若不從，便先斬劉備。');
    await say('guotai', '（大罵）汝做六郡八十一州大都督，直恁無條計策去取荊州，卻將我女兒為名，使美人計！殺了劉備，我女便是望門寡，明日再怎的說親？須誤了我女兒一世！');
    await say('qiaoguolao', '若用此計，便得荊州，也被天下人恥笑。……依老夫之見，不如真招劉皇叔為婿，以免出醜。');
    await say('sunquan', '……年紀恐不相當。');
    await say('qiaoguolao', '劉皇叔乃當世豪傑，若招得這個女婿，也不辱了令妹。');
    await say('guotai', '我不曾認得劉皇叔。明日約在甘露寺相見；如不中我意，任從你們行事；若中我的意，我自把女兒嫁他！');
    setf('c4_guotai');
    f.scripted = false;
    WL.sfx.music('town');
    await narr('（明日在甘露寺相親。出東門，往北固山上的甘露寺。可回館驛找趙雲同行。）');
  }

  // ════════════════ 甘露寺（北固山）════════════════
  (function () {
    const g = new WL.Grid(30, 22, ',');
    g.scatter(0, 0, 29, 21, '.', .4, ',');
    // 由西往東爬上北固山：三層台地
    g.fill(8, 3, 29, 17, ',', 1).fill(15, 3, 29, 13, ',', 2).fill(20, 2, 29, 10, ';', 3);
    g.scatter(0, 0, 29, 21, 'T', .1, ',.').scatter(8, 3, 14, 17, 'T', .16, ',.').scatter(15, 11, 29, 13, 'O', .2, ',.');
    // 山路：每一層台地之間一格階梯
    g.fill(0, 14, 7, 16, ':', 0).set(8, 15, '^', 1).fill(9, 15, 13, 15, ':', 1).fill(13, 11, 13, 14, ':', 1).fill(14, 11, 14, 11, ':', 1)
      .set(15, 11, '^', 2).fill(16, 11, 19, 11, ':', 2).fill(19, 8, 19, 10, ':', 2).set(20, 8, '^', 3).fill(21, 8, 25, 8, ';', 3).fill(25, 6, 25, 7, ';', 3);
    g.fill(0, 0, 29, 1, 'T').fill(0, 20, 29, 21, 'b').fill(26, 11, 29, 21, '~');      // 東邊是長江
    for (const [x, y] of [[21, 3], [21, 9], [28, 3], [28, 9]]) g.set(x, y, 'L', 3);
    g.set(17, 12, 'r', 2).set(18, 12, 'r', 2);
    g.set(12, 9, 'n', 1);
    M.ganlu = Object.assign(g.done(), {
      id: 'ganlu', name: '甘露寺', music: 'town', terrain: 'forest', noFollow: true, deepWater: 1,
      light: { sky: '#a0acb4', fog: '#acb4b8', sun: '#ffe4c8', amb: .62, parts: 'petals', warm: 1.06 },
      props: [
        { t: 'house', x: 22, y: 2, w: 6, d: 4, roof: 'tile', wall: 'plaster', door: 3, wh: 2, rh: 1.3, lantern: 1 },
        { t: 'house', x: 24, y: 7, w: 3, d: 2, roof: 'tile', wall: 'plaster', door: 1 },
      ],
      signs: [{ x: 12, y: 9, text: '「北固山」——天下第一江山。' }],
      chests: [{ x: 9, y: 4, item: 'incense', n: 2 }],
      exits: [{ x: 0, y: 14, h: 3, to: 'nanxu', tx: 31, ty: 12, dir: 2 }],
      npcs: [
        { id: 'monk', look: L.monk, x: 20, y: 9, dir: 2, name: '僧人', talk: () => U.say('僧人', flag('c4_stone') ? '那塊被劈開的石頭，以後就叫「恨石」吧。' : '甘露寺建在北固山上，前臨大江。施主請。', L.monk) },
      ],
      events: [
        { id: 'temple', x: 25, y: 6, run: () => sceneTemple() },
        { id: 'stone', x: 16, y: 11, w: 2, run: () => sceneStone() },
      ],
    });
  })();

  async function sceneTemple() {
    const f = F();
    if (f.scripted) return;
    if (flag('c4_ganlu')) { await narr('甘露寺方丈室。'); return; }
    f.scripted = true;
    try {
      WL.sfx.music('title');
      if (!G.party.includes('zhaoyun')) G.party.push('zhaoyun');
      await narr('甘露寺方丈室。吳國太、喬國老已經在座，孫權帶著一班謀士站在兩旁。');
      await narr('趙雲按劍立於劉備之側，五百軍士守在寺外。');
      await say('guotai', '（打量劉備良久，對喬國老）……真吾婿也！');
      await say('qiaoguolao', '玄德有龍鳳之姿，天日之表；更兼仁德布於天下，國太得此佳婿，真可慶也！');
      await narr('劉備拜謝。席間，趙雲出外巡視，忽然發現廊下埋伏著刀斧手——');
      await say('zhaoyun', '（低聲）主公，廊下有伏兵！');
      await say('liubei', '（跪在國太面前，泣告）若殺劉備，就此請誅。');
      await say('guotai', '何出此言？');
      await say('liubei', '廊下暗伏刀斧手，非殺備而何？');
      await say('guotai', '（大怒，叱責孫權）今日玄德既為我婿，即我之兒女也。何故伏刀斧手於廊下！');
      await say('sunquan', '（推說不知）……是呂範的主意？');
      await narr('呂範推給賈華。國太喝令斬賈華——賈華卻帶著刀斧手衝了進來！');
      await say('jiahua', '（舉斧）國太息怒！末將奉的是……奉的是都督之命！今日不殺劉備，東吳後患無窮！');
      const r = await WL.battle.run(['assassin', 'jiahua'], { story: 1, boss: 1, terrain: 'town', lvl: 9, hp: .45, intro: [['趙雲', '有雲在此，誰敢傷主公！', L.zhaoyun]] });
      if (r !== 'win') return;
      await narr('趙雲殺散刀斧手，生擒賈華。國太大罵，要斬賈華，劉備反倒替他求情。');
      await say('liubei', '若斬大將，於親不利，備難久居膝下。');
      await say('guotai', '……看在玄德面上，饒你一死！');
      setf('c4_ganlu');
      await narr('（寺前的庭院有一塊大石頭。）');
    } finally { f.scripted = false; WL.sfx.music('town'); }
  }
  async function sceneStone() {
    const f = F();
    if (!flag('c4_ganlu')) { await narr('寺前的庭院，有一塊大石頭。'); return; }
    if (flag('c4_stone')) { await narr('被劈成兩半的大石頭。後人稱之為「恨石」。'); return; }
    f.scripted = true;
    try {
      await narr('劉備出寺，見庭下有一塊大石。劉備拔出從人的佩劍，仰天祝道——');
      const k = await U.choose('劉備', '（心中暗祝）……', ['「若劉備能勾回荊州，成王霸之業，一劍揮石為兩段。」', '「若劉備此行平安歸去，一劍揮石為兩段。」'], L.liubei);
      WL.sfx.crit(); C.flash(.4, .35);
      await narr('手起劍落，火光迸濺，大石應聲而開！');
      await say('sunquan', '（在背後看見）玄德公，如何恨此石？');
      await say('liubei', '備年近五旬，不能為國家剿除賊黨，心常自恨。今蒙國太招為女婿，此平生之際遇也。恰才問天買卦：如破曹興漢，砍斷此石。今果然如此。');
      await narr('孫權暗想：劉備莫非用此言瞞我？也拔劍祝道：「若再取得荊州，興旺東吳，砍石為兩半！」——手起劍落，巨石亦開。');
      await narr('二人棄劍，相攜入席。至今石上十字劍痕猶在。');
      if (k === 0) await say('zhaoyun', '（低聲）主公心中所祝，雲猜得到。');
      setf('c4_stone');
      await narr('（回南徐城中的吳侯府。）');
    } finally { f.scripted = false; }
  }

  // ════════════════ 洞房、比武 ════════════════
  async function sceneWedding() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('rise');
      await narr('吉日。吳侯府張燈結綵，劉備與孫小姐成親。');
      await narr('入夜。劉備走進洞房——兩邊槍刀簇滿，侍婢皆佩劍懸刀，立於左右。');
      await say('liubei', '（臉色發白）……');
      await U.say('管家婆', '貴人休得驚懼。夫人自幼好觀武事，居常令侍婢擊劍為樂，故爾如此。', L.granny);
      await say('liubei', '非夫人所觀之事，吾甚心寒。可命暫去。');
      await say('sunshangxiang', '（笑）廝殺半生，尚懼兵器乎？……都撤了吧。');
      await narr('孫夫人命侍婢撤去刀劍。燭光下，這位二十歲不到的姑娘，笑起來竟有幾分像她的哥哥孫策。');
      await say('sunshangxiang', '……聽說皇叔身邊那位趙將軍，在長坂坡七進七出？我倒想跟他過兩招。');
      const k = await U.choose('孫尚香', '明日一早，後院練武場，敢不敢來？', ['「趙將軍不在，備陪夫人過招。」（戰鬥）', '「夫人饒了備吧。」'], L.sunshangxiang);
      if (k === 0) {
        const r = await WL.battle.run(['maid', 'shx_e', 'maid'], { story: 1, terrain: 'town', lvl: 9, hp: .5, survive: 4, intro: [['孫尚香', '侍婢們，別讓著他！', L.sunshangxiang]] });
        if (r === 'win') {
          await say('sunshangxiang', '（收劍，喘著氣大笑）好！皇叔的劍法，比我哥哥還穩！');
          await say('sunshangxiang', '這對短劍是我十歲時父親留下的。送給皇叔軍中用得上的人。');
          G.addItem('w_xiang'); WL.sfx.ok(); await narr('得到「弓腰雙劍」。');
          setf('c4_spar');
        }
      } else await say('sunshangxiang', '（撇嘴）哼，英雄也怕刀。');
      await narr('吳國太又賜劉備錦袍一件。');
      G.addItem('a_wed'); await narr('得到「江東錦袍」。');
      await C.fadeOut(.6); await C.fadeIn(.6);
      WL.sfx.music('town');
      await narr('婚後，孫權依周瑜之計：大修東府，廣栽花木，盛設器用，送美女數十人、金玉錦綺玩好之物給劉備——要以聲色犬馬，消磨他的志氣。');
      await narr('劉備果然被聲色所迷，全不想回荊州。轉眼已到年終。');
      setf('c4_wed');
      await narr('（趙雲在館驛裡，好像很著急。）');
    } finally { f.scripted = false; }
  }
  async function sceneBag2() {
    const f = F();
    f.scripted = true;
    try {
      await say('zhaoyun', '（自語）軍師吩咐：住到年終，拆第二個錦囊。');
      await bag(2);
      await narr('趙雲看了錦囊，急忙入府。');
      await say('zhaoyun', '主公深居畫堂，不想荊州了嗎？……今早軍師派人來報：曹操要報赤壁之恨，起精兵五十萬，殺奔荊州，甚是危急！請主公便回！');
      await say('liubei', '（大驚）……！子龍，備這就去和夫人商量。');
      setf('c4_bag2');
      await C.fadeOut(.5);
      await F().enter('nanxu', 26, 5, 3, { quiet: true });
      f.scripted = true;
      await narr('夜。孫夫人的房中。');
      await say('liubei', '（淚流滿面）夫人……備身寄異鄉，生不能侍奉二親，又不能祭祀宗祖，乃大逆不孝也。今歲旦在邇，使備悒怏不已。');
      await say('sunshangxiang', '……你休瞞我。我已聽到了：方才趙子龍報說荊州危急，你要回去，故推此意。');
      await say('liubei', '（跪下）夫人既知，備安敢相瞞？備欲不去，使荊州有失，被天下人恥笑；欲去，又捨不得夫人。');
      await say('sunshangxiang', '妾已事君，任君所之，妾當相隨。');
      await say('liubei', '夫人之心，雖則如此，爭奈國太與吳侯安肯容夫人去？');
      await say('sunshangxiang', '（起身）妾去求母親：歲旦之日，只說到江邊祭祖。母親必然允許，我們就此走。');
      await say('liubei', '……夫人！');
      G.join('sunshangxiang', Math.max(1, topLvl() - 1)); if (!G.party.includes('sunshangxiang')) G.party.push('sunshangxiang');
      if (!G.party.includes('zhaoyun')) G.party.splice(1, 0, 'zhaoyun');
      WL.sfx.ok(); await narr('孫尚香加入了隊伍！');
      f.scripted = false;
      await narr('（趁夜從東門出城，往江邊走！）');
    } finally { f.scripted = false; }
  }
  async function sceneBride() {
    if (!flag('c4_wed')) { await U.say('侍婢', '（按著刀柄）這裡是孫小姐的住處，男子不得進入。', L.maid); F().teleport(26, 5, 0); return; }
    if (flag('c4_bag2')) { await say('sunshangxiang', '東西都收拾好了。夫君，從東門走。'); return; }
    await say('sunshangxiang', '夫君今天又去東府喝酒了？……哼。趙將軍這幾天在館驛裡走來走去，好像有心事。');
  }
  async function sceneFlee() {
    const f = F();
    f.scripted = true;
    await narr('建安十五年正月初一。孫夫人稟過國太，與劉備、趙雲帶著五百軍士，出城往江邊「祭祖」——');
    await narr('一出城，便快馬加鞭，往柴桑方向急奔而去。');
    setf('c4_flee');
    f.scripted = false;
    await C.fadeOut(.5);
    await F().enter('liulang', 46, 7, 1, { quiet: true });
  }

  // ════════════════ 逃亡之路（往劉郎浦）════════════════
  (function () {
    const g = new WL.Grid(48, 15, ',');
    g.scatter(0, 0, 47, 14, '.', .4, ',');
    g.fill(0, 0, 47, 1, 'T').scatter(0, 2, 47, 4, 'T', .4).fill(0, 11, 47, 14, '~').fill(0, 10, 47, 10, 's').scatter(0, 9, 47, 9, 'R', .3);
    g.line([[47, 7], [36, 6], [26, 8], [14, 7], [3, 7]], ':', 2);
    g.fill(0, 6, 3, 9, 's').fill(1, 10, 3, 10, '=');
    g.scatter(4, 5, 47, 9, 'g', .05, ',.');
    g.set(30, 5, 'n');
    M.liulang = Object.assign(g.done(), {
      id: 'liulang', name: '劉郎浦', music: 'battle', terrain: 'shore', deepWater: 1,
      light: { sky: '#9aa8b4', fog: '#a6b2b8', fogNear: 18, fogFar: 40, sun: '#e8dcc8', amb: .58, parts: 'snow', warm: .92 },
      props: [{ t: 'ship', x: 1, y: 12, len: 3, flag: '#6a2e2a' }, { t: 'ship', x: 6, y: 12, len: 3, flag: '#6a2e2a' }, { t: 'ship', x: 11, y: 13, len: 3, flag: '#6a2e2a' }],
      signs: [{ x: 30, y: 5, text: '往西：劉郎浦。過了江，就是荊州。' }],
      exits: [],
      events: [
        { id: 'chase1', x: 36, y: 4, h: 6, once: true, run: () => sceneChase1() },
        { id: 'chase2', x: 24, y: 4, h: 6, once: true, run: () => sceneChase2() },
        { id: 'pier', x: 3, y: 5, h: 5, cond: () => !flag('c4_zhouyu'), run: () => scenePier() },
      ],
    });
  })();

  async function sceneChase1() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('battle');
      await narr('柴桑界口。背後塵頭大起——孫權派陳武、潘璋帶五百精兵追來！');
      await say('chenwu', '劉備休走！吳侯有令，速速回去！');
      await say('liubei', '子龍……');
      await say('zhaoyun', '主公放心！');
      await WL.battle.run(['chenwu', 'panzhang'], { story: 1, boss: 1, terrain: 'shore', lvl: 9, hp: .42, intro: [['趙雲', '誰敢上前，先問雲手中這桿槍！', L.zhaoyun]] });
      await narr('陳武、潘璋抵擋不住，退了下去。但前方路口，又有一彪軍馬攔住去路。');
    } finally { f.scripted = false; }
  }
  async function sceneChase2() {
    const f = F();
    f.scripted = true;
    try {
      WL.sfx.music('boss');
      f.addNpc({ id: 'xusheng_n', look: L.xusheng, x: 20, y: 7, dir: 1 });
      f.addNpc({ id: 'dingfeng_n', look: L.dingfeng, x: 20, y: 8, dir: 1 });
      await narr('前有丁奉、徐盛攔路，後有陳武、潘璋追兵又至——');
      await say('liubei', '（勒馬）……子龍！前有攔截之兵，後有追趕之兵，前後無路，如之奈何！');
      await say('zhaoyun', '主公休慌。軍師有三條妙計，多在錦囊之中。已拆了兩個，並皆應驗。今尚有第三個在此，分付遇危難之時方可拆看。');
      await bag(3);
      await narr('劉備看了錦囊，急來車前，哭告孫夫人：周瑜與孫權設此美人計，非為夫人，實欲困備而奪荊州——');
      await say('sunshangxiang', '（大怒）吾兄既不以我為親骨肉，我有何面目重相見乎！今日之危，我當自解。');
      await narr('孫夫人捲起車簾，親自喝問丁奉、徐盛：');
      const k = await U.choose('孫尚香', '「你二人欲造反耶？」', ['「我與玄德是夫妻，奉母親之命，往荊州去。你們敢攔我嗎？」', '「周瑜這逆賊！我東吳不曾虧負你，安敢攔截我夫妻！」'], L.sunshangxiang);
      if (k === 0) await say('sunshangxiang', '我奉母親慈旨，令我夫婦回荊州去。便是我哥哥來，也須依禮而行。你二人倚仗兵威，欲待殺害我耶？');
      else await say('sunshangxiang', '周瑜逆賊，我東吳不曾虧負你！玄德乃大漢皇叔，是我丈夫。我已對母親、哥哥說知回荊州去，你兩個於山腳去處，引著軍馬攔截道路，意欲劫掠我夫妻財物耶？');
      await say('xusheng', '（慌忙下馬）……不敢，不敢！請夫人息怒。這不干我等之事，乃是周都督的將令。');
      await say('sunshangxiang', '你只怕周瑜，獨不怕我？周瑜殺得你，我豈殺不得周瑜！');
      await narr('丁奉、徐盛面面相覷，只得喝令軍士讓開道路。');
      await say('sunshangxiang', '……（回頭，對劉備一笑）快走吧，夫君。');
      f.removeNpc('xusheng_n'); f.removeNpc('dingfeng_n');
      setf('c4_bag3');
      await narr('（往西走，到劉郎浦的江邊！）');
    } finally { f.scripted = false; }
  }
  async function scenePier() {
    const f = F();
    if (!flag('c4_bag3') || f.scripted) return;
    f.scripted = true;
    try {
      await narr('劉郎浦。江面茫茫，一隻船也沒有。背後喊聲大震——周瑜親自引兵追來了！');
      await say('liubei', '連日奔走，人困馬乏，追兵又到，死無地矣！');
      await narr('忽然，江岸蘆葦叢中，二十餘隻船一字兒擺開——');
      await say('zhuge', '（綸巾道服，立於船頭，大笑）主公且喜！諸葛亮在此等候多時！');
      await say('liubei', '先生！');
      await narr('劉備、孫夫人、趙雲與五百軍士都上了船。周瑜引水軍趕來——');
      await say('zhouyu', '（咬牙）諸葛村夫……今日定要拿下劉備！');
      await narr('周瑜的船追到黃州界口，劉備的船早已上岸。周瑜棄船登岸，率軍追趕——只聽一聲鼓響，山谷中殺出一彪軍馬。');
      await say('guanyu', '（橫刀立馬）關某在此等候多時！');
      await narr('左邊黃忠，右邊魏延，兩路軍馬齊出——');
      // 孔明的伏兵：操作孔明、關羽、黃忠、魏延
      const save = G.party.slice();
      G.party = ['zhuge', 'guanyu', 'huangzhong', 'weiyan'].filter(id => G.mem[id]);
      for (const id of G.party) G.mem[id].troops = G.maxT(id);
      const r = await WL.battle.run(['xusheng_e', 'zhouyu_e', 'wu_a'], { story: 1, boss: 1, terrain: 'shore', lvl: 11, hp: .48, intro: [['黃忠', '老夫的箭，可不認得什麼周郎！', L.huangzhong], ['周瑜', '……中計了！', L.zhouyu]] });
      G.party = save;
      if (r !== 'win') return;
      WL.sfx.music('rise');
      await narr('周瑜大敗，急急下船。岸上劉備的軍士齊聲大叫——');
      await U.say('眾軍士', '周郎妙計安天下，賠了夫人又折兵！！', L.soldier);
      await say('zhouyu', '（怒氣填胸）……再登岸決一死戰！');
      await narr('話音未落，周瑜大叫一聲，金瘡迸裂，倒於船上。眾將急救，已不省人事。');
      setf('c4_zhouyu');
      await C.fadeOut(.6);
      const ids = String(G.flags.c4_party || '').split(',').filter(id => G.mem[id]);
      G.party = ids.length ? ids : ['zhuge', 'liubei'];
      if (!G.party.includes('sunshangxiang')) G.party.push('sunshangxiang');
      G.healAll();
      await F().enter('youjiang', 15, 11, 0, { quiet: true });
      await sceneEnding();
    } finally { f.scripted = false; }
  }

  // ════════════════ 終章：油江口 ════════════════
  async function sceneEnding() {
    const f = F();
    if (flag('c4_end')) return;
    f.scripted = true;
    WL.sfx.music('title');
    await narr('油江口。劉備平安歸來，眾將出寨迎接。');
    await say('zhangfei', '大哥！你可算回來了！還娶了個嫂嫂！……嫂嫂好。');
    await say('sunshangxiang', '（打量張飛）你就是那個在長坂橋上一聲吼，嚇退曹軍的張翼德？……嗓門是真大。');
    await say('zhangfei', '（摸頭）嘿嘿……');
    await say('liubei', '先生的三個錦囊，條條應驗。備……又欠先生一次。');
    await say('zhuge', '主公要謝，就謝夫人吧。第三個錦囊，亮只寫了「求夫人」三個字——若夫人不肯，亮也無計可施了。');
    await say('sunshangxiang', '（笑）軍師連我也算進去了？');
    await say('zhuge', '亮只是算準了，孫家的女兒，不會讓別人替她決定一生。');
    if (ahe()) {
      await narr('營地後頭的空地上，阿禾抱著那面赤色大旗，遠遠看著孫夫人和她那群佩刀的侍婢。');
      await say('sunshangxiang', '（走過來）你就是那個在烏林插旗的小丫頭？黃老將軍跟我說過你。');
      await say('ahe', '……夫人，我、我想學劍。黃將軍的弓我拉不開。');
      await say('sunshangxiang', '（大笑）好！明天一早來後院。我可不會讓著你。');
      await say('zhuge', '（遠遠看著，搖扇微笑）……第二位師父，到了。');
    }
    await narr('周瑜在船上醒轉，恨恨不已。他對眾將說：「孔明一日不死，東吳一日不安。」');
    await narr('一場美人計，東吳賠了夫人又折兵。但周瑜與孔明之間的較量，還遠遠沒有結束。');
    await U.banner('第四章　甘露寺　完', '下一章：三氣周瑜', 3600);
    await narr('感謝遊玩！孫尚香已正式加入隊伍。（隊伍超過五人時，可在選單調整出戰順序。）');
    setf('c4_end');
    G.chapter = 5;
    f.scripted = false;
  }

  WL.ch4 = { hall, sceneArrive, talkZhao, sceneQiao, sceneWuhou, sceneTemple, sceneStone, sceneWedding, sceneBag2, sceneFlee, sceneChase1, sceneChase2, scenePier, sceneEnding };
})();
