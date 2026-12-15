// verify88.js: My Cards has two sections, Characters and Assets. Asset cards
// (Contacts, Gear, Minions, Cult, Gifts) show only under Assets, with a
// Gadgets filter for Gear whose text starts "Gadget.". Backup stays with the
// characters. The section is remembered, and "← My Cards" opens the section
// of the card being edited.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8988;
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
  page.on('dialog', d => d.accept());
  await page.goto(`http://localhost:${PORT}/index.html#designer`);
  await page.waitForTimeout(400);
  const save = async (type, name, desc) => {
    await page.click('#btn-new-card'); await page.waitForTimeout(120);
    await page.selectOption('#f-cardType', type); await page.waitForTimeout(120);
    await page.fill('#f-name', name);
    if (desc !== undefined) await page.fill('#f-assetDescription', desc);
    await page.click('#btn-save-card'); await page.waitForTimeout(300);
  };
  await save('Leader', 'Captain Steel');
  await save('Backup', 'Hired Gun');
  await save('Gear', 'Ray Projector', 'Gadget. Once per turn, gain a +X Shoot bonus.');
  await save('Gear', 'Climbing Gear', 'You may climb without rolling.');
  await save('Cult', 'Dark Oath', 'Draw one Fortune card each time you become Director.');
  await save('Contacts', 'Informant', 'Pick one plot point.');

  await page.$eval('.tab-btn[data-tab="gallery"]', b => b.click());
  await page.waitForTimeout(300);
  const names = () => page.$$eval('#gallery-grid .gc-name', e => e.map(x => x.textContent).sort());
  assert(await page.$eval('.gallery-section-btn[data-section="characters"]', b => b.classList.contains('active')));
  assert.deepStrictEqual(await names(), ['Captain Steel', 'Hired Gun']);
  assert.strictEqual((await page.textContent('#gs-count-characters')).trim(), '(2)');
  assert.strictEqual((await page.textContent('#gs-count-assets')).trim(), '(4)');
  const charTypes = await page.$$eval('#gallery-type-filter option', o => o.map(x => x.value));
  assert(charTypes.includes('Backup') && !charTypes.includes('Gear') && !charTypes.includes('Cult'));
  ok('Characters shows the Leader and the Backup only, with counts on both sections');

  await page.click('.gallery-section-btn[data-section="assets"]');
  await page.waitForTimeout(250);
  assert.deepStrictEqual(await names(), ['Climbing Gear', 'Dark Oath', 'Informant', 'Ray Projector']);
  const assetTypes = await page.$$eval('#gallery-type-filter option', o => o.map(x => x.value));
  assert.deepStrictEqual(assetTypes, ['', 'Contacts', 'Gear', '__gadgets__', 'Minions', 'Cult', 'Gifts']);
  await page.selectOption('#gallery-type-filter', '__gadgets__');
  await page.waitForTimeout(200);
  assert.deepStrictEqual(await names(), ['Ray Projector']);
  await page.selectOption('#gallery-type-filter', 'Gear');
  await page.waitForTimeout(200);
  assert.deepStrictEqual(await names(), ['Climbing Gear', 'Ray Projector']);
  ok('Assets shows Contacts, Gear and Cult cards, and the Gadgets filter picks the Gadget');

  // Selection and print work across sections.
  await page.selectOption('#gallery-type-filter', '');
  await page.click('#select-all-btn'); await page.waitForTimeout(150);
  assert.strictEqual((await page.textContent('#selected-count')).trim(), '4 selected');
  ok('Select All selects the cards in the open section');

  await page.reload(); await page.waitForTimeout(500);
  await page.$eval('.tab-btn[data-tab="gallery"]', b => b.click()); await page.waitForTimeout(250);
  assert(await page.$eval('.gallery-section-btn[data-section="assets"]', b => b.classList.contains('active')));
  ok('the open section is remembered');

  await page.$eval('.tab-btn[data-tab="designer"]', b => b.click()); await page.waitForTimeout(200);
  await page.click('#btn-new-card'); await page.waitForTimeout(120);
  await page.selectOption('#f-cardType', 'Sidekick');
  await page.click('#btn-back-gallery'); await page.waitForTimeout(250);
  assert(await page.$eval('.gallery-section-btn[data-section="characters"]', b => b.classList.contains('active')));
  ok('"← My Cards" from a character opens Characters');

  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(200);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(over <= 1, 'no sideways scroll: ' + over);
  ok('fits a phone screen');
  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
