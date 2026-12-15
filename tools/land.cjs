const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => DR.app.startLevel(0));
  for (let i = 0; i < 4; i++) { if (await page.$('#teach-next')) { await page.tap('#teach-next'); await page.waitForTimeout(150);} }
  await page.waitForTimeout(500);
  console.log(await page.evaluate(() => ({ sy: scrollY, head: document.querySelector('.lesson-head').getBoundingClientRect().top, bodyH: document.body.scrollHeight, ih: innerHeight })));
  await page.screenshot({ path: '/tmp/land2.png' });
  await browser.close();
})();
