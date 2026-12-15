const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto('http://127.0.0.1:8765/index.html');
  const chk = async (n) => { await page.waitForTimeout(300); const r = await page.evaluate(() => { const W = innerWidth; const out = []; document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) out.push((e.id || (typeof e.className === 'string' ? e.className : e.tagName)) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right)); }); return { sw: document.documentElement.scrollWidth, out: out.slice(0, 6) }; }); console.log(n, JSON.stringify(r)); };
  await chk('title');
  await page.tap('#btn-play'); await chk('map');
  for (const i of [0, 5, 6, 8]) { await page.evaluate((i) => DR.app.startLevel(i), i); await chk('level' + i); 
    for (let k = 0; k < 6; k++) { if (await page.$('#teach-next')) { await page.tap('#teach-next'); await page.waitForTimeout(100);} }
    await chk('level' + i + ' q'); }
  await page.evaluate(() => DR.app.showDex()); await chk('dex');
  await page.evaluate(() => DR.app.showMap()); await page.tap('#btn-parent');
  const gp = await page.$eval('.gate p', e => e.textContent); const m = gp.match(/(\d+) \+ (\d+)/); const ans = +m[1] + +m[2];
  for (const b of await page.$$('.gate-opt')) { if ((await b.textContent()) == ans) { await b.tap(); break; } }
  await chk('parent');
  await page.screenshot({ path: '/tmp/parent-portrait.png' });
  await browser.close();
})();
