/* Speech.
   - Single letter sounds (all 26 letters + "qu") are pre-rendered MP3 clips in audio/,
     played with the Web Audio API (HTMLAudio fallback). See README "Letter-sound clips".
   - Whole words, key words and sentences use the browser Web Speech API (speechSynthesis).
   Sequence parts: a string or {text, rate?, pauseAfter?} for speech,
                   or {sound: "s", pauseAfter?} for a letter-sound clip. */
(function () {
  const S = {
    supported: "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    voice: null,
    unlocked: false,
    rate: 0.8,
    enabled: true,
    _token: 0,
    _timers: [],
    _keepAlive: null,
    onSpeakStart: null,
    onSpeakEnd: null,
  };

  function pickVoice() {
    if (!S.supported) return;
    const voices = speechSynthesis.getVoices() || [];
    if (!voices.length) return;
    const norm = (l) => (l || "").replace("_", "-").toLowerCase();
    const score = (v) => {
      const l = norm(v.lang);
      let s = 0;
      if (l === "en-us") s += 100; else if (l.startsWith("en")) s += 50; else return -1;
      if (v.localService) s += 20;
      if (/samantha|karen|google us english|aria|jenny|ava|allison|susan|zira|female/i.test(v.name)) s += 8;
      if (/novelty|whisper|zarvox|bubbles|bells|trinoids|bad news|good news|bahh|boing|cellos|wobble|organ|jester|superstar|deranged|hysterical|albert/i.test(v.name)) s -= 60;
      if (v.default) s += 2;
      return s;
    };
    let best = null, bestScore = -1;
    voices.forEach((v) => { const s = score(v); if (s > bestScore) { bestScore = s; best = v; } });
    S.voice = bestScore >= 0 ? best : null;
  }

  if (S.supported) {
    pickVoice();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener("voiceschanged", pickVoice) : (speechSynthesis.onvoiceschanged = pickVoice);
  }


  /* ---------------- letter-sound clips ---------------- */
  const CLIPS = ["a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","qu","r","s","t","u","v","w","x","y","z"];
  const C = { ctx: null, gain: null, buffers: {}, loading: {}, current: null, html: {}, unlocked: false, mode: "webaudio" };

  function clipKey(letter) {
    const k = String(letter || "").toLowerCase();
    if (k === "q") return "qu";
    return CLIPS.includes(k) ? k : null;
  }
  function clipUrl(k) { return "audio/" + k + ".mp3"; }

  function audioCtx() {
    if (C.ctx) return C.ctx;
    if (window.DR && DR.music && DR.music.ctx) C.ctx = DR.music.ctx;
    else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) C.ctx = new AC();
    }
    if (C.ctx) { C.gain = C.ctx.createGain(); C.gain.gain.value = 1; C.gain.connect(C.ctx.destination); }
    return C.ctx;
  }

  function loadClip(k) {
    if (C.buffers[k]) return Promise.resolve(C.buffers[k]);
    if (C.loading[k]) return C.loading[k];
    const ctx = audioCtx();
    if (!ctx || !window.fetch) return Promise.reject(new Error("no webaudio"));
    C.loading[k] = fetch(clipUrl(k)).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then((buf) => new Promise((res, rej) => {
        const p = ctx.decodeAudioData(buf, res, rej);
        if (p && p.then) p.then(res, rej);
      }))
      .then((b) => { C.buffers[k] = b; return b; });
    C.loading[k].catch(() => { delete C.loading[k]; });
    return C.loading[k];
  }

  function preloadClips() { if (!window.fetch) return; CLIPS.forEach((k) => { loadClip(k).catch(() => {}); }); }

  /* Unlock clip playback inside the first user gesture (iOS Safari). */
  function unlockClips() {
    const ctx = audioCtx();
    if (ctx && ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    if (C.unlocked) return;
    C.unlocked = true;
    if (ctx) {
      try { const b = ctx.createBuffer(1, 1, 22050); const src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start(0); } catch (e) {}
    }
    preloadClips();
  }

  function stopClip() {
    if (C.current) { try { C.current.onended = null; C.current.stop(); } catch (e) {} C.current = null; }
    Object.keys(C.html).forEach((k) => { const a = C.html[k]; try { a.pause(); a.currentTime = 0; } catch (e) {} });
  }

  /* Play one letter-sound clip. Calls done() when it finishes (or after a safety timeout). */
  function playClip(letter, done) {
    const k = clipKey(letter);
    let finished = false;
    const finish = () => { if (finished) return; finished = true; clearTimeout(safety); done && done(); };
    let safety = setTimeout(finish, 2500);
    if (!k) { finish(); return; }
    stopClip();
    const htmlPlay = () => {
      try {
        let a = C.html[k];
        if (!a) { a = new Audio(clipUrl(k)); a.preload = "auto"; C.html[k] = a; }
        a.onended = finish;
        a.onerror = finish;
        a.currentTime = 0;
        const p = a.play();
        if (p && p.catch) p.catch(finish);
        S.lastClip = { key: k, via: "html" };
      } catch (e) { finish(); }
    };
    const ctx = audioCtx();
    if (!ctx) { htmlPlay(); return; }
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    loadClip(k).then((buf) => {
      if (finished) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(C.gain);
      src.onended = () => { if (C.current === src) C.current = null; finish(); };
      C.current = src;
      src.start(0);
      S.lastClip = { key: k, via: "webaudio", dur: buf.duration };
      clearTimeout(safety);
      safety = setTimeout(finish, buf.duration * 1000 + 600);
    }).catch(htmlPlay);
  }

  /* iPad/iPhone Safari only allow speech after it is first started inside a user gesture. */
  function unlock() {
    unlockClips();
    if (!S.supported || S.unlocked) return;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
      S.unlocked = true;
      pickVoice();
    } catch (e) { /* ignore */ }
  }
  // Clips can be fetched before the first tap; decoding waits for the audio context.
  if (document.readyState === "complete") setTimeout(preloadClips, 800);
  else window.addEventListener("load", () => setTimeout(preloadClips, 800));

  function clearTimers() { S._timers.forEach(clearTimeout); S._timers = []; if (S._keepAlive) { clearInterval(S._keepAlive); S._keepAlive = null; } }

  function cancel() {
    S._token++;
    stopClip();
    clearTimers();
    if (S.supported) { try { speechSynthesis.cancel(); } catch (e) {} }
    if (S.onSpeakEnd) S.onSpeakEnd();
  }

  function estimateMs(text, rate) {
    const words = String(text).trim().split(/\s+/).length;
    return Math.min(12000, 900 + (String(text).length * 75 + words * 120) / (rate || 1));
  }

  /* Speak a list of parts in order. Each part: {text, rate?, pauseAfter?} or a string. */
  function speakSeq(parts, opts) {
    opts = opts || {};
    if (!S.enabled) { if (opts.onend) opts.onend(); return; }
    cancel();
    const token = S._token;
    const list = parts.map((p) => (typeof p === "string" ? { text: p } : p)).filter((p) => p && (p.text || p.sound));
    if (!list.length) { if (opts.onend) opts.onend(); return; }
    if (S.onSpeakStart) S.onSpeakStart();
    let started = false;
    let i = 0;
    const finishAll = () => {
      if (token !== S._token) return;
      clearTimers();
      if (S.onSpeakEnd) S.onSpeakEnd();
      if (opts.onend) opts.onend();
    };
    const next = () => {
      if (token !== S._token) return;
      if (i >= list.length) { finishAll(); return; }
      const part = list[i++];
      if (part.sound) {
        playClip(part.sound, () => {
          if (token !== S._token) return;
          S._timers.push(setTimeout(next, part.pauseAfter == null ? 180 : part.pauseAfter));
        });
        return;
      }
      if (!S.supported) { S._timers.push(setTimeout(next, 50)); return; }
      const u = new SpeechSynthesisUtterance(part.text);
      u.rate = part.rate || S.rate;
      u.pitch = part.pitch || 1.05;
      u.volume = 1;
      u.lang = "en-US";
      if (S.voice) u.voice = S.voice;
      let done = false;
      const donePart = () => {
        if (done || token !== S._token) return;
        done = true;
        S._timers.push(setTimeout(next, part.pauseAfter == null ? 180 : part.pauseAfter));
      };
      u.onstart = () => { started = true; };
      u.onend = donePart;
      u.onerror = donePart;
      // Fallback: iOS Safari does not always fire start/end events.
      S._timers.push(setTimeout(donePart, estimateMs(part.text, u.rate) + 700));
      try { speechSynthesis.speak(u); } catch (e) { donePart(); }
    };
    next();
    // Chrome bug: long utterances stop after ~15 s unless paused/resumed. Harmless elsewhere.
    S._keepAlive = setInterval(() => {
      if (token !== S._token) return;
      try { if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); speechSynthesis.resume(); } } catch (e) {}
    }, 9000);
  }

  function speak(text, opts) { speakSeq([text], opts); }

  function phoneme(letter) {
    const p = DR.PHONEMES[letter];
    return p ? p.say : letter;
  }

  /* Play a letter-sound clip, then say its key word: "/s/ ... sun" */
  function soundWithKey(letter, opts) {
    const p = DR.PHONEMES[letter] || { say: letter, key: "" };
    const parts = [{ sound: letter, pauseAfter: 350 }];
    if (p.key) parts.push({ text: p.key + "." });
    speakSeq(parts, opts);
  }

  /* Blend a CVC word: each sound slowly, then the whole word. onEach(i) highlights letter i (-1 = whole word). */
  function blend(word, opts) {
    opts = opts || {};
    const letters = word.toLowerCase().split("");
    const parts = letters.map((l, idx) => ({ sound: l, pauseAfter: 420, idx }));
    parts.push({ text: word.toLowerCase() + "!", rate: 0.8, idx: -1 });
    // attach highlight callbacks by wrapping speakSeq with manual chain
    if (!S.enabled) { if (opts.onEach) opts.onEach(-1); if (opts.onend) opts.onend(); return; }
    cancel();
    const token = S._token;
    if (S.onSpeakStart) S.onSpeakStart();
    let i = 0;
    const finishAll = () => { if (token !== S._token) return; clearTimers(); if (S.onSpeakEnd) S.onSpeakEnd(); if (opts.onend) opts.onend(); };
    const next = () => {
      if (token !== S._token) return;
      if (i >= parts.length) { finishAll(); return; }
      const part = parts[i++];
      if (opts.onEach) opts.onEach(part.idx);
      if (part.sound) {
        playClip(part.sound, () => {
          if (token !== S._token) return;
          S._timers.push(setTimeout(next, part.pauseAfter || 200));
        });
        return;
      }
      if (!S.supported) { S._timers.push(setTimeout(next, estimateMs(part.text, part.rate))); return; }
      const u = new SpeechSynthesisUtterance(part.text);
      u.rate = part.rate; u.pitch = 1.05; u.lang = "en-US";
      if (S.voice) u.voice = S.voice;
      let done = false;
      const donePart = () => { if (done || token !== S._token) return; done = true; S._timers.push(setTimeout(next, part.pauseAfter || 200)); };
      u.onend = donePart; u.onerror = donePart;
      S._timers.push(setTimeout(donePart, estimateMs(part.text, u.rate) + 500));
      try { speechSynthesis.speak(u); } catch (e) { donePart(); }
    };
    next();
  }

  DR.speech = S;
  function saySound(letter, opts) { speakSeq([{ sound: letter }], opts); }

  Object.assign(S, { unlock, cancel, speak, speakSeq, phoneme, soundWithKey, blend, pickVoice, saySound, playClip, unlockClips, preloadClips, clipKey, clips: C });
})();
