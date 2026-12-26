// WebLLM：在瀏覽器裡跑小型語言模型，替武將即時生成台詞（需要 WebGPU；玩家在「設定」裡自己打開）
(function () {
  const WL = window.WL;
  const KEY = 'wolong-llm', MKEY = 'wolong-llm-model';
  const LLM = WL.llm = { state: 'off', text: '未開啟', pct: 0, busy: false, engine: null, made: 0 };
  LLM.MODELS = [
    { id: 'Qwen2.5-0.5B-Instruct', name: '小（約 0.5 GB，最快，台詞較隨便）' },
    { id: 'Qwen2.5-1.5B-Instruct', name: '中（約 1.2 GB）' },
    { id: 'Qwen2.5-3B-Instruct', name: '大（約 2.3 GB，建議）' },
    { id: 'Qwen2.5-7B-Instruct', name: '專家（約 5 GB，最像演義，需要 8 GB 顯示記憶體）' },
  ];
  const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* 無痕 */ } };
  LLM.wanted = () => load(KEY) === '1';
  LLM.model = () => load(MKEY) || LLM.MODELS[2].id;
  LLM.hasGPU = () => typeof navigator !== 'undefined' && !!navigator.gpu;
  LLM.ready = () => LLM.state === 'ready' && !!LLM.engine && !LLM.busy;
  LLM.status = function () {
    if (!LLM.wanted()) return '關（使用內建的演義台詞）';
    if (!LLM.hasGPU()) return '瀏覽器不支援 WebGPU，使用內建台詞';
    return LLM.text;
  };
  LLM.enable = function (on, model) {
    store(KEY, on ? '1' : null); if (model) store(MKEY, model);
    if (on) LLM.start(); else { LLM.state = 'off'; LLM.text = '未開啟'; }
  };
  LLM.start = function () {
    if (!LLM.wanted()) return;
    if (!LLM.hasGPU()) { LLM.state = 'error'; LLM.text = '瀏覽器不支援 WebGPU（請用新版 Chrome 或 Edge）'; return; }
    const want = LLM.model();
    if (LLM.state === 'loading' || (LLM.state === 'ready' && LLM.loaded === want)) return;
    LLM.state = 'loading'; LLM.text = '載入 WebLLM…'; LLM.pct = 0;
    const old = LLM.engine; LLM.engine = null;
    (old && old.unload ? old.unload() : Promise.resolve()).catch(() => {})
      .then(() => import('https://esm.run/@mlc-ai/web-llm'))
      .then(webllm => {
        const list = webllm.prebuiltAppConfig.model_list.map(m => m.model_id);
        const id = list.find(x => x.indexOf(want) === 0 && /q4f16_1/.test(x)) || list.find(x => x.indexOf(want) === 0);
        if (!id) throw new Error('找不到模型 ' + want);
        return webllm.CreateMLCEngine(id, { initProgressCallback: r => { LLM.pct = r.progress || 0; LLM.text = '下載／載入模型 ' + Math.round(LLM.pct * 100) + '%'; } }, { context_window_size: 4096 });
      })
      .then(engine => { LLM.engine = engine; LLM.state = 'ready'; LLM.loaded = want; LLM.text = '模型就緒'; })
      .catch(e => { LLM.state = 'error'; LLM.text = '載入失敗：' + String(e && e.message || e).slice(0, 80); });
  };
  // 問一次；失敗、逾時或忙碌時回傳 null（呼叫端改用內建台詞）
  LLM.ask = function (system, user, maxTokens, timeout) {
    if (!LLM.ready()) return Promise.resolve(null);
    LLM.busy = true;
    return new Promise(res => {
      let done = false;
      const fin = v => { if (done) return; done = true; clearTimeout(tm); LLM.busy = false; if (v) LLM.made++; LLM.text = '模型就緒（已生成 ' + LLM.made + ' 段）'; res(v); };
      const tm = setTimeout(() => fin(null), timeout || 9000);
      LLM.engine.chat.completions.create({ messages: [{ role: 'system', content: system }, { role: 'user', content: user }], temperature: .85, max_tokens: maxTokens || 120 })
        .then(r => fin((r.choices[0].message.content || '').trim() || null), () => fin(null));
    });
  };
  if (LLM.wanted()) setTimeout(LLM.start, 500);
})();
