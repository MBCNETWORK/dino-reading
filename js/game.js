/* Star Academy: Dino Reading. Screens, lessons, mastery, rewards. Plain JS, no build step. */
(function () {
  const KEY = "dinoReadingSave.v1";
  const $ = (sel, root) => (root || document).querySelector(sel);
  const stage = $("#stage");
  const overlay = $("#overlay");
  const LEVELS = DR.LEVELS;
  const ROUND = 8;

  /* ---------------- save data ---------------- */
  const defaultSave = () => ({ points: 0, stars: 0, unlocked: 0, belts: [], dex: ["start"], items: {}, missed: [], settings: { muted: false, style: "classic", voice: true }, seenIntro: false });
  let save = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object") return Object.assign(defaultSave(), s, { settings: Object.assign(defaultSave().settings, s.settings || {}) }); } catch (e) {}
    return defaultSave();
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function item(id) { return save.items[id] || (save.items[id] = { c: 0, w: 0, streak: 0 }); }

  /* ---------------- audio wiring ---------------- */
  DR.speech.onSpeakStart = () => { DR.music.duck(true); document.body.classList.add("speaking"); };
  DR.speech.onSpeakEnd = () => { DR.music.duck(false); document.body.classList.remove("speaking"); };
  DR.speech.enabled = save.settings.voice !== false;

  let audioStarted = false;
  function firstGesture() {
    DR.speech.unlock();
    DR.music.unlock();
    if (!audioStarted) { audioStarted = true; DR.music.setMuted(save.settings.muted); DR.music.start(); }
  }
  ["pointerdown", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, firstGesture, { capture: true, passive: true }));

  function applySettings() {
    document.body.classList.toggle("style-brick", save.settings.style === "brick");
    document.body.classList.toggle("style-classic", save.settings.style !== "brick");
    $("#btn-mute").textContent = save.settings.muted ? "🔇" : "🎵";
    $("#btn-mute").setAttribute("aria-label", save.settings.muted ? "Unmute music" : "Mute music");
    DR.music.setMuted(save.settings.muted);
  }

  function updatePoints(animate) {
    $("#points-num").textContent = save.points;
    if (animate) { const p = $("#points"); p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); }
  }

  /* ---------------- helpers ---------------- */
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function lettersThrough(levelIdx) {
    const out = [];
    for (let i = 0; i <= levelIdx && i < LEVELS.length; i++) (LEVELS[i].letters || []).forEach((l) => { if (!out.includes(l)) out.push(l); });
    return out;
  }
  const CORE_LETTERS = () => lettersThrough(4);
  function wordsFor(level) {
    if (level.kind === "review") return DR.WORDS.concat(DR.WORDS_EXTRA);
    const known = CORE_LETTERS();
    return DR.WORDS.filter((w) => w.split("").every((l) => known.includes(l)));
  }
  function dexUnlocked(d) {
    if (d.unlock === "start") return true;
    if (typeof d.unlock === "number") return save.points >= d.unlock;
    return save.belts.includes(d.unlock);
  }
  function checkDexUnlocks() {
    const fresh = DR.DEX.filter((d) => dexUnlocked(d) && !save.dex.includes(String(d.n)) && !save.dex.includes(d.unlock === "start" ? "start" : ""));
    return fresh;
  }

  function setScreen(name) {
    document.body.className = document.body.className.replace(/screen-\S+/g, "").trim() + " screen-" + name;
    $("#btn-home").hidden = !(name === "lesson" || name === "dex");
    try { window.scrollTo(0, 0); } catch (e) {}
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  }

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.classList.remove("show"); setTimeout(() => (t.hidden = true), 300); }, 2200);
  }

  /* ---------------- title ---------------- */
  function showTitle() {
    DR.speech.cancel();
    setScreen("title");
    stage.innerHTML =
      '<section class="title-screen">' +
        '<div class="title-stars" aria-hidden="true"></div>' +
        '<div class="title-card">' +
          '<div class="academy-badge">★ STAR ACADEMY ★</div>' +
          '<h1 class="game-title"><span>Dino</span> <span>Reading</span></h1>' +
          '<p class="tagline">Learn sounds. Blend words. Earn your belts!</p>' +
          '<div class="title-cast">' +
            '<div class="cast-side">' + DR.art.creature("pip") + '</div>' +
            '<div class="cast-main">' + DR.art.creature("rexo") + '<div class="nameplate">Master Rexo</div></div>' +
            '<div class="cast-side">' + DR.art.creature("tri") + '</div>' +
          '</div>' +
          '<button class="big-btn play-btn" id="btn-play"><span class="play-ico">▶</span> ' + (save.seenIntro ? "Continue" : "Start") + '</button>' +
          '<div class="belt-row-mini">' + LEVELS.map((l) => '<span class="mini-belt ' + (save.belts.includes(l.id) ? "earned" : "") + '" style="--bc:' + l.color + '" title="' + l.belt + ' belt"></span>').join("") + '</div>' +
        '</div>' +
      '</section>';
    $("#btn-play").onclick = () => {
      DR.music.sfx("tap");
      save.seenIntro = true; persist();
      showMap();
      DR.speech.speak(save.belts.length ? "Welcome back to Star Academy! Choose a level." : DR.LINES.greet);
    };
  }

  /* ---------------- map ---------------- */
  function showMap() {
    DR.speech.cancel();
    setScreen("map");
    const nodes = LEVELS.map((l, i) => {
      const locked = i > save.unlocked;
      const done = save.belts.includes(l.id);
      const current = i === save.unlocked && !done;
      const side = i % 2 === 0 ? "left" : "right";
      return '<button class="map-node ' + side + (locked ? " locked" : "") + (done ? " done" : "") + (current ? " current" : "") + '" data-i="' + i + '" ' + (locked ? 'aria-disabled="true"' : "") + ' style="--bc:' + l.color + ';--bi:' + l.ink + '">' +
        '<span class="node-disc">' + (locked ? '<span class="lock">🔒</span>' : '<span class="node-letters">' + nodeLabel(l) + '</span>') + '</span>' +
        '<span class="node-info"><span class="node-belt">' + DR.art.belt(l, 64) + '</span><span class="node-text"><b>' + l.belt + ' Belt</b><small>' + l.place + '</small><em>' + stageLabel(l) + '</em></span></span>' +
        (done ? '<span class="node-star">★</span>' : "") +
      '</button>';
    }).join("");
    stage.innerHTML =
      '<section class="map-screen">' +
        '<div class="mentor-bar">' +
          '<div class="mentor-pic">' + DR.art.creature("rexo") + '</div>' +
          '<div class="speech-bubble" id="mentor-msg">' + esc(mentorLine()) + '</div>' +
          '<button class="replay-btn small" id="mentor-replay" aria-label="Hear Master Rexo again">🔊</button>' +
        '</div>' +
        '<div class="map-path">' + nodes + '</div>' +
        '<div class="map-actions">' +
          '<button class="big-btn secondary" id="btn-review">🔁 Review</button>' +
          '<button class="big-btn secondary" id="btn-dex2">📔 Dino Dex <span class="count">' + dexCount() + '/' + DR.DEX.length + '</span></button>' +
        '</div>' +
      '</section>';
    stage.querySelectorAll(".map-node").forEach((b) => {
      b.onclick = () => {
        const i = +b.dataset.i;
        if (i > save.unlocked) { DR.music.sfx("wrong"); toast("Earn the belt before this one first!"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); return; }
        DR.music.sfx("tap");
        startLevel(i);
      };
    });
    $("#mentor-replay").onclick = () => DR.speech.speak(mentorLine());
    $("#btn-review").onclick = () => { DR.music.sfx("tap"); startReview(); };
    $("#btn-dex2").onclick = () => showDex();
  }
  function nodeLabel(l) {
    if (l.kind === "letters") return l.letters.join(" ");
    if (l.kind === "blend") return "c a t";
    if (l.kind === "build") return "d o g";
    if (l.kind === "review") return "a–z";
    return "the";
  }
  function stageLabel(l) {
    return { letters: "Letter sounds", blend: "Blending words", build: "Building words", review: "Review + new sounds", sight: "Sight words" }[l.kind];
  }
  function mentorLine() {
    const n = save.belts.length;
    if (n === 0) return "Welcome, cadet! Tap the White Belt to learn your first sounds.";
    if (n >= LEVELS.length) return "You earned every belt! You are a Star Academy reading master.";
    return "Great practice! Your next belt is the " + LEVELS[Math.min(save.unlocked, LEVELS.length - 1)].belt + " Belt.";
  }
  const dexCount = () => DR.DEX.filter(dexUnlocked).length;

  /* ---------------- lesson engine ---------------- */
  let L = null; // current lesson state

  function startLevel(i) {
    const level = LEVELS[i];
    L = { level, idx: i, review: false, queue: [], done: 0, total: 0, correctFirst: 0, teach: [], mistakesThisQ: 0, asked: 0 };
    if (level.kind === "letters" || level.kind === "review") {
      L.teach = level.letters.map((l) => ({ type: "teach", letter: l }));
    }
    L.queue = buildQuestions(level, i);
    L.total = L.queue.length;
    showLessonShell();
    nextStep();
  }

  function startReview() {
    // review weak items: missed first, then lowest accuracy, across unlocked content
    const maxIdx = Math.min(save.unlocked, LEVELS.length - 1);
    const pool = [];
    lettersThrough(Math.min(maxIdx, 7)).forEach((l) => pool.push({ type: maxIdx >= 5 ? "find" : "find", letter: l, id: "L:" + l }));
    if (maxIdx >= 5) wordsFor(LEVELS[Math.min(maxIdx, 7)]).forEach((w) => pool.push({ type: maxIdx >= 6 ? "build" : "blend", word: w, id: "W:" + w }));
    if (maxIdx >= 8 || save.belts.includes("black")) DR.SIGHT.forEach((s) => pool.push({ type: "sight", word: s.w, id: "S:" + s.w }));
    const score = (q) => {
      const it = save.items[q.id] || { c: 0, w: 0, streak: 0 };
      return (save.missed.includes(q.id) ? -100 : 0) + it.w * -3 + it.streak * 2 + it.c - Math.random() * 2;
    };
    const qs = pool.sort((a, b) => score(a) - score(b)).slice(0, ROUND);
    L = { level: { id: "review", belt: "Review", color: "#ffd166", ink: "#5a4500", place: "Practice Dojo", kind: "reviewround" }, idx: maxIdx, review: true, queue: shuffle(qs), done: 0, total: qs.length, correctFirst: 0, teach: [], mistakesThisQ: 0, asked: 0 };
    showLessonShell();
    nextStep();
  }

  function buildQuestions(level, i) {
    const qs = [];
    const reviewLetters = lettersThrough(i - 1).filter((l) => !(level.letters || []).includes(l));
    if (level.kind === "letters") {
      const newL = level.letters;
      // each new letter twice, plus review of earlier letters
      let bag = shuffle(newL.concat(newL));
      while (bag.length < ROUND - Math.min(2, reviewLetters.length)) bag = bag.concat(shuffle(newL));
      bag = bag.slice(0, ROUND - Math.min(2, reviewLetters.length));
      bag.forEach((l) => qs.push({ type: "find", letter: l, id: "L:" + l }));
      shuffle(reviewLetters).slice(0, Math.min(2, reviewLetters.length)).forEach((l) => qs.push({ type: "find", letter: l, id: "L:" + l }));
      // add previously missed letters
      save.missed.filter((id) => id.startsWith("L:") && lettersThrough(i).includes(id.slice(2))).slice(0, 2).forEach((id) => qs.push({ type: "find", letter: id.slice(2), id }));
      return shuffle(qs);
    }
    if (level.kind === "review") {
      const all = lettersThrough(7);
      shuffle(level.letters).forEach((l) => qs.push({ type: "find", letter: l, id: "L:" + l }));
      const ws = wordsFor(level);
      shuffle(ws).slice(0, 2).forEach((w) => qs.push({ type: "blend", word: w, id: "W:" + w }));
      shuffle(ws).slice(2, 4).forEach((w) => qs.push({ type: "build", word: w, id: "W:" + w }));
      while (qs.length < ROUND) { const l = pick(all); qs.push({ type: "find", letter: l, id: "L:" + l }); }
      return shuffle(qs);
    }
    if (level.kind === "blend" || level.kind === "build") {
      const ws = wordsFor(level);
      const missed = save.missed.filter((id) => id.startsWith("W:") && ws.includes(id.slice(2))).map((id) => id.slice(2));
      let chosen = missed.slice(0, 2).concat(shuffle(ws.filter((w) => !missed.includes(w)))).slice(0, ROUND);
      chosen.forEach((w, k) => qs.push({ type: level.kind === "blend" ? (k % 3 === 2 ? "build" : "blend") : (k % 3 === 2 ? "blend" : "build"), word: w, id: "W:" + w }));
      return qs;
    }
    if (level.kind === "sight") {
      const missed = save.missed.filter((id) => id.startsWith("S:")).map((id) => id.slice(2));
      const chosen = missed.slice(0, 2).concat(shuffle(DR.SIGHT.map((s) => s.w).filter((w) => !missed.includes(w)))).slice(0, ROUND + 2);
      chosen.forEach((w) => qs.push({ type: "sight", word: w, id: "S:" + w }));
      return qs;
    }
    return qs;
  }

  function showLessonShell() {
    setScreen("lesson");
    const l = L.level;
    stage.innerHTML =
      '<section class="lesson" style="--bc:' + l.color + ';--bi:' + l.ink + '">' +
        '<div class="lesson-head">' +
          '<div class="lesson-title"><span class="lesson-belt">' + (L.review ? "🔁" : DR.art.belt(l, 54)) + '</span><span><b>' + esc(L.review ? "Review" : l.belt + " Belt") + '</b><small>' + esc(l.place) + '</small></span></div>' +
          '<div class="progress" id="progress" aria-label="Progress"></div>' +
        '</div>' +
        '<div class="lesson-body" id="lesson-body"></div>' +
        '<div class="feedback" id="feedback" aria-live="assertive"></div>' +
      '</section>';
    renderProgress();
  }
  function renderProgress() {
    const p = $("#progress"); if (!p) return;
    let html = "";
    for (let i = 0; i < L.total; i++) html += '<span class="dot' + (i < L.done ? " on" : "") + '"></span>';
    p.innerHTML = html;
  }

  function nextStep() {
    DR.speech.cancel();
    $("#feedback").innerHTML = "";
    if (L.teach.length) return showTeach(L.teach.shift());
    if (!L.queue.length) return finishLesson();
    L.q = L.queue.shift();
    L.mistakesThisQ = 0;
    L.answered = false;
    if (L.q.type === "find") showFind(L.q);
    else if (L.q.type === "blend") showBlend(L.q);
    else if (L.q.type === "build") showBuild(L.q);
    else if (L.q.type === "sight") showSight(L.q);
  }

  function promptBar(label, replayFn) {
    return '<div class="prompt"><button class="replay-btn" id="replay" aria-label="Hear it again">🔊</button><div class="prompt-text">' + label + '</div></div>';
  }
  function bindReplay(fn) { const r = $("#replay"); if (r) r.onclick = () => { DR.music.sfx("tap"); r.classList.remove("pulse"); void r.offsetWidth; r.classList.add("pulse"); fn(); }; }

  /* --- teach a new sound --- */
  function showTeach(t) {
    const p = DR.PHONEMES[t.letter];
    const body = $("#lesson-body");
    body.innerHTML =
      '<div class="teach">' +
        '<div class="teach-mentor">' + DR.art.creature("rexo") + '</div>' +
        '<div class="teach-card">' +
          '<div class="teach-label">New sound!</div>' +
          '<button class="big-letter" id="teach-letter" aria-label="Letter ' + t.letter + ', tap to hear its sound">' + t.letter + '</button>' +
          '<div class="teach-key"><span class="key-pic">' + (DR.PICTURES[p.key] || "⭐") + '</span><span><b>' + esc(p.cue) + '</b> as in <b>' + esc(p.key) + '</b></span></div>' +
          promptBar("", null).replace('class="prompt"', 'class="prompt center"') +
        '</div>' +
        '<button class="big-btn next-btn" id="teach-next">Next ▶</button>' +
      '</div>';
    const say = () => DR.speech.soundWithKey(t.letter);
    bindReplay(say);
    $("#teach-letter").onclick = () => { DR.music.sfx("tap"); say(); };
    $("#teach-next").onclick = () => { DR.music.sfx("tap"); nextStep(); };
    setTimeout(say, 350);
  }

  /* --- hear a sound, tap the letter --- */
  function showFind(q) {
    const known = lettersThrough(Math.max(L.idx, 0) === 8 ? 7 : Math.min(Math.max(L.idx, 0), 7));
    let pool = known.filter((l) => l !== q.letter);
    if (L.idx >= 7) pool = Object.keys(DR.PHONEMES).filter((l) => l !== q.letter && l !== "qu");
    if (pool.length < 2) pool = ["m", "d", "o", "g", "s", "a"].filter((l) => l !== q.letter);
    // prefer visually or aurally similar distractors sometimes; otherwise random
    const choices = shuffle([q.letter].concat(shuffle(pool).slice(0, L.idx === 0 ? 2 : 3)));
    $("#lesson-body").innerHTML =
      promptBar("Listen! Tap the letter that makes this sound.", null) +
      '<div class="choices letters n' + choices.length + '">' + choices.map((c) => '<button class="choice letter-choice" data-v="' + c + '">' + c + '</button>').join("") + '</div>';
    const say = () => DR.speech.speakSeq([{ text: "Which letter says", rate: 0.85 }, { sound: q.letter, pauseAfter: 300 }]);
    // simpler prompt: just the sound twice
    const saySound = () => DR.speech.speakSeq([{ sound: q.letter, pauseAfter: 500 }, { sound: q.letter }]);
    bindReplay(saySound);
    $("#lesson-body").querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => onChoice(b, b.dataset.v === q.letter, q, () => saySound(), b.dataset.v);
    });
    setTimeout(saySound, 350);
  }

  /* --- blending: hear sounds, choose the printed word (no pictures before answering) --- */
  function showBlend(q) {
    const w = q.word;
    const pool = wordsFor(L.level.kind === "reviewround" ? { kind: "review" } : L.level).filter((x) => x !== w);
    // distractors: share first letter or differ by one letter
    const close = pool.filter((x) => x[0] === w[0] || x.slice(1) === w.slice(1) || x[2] === w[2]);
    const distract = shuffle(close).slice(0, 2);
    shuffle(pool).forEach((x) => { if (distract.length < 2 && !distract.includes(x)) distract.push(x); });
    const choices = shuffle([w].concat(distract));
    $("#lesson-body").innerHTML =
      promptBar("Listen to the sounds. Tap the word they make.", null) +
      '<div class="blend-tiles" id="blend-tiles">' + w.split("").map((l, i) => '<button class="tile sound-tile blank" data-l="' + l + '" data-i="' + i + '" aria-label="Sound ' + (i + 1) + ', tap to hear it"><span class="tile-dot" aria-hidden="true"></span><span class="tile-letter" aria-hidden="true"></span></button>').join('<span class="tile-gap"></span>') + '</div>' +
      '<div class="choices words">' + choices.map((c) => '<button class="choice word-choice" data-v="' + c + '">' + c + '</button>').join("") + '</div>' +
      '<div class="reveal" id="reveal" hidden></div>';
    const tiles = () => Array.from(document.querySelectorAll(".sound-tile"));
    const say = () => DR.speech.blend(w, { onEach: (i) => { tiles().forEach((t) => t.classList.remove("lit")); if (i >= 0 && tiles()[i]) tiles()[i].classList.add("lit"); if (i < 0) tiles().forEach((t) => t.classList.add("lit")); } , onend: () => tiles().forEach((t) => t.classList.remove("lit")) });
    bindReplay(say);
    tiles().forEach((t) => { t.onclick = () => { DR.music.sfx("tap"); DR.speech.saySound(t.dataset.l); t.classList.add("lit"); setTimeout(() => t.classList.remove("lit"), 600); }; });
    $("#lesson-body").querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => onChoice(b, b.dataset.v === w, q, say, b.dataset.v);
    });
    setTimeout(say, 350);
  }

  /* --- build/segment: hear the word, tap (or drag) letters into boxes --- */
  function showBuild(q) {
    const w = q.word;
    const letters = w.split("");
    const known = L.level.kind === "review" || L.review ? CORE_LETTERS().concat(["j", "v", "w", "x", "y", "z"]) : CORE_LETTERS();
    const extra = shuffle(known.filter((l) => !letters.includes(l))).slice(0, 3);
    const bank = shuffle(letters.concat(extra));
    $("#lesson-body").innerHTML =
      promptBar("Listen to the word. Build it with the letters.", null) +
      '<div class="build-area">' +
        '<div class="reveal small-reveal" id="reveal" hidden></div>' +
        '<div class="slots" id="slots">' + letters.map((_, i) => '<div class="slot" data-i="' + i + '"></div>').join("") + '</div>' +
        '<div class="bank" id="bank">' + bank.map((l, i) => '<button class="tile bank-tile" data-l="' + l + '" data-k="' + i + '">' + l + '</button>').join("") + '</div>' +
        '<div class="build-actions"><button class="big-btn secondary" id="build-clear">↺ Clear</button><button class="big-btn" id="build-check">Check ✓</button></div>' +
      '</div>' +
      '<div class="drag-ghost" id="ghost" hidden></div>';
    const say = () => DR.speech.speakSeq([{ text: w, rate: 0.75, pauseAfter: 400 }, { text: w, rate: 0.75 }]);
    bindReplay(say);
    const slots = Array.from(document.querySelectorAll(".slot"));
    const place = (tile) => {
      if (L.answered || tile.classList.contains("used")) return;
      const slot = slots.find((s) => !s.dataset.k);
      if (!slot) return;
      slot.dataset.k = tile.dataset.k; slot.textContent = tile.dataset.l; slot.classList.add("filled");
      tile.classList.add("used");
      DR.music.sfx("tap");
      DR.speech.saySound(tile.dataset.l);
    };
    const unplace = (slot) => {
      if (L.answered || !slot.dataset.k) return;
      const tile = document.querySelector('.bank-tile[data-k="' + slot.dataset.k + '"]');
      if (tile) tile.classList.remove("used");
      delete slot.dataset.k; slot.textContent = ""; slot.classList.remove("filled");
      DR.music.sfx("tap");
    };
    slots.forEach((s) => { s.onclick = () => unplace(s); });
    // tap or drag
    document.querySelectorAll(".bank-tile").forEach((tile) => {
      let sx = 0, sy = 0, dragging = false, moved = false;
      const ghost = $("#ghost");
      tile.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; dragging = true; moved = false; try { tile.setPointerCapture(e.pointerId); } catch (x) {} });
      tile.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { moved = true; ghost.hidden = false; ghost.textContent = tile.dataset.l; }
        if (moved) { ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; slots.forEach((s) => { const r = s.getBoundingClientRect(); s.classList.toggle("hover", e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); }); }
      });
      const end = (e) => {
        if (!dragging) return;
        dragging = false;
        ghost.hidden = true;
        slots.forEach((s) => s.classList.remove("hover"));
        if (moved) {
          const target = slots.find((s) => { const r = s.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
          if (target && !target.dataset.k && !tile.classList.contains("used") && !L.answered) {
            target.dataset.k = tile.dataset.k; target.textContent = tile.dataset.l; target.classList.add("filled"); tile.classList.add("used");
            DR.music.sfx("tap"); DR.speech.saySound(tile.dataset.l);
          }
        } else place(tile);
      };
      tile.addEventListener("pointerup", end);
      tile.addEventListener("pointercancel", () => { dragging = false; ghost.hidden = true; });
    });
    $("#build-clear").onclick = () => { if (L.answered) return; slots.forEach(unplace); };
    $("#build-check").onclick = () => {
      if (L.answered) return;
      if (slots.some((s) => !s.dataset.k)) { toast("Fill every box first!"); return; }
      const built = slots.map((s) => s.textContent).join("");
      const ok = built === w;
      onChoice($("#build-check"), ok, q, say, built, { slots });
    };
    setTimeout(say, 350);
  }

  /* --- sight words --- */
  function showSight(q) {
    const w = q.word;
    const pool = DR.SIGHT.map((s) => s.w).filter((x) => x !== w);
    const close = pool.filter((x) => x[0].toLowerCase() === w[0].toLowerCase() || Math.abs(x.length - w.length) <= 1);
    const d = shuffle(close).slice(0, 3);
    shuffle(pool).forEach((x) => { if (d.length < 3 && !d.includes(x)) d.push(x); });
    const choices = shuffle([w].concat(d));
    $("#lesson-body").innerHTML =
      promptBar("Listen! Tap the word you hear.", null) +
      '<div class="choices words sight n4">' + choices.map((c) => '<button class="choice word-choice sight-choice" data-v="' + esc(c) + '">' + esc(c) + '</button>').join("") + '</div>' +
      '<div class="reveal" id="reveal" hidden></div>';
    const say = () => DR.speech.speakSeq([{ text: w, rate: 0.75, pauseAfter: 450 }, { text: w, rate: 0.75 }]);
    bindReplay(say);
    $("#lesson-body").querySelectorAll(".choice").forEach((b) => { b.onclick = () => onChoice(b, b.dataset.v === w, q, say, b.dataset.v); });
    setTimeout(say, 350);
  }

  /* --- answer handling: feedback, points, mastery, review --- */
  function onChoice(btn, ok, q, replayPrompt, value, extra) {
    if (L.answered) return;
    const it = item(q.id);
    if (ok) {
      L.answered = true;
      btn.classList.add("correct");
      document.querySelectorAll(".choice").forEach((c) => { if (c !== btn) c.classList.add("dim"); });
      const first = L.mistakesThisQ === 0;
      const pts = first ? 10 : 5;
      save.points += pts;
      it.c++; it.streak = first ? it.streak + 1 : 0;
      if (first) L.correctFirst++;
      if (it.streak >= 1) save.missed = save.missed.filter((id) => id !== q.id);
      L.done++;
      persist(); updatePoints(true); renderProgress();
      DR.music.sfx("correct");
      showPointsFly(pts, btn);
      const fb = $("#feedback");
      const praise = pick(DR.LINES.correct);
      fb.innerHTML = '<div class="fb good">★ ' + praise + ' <span class="pts">+' + pts + '</span></div>';
      // reveal / model the answer
      let after = [];
      if (q.type === "find") {
        const p = DR.PHONEMES[q.letter];
        after = [{ text: praise }, { sound: q.letter }];
      } else if (q.type === "blend" || q.type === "build") {
        const rev = $("#reveal");
        if (rev) { rev.hidden = false; rev.innerHTML = '<span class="reveal-pic">' + (DR.PICTURES[q.word] || "⭐") + '</span><span class="reveal-word">' + q.word.split("").map((l) => "<span>" + l + "</span>").join("") + '</span>'; }
        after = [{ text: praise, pauseAfter: 250 }];
        q.word.split("").forEach((l) => after.push({ sound: l, pauseAfter: 260 }));
        after.push({ text: q.word + "!" });
      } else {
        const rev = $("#reveal");
        if (rev) { rev.hidden = false; rev.innerHTML = '<span class="reveal-word big">' + esc(q.word) + '</span>'; }
        after = [{ text: praise }, { text: q.word + "." }];
      }
      if (q.type === "blend") revealBlendTiles();
      if (extra && extra.slots) extra.slots.forEach((s) => s.classList.add("correct"));
      DR.speech.speakSeq(after, { onend: () => {} });
      const wait = q.type === "find" ? 1700 : 3200;
      setTimeout(() => { if (L && L.q === q) nextStep(); }, wait + Math.min(1500, after.length * 200));
    } else {
      L.mistakesThisQ++;
      btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("wrong", "shake");
      DR.music.sfx("wrong");
      if (L.mistakesThisQ === 1) {
        it.w++; it.streak = 0;
        if (!save.missed.includes(q.id)) save.missed.push(q.id);
        persist();
        // missed items come back later in the same round (once)
        if (!q.retried) { const again = Object.assign({}, q, { retried: true }); const pos = Math.min(L.queue.length, 2 + Math.floor(Math.random() * 2)); L.queue.splice(pos, 0, again); L.total++; renderProgress(); }
        $("#feedback").innerHTML = '<div class="fb try">' + DR.LINES.tryAgain + '</div>';
        setTimeout(() => btn.classList.remove("wrong"), 700);
        replayPrompt();
        if (extra && extra.slots) { setTimeout(() => { extra.slots.forEach((s) => { if (s.dataset.k) { const t = document.querySelector('.bank-tile[data-k="' + s.dataset.k + '"]'); if (t) t.classList.remove("used"); delete s.dataset.k; s.textContent = ""; s.classList.remove("filled"); } }); }, 800); }
      } else {
        // second miss: show and say the correct answer, no points
        L.answered = true;
        it.w++;
        persist();
        let correctEl = null;
        if (q.type === "build") {
          const slots = extra.slots;
          slots.forEach((s, i) => { s.textContent = q.word[i]; s.classList.add("filled", "show-answer"); });
        } else {
          const target = q.type === "find" ? q.letter : q.word;
          document.querySelectorAll(".choice").forEach((c) => { if (c.dataset.v === target) { c.classList.add("correct", "show-answer"); correctEl = c; } else c.classList.add("dim"); });
        }
        $("#feedback").innerHTML = '<div class="fb show">This one is <b>' + esc(q.type === "find" ? q.letter : q.word) + '</b></div>';
        const parts = [{ text: "This one is" }];
        if (q.type === "find") { parts.push({ sound: q.letter }); }  /* letter sound clip, never the letter name */
        else parts.push({ text: q.word + "." });
        DR.speech.speakSeq(parts);
        if (q.type === "blend") revealBlendTiles();
        L.done++; renderProgress();
        setTimeout(() => { if (L && L.q === q) nextStep(); }, 2800);
      }
    }
  }

  /* Blend: tiles stay blank while the question is open; show the letters once it is answered. */
  function revealBlendTiles() {
    document.querySelectorAll(".sound-tile.blank").forEach((t) => {
      t.classList.remove("blank", "lit");
      t.classList.add("revealed");
      const lt = t.querySelector(".tile-letter");
      if (lt) lt.textContent = t.dataset.l;
    });
  }

  function showPointsFly(pts, from) {
    const r = from.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "fly-pts"; el.textContent = "+" + pts;
    el.style.left = r.left + r.width / 2 + "px"; el.style.top = r.top + "px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  /* --- end of lesson: belt ceremony, dex unlocks --- */
  function finishLesson() {
    DR.speech.cancel();
    const stars = L.correctFirst >= L.total * 0.85 ? 3 : L.correctFirst >= L.total * 0.6 ? 2 : 1;
    save.stars += stars;
    let newBelt = false;
    const lvl = L.level;
    if (!L.review) {
      if (!save.belts.includes(lvl.id)) { save.belts.push(lvl.id); newBelt = true; }
      if (L.idx === save.unlocked && save.unlocked < LEVELS.length - 1) save.unlocked++;
      else if (L.idx === save.unlocked && L.idx === LEVELS.length - 1) save.unlocked = LEVELS.length;
    }
    const before = DR.DEX.filter((d) => save.dexSeen && save.dexSeen.includes(d.n));
    const unlockedNow = DR.DEX.filter(dexUnlocked);
    const seen = save.dexSeen || DR.DEX.filter((d) => d.unlock === "start").map((d) => d.n);
    const fresh = unlockedNow.filter((d) => !seen.includes(d.n));
    save.dexSeen = unlockedNow.map((d) => d.n);
    persist();
    setScreen("result");
    const beltHtml = !L.review ? '<div class="award-belt">' + DR.art.belt(lvl, 200) + '</div>' : '<div class="award-belt">🔁</div>';
    stage.innerHTML =
      '<section class="result" style="--bc:' + lvl.color + '">' +
        '<div class="result-card">' +
          '<div class="result-mentor">' + DR.art.creature("rexo") + '</div>' +
          '<h2>' + (L.review ? "Great review!" : newBelt ? "You earned your " + lvl.belt + " Belt!" : lvl.belt + " Belt practice done!") + '</h2>' +
          beltHtml +
          '<div class="stars">' + [1, 2, 3].map((s) => '<span class="star' + (s <= stars ? " on" : "") + '">★</span>').join("") + '</div>' +
          '<p class="result-stats">First-try correct: <b>' + L.correctFirst + '</b> of ' + L.total + ' &nbsp;·&nbsp; Points: <b>' + save.points + '</b></p>' +
          (fresh.length ? '<div class="new-dex"><div class="new-dex-title">New in your Dino Dex!</div><div class="new-dex-row">' + fresh.map((d) => '<div class="new-dex-card">' + DR.art.creature(d.art) + '<b>#' + String(d.n).padStart(3, "0") + " " + d.name + '</b></div>').join("") + '</div></div>' : "") +
          '<div class="result-actions">' +
            '<button class="big-btn secondary" id="res-again">↻ Again</button>' +
            (!L.review && L.idx < LEVELS.length - 1 ? '<button class="big-btn" id="res-next">Next Belt ▶</button>' : "") +
            '<button class="big-btn secondary" id="res-map">🗺️ Map</button>' +
          '</div>' +
        '</div>' +
      '</section>';
    DR.music.sfx(newBelt ? "belt" : "star");
    if (fresh.length) setTimeout(() => DR.music.sfx("unlock"), 900);
    const lines = [];
    if (L.review) lines.push("Great review! Practice makes progress.");
    else if (newBelt) lines.push(DR.LINES.belt.replace("{belt}", lvl.belt));
    else lines.push("Great practice! Keep going.");
    if (fresh.length) lines.push(DR.LINES.dexNew);
    DR.speech.speakSeq(lines);
    $("#res-again").onclick = () => { DR.music.sfx("tap"); L.review ? startReview() : startLevel(L.idx); };
    const nx = $("#res-next"); if (nx) nx.onclick = () => { DR.music.sfx("tap"); startLevel(L.idx + 1); };
    $("#res-map").onclick = () => { DR.music.sfx("tap"); showMap(); };
  }

  /* ---------------- Dino Dex ---------------- */
  function showDex() {
    DR.speech.cancel();
    setScreen("dex");
    const cards = DR.DEX.map((d) => {
      const un = dexUnlocked(d);
      const how = d.unlock === "start" ? "" : typeof d.unlock === "number" ? d.unlock + " points" : (LEVELS.find((l) => l.id === d.unlock) || {}).belt + " Belt";
      return '<button class="dex-card' + (un ? "" : " locked") + '" data-n="' + d.n + '">' +
        '<span class="dex-num">#' + String(d.n).padStart(3, "0") + '</span>' +
        '<span class="dex-art">' + DR.art.creature(d.art, { locked: !un }) + '</span>' +
        '<span class="dex-name">' + (un ? esc(d.name) : "???") + '</span>' +
        '<span class="dex-kind">' + (un ? esc(d.kind) : "🔒 " + esc(how)) + '</span>' +
      '</button>';
    }).join("");
    stage.innerHTML =
      '<section class="dex-screen">' +
        '<div class="dex-head"><h2>📔 Dino Dex</h2><span class="count-pill">' + dexCount() + ' / ' + DR.DEX.length + ' found</span></div>' +
        '<div class="belt-shelf">' + LEVELS.map((l) => '<span class="shelf-belt' + (save.belts.includes(l.id) ? " earned" : "") + '" title="' + l.belt + ' belt">' + DR.art.belt(l, 70) + '<small>' + l.belt + '</small></span>').join("") + '</div>' +
        '<div class="dex-grid">' + cards + '</div>' +
        '<div class="map-actions"><button class="big-btn secondary" id="dex-back">🗺️ Back to Map</button></div>' +
      '</section>';
    $("#dex-back").onclick = () => showMap();
    stage.querySelectorAll(".dex-card").forEach((c) => {
      c.onclick = () => {
        const d = DR.DEX.find((x) => x.n === +c.dataset.n);
        if (!dexUnlocked(d)) { DR.music.sfx("wrong"); DR.speech.speak("Keep practicing to find this friend!"); return; }
        DR.music.sfx("tap");
        openOverlay('<div class="dialog dex-detail"><button class="close-x" aria-label="Close">✕</button><div class="dex-num">#' + String(d.n).padStart(3, "0") + '</div><div class="detail-art">' + DR.art.creature(d.art) + '</div><h3>' + esc(d.name) + '</h3><div class="detail-kind">' + esc(d.kind) + '</div><p>' + esc(d.fact) + '</p><button class="replay-btn" id="detail-say" aria-label="Read aloud">🔊</button></div>');
        $("#detail-say").onclick = () => DR.speech.speak(d.name + ". " + d.kind + ". " + d.fact);
        DR.speech.speak(d.name + ". " + d.fact);
      };
    });
  }

  /* ---------------- overlays: parent area ---------------- */
  function openOverlay(html) {
    overlay.innerHTML = html;
    overlay.hidden = false;
    const x = overlay.querySelector(".close-x");
    if (x) x.onclick = closeOverlay;
    overlay.onclick = (e) => { if (e.target === overlay) closeOverlay(); };
  }
  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ""; DR.speech.cancel(); }

  function parentGate() {
    const a = 3 + Math.floor(Math.random() * 5), b = 4 + Math.floor(Math.random() * 5);
    const ans = a + b;
    const opts = shuffle([ans, ans + 1, ans - 2, ans + 3]);
    openOverlay('<div class="dialog gate"><button class="close-x" aria-label="Close">✕</button><h3>Grown-ups only</h3><p>What is ' + a + ' + ' + b + '?</p><div class="gate-opts">' + opts.map((o) => '<button class="big-btn secondary gate-opt" data-v="' + o + '">' + o + '</button>').join("") + '</div></div>');
    overlay.querySelectorAll(".gate-opt").forEach((b2) => { b2.onclick = () => { if (+b2.dataset.v === ans) parentPanel(); else closeOverlay(); }; });
  }

  function parentPanel() {
    const rows = Object.keys(DR.PHONEMES).map((l) => {
      const it = save.items["L:" + l];
      const cls = !it ? "" : it.streak >= 2 ? "good" : it.w > it.c ? "weak" : "ok";
      return '<button class="snd ' + cls + '" data-l="' + l + '"><b>' + l + '</b><small>' + esc(DR.PHONEMES[l].cue) + '</small></button>';
    }).join("");
    const wordRows = Object.keys(save.items).filter((k) => !k.startsWith("L:")).map((k) => { const it = save.items[k]; return '<span class="wstat ' + (it.streak >= 2 ? "good" : it.w > it.c ? "weak" : "ok") + '">' + esc(k.slice(2)) + '</span>'; }).join("") || "<em>No words practiced yet.</em>";
    openOverlay(
      '<div class="dialog parent"><button class="close-x" aria-label="Close">✕</button>' +
      '<h3>Grown-up corner</h3>' +
      '<div class="setting-row"><span>Music</span><button class="toggle" id="set-music">' + (save.settings.muted ? "Off" : "On") + '</button></div>' +
      '<div class="setting-row"><span>Voice</span><button class="toggle" id="set-voice">' + (save.settings.voice === false ? "Off" : "On") + '</button></div>' +
      '<div class="setting-row"><span>Art style</span><div class="seg"><button class="seg-btn' + (save.settings.style !== "brick" ? " on" : "") + '" data-s="classic">Classic</button><button class="seg-btn' + (save.settings.style === "brick" ? " on" : "") + '" data-s="brick">Brick-built</button></div></div>' +
      '<h4>How Star Academy teaches reading</h4>' +
      '<p class="note">The belts follow a systematic phonics order: letter <b>sounds</b> (not letter names), starting with s, a, t, p, then i, n, m, d, and so on. Then children <b>blend</b> sounds to read short words like <i>cat</i>, <b>build</b> words from sounds (segmenting), review, and learn common <b>sight words</b>. Pictures appear only after a correct answer, so your child reads the letters instead of guessing from a picture. Missed items come back later for more practice. Sit together, and encourage your child to say each sound aloud.</p>' +
      '<p class="note">Letter sounds are recorded sound clips built into the game; words and sentences use your device voice. Tap a sound below to hear it.</p>' +
      '<h4>Letter sounds &amp; progress</h4><div class="snd-grid">' + rows + '</div>' +
      '<h4>Words practiced</h4><div class="wstats">' + wordRows + '</div>' +
      '<div class="setting-row"><span>Belts earned: <b>' + save.belts.length + '</b> / 9 &nbsp; Points: <b>' + save.points + '</b></span><button class="big-btn danger" id="set-reset">Reset progress</button></div>' +
      '</div>');
    $("#set-music").onclick = (e) => { save.settings.muted = !save.settings.muted; persist(); applySettings(); e.target.textContent = save.settings.muted ? "Off" : "On"; };
    $("#set-voice").onclick = (e) => { save.settings.voice = save.settings.voice === false; DR.speech.enabled = save.settings.voice; persist(); e.target.textContent = save.settings.voice ? "On" : "Off"; };
    overlay.querySelectorAll(".seg-btn").forEach((b) => { b.onclick = () => { save.settings.style = b.dataset.s; persist(); applySettings(); parentPanel(); refreshCurrentArt(); }; });
    overlay.querySelectorAll(".snd").forEach((b) => { b.onclick = () => DR.speech.soundWithKey(b.dataset.l); });
    $("#set-reset").onclick = () => {
      if ($("#set-reset").dataset.confirm) { const s = save.settings; save = defaultSave(); save.settings = s; persist(); updatePoints(); closeOverlay(); showTitle(); toast("Progress reset"); }
      else { $("#set-reset").dataset.confirm = "1"; $("#set-reset").textContent = "Tap again to confirm"; }
    };
  }
  function refreshCurrentArt() {
    if (document.body.classList.contains("screen-map")) showMap();
    else if (document.body.classList.contains("screen-dex")) showDex();
    else if (document.body.classList.contains("screen-title")) showTitle();
  }

  /* ---------------- top bar ---------------- */
  $("#btn-home").onclick = () => { DR.music.sfx("tap"); L = null; showMap(); };
  $("#btn-mute").onclick = () => { firstGesture(); save.settings.muted = !save.settings.muted; persist(); applySettings(); if (!save.settings.muted) DR.music.sfx("tap"); };
  $("#btn-dex").onclick = () => { DR.music.sfx("tap"); showDex(); };
  $("#btn-parent").onclick = () => { DR.music.sfx("tap"); parentGate(); };
  $("#brand").onclick = () => showTitle();

  // stop speech when the page is hidden (iOS keeps speaking otherwise)
  document.addEventListener("visibilitychange", () => { if (document.hidden) DR.speech.cancel(); });

  applySettings();
  updatePoints();
  showTitle();

  // test hooks
  DR.app = { showMap, showDex, startLevel, startReview, showTitle, getSave: () => save, getLesson: () => L };
})();
