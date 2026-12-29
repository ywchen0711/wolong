// 程式繪製的像素美術：地磚材質、角色四方向走路圖、對話頭像、樹木與小道具
(function () {
  const WL = window.WL; const T = THREE;
  const P = WL.pix = {};

  P.rng = function (seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  P.hash = function (str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  P.canvas = function (w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };
  P.tex = function (c, repeat) {
    const t = new T.CanvasTexture(c);
    t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    return t;
  };
  // 顏色工具
  P.rgb = function (hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  P.hex = function (r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); return '#' + c(r) + c(g) + c(b); };
  P.shade = function (hex, k) { const [r, g, b] = P.rgb(hex); return k >= 0 ? P.hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k) : P.hex(r * (1 + k), g * (1 + k), b * (1 + k)); };
  P.mix = function (a, b, k) { const A = P.rgb(a), B = P.rgb(b); return P.hex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); };

  // 自動描邊 + 左上受光：讓程式畫的像素有手繪感
  P.finish = function (g, w, h, opt) {
    opt = opt || {};
    const im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8ClampedArray(d);
    const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] < 128) {
        let n = -1;
        for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (A(x + dx, y + dy) >= 128) { n = ((y + dy) * w + x + dx) * 4; break; }
        if (n >= 0 && opt.outline !== false) { d[i] = src[n] * .28 + 8; d[i + 1] = src[n + 1] * .26 + 6; d[i + 2] = src[n + 2] * .28 + 8; d[i + 3] = 255; }
        else d[i + 3] = 0;
      } else {
        d[i + 3] = 255;
        if (opt.light === false) continue;
        let k = 1;
        if (A(x, y - 1) < 128 || A(x - 1, y) < 128) k = 1.13;
        else if (A(x + 1, y) < 128 || A(x, y + 1) < 128) k = .84;
        d[i] = Math.min(255, src[i] * k); d[i + 1] = Math.min(255, src[i + 1] * k); d[i + 2] = Math.min(255, src[i + 2] * k);
      }
    }
    g.putImageData(im, 0, 0);
  };

  // ───────── 地磚材質（16×16，平鋪）─────────
  const TILE = {
    grass: { base: '#5d7a3e', v: ['#526d36', '#68864a', '#4b6532', '#71904f'], tuft: '#7c9a55' },
    grass2: { base: '#617b40', v: ['#56703a', '#6c8648', '#526a36', '#5d7a3e'], tuft: '#7c9a55' },
    dirt: { base: '#8a7051', v: ['#7d6548', '#957b5a', '#735c41'], peb: '#a08a6a' },
    road: { base: '#97845f', v: ['#8b7956', '#a38f69', '#7f6e4e'], peb: '#b09c76' },
    stone: { base: '#8c8678', v: ['#7f7a6d', '#989283', '#746f63'], grout: '#5d594f' },
    sand: { base: '#b5a07a', v: ['#aa9570', '#bfaa84', '#a08c68'] },
    farm: { base: '#6e5638', v: ['#634d31', '#795f3f'], row: '#5a8040' },
    wood: { base: '#7a5a3c', v: ['#6e5034', '#856445'], grout: '#4e3825' },
    floor: { base: '#8f7454', v: ['#846b4c', '#9a7e5c'], grout: '#5e4a34' },
    cliff: { base: '#7a7264', v: ['#6c6558', '#868071', '#615a4e'], grout: '#4e483e' },
    cliffg: { base: '#7a7264', v: ['#6c6558', '#868071'], grout: '#4e483e' },
    wall: { base: '#bdb29a', v: ['#b3a890', '#c4b9a1'], grout: '#8c8270' },
    snow: { base: '#c9cdd0', v: ['#bfc3c7', '#d2d5d7'] },
    mud: { base: '#6a5a44', v: ['#5f513d', '#75644c'] },
    marsh: { base: '#4f6a45', v: ['#465e3e', '#58744c'] },
  };
  const texCache = {};
  P.tileCanvas = function (kind, seed) {
    const S = 16, { c, g } = P.canvas(S, S), t = TILE[kind] || TILE.grass, r = P.rng(P.hash(kind) + (seed || 0));
    g.fillStyle = t.base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) { g.fillStyle = t.v[(r() * t.v.length) | 0]; g.fillRect((r() * S) | 0, (r() * S) | 0, 1 + (r() < .3), 1); }
    if (t.tuft) for (let i = 0; i < 5; i++) { const x = (r() * 15) | 0, y = (r() * 14) | 0; g.fillStyle = t.tuft; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y + 1, 1, 1); }
    if (t.peb) for (let i = 0; i < 4; i++) { g.fillStyle = t.peb; g.fillRect((r() * S) | 0, (r() * S) | 0, 1, 1); }
    if (kind === 'stone') {
      g.fillStyle = t.grout;
      g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(5, 0, 1, 7); g.fillRect(12, 8, 1, 7);
    }
    if (kind === 'wood' || kind === 'floor') { g.fillStyle = t.grout; g.fillRect(0, 3, 16, 1); g.fillRect(0, 7, 16, 1); g.fillRect(0, 11, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect((r() * 16) | 0, 0, 1, 3); g.fillRect((r() * 16) | 0, 8, 1, 3); }
    if (kind === 'farm') { g.fillStyle = '#5b4630'; g.fillRect(0, 3, 16, 2); g.fillRect(0, 11, 16, 2); g.fillStyle = t.row; for (let x = 1; x < 16; x += 3) { g.fillRect(x, 6, 1, 3); g.fillRect(x + 1, 7, 1, 1); g.fillRect(x, 14, 1, 2); } }
    if (kind === 'cliff' || kind === 'cliffg') {
      // 不規則岩塊：每塊上緣亮、下緣暗
      let y = 0;
      while (y < 16) {
        const hh = 3 + ((r() * 3) | 0); let x = -((r() * 4) | 0);
        while (x < 16) {
          const ww = 4 + ((r() * 5) | 0);
          g.fillStyle = t.v[(r() * t.v.length) | 0]; g.fillRect(x + 1, y + 1, ww - 1, hh - 1);
          g.fillStyle = P.shade(t.base, .12); g.fillRect(x + 1, y + 1, ww - 2, 1);
          g.fillStyle = t.grout; g.fillRect(x, y + hh - 1, ww, 1); g.fillRect(x, y, 1, hh);
          x += ww;
        }
        y += hh;
      }
      if (kind === 'cliffg') { g.fillStyle = '#5d7a3e'; g.fillRect(0, 0, 16, 2); for (let x = 0; x < 16; x++) if (r() < .5) g.fillRect(x, 2, 1, 1 + (r() < .3)); }
    }
    if (kind === 'wall') { g.fillStyle = t.grout; g.fillRect(0, 15, 16, 1); g.fillStyle = '#6a5038'; g.fillRect(0, 0, 16, 2); }
    return c;
  };
  P.tileTex = function (kind, variant) {
    const k = kind + ':' + (variant || 0);
    if (!texCache[k]) texCache[k] = P.tex(P.tileCanvas(kind, variant), true);
    return texCache[k];
  };
  // 水面：多格動畫，用 offset 捲動
  P.waterTex = function (deep) {
    const S = 32, { c, g } = P.canvas(S, S), r = P.rng(deep ? 77 : 55);
    g.fillStyle = deep ? '#2f5260' : '#3e6670'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < .5 ? (deep ? '#29495a' : '#365c66') : (deep ? '#3a6170' : '#4a7480'); g.fillRect((r() * S) | 0, (r() * S) | 0, 2 + ((r() * 3) | 0), 1); }
    for (let i = 0; i < 7; i++) { g.fillStyle = '#7fa0a2'; g.fillRect((r() * S) | 0, (r() * S) | 0, 2 + ((r() * 2) | 0), 1); }
    return P.tex(c, true);
  };
  P.roofTex = function (kind) {
    const k = 'roof:' + kind; if (texCache[k]) return texCache[k];
    const { c, g } = P.canvas(16, 16), r = P.rng(P.hash(k));
    if (kind === 'thatch') {
      g.fillStyle = '#8f7a4c'; g.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 60; i++) { g.fillStyle = ['#7e6a40', '#a08957', '#6f5d38'][(r() * 3) | 0]; g.fillRect((r() * 16) | 0, (r() * 16) | 0, 1, 2 + ((r() * 3) | 0)); }
      g.fillStyle = '#5f4f30'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1);
    } else {
      const base = kind === 'blue' ? '#4c5a66' : kind === 'red' ? '#7a4a3c' : '#5a5a58';
      g.fillStyle = base; g.fillRect(0, 0, 16, 16);
      for (let x = 0; x < 16; x += 4) { g.fillStyle = P.shade(base, .14); g.fillRect(x, 0, 2, 16); g.fillStyle = P.shade(base, -.3); g.fillRect(x + 3, 0, 1, 16); }
      g.fillStyle = P.shade(base, -.4); g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1);
    }
    return (texCache[k] = P.tex(c, true));
  };
  P.wallTex = function (kind) {
    const k = 'wallx:' + kind; if (texCache[k]) return texCache[k];
    const { c, g } = P.canvas(16, 16), r = P.rng(P.hash(k));
    if (kind === 'plaster') {
      g.fillStyle = '#b8ac92'; g.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 30; i++) { g.fillStyle = r() < .5 ? '#aea288' : '#c0b49a'; g.fillRect((r() * 16) | 0, (r() * 16) | 0, 1, 1); }
      g.fillStyle = '#5e4430'; g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); g.fillRect(0, 14, 16, 2);
    } else if (kind === 'brick') {
      g.fillStyle = '#7f7768'; g.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) for (let x = ((y / 4) % 2) * 4; x < 16; x += 8) { g.fillStyle = ['#8a8272', '#777061', '#938a79'][(r() * 3) | 0]; g.fillRect(x, y, 7, 3); }
    } else if (kind === 'log') {
      g.fillStyle = '#6b4f35'; g.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) { g.fillStyle = '#7d5e40'; g.fillRect(0, y, 16, 3); g.fillStyle = '#4e3826'; g.fillRect(0, y + 3, 16, 1); }
    } else if (kind === 'citywall') {
      g.fillStyle = '#857c6a'; g.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) for (let x = ((y / 4) % 2) * 5; x < 16; x += 10) { g.fillStyle = ['#8f8674', '#7b7362', '#958b78'][(r() * 3) | 0]; g.fillRect(x, y, 9, 3); }
    }
    return (texCache[k] = P.tex(c, true));
  };

  // ───────── 角色：24×32，四方向 × 三格（站、左步、右步）─────────
  P.FW = 24; P.FH = 32;
  function px(g, x, y, w, h, col) { if (!col) return; g.fillStyle = col; g.fillRect(x, y, w, h); }

  function drawChar(g, L, dir, fr, ox, oy, atk) {
    const R = (x, y, w, h, c) => px(g, ox + x, oy + y, w, h, c);
    const skin = L.skin || '#e0b994', hair = L.hair || '#2b2420', robe = L.robe || '#6d6a5c', robeD = P.shade(robe, -.22);
    const trim = L.trim || P.shade(robe, -.35), belt = L.belt || '#4a3a2a', boot = L.boot || '#2e2620', hatC = L.hatC || '#3c3c40';
    const arm = L.armor;
    const step = fr === 0 ? 0 : (fr === 1 ? 1 : -1), bob = fr === 0 ? 0 : 1;
    const by = -bob; // 走路時身體上抬 1px
    const back = dir === 3, side = dir === 1;
    // 武器（在身後的先畫）
    const wpn = L.weapon;
    const weaponBehind = back || (side && (wpn === 'spear' || wpn === 'glaive' || wpn === 'staff'));
    if (atk != null) drawStrike(R, L, atk, by, true);
    else if (weaponBehind) drawWeapon(R, L, dir, by);
    // 腳
    if (side) {
      R(9 + step, 29, 3, 2 + (step > 0 ? 1 : 0), boot); R(13 - step, 29, 3, 2 + (step < 0 ? 1 : 0), boot);
    } else {
      R(8, 29 + (step > 0 ? -1 : 0), 3, 3, boot); R(13, 29 + (step < 0 ? -1 : 0), 3, 3, boot);
    }
    // 下擺
    if (side) {
      R(8, 22 + by, 9, 4, robe); R(7, 25 + by, 10, 4, robe); R(14, 23 + by, 3, 6, robeD);
    } else {
      R(7, 22 + by, 10, 4, robe); R(6, 25 + by, 12, 4, robe); R(15, 24 + by, 3, 5, robeD);
      if (!back) R(11, 22 + by, 2, 7, trim);
    }
    // 上身
    if (side) {
      R(8, 15 + by, 8, 8, arm || robe); R(14, 15 + by, 2, 8, P.shade(arm || robe, -.2));
    } else {
      R(7, 15 + by, 10, 8, arm || robe); R(15, 15 + by, 2, 8, P.shade(arm || robe, -.2));
      if (!back && !arm) { R(9, 15 + by, 1, 2, trim); R(10, 17 + by, 1, 1, trim); R(14, 15 + by, 1, 2, trim); R(13, 17 + by, 1, 1, trim); R(11, 18 + by, 2, 4, trim); }
      if (arm) { for (let y = 17; y < 23; y += 2) R(7, y + by, 10, 1, P.shade(arm, -.25)); R(11, 15 + by, 2, 8, P.shade(arm, -.12)); }
    }
    R(side ? 8 : 7, 21 + by, side ? 8 : 10, 1, belt);
    if (arm) { if (side) R(10, 14 + by, 5, 3, P.shade(arm, .1)); else { R(5, 14 + by, 4, 3, P.shade(arm, .1)); R(15, 14 + by, 4, 3, P.shade(arm, -.05)); } }
    // 手臂
    if (side && atk != null) { /* 攻擊姿勢的手臂在 drawStrike 裡畫 */ }
    else if (side) {
      const sw = step;
      R(10 - sw, 16 + by, 3, 7, robeD); R(10 - sw, 23 + by, 2, 2, skin);
    } else {
      const sl = L.sleeve ? 1 : 0;
      R(5 - sl, 16 + by, 2 + sl, 8, robe); R(17, 16 + by, 2 + sl, 8, robeD);
      R(5, 24 + by - (step > 0 ? 1 : 0), 2, 2, skin); R(17, 24 + by - (step < 0 ? 1 : 0), 2, 2, skin);
    }
    // 頭
    const hy = by;
    R(10, 14 + hy, 4, 2, P.shade(skin, -.15)); // 脖子
    if (back) {
      R(7, 6 + hy, 10, 9, hair); R(8, 5 + hy, 8, 1, hair);
    } else if (side) {
      R(8, 6 + hy, 8, 9, skin); R(7, 9 + hy, 1, 4, skin);
      R(8, 5 + hy, 8, 3, hair); R(13, 6 + hy, 3, 8, hair); R(12, 8 + hy, 1, 2, hair);
      R(9, 10 + hy, 1, 2, L.eye || '#231c18');
      R(12, 10 + hy, 1, 2, P.shade(skin, -.2)); // 耳
    } else {
      R(8, 6 + hy, 8, 9, skin); R(7, 8 + hy, 1, 5, skin); R(16, 8 + hy, 1, 5, P.shade(skin, -.1));
      R(8, 5 + hy, 8, 3, hair); R(7, 6 + hy, 1, 4, hair); R(16, 6 + hy, 1, 4, hair);
      R(9, 10 + hy, 2, 2, L.eye || '#231c18'); R(13, 10 + hy, 2, 2, L.eye || '#231c18');
      R(9, 9 + hy, 2, 1, P.shade(hair, .1)); R(13, 9 + hy, 2, 1, P.shade(hair, .1));
      R(11, 13 + hy, 2, 1, P.shade(skin, -.22));
      if (L.patch) { R(13, 10 + hy, 2, 2, '#18140f'); R(7, 9 + hy, 10, 1, '#2a221a'); }
    }
    drawBeard(R, L, dir, hy);
    drawHat(R, L, dir, hy, hatC, hair);
    if (atk != null) drawStrike(R, L, atk, by, false);
    else if (!weaponBehind) drawWeapon(R, L, dir, by);
  }

  function drawBeard(R, L, dir, hy) {
    const b = L.beard, c = L.beardC || L.hair || '#2b2420';
    if (!b || dir === 3) return;
    const side = dir === 1;
    if (b === 'long') {
      if (side) { R(8, 12 + hy, 4, 3, c); R(8, 15 + hy, 3, 4, c); R(9, 19 + hy, 2, 3, c); }
      else { R(9, 12 + hy, 6, 3, c); R(10, 15 + hy, 4, 4, c); R(11, 19 + hy, 2, 3, c); R(11, 12 + hy, 2, 1, P.shade(L.skin || '#e0b994', -.25)); }
    } else if (b === 'bushy') {
      if (side) { R(7, 11 + hy, 6, 4, c); R(8, 15 + hy, 4, 2, c); }
      else { R(7, 11 + hy, 10, 3, c); R(8, 14 + hy, 8, 3, c); R(11, 12 + hy, 2, 1, '#6a3a2a'); }
    } else if (b === 'short') {
      if (side) R(8, 12 + hy, 3, 3, c); else { R(9, 12 + hy, 1, 1, c); R(14, 12 + hy, 1, 1, c); R(10, 14 + hy, 4, 2, c); }
    } else if (b === 'thin') {
      if (side) { R(8, 12 + hy, 2, 1, c); R(9, 14 + hy, 1, 2, c); } else { R(10, 12 + hy, 1, 1, c); R(13, 12 + hy, 1, 1, c); R(11, 14 + hy, 2, 2, c); }
    }
  }

  function drawHat(R, L, dir, hy, hc, hair) {
    const h = L.hat, side = dir === 1, back = dir === 3;
    if (h === 'lunjin') { // 綸巾：柔軟的布冠
      if (side) { R(8, 2 + hy, 8, 5, hc); R(15, 3 + hy, 2, 7, P.shade(hc, -.2)); R(8, 6 + hy, 8, 1, P.shade(hc, -.3)); }
      else { R(8, 2 + hy, 8, 5, hc); R(7, 4 + hy, 10, 3, hc); R(8, 6 + hy, 8, 1, P.shade(hc, -.3)); R(11, 2 + hy, 2, 4, P.shade(hc, .15)); if (back) { R(9, 7 + hy, 2, 6, P.shade(hc, -.15)); R(13, 7 + hy, 2, 6, P.shade(hc, -.15)); } }
    } else if (h === 'guan') { // 小冠
      R(side ? 10 : 9, 4 + hy, 6, 2, hair); R(side ? 11 : 10, 2 + hy, 4, 3, hc); R(side ? 10 : 9, 3 + hy, 6, 1, P.shade(hc, .2));
    } else if (h === 'hood') { // 頭巾
      if (side) { R(8, 4 + hy, 9, 5, hc); R(14, 4 + hy, 3, 9, hc); R(16, 9 + hy, 2, 5, P.shade(hc, -.2)); }
      else { R(7, 4 + hy, 10, 5, hc); R(6, 6 + hy, 2, 6, hc); R(16, 6 + hy, 2, 6, P.shade(hc, -.2)); if (back) R(7, 9 + hy, 10, 5, hc); }
    } else if (h === 'band') {
      R(side ? 8 : 7, 3 + hy, side ? 8 : 10, 3, hair); R(9, 2 + hy, 2, 1, hair); R(13, 2 + hy, 2, 1, hair);
      R(side ? 8 : 7, 6 + hy, side ? 9 : 10, 1, hc); if (side || back) R(16, 6 + hy, 2, 4, hc);
    } else if (h === 'helmet') {
      R(side ? 8 : 7, 3 + hy, side ? 9 : 10, 5, hc); R(side ? 7 : 6, 7 + hy, side ? 3 : 2, 4, P.shade(hc, -.15)); if (!side) R(16, 7 + hy, 2, 4, P.shade(hc, -.25)); else R(15, 7 + hy, 2, 5, P.shade(hc, -.25));
      R(side ? 8 : 7, 7 + hy, side ? 9 : 10, 1, P.shade(hc, .2));
      if (L.plume) { R(11, 0 + hy, 2, 3, L.plume); R(12, -1 + hy, 1, 1, L.plume); }
    } else if (h === 'bun') {
      R(10, 2 + hy, 4, 3, hair); R(11, 1 + hy, 2, 1, hair); if (hc && hc !== hair) R(10, 4 + hy, 4, 1, hc);
    } else if (h === 'bald') {
      // 不畫頭髮頂
      R(8, 5 + hy, 8, 2, L.skin || '#e0b994');
    } else if (h === 'cap') { // 兵卒小帽
      R(side ? 8 : 7, 3 + hy, side ? 9 : 10, 4, hc); R(side ? 7 : 6, 6 + hy, side ? 11 : 12, 1, P.shade(hc, -.25));
    } else if (h === 'yellow') { // 黃巾
      R(side ? 8 : 7, 4 + hy, side ? 9 : 10, 3, '#a8903c'); if (side || back) R(15, 5 + hy, 2, 5, '#a8903c');
    }
  }

  function drawWeapon(R, L, dir, by) {
    const w = L.weapon, side = dir === 1, back = dir === 3;
    const wood = '#6e5134', steel = '#9aa0a4', steelD = '#6c7276';
    if (!w) return;
    if (w === 'fan') { // 羽扇（米灰色，不用純白）
      const fc = '#c4bba4', fd = '#9a917c';
      if (back) return;
      if (side) { R(5, 17 + by, 4, 5, fc); R(4, 18 + by, 1, 3, fc); R(6, 22 + by, 1, 3, wood); R(5, 17 + by, 4, 1, fd); }
      else { R(2, 16 + by, 5, 6, fc); R(1, 17 + by, 1, 4, fc); R(3, 16 + by, 3, 1, fd); R(4, 22 + by, 1, 3, wood); R(3, 21 + by, 3, 1, fd); }
    } else if (w === 'spear' || w === 'staff') {
      const x = side ? 6 : back ? 4 : 19;
      R(x, 3 + by, 1, 27, wood);
      if (w === 'spear') { R(x - 1, 2 + by, 3, 2, steelD); R(x, 0 + by, 1, 3, steel); if (L.tassel) R(x - 1, 4 + by, 3, 2, L.tassel); }
      else { R(x - 1, 2 + by, 3, 1, '#8a7a4a'); }
    } else if (w === 'glaive') {
      const x = side ? 6 : back ? 4 : 19;
      R(x, 5 + by, 1, 26, wood);
      R(x, 0 + by, 2, 6, steel); R(x + 2, 1 + by, 1, 4, steel); R(x + 1, 0 + by, 1, 6, steelD);
    } else if (w === 'sword') {
      if (side) { R(13, 20 + by, 1, 7, steelD); R(12, 20 + by, 3, 1, '#6a5030'); }
      else if (!back) { R(18, 21 + by, 1, 7, steelD); R(17, 21 + by, 3, 1, '#6a5030'); }
    } else if (w === 'swords') {
      if (side) { R(13, 20 + by, 1, 7, steelD); R(12, 20 + by, 3, 1, '#6a5030'); }
      else if (!back) { R(5, 21 + by, 1, 6, steelD); R(18, 21 + by, 1, 6, steelD); R(4, 21 + by, 3, 1, '#6a5030'); R(17, 21 + by, 3, 1, '#6a5030'); }
    } else if (w === 'axe') {
      const x = side ? 6 : back ? 4 : 19;
      R(x, 8 + by, 1, 20, wood); R(x - 2, 7 + by, 3, 5, steel); R(x - 3, 8 + by, 1, 3, steelD);
    } else if (w === 'bow') {
      if (back) return;
      const x = side ? 5 : 19;
      R(x, 12 + by, 1, 14, '#5a4028'); R(x + 1, 11 + by, 1, 2, '#5a4028'); R(x + 1, 25 + by, 1, 2, '#5a4028'); R(x + 2, 13 + by, 1, 12, '#8a8270');
    }
  }

  const sheetCache = {};
  P.charSheet = function (L) {
    const key = JSON.stringify(L);
    if (sheetCache[key]) return sheetCache[key];
    const FW = P.FW, FH = P.FH, { c, g } = P.canvas(FW * 3, FH * 4);
    // 列：0 下、1 左、2 右（左的鏡像）、3 上
    for (const dir of [0, 1, 3]) for (let fr = 0; fr < 3; fr++) {
      const tmp = P.canvas(FW, FH);
      drawChar(tmp.g, L, dir, fr, 0, 0);
      P.finish(tmp.g, FW, FH);
      g.drawImage(tmp.c, fr * FW, dir * FH);
      if (dir === 1) { g.save(); g.translate((fr + 1) * FW, 2 * FH); g.scale(-1, 1); g.drawImage(tmp.c, 0, 0); g.restore(); }
    }
    return (sheetCache[key] = c);
  };


  // ───────── 攻擊姿勢（朝左；0 蓄勢、1 出手、2 收勢）─────────
  // 每種兵器各有一套揮法；畫布左右各多 8px，讓長兵器伸得出去
  function seg(R, x0, y0, x1, y1, col, w) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); R(x, y, w || 1, w || 1, col); }
  }
  P.atkKind = function (w) { return w === 'sword' ? 'blade' : w === 'swords' ? 'dual' : w === 'spear' || w === 'staff' ? 'pole' : w === 'glaive' || w === 'axe' ? 'heavy' : w === 'bow' ? 'bow' : w === 'fan' ? 'fan' : 'fist'; };
  //            [手的位置, 兵器尖端, 兵器尾端]
  const STRIKE = {
    blade: [[[15, 11], [20, 3]], [[5, 19], [-6, 21]], [[6, 23], [-1, 30]]],
    dual: [[[15, 11], [20, 3]], [[5, 19], [-6, 18]], [[6, 22], [-3, 27]]],
    pole: [[[15, 19], [3, 17], [31, 21]], [[3, 18], [-8, 17], [20, 19]], [[8, 19], [-4, 18], [25, 20]]],
    heavy: [[[13, 9], [21, 0], [7, 19]], [[6, 17], [-6, 27], [14, 9]], [[7, 22], [-7, 28], [17, 19]]],
    bow: [[[4, 18], [4, 18]], [[4, 18], [4, 18]], [[5, 20], [5, 20]]],
    fan: [[[15, 8], [16, 4]], [[3, 16], [-1, 14]], [[5, 21], [2, 22]]],
    fist: [[[14, 18], [14, 18]], [[2, 17], [2, 17]], [[6, 19], [6, 19]]],
  };
  function drawStrike(R, L, k, by, behind) {
    const kind = P.atkKind(L.weapon), S = STRIKE[kind][k];
    const wood = '#6e5134', steel = '#9aa0a4', steelD = '#6c7276', robeD = P.shade(L.robe || '#6d6a5c', -.22), skin = L.skin || '#e0b994';
    const [hx, hy0] = S[0], hy = hy0 + by;
    // 長兵器、弓在身後先畫；刀劍、拳頭在前面
    const back = kind === 'pole' || kind === 'heavy' || (kind === 'blade' && k === 0) || (kind === 'dual' && k === 0);
    if (behind !== back) { if (behind) return; }
    if (behind) { weapon(); return; }
    if (!back) weapon();
    // 手臂：從肩膀拉到手
    seg(R, 11, 16 + by, hx, hy, robeD, 2);
    R(hx - 1 + (hx > 11 ? 1 : 0), hy, 2, 2, skin);
    if (kind === 'bow') { const rx = k === 0 ? 12 : 13; seg(R, 12, 17 + by, rx, 18 + by, robeD, 2); R(rx, 18 + by, 2, 2, skin); }
    function weapon() {
      if (kind === 'blade' || kind === 'dual') {
        const [tx, ty] = S[1];
        if (kind === 'dual') { const o = k === 1 ? [2, 3] : [2, 2]; seg(R, hx + o[0], hy + o[1], tx + o[0] + 2, ty + by + o[1] + 4, steelD, 2); }
        seg(R, hx, hy, tx, ty + by, steelD, 2); seg(R, hx, hy, tx, ty + by, steel);
        R(hx - 1, hy - 1, 3, 2, '#6a5030');
      } else if (kind === 'pole' || kind === 'heavy') {
        const [tx, ty] = S[1], [bx, bY] = S[2];
        seg(R, bx, bY + by, tx, ty + by, wood);
        const dx = tx - bx, dy = ty - bY, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
        if (kind === 'pole') {
          if (L.weapon === 'spear') { seg(R, tx, ty + by, Math.round(tx - ux * 3), Math.round(ty - uy * 3) + by, steel); if (L.tassel) R(Math.round(tx - ux * 4) - 1, Math.round(ty - uy * 4) + by, 2, 2, L.tassel); }
          else R(tx - 1, ty + by - 1, 2, 2, '#8a7a4a');
        } else {
          // 刀頭／斧頭：沿著柄的方向，往外側長出一片
          // 刃朝外（遠離身體的一側）：偃月刀是細長的彎刃，斧頭是寬短的扇形
          let px = -uy, py = ux; if (py < 0 || (Math.abs(py) < .3 && px > 0)) { px = -px; py = -py; }
          const axe = L.weapon === 'axe', len = axe ? 4 : 7;
          for (let i = 0; i < len; i++) {
            const wdt = axe ? 3.2 : (i < 2 ? 1.2 : i < 5 ? 2.2 : 1.6);
            for (let j = 0; j <= wdt; j += .5) R(Math.round(tx - ux * (i + (axe ? 1 : 0)) + px * j), Math.round(ty - uy * (i + (axe ? 1 : 0)) + py * j) + by, 1, 1, j > wdt - .6 ? steel : steelD);
          }
          seg(R, tx, ty + by, Math.round(tx - ux * 2), Math.round(ty - uy * 2) + by, steel);
        }
      } else if (kind === 'bow') {
        const x = 3, c = '#5a4028', sc = '#8a8270';
        R(x, 11 + by, 1, 15, c); R(x + 1, 10 + by, 1, 2, c); R(x + 1, 25 + by, 1, 2, c);
        if (k === 0) { seg(R, x + 1, 11 + by, 13, 18 + by, sc); seg(R, 13, 18 + by, x + 1, 26 + by, sc); seg(R, 13, 18 + by, -2, 18 + by, '#7a6a50'); R(-3, 17 + by, 2, 3, '#7a7a76'); }
        else R(x + 2, 12 + by, 1, 13, sc);
      } else if (kind === 'fan') {
        const [tx, ty] = S[1], fc = '#c4bba4', fd = '#9a917c';
        R(tx - 2, ty - 2 + by, 5, 6, fc); R(tx - 3, ty - 1 + by, 1, 4, fc); R(tx - 1, ty - 2 + by, 3, 1, fd); seg(R, tx, ty + 4 + by, hx, hy, wood);
      }
    }
  }
  P.atkSheet = function (L) {
    const key = 'atk' + JSON.stringify(L);
    if (sheetCache[key]) return sheetCache[key];
    const AW = 40, FH = P.FH, { c, g } = P.canvas(AW * 3, FH * 2);
    for (let k = 0; k < 3; k++) {
      const tmp = P.canvas(AW, FH);
      // 出手時身體前傾 1px、跨步
      drawChar(tmp.g, L, 1, k === 1 ? 2 : 1, 8 - (k === 1 ? 1 : 0), 0, k);
      P.finish(tmp.g, AW, FH);
      g.drawImage(tmp.c, k * AW, 0);
      g.save(); g.translate((k + 1) * AW, FH); g.scale(-1, 1); g.drawImage(tmp.c, 0, 0); g.restore();
    }
    return (sheetCache[key] = c);
  };

  // ───────── 頭像 48×48 ─────────
  function ell(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) g.fillRect(x, y, 1, 1); } }
  const portCache = {};
  P.portrait = function (L) {
    const key = JSON.stringify(L); if (portCache[key]) return portCache[key];
    const S = 48, { c, g } = P.canvas(S, S), R = (x, y, w, h, col) => px(g, x, y, w, h, col);
    const skin = L.skin || '#e0b994', skinD = P.shade(skin, -.16), hair = L.hair || '#2b2420', robe = L.robe || '#6d6a5c', hc = L.hatC || '#3c3c40';
    const trim = L.trim || P.shade(robe, -.35);
    // 肩與衣
    ell(g, 24, 50, 21, 12, L.armor || robe); R(4, 44, 40, 4, L.armor || robe);
    if (L.armor) { for (let y = 41; y < 48; y += 3) R(8, y, 32, 1, P.shade(L.armor, -.25)); ell(g, 9, 41, 6, 4, P.shade(L.armor, .12)); ell(g, 39, 41, 6, 4, P.shade(L.armor, -.05)); }
    else { for (let i = 0; i < 9; i++) { R(16 + i, 37 + i, 2, 1, trim); R(30 - i, 37 + i, 2, 1, trim); } }
    R(19, 32, 10, 7, skinD); // 脖子
    // 後髮
    if (L.hat !== 'bald') ell(g, 24, 21, 13, 13, hair);
    // 臉
    ell(g, 24, 24, 10.5, 12.5, skin); ell(g, 29, 26, 5, 9, P.mix(skin, skinD, .5));
    R(12, 22, 2, 6, skinD); R(35, 22, 2, 6, skinD); // 耳
    // 瀏海
    if (L.hat !== 'bald' && L.hat !== 'helmet' && L.hat !== 'hood') { ell(g, 24, 13, 11, 5, hair); R(13, 13, 3, 7, hair); R(33, 13, 2, 7, hair); }
    // 眉眼
    const eye = L.eye || '#231c18', brow = L.brow || P.shade(hair, .08), stern = L.stern;
    R(16, 20 + (stern ? 0 : 1), 6, 1, brow); R(27, 20 + (stern ? 0 : 1), 6, 1, brow); if (stern) { R(20, 21, 2, 1, brow); R(27, 21, 2, 1, brow); }
    R(17, 23, 5, 1, eye); R(27, 23, 5, 1, eye); R(18, 24, 3, 2, eye); R(28, 24, 3, 2, eye); R(19, 24, 1, 1, P.mix(eye, skin, .5)); R(29, 24, 1, 1, P.mix(eye, skin, .5));
    if (L.patch) { R(26, 21, 8, 6, '#18140f'); R(12, 19, 24, 1, '#2a221a'); }
    if (L.gentle) { R(17, 26, 4, 1, P.shade(skin, -.08)); R(28, 26, 4, 1, P.shade(skin, -.08)); }
    R(24, 26, 1, 4, skinD); R(23, 29, 3, 1, skinD); // 鼻
    R(22, 32, 5, 1, P.shade(skin, -.3)); // 嘴
    // 鬍
    const bc = L.beardC || hair;
    if (L.beard === 'long') { ell(g, 24, 39, 7, 10, bc); R(18, 30, 3, 6, bc); R(28, 30, 3, 6, bc); R(19, 31, 11, 2, bc); R(22, 32, 5, 1, P.shade(skin, -.3)); }
    else if (L.beard === 'bushy') { ell(g, 24, 34, 12, 6, bc); R(13, 26, 4, 8, bc); R(32, 26, 4, 8, bc); R(19, 31, 11, 1, '#5a3020'); }
    else if (L.beard === 'short') { R(20, 30, 3, 1, bc); R(26, 30, 3, 1, bc); ell(g, 24, 35, 4, 2.5, bc); }
    else if (L.beard === 'thin') { R(19, 30, 3, 1, bc); R(27, 30, 3, 1, bc); R(23, 34, 3, 4, bc); }
    // 冠帽
    const h = L.hat;
    if (h === 'lunjin') { ell(g, 24, 9, 12, 6, hc); R(12, 9, 24, 4, hc); R(12, 12, 24, 1, P.shade(hc, -.3)); R(22, 3, 4, 9, P.shade(hc, .14)); R(10, 12, 3, 12, P.shade(hc, -.18)); R(35, 12, 3, 12, P.shade(hc, -.18)); }
    else if (h === 'guan') { ell(g, 24, 8, 6, 4, hair); R(20, 2, 8, 6, hc); R(18, 3, 12, 1, P.shade(hc, .2)); R(17, 5, 14, 1, '#8a7a4a'); }
    else if (h === 'hood') { ell(g, 24, 13, 14, 8, hc); R(10, 13, 4, 14, hc); R(34, 13, 4, 14, P.shade(hc, -.2)); R(12, 17, 24, 1, P.shade(hc, -.3)); }
    else if (h === 'band') { R(12, 8, 3, 3, hair); R(18, 6, 3, 4, hair); R(26, 6, 3, 4, hair); R(33, 8, 3, 3, hair); R(11, 14, 26, 3, hc); R(36, 15, 4, 6, hc); }
    else if (h === 'helmet') { ell(g, 24, 13, 14, 9, hc); R(9, 13, 4, 14, P.shade(hc, -.15)); R(35, 13, 4, 14, P.shade(hc, -.25)); R(11, 18, 26, 2, P.shade(hc, .2)); R(22, 4, 4, 12, P.shade(hc, .12)); if (L.plume) { R(22, 0, 4, 5, L.plume); } }
    else if (h === 'bun') { ell(g, 24, 6, 5, 4, hair); if (hc !== hair) R(20, 8, 8, 1, hc); }
    else if (h === 'cap') { ell(g, 24, 12, 13, 6, hc); R(10, 15, 28, 2, P.shade(hc, -.25)); }
    else if (h === 'yellow') { R(11, 12, 26, 5, '#a8903c'); R(36, 14, 4, 8, '#a8903c'); }
    P.finish(g, S, S);
    return (portCache[key] = c);
  };

  // ───────── 樹木、竹子、小道具（看板圖片）─────────
  const propCache = {};
  P.prop = function (kind, seed) {
    const key = kind + ':' + (seed || 0); if (propCache[key]) return propCache[key];
    const r = P.rng(P.hash(key));
    let o;
    const blob = (g, cx, cy, rad, cols) => { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) { const d = Math.sqrt(x * x + y * y) + r() * 1.6; if (d < rad) { const lit = (-x - y) / (rad * 2); g.fillStyle = cols[lit > .2 ? 2 : lit > -.15 ? 1 : 0]; if (r() < .06) g.fillStyle = cols[0]; g.fillRect(cx + x, cy + y, 1, 1); } } };
    if (kind === 'pine') {
      o = P.canvas(32, 48); const g = o.g;
      px(g, 14, 34, 4, 14, '#5a4030'); px(g, 15, 34, 1, 14, '#6e5038');
      const cols = ['#2f4a2e', '#3c5c36', '#4d7042'];
      for (let i = 0; i < 4; i++) { const y = 6 + i * 8, w = 6 + i * 3; for (let yy = 0; yy < 12; yy++) { const ww = Math.round(w * yy / 12) + 1; for (let x = -ww; x <= ww; x++) { g.fillStyle = cols[x < -ww / 3 ? 2 : x < ww / 3 ? 1 : 0]; if (r() < .08) g.fillStyle = cols[0]; g.fillRect(16 + x, y + yy, 1, 1); } } }
    } else if (kind === 'tree' || kind === 'peach' || kind === 'maple') {
      o = P.canvas(32, 48); const g = o.g;
      px(g, 14, 28, 4, 20, '#5e4532'); px(g, 12, 44, 8, 4, '#5e4532'); px(g, 15, 28, 1, 18, '#73563e');
      px(g, 10, 30, 4, 2, '#5e4532'); px(g, 18, 26, 4, 2, '#5e4532');
      const cols = kind === 'peach' ? ['#7a5a5c', '#a07478', '#b88c8a'] : kind === 'maple' ? ['#6e3a2a', '#8e4e34', '#a8683e'] : ['#34522e', '#476b3a', '#5d834a'];
      blob(g, 16, 18, 13, cols); blob(g, 9, 24, 8, cols); blob(g, 23, 23, 8, cols); blob(g, 16, 10, 9, cols);
      if (kind === 'peach') for (let i = 0; i < 18; i++) px(g, 4 + ((r() * 24) | 0), 5 + ((r() * 26) | 0), 1, 1, '#c9a0a0');
    } else if (kind === 'willow') {
      o = P.canvas(32, 48); const g = o.g;
      px(g, 14, 26, 4, 22, '#5a4434');
      const cols = ['#4a6234', '#5c7a40', '#728f50'];
      blob(g, 16, 14, 11, cols);
      for (let i = 0; i < 16; i++) { const x = 5 + ((r() * 22) | 0), len = 10 + ((r() * 18) | 0); for (let y = 0; y < len; y++) px(g, x + (y > len / 2 ? 1 : 0), 14 + y, 1, 1, cols[(i + y) % 3]); }
    } else if (kind === 'bamboo') {
      o = P.canvas(32, 56); const g = o.g;
      for (let i = 0; i < 5; i++) {
        const x = 4 + i * 5 + ((r() * 3) | 0), top = 2 + ((r() * 10) | 0), c1 = ['#5e7a3a', '#6d8a44', '#557035'][i % 3];
        px(g, x, top, 2, 56 - top, c1); px(g, x, top, 1, 56 - top, P.shade(c1, .15));
        for (let y = top + 6; y < 56; y += 7) px(g, x - 0, y, 2, 1, P.shade(c1, -.35));
        for (let k = 0; k < 5; k++) { const ly = top + ((r() * 30) | 0), dir = r() < .5 ? -1 : 1; for (let j = 0; j < 5; j++) px(g, x + dir * (1 + j), ly + (j >> 1), 1, 1, j < 3 ? '#4f6e36' : '#62853f'); }
      }
    } else if (kind === 'bush') {
      o = P.canvas(16, 14); blob(o.g, 8, 8, 6, ['#34522e', '#476b3a', '#5d834a']);
    } else if (kind === 'rock') {
      o = P.canvas(16, 12); const g = o.g; const cols = ['#5f5a50', '#777164', '#8d877a'];
      for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) { const dx = (x - 8) / 7.5, dy = (y - 8) / 6; if (dx * dx + dy * dy < 1) { const lit = -dx - dy; g.fillStyle = cols[lit > .5 ? 2 : lit > -.3 ? 1 : 0]; g.fillRect(x, y, 1, 1); } }
    } else if (kind === 'grass') {
      o = P.canvas(10, 8); const g = o.g; for (let i = 0; i < 7; i++) { const x = 1 + ((r() * 8) | 0), h = 3 + ((r() * 4) | 0); px(g, x, 8 - h, 1, h, ['#5d7a3e', '#71904f', '#4e6a35'][i % 3]); }
      P.finish(g, 10, 8, { outline: false }); return (propCache[key] = o.c);
    } else if (kind === 'flower') {
      o = P.canvas(8, 8); const g = o.g; px(g, 3, 3, 1, 5, '#4e6a35'); const fc = ['#a87a7a', '#a8985a', '#8a7aa0'][(r() * 3) | 0]; px(g, 2, 2, 3, 2, fc); px(g, 3, 1, 1, 1, fc);
      P.finish(g, 8, 8, { outline: false }); return (propCache[key] = o.c);
    } else if (kind === 'lantern') {
      o = P.canvas(10, 24); const g = o.g; px(g, 4, 8, 2, 16, '#4a3626'); px(g, 1, 2, 8, 7, '#9a4a34'); px(g, 2, 3, 6, 5, '#c07a4a'); px(g, 1, 1, 8, 1, '#3a2a20'); px(g, 1, 9, 8, 1, '#3a2a20');
    } else if (kind === 'sign') {
      o = P.canvas(14, 16); const g = o.g; px(g, 6, 8, 2, 8, '#5a4030'); px(g, 1, 2, 12, 7, '#7a5a3a'); px(g, 3, 4, 8, 1, '#4a3424'); px(g, 3, 6, 6, 1, '#4a3424');
    } else if (kind === 'fence') {
      o = P.canvas(16, 12); const g = o.g; px(g, 1, 2, 2, 10, '#6a4e34'); px(g, 13, 2, 2, 10, '#6a4e34'); px(g, 0, 4, 16, 2, '#7a5c3e'); px(g, 0, 8, 16, 2, '#7a5c3e');
    } else if (kind === 'banner') { // 軍旗（顏色由 seed 字串決定，在 world 再上色）
      o = P.canvas(14, 32); const g = o.g; px(g, 2, 0, 1, 32, '#4a3626'); px(g, 3, 2, 10, 14, '#7a3a30'); px(g, 3, 2, 10, 1, '#5a2a22'); px(g, 5, 6, 6, 6, '#a88a4a');
    } else if (kind === 'tent') {
      o = P.canvas(32, 24); const g = o.g;
      for (let y = 0; y < 22; y++) { const w = Math.round(y * 0.75) + 1; px(g, 16 - w, y + 2, w, 1, '#8a7c62'); px(g, 16, y + 2, w, 1, '#6e624c'); }
      px(g, 14, 12, 4, 12, '#3a3026'); px(g, 15, 0, 1, 4, '#4a3626');
    } else if (kind === 'barrel') {
      o = P.canvas(12, 14); const g = o.g; px(g, 1, 1, 10, 13, '#7a5a3a'); px(g, 1, 3, 10, 1, '#4a3a2a'); px(g, 1, 10, 10, 1, '#4a3a2a'); px(g, 2, 1, 2, 13, '#8c6c48');
    } else if (kind === 'crate') {
      o = P.canvas(14, 14); const g = o.g; px(g, 0, 0, 14, 14, '#8a6a44'); px(g, 0, 0, 14, 2, '#6a4e32'); px(g, 0, 6, 14, 2, '#6a4e32'); px(g, 6, 0, 2, 14, '#6a4e32');
    } else if (kind === 'well') {
      o = P.canvas(24, 28); const g = o.g; px(g, 3, 16, 18, 12, '#7f7768'); px(g, 3, 16, 18, 2, '#938a79'); px(g, 5, 18, 14, 2, '#2a2a30'); px(g, 3, 2, 2, 15, '#5a4030'); px(g, 19, 2, 2, 15, '#5a4030'); px(g, 1, 0, 22, 4, '#6a5a50'); px(g, 11, 4, 1, 10, '#8a7a5a');
    } else if (kind === 'firepit') {
      o = P.canvas(16, 12); const g = o.g; px(g, 2, 8, 12, 4, '#5a5048'); px(g, 5, 3, 6, 6, '#b0603a'); px(g, 6, 1, 4, 4, '#c88a4a'); px(g, 7, 0, 2, 2, '#d8b070');
    } else if (kind === 'reed') {
      o = P.canvas(14, 20); const g = o.g;
      for (let i = 0; i < 7; i++) { const x = 1 + i * 2 + ((r() * 2) | 0), h = 9 + ((r() * 9) | 0), lean = r() < .5 ? 1 : 0; for (let y = 0; y < h; y++) px(g, x + (y > h * .6 ? lean : 0) * 0 + (y < h * .3 ? lean : 0), 20 - y, 1, 1, ['#8f9458', '#a09f66', '#7f8650'][(i + (y >> 2)) % 3]); px(g, x + lean, 20 - h, 1, 3, '#a8946a'); }
      P.finish(g, 14, 20, { outline: false }); return (propCache[key] = o.c);
    } else {
      o = P.canvas(8, 8); px(o.g, 0, 0, 8, 8, '#ff00ff');
    }
    P.finish(o.g, o.c.width, o.c.height);
    return (propCache[key] = o.c);
  };
})();
