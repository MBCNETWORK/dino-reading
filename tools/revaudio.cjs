const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
  const audioReqs = []; page.on('response', r => { if (r.url().includes('/audio/')) audioReqs.push(r.status() + ' ' + r.url().split('/').pop() + ' ' + r.headers()['content-type']); });
  await page.addInitScript(() => {
    window.__log = [];
    window.speechSynthesis && (speechSynthesis.speak = (u) => { window.__log.push('tts:' + u.text); setTimeout(() => u.onend && u.onend(), 200); });
    const orig = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.sampleRate === 22050 && this.buffer.duration > 0.05) window.__log.push('clip:' + this.buffer.duration.toFixed(2)); return orig.apply(this, a); };
  });
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(1500);
  await page.click('#btn-play'); await page.waitForTimeout(300);
  // Purple belt = blending (index 5)
  await page.evaluate(() => { const s = DR.app.getSave(); s.unlocked = 8; });
  await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(3500);
  console.log('blend log', JSON.stringify(await page.evaluate(() => window.__log)));
  const tilesBefore = await page.evaluate(() => [...document.querySelectorAll('.sound-tile')].map(t => t.textContent.trim() || '(blank)').join('|'));
  console.log('tiles before answer:', tilesBefore, 'lit count seen?', await page.evaluate(() => document.querySelectorAll('.sound-tile.blank').length));
  await page.screenshot({ path: 'shots/r-blend-question.png' });
  // answer correctly
  const word = await page.evaluate(() => DR.app.getLesson().q.word);
  await page.click('.word-choice[data-v="' + word + '"]'); await page.waitForTimeout(600);
  console.log('tiles after answer:', await page.evaluate(() => [...document.querySelectorAll('.sound-tile')].map(t => t.textContent.trim() || '(blank)').join('|')));
  await page.screenshot({ path: 'shots/r-blend-answered.png' });
  await page.waitForTimeout(3500);
  console.log('after feedback log', JSON.stringify(await page.evaluate(() => window.__log)));
  // teach screen: tap letter
  await page.evaluate(() => DR.app.startLevel(0)); await page.waitForTimeout(1500);
  await page.evaluate(() => { window.__log = []; });
  await page.click('#teach-letter'); await page.waitForTimeout(1500);
  console.log('teach tap log', JSON.stringify(await page.evaluate(() => window.__log)));
  await page.screenshot({ path: 'shots/r-teach.png' });
  console.log('audio responses', audioReqs.length, [...new Set(audioReqs)].slice(0, 30).join(', '));
  console.log('lastClip', JSON.stringify(await page.evaluate(() => DR.speech.lastClip)));
  console.log('sw', await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? (r.active ? 'active ' + r.active.scriptURL : 'registered') : 'none'; }));
  console.log('caches', JSON.stringify(await page.evaluate(async () => { const ks = await caches.keys(); const out = {}; for (const k of ks) out[k] = (await (await caches.open(k)).keys()).length; return out; })));
  console.log('errors', errs);
  await browser.close();
})();
