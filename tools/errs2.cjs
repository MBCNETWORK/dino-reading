const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('response', r => console.log(r.status(), r.url()));
  page.on('requestfailed', r => console.log('failed', r.url(), r.failure()));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForTimeout(800);
  console.log(await page.evaluate(() => ({ dr: typeof DR, keys: typeof DR !== 'undefined' ? Object.keys(DR) : null, scripts: [...document.scripts].map(s => s.src) })));
  await browser.close();
})();
