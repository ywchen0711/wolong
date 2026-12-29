// 介面：對話（打字機 + 頭像）、選單清單、提示、章節標題
(function () {
  const WL = window.WL; const C = WL.core;
  const U = WL.ui = {};
  const stack = [];   // 只有最上層吃輸入
  let root;
  U.init = function (el) { root = el; };
  U.busy = () => stack.length > 0;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  U.el = el;
  const portraitURL = {};
  U.portrait = function (look) {
    const k = JSON.stringify(look);
    if (!portraitURL[k]) portraitURL[k] = WL.pix.portrait(look).toDataURL();
    return portraitURL[k];
  };

  U.update = function (dt) {
    const top = stack[stack.length - 1];
    if (top && top.tick) top.tick(dt);
  };
  function push(o) { stack.push(o); return o; }
  function pop(o) { const i = stack.indexOf(o); if (i >= 0) stack.splice(i, 1); if (o.node && o.node.parentNode) o.node.parentNode.removeChild(o.node); }
  U.push = push; U.pop = pop;
  U.closeAll = () => { while (stack.length) pop(stack[stack.length - 1]); };

  // ───── 對話 ─────
  U.say = function (who, text, look, opt) {
    opt = opt || {};
    return new Promise(res => {
      const box = el('div', 'dlg' + (opt.narr ? ' narr' : ''));
      if (look) { const im = el('img', 'face'); im.src = U.portrait(look); box.appendChild(im); }
      const body = el('div', 'body');
      if (who) body.appendChild(el('div', 'who', who));
      const tx = el('div', 'txt'); body.appendChild(tx);
      const more = el('div', 'more', '▼');
      box.appendChild(body); box.appendChild(more);
      root.appendChild(box);
      let shown = 0, t = 0; const full = text;
      const o = push({ node: box, tick(dt) {
        if (shown < full.length) {
          t += dt * (U.fast ? 400 : 48);
          const n = Math.min(full.length, Math.floor(t));
          if (n !== shown) { shown = n; tx.textContent = full.slice(0, shown); if (shown % 3 === 0 && WL.sfx) WL.sfx.blip(); }
          if (C.hit('ok') || C.hit('cancel')) { shown = full.length; tx.textContent = full; C.eat(); }
          more.style.visibility = 'hidden';
        } else {
          more.style.visibility = 'visible';
          if (U.autoAdv) o.wait = (o.wait || 0) + dt;   // 自動練功：訊息自己往下走
          if (C.hit('ok') || C.hit('cancel') || U.fast || o.wait > .8) { C.eat(); pop(o); res(); }
        }
      } });
      box.addEventListener('click', () => C.press('ok'));
    });
  };
  U.narr = (text) => U.say(null, text, null, { narr: 1 });

  // ───── 清單選單 ─────
  // items: [{label, right, sub, disabled, value}]；回傳 index，取消回傳 -1
  U.list = function (items, opt) {
    opt = opt || {};
    return new Promise(res => {
      const box = el('div', 'panel list ' + (opt.cls || ''));
      if (opt.title) box.appendChild(el('div', 'ptitle', opt.title));
      const ul = el('div', 'items'); box.appendChild(ul);
      const info = opt.info ? el('div', 'pinfo') : null; if (info) box.appendChild(info);
      const rows = items.map((it, i) => {
        const r = el('div', 'row' + (it.disabled ? ' dis' : ''));
        r.innerHTML = `<span class="l">${it.label}</span>${it.right != null ? `<span class="r">${it.right}</span>` : ''}`;
        r.addEventListener('mouseenter', () => { cur = i; draw(); });
        r.addEventListener('click', e => { e.stopPropagation(); cur = i; draw(); choose(); });
        ul.appendChild(r); return r;
      });
      (opt.host || root).appendChild(box);
      let cur = Math.min(opt.start || 0, items.length - 1);
      const draw = () => {
        rows.forEach((r, i) => r.classList.toggle('on', i === cur));
        if (rows[cur]) rows[cur].scrollIntoView({ block: 'nearest' });
        if (info) info.innerHTML = items[cur] && items[cur].sub || '';
        if (opt.onMove) opt.onMove(cur);
      };
      const choose = () => {
        if (!items[cur] || items[cur].disabled) { if (WL.sfx) WL.sfx.buzz(); return; }
        if (WL.sfx) WL.sfx.ok(); if (!opt.keep) pop(o); res(cur);
      };
      draw();
      const o = push({ node: box, tick() {
        if (!items.length) { if (C.hit('ok') || C.hit('cancel')) { C.eat(); pop(o); res(-1); } return; }
        if (C.hit('up')) { cur = (cur + items.length - 1) % items.length; draw(); if (WL.sfx) WL.sfx.tick(); }
        if (C.hit('down')) { cur = (cur + 1) % items.length; draw(); if (WL.sfx) WL.sfx.tick(); }
        if (C.hit('ok')) { C.eat('ok'); choose(); }
        else if (C.hit('cancel') && !opt.noCancel) { C.eat('cancel'); if (WL.sfx) WL.sfx.back(); pop(o); res(-1); }
      } });
      o.close = () => pop(o);
      if (opt.ref) opt.ref(o);
    });
  };
  U.choose = async function (who, text, opts, look) {
    // 問題與選項同時顯示
    const box = el('div', 'dlg');
    if (look) { const im = el('img', 'face'); im.src = U.portrait(look); box.appendChild(im); }
    const body = el('div', 'body'); if (who) body.appendChild(el('div', 'who', who));
    body.appendChild(el('div', 'txt', text)); box.appendChild(body); root.appendChild(box);
    const k = await U.list(opts.map(s => ({ label: s })), { cls: 'choice', noCancel: true });
    box.remove(); return k;
  };

  // 純資訊面板（關閉才繼續）
  U.panel = function (html, opt) {
    opt = opt || {};
    return new Promise(res => {
      const box = el('div', 'panel info ' + (opt.cls || ''), html); root.appendChild(box);
      const o = push({ node: box, tick() { if (C.hit('ok') || C.hit('cancel')) { C.eat(); pop(o); res(); } } });
      box.addEventListener('click', () => C.press('ok'));
    });
  };

  U.toast = function (text, ms) {
    const t = el('div', 'toast', text); root.appendChild(t);
    setTimeout(() => t.classList.add('out'), ms || 1600); setTimeout(() => t.remove(), (ms || 1600) + 500);
  };
  U.banner = function (big, small, ms) {
    return new Promise(res => {
      const b = el('div', 'banner', `<div class="b1">${big}</div>${small ? `<div class="b2">${small}</div>` : ''}`); root.appendChild(b);
      requestAnimationFrame(() => b.classList.add('in'));
      setTimeout(() => b.classList.remove('in'), (ms || 2400));
      setTimeout(() => { b.remove(); res(); }, (ms || 2400) + 700);
    });
  };
  // 地名提示
  U.place = function (name) { const t = el('div', 'place', name); root.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => t.classList.remove('in'), 2200); setTimeout(() => t.remove(), 3000); };

  // HUD 固定元素
  U.hud = function (html) {
    let h = document.getElementById('hud'); if (!h) { h = el('div', ''); h.id = 'hud'; root.appendChild(h); }
    h.innerHTML = html || ''; h.style.display = html ? '' : 'none';
  };
})();
