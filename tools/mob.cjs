const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [name, vp] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }], ['ipad', { width: 820, height: 1180 }]]) {
    const page = await browser.newPage({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    page.on('console', m => { if (m.type() === 'error') errs.push(name + ' ' + m.text()); });
    page.on('pageerror', e => errs.push(name + ' pageerror ' + e.message));
    await page.goto('http://127.0.0.1:8765/index.html');
    await page.evaluate(() => localStorage.clear()); await page.reload();
    await page.screenshot({ path: '../shots/m-' + name + '-title.png' });
    await page.tap('#btn-play'); await page.waitForTimeout(300);
    await page.screenshot({ path: '../shots/m-' + name + '-map.png' });
    await page.evaluate(() => DR.app.startLevel(0));
    for (let i = 0; i < 4; i++) { if (await page.$('#teach-next')) { await page.tap('#teach-next'); await page.waitForTimeout(150);} }
    await page.waitForTimeout(300);
    await page.screenshot({ path: '../shots/m-' + name + '-letter.png' });
    await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(300);
    await page.screenshot({ path: '../shots/m-' + name + '-blend.png' });
    await page.evaluate(() => DR.app.startLevel(6)); await page.waitForTimeout(300);
    await page.screenshot({ path: '../shots/m-' + name + '-build.png' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    console.log(name, 'horizontal overflow:', over);
    await page.close();
  }
  console.log(errs.join('\n') || 'no console errors');
  await browser.close();
})();
