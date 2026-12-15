const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 3 });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => { DR.app.startLevel(0); });
  await page.waitForTimeout(300);
  for (let i = 0; i < 4; i++) { if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(150);} }
  const el = await page.$('.letter-choice');
  await el.screenshot({ path: '/tmp/crop-letter.png' });
  await browser.close();
})();
