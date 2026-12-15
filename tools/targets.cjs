const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 1024, height: 768 }]) {
    const page = await browser.newPage({ viewport: vp, isMobile: vp.width < 500, hasTouch: vp.width < 500 });
    await page.goto('http://127.0.0.1:8765/sub/index.html'.replace('http://127.0.0.1:8765/sub/', global.BASE || 'http://127.0.0.1:8765/'));
    const small = [];
    const scan = async (n) => { await page.waitForTimeout(250); const r = await page.evaluate(() => [...document.querySelectorAll('button, .slot')].filter(b => b.offsetParent !== null && !b.closest('[hidden]')).map(b => { const r = b.getBoundingClientRect(); return { n: b.id || b.className, w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.w < 64 || x.h < 64)); if (r.length) small.push(n + ': ' + r.map(x => x.n + ' ' + x.w + 'x' + x.h).join(', ')); 
      const ov = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (ov) small.push(n + ' OVERFLOW'); };
    await scan('title');
    await page.click('#btn-play'); await scan('map');
    for (const i of [0, 5, 6, 7, 8]) { await page.evaluate((i) => DR.app.startLevel(i), i); await scan('lvl' + i + 'teach'); for (let k = 0; k < 6; k++) { if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(80);} } await scan('lvl' + i); }
    await page.evaluate(() => DR.app.showDex()); await scan('dex');
    console.log(vp.width + 'x' + vp.height, small.length ? '\n  ' + small.join('\n  ') : 'all targets >= 64');
    await page.close();
  }
  await browser.close();
})();
