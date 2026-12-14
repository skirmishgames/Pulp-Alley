// verify85.js: My Cards, "Delete selected". The button is hidden until a card is
// selected, shows the count, asks once naming the cards, moves all of them to
// Recently Deleted (restorable), and leaves unselected cards alone. Cancelling
// deletes nothing.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8985;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  let answer = true; const msgs = [];
  page.on('dialog', async d => { msgs.push(d.message()); answer ? await d.accept() : await d.dismiss(); });
  await page.goto(`http://localhost:${PORT}/index.html#designer`);
  await page.waitForTimeout(400);
  for (const n of ['Alpha', 'Bravo', 'Charlie', 'Delta']) {
    await page.fill('#f-name', n);
    await page.click('#btn-save-card');
    await page.waitForTimeout(250);
    await page.click('#btn-new-card');
    await page.waitForTimeout(150);
  }
  await page.$eval('.tab-btn[data-tab="gallery"]', b => b.click());
  await page.waitForTimeout(300);
  const names = () => page.$$eval('.gc-name', e => e.map(x => x.textContent).sort());
  assert.deepStrictEqual(await names(), ['Alpha', 'Bravo', 'Charlie', 'Delta']);
  assert(!(await page.isVisible('#delete-selected-btn')), 'hidden with nothing selected');
  ok('Delete selected is hidden until a card is selected');

  await page.click('.gallery-card:has-text("Bravo")');
  await page.waitForTimeout(200);
  await page.click('.gallery-card:has-text("Delta")');
  await page.waitForTimeout(200);
  assert(await page.isVisible('#delete-selected-btn'));
  assert.strictEqual((await page.textContent('#delete-selected-btn')).trim(), '🗑 Delete selected (2)');
  ok('it appears and shows the count');

  answer = false;
  await page.click('#delete-selected-btn'); await page.waitForTimeout(200);
  assert.deepStrictEqual(await names(), ['Alpha', 'Bravo', 'Charlie', 'Delta']);
  assert(/Delete 2 cards\?/.test(msgs[0]) && /Bravo/.test(msgs[0]) && /Delta/.test(msgs[0]) && !/Alpha/.test(msgs[0]), msgs[0]);
  assert.strictEqual(await page.$eval('#selected-count', e => e.textContent), '2 selected');
  ok('cancelling deletes nothing and keeps the selection');

  answer = true;
  await page.click('#delete-selected-btn'); await page.waitForTimeout(400);
  assert.deepStrictEqual(await names(), ['Alpha', 'Charlie']);
  assert.strictEqual(await page.$eval('#selected-count', e => e.textContent), '0 selected');
  assert(!(await page.isVisible('#delete-selected-btn')));
  assert.strictEqual(await page.$eval('#trash-count-badge', e => e.textContent), '(2)');
  ok('confirming moves both to Recently Deleted and clears the selection');

  await page.$eval('#btn-recently-deleted', b => b.click()); await page.waitForTimeout(200);
  const trash = await page.$$eval('#trash-list .library-item-name', e => e.map(x => x.textContent).sort());
  assert.deepStrictEqual(trash, ['Bravo', 'Delta']);
  await page.click('[data-trash-act="restore"]'); await page.waitForTimeout(250);
  await page.click('#close-trash-modal'); await page.waitForTimeout(150);
  await page.$eval('.tab-btn[data-tab="gallery"]', b => b.click()); await page.waitForTimeout(250);
  assert.strictEqual((await names()).length, 3);
  ok('the deleted cards can be restored');

  // a card hidden by the search stays selected and is mentioned in the confirm
  await page.click('.gallery-card:has-text("Alpha")');
  await page.fill('#gallery-search', 'Charlie'); await page.waitForTimeout(200);
  await page.click('.gallery-card:has-text("Charlie")');
  msgs.length = 0; answer = false;
  await page.click('#delete-selected-btn'); await page.waitForTimeout(200);
  assert(/Delete 2 cards\?/.test(msgs[0]) && /1 of them are hidden/.test(msgs[0]), msgs[0]);
  ok('a selected card hidden by the search is counted and mentioned');

  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL ' + (e && e.stack || e)); process.exit(1); });
