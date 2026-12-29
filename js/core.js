// 核心：three.js 渲染、HD-2D 後製（景深 + 光暈 + 調色 + 暗角）、輸入、主迴圈
(function () {
  const WL = window.WL = window.WL || {};
  const T = THREE;
  const C = WL.core = {};
  const keys = {}, hits = new Set();
  C.time = 0;

  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const BRIGHT = `uniform sampler2D tColor; uniform float thr; varying vec2 vUv;
    void main(){ vec3 c = texture2D(tColor, vUv).rgb; float l = dot(c, vec3(.299,.587,.114));
      gl_FragColor = vec4(c * smoothstep(thr, thr + .25, l), 1.0); }`;
  const BLUR = `uniform sampler2D tIn; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec3 s = texture2D(tIn, vUv).rgb * .227;
      s += texture2D(tIn, vUv + dir * 1.38).rgb * .316; s += texture2D(tIn, vUv - dir * 1.38).rgb * .316;
      s += texture2D(tIn, vUv + dir * 3.23).rgb * .07;  s += texture2D(tIn, vUv - dir * 3.23).rgb * .07;
      gl_FragColor = vec4(s, 1.0); }`;
  const COMP = `uniform sampler2D tColor, tDepth, tBloom; uniform vec2 res; uniform float focus, range, maxBlur, near, far,
      bloom, fade, flash, sat, warm, vig, time; uniform vec3 fadeC; varying vec2 vUv;
    float vz(vec2 uv){ float d = texture2D(tDepth, uv).x; return (near * far) / (far - d * (far - near)); }
    float coc(float z){ return clamp((abs(z - focus) - range) / (focus * .9), 0.0, 1.0); }
    void main(){
      float z = vz(vUv); float c0 = coc(z);
      vec3 col = texture2D(tColor, vUv).rgb; float wsum = 1.0;
      if (c0 > .01) {
        float r = c0 * maxBlur;
        for (int i = 0; i < 16; i++) {
          float a = float(i) * 2.39996; float rr = sqrt(float(i) + .5) / 4.0;
          vec2 o = vec2(cos(a), sin(a)) * rr * r / res;
          float zs = vz(vUv + o); float w = (zs < z) ? coc(zs) : 1.0;
          col += texture2D(tColor, vUv + o).rgb * w; wsum += w;
        }
        col /= wsum;
      }
      col += texture2D(tBloom, vUv).rgb * bloom;
      float l = dot(col, vec3(.299,.587,.114));
      col = mix(vec3(l), col, sat);
      col *= vec3(1.0 + warm * .06, 1.0 + warm * .01, 1.0 - warm * .07);
      col = col / (1.0 + col * .12) * 1.08;
      vec2 q = vUv - .5; col *= 1.0 - dot(q, q) * vig;
      col = mix(col, vec3(1.0, .93, .8), flash);
      col = mix(col, fadeC, fade);
      gl_FragColor = vec4(col, 1.0); }`;

  C.init = function (host) {
    const r = C.renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    r.useLegacyLights = true;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    host.appendChild(r.domElement);
    C.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    C.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    C.quadScene = new T.Scene(); C.quadScene.add(C.quad);
    C.mBright = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: BRIGHT, uniforms: { tColor: { value: null }, thr: { value: .72 } } });
    C.mBlur = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: BLUR, uniforms: { tIn: { value: null }, dir: { value: new T.Vector2() } } });
    C.post = { focus: 14, range: 2.5, maxBlur: 7, bloom: .55, fade: 1, flash: 0, sat: 1.08, warm: 1, vig: 1.1, fadeC: new T.Color(0, 0, 0) };
    C.mComp = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: COMP, uniforms: {
      tColor: { value: null }, tDepth: { value: null }, tBloom: { value: null }, res: { value: new T.Vector2() },
      focus: { value: 14 }, range: { value: 2 }, maxBlur: { value: 6 }, near: { value: .5 }, far: { value: 200 }, bloom: { value: .5 },
      fade: { value: 1 }, flash: { value: 0 }, sat: { value: 1 }, warm: { value: 1 }, vig: { value: 1 }, time: { value: 0 }, fadeC: { value: new T.Color() } } });
    C.resize(); window.addEventListener('resize', C.resize);
    window.addEventListener('keydown', e => {
      const k = mapKey(e); if (!k) return;
      if (!keys[k]) hits.add(k); keys[k] = true;
      if (k !== 'other') e.preventDefault();
    });
    window.addEventListener('keyup', e => { const k = mapKey(e); if (k) keys[k] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      C.step(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  function mapKey(e) {
    const k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
    if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
    if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
    if (k === 'z' || k === 'Z' || k === 'Enter' || k === ' ') return 'ok';
    if (k === 'x' || k === 'X' || k === 'Escape' || k === 'Backspace') return 'cancel';
    if (k === 'Shift') return 'run';
    if (k === 'm' || k === 'M' || k === 'Tab') return 'map';
    return null;
  }
  C.held = k => !!keys[k];
  C.hit = k => hits.has(k);
  C.eat = k => { if (k) hits.delete(k); else hits.clear(); };
  C.press = k => hits.add(k);   // 測試 / 觸控用

  C.resize = function () {
    const r = C.renderer, w = window.innerWidth, h = window.innerHeight;
    // 內部解析度刻意降低一點：像素感 + 效能
    const s = Math.min(1, 1280 / w);
    C.W = Math.round(w * s); C.H = Math.round(h * s);
    r.setSize(C.W, C.H, false);
    r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px';
    const mk = (w2, h2, depth) => {
      const t = new T.WebGLRenderTarget(w2, h2, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      if (depth) { t.depthTexture = new T.DepthTexture(w2, h2); t.depthTexture.type = T.UnsignedIntType; }
      return t;
    };
    [C.rtScene, C.rtA, C.rtB].forEach(t => t && t.dispose());
    C.rtScene = mk(C.W, C.H, true);
    C.rtA = mk(C.W >> 2, C.H >> 2); C.rtB = mk(C.W >> 2, C.H >> 2);
    if (C.camera) { C.camera.aspect = w / h; C.camera.updateProjectionMatrix(); }
  };

  C.view = function (scene, camera) {
    C.scene = scene; C.camera = camera;
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  };

  const tweens = [];
  C.tween = function (obj, key, to, dur, ease) {
    return new Promise(res => tweens.push({ obj, key, from: obj[key], to, dur, t: 0, ease: ease || (x => x), res }));
  };
  C.fadeOut = (d, col) => { if (col) C.post.fadeC.set(col); else C.post.fadeC.set(0, 0, 0); return C.tween(C.post, 'fade', 1, d || .35); };
  C.fadeIn = d => C.tween(C.post, 'fade', 0, d || .35);
  C.flash = (v, d) => { C.post.flash = v || .6; C.tween(C.post, 'flash', 0, d || .3); };
  C.wait = s => new Promise(r => { let t = 0; tweens.push({ obj: { v: 0 }, key: 'v', from: 0, to: 1, dur: s, t, ease: x => x, res: r }); });

  C.updaters = [];
  C.step = function (dt) {
    C.time += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur);
      w.obj[w.key] = w.from + (w.to - w.from) * w.ease(k);
      if (k >= 1) { tweens.splice(i, 1); w.res(); }
    }
    if (WL.ui) WL.ui.update(dt);
    if (WL.mode && WL.mode.update) WL.mode.update(dt);
    for (const f of C.updaters) f(dt);
    hits.clear();
    C.render();
  };

  C.render = function () {
    const r = C.renderer, U = C.mComp.uniforms, p = C.post;
    if (!C.scene || !C.camera) { r.setRenderTarget(null); r.setClearColor(0); r.clear(); return; }
    r.setRenderTarget(C.rtScene); r.render(C.scene, C.camera);
    C.quad.material = C.mBright; C.mBright.uniforms.tColor.value = C.rtScene.texture;
    r.setRenderTarget(C.rtA); r.render(C.quadScene, C.quadCam);
    C.quad.material = C.mBlur;
    for (let i = 0; i < 2; i++) {
      C.mBlur.uniforms.tIn.value = C.rtA.texture; C.mBlur.uniforms.dir.value.set(1 / C.rtA.width, 0);
      r.setRenderTarget(C.rtB); r.render(C.quadScene, C.quadCam);
      C.mBlur.uniforms.tIn.value = C.rtB.texture; C.mBlur.uniforms.dir.value.set(0, 1 / C.rtA.height);
      r.setRenderTarget(C.rtA); r.render(C.quadScene, C.quadCam);
    }
    C.quad.material = C.mComp;
    U.tColor.value = C.rtScene.texture; U.tDepth.value = C.rtScene.depthTexture; U.tBloom.value = C.rtA.texture;
    U.res.value.set(C.W, C.H); U.near.value = C.camera.near; U.far.value = C.camera.far;
    U.focus.value = p.focus; U.range.value = p.range; U.maxBlur.value = p.maxBlur * C.W / 1280; U.bloom.value = p.bloom;
    U.fade.value = p.fade; U.flash.value = p.flash; U.sat.value = p.sat; U.warm.value = p.warm; U.vig.value = p.vig;
    U.time.value = C.time; U.fadeC.value.copy(p.fadeC);
    r.setRenderTarget(null); r.render(C.quadScene, C.quadCam);
  };
})();
