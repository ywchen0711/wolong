// 演義台詞與 AI 對話：人物資料（史書＋演義）、演義名句、目前劇情進度
//   - 有 WebLLM 時：把人物資料與劇情進度放進提示詞，即時生成符合身分的台詞
//   - 沒有時：從內建的演義名句與情境台詞挑一句
//   - 劇情主線的對白是固定寫好的，這裡只加在一般戰鬥、村民閒談和「軍議」
(function () {
  const WL = window.WL; const D = WL.data, G = WL.G, U = WL.ui;
  const S = WL.sage = {};
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // 人物：[字, 身分與事蹟, 口吻]
  S.P = {
    zhuge: ['孔明', '號臥龍，琅琊陽都人，躬耕隆中，自比管仲、樂毅；劉備三顧茅廬後出山，隆中對定三分之策，博望、新野兩把火大破曹軍。', '從容淡定、羽扇綸巾，說話引經據典、謀定後動，自稱「亮」'],
    liubei: ['玄德', '中山靖王之後，涿郡人，桃園結義；寄居新野，以仁義得民心，長坂攜民渡江。', '仁厚謙恭，念念不忘百姓與興復漢室，稱孔明「先生」，自稱「備」'],
    guanyu: ['雲長', '河東解良人，美髯公，青龍偃月刀；溫酒斬華雄、斬顏良誅文醜、過五關斬六將。', '傲然自若、言簡意賅，起初不服孔明，自稱「關某」'],
    zhangfei: ['翼德', '涿郡人，丈八蛇矛，性如烈火；長坂橋一聲斷喝，喝退曹軍。', '粗豪暴躁大嗓門，愛喝酒，自稱「俺」「俺老張」，起初嘲笑孔明是村夫'],
    zhaoyun: ['子龍', '常山真定人，白馬銀槍；長坂坡單騎七進七出救出阿斗。', '沉穩謙和、忠勇，自稱「雲」'],
    xiahoudun: ['元讓', '曹操族弟，曾拔矢啖睛；率十萬大軍南下，於博望坡中孔明火計。', '剛烈火爆，瞧不起孔明這「村夫」'],
    yujin: ['文則', '曹操五子良將之一，治軍嚴整。', '嚴肅守法'],
    lidian: ['曼成', '曹操部將，好學謹慎，博望坡曾勸夏侯惇提防火攻。', '謹慎儒雅'],
    caoren: ['子孝', '曹操族弟，善守，曾布八門金鎖陣被徐庶所破；攻新野時中孔明火計。', '沉穩堅毅'],
    caohong: ['子廉', '曹操族弟，曾讓馬救曹操於滎陽。', '豪爽好財'],
    zhanghe: ['儁乂', '原袁紹部將，降曹，長坂曾追趙雲。', '機變老練'],
    xuchu: ['仲康', '號虎癡，曹操貼身護衛，力大無窮。', '憨直勇猛，話少'],
    caochun: ['子和', '曹操族弟，統領精銳虎豹騎，長坂追擊劉備。', '冷酷精悍'],
    wenpin: ['仲業', '劉表部將，劉琮降曹後隨曹軍，長坂追劉備時被劉備斥責而羞慚退去。', '忠厚重義，內心有愧'],
    liuqi: ['', '劉表長子，受蔡氏排擠，聽孔明「申生在內而亡，重耳在外而安」之計出守江夏。', '溫和怯弱，敬重孔明'],
    ladygan: ['', '劉備夫人，阿斗生母，長坂失散後為趙雲所救。', '溫婉堅強'],
    zhugejun: ['', '孔明之弟，留守隆中。', '敬愛兄長'],
  };
  // 演義名句與情境台詞（羅貫中《三國演義》及史傳原文，公有領域）；{foe} 代入敵人名
  S.Q = {
    zhuge: { start: ['兵者，詭道也。{foe}遠來疲憊，正中亮下懷。', '亮已算定，{foe}不足為慮。', '謀事在人，成事在天。諸位將軍，依計行事！', '攻心為上，攻城為下。'],
      win: ['此戰不過小試，真正的強敵還在後頭。', '一切皆在算中。', '非淡泊無以明志，非寧靜無以致遠。勝而不驕，方為上將。'],
      advice: ['臣本布衣，躬耕於南陽。既受主公三顧之恩，敢不竭盡駑鈍？', '曹操擁百萬之眾，挾天子以令諸侯，此誠不可與爭鋒。', '欲成大事，必先得人心。'] },
    liubei: { start: ['眾將士，為百姓而戰！', '勿傷無辜百姓，只誅首惡！'],
      win: ['全賴先生妙計，將士用命。', '百姓無恙，備心方安。'],
      advice: ['孤之有孔明，猶魚之有水也。', '勿以惡小而為之，勿以善小而不為。', '夫濟大事必以人為本，今人歸吾，吾何忍棄去！'] },
    guanyu: { start: ['吾觀{foe}，如插標賣首耳！', '關某在此，誰敢上前？', '鼠輩，報上名來！'],
      win: ['……先生之計，倒也不差。', '土雞瓦狗，不堪一擊。'],
      advice: ['玉可碎而不可改其白，竹可焚而不可毀其節。', '大丈夫處世，當以忠義為先。'] },
    zhangfei: { start: ['燕人張翼德在此！誰敢與我決一死戰？', '哇呀呀！{foe}，吃俺一矛！', '俺這丈八蛇矛，正嫌沒血喝！'],
      win: ['哈哈！痛快！打完了喝酒去！', '這些鳥人，不夠俺殺的！'],
      advice: ['俺不懂什麼兵法，先生說打哪，俺就打哪！', '管他千軍萬馬，俺一矛一個！'] },
    zhaoyun: { start: ['吾乃常山趙子龍也！', '{foe}休走，看槍！'],
      win: ['主公無恙，雲便放心了。', '此乃將士之功。'],
      advice: ['雲雖不才，願為主公衝鋒陷陣。', '吾一身都是膽，何懼曹軍百萬！'] },
    xiahoudun: { start: ['吾觀孔明，如草芥耳！', '父精母血，不可棄也！眾軍隨我殺！'] },
    caoren: { start: ['奉丞相之命，掃平新野！'] }, caohong: { start: ['兒郎們，搶了頭功有重賞！'] },
    xuchu: { start: ['虎癡在此，誰敢過來！'] }, caochun: { start: ['虎豹騎，衝！'] }, zhanghe: { start: ['張郃在此，休想逃走！'] },
    yujin: { start: ['軍令如山，不得後退！'] }, lidian: { start: ['此處地勢險要，小心伏兵……'] }, wenpin: { start: ['……奉命追擊，得罪了。'] },
  };

  // 劇情進度：[說明, 下一步]
  S.progress = function () {
    const f = k => !!G.flags[k];
    if (!f('lz_done')) return ['隆中。劉備前兩次來訪未遇，孔明尚未出山。', '劉備第三次來到隆中，見見這位劉將軍。'];
    if (!f('xy_meet')) return ['孔明剛答應劉備出山，在隆中打退了山賊。', '往東北前往新野城，與眾將會合。'];
    if (!f('bowang_done')) return ['孔明到了新野，關羽、張飛還不服他；夏侯惇率十萬曹軍南下。', '在博望坡設伏，用火計擊退夏侯惇（東北方山谷）。'];
    if (!f('xy_fire')) return ['博望坡大捷，關張心服；曹仁、曹洪又率大軍來攻新野。', '回新野，佈置火燒新野之計。'];
    if (!f('cb_done')) return ['新野已焚，劉備不忍拋下百姓，攜民南逃；曹操虎豹騎追到當陽長坂。', '到西南方的長坂，救出失散的家眷，擋住追兵。'];
    if (!f('jx_end')) return ['脫出長坂，張飛斷橋、趙雲救出阿斗。', '過東南的橋，前往江夏與劉琦會合。'];
    if (!f('c2_start')) return ['抵達江夏，與劉琦會合，第一章告一段落。', '準備聯合江東，共抗曹操。'];
    if (!f('c2_zhouyu')) return ['孔明隨魯肅到江東柴桑，江東文官多主張降曹。', '說服孫權與周瑜，聯手抗曹。'];
    if (!f('c2_arrows')) return ['孫權拔劍斷案，決意抗曹；周瑜在三江口與曹軍隔江對峙，卻處處提防孔明。', '周瑜要孔明十日內造十萬枝箭，孔明只要三日。'];
    if (!f('c2_ill')) return ['草船借箭成功；周瑜打黃蓋行苦肉計，龐統獻連環計，曹軍戰船連成一片。', '火攻之計已定，只是冬天只有西北風。'];
    if (!f('c2_escape')) return ['周瑜為東風之事急病倒下。', '孔明在南屏山築七星壇借東風。'];
    if (!f('c2_wulin')) return ['東南風起，黃蓋火燒赤壁，曹軍大敗。', '劉備軍渡江到烏林截擊曹操。'];
    if (!f('c2_end')) return ['曹操敗走華容道，關羽在那裡埋伏。', '回夏口。'];
    if (!f('c3_maliang')) return ['赤壁大勝，孔明趁周瑜與曹仁相持，先取了南郡；劉備移駐油江口。', '準備南取荊南四郡。'];
    if (!f('c3_lingling')) return ['馬良獻策：南征武陵、長沙、桂陽、零陵四郡。', '先取最近的零陵，太守劉度、上將邢道榮。'];
    if (!(f('c3_guiyang') && f('c3_wuling'))) return ['零陵已降。', '趙雲取桂陽，張飛取武陵。'];
    if (!f('c3_changsha')) return ['桂陽、武陵已平。', '關羽往長沙，長沙有老將黃忠。'];
    if (!f('c3_end')) return ['黃忠、魏延歸降，荊南四郡盡歸劉備。', '回油江口。'];
    if (!f('c4_start')) return ['劉備據有荊南四郡；劉琦病逝，東吳派人來提親。', '孔明看穿是美人計，卻要劉備放心前往。'];
    if (!f('c4_wed')) return ['劉備帶趙雲到南徐招親，孔明給了趙雲三個錦囊。', '吳國太在甘露寺相親。'];
    if (!f('c4_zhouyu')) return ['劉備與孫夫人成親，被聲色所迷。', '錦囊二：謊報荊州告急，帶夫人逃回荊州。'];
    return ['劉備與孫夫人平安回到荊州；周瑜追擊中伏，「賠了夫人又折兵」，箭瘡迸裂。', '周瑜不肯罷休。'];
  };
  const name = id => (D.HEROES[id] && D.HEROES[id].name) || (D.ENEMIES[id] && D.ENEMIES[id].name) || id;
  S.card = function (id) {
    const p = S.P[id]; if (!p) return name(id) + '：' + (D.ENEMIES[id] ? '曹軍或敵方士卒。' : '荊州的百姓。');
    return name(id) + (p[0] ? '（字' + p[0] + '）' : '') + '：' + p[1] + '說話口吻：' + p[2] + '。';
  };
  S.quote = function (id, kind, foe) {
    const q = S.Q[id] && S.Q[id][kind]; if (!q) return null;
    return pick(q).replace(/\{foe\}/g, foe || '敵軍');
  };
  const SYS = '你是《三國演義》的說書人兼編劇，熟讀陳壽《三國志》與羅貫中《三國演義》。這是一個以第一章「臥龍出山」為背景的 RPG。' +
    '用繁體中文、半文半白的演義口吻寫台詞，符合人物身分、性格與當下劇情，可以化用演義原句，但不可與人物資料或劇情進度矛盾，不要劇透之後才發生的事，不提現代事物。' +
    '只輸出台詞，每行格式「人名：台詞」，每句不超過 36 字，不要加引號、編號或說明。';
  S.parse = function (raw, names) {
    const out = [];
    for (let s of String(raw || '').split(/\n+/)) {
      s = s.replace(/^[\s\-*\d.、]+/, '').trim();
      const m = s.match(/^([^：:]{1,10})[：:]\s*(.+)$/); if (!m) continue;
      const who = m[1].replace(/[「」『』*【】()（）\s]/g, '');
      const text = m[2].replace(/[（(][^）)]{0,12}[）)]/g, '').replace(/^[「『"]+|[」』"]+$/g, '').trim();
      const hit = names.find(n => who === n || who.includes(n) || n.includes(who));
      if (hit && text && !/[a-zA-Z]{4,}/.test(text)) out.push({ who: hit, text: text.slice(0, 48) });
    }
    return out;
  };
  const look = id => D.LOOK[id] || (D.HEROES[id] && D.HEROES[id].look) || (D.ENEMIES[id] && D.ENEMIES[id].look) || null;
  const idOf = nm => Object.keys(D.HEROES).find(k => D.HEROES[k].name === nm) || Object.keys(D.ENEMIES).find(k => D.ENEMIES[k].name === nm) || null;
  S.show = async function (lines) { for (const l of lines) await U.say(l.who, l.text, look(idOf(l.who))); };

  // ══════ 台詞庫：AI 寫好的台詞永久保存，不會用掉、不會因為換進度而丟掉 ══════
  //   - 用的時候輪流拿（同一句不會連著出現），絕不現場等模型
  //   - 存檔時把台詞庫一起存進存檔；讀檔時合併回來，所以讀舊檔也不用重新生成
  //   - 背景慢慢生成：先補目前的地圖，再補這段劇情的其他地圖；每批之間休息幾秒，不搶畫面
  const PKEY = 'wolong-lines', CAP = { start: 6, win: 4, council: 4, chat: 6 };
  let lib = {};
  function migrate(o) {                     // 舊格式 { key: [台詞…] } → { key: { l: [台詞…], i: 0 } }
    const out = {};
    for (const k in o || {}) { const v = o[k]; if (Array.isArray(v)) out[k] = { l: v, i: 0 }; else if (v && Array.isArray(v.l)) out[k] = { l: v.l, i: v.i || 0 }; }
    return out;
  }
  try { lib = migrate(JSON.parse(localStorage.getItem(PKEY) || '{}')); } catch (e) { lib = {}; }
  const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(lib)); } catch (e) { /* 滿了就算了 */ } };
  S.stage = function () { const f = k => !!G.flags[k]; return ['lz_done', 'xy_meet', 'bowang_done', 'xy_fire', 'cb_done', 'jx_end'].filter(f).length; };
  const ROLE = { farmer: '農夫', farmer2: '老農', granny: '老婦人', child: '牧童', merchant: '商人', smith: '鐵匠', inn: '客棧掌櫃', soldier: '劉備軍士兵' };
  const mapId = () => (WL.field.map && WL.field.map.id) || G.map || '';
  const K = (kind, who, m) => 's' + S.stage() + ':' + (m || mapId()) + ':' + kind + (who ? ':' + who : '');
  S.count = function () { let n = 0; for (const k in lib) n += lib[k].l.length; return n; };
  S.lib = () => lib;
  S.take = function (key) {
    const e = lib[key]; if (!e || !e.l.length) { S.prefetch(); return null; }
    const v = e.l[e.i % e.l.length]; e.i = (e.i + 1) % e.l.length;   // 輪流拿，不刪掉
    saveP(); return v;
  };
  function put(key, v) {
    const e = lib[key] = lib[key] || { l: [], i: 0 }, cap = CAP[key.split(':')[2]] || 6;
    const txt = JSON.stringify(v); if (e.l.some(x => JSON.stringify(x) === txt)) return;
    if (e.l.length < cap) e.l.push(v);
  }
  const has = key => (lib[key] && lib[key].l.length) || 0;
  const full = key => has(key) >= (CAP[key.split(':')[2]] || 6);
  const partyIds = () => G.party.filter(id => S.P[id]);
  function foesOn(m) {
    if (!m) return [];
    let tables = [];
    if (m.id === 'world') tables = Object.keys(D.ENCOUNTERS);
    else {
      let z = null; if (m === WL.field.map) { try { z = m.enc && m.enc(G.x, G.y); } catch (e) { z = null; } }
      tables = [z && z.table || (D.ENCOUNTERS[m.id] ? m.id : null)].filter(Boolean);
    }
    const ids = new Set(); tables.forEach(t => (D.ENCOUNTERS[t] || []).forEach(g => g.forEach(x => ids.add(x))));
    return [...ids].map(name);
  }
  function sysFor(ids, m) {
    const pr = S.progress();
    return SYS + '\n\n人物資料：\n' + ids.map(S.card).join('\n') + '\n\n目前劇情：' + pr[0] + '\n下一步：' + pr[1] + '\n目前場景：' + ((m && m.name) || '');
  }
  const MIX = '台詞要混合：約一半和目前劇情、場景有關，另一半是與劇情無關的性格閒話、感慨或化用演義名句。每句都不同。';
  // 某張地圖還缺的台詞（已經夠的不再生成）
  function jobsFor(m) {
    const out = [], ps = partyIds(), mid = m.id, foes = foesOn(m), k = (kind, who) => K(kind, who, mid);
    if (ps.length && foes.length && ps.some(id => !full(k('start', id))))
      out.push({ m, ids: ps, n: ps.length * 3, prompt: `場景「${m.name}」中可能遇到的敵人：${foes.join('、')}。為每位武將（${ps.map(name).join('、')}）各寫 3 句開戰前的喊話。${MIX}`, store: l => put(k('start', idOf(l.who) || l.who), l.text) });
    if (ps.length && foes.length && ps.some(id => !full(k('win', id))))
      out.push({ m, ids: ps, n: ps.length * 2, prompt: `為每位武將（${ps.map(name).join('、')}）各寫 2 句在「${m.name}」打贏小戰鬥後的話。${MIX}`, store: l => put(k('win', idOf(l.who) || l.who), l.text) });
    if (ps.length && ps.some(id => !full(k('council', id))))
      out.push({ m, ids: ps, n: ps.length * 5, group: 1, prompt: `寫在「${m.name}」的「軍議」對話：為每位武將（${ps.map(name).join('、')}）各寫 2 段，每段由該武將開頭，2 到 3 行，可以有其他同伴接話。內容談目前處境、提醒下一步，或與劇情無關的閒談。段與段之間用一行「---」分隔。`, storeG: g => put(k('council', idOf(g[0].who) || g[0].who), g) });
    const roles = [...new Set((m.npcs || []).map(n => ROLE[n.id]).filter(Boolean))].filter(r => !full(k('chat', r)));
    if (roles.length)
      out.push({ m, ids: [], names: roles, n: roles.length * 3, prompt: `孔明在${m.name}遇到的百姓：${roles.join('、')}。為每位各寫 3 句閒談，講時局、農事、天氣、家常或對孔明一行人的看法，其中可以有一兩句用鄉野口吻轉述下面這些三國舊事（不可改變事實）：${WL.tales ? WL.tales.material(3).join('／') : ''}。格式「身分：台詞」。${MIX}`, store: l => put(k('chat', l.who), l.text) });
    out.forEach((j, i) => { j.id = mid + ':' + ['start', 'win', 'council', 'chat'][i]; });
    return out;
  }
  // 下一批要做的：目前地圖優先，再來是其他地圖
  function nextJob() {
    const cur = WL.field.map, maps = [cur].concat(Object.keys(WL.maps).map(id => WL.maps[id]).filter(m => m && m !== cur));
    for (const m of maps) { if (!m) continue; const j = jobsFor(m).find(j => (tries[j.id] || 0) < 3); if (j) return j; }
    return null;
  }
  S.pending = function () { const cur = WL.field.map; return cur ? jobsFor(cur).length : 0; };
  let running = false, want = false, fails = 0, tries = {};   // tries：每批工作試了幾次（生不出新台詞的不會一直卡在前面）
  S.gen = 0; S.REST = 4000;                 // 每批之間休息幾毫秒（背景慢慢來）
  S.prefetch = function () { want = true; pump(); };
  async function pump() {
    if (running || !want || !WL.llm || !WL.llm.ready()) return;
    running = true; want = false;
    try {
      const j = nextJob();
      if (j) {
        tries[j.id] = (tries[j.id] || 0) + 1;
        const names = j.names || j.ids.map(name);
        const raw = await WL.llm.ask(sysFor(j.ids, j.m), j.prompt + '\n共約 ' + j.n + ' 行。', Math.min(1400, 45 * j.n + 60), 90000);
        if (raw) {
          const before = S.count();
          if (j.group) raw.split(/\n\s*-{3,}\s*\n?/).forEach(seg => { const g = S.parse(seg, names); if (g.length) j.storeG(g); });
          else S.parse(raw, names).forEach(j.store);
          S.gen++; saveP();
          fails = 0;
        } else fails++;
        want = fails < 5;                   // 模型一直沒回應就先停，換場景再試
      }
    } finally { running = false; }
    if (want) setTimeout(pump, S.REST);
  }
  // 存檔時把台詞庫一起存；讀檔時合併回來
  const save0 = G.save, load0 = G.load;
  G.save = function (n) {
    save0.apply(this, arguments);
    try { const k = 'wolong-save-' + n, d = JSON.parse(localStorage.getItem(k)); d.lines = lib; localStorage.setItem(k, JSON.stringify(d)); } catch (e) { /* 存不下就只存進度 */ }
  };
  G.load = function (n) {
    const r = load0.apply(this, arguments);
    if (r && G.lines) { const add = migrate(G.lines); for (const key in add) { if (!lib[key]) lib[key] = add[key]; else add[key].l.forEach(v => put(key, v)); } delete G.lines; saveP(); }
    fails = 0; tries = {}; return r;
  };
  // 模型載入完成、換場景、換進度、同伴變動時都會補貨
  let sig = '';
  setInterval(() => { const s2 = mapId() + '|' + S.stage() + '|' + G.party.join(','); if (s2 !== sig) { sig = s2; fails = 0; tries = {}; S.prefetch(); } }, 2000);
  setInterval(() => { if (WL.llm && WL.llm.ready() && !running) S.prefetch(); }, 8000);

  // ── 一般戰鬥開場：敵將叫陣或我方武將喊話（從預備的台詞拿，沒有就用內建名句）──
  S.battleStart = async function (enemyIds, pids) {
    const gen = enemyIds.find(id => S.P[id]);
    if (gen) { const q = S.quote(gen, 'start'); if (q) await S.show([{ who: name(gen), text: q }]); return; }
    const cands = pids.filter(id => S.Q[id]); if (!cands.length) return;
    const ready = cands.filter(id => has(K('start', id)));
    const spk = pick(ready.length ? ready : cands);
    const t = S.take(K('start', spk)) || S.quote(spk, 'start', name(enemyIds[0]));
    if (t) await S.show([{ who: name(spk), text: t }]);
  };
  S.battleWin = async function (pids) {
    const cands = pids.filter(id => S.Q[id] && S.Q[id].win); if (!cands.length) return;
    const ready = cands.filter(id => has(K('win', id)));
    if (!ready.length && Math.random() > .45) return;
    const spk = pick(ready.length ? ready : cands);
    await S.show([{ who: name(spk), text: S.take(K('win', spk)) || S.quote(spk, 'win') }]);
  };

  // ── 軍議 ──
  S.council = async function (id) {
    const g = S.take(K('council', id));
    if (g) { await S.show(g); return; }
    const pr = S.progress(), q = S.quote(id, 'advice'), lines = [];
    if (q) lines.push({ who: name(id), text: q });
    lines.push({ who: name(id), text: (id === 'zhuge' ? '眼下之計——' : id === 'zhangfei' ? '先生說了，下一步——' : '依先生之計，下一步——') + pr[1] });
    await S.show(lines);
  };

  // ── 村民閒談：寫好的台詞說完後，從預備的閒談多說一句 ──
  S.chat = async function (n) {
    const role = ROLE[n.def.id]; if (!role) return;
    let t = Math.random() < .55 ? S.take(K('chat', role)) : null;
    if (!t && WL.tales && Math.random() < .5) t = WL.tales.villager();   // 轉述三國故事
    if (t) await U.say(n.def.name || '', t, n.def.portrait === false ? null : (n.def.look || D.LOOK[n.def.id]));
  };

  // ── 掛鉤 ──
  const talk0 = WL.field.talk;
  WL.field.talk = async function (n) {
    const r = await talk0.apply(this, arguments);
    if (Array.isArray(n.def.talk) || typeof n.def.talk === 'string') { try { await S.chat(n); } catch (e) { /* AI 出錯就算了 */ } }
    return r;
  };
})();
