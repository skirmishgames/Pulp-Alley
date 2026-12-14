// verify82.js: Rules Index A to Z bar. A letter shows just that section, search
// and letters never fight, filters combine, letters with nothing are disabled,
// and Quickstart panels still open straight away from either view.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8982;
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
    const total = await page.evaluate(() => RULES_INDEX.length);
    const terms = () => page.$$eval('#ri-body tr:not(.ri-detail) .ri-term', t => t.map(x => x.textContent));
    const first = t => /^[A-Za-z]/.test(t) ? t[0].toUpperCase() : '#';

    // The bar: All, #, A to Z. All is active at the start.
    const bar = await page.$$eval('#ri-letters .ri-letter', b => b.map(x => ({ t: x.textContent, on: x.classList.contains('active'), off: x.disabled })));
    assert.strictEqual(bar[0].t, 'All');
    assert(bar[0].on);
    assert.deepStrictEqual(bar.slice(1).map(b => b.t), ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')]);
    ok('bar has All, # and A to Z, with All active');

    // Letters with no keywords are disabled, the rest are not.
    const present = await page.evaluate(() => [...new Set(RULES_INDEX.map(r => /^[A-Za-z]/.test(r.term) ? r.term[0].toUpperCase() : '#'))]);
    for (const b of bar.slice(1)) assert.strictEqual(b.off, !present.includes(b.t), `${b.t} disabled state`);
    ok('a letter with no keywords is disabled');

    // Click D: only D keywords, count text, search cleared, the button is active.
    await page.fill('#ri-search', 'peril');
    await page.click('#ri-letters [data-letter="D"]');
    let t = await terms();
    assert(t.length > 5 && t.every(x => first(x) === 'D'), t.slice(0, 5).join());
    assert.strictEqual(await page.inputValue('#ri-search'), '');
    assert.strictEqual(t.length, await page.evaluate(() => RULES_INDEX.filter(r => r.term[0].toUpperCase() === 'D').length));
    assert.deepStrictEqual(t, [...t].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
    assert(/Showing \d+ of \d+ keywords starting with D\./.test(await page.textContent('#ri-count')));
    assert.strictEqual(await page.getAttribute('#ri-letters [data-letter="D"]', 'aria-pressed'), 'true');
    assert(!(await page.$eval('#ri-letters .ri-letter-all', b => b.classList.contains('active'))));
    ok('D shows only the D section in alphabetical order, clears the search and says so in the count');

    // A Quickstart panel opens straight away from inside a letter.
    await page.click('#ri-letters [data-letter="D"]'); // stays on D
    await page.click('#ri-body .ri-qs-btn[data-key="core|Rule|Director"]');
    assert((await page.textContent('#ri-body tr.ri-detail')).includes('normally determined randomly'));
    ok('Quickstart text opens straight away from a letter section');
    await page.click('#ri-body .ri-qs-btn[data-key="core|Rule|Director"]');

    // Typing a search goes back to all letters and searches everything.
    await page.fill('#ri-search', 'brawl');
    const bt = await terms();
    assert(bt.includes('Brawl') && bt.some(x => first(x) !== 'D'));
    assert(await page.$eval('#ri-letters .ri-letter-all', b => b.classList.contains('active')));
    assert.strictEqual(await page.$eval('#ri-letters [data-letter="D"]', b => b.classList.contains('active')), false);
    ok('typing a search leaves the letter and searches everything');

    // Search then tap the Quickstart button: opens right away (unchanged).
    await page.fill('#ri-search', 'blocking');
    await page.click('#ri-body .ri-qs-btn[data-key="core|Rule|Blocking"]');
    assert.strictEqual(await page.$$eval('#ri-body tr.ri-detail', r => r.length), 1);
    await page.click('#ri-body .ri-qs-btn[data-key="core|Rule|Blocking"]');
    ok('search then tap still opens the section right away');

    // Back to all.
    await page.fill('#ri-search', '');
    await page.click('#ri-letters [data-letter="B"]');
    await page.click('#ri-letters .ri-letter-all');
    assert.strictEqual((await terms()).length, total);
    assert(/Showing \d+ of \d+ keywords\./.test(await page.textContent('#ri-count')));
    ok('All brings back every keyword');

    // The # group.
    await page.click('#ri-letters [data-letter="#"]');
    t = await terms();
    assert(t.includes('7-League Boots') && t.every(x => first(x) === '#'));
    assert(/starting with a number/.test(await page.textContent('#ri-count')));
    await page.click('#ri-letters .ri-letter-all');
    ok('# lists keywords that start with a number');

    // Filters combine with letters, and the bar follows them.
    await page.selectOption('#ri-book', 'vice');
    const viceBar = await page.$$eval('#ri-letters .ri-letter:not(.ri-letter-all)', b => b.filter(x => !x.disabled).map(x => x.textContent));
    const viceLetters = await page.evaluate(() => [...new Set(RULES_INDEX.filter(r => r.book === 'vice').map(r => /^[A-Za-z]/.test(r.term) ? r.term[0].toUpperCase() : '#'))].sort());
    assert.deepStrictEqual([...viceBar].sort(), viceLetters);
    await page.click(`#ri-letters [data-letter="${viceLetters[0]}"]`);
    assert((await page.$$eval('#ri-body tr:not(.ri-detail)', r => r.every(x => x.dataset.book === 'vice'))));
    await page.selectOption('#ri-book', '');
    await page.click('#ri-letters .ri-letter-all');
    await page.check('#ri-qs-only');
    const qsLetters = await page.$$eval('#ri-letters .ri-letter:not(.ri-letter-all):not(:disabled)', b => b.length);
    assert(qsLetters > 5 && qsLetters < 26);
    await page.uncheck('#ri-qs-only');
    ok('book and Quickstart filters narrow the bar and combine with a letter');

    // Phone: the bar wraps and nothing scrolls sideways.
    await page.setViewportSize({ width: 390, height: 800 });
    await page.waitForTimeout(150);
    const fit = await page.evaluate(() => ({ page: document.documentElement.scrollWidth <= window.innerWidth + 1, bar: document.getElementById('ri-letters').scrollWidth <= document.getElementById('ri-letters').clientWidth + 1,
      rows: Math.round(document.getElementById('ri-letters').getBoundingClientRect().height) }));
    assert(fit.page && fit.bar, JSON.stringify(fit));
    assert(fit.rows < 170, `bar too tall on a phone: ${fit.rows}px`);
    ok(`phone: the bar wraps in ${fit.rows}px with no sideways scrolling`);

    const visible = await page.evaluate(() => document.getElementById('tab-rules-index').innerText);
    assert(!/[–—]/.test(visible));
    assert.deepStrictEqual(errors, []);
    ok('no dashes, no page errors');
  } catch (e) {
    console.error('FAIL', e.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
