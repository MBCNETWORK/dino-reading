const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const w of [320, 360, 375]) {
    const page = await browser.newPage({ viewport: { width: w, height: 640 }, isMobile: true, hasTouch: true });
    const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
    await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(300);
    const meas = async (name) => console.log(w, name, 'scrollW', await page.evaluate(() => document.documentElement.scrollWidth), await page.evaluate(() => [...document.querySelector('#topbar').children, ...document.querySelector('#topright').children].filter(e => e.getBoundingClientRect().width).map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).join(' ')));
    await meas('title');
    await page.screenshot({ path: 'shots/r-top-' + w + '-title.png' });
    await page.click('#btn-play'); await page.waitForTimeout(400);
    await meas('map');
    await page.evaluate(() => DR.app.startLevel(0)); await page.waitForTimeout(400);
    await meas('lesson');
    await page.screenshot({ path: 'shots/r-top-' + w + '-lesson.png' });
    await page.click('#btn-dex'); await page.waitForTimeout(400);
    await meas('dex');
    console.log('errors', errs);
    await page.close();
  }
  for (const [w, h] of [[667, 375], [844, 390], [740, 360]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const b = document.querySelector('#btn-play').getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight, scrollH: document.documentElement.scrollHeight, scrollW: document.documentElement.scrollWidth }; });
    console.log('landscape', w + 'x' + h, JSON.stringify(r));
    await page.screenshot({ path: 'shots/r-land-' + w + 'x' + h + '-title.png' });
    await page.close();
  }
  await browser.close();
})();
