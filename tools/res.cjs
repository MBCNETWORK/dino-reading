const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  await page.evaluate(() => { const s = DR.app.getSave(); s.settings.style = 'classic'; });
  await page.click('#btn-play'); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/map-vp.png' });
  await page.evaluate(() => { DR.app.startLevel(0); const L = DR.app.getLesson(); });
  // finish quickly by answering
  for (let g = 0; g < 60; g++) {
    if (await page.$('.result')) break;
    if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(60); continue; }
    const q = await page.evaluate(() => { const L = DR.app.getLesson(); return L && L.q ? L.q.letter : null; });
    for (const c of await page.$$('.choice')) { if ((await c.getAttribute('data-v')) === q) { await c.click(); break; } }
    await page.waitForTimeout(200);
    if (q && !(await page.$('.result'))) { await page.screenshot({ path: '/tmp/correct-fb.png' }).catch(()=>{}); }
    await page.waitForTimeout(2300);
  }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/result-vp.png', fullPage: true });
  console.log(await page.evaluate(() => JSON.stringify([...document.querySelectorAll('.star')].map(s => s.className + getComputedStyle(s).color + getComputedStyle(s).opacity))));
  await browser.close();
})();
