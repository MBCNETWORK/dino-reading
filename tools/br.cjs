const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(300);
  console.log(await page.evaluate(() => { const b = document.querySelector('#brand'); const s = b.querySelector('.brand-star'); return { b: b.getBoundingClientRect(), s: s.getBoundingClientRect(), sd: getComputedStyle(s).display, sf: getComputedStyle(s).fontSize, html: b.outerHTML }; }));
  await browser.close();
})();
