// 戰鬥：兵力即血量、回合制下令、策略與特效、HD-2D 立體戰場
(function () {
  const WL = window.WL; const T = THREE; const C = WL.core, Wd = WL.world, P = WL.pix, G = WL.G, D = WL.data, U = WL.ui;
  const B = WL.battle = {};
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sleep = s => C.wait(s);

  const TERRAIN = {
    grass: { g: 'grass', g2: 'grass2', back: ['pine', 'tree', 'pine', 'bush', 'rock'], sky: '#9cb2b8', fog: '#a8b8b8' },
    forest: { g: 'grass2', g2: 'grass', back: ['pine', 'pine', 'tree', 'bamboo', 'bush'], sky: '#8aa0a0', fog: '#90a49c' },
    road: { g: 'road', g2: 'dirt', back: ['tree', 'rock', 'bush', 'pine'], sky: '#a4b4b8', fog: '#b0b8b4' },
    valley: { g: 'dirt', g2: 'grass2', back: ['rock', 'pine', 'reed', 'rock', 'bush'], sky: '#b0a088', fog: '#a89880', cliff: 1 },
    town: { g: 'stone', g2: 'road', back: ['barrel', 'crate', 'lantern', 'tree'], sky: '#a0a8b0', fog: '#a8acb0' },
    night: { g: 'dirt', g2: 'road', back: ['tent', 'banner', 'firepit', 'pine'], sky: '#1c2230', fog: '#262c3a', night: 1 },
    fire: { g: 'dirt', g2: 'mud', back: ['barrel', 'crate', 'lantern', 'tree'], sky: '#3a2420', fog: '#4a2c22', night: 1, embers: 1 },
    field: { g: 'farm', g2: 'grass', back: ['willow', 'tree', 'reed', 'bush'], sky: '#b8b0a0', fog: '#b4aa98' },
    bridge: { g: 'dirt', g2: 'grass', back: ['willow', 'reed', 'rock', 'pine'], sky: '#9aa8b0', fog: '#a0aab0', river: 1 },
    shore: { g: 'sand', g2: 'grass', back: ['reed', 'willow', 'reed', 'rock'], sky: '#a8b4b8', fog: '#b0b8b8', river: 1 },
    river: { g: 'wood', g2: 'wood', back: ['banner', 'reed', 'barrel', 'crate'], sky: '#8e9ca4', fog: '#98a4aa', river: 1 },
    mist: { g: 'wood', g2: 'wood', back: ['reed', 'reed', 'banner'], sky: '#a4aaa8', fog: '#a8aeac', river: 1, mist: 1 },
    fleet: { g: 'wood', g2: 'mud', back: ['banner', 'barrel', 'crate', 'firepit'], sky: '#3a2420', fog: '#4a2c22', night: 1, embers: 1, river: 1 },
    marsh: { g: 'mud', g2: 'marsh', back: ['reed', 'willow', 'reed', 'bush'], sky: '#8c948e', fog: '#949a94' },
  };

  function buildStage(tn) {
    const tr = TERRAIN[tn] || TERRAIN.grass;
    const scene = new T.Scene();
    scene.background = new T.Color(tr.sky); scene.fog = new T.Fog(tr.fog, tr.mist ? 12 : 14, tr.mist ? 30 : 34);
    scene.add(new T.HemisphereLight(tr.embers ? '#d0a080' : tr.night ? '#8a98b0' : '#c8d4d8', tr.embers ? '#4a2a1a' : '#4a4036', tr.embers ? .8 : tr.night ? .62 : .62));
    const sun = new T.DirectionalLight(tr.embers ? '#f0a070' : tr.night ? '#9aa8c8' : '#ffe6c0', tr.embers ? .7 : tr.night ? .55 : .95);
    sun.position.set(-5, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.bias = -.0008;
    scene.add(sun); scene.add(sun.target);
    // 地面：一片拼貼
    const W = 30, H = 18, r = P.rng(P.hash(tn));
    const geoms = {};
    for (let z = -H / 2; z < H / 2; z++) for (let x = -W / 2; x < W / 2; x++) {
      const k = (r() < .25 ? tr.g2 : tr.g) + ':' + ((r() * 3) | 0);
      (geoms[k] = geoms[k] || []).push(x, z);
    }
    for (const k in geoms) {
      const [kind, v] = k.split(':'), pos = [], uv = [], nor = [], arr = geoms[k];
      for (let i = 0; i < arr.length; i += 2) { const x = arr[i], z = arr[i + 1]; pos.push(x, 0, z, x, 0, z + 1, x + 1, 0, z + 1, x, 0, z, x + 1, 0, z + 1, x + 1, 0, z); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); for (let j = 0; j < 6; j++) nor.push(0, 1, 0); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: P.tileTex(kind, +v) })); m.receiveShadow = true; scene.add(m);
    }
    // 背景道具：後排 + 兩側
    for (let i = 0; i < 26; i++) {
      const kind = tr.back[(r() * tr.back.length) | 0];
      const back = i < 18;
      const x = back ? -13 + i * 1.5 + rnd(-.4, .4) : (i % 2 ? -1 : 1) * rnd(9.5, 13);
      const z = back ? rnd(-7.5, -4.6) : rnd(-4, 5);
      const m = Wd.bill(P.prop(kind, i % 4), kind === 'pine' || kind === 'tree' ? 1.25 : 1);
      m.position.set(x, 0, z); scene.add(m);
    }
    if (tr.cliff) { // 山谷兩側斷崖
      for (const s of [-1, 1]) {
        const tex = P.tileTex('cliff', 0).clone(); tex.repeat.set(30, 3); tex.needsUpdate = true;
        const m = new T.Mesh(new T.BoxGeometry(30, 3, 2), new T.MeshLambertMaterial({ map: tex })); m.position.set(0, 1.5, s < 0 ? -8.5 : 9.5); m.receiveShadow = m.castShadow = true; if (s < 0) scene.add(m);
      }
    }
    if (tr.river) {
      const wt = P.waterTex(false); wt.repeat.set(30, 3);
      const m = new T.Mesh(new T.PlaneGeometry(30, 3), new T.MeshLambertMaterial({ map: wt })); m.rotation.x = -Math.PI / 2; m.position.set(0, .02, -6); scene.add(m);
      scene.userData.water = wt;
    }
    const pls = [];
    if (tr.night) for (const [x, z] of [[-8, -5], [8, -5], [0, -6]]) { const pl = new T.PointLight(tr.embers ? '#d06a3a' : '#e09050', tr.embers ? 2.2 : 1.4, 12, 1.5); pl.position.set(x, 1.5, z); scene.add(pl); pls.push(pl); }
    const parts = tr.embers ? Wd.particles(scene, {}, { parts: 'embers' }) : null;
    const cam = new T.PerspectiveCamera(30, 1, .5, 80);
    return { scene, sun, cam, parts, pls };
  }

  // ───── 單位 ─────
  const K = .5;   // 戰鬥中人物的大小（1 = 原本的大小）
  function makeUnit(side, def, idx, n) {
    const u = Object.assign({ side, idx, buff: { atk: 0, def: 0, agi: 0 }, confused: 0, defend: false }, def);
    u.actor = new Wd.Actor(def.look, { dir: side === 'p' ? 1 : 2, scale: (def.boss ? 1.45 : 1.3) * K });
    // 位置：我方在右，敵方在左；交錯兩列
    const col = idx % 2, row = idx;
    const zz = -3 + row * (n > 1 ? 5.2 / Math.max(1, n - 1) : 0) + (n === 1 ? 2.6 : 0);
    u.home = new T.Vector3(side === 'p' ? 3.4 + col * 1.1 : -3.4 - col * 1.1, 0, zz);
    u.actor.set(u.home.x, 0, u.home.z);
    // 小兵：站在武將後方
    u.squad = [];
    const sLook = side === 'p' ? D.LOOK.soldier : (def.armyLook || D.LOOK.cao_s);
    for (let i = 0; i < 6; i++) {
      const s = new Wd.Actor(sLook, { dir: side === 'p' ? 1 : 2, scale: .72 * K });
      const ox = (side === 'p' ? 1 : -1) * (.55 + (i % 3) * .3), oz = -.18 + Math.floor(i / 3) * .3 + (i % 3) * .04;
      s.off = new T.Vector3(ox, 0, oz); s.set(u.home.x + ox, 0, u.home.z + oz);
      u.squad.push(s);
    }
    return u;
  }
  function squadVisible(u) {
    const n = u.troops <= 0 ? 0 : Math.ceil(u.troops / u.maxT * 6);
    u.squad.forEach((s, i) => s.group.visible = i < n);
  }

  // ───── 主流程 ─────
  B.run = async function (enemyIds, opt) {
    opt = opt || {};
    const prevScene = C.scene, prevCam = C.camera, prevMode = WL.mode, prevMusic = WL.sfx.current();
    const snap = opt.story ? JSON.stringify({ mem: G.mem, items: G.items, tp: G.tp, gold: G.gold }) : null;
    WL.sfx.drum();
    await C.fadeOut(.25, '#000');
    for (;;) {
      const res = await fight(enemyIds, opt);
      if (res === 'lose' && opt.story) {
        await C.fadeOut(.4);
        B.losses = (B.losses || 0) + 1;
        const k = B.autoplay ? 0 : await U.choose('', '全軍潰敗……', ['重新挑戰（回到開戰前）', '讀取存檔']);
        if (k === 0) { Object.assign(G, JSON.parse(snap)); continue; }
        location.reload(); return 'lose';
      }
      if (res === 'lose') {
        await C.fadeOut(.4);
        await U.narr('全軍潰敗……眾將退回最近的城池重整。');
        G.healAll(); G.gold = Math.floor(G.gold / 2);
        const back = WL.maps[G.map].retreat || WL.maps[G.map].id;
        WL.mode = prevMode; WL.sfx.music(prevMusic);
        if (WL.maps[G.map].retreat) { const r = WL.maps[G.map].retreatPos; await WL.field.enter(back, r[0], r[1], 0); }
        else { C.view(prevScene, prevCam); await C.fadeIn(.4); }
        return 'lose';
      }
      // 回到野外
      await C.fadeOut(.3);
      U.hud('');
      C.view(prevScene, prevCam); WL.mode = prevMode;
      if (opt.music !== false) WL.sfx.music(prevMusic);
      if (!opt.keepDark) await C.fadeIn(.35);
      return res;
    }
  };

  async function fight(enemyIds, opt) {
    const st = buildStage(opt.terrain || 'grass');
    const scene = st.scene, cam = st.cam;
    const lvl = opt.lvl || 1;
    // 我方：前五位、兵力 > 0 的也上場（潰散的不上）
    const pIds = G.party.slice(0, 5);
    const units = [];
    pIds.forEach((id, i) => { const s = G.stats(id); const u = makeUnit('p', { id, name: s.name, look: s.look, s, troops: G.mem[id].troops, maxT: s.maxT }, i, pIds.length); units.push(u); });
    enemyIds.forEach((eid, i) => {
      const e = D.ENEMIES[eid], k = 1 + (lvl - 1) * .14, sk = Math.floor((lvl - 1) * 1.5);
      const name = e.name + (enemyIds.filter(x => x === eid).length > 1 ? '甲乙丙丁戊'[enemyIds.slice(0, i).filter(x => x === eid).length] : '');
      const troops = Math.round(e.troops * k * (opt.hp || 1));
      const s = { str: e.str + sk, int: e.int + sk, lead: e.lead + sk, agi: e.agi + sk, lvl };
      units.push(makeUnit('e', { id: eid, name, look: e.look, s, troops, maxT: troops, e, boss: e.boss, armyLook: e.army ? D.LOOK[e.army] : e.boss ? D.LOOK.cao_s : e.look }, i, enemyIds.length));
    });
    for (const u of units) u.startT = u.troops;
    for (const u of units) { scene.add(u.actor.group); for (const s of u.squad) scene.add(s.group); squadVisible(u); if (u.troops <= 0) downPose(u, true); }
    const fx = new FX(scene);
    C.view(scene, cam);
    let camT = 0; const camBase = new T.Vector3(0, 7.4, 16.5), look = new T.Vector3(0, .9, -.4);
    const camGoal = { x: 0, z: 0, zoom: 1 };
    cam.position.set(-6, 7, 14); cam.lookAt(look);
    HS.freeze = 0; HS.amp = 0;
    const mode = { update(dt) {
      camT += dt;
      const z = camGoal.zoom;
      // 窄螢幕：保持水平視角不變（加大垂直視角），兩邊的人都看得到
      const fov = Math.min(70, 2 * Math.atan(Math.tan(15 * Math.PI / 180) * Math.max(1, 1.7 / (cam.aspect || 1.7))) * 180 / Math.PI);
      if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
      const tx = camGoal.x + Math.sin(camT * .25) * .4, tz = camGoal.z;
      cam.position.x += (tx * .6 + camBase.x - cam.position.x) * Math.min(1, dt * 2.5);
      cam.position.y += (camBase.y * z - cam.position.y) * Math.min(1, dt * 2.5);
      cam.position.z += (tz + camBase.z * z - cam.position.z) * Math.min(1, dt * 2.5);
      look.x += (camGoal.x - look.x) * Math.min(1, dt * 3); look.z += (camGoal.z - .4 - look.z) * Math.min(1, dt * 3);
      cam.lookAt(look);
      if (HS.amp > .002) { cam.position.x += (Math.random() - .5) * HS.amp; cam.position.y += (Math.random() - .5) * HS.amp * .7; HS.amp *= Math.exp(-dt * 9); }
      // 頓點：命中的瞬間，人物與特效都停住一下
      if (HS.freeze > 0) { HS.freeze -= dt; dt = 0; }
      C.post.focus = cam.position.distanceTo(look); C.post.range = 3.2; C.post.maxBlur = 5;
      for (const u of units) { u.actor.update(dt, u.walking); if (u.alive !== false) for (const s of u.squad) s.update(dt, u.walking); }
      fx.update(dt);
      if (st.parts) st.parts.update(dt, { x: 0, z: 0 });
      if (scene.userData.water) scene.userData.water.offset.x += dt * .05;
      st.sun.target.position.set(0, 0, 0);
      labels(units, cam);
    } };
    WL.mode = mode;
    WL.sfx.music(opt.boss ? 'boss' : opt.musicName || 'battle');
    C.post.warm = TERRAIN[opt.terrain] && TERRAIN[opt.terrain].embers ? 1.3 : TERRAIN[opt.terrain] && TERRAIN[opt.terrain].night ? .5 : 1; C.post.bloom = .55;
    buildHud(units);
    await C.fadeIn(.4);
    if (opt.intro) for (const l of opt.intro) await U.say(l[0], l[1], l[2]);
    else await msg(enemyIds.length > 1 ? '敵軍出現！' : D.ENEMIES[enemyIds[0]].name + ' 出現！');
    if (!opt.intro && !opt.story && WL.sage) { try { await WL.sage.battleStart(enemyIds, pIds); } catch (e) { /* 台詞出錯不影響戰鬥 */ } }

    const party = () => units.filter(u => u.side === 'p'), foes = () => units.filter(u => u.side === 'e');
    const alive = arr => arr.filter(u => u.troops > 0);
    let round = 0, result = null;
    // 自動：選一次之後每回合都自動，按任意鍵或點一下畫面就交回手動
    let autoOn = !!B.autoOn;
    const autoTag = U.el('div', 'autotag', '⚔ 自動作戰中（按任意鍵切回手動）');
    const adv0 = U.autoAdv;
    const autoOff = e => { if (e && e.isTrusted === false) return; if (autoOn) { autoOn = false; B.autoOn = false; autoTag.remove(); U.autoAdv = adv0; } };
    const autoClean = () => { window.removeEventListener('keydown', autoOff); window.removeEventListener('pointerdown', autoOff); autoTag.remove(); U.autoAdv = adv0; };
    window.addEventListener('keydown', autoOff); window.addEventListener('pointerdown', autoOff);
    while (!result) {
      round++;
      if (WL.tales) WL.tales.inBattle(round, pIds);
      // ── 下令 ──
      const acts = [];
      if (autoOn && !autoTag.isConnected) document.getElementById('ui').appendChild(autoTag);
      let cmd = B.autoplay || autoOn ? 3 : await U.list([{ label: '作戰', sub: '逐一對武將下令' }, { label: '總攻', sub: '全員攻擊最弱的敵人' }, { label: '撤退', sub: opt.story ? '劇情戰不能撤退' : '嘗試脫離戰場', disabled: !!opt.story }, { label: '自動', sub: '交給軍師的副官代為指揮（會使用策略與道具），之後每回合都自動，直到按任意鍵' }], { cls: 'bcmd', info: 1, noCancel: true });
      if (cmd === 3 && !B.autoplay && !autoOn) { autoOn = true; U.autoAdv = true; document.getElementById('ui').appendChild(autoTag); }
      if (cmd === 3) {
        for (const a of autoPlan(alive(party()), alive(foes()), party())) acts.push(a);
      } else if (cmd === 2) {
        const pa = alive(party()), fa = alive(foes());
        const ch = .45 + (avg(pa, 'agi') - avg(fa, 'agi')) / 120;
        if (Math.random() < ch) { await msg('全軍撤退！'); autoClean(); sync(units); fx.dispose(); return 'run'; }
        await msg('撤退失敗！');
      } else if (cmd === 1) {
        for (const u of alive(party())) acts.push({ u, kind: 'atk', t: null });
      } else {
        const pa = alive(party());
        for (let i = 0; i < pa.length; i++) {
          const u = pa[i];
          if (u.confused > 0) { acts.push({ u, kind: 'confused' }); continue; }
          highlight(u);
          const tacs = G.tactics(u.id);
          const opts = [{ label: '攻擊' }, { label: '策略', disabled: !tacs.length, sub: tacs.length ? '' : '這位武將不會策略' }, { label: '道具', disabled: !Object.keys(G.items).some(k => D.ITEMS[k].use) }, { label: '防禦', sub: '本回合受到的傷害減半' }];
          const k = await U.list(opts, { title: u.name, cls: 'bcmd', info: 1 });
          if (k < 0) { if (i > 0) { acts.pop(); i -= 2; } else i--; continue; }
          if (k === 0) { const t = await pickTarget(alive(foes()), 'e'); if (!t) { i--; continue; } acts.push({ u, kind: 'atk', t }); }
          else if (k === 1) {
            const kk = await U.list(tacs.map(id => ({ label: D.TACTICS[id].name, right: D.TACTICS[id].cost + ' 點', disabled: G.tp < D.TACTICS[id].cost || (D.TACTICS[id].fx === 'escape' && opt.story), sub: D.TACTICS[id].desc })), { title: `策略點 ${G.tp}`, cls: 'bcmd wide', info: 1 });
            if (kk < 0) { i--; continue; }
            const tid = tacs[kk], tc = D.TACTICS[tid];
            let t = null;
            if (tc.tgt === 'enemy') { t = await pickTarget(alive(foes()), 'e'); if (!t) { i--; continue; } }
            else if (tc.tgt === 'ally') { t = await pickTarget(party().filter(x => x.troops > 0), 'p'); if (!t) { i--; continue; } }
            G.tp -= tc.cost; // 下令時先扣
            acts.push({ u, kind: 'tac', tid, t, paid: tc.cost });
          } else if (k === 2) {
            const ids = Object.keys(G.items).filter(x => D.ITEMS[x].use && G.items[x] > 0);
            const kk = await U.list(ids.map(x => ({ label: D.ITEMS[x].name, right: '×' + G.items[x], sub: D.ITEMS[x].desc })), { title: '道具', cls: 'bcmd wide', info: 1 });
            if (kk < 0) { i--; continue; }
            const it = D.ITEMS[ids[kk]]; let t = null;
            if (it.use === 'heal') { t = await pickTarget(party().filter(x => x.troops > 0), 'p'); if (!t) { i--; continue; } }
            if (it.use === 'revive') { const dead = party().filter(x => x.troops <= 0); if (!dead.length) { i--; continue; } t = await pickTarget(dead, 'p'); if (!t) { i--; continue; } }
            G.addItem(ids[kk], -1);
            acts.push({ u, kind: 'item', item: ids[kk], t });
          } else if (k === 3) acts.push({ u, kind: 'def' });
        }
        highlight(null);
      }
      if (cmd === 2) { /* 撤退失敗：敵方照常行動 */ }
      // ── 敵方 AI ──
      for (const e of alive(foes())) {
        if (e.confused > 0) { acts.push({ u: e, kind: 'confused' }); continue; }
        const ed = e.e;
        if (ed.tac && Math.random() < (ed.tacP || .2)) {
          const tid = ed.tac[(Math.random() * ed.tac.length) | 0], tc = D.TACTICS[tid];
          let t = null;
          if (tc.tgt === 'enemy') t = pickWeak(alive(party()));
          if (tc.tgt === 'ally') { const hurt = alive(foes()).sort((a, b) => a.troops / a.maxT - b.troops / b.maxT)[0]; if (hurt.troops / hurt.maxT > .7) { acts.push({ u: e, kind: 'atk', t: pickWeak(alive(party())) }); continue; } t = hurt; }
          acts.push({ u: e, kind: 'tac', tid, t });
        } else acts.push({ u: e, kind: 'atk', t: Math.random() < .6 ? pickWeak(alive(party())) : rndOf(alive(party())) });
      }
      // ── 依速度排序執行 ──
      const fm = D.FORMS[G.form];
      for (const a of acts) a.sp = a.u.s.agi * (a.u.buff.agi > 0 ? 1.3 : 1) * (a.u.side === 'p' ? fm.agi : 1) * rnd(.8, 1.2) + (a.kind === 'def' ? 999 : 0);
      acts.sort((a, b) => b.sp - a.sp);
      for (const u of units) u.defend = false;
      for (const a of acts) if (a.kind === 'def') a.u.defend = true;
      for (const a of acts) {
        if (a.u.troops <= 0) { if (a.paid) G.tp += a.paid; continue; }
        if (alive(foes()).length === 0 || alive(party()).length === 0) break;
        const r = await doAct(a, units, fx, opt, camGoal);
        if (r === 'escape') { autoClean(); sync(units); fx.dispose(); return 'run'; }
      }
      for (const u of units) if (u.troops <= 0 && u.alive !== false) downPose(u);
      // 回合結束：狀態遞減
      for (const u of units) { for (const k in u.buff) if (u.buff[k] > 0) u.buff[k]--; if (u.confused > 0) u.confused--; }
      refreshHud(units);
      if (!alive(foes()).length) result = 'win';
      else if (!alive(party()).length) result = 'lose';
      else if (opt.survive && round >= opt.survive) result = 'win';   // 撐過幾回合就算贏（草船借箭）
    }
    autoClean();
    B.lastLost = units.filter(u => u.side === 'p').reduce((s, u) => s + Math.max(0, (u.startT || 0) - u.troops), 0);
    sync(units);
    B.log = B.log || []; B.log.push({ foes: enemyIds.join(','), result, round, party: units.filter(u => u.side === 'p').map(u => u.id + ':' + Math.round(u.troops) + '/' + u.maxT).join(' ') });
    if (result === 'win') await victory(units, opt);
    else await msg('我軍潰敗了……');
    fx.dispose();
    return result;

    function msg(t) { return U.say(null, t, null, { narr: 1 }); }
  }
  // 自動指揮：軍師挑最划算的策略，主公治療，其餘攻擊最弱的敵人
  function autoPlan(pa, fa, all) {
    const acts = [];
    const weakest = () => fa.slice().sort((a, b) => a.troops - b.troops)[0];
    let healPlanned = false;
    for (const u of pa) {
      if (u.confused > 0) { acts.push({ u, kind: 'confused' }); continue; }
      const tacs = G.tactics(u.id).filter(k => G.tp >= D.TACTICS[k].cost);
      const hurt = pa.filter(x => x.troops / x.maxT < .45).sort((a, b) => a.troops / a.maxT - b.troops / b.maxT);
      const healT = tacs.find(k => k === 'mend' && hurt.length >= 2) || tacs.find(k => k === 'heal');
      if (!healPlanned && hurt.length && healT) { G.tp -= D.TACTICS[healT].cost; acts.push({ u, kind: 'tac', tid: healT, t: hurt[0], paid: D.TACTICS[healT].cost }); healPlanned = true; continue; }
      if (!healPlanned && hurt.length && G.items.salve2 && u.id !== 'zhuge') { G.addItem('salve2', -1); acts.push({ u, kind: 'item', item: 'salve2', t: hurt[0] }); healPlanned = true; continue; }
      const dmgT = ['flood', 'blaze', 'ambush', 'rock', 'fire'].filter(k => tacs.includes(k));
      const pick = fa.length >= 3 ? dmgT.find(k => D.TACTICS[k].tgt === 'enemies') || dmgT[0] : dmgT.find(k => D.TACTICS[k].tgt === 'enemy') || dmgT[0];
      if (pick && (u.id === 'zhuge' || u.s.int > 80)) { G.tp -= D.TACTICS[pick].cost; acts.push({ u, kind: 'tac', tid: pick, t: weakest(), paid: D.TACTICS[pick].cost }); continue; }
      acts.push({ u, kind: 'atk', t: weakest() });
    }
    return acts;
  }
  function avg(arr, k) { return arr.reduce((s, u) => s + u.s[k], 0) / Math.max(1, arr.length); }
  function rndOf(a) { return a[(Math.random() * a.length) | 0]; }
  function pickWeak(a) { return a.slice().sort((x, y) => x.troops - y.troops)[0]; }

  function sync(units) {
    for (const u of units) if (u.side === 'p') G.mem[u.id].troops = Math.max(0, Math.round(u.troops));
  }

  async function victory(units, opt) {
    const foes = units.filter(u => u.side === 'e');
    let exp = 0, gold = 0;
    for (const f of foes) { const k = 1 + ((opt.lvl || 1) - 1) * .25; exp += Math.round(f.e.exp * k); gold += Math.round(f.e.gold * k); }
    G.gold += gold;
    WL.sfx.music(null); WL.sfx.win();
    const ids = units.filter(u => u.side === 'p' && u.troops > 0).map(u => u.id);
    if (!opt.story && WL.sage) { try { await WL.sage.battleWin(ids); } catch (e) { /* 略過 */ } }
    if (WL.tales) { try { await WL.tales.afterBattle(ids); } catch (e) { /* 略過 */ } }
    await U.say(null, `勝利！　每位武將獲得經驗 ${exp}，軍資 ${gold} 金。`, null, { narr: 1 });
    const ups = G.gainExp(ids, exp);
    for (const up of ups) {
      WL.sfx.lvl();
      await U.say(null, `${D.HEROES[up.id].name} 升到 ${up.lvl} 級！兵力上限提升為 ${G.maxT(up.id)}。` + (up.newT.length ? `\n學會了新策略：${up.newT.join('、')}` : ''), null, { narr: 1 });
      if (up.id === 'zhuge' && up.lvl === 12) await U.say(null, '孔明領悟了「八陣圖」！可在陣形選單中使用。', null, { narr: 1 });
    }
    // 掉寶
    if (opt.drop) { G.addItem(opt.drop, 1); await U.say(null, `得到「${D.ITEMS[opt.drop].name}」。`, null, { narr: 1 }); }
    else if (Math.random() < .18) { const it = Math.random() < .7 ? 'salve' : 'salve2'; G.addItem(it); await U.say(null, `敵軍遺留了「${D.ITEMS[it].name}」。`, null, { narr: 1 }); }
  }

  // ───── 計算 ─────
  B.attackDmg = function (a, t) {
    const fmA = a.side === 'p' ? D.FORMS[G.form] : { atk: 1 }, fmD = t.side === 'p' ? D.FORMS[G.form] : { def: 1 };
    const base = a.s.str * 2.1 + (a.s.lvl || 1) * 4;
    const troopK = .5 + Math.sqrt(Math.max(1, a.troops)) / 42;
    const defK = 100 / (100 + t.s.lead * .85 * fmD.def * (t.buff.def > 0 ? 1.35 : 1));
    let d = base * troopK * defK * fmA.atk * (a.buff.atk > 0 ? 1.3 : 1) * rnd(.86, 1.14);
    if (t.defend) d *= .5;
    return d;
  };
  B.tacDmg = function (a, t, tc) {
    const fm = a.side === 'p' ? D.FORMS[G.form] : { tac: 1 };
    const base = a.s.int * 2.6 * (tc.pow || 1) * (.7 + (a.s.lvl || 1) * .05);
    let d = base * (100 / (100 + t.s.int * .55)) * fm.tac * rnd(.9, 1.1);
    if (tc.fx === 'ambush') d = (a.s.int * 1.6 + 60) * tc.pow * (.7 + (a.s.lvl || 1) * .05) * rnd(.9, 1.1) * (100 / (100 + t.s.lead * .5));
    if (t.defend) d *= .7;
    return d;
  };

  async function doAct(a, units, fx, opt, camGoal) {
    const u = a.u, foesOf = x => units.filter(v => v.side !== x.side && v.troops > 0), friendsOf = x => units.filter(v => v.side === x.side && v.troops > 0);
    if (a.kind === 'def') return;
    if (a.kind === 'confused') {
      if (Math.random() < .55) { await U.say(null, `${u.name} 陷入混亂，無法行動！`, null, { narr: 1 }); return; }
      a.kind = 'atk'; a.t = null;
    }
    if (a.kind === 'atk') {
      let t = a.t; if (!t || t.troops <= 0) t = rndOf(foesOf(u)); if (!t) return;
      camGoal.x = (u.home.x + t.home.x) / 2 * .5; camGoal.zoom = .82;
      let d = B.attackDmg(u, t), crit = Math.random() < u.s.agi / 700 + (u.boss ? .02 : 0);
      if (crit) d *= 1.8;
      d = Math.max(1, Math.round(d));
      await strike(u, t, d, crit, fx, camGoal);
      camGoal.x = 0; camGoal.zoom = 1;
      return;
    }
    if (a.kind === 'item') {
      const it = D.ITEMS[a.item];
      if (it.use === 'tp') { G.tp = Math.min(G.tpMax(), G.tp + it.val); fx.text(u, '策略點 +' + it.val, '#9ab0c8'); WL.sfx.heal(); }
      else if (it.use === 'healall') { for (const v of friendsOf(u)) heal(v, it.val, fx); WL.sfx.heal(); }
      else if (it.use === 'revive') { const t = a.t; if (t && t.troops <= 0) { t.troops = Math.round(t.maxT * it.val); upPose(t); squadVisible(t); fx.text(t, '重整！', '#a8c090'); WL.sfx.heal(); } }
      else { const t = a.t && a.t.troops > 0 ? a.t : u; heal(t, it.val, fx); WL.sfx.heal(); }
      await U.say(null, `${u.name} 使用了「${it.name}」。`, null, { narr: 1 });
      refreshHud(units);
      return;
    }
    if (a.kind === 'tac') {
      const tc = D.TACTICS[a.tid];
      fx.cast(u); WL.sfx.buff();
      await U.say(null, `${u.name} 施展「${tc.name}」！`, null, { narr: 1 });
      if (tc.fx === 'escape') { await U.say(null, '全軍迅速撤離！', null, { narr: 1 }); return 'escape'; }
      let targets;
      if (tc.tgt === 'enemy') { let t = a.t; if (!t || t.troops <= 0) t = rndOf(foesOf(u)); targets = t ? [t] : []; }
      else if (tc.tgt === 'enemies') targets = foesOf(u);
      else if (tc.tgt === 'ally') { let t = a.t; if (!t || t.troops <= 0) t = pickWeak(friendsOf(u)); targets = [t]; }
      else targets = friendsOf(u);
      if (['fire', 'rock', 'water', 'ambush', 'arrow'].includes(tc.fx)) {
        camGoal.x = targets.length ? targets[0].home.x * .4 : 0; camGoal.zoom = .9;
        // 敵智力高時有機會看破
        for (const t of targets) {
          if (u.side === 'p' && t.e && t.e.boss && Math.random() < (t.s.int - u.s.int + 40) / 400) { fx.text(t, '看破！', '#a0a8b8'); continue; }
          fx[tc.fx === 'ambush' ? 'ambush' : tc.fx](t);
        }
        WL.sfx[tc.fx === 'arrow' ? 'hit' : tc.fx === 'ambush' ? 'crit' : tc.fx]();
        if (tc.fx === 'fire') C.flash(.25, .4);
        await sleep(.55);
        for (const t of targets) { if (fx.parried && fx.parried(t)) continue; await damage(t, Math.max(1, Math.round(B.tacDmg(u, t, tc))), fx, true); }
        await sleep(.25);
        camGoal.x = 0; camGoal.zoom = 1;
      } else if (tc.fx === 'heal') {
        for (const t of targets) { heal(t, Math.round(u.s.int * (tc.pow || 1) * 2.4 + (u.s.lvl || 1) * 10), fx); }
        WL.sfx.heal(); await sleep(.6);
      } else if (tc.fx === 'atk' || tc.fx === 'def' || tc.fx === 'agi') {
        for (const t of targets) { t.buff[tc.fx] = 3; fx.ring(t, tc.fx === 'atk' ? '#c89a5a' : tc.fx === 'def' ? '#8aa0b8' : '#9ab88a'); fx.text(t, { atk: '攻擊上升', def: '防禦上升', agi: '速度上升' }[tc.fx], '#c8b890', .2); }
        await sleep(.7);
      } else if (tc.fx === 'confuse') {
        const t = targets[0];
        if (t && Math.random() < .75 - (t.s.int - u.s.int) / 200) { t.confused = 2; fx.text(t, '混亂', '#b0a0c8'); fx.ring(t, '#8a7aa0'); }
        else if (t) fx.text(t, '無效', '#a0a8b8');
        await sleep(.7);
      }
      refreshHud(units);
    }
  }
  function heal(t, v, fx) { const before = t.troops; t.troops = Math.min(t.maxT, t.troops + v); fx.text(t, '+' + Math.round(t.troops - before), '#a8c890'); fx.sparkle(t); squadVisible(t); }
  async function damage(t, d, fx, magic, quick) {
    t.troops = Math.max(0, t.troops - d);
    fx.text(t, String(d), t.side === 'p' ? '#d89070' : '#e8d8b0');
    shake(t);
    squadVisible(t); refreshHud();
    if (quick) return;
    await sleep(.35);
    if (t.troops <= 0) {
      downPose(t);
      await U.say(null, t.side === 'p' ? `${t.name} 的部隊潰散了！` : `${t.name} 潰敗！`, null, { narr: 1 });
    }
  }
  function downPose(u, instant) {
    u.alive = false;
    if (instant) { u.actor.mesh.rotation.z = (u.side === 'p' ? -1 : 1) * 1.4; u.actor.group.position.y = -.1; return; }
    C.tween(u.actor.mesh.rotation, 'z', (u.side === 'p' ? -1 : 1) * 1.4, .4);
    for (const s of u.squad) s.group.visible = false;
  }
  function upPose(u) { u.alive = true; u.actor.mesh.rotation.z = 0; u.actor.group.position.y = 0; }
  function shake(u) {
    const g = u.actor.group, x0 = u.home.x; let i = 0;
    const iv = setInterval(() => { g.position.x = x0 + (i % 2 ? .08 : -.08); if (++i > 6) { clearInterval(iv); g.position.x = x0; } }, 40);
    u.actor.mesh.material.emissive.set('#6a2a1a'); setTimeout(() => u.actor.mesh.material.emissive.set('#000'), 200);
  }
  async function lunge(u, t) {
    const g = u.actor.group, dir = t.home.x > u.home.x ? 1 : -1;
    const tx = t.home.x - dir * 1.3, tz = t.home.z;
    u.walking = true;
    await Promise.all([C.tween(g.position, 'x', tx, .28), C.tween(g.position, 'z', tz, .28)]);
    u.walking = false;
    // 小兵也衝一下
    u.squad.forEach(s => { C.tween(s.group.position, 'x', s.group.position.x + dir * .8, .15).then(() => C.tween(s.group.position, 'x', u.home.x + s.off.x, .25)); });
    await C.tween(g.position, 'y', .25, .08); await C.tween(g.position, 'y', 0, .08);
  }

  // ───── 普通攻擊的動作 ─────
  // 依兵器決定基本招式，名將另有專屬招式；每一擊命中時「頓」一下（hit-stop）＋鏡頭震動＋擊退
  const HS = { freeze: 0, amp: 0 };
  const MOVE_OF = { zhaoyun: 'combo', zhangfei: 'leap', guanyu: 'cleave', liubei: 'dual', zhuge: 'fan', ganning: 'combo', huanggai: 'cleave', zhouyu: 'slash', xuchu: 'leap', zhangliao: 'combo', xuhuang: 'cleave', shenlie: 'thrust' };
  const KIND_MOVE = { blade: 'slash', dual: 'dual', pole: 'thrust', heavy: 'cleave', bow: 'shoot', fan: 'fan', fist: 'jab' };
  function moveOf(u) {
    const id = u.id || '';
    if (MOVE_OF[id]) return MOVE_OF[id];
    return KIND_MOVE[P.atkKind(u.actor.look.weapon)] || 'jab';
  }
  const ease = { out: x => 1 - (1 - x) * (1 - x) * (1 - x), in: x => x * x * x, io: x => x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x) };
  function stop(sec, amp) { HS.freeze = Math.max(HS.freeze, sec); HS.amp = Math.max(HS.amp, amp); }
  function knock(t, dir, dist) {
    const g = t.actor.group, x0 = t.home.x;
    C.tween(g.position, 'x', x0 + dir * dist, .1, ease.out).then(() => C.tween(g.position, 'x', x0, .28, ease.io));
  }
  // 一擊命中：頓點、震動、閃白、擊退、數字
  async function impact(u, t, d, fx, o) {
    const dir = t.home.x > u.home.x ? 1 : -1;
    o = o || {};
    if (o.crit) { WL.sfx.crit(); C.flash(.4, .3); fx.text(t, '會心！', '#d8b060', .5); } else WL.sfx.hit();
    fx.slash(t); if (o.heavy || o.crit) fx.slash(t);
    if (o.arc) fx.swish(t, dir, o.arc);
    stop(o.stop || .09, o.shake || .12);
    t.actor.mesh.material.emissive.set('#7a3a22');
    await sleep(o.stop || .09);
    t.actor.mesh.material.emissive.set('#000');
    knock(t, dir, o.knock || .25);
    for (const s of t.squad) C.tween(s.group.position, 'x', s.group.position.x + dir * (o.knock || .25) * .6, .1, ease.out).then(() => C.tween(s.group.position, 'x', t.home.x + s.off.x, .3, ease.io));
    await damage(t, d, fx, false, true);
  }
  async function strike(u, t, d, crit, fx, camGoal) {
    const A = u.actor, g = A.group, dir = t.home.x > u.home.x ? 1 : -1, mv = moveOf(u);
    const near = t.home.x - dir * (mv === 'thrust' || mv === 'combo' ? 1.55 : 1.25);
    const sq = (sx, sy, dur) => Promise.all([C.tween(A.mesh.scale, 'x', sx, dur), C.tween(A.mesh.scale, 'y', sy, dur)]);
    const dash = async (x, dur, e) => { u.walking = false; await Promise.all([C.tween(g.position, 'x', x, dur, e || ease.out), C.tween(g.position, 'z', t.home.z, dur, e || ease.out)]); };
    const pose = k => { A.pose(k); if (A.atk) A.atk.scale.copy(A.mesh.scale); };
    const hold = s => sleep(s);
    const squadRush = () => u.squad.forEach(s => { C.tween(s.group.position, 'x', s.group.position.x + dir * .9, .14, ease.out).then(() => C.tween(s.group.position, 'x', u.home.x + s.off.x, .3)); });
    const split = n => { const a = []; let left = d; for (let i = 0; i < n; i++) { const v = i === n - 1 ? left : Math.max(1, Math.round(d * (i === n - 1 ? 1 : (n === 3 ? [.25, .3][i] : .45)))); a.push(v); left -= v; } return a; };
    A.dir = dir > 0 ? 2 : 1;
    try {
      if (mv === 'shoot' || mv === 'fan') {
        // 遠距離：原地出手
        pose(0); await sq(.94, 1.05, .1); await hold(mv === 'shoot' ? .28 : .2);
        pose(1); sq(1.05, .96, .06);
        if (mv === 'shoot') { await fx.arrowShot(u, t, .2); }
        else { fx.gust(u, t); await sleep(.22); }
        await impact(u, t, d, fx, { crit, stop: .08, shake: .08, knock: .2 });
        pose(2); await sq(1, 1, .12); await hold(.18);
      } else if (mv === 'leap') {
        // 張飛：蹲低蓄力 → 高高跳起 → 由上往下刺落，重頓
        pose(0); await sq(1.12, .84, .12); await hold(.12);
        sq(.92, 1.1, .1);
        const x0 = g.position.x, up = (async () => { await C.tween(g.position, 'y', 1.5, .2, ease.out); await C.tween(g.position, 'y', 0, .14, ease.in); })();
        await Promise.all([dash(near, .34, x => x), up]);
        pose(1); sq(1.15, .86, .05); squadRush();
        await impact(u, t, d, fx, { crit, heavy: 1, stop: .16, shake: .38, knock: .5, arc: 'down' });
        pose(2); await sq(1, 1, .14); await hold(.2);
      } else if (mv === 'cleave') {
        // 關羽：高舉大刀，停一拍，一刀劈下，最重的頓點
        pose(0); await sq(.96, 1.06, .14); A.mesh.material.emissive.set('#2a1e10'); await hold(.26); A.mesh.material.emissive.set('#000');
        await dash(near, .13, ease.in);
        pose(1); sq(1.12, .9, .05); squadRush();
        await impact(u, t, d, fx, { crit, heavy: 1, stop: .18, shake: .42, knock: .6, arc: 'down' });
        pose(2); await sq(1, 1, .16); await hold(.26);
      } else if (mv === 'combo') {
        // 趙雲：衝刺，連刺三槍，最後一槍最重
        pose(0); await hold(.1);
        await dash(near, .16, ease.out); squadRush();
        const hits = split(3);
        for (let i = 0; i < 3; i++) {
          pose(1); sq(1.08, .95, .04);
          await impact(u, t, hits[i], fx, { crit: crit && i === 2, heavy: i === 2, stop: i === 2 ? .14 : .05, shake: i === 2 ? .3 : .1, knock: i === 2 ? .45 : .12, arc: 'thrust' });
          if (i < 2) { pose(0); await sq(1, 1, .05); await hold(.05); }
        }
        pose(2); await sq(1, 1, .12); await hold(.18);
      } else if (mv === 'dual') {
        // 劉備：雙劍，左一劍右一劍
        pose(0); await hold(.12);
        await dash(near, .16); squadRush();
        const hits = split(2);
        pose(1); await impact(u, t, hits[0], fx, { stop: .07, shake: .12, knock: .15, arc: 'up' });
        pose(2); await hold(.06);
        pose(1); sq(1.08, .94, .04); await impact(u, t, hits[1], fx, { crit, stop: .12, shake: .22, knock: .35, arc: 'down' });
        pose(2); await sq(1, 1, .12); await hold(.18);
      } else {
        // slash／thrust／jab：蓄勢 → 突進 → 出手頓點 → 收勢
        const heavy = mv !== 'jab';
        pose(0); await sq(.95, 1.04, .1); await hold(mv === 'thrust' ? .16 : .12);
        await dash(near, mv === 'thrust' ? .12 : .15, ease.in);
        pose(1); sq(1.08, .94, .04); squadRush();
        await impact(u, t, d, fx, { crit, stop: heavy ? .11 : .07, shake: heavy ? .22 : .12, knock: mv === 'thrust' ? .4 : .3, arc: mv === 'thrust' ? 'thrust' : mv === 'slash' ? 'down' : null });
        pose(2); await sq(1, 1, .12); await hold(.18);
      }
    } finally {
      pose(null); A.mesh.scale.set(1, 1, 1);
    }
    if (mv !== 'shoot' && mv !== 'fan') await back(u);
    A.dir = u.side === 'p' ? 1 : 2; A.setFrame();
    if (t.troops <= 0) {
      downPose(t);
      await U.say(null, t.side === 'p' ? `${t.name} 的部隊潰散了！` : `${t.name} 潰敗！`, null, { narr: 1 });
    } else await sleep(.12);
  }
  async function back(u) {
    const g = u.actor.group; u.walking = true;
    await Promise.all([C.tween(g.position, 'x', u.home.x, .25), C.tween(g.position, 'z', u.home.z, .25)]);
    u.walking = false;
  }

  // ───── 目標選擇 ─────
  let hudUnits = [];
  async function pickTarget(list, side) {
    if (!list.length) return null;
    const k = await U.list(list.map(u => ({ label: u.name, right: `${Math.round(u.troops)}` })), { title: '目標', cls: 'bcmd target', onMove: i => highlight(list[i]) });
    highlight(null);
    return k < 0 ? null : list[k];
  }
  let marker = null;
  function highlight(u) {
    document.querySelectorAll('.ulabel').forEach(e => e.classList.remove('sel'));
    if (u && u.label) u.label.classList.add('sel');
  }

  // ───── HUD ─────
  function buildHud(units) {
    hudUnits = units;
    U.hud('<div id="bparty"></div><div id="blabels"></div>');
    const lab = document.getElementById('blabels');
    for (const u of units) { const d = U.el('div', 'ulabel ' + u.side); u.label = d; lab.appendChild(d); }
    refreshHud(units);
  }
  function refreshHud(units) {
    units = units || hudUnits;
    const bp = document.getElementById('bparty'); if (!bp) return;
    bp.innerHTML = `<div class="tp">策略點 ${G.tp}/${G.tpMax()}　${D.FORMS[G.form].name}</div>` + units.filter(u => u.side === 'p').map(u => `<div class="brow${u.troops <= 0 ? ' dead' : ''}"><b>${u.name}</b>${WL.field.bar(u.troops, u.maxT)}<span>${Math.round(u.troops)}</span>${stTags(u)}</div>`).join('');
    for (const u of units) if (u.label) u.label.innerHTML = `<b>${u.name}</b>${WL.field.bar(u.troops, u.maxT)}<small>${Math.round(u.troops)}</small>${stTags(u)}`;
  }
  function stTags(u) { let s = ''; if (u.buff.atk > 0) s += '<i class="tag a">攻</i>'; if (u.buff.def > 0) s += '<i class="tag d">防</i>'; if (u.buff.agi > 0) s += '<i class="tag g">速</i>'; if (u.confused > 0) s += '<i class="tag c">亂</i>'; return s; }
  const v3 = new T.Vector3();
  function labels(units, cam) {
    const w = window.innerWidth, h = window.innerHeight;
    for (const u of units) {
      if (!u.label) continue;
      v3.copy(u.actor.group.position); v3.y += (u.boss ? 3.2 : 2.7) * K - .25; v3.project(cam);
      u.label.style.left = ((v3.x + 1) / 2 * w) + 'px'; u.label.style.top = ((1 - v3.y) / 2 * h) + 'px';
      u.label.style.opacity = u.troops > 0 ? 1 : .35;
    }
  }

  // ───── 特效 ─────
  class FX {
    constructor(scene) { this.scene = scene; this.list = []; this.texts = []; }
    sprite(col, size, add) {
      const { c, g } = P.canvas(8, 8); g.fillStyle = col; g.globalAlpha = .5; g.fillRect(0, 0, 8, 8); g.globalAlpha = 1; g.fillRect(2, 2, 4, 4);
      const m = new T.Sprite(new T.SpriteMaterial({ map: P.tex(c), transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending }));
      m.scale.set(size, size, 1); this.scene.add(m); return m;
    }
    burst(pos, n, col, opt) {
      opt = opt || {};
      for (let i = 0; i < n; i++) {
        const s = this.sprite(col[(Math.random() * col.length) | 0], rnd(.15, .4) * (opt.size || 1), opt.add !== false);
        s.position.set(pos.x + rnd(-.6, .6) * (opt.spread || 1), pos.y + rnd(0, .6), pos.z + rnd(-.5, .5));
        this.list.push({ s, v: new T.Vector3(rnd(-.6, .6) * (opt.vx || 1), rnd(1, 2.6) * (opt.vy || 1), rnd(-.3, .3)), life: rnd(.5, 1.1) * (opt.life || 1), t: 0, g: opt.g || 0 });
      }
    }
    fire(t) {
      const p = t.actor.group.position;
      this.burst(p, 46, ['#c8602a', '#d88a3a', '#b04a28', '#e0a050'], { spread: 1.6 });
      const pl = new T.PointLight('#e07030', 3, 6); pl.position.set(p.x, 1, p.z + .5); this.scene.add(pl);
      this.list.push({ light: pl, life: .9, t: 0 });
    }
    rock(t) {
      const p = t.actor.group.position;
      for (let i = 0; i < 6; i++) {
        const m = Wd.bill(P.prop('rock', i % 4), .8); m.position.set(p.x + rnd(-1, 1), 6 + i * .6, p.z + rnd(-.6, .6)); this.scene.add(m);
        this.list.push({ s: m, v: new T.Vector3(0, -2, 0), life: 1.1, t: 0, g: -14, mesh: 1 });
      }
      setTimeout(() => { this.burst({ x: p.x, y: 0, z: p.z }, 24, ['#8a7a64', '#6a5e4c', '#a08e74'], { add: false, spread: 1.4, g: -6 }); C.flash(.15, .2); }, 420);
    }
    water(t) {
      const p = t.actor.group.position;
      this.burst(p, 50, ['#5a8a98', '#7aa0a8', '#4a7080'], { add: false, spread: 2, vx: 2.4, vy: .8, g: -3 });
    }
    arrow(t) {
      const p = t.actor.group.position;
      for (let i = 0; i < 8; i++) {
        const m = new T.Mesh(new T.BoxGeometry(.7, .04, .04), new T.MeshBasicMaterial({ color: '#4a3a2a' }));
        m.position.set(p.x + (p.x > 0 ? -6 : 6), 3 + rnd(0, 1), p.z + rnd(-.8, .8)); this.scene.add(m);
        const dur = .45 + i * .03, v = new T.Vector3((p.x - m.position.x) / dur, (1 - m.position.y) / dur, 0);
        m.rotation.z = Math.atan2(v.y, v.x);
        this.list.push({ s: m, v, life: dur, t: 0, mesh: 1 });
      }
    }
    ambush(t) {
      const p = t.actor.group.position;
      for (let i = 0; i < 5; i++) {
        const a = new Wd.Actor(D.LOOK.soldier, { dir: p.x > 0 ? 2 : 1, scale: .8 * K });
        a.set(p.x + (p.x > 0 ? -1 : 1) * rnd(1.5, 2.5), 0, p.z + rnd(-1.4, 1.4)); this.scene.add(a.group);
        a.group.position.y = -1.2; C.tween(a.group.position, 'y', 0, .2);
        this.list.push({ actor: a, life: .9, t: 0 });
      }
      setTimeout(() => this.slash(t), 300);
    }
    // 單枝箭從射手飛向目標
    arrowShot(u, t, dur) {
      const a = u.actor.group.position, b = t.actor.group.position;
      const m = new T.Mesh(new T.BoxGeometry(.55, .035, .035), new T.MeshBasicMaterial({ color: '#4a3a2a' }));
      m.position.set(a.x, .75, a.z); this.scene.add(m);
      const v = new T.Vector3((b.x - a.x) / dur, 0, (b.z - a.z) / dur); m.rotation.y = -Math.atan2(v.z, v.x);
      this.list.push({ s: m, v, life: dur, t: 0, mesh: 1 });
      return sleep(dur);
    }
    // 羽扇一揮：一道米灰色的風往前推
    gust(u, t) {
      const a = u.actor.group.position, b = t.actor.group.position, dir = b.x > a.x ? 1 : -1;
      for (let i = 0; i < 22; i++) {
        const s = this.sprite(['#b8b0a0', '#a09a8a', '#c4bca8'][i % 3], rnd(.12, .28), false);
        s.position.set(a.x + dir * rnd(.3, .9), rnd(.3, 1.3), a.z + rnd(-.4, .4));
        this.list.push({ s, v: new T.Vector3(dir * rnd(9, 14), rnd(-.4, .4), (b.z - a.z) * 4), life: rnd(.3, .45), t: 0 });
      }
    }
    // 刀光：命中時沿著揮刀方向劃出一道弧
    swish(t, dir, kind) {
      const p = t.actor.group.position, n = 9;
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), ang = kind === 'down' ? (-.9 + k * 1.8) : kind === 'thrust' ? 0 : (.9 - k * 1.8);
        const s = this.sprite(i % 2 ? '#bcb098' : '#a09478', .22 - Math.abs(k - .5) * .14, false);
        const r = kind === 'thrust' ? 0 : .7;
        s.position.set(p.x - dir * (kind === 'thrust' ? .9 - k * 1.4 : Math.cos(ang) * r * .4), .75 + Math.sin(ang) * r, p.z + .3);
        this.list.push({ s, v: new T.Vector3(dir * .6, 0, 0), life: .18 + k * .08, t: 0 });
      }
    }
    slash(t) { const p = t.actor.group.position; this.burst({ x: p.x, y: .6, z: p.z }, 12, ['#b0a080', '#8a7a60', '#9a6a50'], { spread: .5, vy: .6, life: .4, add: false }); }
    sparkle(t) { const p = t.actor.group.position; this.burst(p, 18, ['#9ab88a', '#b8c890', '#8aa880'], { vy: .7, spread: 1.2 }); }
    cast(u) { const p = u.actor.group.position; this.burst({ x: p.x, y: 1.5, z: p.z }, 14, ['#b8a070', '#9a8a60'], { vy: .5, spread: .6, life: .6 }); }
    ring(t, col) {
      const p = t.actor.group.position;
      const m = new T.Mesh(new T.RingGeometry(.5, .62, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(p.x, .05, p.z); this.scene.add(m);
      this.list.push({ s: m, ring: 1, life: .8, t: 0, mesh: 1 });
    }
    text(t, s, col, delay) {
      const d = U.el('div', 'dmg', s); d.style.color = col || '#e8d8b0'; document.getElementById('ui').appendChild(d);
      const p = t.actor.group.position.clone(); p.y += 1.9 * K; p.x += rnd(-.3, .3);
      this.texts.push({ d, p, t: -(delay || 0) });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const o = this.list[i]; o.t += dt;
        if (o.s) {
          if (o.v) { o.v.y += (o.g || 0) * dt; o.s.position.addScaledVector(o.v, dt); }
          if (o.ring) { const k = 1 + o.t * 2; o.s.scale.set(k, k, k); o.s.material.opacity = .7 * (1 - o.t / o.life); }
          else if (!o.mesh) o.s.material.opacity = 1 - o.t / o.life;
          if (o.mesh && o.s.position.y < 0 && !o.ring) o.s.position.y = 0;
        }
        if (o.light) o.light.intensity = 3 * (1 - o.t / o.life);
        if (o.t >= o.life) {
          if (o.s) { this.scene.remove(o.s); o.s.material.dispose(); }
          if (o.light) this.scene.remove(o.light);
          if (o.actor) this.scene.remove(o.actor.group);
          this.list.splice(i, 1);
        }
      }
      const cam = C.camera, w = window.innerWidth, h = window.innerHeight;
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const o = this.texts[i]; o.t += dt;
        if (o.t < 0) { o.d.style.opacity = 0; continue; }
        v3.copy(o.p); v3.y += o.t * .8; v3.project(cam);
        o.d.style.left = ((v3.x + 1) / 2 * w) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h) + 'px';
        o.d.style.opacity = Math.min(1, 2.4 - o.t * 2);
        if (o.t > 1.2) { o.d.remove(); this.texts.splice(i, 1); }
      }
    }
    dispose() { for (const o of this.texts) o.d.remove(); this.texts = []; }
  }
})();
