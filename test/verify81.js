// verify81.js: Rules Index Quickstart text. Data integrity, the expandable
// panel with its Quickstart and Core Rules pages, the "only with text" filter,
// rows without Quickstart text staying page-only, and a phone fit.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8981;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL + '#rules-index');
    await page.waitForTimeout(500);

    // Data: each key is exactly one Core Rules row, pages are sane, text is not empty,
    // and no long dashes or curly quotes made it in.
    const data = await page.evaluate(() => {
      const keys = Object.keys(RULES_QUICKSTART);
      const flat = [];
      const walk = (b) => { if (typeof b === 'string') flat.push(b); else if (Array.isArray(b)) b.forEach(walk); else if (b.ol) b.ol.forEach(walk); else if (b.h) flat.push(b.h); };
      keys.forEach(k => RULES_QUICKSTART[k].text.forEach(walk));
      return {
        keys: keys.length,
        notOneCoreRow: keys.filter(k => RULES_INDEX.filter(r => r.book === 'core' && r.term === k).length !== 1),
        badPages: keys.filter(k => !RULES_QUICKSTART[k].qs.length || RULES_QUICKSTART[k].qs.some(p => !Number.isInteger(p) || p < 1 || p > 29)),
        empty: keys.filter(k => !RULES_QUICKSTART[k].text.length),
        fancy: flat.filter(t => /[–—‘’“”…]/.test(t)).length,
        dupes: keys.length - new Set(keys.map(k => k.toLowerCase())).size
      };
    });
    assert(data.keys >= 60, `expected at least 60 keywords with text, got ${data.keys}`);
    assert.deepStrictEqual(data.notOneCoreRow, []);
    assert.deepStrictEqual(data.badPages, []);
    assert.deepStrictEqual(data.empty, []);
    assert.strictEqual(data.fancy, 0);
    assert.strictEqual(data.dupes, 0);
    ok(`${data.keys} Quickstart entries, each one Core Rules row, pages 1 to 29, no dashes or curly quotes`);

    // Count line and buttons.
    const count = await page.textContent('#ri-count');
    assert(/\d+ have Quickstart text/.test(count), count);
    const btns = await page.$$eval('#ri-body .ri-qs-btn', b => b.length);
    assert.strictEqual(btns, data.keys);
    assert.strictEqual(+count.match(/(\d+) have Quickstart text/)[1], data.keys);
    ok('one button per Quickstart entry, and the count line says how many');

    // Rows without Quickstart text stay page-only. Vice Alley and GGV rows never get a button.
    const noText = await page.evaluate(() => {
      const row = (term, book) => [...document.querySelectorAll('#ri-body tr[data-book="' + book + '"]')].find(tr => tr.querySelector('.ri-term')?.textContent === term);
      return {
        bursts: !!row('Bursts', 'core').querySelector('.ri-qs-btn'),
        stealth: !!row('Stealth', 'core').querySelector('.ri-qs-btn'),
        viceTrick: !!row('Trick', 'vice').querySelector('.ri-qs-btn'),
        coreTrick: !!row('Trick', 'core').querySelector('.ri-qs-btn'),
        burstFire: !!row('Burst Fire', 'core').querySelector('.ri-qs-btn')
      };
    });
    assert.deepStrictEqual(noText, { bursts: false, stealth: false, viceTrick: false, coreTrick: true, burstFire: false });
    ok('Bursts, Stealth, Burst Fire and Vice Alley rows stay page-only');

    // Open Blocking: text, Quickstart page and Core Rules page all show.
    await page.fill('#ri-search', 'blocking');
    await page.waitForTimeout(100);
    const btn = page.locator('#ri-body .ri-qs-btn[data-key="core|Rule|Blocking"]');
    assert.strictEqual(await btn.getAttribute('aria-expanded'), 'false');
    await btn.click();
    await page.waitForTimeout(100);
    assert.strictEqual(await page.locator('#ri-body .ri-qs-btn[data-key="core|Rule|Blocking"]').getAttribute('aria-expanded'), 'true');
    const detail = await page.textContent('#ri-body tr.ri-detail');
    assert(detail.includes('Only one character may block during a fight'), detail);
    assert(/Quickstart, p\. 20/.test(detail), detail);
    assert(/Core Rules p\. 58/.test(detail), detail);
    assert.strictEqual(await page.evaluate(() => document.activeElement.className), 'ri-qs-btn');
    ok('Blocking opens with the Quickstart text, Quickstart p. 20 and Core Rules p. 58; focus stays on the button');

    // Opening keeps its state through a filter change, and closes on a second click.
    await page.fill('#ri-search', '');
    await page.selectOption('#ri-type', 'Rule');
    await page.fill('#ri-search', 'blocking');
    assert.strictEqual(await page.$$eval('#ri-body tr.ri-detail', r => r.length), 1);
    await page.click('#ri-body .ri-qs-btn[data-key="core|Rule|Blocking"]');
    assert.strictEqual(await page.$$eval('#ri-body tr.ri-detail', r => r.length), 0);
    await page.selectOption('#ri-type', '');
    await page.fill('#ri-search', '');
    ok('open state survives filters, a second click closes it');

    // Several pages' worth: multi-page cites, lists and sub-headings render.
    for (const term of ['Plot Points', 'Challenges', 'Brawl', 'Scenario Set-up']) {
      await page.fill('#ri-search', term);
      await page.click(`#ri-body .ri-qs-btn[data-key="core|Rule|${term}"]`);
    }
    await page.fill('#ri-search', '');
    const shown = await page.$$eval('#ri-body tr.ri-detail', r => r.length);
    assert.strictEqual(shown, 4);
    const pp = await page.$$eval('#ri-body tr.ri-detail .ri-qs-head', h => h.map(x => x.textContent));
    assert(pp.some(t => /Plot Points in the Quickstart, pp\. 16, 17\. Full rules: Core Rules pp\. 52, 54/.test(t)), pp.join(' | '));
    assert(await page.$$eval('#ri-body tr.ri-detail ol li', l => l.length) >= 7);
    assert(await page.$$eval('#ri-body tr.ri-detail h4', l => l.length) >= 4);
    ok('several panels open at once, with numbered lists, sub-headings and page ranges');

    // No long dashes in anything visible, with long panels open.
    const visible = await page.evaluate(() => document.getElementById('tab-rules-index').innerText);
    assert(!/[–—]/.test(visible));
    ok('no em or en dashes with long panels open');

    // Filter: only entries with text.
    await page.check('#ri-qs-only');
    const listed = await page.$$eval('#ri-body tr:not(.ri-detail)', r => r.length);
    assert.strictEqual(listed, data.keys);
    assert(await page.$$eval('#ri-body tr:not(.ri-detail)', r => r.every(tr => tr.dataset.book === 'core' && tr.querySelector('.ri-qs-btn'))));
    await page.selectOption('#ri-book', 'vice');
    assert.strictEqual(await page.$$eval('#ri-body tr:not(.ri-detail)', r => r.length), 0);
    assert(await page.isVisible('#ri-empty'));
    await page.selectOption('#ri-book', '');
    await page.uncheck('#ri-qs-only');
    assert((await page.$$eval('#ri-body tr:not(.ri-detail)', r => r.length)) > 600);
    ok('"Quickstart text only" lists just the entries with text and combines with the book filter');

    // Abilities: the Quickstart's own wording, and Beast (abbreviated there) has none.
    await page.fill('#ri-search', 'veteran');
    await page.click('#ri-body .ri-qs-btn[data-key="core|Ability|Veteran"]');
    assert((await page.textContent('#ri-body tr.ri-detail')).includes('You ignore the multiple fights penalty in shootouts.'));
    await page.fill('#ri-search', 'beast');
    assert.strictEqual(await page.$$eval('#ri-body .ri-qs-btn', b => b.length), 0);
    await page.fill('#ri-search', '');
    ok('Veteran shows the Quickstart wording, Beast stays page-only');

    // Phone: no sideways page scroll and the panel fits.
    await page.setViewportSize({ width: 390, height: 800 });
    await page.waitForTimeout(150);
    const fit = await page.evaluate(() => {
      const wrap = document.querySelector('.ri-table-wrap');
      const d = document.querySelector('#ri-body tr.ri-detail .ri-qs');
      return { page: document.documentElement.scrollWidth <= window.innerWidth + 1, wrap: wrap.scrollWidth <= wrap.clientWidth + 1,
               panel: d ? d.getBoundingClientRect().width <= window.innerWidth : false };
    });
    assert(fit.page && fit.wrap && fit.panel, JSON.stringify(fit));
    ok('phone: panels fit, no sideways scrolling');

    assert.deepStrictEqual(errors, []);
    ok('no page errors');
  } catch (e) {
    console.error('FAIL', e.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
