// 野外模式：格子移動、NPC、事件、出口、隨機遇敵、攝影機、野外選單
(function () {
  const WL = window.WL; const T = THREE; const C = WL.core, Wd = WL.world, G = WL.G, D = WL.data, U = WL.ui;
  const F = WL.field = {};
  const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // 下 左 右 上（與圖列一致）

  F.enter = async function (mapId, x, y, dir, opt) {
    opt = opt || {};
    const map = WL.maps[mapId];
    if (!map) throw new Error('no map ' + mapId);
    if (map.prep) map.prep(map);
    F.map = map; G.map = mapId; G.x = x; G.y = y; if (dir != null) G.dir = dir;
    if (F.world) disposeScene(F.world.scene);
    F.world = Wd.build(map);
    const sc = F.world.scene;
    // 主角：隊伍第一人（沒有隊伍時用 opt.lead）
    const leadId = opt.lead || map.lead || G.party[0] || 'zhuge';
    F.leadId = leadId;
    F.player = new Wd.Actor(D.HEROES[leadId] ? D.HEROES[leadId].look : D.LOOK[leadId], { dir: G.dir, scale: map.actorScale });
    sc.add(F.player.group);
    F.pos = { x, y, fx: x, fy: y, moving: false, t: 0, from: null, to: null };
    placeActor(F.player, x, y);
    // 跟隨者：上陣的武將（隊伍前五位）
    F.followers = [];
    if (!map.noFollow) {
      const others = fieldParty(leadId);
      for (const id of others) { const a = new Wd.Actor(D.HEROES[id].look, { dir: G.dir, scale: map.actorScale }); sc.add(a.group); F.followers.push({ id, a, x, y, trail: [] }); placeActor(a, x, y); }
    }
    F.trail = [];
    // NPC
    F.npcs = [];
    for (const n of map.npcs || []) {
      if (n.cond && !n.cond()) continue;
      const a = new Wd.Actor(n.look || D.LOOK[n.id] || D.LOOK.farmer, { dir: n.dir || 0, scale: (n.look && n.look.small || (D.LOOK[n.id] && D.LOOK[n.id].small)) ? .75 : map.actorScale });
      sc.add(a.group); placeActor(a, n.x, n.y);
      F.npcs.push({ def: n, a, x: n.x, y: n.y, home: { x: n.x, y: n.y }, moveT: 1 + Math.random() * 3, mv: null });
    }
    F.camera = F.world.camera;
    F.camTarget = new T.Vector3(x + .5, 0, y + .5);
    F.camOff = new T.Vector3(0, map.camH || 7.8, map.camD || 10.4);
    C.view(sc, F.camera);
    snapCamera();
    WL.mode = F;
    if (!(F.lock > 0)) F.lock = 0; F.encSteps = 0;   // 劇情中換地圖時保留鎖定，不歸零（否則劇情結束時會減成負數）
    C.post.warm = map.light && map.light.warm != null ? map.light.warm : 1;
    C.post.bloom = map.light && map.light.bloom != null ? map.light.bloom : .5;
    C.post.sat = map.light && map.light.sat != null ? map.light.sat : 1.08;
    if (map.music) WL.sfx.music(map.music);
    // 進城／出城：從後方走進畫面，同伴一個接一個跟上
    let walkIn = null;
    if (opt.walkIn && dir != null) {
      const D0 = DIRS[dir], back = [];
      for (let k = 1; k <= 3; k++) { const bx = x - D0[0] * k, by = y - D0[1] * k; if (!Wd.cell(map, bx, by) || F.blocked(bx, by, x, y, 'player') || Wd.cell(map, bx, by).water) break; back.push({ x: bx, y: by }); if (onExit(bx, by)) break; }
      if (back.length) {
        // 有城門就從城門下開始走；沒有就只從後面一格走進來
        const si = back.some(b => onExit(b.x, b.y)) ? back.length - 1 : 0, start = back[si];
        const path = []; for (let i = si - 1; i >= 0; i--) path.push(back[i]); path.push({ x, y });
        // 往北進城時鏡頭在南邊，城門屋頂會擋住人：多走兩步
        if (dir === 3) for (let k = 0; k < 2; k++) { const l = path[path.length - 1], nx = l.x + D0[0], ny = l.y + D0[1]; if (!Wd.cell(map, nx, ny) || F.blocked(nx, ny, l.x, l.y, 'player') || onExit(nx, ny) || onEvent(nx, ny)) break; path.push({ x: nx, y: ny }); }
        placeActor(F.player, start.x, start.y); F.pos.x = start.x; F.pos.y = start.y; F.pos.fx = start.x; F.pos.fy = start.y;
        F.followers.forEach(f => { f.x = start.x; f.y = start.y; placeActor(f.a, start.x, start.y); });
        F.trail = [];
        snapCamera();
        F.lock++; F.pos.noArrive = true;
        const moved = () => new Promise(r => { const chk = () => F.pos.moving ? requestAnimationFrame(chk) : r(); chk(); });
        walkIn = (async () => { try { for (const t of path) { startMove(t.x, t.y); await moved(); } } finally { F.pos.noArrive = false; F.lock--; } })();
      }
    }
    if (!opt.noFade) { await C.fadeIn(walkIn ? .6 : .45); }
    if (walkIn) await walkIn;
    if (map.name && !opt.quiet) U.place(map.name);
    if (map.onEnter) { F.lock++; try { await map.onEnter(map); } finally { F.lock--; } }
  };

  function disposeScene(sc) {
    sc.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  function placeActor(a, x, y) { a.set(x + .5, Wd.standY(F.map, x, y), y + .5); }
  function snapCamera() {
    const p = F.player.group.position;
    F.camTarget.set(p.x, p.y * .6, p.z);
    F.camera.position.copy(F.camTarget).add(F.camOff);
    F.camera.lookAt(F.camTarget.x, F.camTarget.y + .6, F.camTarget.z);
  }

  F.blocked = function (x, y, fromX, fromY, who) {
    const map = F.map, c = Wd.cell(map, x, y);
    if (!c || c.block || c.water) return true;
    for (const pr of map.props || []) {
      if (pr.t === 'house' && x >= pr.x && x < pr.x + (pr.w || 3) && y >= pr.y && y < pr.y + (pr.d || 3)) return true;
      if ((pr.t === 'castle' || pr.t === 'village' || pr.t === 'fort' || pr.t === 'hut') && x === pr.x && y === pr.y && !pr.walk) return true;
      if (pr.t === 'gate') { const w = pr.w || 3; if (y === pr.y && (x === pr.x || x === pr.x + w - 1)) return true; }
    }
    if (map.blockAt && map.blockAt(x, y)) return true;
    // 高低差：同高可走；有階梯格時可差 2 級
    const h0 = Wd.hgt(map, fromX, fromY), h1 = Wd.hgt(map, x, y), c0 = Wd.cell(map, fromX, fromY);
    if (h0 !== h1) { const stair = c.stair || (c0 && c0.stair); if (!stair || Math.abs(h0 - h1) > 2) return true; }
    for (const n of F.npcs) if (n !== who && n.x === x && n.y === y && !n.def.ghost) return true;
    if (who && who !== 'player' && F.pos.x === x && F.pos.y === y) return true;
    return false;
  };
  function onEvent(x, y) {
    for (const ev of F.map.events || []) if (x >= ev.x && x < ev.x + (ev.w || 1) && y >= ev.y && y < ev.y + (ev.h || 1) && !(ev.once && G.flags['ev:' + F.map.id + ':' + ev.id]) && !(ev.cond && !ev.cond())) return true;
    return false;
  }
  function onExit(x, y) {
    for (const ex of F.map.exits || []) if (x >= ex.x && x < ex.x + (ex.w || 1) && y >= ex.y && y < ex.y + (ex.h || 1)) return true;
    return false;
  }
  function standAt(x, y) {
    const c = Wd.cell(F.map, x, y); if (!c) return 0;
    if (c.stair) { let low = null; for (const [dx, dy] of DIRS) { const nh = Wd.hgt(F.map, x + dx, y + dy); if (nh < Wd.hgt(F.map, x, y) && (low == null || nh < low)) low = nh; } return low == null ? Wd.hgt(F.map, x, y) * .5 : (Wd.hgt(F.map, x, y) + low) * .25; }
    return Wd.standY(F.map, x, y);
  }

  F.update = function (dt) {
    if (!F.map) return;
    G.time += dt;
    const p = F.pos;
    if (F.lock < 0) F.lock = 0;
    const busy = U.busy() || F.lock > 0 || F.scripted;
    if (p.moving) {
      p.t += dt * (C.held('run') ? 7.5 : 4.6) * (F.map.speed || 1);
      const k = Math.min(1, p.t);
      p.fx = p.from.x + (p.to.x - p.from.x) * k; p.fy = p.from.y + (p.to.y - p.from.y) * k;
      const y0 = standAt(p.from.x, p.from.y), y1 = standAt(p.to.x, p.to.y);
      F.player.set(p.fx + .5, y0 + (y1 - y0) * k, p.fy + .5);
      if (k >= 1) { p.moving = false; p.x = p.to.x; p.y = p.to.y; G.x = p.x; G.y = p.y; if (!p.noArrive) arrived(); }
    }
    // 剛走到的格子可能觸發了事件（arrived 會上鎖），要重新判斷，否則按住方向鍵會多走一步、事件觸發兩次
    const busyNow = busy || U.busy() || F.lock > 0 || F.scripted;
    if (F.grinding && !p.moving && !busyNow) {
      const d = grindDir();
      if (d >= 0) { F.player.face(d); G.dir = d; startMove(p.x + DIRS[d][0], p.y + DIRS[d][1]); }
    }
    if (!p.moving && !busyNow && !F.grinding) {
      let d = -1;
      if (C.held('down')) d = 0; else if (C.held('left')) d = 1; else if (C.held('right')) d = 2; else if (C.held('up')) d = 3;
      if (d >= 0) {
        F.player.face(d); G.dir = d;
        const nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1];
        if (!F.blocked(nx, ny, p.x, p.y, 'player')) startMove(nx, ny);
        else if (C.hit(['up', 'down', 'left', 'right'][[3, 0, 1, 2].indexOf(d) >= 0 ? 0 : 0])) {/* 撞牆 */ }
      }
      if (C.hit('ok')) { C.eat('ok'); interact(); }
      else if (C.hit('cancel')) { C.eat('cancel'); F.menu(); }
      else if (C.hit('map')) { C.eat('map'); if (WL.guide) WL.guide.open(); }
    }
    F.player.update(dt, p.moving, C.held('run') ? 1.5 : 1);
    // 站在城門（出口格）上的人先藏起來：看起來像從門裡走出來、走進門裡
    F.player.group.visible = !(p.noArrive && onExit(Math.round(p.fx), Math.round(p.fy)));
    // 跟隨者沿路徑
    for (let i = 0; i < F.followers.length; i++) {
      const f = F.followers[i], tgt = F.trail[i];
      if (tgt) {
        const dx = tgt.x - f.x, dy = tgt.y - f.y, dist = Math.hypot(dx, dy);
        const sp = dt * (C.held('run') ? 7.5 : 4.6) * (F.map.speed || 1);
        if (dist > .001) {
          const st = Math.min(dist, sp); f.x += dx / dist * st; f.y += dy / dist * st;
          f.a.face(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0));
          f.a.update(dt, true, C.held('run') ? 1.5 : 1);
        } else f.a.update(dt, false);
        const gy = standAt(Math.round(f.x), Math.round(f.y));
        f.a.set(f.x + .5, gy, f.y + .5);
      }
      f.a.group.visible = !onExit(Math.round(f.x), Math.round(f.y));
    }
    // NPC 閒逛
    for (const n of F.npcs) {
      if (n.mv) {
        n.mv.t += dt * 2.6; const k = Math.min(1, n.mv.t);
        const fx = n.mv.fx + (n.x - n.mv.fx) * k, fy = n.mv.fy + (n.y - n.mv.fy) * k;
        n.a.set(fx + .5, Wd.standY(F.map, n.x, n.y), fy + .5); n.a.update(dt, true, .8);
        if (k >= 1) { n.mv = null; n.a.update(dt, false); }
      } else if (n.def.wander && !busy) {
        n.moveT -= dt;
        if (n.moveT <= 0) {
          n.moveT = 1.5 + Math.random() * 3;
          const d = (Math.random() * 4) | 0, nx = n.x + DIRS[d][0], ny = n.y + DIRS[d][1];
          n.a.face(d);
          if (Math.abs(nx - n.home.x) <= (n.def.wander || 2) && Math.abs(ny - n.home.y) <= (n.def.wander || 2) && !F.blocked(nx, ny, n.x, n.y, n) && !(nx === p.x && ny === p.y) && !(p.moving && nx === p.to.x && ny === p.to.y)) {
            n.mv = { fx: n.x, fy: n.y, t: 0 }; n.x = nx; n.y = ny;
          }
        }
      }
    }
    // 攝影機平滑跟隨
    const pp = F.player.group.position;
    F.camTarget.x += (pp.x - F.camTarget.x) * Math.min(1, dt * 5);
    F.camTarget.z += (pp.z - F.camTarget.z) * Math.min(1, dt * 5);
    F.camTarget.y += (pp.y * .6 - F.camTarget.y) * Math.min(1, dt * 4);
    F.camera.position.copy(F.camTarget).add(F.camOff);
    F.camera.lookAt(F.camTarget.x, F.camTarget.y + .6, F.camTarget.z);
    C.post.focus = F.camOff.length() - .3; C.post.range = F.map.dofRange || 2.2; C.post.maxBlur = F.map.dofBlur || 6;
    F.world.update(dt, F.camTarget);
  };

  function startMove(nx, ny) {
    const p = F.pos;
    p.from = { x: p.x, y: p.y }; p.to = { x: nx, y: ny }; p.t = 0; p.moving = true;
    F.trail.unshift({ x: p.x, y: p.y }); F.trail.length = Math.min(F.trail.length, F.followers.length);
    G.steps++;
    if (G.steps % 2 === 0) WL.sfx.step();
  }

  async function arrived() {
    const p = F.pos, map = F.map;
    // 出口
    for (const ex of map.exits || []) {
      if (p.x >= ex.x && p.x < ex.x + (ex.w || 1) && p.y >= ex.y && p.y < ex.y + (ex.h || 1)) {
        if (ex.cond && !ex.cond()) { if (ex.deny) { F.lock++; await ex.deny(); F.lock--; } continue; }
        return F.go(ex.to, ex.tx, ex.ty, ex.dir);
      }
    }
    // 觸發事件
    for (const ev of map.events || []) {
      if (p.x >= ev.x && p.x < ev.x + (ev.w || 1) && p.y >= ev.y && p.y < ev.y + (ev.h || 1)) {
        if (ev.once && G.flags['ev:' + map.id + ':' + ev.id]) continue;
        if (ev.cond && !ev.cond()) continue;
        if (ev.once) G.flags['ev:' + map.id + ':' + ev.id] = 1;
        if (ev._running) return;   // 同一個事件還在進行中，不重複觸發
        F.lock++; ev._running = true;
        try { await ev.run(); } finally { F.lock--; ev._running = false; }
        return;
      }
    }
    // 隨機遇敵
    const enc = map.enc;
    if (enc && G.party.length && !G.flags.noEnc) {
      const zone = typeof enc === 'function' ? enc(p.x, p.y) : enc;
      if (zone) {
        F.encSteps++;
        const c = Wd.cell(map, p.x, p.y);
        const safe = c && (c.g === 'road' || c.g === 'stone') ? .4 : 1;
        if (F.encSteps > 8 && Math.random() < (zone.rate || .06) * safe) {
          F.encSteps = 0;
          const tbl = D.ENCOUNTERS[zone.table];
          const grp = tbl[(Math.random() * tbl.length) | 0];
          F.lock++;
          try { const res = await F.fight(grp, { lvl: zone.lvl || 1, terrain: zone.terrain || map.terrain || 'grass' }); if (F.grinding) await grindAfter(res); } finally { F.lock--; }
        }
      }
    }
  }

  // ───── 自動練功 ─────
  // 在出發點附近來回走動、遇敵後交給副官（自動）作戰；兵力不足時自動用藥，沒藥就停下
  const GR = { battles: 0, wins: 0, gold: 0, lv: 0, origin: null, last: -1, stopWhy: '' };
  F.grindAsk = async function () {
    if (F.grinding) { F.grindStop('停止自動練功。'); return true; }
    const k = await U.list([{ label: '開始', sub: '在附近走動遇敵，戰鬥交給副官。兵力低於一半會自動用傷藥；沒藥或有人潰散就停下。按任意鍵也可以停止。' }, { label: '取消' }], { title: '自動練功', info: 1 });
    if (k !== 0) return false;
    F.grindStart(); return true;
  };
  F.grindStart = function () {
    Object.assign(GR, { battles: 0, wins: 0, gold: G.gold, lv: G.party.reduce((a, id) => a + G.mem[id].lvl, 0), origin: { x: F.pos.x, y: F.pos.y, map: G.map }, last: -1, stopWhy: '' });
    F.grinding = true; WL.battle.autoplay = true; U.autoAdv = true; F.encSteps = 99;
    grindBar();
    const stop = e => { if (e.isTrusted === false) return; if (F.grinding) F.grindStop('停止自動練功。'); };
    GR.stopL = stop; window.addEventListener('keydown', stop); window.addEventListener('pointerdown', stop);
  };
  F.grindStop = function (why) {
    if (!F.grinding) return;
    F.grinding = false; WL.battle.autoplay = false; U.autoAdv = false;
    window.removeEventListener('keydown', GR.stopL); window.removeEventListener('pointerdown', GR.stopL);
    grindBar();
    GR.stopWhy = why;
    // 等目前的動作（戰鬥、對話）結束後再報告
    const report = async () => {
      while (F.lock > 0 || U.busy() || WL.mode !== F || F.pos.moving) await new Promise(r => setTimeout(r, 150));
      const lv = G.party.reduce((a, id) => a + G.mem[id].lvl, 0) - GR.lv;
      F.lock++;
      try { await U.narr(`${why}\n戰鬥 ${GR.battles} 場（勝 ${GR.wins}），軍資 ${G.gold - GR.gold >= 0 ? '+' : ''}${G.gold - GR.gold} 金${lv > 0 ? `，共升了 ${lv} 級` : ''}。`); } finally { F.lock--; }
    };
    report();
  };
  function grindBar() {
    let b = document.getElementById('grindbar');
    if (!F.grinding) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'grindbar'; b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:50;padding:6px 16px;border-radius:6px;background:rgba(28,24,20,.82);border:1px solid #6a5a44;color:#d8c8a8;font-size:15px;pointer-events:none;letter-spacing:1px'; document.body.appendChild(b); }
    b.textContent = `⚔ 自動練功中　戰鬥 ${GR.battles} 場　軍資 +${Math.max(0, G.gold - GR.gold)}　（按任意鍵停止）`;
  }
  function grindDir() {
    const p = F.pos, o = GR.origin;
    if (!o || o.map !== G.map) { F.grindStop('離開了練功的地方，停止自動練功。'); return -1; }
    const ok = d => { const nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1], c = Wd.cell(F.map, nx, ny);
      return c && !c.water && !F.blocked(nx, ny, p.x, p.y, 'player') && !onExit(nx, ny) && !onEvent(nx, ny) && Math.abs(nx - o.x) <= 4 && Math.abs(ny - o.y) <= 4; };
    const cand = [0, 1, 2, 3].filter(ok);
    if (!cand.length) return -1;
    if (GR.last >= 0 && cand.includes(GR.last) && Math.random() < .7) return GR.last;
    const back = [3, 2, 1, 0][GR.last];
    const pick = cand.length > 1 ? cand.filter(d => d !== back) : cand;
    return (GR.last = pick[(Math.random() * pick.length) | 0]);
  }
  async function grindAfter(res) {
    GR.battles++; if (res === 'win') GR.wins++;
    grindBar();
    if (res === 'lose') { F.grindStop('全軍潰敗，停止自動練功。'); return; }
    if (G.map !== GR.origin.map) { F.grindStop('停止自動練功。'); return; }
    const team = G.party.slice(0, 5);
    // 兵力低於一半：用最小的傷藥補到夠
    const heals = Object.keys(G.items).filter(i => G.items[i] > 0 && D.ITEMS[i].use === 'heal').sort((a, b) => D.ITEMS[a].val - D.ITEMS[b].val);
    for (const id of team) {
      const m = G.mem[id], mx = G.maxT(id);
      if (m.troops <= 0) continue;
      while (m.troops < mx * .5) {
        const it = heals.find(i => G.items[i] > 0); if (!it) break;
        m.troops = Math.min(mx, m.troops + D.ITEMS[it].val); G.addItem(it, -1);
      }
    }
    if (team.some(id => G.mem[id].troops <= 0)) { F.grindStop('有武將的部隊潰散了，停止自動練功。'); return; }
    if (team.some(id => G.mem[id].troops < G.maxT(id) * .3)) { F.grindStop('傷藥用完、兵力不足，停止自動練功。請回城休息。'); return; }
  }

  F.go = async function (mapId, x, y, dir) {
    F.lock++;
    // 繼續往前走一步，邊走邊淡出（不再觸發事件）
    const p = F.pos, d = G.dir, nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1];
    let out = null;
    if (Wd.cell(F.map, nx, ny) && !Wd.cell(F.map, nx, ny).water) {
      p.noArrive = true; startMove(nx, ny);
      out = new Promise(r => { const chk = () => p.moving ? requestAnimationFrame(chk) : r(); chk(); });
    }
    await Promise.all([C.fadeOut(.5), out]);
    p.noArrive = false;
    F.lock--;
    await F.enter(mapId, x, y, dir, { walkIn: true });
  };

  F.fight = async function (enemies, opt) {
    const res = await WL.battle.run(enemies, opt);
    return res;
  };

  // 前方格子互動
  async function interact() {
    const p = F.pos, d = DIRS[G.dir], tx = p.x + d[0], ty = p.y + d[1];
    for (const n of F.npcs) {
      if (n.x === tx && n.y === ty || (n.def.counter && n.x === tx + d[0] && n.y === ty + d[1])) {
        n.a.face([3, 2, 1, 0][G.dir]);
        F.lock++;
        try { await F.talk(n); } finally { F.lock--; }
        if (n.def.dir != null && !n.def.wander) n.a.face(n.def.dir);
        return;
      }
    }
    for (const s of F.map.signs || []) if (s.x === tx && s.y === ty) { F.lock++; try { if (typeof s.text === 'function') await s.text(); else await U.narr(s.text); } finally { F.lock--; } return; }
    for (const ch of F.map.chests || []) if (ch.x === tx && ch.y === ty) {
      F.lock++;
      try {
        const k = 'chest:' + F.map.id + ':' + ch.x + ',' + ch.y;
        if (G.flags[k]) await U.narr('空空如也。');
        else { G.flags[k] = 1; if (ch.gold) { G.gold += ch.gold; await U.narr(`得到 ${ch.gold} 金。`); } if (ch.item) { G.addItem(ch.item, ch.n || 1); WL.sfx.ok(); await U.narr(`得到「${D.ITEMS[ch.item].name}」${ch.n > 1 ? ' ×' + ch.n : ''}。`); } }
      } finally { F.lock--; }
      return;
    }
  }
  F.talk = async function (n) {
    const t = n.def.talk;
    if (typeof t === 'function') return t(n);
    const lines = Array.isArray(t) ? t : [t];
    const name = n.def.name || '';
    for (const l of lines) await U.say(name, l, n.def.portrait === false ? null : (n.def.look || D.LOOK[n.def.id]));
  };
  F.npc = id => F.npcs.find(n => n.def.id === id);
  F.removeNpc = function (id) { const n = F.npc(id); if (!n) return; F.world.scene.remove(n.a.group); F.npcs.splice(F.npcs.indexOf(n), 1); };
  F.addNpc = function (def) {
    const a = new Wd.Actor(def.look || D.LOOK[def.id], { dir: def.dir || 0 }); F.world.scene.add(a.group); placeActor(a, def.x, def.y);
    const n = { def, a, x: def.x, y: def.y, home: { x: def.x, y: def.y }, moveT: 2, mv: null }; F.npcs.push(n); return n;
  };
  // 劇情用：讓 NPC 走到某格（直線，先 x 再 y）
  F.walkNpc = async function (id, tx, ty, speed) {
    const n = typeof id === 'string' ? F.npc(id) : id; if (!n) return;
    while (n.x !== tx || n.y !== ty) {
      const dx = Math.sign(tx - n.x), dy = dx ? 0 : Math.sign(ty - n.y);
      n.a.face(dx < 0 ? 1 : dx > 0 ? 2 : dy < 0 ? 3 : 0);
      n.mv = { fx: n.x, fy: n.y, t: 0 }; n.x += dx; n.y += dy;
      await new Promise(r => { const chk = () => n.mv ? requestAnimationFrame(chk) : r(); chk(); });
    }
  };
  F.walkPlayer = async function (dirs) {
    for (const d of dirs) {
      const p = F.pos, nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1];
      F.player.face(d); G.dir = d; startMove(nx, ny);
      await new Promise(r => { const chk = () => F.pos.moving ? requestAnimationFrame(chk) : r(); chk(); });
    }
  };
  F.facePlayer = d => { F.player.face(d); G.dir = d; };
  F.teleport = function (x, y, dir) {
    F.pos.x = x; F.pos.y = y; F.pos.moving = false; G.x = x; G.y = y; placeActor(F.player, x, y); if (dir != null) F.facePlayer(dir);
    F.trail = []; for (const f of F.followers) { f.x = x; f.y = y; placeActor(f.a, x, y); }
    snapCamera();
  };
  function fieldParty(leadId) { return G.party.slice(0, 5).filter(id => id !== leadId && D.HEROES[id]).slice(0, 4); }
  F.refreshParty = function () {
    for (const f of F.followers) F.world.scene.remove(f.a.group);
    F.followers = [];
    const map = F.map, sc = map.actorScale;
    // 帶頭的人換了（調整出陣順序）就換掉玩家的樣子
    const leadId = map.lead || G.party[0] || 'zhuge';
    if (leadId !== F.leadId && D.HEROES[leadId]) {
      F.world.scene.remove(F.player.group);
      F.player = new Wd.Actor(D.HEROES[leadId].look, { dir: G.dir, scale: sc }); F.world.scene.add(F.player.group);
      placeActor(F.player, F.pos.x, F.pos.y); F.leadId = leadId;
    }
    if (!map.noFollow) for (const id of fieldParty(F.leadId)) { const a = new Wd.Actor(D.HEROES[id].look, { dir: G.dir, scale: sc }); F.world.scene.add(a.group); const f = { id, a, x: F.pos.x, y: F.pos.y }; F.followers.push(f); placeActor(a, f.x, f.y); }
    F.trail = [];
  };

  // ───── 野外選單 ─────
  F.menu = async function () {
    if (!G.party.length) return;
    F.lock++;
    try {
      let start = 0;
      for (;;) {
        hudParty();
        const k = await U.list([
          { label: '武將', right: '' }, { label: '策略' }, { label: '道具' }, { label: '裝備' }, { label: '陣形', right: D.FORMS[G.form].name }, { label: '出陣順序' }, { label: '自動練功', right: F.grinding ? '進行中' : '', sub: F.map.enc ? '自動在附近走動、遇敵、交給副官作戰' : '這裡不會遇到敵人', disabled: !F.map.enc }, { label: '軍議', sub: '和同伴商量目前的局勢' }, { label: '軼聞錄', right: WL.tales ? WL.tales.count() + '/' + WL.tales.LIST.length : '', sub: '看過的三國故事與名句' }, { label: '存檔' }, { label: '設定' },
        ], { title: `金 ${G.gold}　策略點 ${G.tp}/${G.tpMax()}`, cls: 'mainmenu', start });
        if (k < 0) break;
        start = k;
        if (k === 0) await F.menuStatus();
        else if (k === 1) await F.menuTactic();
        else if (k === 2) await F.menuItems();
        else if (k === 3) await F.menuEquip();
        else if (k === 4) await F.menuForm();
        else if (k === 5) await F.menuOrder();
        else if (k === 6) { if (await F.grindAsk()) break; }
        else if (k === 7) { const id = await pickHero('找誰商量？'); if (id && WL.sage) await WL.sage.council(id); }
        else if (k === 8) { if (WL.tales) await WL.tales.book(); }
        else if (k === 9) await F.menuSave();
        else if (k === 10) await F.menuOptions();
      }
    } finally { U.hud(''); F.lock--; }
  };
  function bar(v, m) { const p = Math.max(0, Math.min(100, v / m * 100)); return `<span class="bar"><i style="width:${p}%"></i></span>`; }
  F.bar = bar;
  function hudParty() {
    U.hud('<div class="pcards">' + G.party.map((id, i) => { const s = G.stats(id); return `<div class="pcard${i >= 5 ? ' res' : ''}"><img src="${U.portrait(s.look)}"><div><b>${s.name}</b> <small>Lv${s.lvl}</small><br>${bar(s.troops, s.maxT)}<small>${s.troops}/${s.maxT}</small></div></div>`; }).join('') + '</div>');
  }
  F.hudParty = hudParty;
  async function pickHero(title, filter) {
    const ids = G.party.filter(filter || (() => true));
    const k = await U.list(ids.map(id => { const s = G.stats(id); return { label: `${s.name}　Lv${s.lvl}`, right: `${s.troops}/${s.maxT}` }; }), { title });
    return k < 0 ? null : ids[k];
  }
  F.menuStatus = async function () {
    const id = await pickHero('查看武將'); if (!id) return;
    const s = G.stats(id), h = D.HEROES[id], m = G.mem[id];
    const tac = G.tactics(id).map(k => D.TACTICS[k].name).join('、') || '—';
    await U.panel(`<div class="status"><img src="${U.portrait(s.look)}"><div><h3>${h.name} <small>字${h.zi}・${h.title}</small></h3>
      <p>等級 ${m.lvl}　經驗 ${m.exp}/${D.expNeed(m.lvl)}</p><p>兵力 ${s.troops} / ${s.maxT} ${bar(s.troops, s.maxT)}</p>
      <table><tr><td>武力</td><td>${s.str}</td><td>智力</td><td>${s.int}</td></tr><tr><td>統率</td><td>${s.lead}</td><td>速度</td><td>${s.agi}</td></tr></table>
      <p>武器：${m.wpn ? D.ITEMS[m.wpn].name : '—'}　防具：${m.arm ? D.ITEMS[m.arm].name : '—'}</p><p>策略：${tac}</p><p class="bio">${h.bio}</p></div></div>`);
  };
  F.menuTactic = async function () {
    const casters = G.party.filter(id => G.tactics(id).some(k => /heal|mend/.test(k)));
    const id = await pickHero('誰來施展？', id => G.tactics(id).length > 0); if (!id) return;
    const list = G.tactics(id).filter(k => D.TACTICS[k].fx === 'heal');
    if (!list.length) { await U.narr('野外只能使用恢復類策略。'); return; }
    const k = await U.list(list.map(t => ({ label: D.TACTICS[t].name, right: D.TACTICS[t].cost + ' 點', disabled: G.tp < D.TACTICS[t].cost, sub: D.TACTICS[t].desc })), { title: `策略點 ${G.tp}`, info: 1 });
    if (k < 0) return; const t = D.TACTICS[list[k]];
    const caster = G.stats(id), amt = h => Math.round(caster.int * (t.pow || 1) * 2.4 + caster.lvl * 10);
    if (t.tgt === 'ally') { const who = await pickHero('對誰？'); if (!who) return; const m = G.mem[who]; m.troops = Math.min(G.maxT(who), m.troops + amt()); }
    else for (const who of G.party) { const m = G.mem[who]; if (m.troops > 0) m.troops = Math.min(G.maxT(who), m.troops + amt()); }
    G.tp -= t.cost; WL.sfx.heal(); hudParty();
  };
  F.menuItems = async function () {
    for (;;) {
      const ids = Object.keys(G.items).filter(k => G.items[k] > 0);
      if (!ids.length) { await U.narr('沒有道具。'); return; }
      const k = await U.list(ids.map(i => ({ label: D.ITEMS[i].name, right: '×' + G.items[i], sub: D.ITEMS[i].desc, disabled: !D.ITEMS[i].use })), { title: '道具', info: 1 });
      if (k < 0) return;
      const it = D.ITEMS[ids[k]];
      if (it.use === 'tp') { G.tp = Math.min(G.tpMax(), G.tp + it.val); }
      else if (it.use === 'healall') { for (const id of G.party) { const m = G.mem[id]; if (m.troops > 0) m.troops = Math.min(G.maxT(id), m.troops + it.val); } }
      else {
        const who = await pickHero('對誰使用？', it.use === 'revive' ? (id => G.mem[id].troops <= 0) : (id => G.mem[id].troops > 0)); if (!who) continue;
        const m = G.mem[who];
        if (it.use === 'revive') m.troops = Math.round(G.maxT(who) * it.val); else m.troops = Math.min(G.maxT(who), m.troops + it.val);
      }
      G.addItem(ids[k], -1); WL.sfx.heal(); hudParty();
    }
  };
  F.menuEquip = async function () {
    const id = await pickHero('誰要換裝備？'); if (!id) return;
    for (;;) {
      const m = G.mem[id];
      const k = await U.list([{ label: '武器', right: m.wpn ? D.ITEMS[m.wpn].name : '—' }, { label: '防具', right: m.arm ? D.ITEMS[m.arm].name : '—' }], { title: D.HEROES[id].name + ' 的裝備' });
      if (k < 0) return;
      const slot = k === 0 ? 'wpn' : 'arm';
      const opts = Object.keys(G.items).filter(i => D.ITEMS[i].slot === slot && G.items[i] > 0);
      const j = await U.list([{ label: '（卸下）' }].concat(opts.map(i => ({ label: D.ITEMS[i].name, right: '×' + G.items[i], sub: D.ITEMS[i].desc }))), { title: '選擇', info: 1 });
      if (j < 0) continue;
      if (m[slot]) G.addItem(m[slot], 1);
      m[slot] = j === 0 ? null : opts[j - 1];
      if (m[slot]) G.addItem(m[slot], -1);
      WL.sfx.ok();
    }
  };
  F.menuForm = async function () {
    const fs = G.forms();
    const k = await U.list(fs.map(f => ({ label: D.FORMS[f].name, right: f === G.form ? '使用中' : '', sub: D.FORMS[f].desc })), { title: '陣形', info: 1, start: Math.max(0, fs.indexOf(G.form)) });
    if (k >= 0) { G.form = fs[k]; U.toast('改用 ' + D.FORMS[G.form].name); }
  };
  F.menuOrder = async function () {
    if (G.party.length < 2) { await U.narr('只有一位武將。'); return; }
    const a = await pickHero('出陣順序：前五位上場。選第一位'); if (!a) return;
    const b = await pickHero('與誰交換？'); if (!b || a === b) return;
    const i = G.party.indexOf(a), j = G.party.indexOf(b);[G.party[i], G.party[j]] = [G.party[j], G.party[i]];
    hudParty(); F.refreshParty();
  };
  F.menuSave = async function () {
    const k = await U.list([1, 2, 3].map(n => { const d = G.peek(n); return { label: `存檔 ${n}`, right: d ? `${WL.maps[d.map] ? WL.maps[d.map].name : ''}　${G.fmtTime(d.time)}` : '（空）' }; }), { title: '存檔' });
    if (k < 0) return; G.save(k + 1); WL.sfx.ok(); U.toast('已存檔');
  };
  F.menuOptions = async function () {
    const LL = WL.llm, mi = LL ? LL.MODELS.findIndex(m => m.id === LL.model()) : -1;
    const k = await U.list([{ label: '音樂與音效', right: WL.sfx.muted ? '關' : '開' }, { label: '景深效果', right: C.post.maxBlur > 0 ? '開' : '關' }, { label: '回標題畫面' },
      { label: 'AI 台詞（WebLLM）', right: LL && LL.wanted() ? '開' : '關', sub: LL ? LL.status() + (WL.sage && LL.wanted() ? '・已預先備好 ' + WL.sage.count() + ' 句台詞' : '') : '' }, { label: 'AI 模型', right: mi >= 0 ? LL.MODELS[mi].name.split('（')[0] : '', sub: mi >= 0 ? LL.MODELS[mi].name : '' }], { title: '設定' });
    if (k === 3 && LL) { LL.enable(!LL.wanted()); if (LL.wanted()) await U.narr('開始下載並載入模型（第一次約需數分鐘，之後瀏覽器會快取）。\n載入完成前會先使用內建的演義台詞。'); }
    if (k === 4 && LL) { const j = await U.list(LL.MODELS.map(m => ({ label: m.name })), { title: 'AI 模型' }); if (j >= 0) LL.enable(LL.wanted(), LL.MODELS[j].id); }
    if (k === 0) WL.sfx.toggle();
    if (k === 1) { F.map.dofBlur = (F.map.dofBlur === 0 ? 6 : 0); }
    if (k === 2) { const y = await U.choose('', '回到標題畫面？未存的進度會遺失。', ['回標題', '取消']); if (y === 0) { U.closeAll(); location.reload(); } }
  };
})();
