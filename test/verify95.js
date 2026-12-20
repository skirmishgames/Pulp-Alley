// verify95.js: Resources page. The tab and the home tile open it, every image
// loads, every download link points at a file in the repo, the jump links
// scroll to their section, and phones get no sideways scrolling.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8995;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(p => fs.existsSync(p));

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  try {
    for (const vp of [{ width: 1300, height: 900 }, { width: 390, height: 844 }]) {
      const page = await (await browser.newContext({ viewport: vp })).newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      await page.goto(URL);
      await page.click('.home-tile[href="#resources"]');
      await page.waitForSelector('#tab-resources.active');
      assert.strictEqual(new globalThis.URL(page.url()).hash, '#resources');
      ok(`${vp.width}px: home tile opens Resources`);

      await page.evaluate(() => Promise.all([...document.querySelectorAll('#tab-resources img')].map(i => { i.loading = 'eager'; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); })));
      const imgs = await page.$$eval('#tab-resources img', is => is.map(i => ({ src: i.getAttribute('src'), w: i.naturalWidth, alt: i.alt })));
      assert.ok(imgs.length >= 13);
      imgs.forEach(i => { assert.ok(i.w > 0, 'image failed: ' + i.src); assert.ok(i.alt, 'no alt: ' + i.src); });
      ok(`${vp.width}px: all ${imgs.length} images load and have alt text`);

      const links = await page.$$eval('#tab-resources a[download]', as => as.map(a => a.getAttribute('href')));
      assert.strictEqual(links.length, 6);
      links.forEach(h => assert.ok(fs.statSync(path.join(ROOT, h)).size > 1000, 'missing download: ' + h));
      ok(`${vp.width}px: 6 download links point at real files`);
      assert.strictEqual(await page.$eval('#res-dividers a.btn-primary', a => a.getAttribute('href')), '#dividers');
      ok(`${vp.width}px: Binder dividers links to the dividers page`);

      await page.click('a[data-res="res-plotpoints"]');
      await page.waitForTimeout(900);
      assert.ok(await page.$eval('#res-plotpoints', e => e.getBoundingClientRect().top) < 160, 'plot point section not at top');
      ok(`${vp.width}px: jump link scrolls to Plot point markers`);

      await page.click('a[data-res="res-bursts"]');
      await page.waitForTimeout(900);
      const top = await page.$eval('#res-bursts', e => e.getBoundingClientRect().top);
      assert.ok(top >= 0 && top < 160, 'burst section not at top: ' + top);
      ok(`${vp.width}px: jump link scrolls to Burst templates`);

      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, 'page scrolls sideways by ' + over);
      ok(`${vp.width}px: no sideways scrolling`);

      if (vp.width > 800) {
        await page.goto(URL);
        await page.click('nav.tabs .tab-btn[data-tab="resources"]');
        await page.waitForSelector('#tab-resources.active');
        ok('top bar button opens Resources');
      }
      assert.deepStrictEqual(errors, []);
      ok(`${vp.width}px: no page errors`);
    }
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
