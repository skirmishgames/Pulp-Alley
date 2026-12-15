// Fan scenarios: Players filter, and Type options only for types in use.
const { chromium } = require('playwright');
const http = require('http'); const handler = require('serve-handler');
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const ok = (m) => console.log('OK  ' + m);
(async () => {
  const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(fs.existsSync);
  const server = http.createServer((q, s) => handler(q, s, { public: path.join(__dirname, '..') }));
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/index.html#scenarios';
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const errors = [];
  const sel = (n) => `#sc-fan select[aria-label="${n}"]`;
  const opts = (page, n) => page.$$eval(sel(n) + ' option', os => os.map(o => o.value));
  const titles = (page) => page.$$eval('.sc-fan-item h3', hs => hs.map(h => h.textContent));

  // 1. The real list: Versus only.
  let page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base); await page.waitForSelector('.sc-fan-item');
  assert.deepStrictEqual(await opts(page, 'Players'), ['', '2', '3', '4']); ok('Players lists 2, 3 and 4 (the counts in use)');
  assert.strictEqual((await page.textContent(sel('Players') + ' option:nth-child(2)')), '2 players');
  await page.selectOption(sel('Players'), '3');
  assert.deepStrictEqual(await titles(page), ['The Wreck of the Velvet Tusk']); ok('3 players finds the one 3-player scenario');
  await page.selectOption(sel('Players'), '2'); await page.selectOption(sel('Genre'), 'Heist');
  assert.deepStrictEqual(await titles(page), ['Ghost in the Vault', 'The Last Cut']); ok('Players combines with Genre');
  await page.fill('#sc-fan input[type="search"]', 'zzzz');
  assert(await page.isVisible('#sc-fan .library-empty')); ok('empty state');
  assert(!(await page.isVisible(sel('Type')))); ok('Type filter hidden while only Versus exists');
  assert(!(await opts(page, 'Type')).some(v => /Co-op|Solo/.test(v))); ok('no Co-op or Solo option');
  await page.close();

  // 2. Co-op and Solo scenarios appear: the Type options come back by themselves, ranges expand.
  page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/scenarios/index.json*', async (route) => {
    const res = await route.fetch(); const j = await res.json();
    const mk = (id, players, modes) => Object.assign({}, j.entries[0], { id, title: id, players, modes, file: j.entries[0].file });
    j.entries.push(mk('coop-test', '1 to 4', ['Versus', 'Co-op']), mk('solo-test', '1 (solo)', ['Solo']));
    await route.fulfill({ response: res, json: j });
  });
  await page.goto(base); await page.waitForSelector('.sc-fan-item');
  assert.deepStrictEqual(await opts(page, 'Type'), ['', 'Versus', 'Co-op', 'Solo']); ok('Co-op and Solo options return when a scenario uses them');
  assert(await page.isVisible(sel('Type')));
  assert.deepStrictEqual(await opts(page, 'Players'), ['', '1', '2', '3', '4']); ok('"1 to 4" and "1 (solo)" add 1 player');
  await page.selectOption(sel('Players'), '1');
  assert.deepStrictEqual((await titles(page)).sort(), ['coop-test', 'solo-test']); ok('1 player finds the range and the solo entry');
  await page.selectOption(sel('Players'), '4');
  assert.deepStrictEqual((await titles(page)).sort(), ['Frozen Asset', 'coop-test']); ok('4 players includes the 1 to 4 range');
  await page.selectOption(sel('Type'), 'Solo'); await page.selectOption(sel('Players'), '');
  assert.deepStrictEqual(await titles(page), ['solo-test']); ok('Type filter works once it shows');
  await page.close();

  assert.deepStrictEqual(errors, []); ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
