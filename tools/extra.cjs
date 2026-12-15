const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errs = [], bad = [], ext = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); if (!r.url().startsWith('http://127.0.0.1:8766/')) ext.push(r.url()); });
  await page.addInitScript(() => {
    window.__spoken = []; window.__cancels = 0;
    if (window.speechSynthesis) {
      const sp = speechSynthesis.speak.bind(speechSynthesis), ca = speechSynthesis.cancel.bind(speechSynthesis);
      speechSynthesis.speak = (u) => { window.__spoken.push({ t: u.text, rate: u.rate, voice: u.voice && u.voice.name, lang: u.lang }); return sp(u); };
      speechSynthesis.cancel = () => { window.__cancels++; return ca(); };
    }
  });
  await page.goto('http://127.0.0.1:8766/dino-reading/');
  await page.evaluate(() => localStorage.clear()); await page.reload();
  const log = [];
  await page.click('#btn-play');
  // wrong twice on letter question
  await page.click('.map-node[data-i="0"]');
  for (let k = 0; k < 4; k++) { if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(100);} }
  await page.waitForTimeout(300);
  let q = await page.evaluate(() => DR.app.getLesson().q.letter);
  for (const c of await page.$$('.choice')) { if ((await c.getAttribute('data-v')) !== q) { await c.click(); break; } }
  await page.waitForTimeout(300);
  log.push('after 1st wrong: fb=' + (await page.$eval('#feedback', e => e.innerText)) + ' missed=' + JSON.stringify(await page.evaluate(() => DR.app.getSave().missed)) + ' queueHasRetry=' + await page.evaluate(() => DR.app.getLesson().queue.some(x => x.retried)));
  await page.screenshot({ path: '../shots/14-wrong-feedback.png' });
  for (const c of await page.$$('.choice')) { if ((await c.getAttribute('data-v')) !== q && !(await c.evaluate(e => e.classList.contains('wrong')))) { await c.click(); break; } }
  await page.waitForTimeout(300);
  log.push('after 2nd wrong: fb=' + (await page.$eval('#feedback', e => e.innerText)) + ' shown=' + await page.$$eval('.show-answer', e => e.map(x => x.textContent).join(',')));
  await page.screenshot({ path: '../shots/15-show-answer.png' });
  await page.waitForTimeout(3000);
  // build: drag test
  await page.evaluate(() => DR.app.startLevel(6)); await page.waitForTimeout(400);
  const w = await page.evaluate(() => DR.app.getLesson().q.word);
  for (const ch of w) {
    const tiles = await page.$$('.bank-tile:not(.used)');
    let src = null;
    for (const t of tiles) { if ((await t.textContent()) === ch) { src = t; break; } }
    const slots = await page.$$('.slot:not(.filled)');
    const a = await src.boundingBox(), b = await slots[0].boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(a.x + a.width / 2 + 15, a.y + a.height / 2 + 5, { steps: 3 });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(100);
  }
  const built = await page.$$eval('.slot', s => s.map(x => x.textContent).join(''));
  log.push('drag built "' + built + '" for word "' + w + '"');
  await page.screenshot({ path: '../shots/16-build-dragged.png' });
  await page.click('#build-check'); await page.waitForTimeout(500);
  log.push('build check fb=' + (await page.$eval('#feedback', e => e.innerText)) + ' reveal=' + (await page.$eval('#reveal', e => e.hidden ? 'hidden' : e.innerText.replace(/\s+/g, ''))));
  await page.screenshot({ path: '../shots/17-build-correct.png' });
  // blend correct reveal
  await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(400);
  const bw = await page.evaluate(() => DR.app.getLesson().q.word);
  for (const c of await page.$$('.choice')) { if ((await c.getAttribute('data-v')) === bw) { await c.click(); break; } }
  await page.waitForTimeout(600);
  log.push('blend reveal=' + (await page.$eval('#reveal', e => e.hidden ? 'hidden' : e.innerText.replace(/\s+/g, ' '))));
  await page.screenshot({ path: '../shots/18-blend-correct.png' });
  // persistence
  await page.reload(); await page.waitForTimeout(300);
  log.push('after reload points=' + (await page.$eval('#points-num', e => e.textContent)) + ' play label=' + (await page.$eval('#btn-play', e => e.innerText.trim())));
  // dex detail
  await page.click('#btn-dex'); await page.click('.dex-card[data-n="1"]'); await page.waitForTimeout(300);
  await page.screenshot({ path: '../shots/19-dex-detail.png' });
  await page.keyboard.press('Escape').catch(()=>{});
  log.push('speech supported=' + await page.evaluate(() => DR.speech.supported) + ' voices=' + await page.evaluate(() => speechSynthesis.getVoices().length));
  const spoken = await page.evaluate(() => window.__spoken);
  log.push('utterances=' + spoken.length + ' cancels=' + await page.evaluate(() => window.__cancels));
  log.push('sample: ' + JSON.stringify(spoken.slice(0, 14)));
  log.push('rates: ' + JSON.stringify([...new Set(spoken.map(s => s.rate))]));
  console.log(log.join('\n'));
  console.log('bad responses: ' + (bad.join(', ') || 'none'));
  console.log('external requests: ' + (ext.join(', ') || 'none'));
  console.log(errs.join('\n') || 'no console errors');
  await browser.close();
})();
