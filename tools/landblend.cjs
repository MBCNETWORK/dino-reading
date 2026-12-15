
const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w,h] of [[667,375],[844,390],[740,360]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForTimeout(300);
    await page.evaluate(() => DR.app.startLevel(5)); await page.waitForTimeout(600);
    const info = await page.evaluate(() => {
      const rect = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.height)]; };
      const ch = [...document.querySelectorAll('.word-choice')].map(e => Math.round(e.getBoundingClientRect().bottom));
      return { topbar: rect('#topbar'), head: rect('.lesson-head'), prompt: rect('.prompt'), tiles: rect('.blend-tiles'), choicesBottom: Math.max(...ch), body: rect('.lesson-body'), scrollH: document.documentElement.scrollHeight, vh: innerHeight };
    });
    console.log(w + 'x' + h, JSON.stringify(info));
    await page.screenshot({ path: 'shots/r2-land-' + w + 'x' + h + '-blend.png', fullPage: true });
    await page.close();
  }
  await browser.close();
})();
