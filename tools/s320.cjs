const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const w of [320, 360, 375]) {
  const page = await browser.newPage({ viewport: { width: w, height: 640 }, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(300);
  console.log(w, await page.evaluate(() => document.documentElement.scrollWidth), await page.evaluate(() => [...document.querySelector('#topbar').children, ...document.querySelector('#topright').children].map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().width)).join(' ')));
  if (w === 375) await page.screenshot({ path: '/tmp/p375.png' });
  if (w === 390) {}
  await page.close();
  }
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/p390-title.png' });
  await browser.close();
})();
