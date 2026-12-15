const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => document.fonts.ready);
  console.log(await page.evaluate(() => ({ loaded: [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status), check: document.fonts.check('700 80px Andika') })));
  console.log(await page.evaluate(() => { const b = document.querySelector('.big-btn'); const cs = getComputedStyle(b); return cs.fontFamily + ' | ' + cs.fontWeight; }));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.big-btn' });
  console.log(await cdp.send('CSS.getPlatformFontsForNode', { nodeId }));
  await browser.close();
})();
