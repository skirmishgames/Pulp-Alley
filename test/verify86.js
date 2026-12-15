// verify86.js: the Character Cards designer has a "← My Cards" button at the top.
// It opens My Cards, keeps the unsaved form as it was, and works on a phone.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8986;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://localhost:${PORT}/index.html#designer`);
  await page.waitForTimeout(400);
  assert(await page.isVisible('#btn-back-gallery'));
  assert.strictEqual((await page.textContent('#btn-back-gallery')).trim(), '← My Cards');
  ok('the designer shows a "← My Cards" button');

  await page.fill('#f-name', 'Half Done');
  await page.click('#btn-back-gallery');
  await page.waitForTimeout(250);
  assert(await page.isVisible('#tab-gallery'));
  assert(!(await page.isVisible('#tab-designer')));
  assert.strictEqual(await page.evaluate(() => location.hash), '#gallery');
  ok('it opens My Cards');

  await page.$eval('.tab-btn[data-tab="designer"]', b => b.click());
  await page.waitForTimeout(200);
  assert.strictEqual(await page.inputValue('#f-name'), 'Half Done');
  ok('the unsaved form is still there when you come back');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  assert(await page.isVisible('#btn-back-gallery'));
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(over <= 1, 'sideways scroll ' + over);
  ok('visible on a phone with no sideways scroll');
  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL ' + (e && e.stack || e)); process.exit(1); });
