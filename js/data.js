// 遊戲資料：武將、敵軍、策略、道具、陣形、遭遇表（人物取自三國歷史／演義，數值與造型為本作原創）
(function () {
  const WL = window.WL; const D = WL.data = {};

  // 造型：顏色偏沉穩、不用刺眼白
  const LOOK = D.LOOK = {
    zhuge: { skin: '#e2bf9c', hair: '#2a2420', hat: 'lunjin', hatC: '#4f5a64', robe: '#a9a48f', trim: '#3f5866', belt: '#3f5866', weapon: 'fan', beard: 'thin', sleeve: 1, gentle: 1 },
    liubei: { skin: '#e0b994', hair: '#2b2420', hat: 'guan', hatC: '#3a3632', robe: '#55704c', trim: '#a08a50', belt: '#6a5030', weapon: 'swords', beard: 'short', gentle: 1 },
    guanyu: { skin: '#a8563e', hair: '#1e1a18', hat: 'hood', hatC: '#3e5a3a', robe: '#41603d', trim: '#a08a50', belt: '#2e2620', weapon: 'glaive', beard: 'long', stern: 1, big: 1 },
    zhangfei: { skin: '#c49a74', hair: '#1c1816', hat: 'band', hatC: '#5a3a34', robe: '#3e3c46', armor: '#4c4a54', weapon: 'spear', beard: 'bushy', stern: 1, big: 1 },
    zhaoyun: { skin: '#e2bf9c', hair: '#2a2420', hat: 'helmet', hatC: '#8a9298', plume: '#8a4a3e', robe: '#5f6e7c', armor: '#7d8894', weapon: 'spear', tassel: '#8a4a3e' },
    zhugejun: { skin: '#e2bf9c', hair: '#2a2420', hat: 'bun', hatC: '#6a5a3a', robe: '#8a8064', trim: '#5a5040', weapon: null },
    farmer: { skin: '#c9a07a', hair: '#3a3028', hat: 'bun', robe: '#7a6a4e', trim: '#5a4a34', belt: '#4a3a2a' },
    farmer2: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#6a5a40', robe: '#6a7058', belt: '#4a3a2a' },
    granny: { skin: '#d8b896', hair: '#8a847a', hat: 'bun', robe: '#6a5a60', trim: '#4a3a40' },
    child: { skin: '#e4c4a2', hair: '#2a2420', hat: 'bun', robe: '#8a6a4a', trim: '#5a3a2a', small: 1 },
    merchant: { skin: '#dcb48e', hair: '#2a2420', hat: 'cap', hatC: '#4a3a5a', robe: '#6a5070', trim: '#a08a50' },
    smith: { skin: '#b88a64', hair: '#2a2420', hat: 'band', hatC: '#6a4a34', robe: '#5a4a3c', armor: '#5e5a54' },
    inn: { skin: '#dcb48e', hair: '#3a3028', hat: 'bun', robe: '#7a5a44', trim: '#a08a50' },
    soldier: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#6a6a60', robe: '#5a6a50', armor: '#6e6a58', weapon: 'spear' },
    liuqi: { skin: '#e2bf9c', hair: '#2a2420', hat: 'guan', hatC: '#4a3a30', robe: '#6a5a7a', trim: '#a08a50', gentle: 1 },
    ladygan: { skin: '#e6c6a6', hair: '#2a2420', hat: 'bun', hatC: '#8a6a50', robe: '#7a5a64', trim: '#a08a6a' },
    // 原創人物：新野義勇
    shenlie: { skin: '#d4ab84', hair: '#1e1a18', hat: 'band', hatC: '#8a3a30', robe: '#7a4a3a', armor: '#5e5448', weapon: 'spear', tassel: '#8a3a30', stern: 1 },
    ahe: { skin: '#e6c6a6', hair: '#2a2420', hat: 'bun', hatC: '#8a4a44', robe: '#9a6a5a', trim: '#6a4a3a', small: 1 },
    yiyong: { skin: '#c9a07a', hair: '#2a2420', hat: 'band', hatC: '#8a3a30', robe: '#6a5a44', weapon: 'spear' },
    // 敵軍
    yanchong: { skin: '#d8b08a', hair: '#1e1a18', hat: 'helmet', hatC: '#3a3a42', plume: '#2a2a36', robe: '#24242e', armor: '#383844', weapon: 'glaive', beard: 'short', stern: 1 },
    bandit: { skin: '#c49a74', hair: '#2a2420', hat: 'band', hatC: '#6a4a34', robe: '#6a5a44', weapon: 'axe' },
    banditboss: { skin: '#b88a64', hair: '#1e1a18', hat: 'band', hatC: '#7a3a30', robe: '#5a4a34', armor: '#5e5048', weapon: 'axe', beard: 'bushy', big: 1, stern: 1 },
    yellow: { skin: '#c9a07a', hair: '#2a2420', hat: 'yellow', robe: '#7a6a44', weapon: 'staff' },
    cao_s: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#4a5266', robe: '#3e4a63', armor: '#555f74', weapon: 'spear' },
    cao_a: { skin: '#d4ab84', hair: '#2a2420', hat: 'cap', hatC: '#3e4a63', robe: '#3e4a63', armor: '#4f586a', weapon: 'bow' },
    cao_c: { skin: '#d4ab84', hair: '#2a2420', hat: 'helmet', hatC: '#5a5f6a', plume: '#3e4a63', robe: '#2e3648', armor: '#4a5060', weapon: 'glaive' },
    xiahoudun: { skin: '#d4ab84', hair: '#1e1a18', hat: 'helmet', hatC: '#4a5266', plume: '#6a3a34', robe: '#2e3648', armor: '#4f5870', weapon: 'spear', beard: 'short', patch: 1, stern: 1 },
    yujin: { skin: '#d8b08a', hair: '#2a2420', hat: 'helmet', hatC: '#5a5f6a', robe: '#3e4a63', armor: '#5a6274', weapon: 'sword', beard: 'short', stern: 1 },
    lidian: { skin: '#e0b994', hair: '#2a2420', hat: 'guan', hatC: '#3a3a44', robe: '#4a5468', trim: '#8a7a4a', weapon: 'sword', beard: 'thin' },
    caoren: { skin: '#d4ab84', hair: '#1e1a18', hat: 'helmet', hatC: '#4a4a52', plume: '#3e4a63', robe: '#2e3648', armor: '#525866', weapon: 'glaive', beard: 'short', stern: 1, big: 1 },
    caohong: { skin: '#d8b08a', hair: '#2a2420', hat: 'helmet', hatC: '#5a5a62', robe: '#3a4458', armor: '#565c6a', weapon: 'axe', beard: 'bushy', stern: 1 },
    xuchu: { skin: '#c49a74', hair: '#1e1a18', hat: 'bald', robe: '#3e4a63', armor: '#4a5060', weapon: 'axe', beard: 'short', big: 1, stern: 1 },
    zhanghe: { skin: '#e0b994', hair: '#2a2420', hat: 'helmet', hatC: '#5f6670', plume: '#4a5266', robe: '#3e4a63', armor: '#606878', weapon: 'spear', beard: 'thin', stern: 1 },
    caochun: { skin: '#e0b994', hair: '#2a2420', hat: 'helmet', hatC: '#4a4a52', plume: '#5a2e2a', robe: '#2a2a36', armor: '#3e3e4a', weapon: 'spear', beard: 'short', stern: 1 },
    wenpin: { skin: '#d8b08a', hair: '#2a2420', hat: 'helmet', hatC: '#5a5a5a', robe: '#4a5a4a', armor: '#5e665a', weapon: 'glaive', beard: 'short', stern: 1 },
  };

  // 我方武將：str 武力、int 智力、lead 統率、agi 速度；troops 初始兵力、grow 每級增兵
  D.HEROES = {
    zhuge: { name: '諸葛亮', zi: '孔明', title: '軍師', str: 38, int: 99, lead: 72, agi: 66, troops: 260, grow: 34, tac: 'all', look: LOOK.zhuge,
      bio: '隱居隆中、自比管仲樂毅的青年。躬耕之餘讀遍兵書，熟知天文地理。' },
    liubei: { name: '劉備', zi: '玄德', title: '主公', str: 72, int: 76, lead: 84, agi: 62, troops: 380, grow: 46, tac: ['heal', 'rally'], look: LOOK.liubei,
      bio: '漢室宗親，以仁德聞名。半生顛沛，寄居新野，仍不忘匡扶天下。' },
    guanyu: { name: '關羽', zi: '雲長', title: '將軍', str: 97, int: 74, lead: 93, agi: 70, troops: 430, grow: 54, look: LOOK.guanyu,
      bio: '紅面長鬚，手持長刀。重義如山，與劉備、張飛誓同生死。' },
    zhangfei: { name: '張飛', zi: '翼德', title: '將軍', str: 98, int: 32, lead: 80, agi: 72, troops: 420, grow: 52, look: LOOK.zhangfei,
      bio: '豹頭環眼，聲若巨雷。性急如火，對兄長忠心耿耿。' },
    zhaoyun: { name: '趙雲', zi: '子龍', title: '將軍', str: 95, int: 78, lead: 90, agi: 92, troops: 400, grow: 50, look: LOOK.zhaoyun,
      bio: '常山人，一桿長槍出入千軍。沉穩謹慎，是劉備最信任的護衛。' },
    shenlie: { name: '沈烈', zi: '子熾', title: '義勇隊長', str: 86, int: 46, lead: 72, agi: 84, troops: 330, grow: 44, tac: ['rally'], look: LOOK.shenlie,
      bio: '徐州人。曹操攻徐州那年失去雙親，背著妹妹阿禾隨劉備軍逃到新野，召集鄉里少年組成「新野義勇」。性烈如火。（本作原創人物）' },
  };

  // 策略
  D.TACTICS = {
    fire: { name: '火計', cost: 4, tgt: 'enemy', pow: 1.0, fx: 'fire', lvl: 1, desc: '對一隊敵軍放火' },
    heal: { name: '療傷', cost: 3, tgt: 'ally', pow: 1.0, fx: 'heal', lvl: 1, desc: '恢復一隊我軍兵力' },
    escape: { name: '遁走', cost: 2, tgt: 'self', fx: 'escape', lvl: 2, desc: '全軍撤離戰場（劇情戰無效）' },
    rally: { name: '鼓舞', cost: 6, tgt: 'allies', fx: 'atk', lvl: 3, desc: '我軍全體攻擊上升三回合' },
    rock: { name: '落石', cost: 6, tgt: 'enemy', pow: 1.55, fx: 'rock', lvl: 4, desc: '山上滾石，重創一隊' },
    guard: { name: '堅陣', cost: 5, tgt: 'allies', fx: 'def', lvl: 5, desc: '我軍全體防禦上升三回合' },
    confuse: { name: '擾亂', cost: 5, tgt: 'enemy', fx: 'confuse', lvl: 6, desc: '敵將陷入混亂，可能無法行動' },
    blaze: { name: '烈火', cost: 10, tgt: 'enemies', pow: .8, fx: 'fire', lvl: 7, desc: '火燒敵軍全體' },
    wind: { name: '疾風', cost: 4, tgt: 'allies', fx: 'agi', lvl: 8, desc: '我軍全體行動加快' },
    ambush: { name: '伏兵', cost: 8, tgt: 'enemy', pow: 2.1, fx: 'ambush', lvl: 9, desc: '預伏奇兵突襲一隊' },
    mend: { name: '大療', cost: 9, tgt: 'allies', pow: .8, fx: 'heal', lvl: 10, desc: '恢復我軍全體兵力' },
    flood: { name: '水攻', cost: 14, tgt: 'enemies', pow: 1.25, fx: 'water', lvl: 13, desc: '決堤放水，沖擊敵軍全體' },
    // 敵用
    e_fire: { name: '火計', cost: 0, tgt: 'enemy', pow: .9, fx: 'fire' },
    e_rally: { name: '鼓舞', cost: 0, tgt: 'allies', fx: 'atk' },
    e_heal: { name: '療傷', cost: 0, tgt: 'ally', pow: .7, fx: 'heal' },
    e_arrow: { name: '齊射', cost: 0, tgt: 'enemies', pow: .55, fx: 'arrow' },
  };

  // 陣形
  D.FORMS = {
    yulin: { name: '魚鱗陣', atk: 1.15, def: .95, agi: 1, tac: 1, desc: '前密後疏，攻勢凌厲（攻 +15%，防 -5%）' },
    heyi: { name: '鶴翼陣', atk: .92, def: 1.2, agi: .95, tac: 1, desc: '兩翼張開包覆，固守反擊（防 +20%）' },
    fengshi: { name: '鋒矢陣', atk: 1.06, def: .92, agi: 1.25, tac: 1, desc: '尖銳突進，先發制人（速 +25%）' },
    changshe: { name: '長蛇陣', atk: 1, def: 1, agi: 1, tac: 1.18, desc: '首尾相應，便於施計（策略 +18%）' },
    bazhen: { name: '八陣圖', atk: 1.1, def: 1.15, agi: 1.1, tac: 1.15, desc: '孔明所創，變化無窮（全面提升）', lvl: 12 },
  };

  // 道具與裝備
  D.ITEMS = {
    salve: { name: '傷藥', price: 20, use: 'heal', val: 220, desc: '恢復一隊兵力 220' },
    salve2: { name: '金創藥', price: 70, use: 'heal', val: 700, desc: '恢復一隊兵力 700' },
    ration: { name: '軍糧', price: 140, use: 'healall', val: 360, desc: '恢復全軍兵力 360' },
    incense: { name: '還魂香', price: 220, use: 'revive', val: .35, desc: '讓潰散的武將重整（兵力 35%）' },
    book: { name: '兵書殘卷', price: 90, use: 'tp', val: 12, desc: '恢復策略點 12' },
    // 武器 atk、防具 def
    w_spear: { name: '鐵槍', price: 90, slot: 'wpn', atk: 6, desc: '武力 +6' },
    w_blade: { name: '鋼刀', price: 200, slot: 'wpn', atk: 11, desc: '武力 +11' },
    w_halberd: { name: '精鋼戟', price: 420, slot: 'wpn', atk: 17, desc: '武力 +17' },
    w_fan: { name: '白鶴扇', price: 260, slot: 'wpn', atk: 2, int: 8, desc: '智力 +8（軍師用）' },
    a_leather: { name: '皮甲', price: 70, slot: 'arm', def: 5, desc: '統率 +5' },
    a_iron: { name: '鐵甲', price: 210, slot: 'arm', def: 10, desc: '統率 +10' },
    a_scale: { name: '魚鱗甲', price: 450, slot: 'arm', def: 16, desc: '統率 +16' },
    w_lie: { name: '烈魂槍', price: 0, slot: 'wpn', atk: 15, desc: '武力 +15。沈烈的舊鐵槍，槍桿刻著一個「烈」字（劇情取得）' },
    a_robe: { name: '八卦道袍', price: 0, slot: 'arm', def: 8, int: 6, desc: '統率 +8、智力 +6（只能從寶箱取得）' },
  };
  D.SHOPS = {
    xinye_arms: ['w_spear', 'w_blade', 'w_fan', 'a_leather', 'a_iron'],
    xinye_items: ['salve', 'salve2', 'ration', 'incense', 'book'],
    jiangxia: ['w_halberd', 'a_scale', 'salve2', 'ration', 'incense', 'book'],
  };

  // 敵軍單位
  D.ENEMIES = {
    bandit: { name: '山賊', look: LOOK.bandit, str: 52, int: 20, lead: 34, agi: 48, troops: 150, exp: 10, gold: 12 },
    banditboss: { name: '山賊頭目', look: LOOK.banditboss, str: 70, int: 28, lead: 52, agi: 50, troops: 360, exp: 40, gold: 60 },
    yellow: { name: '黃巾殘黨', look: LOOK.yellow, str: 48, int: 46, lead: 36, agi: 46, troops: 180, exp: 13, gold: 15, tac: ['e_fire'], tacP: .25 },
    scout: { name: '曹軍斥候', look: LOOK.cao_s, str: 58, int: 40, lead: 46, agi: 66, troops: 220, exp: 16, gold: 18 },
    archer: { name: '曹軍弓兵', look: LOOK.cao_a, str: 56, int: 50, lead: 44, agi: 54, troops: 260, exp: 20, gold: 22, tac: ['e_arrow'], tacP: .35 },
    captain: { name: '曹軍校尉', look: LOOK.cao_c, str: 70, int: 52, lead: 60, agi: 58, troops: 420, exp: 30, gold: 34 },
    tiger: { name: '虎豹騎', look: LOOK.caochun, str: 82, int: 40, lead: 70, agi: 84, troops: 520, exp: 46, gold: 40 },
    yiyong: { name: '新野義勇', look: LOOK.yiyong, str: 50, int: 30, lead: 40, agi: 56, troops: 180, exp: 12, gold: 0 },
    shenlie_e: { name: '沈烈', look: LOOK.shenlie, str: 80, int: 40, lead: 58, agi: 78, troops: 520, exp: 60, gold: 0, boss: 1 },
    yanchong: { name: '閻崇', look: LOOK.yanchong, str: 86, int: 52, lead: 78, agi: 82, troops: 1700, exp: 300, gold: 260, boss: 1, tac: ['e_arrow', 'e_rally'], tacP: .25 },
    // 名將
    yujin: { name: '于禁', look: LOOK.yujin, str: 78, int: 62, lead: 84, agi: 62, troops: 900, exp: 120, gold: 120, boss: 1, tac: ['e_rally'], tacP: .2 },
    lidian: { name: '李典', look: LOOK.lidian, str: 70, int: 78, lead: 76, agi: 60, troops: 760, exp: 110, gold: 110, boss: 1, tac: ['e_fire', 'e_heal'], tacP: .4 },
    xiahoudun: { name: '夏侯惇', look: LOOK.xiahoudun, str: 90, int: 58, lead: 86, agi: 72, troops: 1500, exp: 260, gold: 260, boss: 1, tac: ['e_rally'], tacP: .15 },
    caoren: { name: '曹仁', look: LOOK.caoren, str: 86, int: 64, lead: 92, agi: 64, troops: 1800, exp: 320, gold: 300, boss: 1, tac: ['e_rally'], tacP: .15 },
    caohong: { name: '曹洪', look: LOOK.caohong, str: 84, int: 42, lead: 74, agi: 68, troops: 1400, exp: 260, gold: 240, boss: 1 },
    zhanghe: { name: '張郃', look: LOOK.zhanghe, str: 88, int: 70, lead: 86, agi: 80, troops: 1600, exp: 300, gold: 280, boss: 1 },
    xuchu: { name: '許褚', look: LOOK.xuchu, str: 96, int: 30, lead: 80, agi: 66, troops: 2000, exp: 360, gold: 300, boss: 1 },
    caochun: { name: '曹純', look: LOOK.caochun, str: 84, int: 60, lead: 88, agi: 86, troops: 2200, exp: 420, gold: 360, boss: 1, tac: ['e_arrow', 'e_rally'], tacP: .3 },
    wenpin: { name: '文聘', look: LOOK.wenpin, str: 82, int: 66, lead: 84, agi: 70, troops: 1800, exp: 340, gold: 300, boss: 1 },
  };

  // 遭遇表：區域 → 隨機敵軍組合
  D.ENCOUNTERS = {
    longzhong: [['bandit'], ['bandit', 'bandit'], ['bandit', 'yellow']],
    north: [['bandit', 'bandit'], ['yellow', 'yellow'], ['scout'], ['bandit', 'yellow', 'bandit']],
    bowang: [['scout', 'scout'], ['scout', 'archer'], ['captain'], ['scout', 'archer', 'scout']],
    south: [['scout', 'captain'], ['archer', 'archer', 'scout'], ['captain', 'archer'], ['tiger']],
    changban: [['captain', 'archer'], ['tiger', 'scout'], ['tiger', 'archer', 'captain'], ['captain', 'captain']],
  };

  D.expNeed = lv => Math.round(24 * lv * lv + 16 * lv);
})();
