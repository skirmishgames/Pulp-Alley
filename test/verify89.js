// verify89.js: the header has a "Cards Design" menu (Character, Adventure and
// Vehicle Cards) and My Cards as its own one-click button. Print is opened
// from My Cards, keeps My Cards lit, has "← My Cards", and #print still works.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8989;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);
const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p));
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForTimeout(400);

  assert.strictEqual((await page.textContent('.menu-btn[aria-controls="menu-cards"]')).trim(), 'Cards Design');
  await page.click('.menu-btn[aria-controls="menu-cards"]');
  const items = await page.$$eval('#menu-cards .tab-btn', b => b.map(x => x.dataset.tab));
  assert.deepStrictEqual(items, ['designer', 'adventure', 'vehicles']);
  await page.keyboard.press('Escape');
  ok('"Cards Design" holds Character, Adventure and Vehicle Cards');

  const navOrder = await page.$$eval('nav.tabs > *', els => els.map(e => e.matches('.menu') ? e.querySelector('.menu-btn').textContent.trim() : e.textContent.trim()));
  assert.strictEqual(navOrder[0], 'Cards Design');
  assert.strictEqual(navOrder[1], 'My Cards');
  await page.click('nav.tabs > .tab-btn[data-tab="gallery"]');
  await page.waitForTimeout(250);
  assert(await page.isVisible('#tab-gallery'));
  assert(await page.$eval('nav.tabs > .tab-btn[data-tab="gallery"]', b => b.classList.contains('active')));
  ok('My Cards is its own button next to Cards Design and opens in one click');

  await page.click('#go-print');
  await page.waitForTimeout(300);
  assert(await page.isVisible('#tab-print'));
  assert.strictEqual(await page.evaluate(() => location.hash), '#print');
  assert(await page.$eval('nav.tabs > .tab-btn[data-tab="gallery"]', b => b.classList.contains('active')), 'My Cards stays lit on Print');
  assert(!(await page.$eval('.menu[data-menu="cards"]', m => m.classList.contains('active'))));
  await page.click('#btn-print-back');
  await page.waitForTimeout(250);
  assert(await page.isVisible('#tab-gallery'));
  ok('Print opens from My Cards, keeps My Cards lit, and "← My Cards" goes back');

  await page.goto(`http://localhost:${PORT}/index.html#print`);
  await page.waitForTimeout(400);
  assert(await page.isVisible('#tab-print'));
  ok('a #print link still opens the Print page');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  const row = await page.evaluate(() => { const n = document.querySelector('nav.tabs'); const tops = new Set([...n.children].map(c => Math.round(c.getBoundingClientRect().top))); return tops.size; });
  assert.strictEqual(row, 1, 'menu stays on one row on a phone');
  ok('phone: the menu stays on one row');
  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
