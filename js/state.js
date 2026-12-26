// 遊戲狀態：隊伍、等級、兵力、道具、存檔
(function () {
  const WL = window.WL; const D = WL.data;
  const G = WL.G = {};
  G.reset = function () {
    Object.assign(G, {
      party: [], mem: {}, gold: 60, items: { salve: 3 }, tp: 0, form: 'yulin', flags: {}, map: 'longzhong', x: 10, y: 15, dir: 0,
      steps: 0, time: 0, chapter: 1,
    });
  };
  G.reset();
  G.join = function (id, lvl) {
    if (!G.mem[id]) { const h = D.HEROES[id]; G.mem[id] = { lvl: lvl || 1, exp: 0, troops: 0, wpn: null, arm: null }; G.mem[id].troops = G.maxT(id); }
    if (G.party.indexOf(id) < 0) G.party.push(id);
    if (id === 'zhuge') G.tp = G.tpMax();
  };
  G.leave = function (id) { const i = G.party.indexOf(id); if (i >= 0) G.party.splice(i, 1); };
  G.maxT = id => { const h = D.HEROES[id], m = G.mem[id]; return h.troops + h.grow * (m.lvl - 1) + Math.floor(m.lvl * m.lvl * 1.6); };
  G.tpMax = () => { const z = G.mem.zhuge; return z ? 14 + z.lvl * 3 : 0; };
  // 綜合數值（含裝備）
  G.stats = function (id) {
    const h = D.HEROES[id], m = G.mem[id], w = m.wpn ? D.ITEMS[m.wpn] : null, a = m.arm ? D.ITEMS[m.arm] : null;
    return {
      id, name: h.name, look: h.look, lvl: m.lvl,
      str: h.str + (w && w.atk || 0) + Math.floor(m.lvl * .6), int: h.int + (w && w.int || 0) + (a && a.int || 0) + Math.floor(m.lvl * .4),
      lead: h.lead + (a && a.def || 0) + Math.floor(m.lvl * .6), agi: h.agi + Math.floor(m.lvl * .4),
      maxT: G.maxT(id), troops: m.troops,
    };
  };
  G.tactics = function (id) {
    const h = D.HEROES[id], m = G.mem[id];
    if (!h.tac) return [];
    if (h.tac === 'all') return Object.keys(D.TACTICS).filter(k => !k.startsWith('e_') && D.TACTICS[k].lvl <= m.lvl);
    return h.tac.filter(k => D.TACTICS[k].lvl <= m.lvl + 4);
  };
  G.forms = () => Object.keys(D.FORMS).filter(k => !D.FORMS[k].lvl || (G.mem.zhuge && G.mem.zhuge.lvl >= D.FORMS[k].lvl));
  G.addItem = (id, n) => { G.items[id] = (G.items[id] || 0) + (n || 1); if (G.items[id] <= 0) delete G.items[id]; };
  G.healAll = function () { for (const id of G.party) G.mem[id].troops = G.maxT(id); G.tp = G.tpMax(); };
  G.gainExp = function (ids, exp) {
    const ups = [];
    for (const id of ids) {
      const m = G.mem[id]; m.exp += exp;
      while (m.exp >= D.expNeed(m.lvl)) {
        m.exp -= D.expNeed(m.lvl); const before = G.maxT(id); m.lvl++;
        m.troops += G.maxT(id) - before;
        const newT = D.HEROES[id].tac === 'all' ? Object.keys(D.TACTICS).filter(k => D.TACTICS[k].lvl === m.lvl).map(k => D.TACTICS[k].name) : [];
        ups.push({ id, lvl: m.lvl, newT });
        if (id === 'zhuge') G.tp = Math.min(G.tpMax(), G.tp + 3);
      }
    }
    return ups;
  };

  // 存檔：localStorage 三格
  const KEY = n => 'wolong-save-' + n;
  G.save = function (n) {
    const data = { v: 1, at: Date.now() };
    for (const k of ['party', 'mem', 'gold', 'items', 'tp', 'form', 'flags', 'map', 'x', 'y', 'dir', 'steps', 'time', 'chapter']) data[k] = G[k];
    localStorage.setItem(KEY(n), JSON.stringify(data));
  };
  G.peek = function (n) { try { return JSON.parse(localStorage.getItem(KEY(n)) || 'null'); } catch (e) { return null; } };
  G.load = function (n) {
    const d = G.peek(n); if (!d) return false;
    G.reset(); Object.assign(G, d); return true;
  };
  G.fmtTime = s => { s = Math.floor(s || 0); return Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0'); };
})();
