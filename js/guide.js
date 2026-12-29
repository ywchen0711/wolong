// 劇情提示、小地圖、大地圖
//   左上：「目標」—— 依劇情旗標說明下一步該做什麼、往哪裡走（另有支線提示）
//   右上：小地圖 —— 玩家周圍的地形、房屋、人物、出口，目標用星號標出；目標在框外時，邊上有箭頭指出方向
//   M 或 Tab：大地圖 —— 整張目前的地圖（在城鎮或野外時，←→ 可切換到荊州全圖），標出城池名稱、目標與目前位置
(function () {
  const WL = window.WL; const G = WL.G, C = WL.core, U = WL.ui;
  const Q = WL.guide = {};
  const f = k => !!G.flags[k];

  // 世界地圖上各地的位置（城池、村落的格子）
  const WPOS = { longzhong: [10, 8, '隆中'], xinye: [24, 6, '新野'], bowang: [36, 4, '博望坡'], fan: [26, 14, '樊城'], xiang: [22, 20, '襄陽'], changban: [18, 28, '長坂'], jiangxia: [44, 32, '江夏'] };

  // 目前的目標：{ t: 說明, map, x, y }；side：支線
  Q.goal = function () {
    if (!f('lz_done')) return { t: '劉備第三次來到隆中。到草廬前的田邊迎接客人。', map: 'longzhong', x: 12, y: 17 };
    if (!f('xy_meet')) return { t: '出山了。往東北走，到新野城的太守府與眾將會合。', map: 'xinye', x: 16, y: 6 };
    if (!f('bowang_done')) {
      if (G.map === 'bowang') return f('bw_trap') ? { t: '曹軍已追進谷中。往東深入山谷，發動火計！', map: 'bowang', x: 27, y: 11 } : { t: '依計誘敵：往東走進山谷，邊戰邊退。', map: 'bowang', x: 13, y: 11 };
      return { t: '夏侯惇率軍南下。往東北的博望坡設伏，用火計迎敵。', map: 'bowang', x: 13, y: 11 };
    }
    if (!f('xy_fire')) return { t: '博望坡大捷！曹仁又率大軍來攻，回新野城佈置計策。', map: 'xinye', x: 17, y: 22 };
    if (!f('cb_done')) {
      if (G.map !== 'changban' || !f('cb_solo')) return { t: f('xiang_seen') ? '劉備攜民南逃，曹軍追來。往西南的長坂前進。' : '新野已焚，劉備攜民南逃。往南經過襄陽，再往西南到長坂。', map: f('xiang_seen') ? 'changban' : 'xiang', x: 22, y: 20 };
      if (!f('cb_gan')) return { t: '操控趙雲，在亂軍中尋找甘夫人（往西南）。', map: 'changban', x: 6, y: 18 };
      if (!f('cb_found')) return { t: '甘夫人說糜夫人抱著阿斗，在南邊的枯井旁。', map: 'changban', x: 10, y: 22 };
      if (f('sl_rear') && !f('sl_dead')) return { t: '抱著阿斗往東突圍。沈烈還在後面斷後……', map: 'changban', x: 22, y: 12 };
      return { t: '抱著阿斗往東，衝到長坂橋，張飛在橋頭等著。', map: 'changban', x: 35, y: 12 };
    }
    if (!f('jx_end')) return { t: '脫出長坂！過東南的橋，到江夏與劉琦會合。', map: 'jiangxia', x: 44, y: 32 };
    // ───── 第二章　赤壁
    if (!f('c2_start')) return { t: '第二章：回到江夏城，好像有江東的使者來了。', map: 'jiangxia', x: 44, y: 32 };
    if (!f('c2_hall')) return { t: '隨魯肅到柴桑（東南方），進吳侯府。', map: 'chaisang', x: 17, y: 5 };
    if (!f('c2_zhouyu')) return { t: '進吳侯府，見孫權。', map: 'chaisang', x: 17, y: 5 };
    if (!f('c2_jianggan')) return { t: '往西到三江口水寨，進中軍帳見周瑜。', map: 'sanjiang', x: 17, y: 14 };
    if (!f('c2_arrows')) return { t: '三天造十萬枝箭……第三天夜裡，到江邊的碼頭去。', map: 'sanjiang', x: 18, y: 6 };
    if (!f('c2_kurou')) return { t: '草船借箭成功！回中軍帳見周瑜。', map: 'sanjiang', x: 17, y: 14 };
    if (!f('c2_lianhuan')) return { t: '營東的草廬裡來了一位客人，去看看。', map: 'sanjiang', x: 31, y: 21 };
    if (!f('c2_ill')) return { t: '回中軍帳見周瑜。', map: 'sanjiang', x: 17, y: 14 };
    if (!f('c2_wind')) return { t: '萬事俱備，只欠東風。到南屏山（三江口西南）山頂的七星壇作法。', map: 'nanping', x: 14, y: 8 };
    if (!f('c2_escape')) return { t: '周瑜派兵來殺孔明！往西邊的江岸走，趙雲的船在那裡。', map: 'nanping', x: 4, y: 24 };
    if (!f('c2_wulin')) {
      if (G.map === 'jiangdong' && G.y >= 19) return { t: '赤壁火起！從夏口的渡口乘船過江，到北岸的烏林截擊曹操。', map: 'jiangdong', x: 8, y: 19 };
      return { t: '到烏林（北岸）截擊曹操，曹操往西逃。', map: 'wulin', x: 6, y: 10 };
    }
    if (!f('c2_huarong')) return { t: '操控關羽，在華容道上往東走。', map: 'huarong', x: 22, y: 7 };
    if (!f('c2_end')) return { t: '回到夏口。', map: 'xiakou', x: 6, y: 24 };
    // ───── 第三章　荊南
    if (!f('c3_start')) return { t: '第三章：回夏口，選「前往油江口（荊南）」。', map: 'xiakou', x: 6, y: 24 };
    if (!f('c3_maliang')) return { t: '到油江口的中軍帳與主公議事。', map: 'youjiang', x: 15, y: 10 };
    if (!f('c3_lingling')) return { t: '取零陵：往荊南西南方的零陵城。', map: 'lingling', x: 14, y: 30 };
    if (!f('c3_guiyang')) return { t: '取桂陽：湘江東南的桂陽城（武陵在西邊，也要拿下）。', map: 'guiyang', x: 40, y: 30 };
    if (!f('c3_wuling')) return { t: '取武陵：荊南西邊、山裡的武陵城。', map: 'wuling', x: 6, y: 15 };
    if (!f('c3_changsha')) return { t: '取長沙：過湘江的橋，往東北的長沙城。', map: 'changsha', x: 40, y: 12 };
    if (!f('c3_end')) return { t: '荊南四郡已平！回油江口的中軍帳。', map: 'youjiang', x: 15, y: 10 };
    // ───── 第四章　甘露寺
    if (!f('c4_start')) return { t: '第四章：回油江口的中軍帳，東吳派使者來了。', map: 'youjiang', x: 15, y: 10 };
    if (!f('c4_qiao')) return { t: '錦囊一：拜訪城東的喬國老。', map: 'nanxu', x: 28, y: 11 };
    if (!f('c4_guotai')) return { t: '進吳侯府（城北）。', map: 'nanxu', x: 17, y: 5 };
    if (!f('c4_ganlu')) return { t: '出東門，到北固山上的甘露寺相親（可先回館驛找趙雲同行）。', map: 'ganlu', x: 25, y: 6 };
    if (!f('c4_wed')) return { t: f('c4_stone') ? '回南徐的吳侯府。' : '寺前庭院有一塊大石頭；之後回南徐的吳侯府。', map: f('c4_stone') ? 'nanxu' : 'ganlu', x: f('c4_stone') ? 17 : 16, y: f('c4_stone') ? 5 : 11 };
    if (!f('c4_bag2')) return { t: '已到年終……回館驛找趙雲。', map: 'nanxu', x: 6, y: 12 };
    if (!f('c4_flee')) return { t: '從東門出城，逃往江邊！', map: 'nanxu', x: 33, y: 12 };
    if (!f('c4_bag3')) return { t: '往西逃，追兵在後！', map: 'liulang', x: 24, y: 7 };
    if (!f('c4_zhouyu')) return { t: '到劉郎浦的江邊。', map: 'liulang', x: 3, y: 7 };
    if (!f('c4_end')) return { t: '回油江口。', map: 'youjiang', x: 15, y: 10 };
    return { t: '第四章完。孫尚香加入了隊伍；可以在各地練功、補給。', map: null };
  };
  Q.side = function () {
    if (G.map === 'xinye' && !f('sl_join') && !f('xy_fire')) return { t: '支線：客棧旁有個帶著妹妹的青年，好像有話想說。', map: 'xinye', x: 6, y: 20 };
    if (G.map === 'jingnan' && f('c3_lingling') && !f('c3_miasma')) return { t: '支線：荊南中部的山腳下，有個被霧氣籠罩的村子。', map: 'jingnan', x: 24, y: 23 };
    if (G.map === 'sanjiang' && !f('c2_spar') && f('c2_jianggan') && !f('c2_escape')) return { t: '支線：營中那個身上掛鈴鐺的將領，好像看孔明不順眼。', map: 'sanjiang', x: 25, y: 11 };
    return null;
  };
  // 把目標換成「在目前這張地圖上要往哪走」：同一張圖就是目標本身；在世界地圖上是那座城；在別的地方是出口
  const CH2 = ['jiangdong', 'chaisang', 'sanjiang', 'nanping', 'wulin', 'huarong', 'xiakou'];
  const W2 = () => (WL.ch2 && WL.ch2.WPOS2) || {};
  const CH3 = ['jingnan', 'youjiang', 'lingling', 'guiyang', 'wuling', 'changsha'];
  const W3 = () => (WL.ch3 && WL.ch3.WPOS3) || {};
  function where(goal, mapId, map) {
    if (!goal || !goal.map || !map) return null;
    if (goal.map === mapId) return { x: goal.x, y: goal.y };
    if (mapId === 'world') { if (CH2.includes(goal.map) || CH3.includes(goal.map)) return { x: 44, y: 32 }; const p = WPOS[goal.map]; return p ? { x: p[0], y: p[1] } : null; }
    if (mapId === 'jingnan') { if (!CH3.includes(goal.map)) return { x: 14, y: 3 }; const p = W3()[goal.map]; return p ? { x: p[0], y: p[1] } : null; }
    if (mapId === 'jiangdong' && CH3.includes(goal.map)) return { x: 6, y: 24 };
    if (mapId === 'jiangdong') { if (!CH2.includes(goal.map)) return { x: 6, y: 24 }; const p = W2()[goal.map]; return p ? { x: p[0], y: p[1] } : null; }
    const ex = (map.exits || [])[0]; if (!ex) return null;
    return { x: ex.x + Math.floor((ex.w || 1) / 2), y: ex.y + Math.floor((ex.h || 1) / 2), exit: 1 };
  }

  // ───── 地形的顏色（壓暗、不刺眼）
  const GC = { grass: '#5c7642', grass2: '#536c3c', road: '#9a8660', stone: '#857f72', sand: '#b0a074', farm: '#788644', wood: '#76583a', floor: '#86704f', dirt: '#86704e', marsh: '#566848', mud: '#665840', snow: '#b4b8b2', cliff: '#4e463e', cliffg: '#625a4a' };
  const PC = { pine: '#33502c', tree: '#3c5830', peach: '#7a5a5a', maple: '#7a4a30', bamboo: '#48683a', willow: '#4a663a', bush: '#44603a', rock: '#6a665e', fence: '#6a5238', lantern: '#8a6a3a', sign: '#6a5238', reed: '#6a7448', barrel: '#6a5034', crate: '#7a6040', well: '#5a5a58', firepit: '#8a4a2a', tent: '#9a8a68', banner: '#8a3a2a', grass: null, flower: null };
  const ROOF = { blue: '#4a5a6c', red: '#84463a', tile: '#55534f', thatch: '#86784a' };
  function cellColour(ch) {
    const L = WL.world.LEGEND[ch] || {};
    if (L.water) return '#3a586a';
    if (L.bridge) return '#7a5a3a';
    if (L.wall) return '#646052';
    if (L.mount) return '#625a4a';
    if (L.prop && PC[L.prop]) return PC[L.prop];
    return GC[L.g] || '#5c7642';
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
  // 整張地圖畫成底圖（每格 s 像素），換地圖時才重畫
  const baseCache = {};
  function base(map, s) {
    const key = map.id + ':' + s; if (baseCache[key]) return baseCache[key];
    const cv = document.createElement('canvas'); cv.width = map.w * s; cv.height = map.h * s; const g = cv.getContext('2d');
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      const ch = map.rows[y][x], hh = +(map.hrows && map.hrows[y] ? map.hrows[y][x] : 0) || 0;
      g.fillStyle = shade(cellColour(ch), 1 + Math.min(4, hh) * 0.07); g.fillRect(x * s, y * s, s, s);
    }
    for (const p of map.props || []) {
      if (p.t === 'house') { g.fillStyle = ROOF[p.roof] || ROOF.tile; g.fillRect(p.x * s, p.y * s, (p.w || 3) * s, (p.d || 3) * s); g.strokeStyle = 'rgba(20,16,12,.6)'; g.lineWidth = 1; g.strokeRect(p.x * s + .5, p.y * s + .5, (p.w || 3) * s - 1, (p.d || 3) * s - 1); }
      else if (p.t === 'gate') { g.fillStyle = '#5a4a38'; g.fillRect(p.x * s, p.y * s, (p.w || 3) * s, s); }
      else if (['castle', 'fort', 'hut', 'village'].includes(p.t)) {
        const r = p.t === 'castle' ? 1.6 : 1.2; g.fillStyle = p.t === 'castle' ? (ROOF[p.roof] || '#6a5a48') : '#7a6648'; g.fillRect((p.x + .5 - r) * s, (p.y + .5 - r) * s, r * 2 * s, r * 2 * s);
        g.strokeStyle = '#1c1812'; g.lineWidth = Math.max(1, s / 4); g.strokeRect((p.x + .5 - r) * s, (p.y + .5 - r) * s, r * 2 * s, r * 2 * s);
      }
    }
    return (baseCache[key] = cv);
  }
  // 星號、箭頭
  function star(g, x, y, r, col) {
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = '#1c1410'; g.lineWidth = Math.max(1, r / 5); g.stroke();
  }
  function arrow(g, x, y, ang, r, col) {
    g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * 0.7, -r * 0.7); g.lineTo(-r * 0.3, 0); g.lineTo(-r * 0.7, r * 0.7); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = '#1c1410'; g.lineWidth = 1.5; g.stroke(); g.restore();
  }
  const GOAL = '#d4a040', SIDE = '#7a9ab8', ME = '#e0c070';
  // 地圖上的動態標記：出口、人物、自己、目標
  function marks(g, map, s, ox, oy, t, opt = {}) {
    const F = WL.field, here = map === F.map;
    for (const ex of map.exits || []) { g.fillStyle = 'rgba(200,170,110,.55)'; g.fillRect((ex.x - ox) * s, (ex.y - oy) * s, (ex.w || 1) * s, (ex.h || 1) * s); }
    if (here) {
      for (const n of F.npcs || []) { if (!n.a || !n.a.group.visible) continue; g.fillStyle = n.def.ghost ? 'rgba(170,150,120,.6)' : '#b8a888'; g.beginPath(); g.arc((n.x + .5 - ox) * s, (n.y + .5 - oy) * s, Math.max(1.5, s * 0.32), 0, 7); g.fill(); }
    }
    const LBL = map.id === 'world' ? WPOS : map.id === 'jingnan' ? { youjiang: [14, 5, '油江口'], wuling: [6, 15, '武陵'], changsha: [40, 12, '長沙'], lingling: [14, 30, '零陵'], guiyang: [40, 30, '桂陽'], zq: [24, 23, '瘴氣村'], dt: [24, 9, '洞庭湖'] } : map.id === 'jiangdong' ? { xiakou: [6, 24, '夏口'], chaisang: [48, 26, '柴桑'], sanjiang: [30, 21, '三江口'], nanping: [22, 27, '南屏山'], wulin: [26, 9, '烏林'], huarong: [8, 5, '華容道'], chibi: [36, 11, '赤壁'] } : null;
    if (opt.labels && LBL) {
      g.font = `bold ${Math.max(11, s * 1.25)}px "Noto Serif TC", serif`; g.textAlign = 'center'; g.textBaseline = 'bottom';
      for (const [, [x, y, name]] of Object.entries(LBL)) { const px = (x + .5 - ox) * s, py = (y - 1 - oy) * s; g.lineWidth = 3; g.strokeStyle = 'rgba(16,12,8,.85)'; g.strokeText(name, px, py); g.fillStyle = '#e0d0a8'; g.fillText(name, px, py); }
    }
    const pulse = 0.75 + Math.sin(t * 5) * 0.25;
    const side = Q.side(), sw = side && where(side, map.id, map);
    if (sw && side.map === map.id) star(g, (sw.x + .5 - ox) * s, (sw.y + .5 - oy) * s, Math.max(5.5, s * 0.85) * pulse, SIDE);
    const gw = where(Q.goal(), map.id, map);
    if (gw) star(g, (gw.x + .5 - ox) * s, (gw.y + .5 - oy) * s, Math.max(7, s * 1.15) * pulse, GOAL);
    // 自己（在別的地圖上看荊州全圖時，標出所在的城）
    let me = null;
    if (here) me = { x: F.pos.fx, y: F.pos.fy, dir: G.dir };
    else if (map.id === 'world') { const p = WPOS[WL.G.map === 'xinye_night' ? 'xinye' : WL.G.map]; if (p) me = { x: p[0], y: p[1], dir: 0 }; }
    else if (map.id === 'jiangdong') { const p = W2()[WL.G.map]; if (p) me = { x: p[0], y: p[1], dir: 0 }; }
    else if (map.id === 'jingnan') { const p = W3()[WL.G.map]; if (p) me = { x: p[0], y: p[1], dir: 0 }; }
    if (me) { const px = (me.x + .5 - ox) * s, py = (me.y + .5 - oy) * s, r = Math.max(3.5, s * 0.6); g.fillStyle = ME; g.strokeStyle = '#1c1410'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
      const a = [Math.PI / 2, Math.PI, 0, -Math.PI / 2][me.dir || 0]; g.beginPath(); g.moveTo(px + Math.cos(a) * r * 1.9, py + Math.sin(a) * r * 1.9); g.lineTo(px + Math.cos(a + 2.4) * r, py + Math.sin(a + 2.4) * r); g.lineTo(px + Math.cos(a - 2.4) * r, py + Math.sin(a - 2.4) * r); g.closePath(); g.fill(); g.stroke(); }
    return gw;
  }

  // ───── HUD：目標 + 小地圖
  let hud = null, goalEl, sideEl, mini, mg, lastKey = '', acc = 0;
  const MS = 168;   // 小地圖邊長（css px）
  function build() {
    hud = document.createElement('div'); hud.id = 'guidehud';
    hud.innerHTML = '<div class="goal"><b>◆ 目標</b><span class="gt"></span><span class="st"></span></div><div class="mini"><canvas></canvas><div class="mname"></div><div class="mkey">M 大地圖</div></div>';
    document.body.appendChild(hud);
    goalEl = hud.querySelector('.gt'); sideEl = hud.querySelector('.st');
    mini = hud.querySelector('canvas'); const dpr = Math.min(2, window.devicePixelRatio || 1); mini.width = MS * dpr; mini.height = MS * dpr; mini.style.width = mini.style.height = MS + 'px'; mg = mini.getContext('2d'); mg.setTransform(dpr, 0, 0, dpr, 0, 0);
    hud.querySelector('.mini').addEventListener('click', () => { if (canOpen()) Q.open(); });
  }
  const fieldOn = () => WL.mode === WL.field && WL.field.map && !WL.field.grinding;
  const canOpen = () => fieldOn() && !U.busy() && !(WL.field.lock > 0) && !WL.field.scripted;
  Q.tick = function (dt) {
    if (!hud) build();
    const F = WL.field, show = fieldOn() && !U.busy() && !(F.lock > 0) && !F.scripted && !G.flags.noGuide;
    hud.style.display = show ? '' : 'none';
    if (!show) return;
    const goal = Q.goal(), side = Q.side(), key = goal.t + '|' + (side ? side.t : '');
    if (key !== lastKey) { lastKey = key; goalEl.textContent = goal.t; sideEl.textContent = side ? side.t : ''; sideEl.style.display = side ? '' : 'none'; }
    acc += dt; if (acc < 0.08) return; acc = 0;
    drawMini(performance.now() / 1000);
  };
  function drawMini(t) {
    const F = WL.field, map = F.map, g = mg;
    const s = map.id === 'world' ? 5 : 6, view = MS / s, b = base(map, s);
    // 視窗跟著玩家，但不超出地圖
    let ox = F.pos.fx + .5 - view / 2, oy = F.pos.fy + .5 - view / 2;
    ox = map.w <= view ? (map.w - view) / 2 : Math.max(0, Math.min(map.w - view, ox)); oy = map.h <= view ? (map.h - view) / 2 : Math.max(0, Math.min(map.h - view, oy));
    g.fillStyle = '#16130f'; g.fillRect(0, 0, MS, MS);
    g.drawImage(b, -ox * s, -oy * s);
    const gw = marks(g, map, s, ox, oy, t);
    // 目標在框外：邊上畫箭頭
    if (gw) { const px = (gw.x + .5 - ox) * s, py = (gw.y + .5 - oy) * s;
      if (px < 6 || py < 6 || px > MS - 6 || py > MS - 6) { const cx = MS / 2, cy = MS / 2, a = Math.atan2(py - cy, px - cx), k = Math.min((MS / 2 - 11) / Math.abs(Math.cos(a) || 1e-6), (MS / 2 - 11) / Math.abs(Math.sin(a) || 1e-6)); arrow(g, cx + Math.cos(a) * k, cy + Math.sin(a) * k, a, 8, GOAL); } }
    hud.querySelector('.mname').textContent = map.name || '';
  }

  // ───── 大地圖
  Q.open = function () {
    const F = WL.field; if (!F.map) return;
    const views = [F.map], big = CH3.includes(F.map.id) ? WL.maps.jingnan : CH2.includes(F.map.id) || F.map.id === 'jiangdong' ? WL.maps.jiangdong : WL.maps.world; if (F.map.id !== big.id && big) views.push(big); if (F.map.id === 'jiangdong') { views.push(WL.maps.world); if (G.flags.c3_start) views.push(WL.maps.jingnan); } if (F.map.id === 'world' && G.flags.c2_start) views.push(WL.maps.jiangdong);
    let vi = 0;
    return new Promise(res => {
      const box = U.el('div', 'panel bigmap');
      box.innerHTML = '<div class="bmtop"><span class="bmname"></span><span class="bmtabs"></span></div><canvas></canvas><div class="bmgoal"></div><div class="bmkey">★ 目標　● 我軍　· 人物　▢ 出口　｜　←→ 切換　M／X 關閉</div>';
      document.getElementById('ui').appendChild(box);
      const cv = box.querySelector('canvas'), g = cv.getContext('2d');
      const draw = () => {
        const map = views[vi], maxW = Math.min(window.innerWidth * 0.86, 1100), maxH = window.innerHeight * 0.66;
        const s = Math.max(4, Math.floor(Math.min(maxW / map.w, maxH / map.h))), dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = map.w * s * dpr; cv.height = map.h * s * dpr; cv.style.width = map.w * s + 'px'; cv.style.height = map.h * s + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.imageSmoothingEnabled = false; g.drawImage(base(map, s), 0, 0); marks(g, map, s, 0, 0, performance.now() / 1000, { labels: true });
        const nm = m => m.id === 'world' ? '荊州全圖' : m.id === 'jiangdong' ? '長江全圖' : m.id === 'jingnan' ? '荊南全圖' : m.name;
        box.querySelector('.bmname').textContent = nm(map);
        box.querySelector('.bmtabs').innerHTML = views.length > 1 ? views.map((m, i) => `<i class="${i === vi ? 'on' : ''}">${nm(m)}</i>`).join('') : '';
        const goal = Q.goal(), side = Q.side();
        box.querySelector('.bmgoal').innerHTML = `<b>◆ 目標</b>　${goal.t}` + (side ? `<br><small>${side.t}</small>` : '');
      };
      draw();
      box.addEventListener('click', e => { if (e.target.tagName === 'I') { vi = [...box.querySelectorAll('.bmtabs i')].indexOf(e.target); draw(); } else close(); });
      let t = 0;
      const close = () => { U.pop(o); res(); };
      const o = U.push({ node: box, tick(dt) {
        t += dt; if (t > 0.1) { t = 0; draw(); }
        if (C.hit('left') || C.hit('right')) { C.eat('left'); C.eat('right'); if (views.length > 1) { vi = (vi + 1) % views.length; draw(); } }
        if (C.hit('map') || C.hit('cancel') || C.hit('ok')) { C.eat(); close(); }
      } });
    });
  };
  // 自己跑一個迴圈：戰鬥、標題畫面時也要能把 HUD 藏起來
  let lastT = performance.now();
  const loop = (now) => { const dt = Math.min(.1, (now - lastT) / 1000); lastT = now; try { if (WL.field) Q.tick(dt); } catch (e) { console.error(e); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
