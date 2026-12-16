// verify94.js: Fan Made Cards. The page lists the sets in fancards/index.json,
// adding a set only adds the cards that are missing (a set card already in My
// Cards keeps its edits), every added card gets a drawn card image, and "Show
// in My Cards" filters My Cards to the set's Theme.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8994;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL);
    const set = require(path.join(ROOT, 'fancards/star-wars.json'));
    const first = set.cards[0];
    await page.evaluate(async (c) => { await saveCard({ ...c, formData: { ...c.formData, name: 'EDITED' }, pngDataURL: 'x', createdAt: 1, updatedAt: 1 }); }, first);

    await page.goto(URL + '#fan-cards');
    await page.waitForFunction(() => (document.querySelector('.fc-status') || {}).textContent?.includes('already'));
    ok('the set tile counts the card already in My Cards');

    await page.click('.fc-actions .btn-primary');
    await page.waitForFunction(() => document.querySelector('.fc-status').textContent.startsWith('Added'), null, { timeout: 120000 });
    const res = await page.evaluate((id) => getAllCards().then(cs => ({
      n: cs.length, edited: cs.find(c => c.id === id).formData.name,
      drawn: cs.filter(c => c.id !== id).every(c => String(c.pngDataURL).startsWith('data:image/png')),
    })), first.id);
    assert.strictEqual(res.n, set.cards.length);
    assert.strictEqual(res.edited, 'EDITED');
    assert.ok(res.drawn);
    ok(`added ${set.cards.length - 1} cards, left the edited one alone, drew every card`);
    assert.ok(await page.$eval('.fc-actions .btn-primary', b => b.disabled));
    ok('the button reads All in My Cards afterwards');

    await page.click('.fc-actions .btn-secondary');
    await page.waitForTimeout(500);
    assert.strictEqual(await page.$eval('#gallery-theme-filter', e => e.value), 'Star Wars');
    ok('Show in My Cards filters to the set Theme');

    assert.deepStrictEqual(errors, []);
    ok('no page errors');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
