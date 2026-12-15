// verify77.js: the home page. It opens first, every tile goes to its page,
// the logo always comes back home, it shows what is saved and the latest
// fan scenarios, and it fits phones.
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8977;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL);
    await page.waitForTimeout(600);
    assert(await page.isVisible('#tab-home'), 'home opens first');
    assert(!(await page.isVisible('#tab-designer')));
    assert.strictEqual(await page.textContent('.home-title'), 'Pulp Alley Workshop');
    assert.strictEqual(await page.locator('.tab-btn.active').count(), 0, 'no menu item is lit on the home page');
    assert.strictEqual(await page.evaluate(() => location.hash), '');
    ok('The home page opens first, with no menu item lit');

    // Every tile leads to its page, and the logo always comes back home.
    const tiles = await page.$$eval('.home-tile', as => as.map(a => a.getAttribute('href').slice(1)));
    assert.deepStrictEqual(tiles, ['designer', 'adventure', 'vehicles', 'gallery', 'print', 'roster', 'scenarios', 'scenario-gen', 'scenario-design', 'scenario-guide', 'submit', 'quickref', 'rules-index', 'buying-guide']);
    for (const t of tiles) {
      await page.click(`.home-tile[href="#${t}"]`);
      await page.waitForTimeout(250);
      assert(await page.isVisible('#tab-' + t), t + ' opens');
      const hh = await page.evaluate(() => location.hash);
      assert(t === 'scenario-gen' ? hh.startsWith('#scenario-gen/') : hh === '#' + t, hh);
      await page.click('#brand-home');
      await page.waitForTimeout(200);
      assert(await page.isVisible('#tab-home'), 'logo goes home from ' + t);
      assert.strictEqual(await page.evaluate(() => location.hash), '');
    }
    ok('All 14 tiles open their page, and the logo brings you back home each time');

    await page.click('.home-cta a[href="#designer"]');
    await page.waitForSelector('#tab-designer', { state: 'visible' });
    await page.click('#brand-home');
    await page.click('.home-cta a[href="#scenarios"]');
    await page.waitForSelector('.sc-fan-item');
    await page.click('#brand-home');
    ok('The two main buttons open Character Cards and Fan scenarios');

    // Latest fan scenarios and saved counts.
    await page.waitForSelector('.home-latest-item');
    assert.strictEqual(await page.locator('.home-latest-item').count(), 3);
    assert.strictEqual(await page.locator('.home-latest-item svg').count(), 3);
    assert(/Nothing saved yet/.test(await page.textContent('#home-counts')));
    await page.click('.home-latest-item >> nth=0');
    await page.waitForSelector('.sc-reader');
    ok('Latest fan scenarios show with their maps and open the scenario');

    await page.goto(URL + '#designer');
    await page.fill('#f-name', 'Home Test');
    await page.click('#btn-save-card');
    await page.waitForTimeout(400);
    await page.click('#brand-home');
    await page.waitForTimeout(300);
    assert.strictEqual(await page.textContent('#home-counts'), 'You have 1 character card saved in this browser.');
    ok('Your workshop counts what is saved in this browser');

    // Reload on the home page stays home; a page address still opens its page.
    await page.reload(); await page.waitForTimeout(400);
    assert(await page.isVisible('#tab-home'));
    await page.goto(URL + '#rules-index'); await page.waitForTimeout(400);
    assert(await page.isVisible('#tab-rules-index'));
    ok('Reload stays home, and page addresses still open their page');
    assert.deepStrictEqual(errors, []);
    await page.close();

    // Phone
    const ctx = await browser.newContext({ ...devices['iPhone 14'], deviceScaleFactor: 1 });
    const ph = await ctx.newPage();
    await ph.goto(URL); await ph.waitForTimeout(500);
    assert(!(await ph.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'no sideways scroll');
    assert(await ph.$eval('#btn-view-card', b => b.hidden), 'no View card button on the home page');
    const cta = await ph.locator('.home-cta a').first().boundingBox();
    assert(cta.y + cta.height < 664, 'first button is on the first screen');
    ok('Phone: home fits the width and the main button is on the first screen');
    await ctx.close();
  } catch (err) {
    console.error('FAILED:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
