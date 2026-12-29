// 世界建構：文字地圖 → 3D 立體場景（高低差、斷崖、水面、房屋、城牆、樹木看板、燈光、粒子）
(function () {
  const WL = window.WL; const T = THREE; const P = WL.pix;
  const Wd = WL.world = {};
  const HU = .5; // 每一級高度

  // 地面字元對照
  const G = Wd.LEGEND = {
    '.': { g: 'grass' }, ',': { g: 'grass2' }, ':': { g: 'road' }, ';': { g: 'stone' }, 's': { g: 'sand' }, 'f': { g: 'farm' },
    'w': { g: 'wood' }, 'o': { g: 'floor' }, 'd': { g: 'dirt' }, 'm': { g: 'marsh' }, 'u': { g: 'mud' }, 'S': { g: 'snow' },
    '~': { water: 1 }, '=': { g: 'wood', bridge: 1 }, '#': { g: 'cliff', block: 1 }, 'X': { g: 'grass', block: 1 }, 'x': { g: 'road', block: 1 },
    'T': { g: 'grass', prop: 'pine', block: 1 }, 'Y': { g: 'grass', prop: 'tree', block: 1 }, 'P': { g: 'grass', prop: 'peach', block: 1 },
    'O': { g: 'grass', prop: 'maple', block: 1 },
    'B': { g: 'grass2', prop: 'bamboo', block: 1 }, 'W': { g: 'grass', prop: 'willow', block: 1 }, 'b': { g: 'grass', prop: 'bush', block: 1 },
    'r': { g: 'grass', prop: 'rock', block: 1 }, 'g': { g: 'grass', prop: 'grass' }, '*': { g: 'grass', prop: 'flower' },
    'F': { g: 'grass', prop: 'fence', block: 1 }, 'L': { g: 'road', prop: 'lantern', block: 1, light: 1 }, 'n': { g: 'road', prop: 'sign', block: 1 },
    'R': { g: 'marsh', prop: 'reed' }, 'k': { g: 'road', prop: 'barrel', block: 1 }, 'K': { g: 'road', prop: 'crate', block: 1 },
    'e': { g: 'stone', prop: 'well', block: 1 }, 'p': { g: 'dirt', prop: 'firepit', block: 1, light: 2 }, 'A': { g: 'dirt', prop: 'tent', block: 1 },
    'v': { g: 'dirt', prop: 'banner', block: 1 }, '^': { g: 'stone', stair: 1 }, 'c': { g: 'stone', wall: 1, block: 1 },
    'M': { g: 'cliffg', mount: 1, block: 1 }, 't': { g: 'grass', prop: 'pine', block: 1, small: 1 },
  };

  Wd.cell = function (map, x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return null;
    return G[map.rows[y][x]] || G['.'];
  };
  Wd.hgt = function (map, x, y) {
    if (!map.hrows || x < 0 || y < 0 || x >= map.w || y >= map.h) return 0;
    const ch = map.hrows[y][x]; return ch >= '0' && ch <= '9' ? +ch : 0;
  };
  // 站立高度（世界座標 y）
  Wd.standY = function (map, x, y) {
    const c = Wd.cell(map, x, y); if (!c) return 0;
    if (c.water) return -.25;
    return Wd.hgt(map, x, y) * HU;
  };

  function quad(arr, uv, a, b, c, d, nrm, norms) {
    // a b c d 逆時針（從外看）
    arr.push(...a, ...b, ...c, ...a, ...c, ...d);
    uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    for (let i = 0; i < 6; i++) norms.push(...nrm);
  }
  function geo(pos, uv, nor) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    return g;
  }
  const matCache = {};
  function lam(tex, extra) {
    const k = tex.uuid + JSON.stringify(extra || {});
    if (!matCache[k]) matCache[k] = new T.MeshLambertMaterial(Object.assign({ map: tex }, extra || {}));
    return matCache[k];
  }

  // 看板（樹、角色、道具）材質
  Wd.billMat = function (canvas) {
    const tex = P.tex(canvas);
    return new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide });
  };
  // 看板法線朝上斜向鏡頭，讓天光也照得到立著的圖
  Wd.tiltNormals = function (g) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, .62, .78); n.needsUpdate = true; return g; };
  Wd.bill = function (canvas, scale) {
    const s = (scale || 1) / 16, w = canvas.width * s, h = canvas.height * s;
    const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0); Wd.tiltNormals(g);
    const m = new T.Mesh(g, Wd.billMat(canvas));
    m.castShadow = true; m.receiveShadow = false;
    m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.material.map, alphaTest: .5 });
    return m;
  };
  let blobTex;
  Wd.blob = function (r) {
    if (!blobTex) { const { c, g } = P.canvas(32, 32); const gr = g.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); blobTex = new T.CanvasTexture(c); }
    const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2 * .6), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
  };

  // ───────── 角色 ─────────
  Wd.Actor = class {
    constructor(look, opt) {
      opt = opt || {};
      this.look = look;
      const sheet = P.charSheet(look);
      const tex = P.tex(sheet); tex.repeat.set(1 / 3, 1 / 4);
      this.tex = tex;
      const sc = (opt.scale || 1) * (look.big ? 1.15 : 1);
      const w = 24 / 16 * .8 * sc, h = 32 / 16 * .8 * sc; this.sc = sc;
      const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2 - .04, 0); Wd.tiltNormals(g);
      this.mesh = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide }));
      this.mesh.castShadow = true;
      this.mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: .5 });
      this.shadow = Wd.blob(.32 * sc);
      this.group = new T.Group(); this.group.add(this.mesh); this.group.add(this.shadow); this.shadow.position.y = .02;
      this.dir = opt.dir != null ? opt.dir : 0; this.fr = 0; this.animT = 0; this.moving = false; this.h = h;
      this.setFrame();
    }
    setFrame() { const row = this.dir; this.tex.offset.set(this.fr / 3, 1 - (row + 1) / 4); }
    // 攻擊姿勢：k = 0 蓄勢、1 出手、2 收勢；null 回到一般姿勢（攻擊用的畫布較寬，另開一片）
    pose(k) {
      if (k == null) { if (this.atk) this.atk.visible = false; this.mesh.visible = true; this.posing = null; return; }
      if (!this.atk) {
        const tex = P.tex(P.atkSheet(this.look)); tex.repeat.set(1 / 3, 1 / 2); this.atkTex = tex;
        const w = 40 / 16 * .8 * this.sc, h = this.h;
        const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2 - .04, 0); Wd.tiltNormals(g);
        this.atk = new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide }));
        this.atk.castShadow = true;
        this.atk.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: .5 });
        this.atk.material.emissive = this.mesh.material.emissive;
        this.group.add(this.atk);
      }
      this.posing = k;
      this.atk.rotation.copy(this.mesh.rotation); this.atk.scale.copy(this.mesh.scale);
      this.atkTex.offset.set(k / 3, this.dir === 2 ? 0 : .5);
      this.atk.visible = true; this.mesh.visible = false;
    }
    face(d) { this.dir = d; this.setFrame(); }
    update(dt, moving, speed) {
      if (moving) { this.animT += dt * (speed || 1) * 7; const s = Math.floor(this.animT) % 4; this.fr = s === 1 ? 1 : s === 3 ? 2 : 0; }
      else { this.fr = 0; this.animT = 0; }
      this.setFrame();
    }
    set(x, y, z) { this.group.position.set(x, y, z); }
  };

  // ───────── 建造地圖 ─────────
  Wd.build = function (map) {
    const scene = new T.Scene();
    const L = map.light || {};
    scene.background = new T.Color(L.sky || '#9ab0b8');
    scene.fog = new T.Fog(L.fog || L.sky || '#9ab0b8', L.fogNear || 22, L.fogFar || 46);
    const hemi = new T.HemisphereLight(L.skyC || '#c8d4d8', L.groundC || '#5a5040', L.amb != null ? L.amb : .62); scene.add(hemi);
    const sun = new T.DirectionalLight(L.sun || '#ffe6c0', L.sunI != null ? L.sunI : .95);
    sun.position.set(-6, 12, 5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 50;
    sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
    scene.add(sun); scene.add(sun.target);

    const W = map.w, H = map.h;
    const top = {}, side = {};
    const push = (bucket, key, fn) => { if (!bucket[key]) bucket[key] = { p: [], u: [], n: [] }; fn(bucket[key]); };
    const lights = [], billboards = [], waters = [];
    let hasWater = false;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = Wd.cell(map, x, y), h = Wd.hgt(map, x, y) * HU;
      if (c.water) { hasWater = true; continue; }
      let gk = c.g, hh = h;
      if (c.wall) hh = h + 3 * HU;
      if (c.mount) hh = h + HU;
      const variant = P.hash(x * 31 + ',' + y * 17) % 3;
      if (c.stair) {
        // 斜坡：找出較低的鄰格
        let low = null;
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nh = Wd.hgt(map, x + dx, y + dy) * HU; if (nh < h - .01 && (!low || nh < low.h)) low = { dx, dy, h: nh }; }
        const lh = low ? (h + low.h) / 2 : h;
        push(top, 'stone:0', b => {
          // 階梯：畫成 4 階
          const n = 4;
          for (let i = 0; i < n; i++) {
            const t0 = i / n, t1 = (i + 1) / n, sh = low ? h - (h - low.h) * ((i + .5) / n) : h;
            let a, bb, cc, d;
            if (!low || low.dy === 1) { a = [x, sh, y + t0]; bb = [x, sh, y + t1]; cc = [x + 1, sh, y + t1]; d = [x + 1, sh, y + t0]; quad(b.p, b.u, a, bb, cc, d, [0, 1, 0], b.n); }
            else if (low.dy === -1) { a = [x, sh, y + 1 - t1]; bb = [x, sh, y + 1 - t0]; cc = [x + 1, sh, y + 1 - t0]; d = [x + 1, sh, y + 1 - t1]; quad(b.p, b.u, a, bb, cc, d, [0, 1, 0], b.n); }
            else if (low.dx === 1) { a = [x + t0, sh, y]; bb = [x + t0, sh, y + 1]; cc = [x + t1, sh, y + 1]; d = [x + t1, sh, y]; quad(b.p, b.u, a, bb, cc, d, [0, 1, 0], b.n); }
            else { a = [x + 1 - t1, sh, y]; bb = [x + 1 - t1, sh, y + 1]; cc = [x + 1 - t0, sh, y + 1]; d = [x + 1 - t0, sh, y]; quad(b.p, b.u, a, bb, cc, d, [0, 1, 0], b.n); }
            // 豎板：每一階往下補到低處
            if (low) {
              const lo = low.h - .02, e = (low.dy === 1) ? [[x, sh, y + t1], [x, lo, y + t1], [x + 1, lo, y + t1], [x + 1, sh, y + t1]]
                : (low.dy === -1) ? [[x + 1, sh, y + 1 - t1], [x + 1, lo, y + 1 - t1], [x, lo, y + 1 - t1], [x, sh, y + 1 - t1]]
                : (low.dx === 1) ? [[x + t1, sh, y + 1], [x + t1, lo, y + 1], [x + t1, lo, y], [x + t1, sh, y]]
                : [[x + 1 - t1, sh, y], [x + 1 - t1, lo, y], [x + 1 - t1, lo, y + 1], [x + 1 - t1, sh, y + 1]];
              const nn = low.dy ? [0, 0, low.dy] : [low.dx, 0, 0];
              quad(b.p, b.u, e[0], e[1], e[2], e[3], nn, b.n);
              // 兩側
              if (low.dy) { quad(b.p, b.u, [x, sh, y + (low.dy === 1 ? t0 : 1 - t0)], [x, lo, y + (low.dy === 1 ? t0 : 1 - t0)], [x, lo, y + (low.dy === 1 ? t1 : 1 - t1)], [x, sh, y + (low.dy === 1 ? t1 : 1 - t1)], [-1, 0, 0], b.n);
                quad(b.p, b.u, [x + 1, sh, y + (low.dy === 1 ? t1 : 1 - t1)], [x + 1, lo, y + (low.dy === 1 ? t1 : 1 - t1)], [x + 1, lo, y + (low.dy === 1 ? t0 : 1 - t0)], [x + 1, sh, y + (low.dy === 1 ? t0 : 1 - t0)], [1, 0, 0], b.n); }
            }
          }
        });
        c._low = lh;
        continue;
      }
      push(top, gk + ':' + variant, b => quad(b.p, b.u, [x, hh, y], [x, hh, y + 1], [x + 1, hh, y + 1], [x + 1, hh, y], [0, 1, 0], b.n));
      // 側面：鄰格較低時往下補牆
      const sideKind = c.wall ? 'wallx' : 'cliff';
      for (const [dx, dy, nrm] of [[0, 1, [0, 0, 1]], [0, -1, [0, 0, -1]], [1, 0, [1, 0, 0]], [-1, 0, [-1, 0, 0]]]) {
        const nc = Wd.cell(map, x + dx, y + dy);
        let nh;
        if (!nc) nh = -1.2; else if (nc.water) nh = -.45; else if (nc.stair) nh = Wd.hgt(map, x + dx, y + dy) * HU - HU;
        else nh = Wd.hgt(map, x + dx, y + dy) * HU + (nc.wall ? 3 * HU : 0) + (nc.mount ? HU : 0);
        if (nh >= hh - .001) continue;
        for (let yy = hh; yy > nh + .001; yy -= HU) {
          const y0 = Math.max(nh, yy - HU), key = (sideKind === 'cliff' && yy === hh && !c.wall && gk !== 'stone' && gk !== 'road' ? 'cliffg' : sideKind) + ':0';
          push(side, key, b => {
            let a, bb, cc, d;
            if (dy === 1) { a = [x, yy, y + 1]; bb = [x, y0, y + 1]; cc = [x + 1, y0, y + 1]; d = [x + 1, yy, y + 1]; }
            else if (dy === -1) { a = [x + 1, yy, y]; bb = [x + 1, y0, y]; cc = [x, y0, y]; d = [x, yy, y]; }
            else if (dx === 1) { a = [x + 1, yy, y + 1]; bb = [x + 1, y0, y + 1]; cc = [x + 1, y0, y]; d = [x + 1, yy, y]; }
            else { a = [x, yy, y]; bb = [x, y0, y]; cc = [x, y0, y + 1]; d = [x, yy, y + 1]; }
            // 側面 uv：上緣在 v=1
            b.p.push(...a, ...bb, ...cc, ...a, ...cc, ...d);
            const v1 = 1, v0 = (yy - y0) < HU - .01 ? 1 - (yy - y0) / HU : 0;
            b.u.push(0, v1, 0, v0, 1, v0, 0, v1, 1, v0, 1, v1);
            for (let i = 0; i < 6; i++) b.n.push(...nrm);
          });
        }
      }
      // 看板道具
      if (c.prop) {
        const seed = P.hash(x + ':' + y) % 4;
        const can = P.prop(c.prop, seed);
        const big = { pine: 1.15, tree: 1.1, peach: 1, maple: 1.05, willow: 1.1, bamboo: 1 }[c.prop] || 1;
        const m = Wd.bill(can, (c.small ? .7 : big) * (c.prop === 'grass' || c.prop === 'flower' ? 1 : 1));
        const jx = (P.hash(x + '-' + y) % 100) / 100 - .5, jz = (P.hash(y + '-' + x) % 100) / 100 - .5;
        const loose = c.prop === 'grass' || c.prop === 'flower' || c.prop === 'reed';
        m.position.set(x + .5 + (loose ? jx * .6 : jx * .15), hh, y + .5 + (loose ? jz * .6 : jz * .1));
        if (c.prop === 'grass' || c.prop === 'flower') m.castShadow = false;
        scene.add(m); billboards.push(m);
        if (c.light) lights.push({ x: x + .5, y: hh + (c.light === 2 ? .4 : 1.3), z: y + .5, kind: c.light });
      }
    }
    const texFor = key => {
      const [k, v] = key.split(':');
      if (k === 'wallx') return P.wallTex('citywall');
      return P.tileTex(k, +v);
    };
    for (const key in top) { const b = top[key]; const m = new T.Mesh(geo(b.p, b.u, b.n), lam(texFor(key))); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
    for (const key in side) { const b = side[key]; const m = new T.Mesh(geo(b.p, b.u, b.n), lam(texFor(key))); m.receiveShadow = true; m.castShadow = true; scene.add(m); }

    // 地圖外圍：一大片低地，避免看到虛空
    const outer = new T.Mesh(new T.PlaneGeometry(W + 80, H + 80), lam(P.tileTex(map.outer || 'grass', 0)));
    outer.material = outer.material.clone(); outer.material.map = P.tileTex(map.outer || 'grass', 0).clone(); outer.material.map.repeat.set(W + 80, H + 80); outer.material.map.needsUpdate = true;
    outer.rotation.x = -Math.PI / 2; outer.position.set(W / 2, -1.2, H / 2); outer.receiveShadow = true; scene.add(outer);

    // 水面
    let water = null;
    if (hasWater || map.sea) {
      const wt = P.waterTex(map.deepWater);
      wt.repeat.set(W + 80, H + 80);
      water = new T.Mesh(new T.PlaneGeometry(W + 80, H + 80), new T.MeshLambertMaterial({ map: wt, transparent: true, opacity: .9 }));
      water.rotation.x = -Math.PI / 2; water.position.set(W / 2, -.2, H / 2); water.receiveShadow = true; scene.add(water);
      // 水底
      const bed = new T.Mesh(new T.PlaneGeometry(W + 80, H + 80), new T.MeshLambertMaterial({ color: '#2a3a3a' }));
      bed.rotation.x = -Math.PI / 2; bed.position.set(W / 2, -.5, H / 2); scene.add(bed);
      outer.position.y = -1.3;
    }
    // 橋
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map.rows[y][x] === '=') {
      const m = new T.Mesh(new T.BoxGeometry(1, .14, 1), lam(P.tileTex('wood', 0)));
      m.position.set(x + .5, -.02, y + .5); m.castShadow = m.receiveShadow = true; scene.add(m);
    }

    // 房屋與大型物件
    for (const pr of map.props || []) Wd.makeProp(scene, map, pr, lights);

    // 點光源（燈籠、營火）
    const pls = [];
    for (const l of lights.slice(0, 10)) {
      const pl = new T.PointLight(l.kind === 2 ? '#e09050' : '#e0a060', L.night ? 1.6 : .7, l.kind === 2 ? 7 : 5, 1.5);
      pl.position.set(l.x, l.y, l.z); scene.add(pl); pls.push(pl);
    }

    // 粒子
    const parts = Wd.particles(scene, map, L);

    const camera = new T.PerspectiveCamera(map.fov || 30, 1, .5, 120);
    return {
      scene, camera, sun, water, billboards, pls, parts,
      update(dt, target) {
        if (water) { water.material.map.offset.x += dt * .02; water.material.map.offset.y += dt * .01; }
        sun.position.set(target.x - 6, 12, target.z + 5); sun.target.position.set(target.x, 0, target.z);
        for (let i = 0; i < pls.length; i++) pls[i].intensity = (L.night ? 1.6 : .7) * (0.9 + Math.sin(WL.core.time * 9 + i * 2.1) * .06 + Math.sin(WL.core.time * 23 + i) * .04);
        if (parts) parts.update(dt, target);
      },
    };
  };

  // ───────── 房屋 / 城牆 / 城門 / 世界地圖的城池模型 ─────────
  Wd.makeProp = function (scene, map, pr, lights) {
    const hb = Wd.hgt(map, pr.x, pr.y) * HU;
    if (pr.t === 'house') {
      const w = pr.w || 3, d = pr.d || 3, wh = pr.wh || 1.5, grp = new T.Group();
      const wallT = P.wallTex(pr.wall || 'plaster').clone(); wallT.repeat.set(w, 1); wallT.needsUpdate = true;
      const wallT2 = P.wallTex(pr.wall || 'plaster').clone(); wallT2.repeat.set(d, 1); wallT2.needsUpdate = true;
      const mw = new T.MeshLambertMaterial({ map: wallT }), md = new T.MeshLambertMaterial({ map: wallT2 }), plain = new T.MeshLambertMaterial({ color: '#4a3a2c' });
      const body = new T.Mesh(new T.BoxGeometry(w - .1, wh, d - .1), [md, md, plain, plain, mw, mw]);
      body.position.set(w / 2, wh / 2, d / 2); body.castShadow = body.receiveShadow = true; grp.add(body);
      // 門與窗
      const door = new T.Mesh(new T.PlaneGeometry(.7, 1.05), new T.MeshLambertMaterial({ color: pr.open ? '#1a1410' : '#4e3626' }));
      door.position.set(pr.door != null ? pr.door + .5 : w / 2, .52, d - .04); grp.add(door);
      const frame = new T.Mesh(new T.PlaneGeometry(.86, 1.16), new T.MeshLambertMaterial({ color: '#3a2a1e' })); frame.position.set(door.position.x, .58, d - .045); grp.add(frame);
      for (let i = 0; i < w; i++) {
        if (Math.abs(i + .5 - door.position.x) < .9) continue;
        const win = new T.Mesh(new T.PlaneGeometry(.5, .4), new T.MeshLambertMaterial({ color: pr.lit ? '#a87a44' : '#3a2e24', emissive: pr.lit ? '#6a4220' : '#000' }));
        win.position.set(i + .5, wh * .6, d - .04); grp.add(win);
      }
      // 屋頂（兩坡）
      const rt = P.roofTex(pr.roof || 'tile'), ov = .35, rh = pr.rh || 1.1;
      const rtx = rt.clone(); rtx.repeat.set(w + ov * 2, 2); rtx.needsUpdate = true;
      const rm = new T.MeshLambertMaterial({ map: rtx, side: T.DoubleSide });
      const half = d / 2 + ov, slope = Math.sqrt(half * half + rh * rh);
      for (const s of [-1, 1]) {
        const pl = new T.Mesh(new T.PlaneGeometry(w + ov * 2, slope), rm);
        pl.position.set(w / 2, wh + rh / 2, d / 2 + s * half / 2);
        pl.rotation.x = -s * Math.atan2(half, rh);
        pl.castShadow = pl.receiveShadow = true; grp.add(pl);
      }
      // 屋脊
      const ridge = new T.Mesh(new T.BoxGeometry(w + ov * 2 + .1, .14, .2), new T.MeshLambertMaterial({ color: pr.roof === 'thatch' ? '#5f4f30' : '#3a3a3c' }));
      ridge.position.set(w / 2, wh + rh + .02, d / 2); ridge.castShadow = true; grp.add(ridge);
      // 山牆三角
      const tri = new T.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rh); tri.lineTo(-d / 2, 0);
      const tg = new T.ShapeGeometry(tri);
      for (const s of [0, 1]) { const m = new T.Mesh(tg, new T.MeshLambertMaterial({ color: pr.roof === 'thatch' ? '#8a7650' : '#a89c84', side: T.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(s * (w - .1) + .05, wh, d / 2); m.castShadow = true; grp.add(m); }
      grp.position.set(pr.x, hb, pr.y);
      scene.add(grp);
      if (pr.lantern) lights.push({ x: pr.x + (pr.door != null ? pr.door + .5 : w / 2) + .7, y: hb + 1.2, z: pr.y + d + .1, kind: 1 });
    } else if (pr.t === 'castle' || pr.t === 'village' || pr.t === 'fort' || pr.t === 'hut') {
      // 世界地圖上的小模型
      const grp = new T.Group();
      const stone = new T.MeshLambertMaterial({ map: P.wallTex('citywall') }), roof = new T.MeshLambertMaterial({ map: P.roofTex(pr.roof || 'tile') });
      if (pr.t === 'castle' || pr.t === 'fort') {
        const s = pr.t === 'castle' ? 2.2 : 1.6;
        const wall = new T.Mesh(new T.BoxGeometry(s, .55, s), stone); wall.position.y = .27; grp.add(wall);
        for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tw = new T.Mesh(new T.BoxGeometry(.4, .8, .4), stone); tw.position.set(cx * s / 2, .4, cz * s / 2); grp.add(tw); }
        const keep = new T.Mesh(new T.BoxGeometry(s * .45, .5, s * .45), new T.MeshLambertMaterial({ map: P.wallTex('plaster') })); keep.position.y = .8; grp.add(keep);
        const rf = new T.Mesh(new T.ConeGeometry(s * .45, .45, 4), roof); rf.rotation.y = Math.PI / 4; rf.position.y = 1.27; grp.add(rf);
        const gate = new T.Mesh(new T.PlaneGeometry(.35, .38), new T.MeshLambertMaterial({ color: '#2a1e16' })); gate.position.set(0, .19, s / 2 + .01); grp.add(gate);
      } else if (pr.t === 'village') {
        for (const [cx, cz, s] of [[-.5, -.3, .7], [.45, .1, .6], [-.1, .55, .55]]) {
          const h = new T.Mesh(new T.BoxGeometry(s, s * .6, s), new T.MeshLambertMaterial({ map: P.wallTex('plaster') })); h.position.set(cx, s * .3, cz); grp.add(h);
          const rf = new T.Mesh(new T.ConeGeometry(s * .78, s * .5, 4), new T.MeshLambertMaterial({ map: P.roofTex('thatch') })); rf.rotation.y = Math.PI / 4; rf.position.set(cx, s * .6 + s * .25, cz); grp.add(rf);
        }
      } else {
        const h = new T.Mesh(new T.BoxGeometry(.8, .45, .7), new T.MeshLambertMaterial({ map: P.wallTex('log') })); h.position.y = .22; grp.add(h);
        const rf = new T.Mesh(new T.ConeGeometry(.65, .45, 4), new T.MeshLambertMaterial({ map: P.roofTex('thatch') })); rf.rotation.y = Math.PI / 4; rf.position.y = .67; grp.add(rf);
      }
      grp.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
      grp.position.set(pr.x + .5, hb, pr.y + .5);
      scene.add(grp);
    } else if (pr.t === 'gate') {
      // 城門樓：跨在牆上
      const w = pr.w || 3, grp = new T.Group();
      const stone = new T.MeshLambertMaterial({ map: P.wallTex('citywall') });
      for (const sx of [0, w - 1]) { const p = new T.Mesh(new T.BoxGeometry(1, 1.5, 1.2), stone); p.position.set(sx + .5, .75, .5); grp.add(p); }
      const lintel = new T.Mesh(new T.BoxGeometry(w, .3, 1.2), stone); lintel.position.set(w / 2, 1.5, .5); grp.add(lintel);
      const cap = new T.Mesh(new T.BoxGeometry(w + .3, .12, 1.4), new T.MeshLambertMaterial({ map: P.roofTex(pr.roof || 'tile') })); cap.position.set(w / 2, 1.71, .5); grp.add(cap);
      grp.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      grp.position.set(pr.x, hb, pr.y); scene.add(grp);
    } else if (pr.t === 'ship') {
      // 戰船：船身、甲板、桅杆、帆（顏色壓暗）。rot：0＝船頭朝東；burn：燒焦的船；chain：船尾有鐵鍊
      const len = pr.len || 4, wid = pr.wid || 1.3, grp = new T.Group();
      const wood = new T.MeshLambertMaterial({ map: P.tileTex('wood', 0), color: pr.burn ? '#4a3a30' : '#a08a70' }), dark = new T.MeshLambertMaterial({ color: pr.burn ? '#2a2420' : '#4a3626' });
      const hull = new T.Mesh(new T.BoxGeometry(len, .5, wid), wood); hull.position.y = .05; grp.add(hull);
      const bow = new T.Mesh(new T.CylinderGeometry(0, wid * .5, .9, 4, 1), wood); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .72); bow.position.set(len / 2 + .42, .08, 0); grp.add(bow);
      const rail = new T.Mesh(new T.BoxGeometry(len, .14, wid + .08), dark); rail.position.y = .34; grp.add(rail);
      const deck = new T.Mesh(new T.BoxGeometry(len - .2, .06, wid - .16), new T.MeshLambertMaterial({ map: P.tileTex('wood', 1), color: pr.burn ? '#3a302a' : '#b8a080' })); deck.position.y = .38; grp.add(deck);
      if (len >= 3) { const cab = new T.Mesh(new T.BoxGeometry(len * .3, .55, wid * .7), new T.MeshLambertMaterial({ map: P.wallTex('log'), color: pr.burn ? '#3a302a' : '#fff' })); cab.position.set(-len * .28, .66, 0); grp.add(cab);
        const cr = new T.Mesh(new T.BoxGeometry(len * .34, .08, wid * .8), dark); cr.position.set(-len * .28, .97, 0); grp.add(cr); }
      const mastH = pr.burn ? 1.4 : 2.6, mast = new T.Mesh(new T.CylinderGeometry(.05, .06, mastH, 6), dark); mast.position.set(len * .08, .38 + mastH / 2, 0); grp.add(mast);
      if (!pr.burn) { const sail = new T.Mesh(new T.PlaneGeometry(.08, 1.6), new T.MeshLambertMaterial({ color: pr.sail || '#8a7c62', side: T.DoubleSide }));
        const sg = new T.Mesh(new T.BoxGeometry(.06, 1.5, wid * 1.05), new T.MeshLambertMaterial({ color: pr.sail || '#8a7c62' })); sg.position.set(len * .08 + .06, 1.65, 0); grp.add(sg); void sail;
        for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.BoxGeometry(.07, .03, wid * 1.08), dark); b.position.set(len * .08 + .07, 1.0 + k * .42, 0); grp.add(b); }
        if (pr.flag) { const fl = new T.Mesh(new T.BoxGeometry(.03, .3, .45), new T.MeshLambertMaterial({ color: pr.flag })); fl.position.set(len * .08, .38 + mastH + .1, .22); grp.add(fl); } }
      if (pr.straw) for (let k = 0; k < 7; k++) { const s = new T.Mesh(new T.CylinderGeometry(.16, .2, .55, 6), new T.MeshLambertMaterial({ color: k % 2 ? '#8a7a48' : '#9a8a54' })); s.position.set(-len / 2 + .5 + k * (len - 1) / 6, .55, (k % 2 ? 1 : -1) * wid * .38); grp.add(s); }
      if (pr.chain) { const ch = new T.Mesh(new T.BoxGeometry(.9, .06, .06), new T.MeshLambertMaterial({ color: '#3a3a3c' })); ch.position.set(-len / 2 - .45, .3, 0); grp.add(ch); }
      grp.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
      grp.rotation.y = -(pr.rot || 0) * Math.PI / 2;
      grp.position.set(pr.x + .5, -.25, pr.y + .5); scene.add(grp);
    } else if (pr.t === 'npcmark') {
      // 無
    }
  };

  // ───────── 粒子：螢火、落葉、塵埃、火星、雪 ─────────
  Wd.particles = function (scene, map, L) {
    const kind = L.parts; if (!kind) return null;
    const N = kind === 'snow' ? 260 : kind === 'embers' ? 140 : 90;
    const pos = new Float32Array(N * 3), vel = [];
    const { c, g } = P.canvas(8, 8);
    const col = kind === 'fireflies' ? '#c8b060' : kind === 'petals' ? '#b08a8a' : kind === 'leaves' ? '#8a7a3e' : kind === 'embers' ? '#c87840' : kind === 'snow' ? '#c4c8cc' : '#a89c80';
    g.fillStyle = col; if (kind === 'fireflies' || kind === 'embers') { g.globalAlpha = .4; g.fillRect(1, 1, 6, 6); g.globalAlpha = 1; g.fillRect(3, 3, 2, 2); } else g.fillRect(2, 3, 4, 2);
    const tex = new T.CanvasTexture(c); tex.magFilter = T.NearestFilter;
    const glow = kind === 'fireflies' || kind === 'embers';
    const mat = new T.PointsMaterial({ map: tex, size: glow ? .22 : .16, transparent: true, depthWrite: false, opacity: glow ? .85 : .8, blending: glow ? T.AdditiveBlending : T.NormalBlending });
    for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * 30 - 15; pos[i * 3 + 1] = Math.random() * 4; pos[i * 3 + 2] = Math.random() * 24 - 12; vel.push(Math.random() * 6.28); }
    const geom = new T.BufferGeometry(); geom.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geom, mat); scene.add(pts);
    return {
      update(dt, tgt) {
        pts.position.set(tgt.x, 0, tgt.z);
        const t = WL.core.time;
        for (let i = 0; i < N; i++) {
          const ph = vel[i];
          if (kind === 'fireflies') { pos[i * 3] += Math.sin(t * .7 + ph) * dt * .4; pos[i * 3 + 1] = .5 + Math.sin(t * .5 + ph * 3) * .6 + 1; pos[i * 3 + 2] += Math.cos(t * .6 + ph) * dt * .4; }
          else if (kind === 'embers') { pos[i * 3 + 1] += dt * (.6 + (ph % 1)); pos[i * 3] += Math.sin(t + ph) * dt * .3; if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = 0; }
          else if (kind === 'snow') { pos[i * 3 + 1] -= dt * .6; pos[i * 3] += Math.sin(t + ph) * dt * .2; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 5; }
          else { pos[i * 3 + 1] -= dt * .35; pos[i * 3] += (Math.sin(t * .8 + ph) * .5 + .4) * dt; if (pos[i * 3 + 1] < 0) { pos[i * 3 + 1] = 4.5; pos[i * 3] = Math.random() * 30 - 15; } }
          if (pos[i * 3] > 15) pos[i * 3] -= 30; if (pos[i * 3] < -15) pos[i * 3] += 30;
        }
        geom.attributes.position.needsUpdate = true;
      },
    };
  };
})();
