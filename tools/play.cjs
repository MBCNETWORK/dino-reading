const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errs.push('requestfailed ' + r.url()));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.click('#btn-play');
  await page.waitForTimeout(300);
  const log = [];
  async function playLevel(i, wrongFirst) {
    await page.evaluate((i) => DR.app.startLevel(i), i);
    await page.waitForTimeout(200);
    let guard = 0, wrongs = 0;
    while (guard++ < 80) {
      if (await page.$('.result')) break;
      if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(80); continue; }
      const q = await page.evaluate(() => { const L = DR.app.getLesson(); return L && L.q ? { type: L.q.type, letter: L.q.letter, word: L.q.word } : null; });
      if (!q) { await page.waitForTimeout(200); continue; }
      if (q.type === 'build') {
        // tap letters in order
        const target = (wrongFirst && wrongs === 0) ? q.word.split('').reverse().join('') : q.word;
        if (wrongFirst && wrongs === 0) wrongs++;
        for (const ch of q.word) {
          const tiles = await page.$$('.bank-tile:not(.used)');
          for (const t of tiles) { if ((await t.textContent()) === ch) { await t.click(); break; } }
        }
        if (target !== q.word) { await page.click('#build-clear'); for (const ch of target) { const tiles = await page.$$('.bank-tile:not(.used)'); for (const t of tiles) { if ((await t.textContent()) === ch) { await t.click(); break; } } } }
        await page.click('#build-check');
      } else {
        const target = q.type === 'find' ? q.letter : q.word;
        const choices = await page.$$('.choice');
        let clicked = false;
        const answered = await page.evaluate(() => DR.app.getLesson().answered);
        if (wrongFirst && wrongs < 1) {
          for (const c of choices) { if ((await c.getAttribute('data-v')) !== target) { await c.click(); wrongs++; clicked = true; break; } }
          await page.waitForTimeout(900);
        }
        if (!clicked || true) {
          const cs = await page.$$('.choice');
          for (const c of cs) { if ((await c.getAttribute('data-v')) === target) { await c.click(); break; } }
        }
      }
      // wait until question changes or result
      const before = await page.evaluate(() => { const L = DR.app.getLesson(); return L ? L.done + ':' + (L.q && (L.q.id + (L.q.retried ? 'r' : ''))) : 'x'; });
      for (let k = 0; k < 40; k++) {
        await page.waitForTimeout(150);
        if (await page.$('.result')) break;
        const now = await page.evaluate(() => { const L = DR.app.getLesson(); return L ? L.done + ':' + (L.q && (L.q.id + (L.q.retried ? 'r' : ''))) : 'x'; });
        if (now !== before && !(await page.evaluate(() => DR.app.getLesson() && DR.app.getLesson().answered))) break;
      }
    }
    await page.waitForSelector('.result', { timeout: 5000 }).catch(() => log.push('level ' + i + ' no result'));
    const txt = await page.$eval('.result-card', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
    log.push('level ' + i + ': ' + txt);
  }
  await playLevel(0, true);
  await page.screenshot({ path: '../shots/09-belt-award.png' });
  for (let i = 1; i <= 8; i++) await playLevel(i, false);
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('dinoReadingSave.v1')));
  log.push('save belts=' + save.belts.join(',') + ' unlocked=' + save.unlocked + ' points=' + save.points + ' dexSeen=' + (save.dexSeen || []).join(','));
  await page.click('#res-map');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '../shots/10-map-progress.png', fullPage: true });
  await page.click('#btn-review'); await page.waitForTimeout(300);
  log.push('review first q: ' + (await page.$eval('#lesson-body', e => e.innerText.replace(/\s+/g, ' '))));
  // parent
  await page.click('#btn-home');
  await page.click('#btn-parent');
  const gp = await page.$eval('.gate p', e => e.textContent);
  const m = gp.match(/(\d+) \+ (\d+)/); const ans = +m[1] + +m[2];
  for (const b of await page.$$('.gate-opt')) { if ((await b.textContent()) == ans) { await b.click(); break; } }
  await page.waitForTimeout(300);
  await page.screenshot({ path: '../shots/11-parent.png' });
  log.push('parent: ' + (await page.$eval('.dialog', e => e.innerText.slice(0, 80).replace(/\s+/g, ' '))));
  await page.click('.seg-btn[data-s="brick"]'); await page.waitForTimeout(300);
  await page.click('.close-x');
  await page.screenshot({ path: '../shots/12-map-brick.png', fullPage: true });
  await page.click('#btn-dex'); await page.waitForTimeout(300);
  await page.screenshot({ path: '../shots/13-dex-brick.png', fullPage: true });
  log.push('style: ' + await page.evaluate(() => document.body.className));
  await page.click('#btn-mute');
  log.push('muted: ' + await page.evaluate(() => JSON.parse(localStorage.getItem('dinoReadingSave.v1')).settings.muted));
  console.log(log.join('\n'));
  console.log(errs.join('\n') || 'no console errors');
  await browser.close();
})();
