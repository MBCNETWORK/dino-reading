const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(500);
  console.log(await page.evaluate(() => { const c = document.querySelector('.title-card'); const cs = getComputedStyle(c); const s = document.querySelector('#stage'); return { w: cs.width, minw: cs.minWidth, maxw: cs.maxWidth, pad: cs.padding, stageW: s.getBoundingClientRect().width, ts: document.querySelector('.title-screen').getBoundingClientRect().width, grid: getComputedStyle(document.querySelector('.title-screen')).gridTemplateColumns }; }));
  await browser.close();
})();
