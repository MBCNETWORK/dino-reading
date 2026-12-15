const { chromium } = require('/workspace/game-dev/dad-runner/tools/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.addInitScript(() => {
    window.__log = [];
    const sp = speechSynthesis.speak.bind(speechSynthesis), ca = speechSynthesis.cancel.bind(speechSynthesis);
    speechSynthesis.speak = (u) => { window.__log.push('speak:' + JSON.stringify(u.text) + '@' + u.rate.toFixed(2)); try { return sp(u); } catch (e) { window.__log.push('ERR ' + e.message); } };
    speechSynthesis.cancel = () => { window.__log.push('cancel'); return ca(); };
  });
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.click('#btn-play'); await page.waitForTimeout(300);
  await page.click('.map-node[data-i="0"]'); await page.waitForTimeout(1500);
  console.log('teach:', await page.evaluate(() => window.__log.join(' | ')));
  await page.evaluate(() => { window.__log = []; });
  for (let k = 0; k < 4; k++) { if (await page.$('#teach-next')) { await page.click('#teach-next'); await page.waitForTimeout(100);} }
  await page.waitForTimeout(2500);
  console.log('find:', await page.evaluate(() => window.__log.join(' | ')));
  await page.evaluate(() => { window.__log = []; DR.app.startLevel(5); }); await page.waitForTimeout(5000);
  console.log('blend:', await page.evaluate(() => window.__log.join(' | ')));
  console.log('music ctx:', await page.evaluate(() => DR.music.ctx && DR.music.ctx.state + ' playing=' + DR.music.playing + ' gain=' + DR.music.musicGain.gain.value.toFixed(3)));
  await browser.close();
})();
