// verify80.js: Ability Library categories. Every ability has a category,
// the chips filter the list together with Level and search, the counts match
// what the list shows, tags on each ability set the filter, and Gang cards
// and Associates behave.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8980;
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
    await page.goto(URL + '#designer');
    await page.waitForTimeout(500);

    // Data: every ability (standard and Gang) has at least one known category,
    // and every category is used.
    const data = await page.evaluate(() => {
      const ids = ABILITY_CATEGORIES.map(c => c.id);
      const all = [...ABILITIES, ...GANG_ABILITIES];
      return {
        untagged: all.filter(a => !abilityCategoriesOf(a).length).map(a => a.name),
        unknown: all.filter(a => abilityCategoriesOf(a).some(t => !ids.includes(t))).map(a => a.name),
        unused: ids.filter(id => !all.some(a => abilityCategoriesOf(a).includes(id))),
        stale: Object.keys(ABILITY_TAGS).filter(n => !all.some(a => a.name === n)),
        total: all.length
      };
    });
    assert.deepStrictEqual(data.untagged, []);
    assert.deepStrictEqual(data.unknown, []);
    assert.deepStrictEqual(data.unused, []);
    assert.deepStrictEqual(data.stale, []);
    ok(`all ${data.total} abilities have a category, every category is used, no stale names`);

    // Open the library on a Leader.
    await page.selectOption('#f-cardType', 'Leader');
    await page.click('#open-ability-library');
    await page.waitForTimeout(200);
    const chipLabels = await page.$$eval('#category-filter .level-btn', b => b.map(x => x.firstChild.textContent.trim()));
    assert.strictEqual(chipLabels[0], 'Any category');
    assert.strictEqual(chipLabels.length, 13);
    const total = await page.$$eval('#library-list .library-item', e => e.length);
    assert.strictEqual(total, 154);
    ok('13 category chips (Any + 12) and all 154 abilities show by default');

    // Melee filter shows only melee abilities, and the chip count matches.
    const meleeCount = +(await page.$eval('#category-filter [data-category="melee"] .level-btn-count', e => e.textContent));
    await page.click('#category-filter [data-category="melee"]');
    const meleeNames = await page.$$eval('#library-list .library-item-name', e => e.map(x => x.textContent));
    assert.strictEqual(meleeNames.length, meleeCount);
    assert(meleeNames.includes('Fierce') && meleeNames.includes('Savage') && !meleeNames.includes('Marksman'));
    assert(await page.$eval('#category-filter [data-category="melee"]', b => b.classList.contains('active')));
    ok('Melee chip filters the list and its count matches');

    // Level filter combines with category, and counts follow the level.
    await page.click('#level-filter [data-level="3"]');
    const l3 = await page.$$eval('#library-list .library-item-name', e => e.map(x => x.textContent));
    assert(l3.includes('Savage') && l3.includes('Moxie') && !l3.includes('Fierce'));
    const l3Count = +(await page.$eval('#category-filter [data-category="melee"] .level-btn-count', e => e.textContent));
    assert.strictEqual(l3Count, l3.length);
    const headings = await page.$$eval('#library-list .library-level-heading', e => e.map(x => x.textContent));
    assert.deepStrictEqual(headings, ['Level 3 abilities']);
    ok('Level and category filters combine, counts follow the level');

    // Search combines too. A chip with no results is disabled.
    await page.click('#level-filter [data-level="all"]');
    await page.fill('#library-search', 'dice-type');
    await page.click('#category-filter [data-category="all"]');
    const searched = await page.$$eval('#library-list .library-item-name', e => e.length);
    assert(searched > 0 && searched < 154);
    const meleeInSearch = +(await page.$eval('#category-filter [data-category="melee"] .level-btn-count', e => e.textContent));
    await page.click('#category-filter [data-category="melee"]');
    assert.strictEqual(await page.$$eval('#library-list .library-item-name', e => e.length), meleeInSearch);
    await page.click('#category-filter [data-category="all"]');
    await page.fill('#library-search', 'zzzznothing');
    assert(await page.isVisible('.library-empty'));
    assert.strictEqual(await page.$$eval('#category-filter .level-btn:not(:disabled)', b => b.filter(x => x.dataset.category !== 'all' && !x.classList.contains('active')).length), 0);
    await page.fill('#library-search', '');
    ok('Search combines with category, empty state shows, zero-result chips are disabled');

    // Tags on an item set the filter, and clicking the active one clears it.
    await page.click('#category-filter [data-category="all"]');
    await page.click('#level-filter [data-level="all"]');
    await page.click('#library-list .library-item:has(.library-item-name:text-is("Smoke")) .library-cat-tag[data-category="stealth"]');
    const stealth = await page.$$eval('#library-list .library-item-name', e => e.map(x => x.textContent));
    assert(stealth.includes('Smoke') && stealth.includes('Covert') && !stealth.includes('Fierce'));
    await page.click('#library-list .library-item .library-cat-tag.active >> nth=0');
    assert.strictEqual(await page.$$eval('#library-list .library-item', e => e.length), 154);
    ok('Tags on an ability set the category filter, clicking the active one clears it');

    // Adding still works while filtered.
    await page.click('#category-filter [data-category="drawback"]');
    await page.click('#library-list .library-item:has(.library-item-name:text-is("Dithering")) .library-add-btn');
    await page.waitForTimeout(100);
    assert((await page.$eval('#abilities-list', e => e.textContent)).includes('Dithering'));
    ok('Adding an ability from a filtered list works');
    await page.click('#close-ability-library');

    // Reopening resets the category.
    await page.click('#open-ability-library');
    assert(await page.$eval('#category-filter [data-category="all"]', b => b.classList.contains('active')));
    assert.strictEqual(await page.$$eval('#library-list .library-item', e => e.length), 154);
    await page.click('#close-ability-library');
    ok('Reopening the library resets the category');

    // Gang: only Gang-eligible abilities, counts reflect that.
    await page.selectOption('#f-cardType', 'Gang');
    await page.click('#open-ability-library');
    const gangItems = await page.$$eval('#library-list .library-item', e => e.length);
    const gangSum = await page.$$eval('#category-filter .level-btn-count', e => e.map(x => +x.textContent));
    assert(gangItems > 0 && gangItems < 60);
    assert(gangSum.every(n => n <= gangItems));
    await page.click('#category-filter [data-category="ranged"]');
    assert((await page.$$eval('#library-list .library-item-name', e => e.map(x => x.textContent))).includes('Armed'));
    await page.click('#close-ability-library');
    ok('Gang cards get the same chips, counts match their smaller pool');

    // Associates: no category row.
    await page.selectOption('#f-cardType', 'Associate');
    await page.click('#open-ability-library');
    assert.strictEqual(await page.isVisible('#category-filter'), false);
    assert.strictEqual(await page.$$eval('#library-list .library-cat-tag', e => e.length), 0);
    assert(await page.$$eval('#library-list .library-item', e => e.length) > 0);
    await page.click('#close-ability-library');
    ok('Associate Abilities show no category row');

    // Phone: chips wrap and the modal does not scroll sideways.
    await page.setViewportSize({ width: 390, height: 800 });
    await page.selectOption('#f-cardType', 'Leader');
    await page.click('#open-ability-library');
    await page.waitForTimeout(150);
    const fit = await page.evaluate(() => {
      const p = document.querySelector('#ability-library-modal .modal-panel');
      const tb = document.querySelector('#ability-library-modal .modal-toolbar');
      const list = document.getElementById('library-list');
      return { pw: p.scrollWidth <= p.clientWidth + 1, tb: tb.getBoundingClientRect().height, lw: list.scrollWidth <= list.clientWidth + 1,
               listH: list.getBoundingClientRect().height };
    });
    assert(fit.pw && fit.lw);
    assert(await page.$eval('#category-filter', e => e.scrollWidth > e.clientWidth), 'chips should swipe on a phone');
    assert(fit.listH > 250, `list too short on a phone: ${fit.listH}`);
    ok(`Phone: no sideways scroll, list keeps ${Math.round(fit.listH)}px of height under a ${Math.round(fit.tb)}px toolbar`);

    // No dashes in visible copy.
    const copy = await page.evaluate(() => [...document.querySelectorAll('#category-filter button, .library-cat-tag')].map(b => b.textContent + (b.title || '')).join(' '));
    assert(!/[–—]/.test(copy));
    assert.deepStrictEqual(errors, []);
    ok('no em or en dashes in category labels, no page errors');
  } catch (e) {
    console.error('FAIL', e.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
