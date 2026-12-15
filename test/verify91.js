// Perk Library: categories, chip counts, tags on each perk.
const { chromium } = require('playwright');
const http = require('http'); const handler = require('serve-handler');
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const ok = (m) => console.log('OK  ' + m);
(async () => {
  // Data guard: every perk is tagged, every tag names a real perk and category.
  const src = ['perksData.js', 'perkTags.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
  const d = new Function(src + '; return { PERKS, PERK_TAGS, PERK_CATEGORIES };')();
  const names = new Set(d.PERKS.map(p => p.name));
  d.PERKS.forEach(p => assert((d.PERK_TAGS[p.name] || []).length > 0, 'untagged perk: ' + p.name));
  Object.keys(d.PERK_TAGS).forEach(n => assert(names.has(n), 'tag for unknown perk: ' + n));
  const ids = new Set(d.PERK_CATEGORIES.map(c => c.id));
  Object.values(d.PERK_TAGS).flat().forEach(id => assert(ids.has(id), 'unknown category ' + id));
  d.PERK_CATEGORIES.forEach(c => assert(d.PERKS.some(p => d.PERK_TAGS[p.name].includes(c.id)), 'empty category ' + c.id));
  ok(`all ${d.PERKS.length} perks tagged, ${d.PERK_CATEGORIES.length} categories all used`);

  const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(fs.existsSync);
  const server = http.createServer((q, s) => handler(q, s, { public: path.join(__dirname, '..') }));
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:' + server.address().port + '/index.html#roster'); await page.waitForTimeout(600);
  await page.click('#open-perk-library'); await page.waitForTimeout(200);

  const chip = (id) => `#perk-category-filter .level-btn[data-category="${id}"]`;
  const count = async (id) => +(await page.textContent(chip(id) + ' .level-btn-count'));
  const shown = () => page.$$eval('#perk-library-list .library-item-name', n => n.map(x => x.textContent));
  const expectN = (id) => d.PERKS.filter(p => d.PERK_TAGS[p.name].includes(id)).length;

  assert.strictEqual((await shown()).length, d.PERKS.length); ok('all perks listed by default');
  for (const c of d.PERK_CATEGORIES) assert.strictEqual(await count(c.id), expectN(c.id), c.id);
  ok('chip counts match the data');

  await page.click(chip('resources')); await page.waitForTimeout(100);
  let list = await shown();
  assert.strictEqual(list.length, expectN('resources')); assert(list.includes('Garage') && !list.includes('Flyers')); ok('Resource points filter');
  assert((await page.$$eval('#perk-library-list .library-level-heading', n => n.map(x => x.textContent)))[0].includes('slot')); ok('slot headings kept');

  // Combine with slots and search; chip counts follow.
  await page.click('#perk-slot-filter [data-slots="2"]'); await page.waitForTimeout(100);
  list = await shown();
  const exp2 = d.PERKS.filter(p => p.slots === 2 && d.PERK_TAGS[p.name].includes('resources')).map(p => p.name);
  assert.deepStrictEqual(list.sort(), exp2.sort()); ok('slot filter combines with category');
  assert.strictEqual(await count('abilities'), d.PERKS.filter(p => p.slots === 2 && d.PERK_TAGS[p.name].includes('abilities')).length); ok('counts follow the slot filter');
  await page.fill('#perk-search', 'Cunning'); await page.waitForTimeout(100);
  list = await shown(); assert(list.length && list.every(n => exp2.includes(n))); ok('search combines with category');
  await page.fill('#perk-search', 'zzzz'); await page.waitForTimeout(100);
  assert(await page.isVisible('#perk-library-list .library-empty')); assert(await page.isDisabled(chip('combat'))); ok('empty state, zero-count chips disabled');
  await page.fill('#perk-search', ''); await page.click('#perk-slot-filter [data-slots="all"]');

  // Tags on each perk set the filter; clicking the active tag clears it.
  await page.click(chip('all')); await page.waitForTimeout(100);
  await page.click('#perk-library-list .library-item:has(.library-item-name:text-is("Duo")) .library-cat-tag[data-category="roster"]'); await page.waitForTimeout(100);
  assert(await page.evaluate(() => document.querySelector('#perk-category-filter .level-btn.active').dataset.category === 'roster')); ok('perk tag sets the filter');
  assert((await shown()).includes('Mastermind'));
  assert.strictEqual(await page.$('#perk-category-filter [data-category="drawback"]'), null); ok('no Drawbacks category');
  await page.click('#perk-library-list .library-cat-tag.active'); await page.waitForTimeout(100);
  assert.strictEqual((await shown()).length, d.PERKS.length); ok('clicking the active tag clears it');

  // Adding still works while filtered.
  await page.click(chip('combat')); await page.waitForTimeout(100);
  await page.click('#perk-library-list .library-add-btn[data-name="Nefarious"]'); await page.waitForTimeout(150);
  assert(await page.$eval('#roster-perks', el => el.textContent.includes('Nefarious'))); ok('add to roster while filtered');

  await page.screenshot({ path: '/tmp/perk-lib.png' });
  assert.deepStrictEqual(errors, []); ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
