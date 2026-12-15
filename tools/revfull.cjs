const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  // --- scroll-to-top on screen change (sideways phone, map is long) ---
  const page = await browser.newPage({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true });
  page.on('console', m => { if (m.type() === 'error') errs.push('scroll ' + m.text()); });
  page.on('pageerror', e => errs.push('scroll pageerror ' + e.message));
  await page.goto('http://127.0.0.1:8765/index.html'); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.tap('#btn-play'); await page.waitForTimeout(300);
  const out = [];
  for (const [name, act] of [['dex', () => page.tap('#btn-dex')], ['map', () => page.tap('#btn-home')], ['lesson', () => page.evaluate(() => DR.app.startLevel(1))], ['parent-close-map', () => page.evaluate(() => DR.app.showMap())]]) {
    await page.evaluate(() => window.scrollTo(0, 400));
    const before = await page.evaluate(() => window.scrollY);
    await act(); await page.waitForTimeout(300);
    out.push(name + ': before=' + before + ' after=' + (await page.evaluate(() => window.scrollY)));
  }
  console.log(out.join('\n'));
  // sideways lesson screenshots
  await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(800);
  await page.screenshot({ path: 'shots/r-land-blend.png' });
  await page.close();

  // --- second miss on find: log speech + clips ---
  const p2 = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  p2.on('console', m => { if (m.type() === 'error') errs.push('miss ' + m.text()); });
  p2.on('pageerror', e => errs.push('miss pageerror ' + e.message));
  await p2.addInitScript(() => {
    window.__log = [];
    if (window.speechSynthesis) { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__log.push('tts:' + u.text); return sp(u); }; }
    const oc = AudioContext.prototype.decodeAudioData;
  });
  await p2.goto('http://127.0.0.1:8765/index.html'); await p2.evaluate(() => localStorage.clear()); await p2.reload();
  await p2.tap('#btn-play'); await p2.tap('.map-node[data-i="0"]');
  for (let k = 0; k < 4; k++) { if (await p2.$('#teach-next')) { await p2.tap('#teach-next'); await p2.waitForTimeout(100);} }
  await p2.waitForTimeout(300);
  const letter = await p2.evaluate(() => DR.app.getLesson().q.letter);
  await p2.evaluate(() => { window.__log = []; });
  for (let n = 0; n < 2; n++) {
    for (const c of await p2.$$('.choice')) { if ((await c.getAttribute('data-v')) !== letter && !(await c.evaluate(e => e.classList.contains('wrong')))) { await c.tap(); break; } }
    await p2.waitForTimeout(1200);
  }
  await p2.waitForTimeout(800);
  console.log('find second miss, target letter', letter, 'tts log:', JSON.stringify(await p2.evaluate(() => window.__log)), 'lastClip', JSON.stringify(await p2.evaluate(() => DR.speech.lastClip)));
  await p2.close();

  // --- subpath + offline ---
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p3 = await ctx.newPage();
  const bad = [], ext = [];
  p3.on('console', m => { if (m.type() === 'error') errs.push('sub ' + m.text()); });
  p3.on('pageerror', e => errs.push('sub pageerror ' + e.message));
  p3.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); if (!r.url().startsWith('http://127.0.0.1:8766/dino-reading/')) ext.push(r.url()); });
  await p3.goto('http://127.0.0.1:8766/dino-reading/'); await p3.waitForTimeout(2500);
  console.log('subpath sw:', await p3.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? r.scope + ' ' + (r.active ? 'active' : 'pending') : 'none'; }));
  console.log('subpath caches:', JSON.stringify(await p3.evaluate(async () => { const ks = await caches.keys(); const o = {}; for (const k of ks) o[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname.replace('/dino-reading/', '')).length; return o; })));
  await ctx.setOffline(true);
  await p3.reload().catch(e => console.log('offline reload error', e.message));
  await p3.waitForTimeout(800);
  console.log('offline title:', await p3.$eval('.game-title', e => e.innerText.replace(/\s+/g, ' ')).catch(() => 'MISSING'));
  await p3.tap('#btn-play'); await p3.waitForTimeout(300);
  await p3.evaluate(() => DR.app.startLevel(0)); await p3.waitForTimeout(1500);
  const clipOk = await p3.evaluate(async () => { const r = await fetch('audio/qu.mp3'); const b = await r.arrayBuffer(); return r.status + ' ' + b.byteLength + 'B'; }).catch(e => 'fail ' + e.message);
  const fontOk = await p3.evaluate(() => document.fonts.check('20px Andika'));
  console.log('offline lesson visible:', !!(await p3.$('#lesson-body')), 'offline qu clip:', clipOk, 'font Andika loaded:', fontOk);
  await p3.screenshot({ path: 'shots/r-offline-subpath-lesson.png' });
  console.log('bad responses:', bad.join(', ') || 'none');
  console.log('external requests:', ext.join(', ') || 'none');
  console.log(errs.join('\n') || 'no console errors');
  await browser.close();
})();
