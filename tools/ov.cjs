const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(500);
  console.log(await page.evaluate(() => { const W = innerWidth; const out = []; document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) out.push((e.id || e.className) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right) + ' w' + Math.round(r.width)); }); return { W, sw: document.documentElement.scrollWidth, out }; }));
  const p2 = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  await p2.goto('http://127.0.0.1:8765/index.html');
  await p2.evaluate(() => DR.app.startLevel(0)); await p2.waitForTimeout(300);
  console.log(await p2.evaluate(() => ({ sy: scrollY, top: document.querySelector('.lesson-head').getBoundingClientRect().top, bar: document.querySelector('#topbar').getBoundingClientRect() })));
  await browser.close();
})();
