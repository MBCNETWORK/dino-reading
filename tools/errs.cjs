const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', m => console.log(m.type() + ': ' + m.text()));
  page.on('pageerror', e => console.log('pageerror: ' + e.message + '\n' + e.stack));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForTimeout(800);
  console.log('stage len', (await page.$eval('#stage', e => e.innerHTML)).length);
  await browser.close();
})();
