/* Music + sound effects, synthesized live with the Web Audio API.
   No audio files: everything is generated in code (original work, free to reuse). */
(function () {
  const M = { ctx: null, master: null, musicGain: null, sfxGain: null, muted: false, playing: false, ducked: false, timer: null, step: 0, nextTime: 0, noiseBuf: null };
  const BPM = 132;
  const STEP = 60 / BPM / 2; // eighth notes

  // Kid-friendly rock: I - V - vi - IV in E, eighth-note power-chord guitar, bass, drums.
  const CHORDS = [
    { root: 40, tones: [52, 59, 64] }, // E5
    { root: 35, tones: [47, 54, 59] }, // B5
    { root: 37, tones: [49, 56, 61] }, // C#5
    { root: 33, tones: [45, 52, 57] }, // A5
  ];
  const LEAD = [76, 0, 78, 80, 0, 78, 76, 73, 71, 0, 73, 76, 0, 75, 73, 71];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (M.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    M.ctx = new AC();
    M.master = M.ctx.createGain(); M.master.gain.value = 0.9; M.master.connect(M.ctx.destination);
    M.musicGain = M.ctx.createGain(); M.musicGain.gain.value = 0.16; M.musicGain.connect(M.master);
    M.sfxGain = M.ctx.createGain(); M.sfxGain.gain.value = 0.35; M.sfxGain.connect(M.master);
    // gentle distortion for the "rock" guitar tone
    M.shaper = M.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(2.2 * x); }
    M.shaper.curve = curve;
    M.guitarBus = M.ctx.createGain(); M.guitarBus.gain.value = 0.5;
    const lp = M.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    M.guitarBus.connect(M.shaper); M.shaper.connect(lp); lp.connect(M.musicGain);
    const len = M.ctx.sampleRate * 1;
    M.noiseBuf = M.ctx.createBuffer(1, len, M.ctx.sampleRate);
    const d = M.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function unlock() {
    init();
    if (!M.ctx) return;
    if (M.ctx.state === "suspended") M.ctx.resume().catch(() => {});
    // iOS: play a silent buffer inside the gesture
    try { const b = M.ctx.createBuffer(1, 1, 22050); const s = M.ctx.createBufferSource(); s.buffer = b; s.connect(M.ctx.destination); s.start(0); } catch (e) {}
  }

  function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function tone(freq, t, dur, type, peak, dest) {
    const o = M.ctx.createOscillator(), g = M.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    env(g, t, 0.01, dur, peak);
    o.connect(g); g.connect(dest || M.musicGain);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function guitar(m, t, dur) {
    [0, 0.06].forEach((det) => {
      const o = M.ctx.createOscillator(), g = M.ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(mtof(m) * (1 + det / 100), t);
      env(g, t, 0.008, dur, 0.22);
      o.connect(g); g.connect(M.guitarBus);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function kick(t) {
    const o = M.ctx.createOscillator(), g = M.ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    env(g, t, 0.005, 0.22, 0.9);
    o.connect(g); g.connect(M.musicGain); o.start(t); o.stop(t + 0.3);
  }
  function snare(t) {
    const s = M.ctx.createBufferSource(); s.buffer = M.noiseBuf;
    const f = M.ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1400;
    const g = M.ctx.createGain(); env(g, t, 0.004, 0.16, 0.45);
    s.connect(f); f.connect(g); g.connect(M.musicGain); s.start(t); s.stop(t + 0.2);
    tone(190, t, 0.08, "triangle", 0.25);
  }
  function hat(t, open) {
    const s = M.ctx.createBufferSource(); s.buffer = M.noiseBuf;
    const f = M.ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7000;
    const g = M.ctx.createGain(); env(g, t, 0.002, open ? 0.16 : 0.04, 0.18);
    s.connect(f); f.connect(g); g.connect(M.musicGain); s.start(t); s.stop(t + 0.2);
  }

  function scheduleStep(step, t) {
    const bar = Math.floor(step / 8) % 4;
    const s = step % 8;
    const ch = CHORDS[bar];
    // rhythm guitar: eighth-note power chords, accent on beats
    ch.tones.forEach((m) => guitar(m, t, s % 2 === 0 ? 0.22 : 0.14));
    // bass
    tone(mtof(ch.root + (s === 6 ? 12 : 0)), t, 0.2, "triangle", 0.55);
    // drums
    if (s === 0 || s === 4 || s === 3 && bar === 3) kick(t);
    if (s === 2 || s === 6) snare(t);
    hat(t, s === 7 && bar === 3);
    // lead melody on bars 2-4 of every other phrase
    const phrase = Math.floor(step / 32) % 2;
    if (phrase === 1) { const n = LEAD[step % 16]; if (n) tone(mtof(n), t, 0.22, "square", 0.08); }
  }

  function loop() {
    if (!M.playing || !M.ctx) return;
    while (M.nextTime < M.ctx.currentTime + 0.15) {
      scheduleStep(M.step, M.nextTime);
      M.nextTime += STEP;
      M.step++;
    }
    M.timer = setTimeout(loop, 40);
  }

  function start() {
    init();
    if (!M.ctx || M.playing) return;
    M.playing = true;
    M.nextTime = M.ctx.currentTime + 0.08;
    loop();
  }
  function stop() { M.playing = false; if (M.timer) clearTimeout(M.timer); }

  function applyLevel() {
    if (!M.musicGain) return;
    const target = M.muted ? 0 : M.ducked ? 0.035 : 0.16;
    M.musicGain.gain.cancelScheduledValues(M.ctx.currentTime);
    M.musicGain.gain.setTargetAtTime(target, M.ctx.currentTime, 0.08);
  }
  function duck(on) { M.ducked = on; applyLevel(); }
  function setMuted(m) { M.muted = m; applyLevel(); if (M.sfxGain) M.sfxGain.gain.value = m ? 0 : 0.35; }

  /* sound effects */
  function sfx(name) {
    if (!M.ctx || M.muted) return;
    const t = M.ctx.currentTime;
    const play = (m, dt, dur, type, peak) => tone(mtof(m), t + dt, dur, type || "sine", peak || 0.5, M.sfxGain);
    if (name === "tap") play(84, 0, 0.06, "triangle", 0.25);
    else if (name === "correct") { play(72, 0, 0.12, "triangle"); play(76, 0.09, 0.12, "triangle"); play(79, 0.18, 0.25, "triangle"); }
    else if (name === "wrong") { play(55, 0, 0.18, "sine", 0.3); play(52, 0.12, 0.22, "sine", 0.25); }
    else if (name === "star") { play(88, 0, 0.1, "sine", 0.35); play(93, 0.07, 0.2, "sine", 0.3); }
    else if (name === "belt") { [64, 68, 71, 76].forEach((m, i) => play(m, i * 0.13, 0.3, "triangle", 0.45)); [52, 47, 45, 40].forEach((m, i) => play(m, i * 0.13, 0.3, "sawtooth", 0.12)); }
    else if (name === "unlock") { [79, 83, 86, 91].forEach((m, i) => play(m, i * 0.08, 0.25, "sine", 0.35)); }
  }

  DR.music = M;
  Object.assign(M, { unlock, start, stop, duck, setMuted, sfx });
})();
