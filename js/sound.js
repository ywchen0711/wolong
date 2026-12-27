// 音效與配樂：WebAudio 即時合成（五聲音階撥弦、鼓、低音），全部原創
(function () {
  const WL = window.WL;
  let ac = null, master = null, musicGain = null, sfxGain = null;
  const S = WL.sfx = {};
  S.muted = localStorage.getItem('wolong-mute') === '1';
  function ctx() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    master = ac.createGain(); master.gain.value = S.muted ? 0 : .7; master.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = .32; musicGain.connect(master);
    sfxGain = ac.createGain(); sfxGain.gain.value = .5; sfxGain.connect(master);
    // 簡單殘響
    const del = ac.createDelay(); del.delayTime.value = .23; const fb = ac.createGain(); fb.gain.value = .28; const lp = ac.createBiquadFilter(); lp.frequency.value = 1800;
    musicGain.connect(del); del.connect(lp); lp.connect(fb); fb.connect(del); lp.connect(master);
    return ac;
  }
  S.unlock = () => { const a = ctx(); if (a && a.state === 'suspended') a.resume(); };
  window.addEventListener('keydown', S.unlock); window.addEventListener('pointerdown', S.unlock);
  S.toggle = () => { S.muted = !S.muted; localStorage.setItem('wolong-mute', S.muted ? '1' : '0'); if (master) master.gain.value = S.muted ? 0 : .7; return S.muted; };

  function tone(freq, dur, type, vol, dest, when, slide) {
    const a = ctx(); if (!a) return;
    const t = when || a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(dest || sfxGain); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, vol, freq, dest, when, q) {
    const a = ctx(); if (!a) return;
    const t = when || a.currentTime, n = a.sampleRate * dur, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = q || 1;
    const g = a.createGain(); g.gain.setValueAtTime(vol || .3, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxGain); s.start(t);
  }
  // 撥弦（古箏感）：兩個略失諧的三角波 + 快速衰減
  function pluck(freq, when, vol, dur) {
    tone(freq, dur || 1.1, 'triangle', vol || .12, musicGain, when);
    tone(freq * 2.003, (dur || 1.1) * .5, 'sine', (vol || .12) * .35, musicGain, when);
  }
  S.blip = () => tone(880, .03, 'square', .025);
  S.tick = () => tone(660, .04, 'square', .04);
  S.ok = () => { tone(784, .07, 'square', .05); tone(1175, .09, 'square', .04, null, ctx() && ac.currentTime + .05); };
  S.back = () => tone(440, .08, 'square', .05, null, null, 330);
  S.buzz = () => tone(140, .15, 'sawtooth', .06);
  S.hit = () => { noise(.12, .35, 1200); tone(160, .12, 'square', .08, null, null, 70); };
  S.crit = () => { noise(.2, .45, 2000); tone(220, .2, 'sawtooth', .1, null, null, 60); };
  S.fire = () => { noise(.7, .35, 500, null, null, .6); noise(.5, .2, 1500); };
  S.rock = () => { for (let i = 0; i < 4; i++) noise(.25, .3, 200 + i * 60, null, ctx() && ac.currentTime + i * .08, .8); };
  S.water = () => { noise(1.0, .3, 700, null, null, .4); noise(.8, .2, 300, null, null, .5); };
  S.heal = () => { const a = ctx(); if (!a) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'sine', .07, null, a.currentTime + i * .07)); };
  S.buff = () => { const a = ctx(); if (!a) return; [392, 523, 659].forEach((f, i) => tone(f, .25, 'triangle', .07, null, a.currentTime + i * .06)); };
  S.step = () => noise(.04, .05, 600);
  S.door = () => { noise(.15, .12, 300); tone(200, .1, 'triangle', .05); };
  S.win = () => { const a = ctx(); if (!a) return; [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'square', .045, null, a.currentTime + i * .12)); };
  S.lvl = () => { const a = ctx(); if (!a) return; [659, 784, 988, 1319].forEach((f, i) => tone(f, .22, 'square', .05, null, a.currentTime + i * .08)); };
  S.drum = () => { noise(.18, .5, 120, null, null, 1.2); tone(90, .2, 'sine', .25, null, null, 45); };

  // ───── 配樂 ─────
  // 宮商角徵羽：以 D 為宮
  const BASE = 293.66, PENTA = [0, 2, 4, 7, 9];
  const note = (deg, oct) => BASE * Math.pow(2, (PENTA[((deg % 5) + 5) % 5] + 12 * (Math.floor(deg / 5) + (oct || 0))) / 12);
  const SONGS = {
    title: { bpm: 60, mel: [4, -1, 3, 2, 1, -1, 0, -1, 2, 3, 4, 6, 5, -1, 4, -1, 3, -1, 2, 1, 0, -1, -1, -1], bass: [0, -1, -1, -1, -3, -1, -1, -1], dur: 2 },
    field: { bpm: 84, mel: [0, 2, 4, 2, 5, 4, 2, -1, 1, 2, 4, 5, 4, -1, 2, -1, 0, 2, 1, -1, 4, 2, 0, -1, -2, 0, 1, 2, 0, -1, -1, -1], bass: [0, -1, -2, -1, -3, -1, -1, -1], dur: 1.2 },
    town: { bpm: 96, mel: [4, 5, 4, 2, 4, -1, 2, 1, 0, 1, 2, 4, 2, -1, -1, -1, 5, 6, 5, 4, 2, -1, 4, 5, 4, 2, 1, 0, 1, -1, -1, -1], bass: [0, -1, 2, -1, -1, -1, 1, -1], dur: .8 },
    world: { bpm: 90, mel: [0, -1, 4, -1, 5, 4, 2, 4, 0, -1, -2, -1, 0, 2, 1, -1, 2, -1, 4, 5, 7, 6, 5, 4, 2, 4, 2, 1, 0, -1, -1, -1], bass: [0, -1, -1, -1, -2, -1, -3, -1], dur: 1 },
    battle: { bpm: 150, mel: [0, 0, 2, 0, 4, 2, 5, 4, 2, 2, 4, 2, 1, -1, 0, -1, 5, 5, 4, 2, 4, 4, 2, 1, 0, 1, 2, 4, 0, -1, -1, -1], bass: [0, 0, -1, 0, -2, -2, -1, -2], dur: .45, drum: 1 },
    boss: { bpm: 140, mel: [0, 1, 0, -2, 0, 1, 2, 4, 2, 1, 0, -1, -2, -1, -3, -1, 0, 2, 4, 5, 4, 2, 1, 0, 1, -1, -2, -1, 0, -1, -1, -1], bass: [-5, -5, -1, -5, -3, -3, -1, -4], dur: .5, drum: 2 },
    sad: { bpm: 56, mel: [2, -1, 1, 0, -1, -2, -1, -1, 0, -1, 1, 2, 4, -1, 2, -1, 1, -1, 0, -2, -3, -1, -1, -1], bass: [-3, -1, -1, -1, -5, -1, -1, -1], dur: 2.2 },
    rise: { bpm: 100, mel: [0, 2, 4, -1, 4, 5, 7, -1, 5, 4, 5, 7, 9, -1, 7, -1, 5, 7, 5, 4, 2, 4, 5, -1, 7, -1, 5, 4, 5, -1, -1, -1], bass: [0, -1, -2, -1, -3, -1, 0, -1], dur: 1.1, drum: 1 },
    fire: { bpm: 160, mel: [4, 5, 4, 2, 4, 5, 7, 5, 4, 2, 1, 2, 4, -1, 4, -1, 7, 6, 5, 4, 5, 4, 2, 1, 2, 1, 0, -2, 0, -1, -1, -1], bass: [0, -1, 0, -1, -2, -1, -2, -1], dur: .4, drum: 1 },
  };
  let cur = null, timer = null, stepI = 0, nextT = 0;
  S.music = function (name) {
    if (cur === name) return; cur = name;
    if (timer) { clearInterval(timer); timer = null; }
    if (!name || !SONGS[name]) return;
    const a = ctx(); if (!a) return;
    const song = SONGS[name], spb = 60 / song.bpm / 2; // 八分音符
    stepI = 0; nextT = a.currentTime + .1;
    timer = setInterval(() => {
      if (!ac) return;
      while (nextT < ac.currentTime + .25) {
        const m = song.mel[stepI % song.mel.length];
        if (m >= 0 || m < -1) { if (m !== -1) pluck(note(m, 0), nextT, .1, song.dur); }
        if (stepI % 4 === 0) { const bb = song.bass[(stepI / 4) % song.bass.length]; if (bb !== -1) tone(note(bb, -2), song.dur * 2.2, 'sine', .14, musicGain, nextT); }
        if (song.drum && stepI % 2 === 0) { if (stepI % 8 === 0 || (song.drum === 2 && stepI % 8 === 6)) { noise(.16, .3, 110, musicGain, nextT, 1.2); tone(80, .18, 'sine', .2, musicGain, nextT, 45); } else if (stepI % 4 === 2) noise(.05, .12, 3000, musicGain, nextT, 2); }
        nextT += spb; stepI++;
      }
    }, 60);
  };
  S.current = () => cur;
})();
