// 主程式：商店、客棧、標題畫面、新遊戲／讀檔
(function () {
  const WL = window.WL; const T = THREE; const C = WL.core, U = WL.ui, G = WL.G, D = WL.data, P = WL.pix, Wd = WL.world;
  const S = WL.story = WL.story || {};

  S.shop = async function (shopId, who, greet) {
    if (greet) await U.say(who, greet);
    for (;;) {
      const m = await U.list([{ label: '買' }, { label: '賣' }, { label: '離開' }], { title: `${who || '商店'}　金 ${G.gold}` });
      if (m === 0) {
        for (;;) {
          const ids = D.SHOPS[shopId];
          const k = await U.list(ids.map(i => ({ label: D.ITEMS[i].name, right: D.ITEMS[i].price + ' 金', sub: D.ITEMS[i].desc + (G.items[i] ? `（持有 ${G.items[i]}）` : ''), disabled: G.gold < D.ITEMS[i].price })), { title: `買什麼？　金 ${G.gold}`, info: 1 });
          if (k < 0) break;
          G.gold -= D.ITEMS[ids[k]].price; G.addItem(ids[k]); WL.sfx.ok(); U.toast('買了 ' + D.ITEMS[ids[k]].name);
        }
      } else if (m === 1) {
        for (;;) {
          const ids = Object.keys(G.items).filter(i => G.items[i] > 0 && D.ITEMS[i].price > 0);
          if (!ids.length) { await U.narr('沒有可以賣的東西。'); break; }
          const k = await U.list(ids.map(i => ({ label: D.ITEMS[i].name, right: `×${G.items[i]}　${Math.floor(D.ITEMS[i].price / 2)} 金` })), { title: `賣什麼？　金 ${G.gold}` });
          if (k < 0) break;
          G.gold += Math.floor(D.ITEMS[ids[k]].price / 2); G.addItem(ids[k], -1); WL.sfx.ok();
        }
      } else return;
    }
  };
  S.inn = async function (price) {
    const k = await U.choose('客棧掌櫃', `客官要住店嗎？一晚 ${price} 金，兵馬糧草都替您照料好。`, ['住宿', '不用了'], D.LOOK.inn);
    if (k !== 0) return;
    if (G.gold < price) { await U.say('客棧掌櫃', '客官……這錢不太夠啊。', D.LOOK.inn); return; }
    G.gold -= price;
    await C.fadeOut(.6); G.healAll(); WL.sfx.heal(); await C.wait(.4); await C.fadeIn(.6);
    await U.narr('全軍休整完畢，兵力與策略點都恢復了。');
    const s = await U.choose('', '要存檔嗎？', ['存檔', '不用']);
    if (s === 0) await WL.field.menuSave();
  };

  // ───── 標題畫面：立體竹林 + 月光 ─────
  function titleScene() {
    const scene = new T.Scene();
    scene.background = new T.Color('#1a2230'); scene.fog = new T.Fog('#1e2838', 8, 26);
    scene.add(new T.HemisphereLight('#6a7a98', '#2a2a30', .5));
    const moon = new T.DirectionalLight('#a8b4d0', .7); moon.position.set(-4, 8, 3); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
    Object.assign(moon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); scene.add(moon);
    const ground = new T.Mesh(new T.PlaneGeometry(60, 40), new T.MeshLambertMaterial({ map: (() => { const t = P.tileTex('grass2', 1).clone(); t.repeat.set(60, 40); t.needsUpdate = true; return t; })() }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const r = P.rng(7);
    for (let i = 0; i < 70; i++) {
      const kind = r() < .7 ? 'bamboo' : r() < .5 ? 'pine' : 'rock';
      const m = Wd.bill(P.prop(kind, i % 4), 1.3);
      const x = (r() - .5) * 30, z = -12 + r() * 16;
      if (Math.abs(x) < 3 && z > -3) continue;
      m.position.set(x, 0, z); scene.add(m);
    }
    // 茅廬
    Wd.makeProp(scene, { hrows: null, w: 1, h: 1, rows: ['.'] }, { t: 'house', x: -2.5, y: -6, w: 5, d: 3, roof: 'thatch', wall: 'log', door: 2, lit: 1 }, []);
    const lamp = new T.PointLight('#e0a060', 1.6, 8, 1.5); lamp.position.set(0, 1.2, -2.5); scene.add(lamp);
    const a = new Wd.Actor(D.LOOK.zhuge, { dir: 3, scale: 1.2 }); a.set(0, 0, 0); scene.add(a.group);
    const parts = Wd.particles(scene, {}, { parts: 'fireflies' });
    const cam = new T.PerspectiveCamera(32, 1, .5, 80); cam.position.set(0, 2.6, 8); cam.lookAt(0, 1.6, -3);
    return { scene, cam, parts, a };
  }

  async function title() {
    const ts = titleScene();
    C.view(ts.scene, ts.cam);
    C.post.warm = .6; C.post.bloom = .8; C.post.focus = 8; C.post.range = 2; C.post.maxBlur = 7;
    let t = 0;
    WL.mode = { update(dt) { t += dt; ts.cam.position.x = Math.sin(t * .1) * .8; ts.cam.lookAt(0, 1.6, -3); ts.parts.update(dt, { x: 0, z: -2 }); } };
    WL.sfx.music('title');
    await C.fadeIn(1.2);
    const logo = U.el('div', 'logo', '<div class="t1">臥龍行</div><div class="t2">― 星落荊襄 ―</div>');
    document.getElementById('ui').appendChild(logo);
    for (;;) {
      const has = [1, 2, 3].some(n => G.peek(n));
      const k = await U.list([{ label: '新的旅程' }, { label: '讀取進度', disabled: !has }, { label: '音樂：' + (WL.sfx.muted ? '關' : '開') }], { cls: 'titlemenu', noCancel: true });
      if (k === 2) { WL.sfx.toggle(); continue; }
      if (k === 1) {
        const j = await U.list([1, 2, 3].map(n => { const d = G.peek(n); return { label: `存檔 ${n}`, right: d ? `${WL.maps[d.map] ? WL.maps[d.map].name : ''}　${G.fmtTime(d.time)}` : '（空）', disabled: !d }; }), { title: '讀取' });
        if (j < 0) continue;
        G.load(j + 1); logo.remove(); await C.fadeOut(.6);
        await WL.field.enter(G.map, G.x, G.y, G.dir);
        return;
      }
      logo.remove();
      await C.fadeOut(.8);
      G.reset();
      U.hud('');
      await U.narr('東漢末年，天下大亂。群雄割據，烽火連年。');
      await U.narr('北方的曹操平定河北，挾天子以令諸侯，兵鋒直指南方。');
      await U.narr('漢室宗親劉備，半生顛沛，寄居在荊州新野的小城。他聽說隆中有一位臥龍先生，已經冒著風雪兩次登門……');
      await U.narr('建安十二年，春。');
      await WL.field.enter('longzhong', 12, 6, 0, { lead: 'zhuge' });
      return;
    }
  }

  window.addEventListener('load', async () => {
    C.init(document.getElementById('view'));
    U.init(document.getElementById('ui'));
    // 測試用：?fast 加速對話
    const q = new URLSearchParams(location.search);
    if (q.has('fast')) U.fast = true;
    WL.ready = true;
    if (q.has('notitle')) return;
    await title();
  });
})();
