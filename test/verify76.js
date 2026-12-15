// verify76.js: Scenarios. Header menus and page addresses, Fan scenarios
// (list, filters, reader, PDF, copy), Scenario Design (autosave, map
// dragging and checks, terrain, rules, cards, preview, PDF, export, import,
// delete and restore), Submit, the design guide spark, the publish tool and
// phone layout.
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8976;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);
const pdfPages = (file) => (fs.readFileSync(file, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({});
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-sc-'));
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('dialog', d => d.accept());
    await page.goto(URL);
    await page.waitForTimeout(500);

    // ---- Header menus ----
    assert(!(await page.isVisible('#menu-scenarios')));
    await page.click('.menu-btn[aria-controls="menu-scenarios"]');
    assert(await page.isVisible('#menu-scenarios'));
    assert.strictEqual(await page.getAttribute('.menu-btn[aria-controls="menu-scenarios"]', 'aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert(!(await page.isVisible('#menu-scenarios')));
    await page.click('.menu-btn[aria-controls="menu-cards"]');
    await page.click('body', { position: { x: 700, y: 860 } });
    assert(!(await page.isVisible('#menu-cards')), 'outside click closes the menu');
    await page.click('.menu-btn[aria-controls="menu-scenarios"]');
    await page.click('#menu-scenarios .tab-btn[data-tab="scenarios"]');
    await page.waitForTimeout(400);
    assert(await page.isVisible('#tab-scenarios'));
    assert(!(await page.isVisible('#menu-scenarios')));
    assert(await page.$eval('.menu[data-menu="scenarios"]', m => m.classList.contains('active')), 'Scenarios menu lights up');
    assert.strictEqual(await page.evaluate(() => location.hash), '#scenarios');
    ok('Cards, Scenarios and Rules menus open, close and switch pages');

    // ---- Fan scenarios list ----
    await page.waitForSelector('.sc-fan-item');
    assert.strictEqual(await page.locator('.sc-fan-item').count(), 5);
    assert.strictEqual(await page.locator('.sc-fan-thumb svg').count(), 5, 'each entry has a map thumbnail');
    await page.fill('#sc-fan input[type="search"]', 'crime');
    assert.strictEqual(await page.locator('.sc-fan-item').count(), 3);
    await page.fill('#sc-fan input[type="search"]', '');
    // Players filter: only counts a fan scenario offers. Co-op and Solo are gone until one exists.
    assert.deepStrictEqual(await page.$$eval('#sc-fan select[aria-label="Players"] option', os => os.map(o => o.value)), ['', '2', '3', '4'], 'the Players filter lists the counts in use');
    await page.selectOption('#sc-fan select[aria-label="Players"]', '2');
    assert.strictEqual(await page.locator('.sc-fan-item').count(), 3, 'three 2-player scenarios');
    await page.selectOption('#sc-fan select[aria-label="Players"]', '4');
    assert.deepStrictEqual(await page.$$eval('.sc-fan-item h3', hs => hs.map(h => h.textContent)), ['Frozen Asset']);
    await page.selectOption('#sc-fan select[aria-label="Players"]', '');
    assert.strictEqual(await page.locator('.sc-fan-item').count(), 5);
    assert(!(await page.isVisible('#sc-fan select[aria-label="Type"]')), 'Type filter hidden while every scenario is Versus');
    assert.strictEqual(await page.$$eval('#sc-fan select[aria-label="Type"] option', os => os.some(o => /Co-op|Solo/.test(o.textContent))), false, 'no Co-op or Solo option');
    await page.selectOption('#sc-fan select[aria-label="Genre"]', 'Sci-Fi');
    assert.strictEqual(await page.locator('.sc-fan-item').count(), 4, 'four Sci-Fi scenarios');
    await page.selectOption('#sc-fan select[aria-label="Genre"]', 'Heist');
    assert.deepStrictEqual(await page.$$eval('.sc-fan-item h3', hs => hs.map(h => h.textContent)), ['Ghost in the Vault', 'The Last Cut', 'The Wreck of the Velvet Tusk']);
    await page.selectOption('#sc-fan select[aria-label="Genre"]', '');
    assert.deepStrictEqual(await page.$$eval('#sc-fan select[aria-label="Genre"] option', os => os.map(o => o.value)), ['', 'Action', 'Crime', 'Espionage', 'Heist', 'Sci-Fi'], 'the Genre filter lists only genres that have a scenario');
    ok('Fan scenarios list shows 5 scenarios with maps, search, genre and players filters');

    // ---- Address opens a fan scenario directly ----
    await page.goto(URL + '#scenarios/the-last-cut');
    await page.waitForSelector('.sc-reader');
    assert.strictEqual(await page.textContent('.sc-reader .sc-title'), 'The Last Cut');
    for (const h of ['Background', 'Why is your league here?', 'Set-up', 'Map', 'Plot points', 'Special rules', 'Wrap-up', "Designer's notes"]) {
      assert(await page.locator('.sc-reader h3', { hasText: h }).count(), 'reader section ' + h);
    }
    assert.strictEqual(await page.locator('.sc-reader .sc-map svg .sc-pp').count(), 5);
    assert(/^mailto:skirmishgames\.app@gmail\.com\?subject=Playtest%20feedback/.test(await page.getAttribute('.sc-playtest a', 'href')));
    await page.click('.sc-reader .sc-map-zoom');
    await page.waitForSelector('.sc-map-overlay svg .sc-pp');
    const big = await page.$eval('.sc-map-big-svg svg', el => el.getBoundingClientRect().width);
    assert(big > 600, 'the enlarged map is large: ' + big);
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.locator('.sc-map-overlay').count(), 0, 'Escape closes the map');
    ok('#scenarios/the-last-cut opens the reader with every section and a feedback email, and the map enlarges on click');

    let [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sc-fan-pdf')]);
    let file = path.join(tmp, 'fan.pdf'); await dl.saveAs(file);
    assert.strictEqual(dl.suggestedFilename(), 'the-last-cut.pdf');
    assert(pdfPages(file) >= 2, 'fan PDF has at least 2 pages');
    ok(`Fan scenario prints as a ${pdfPages(file)}-page A4 PDF`);

    await page.click('#sc-fan-copy');
    await page.waitForSelector('#sc-title');
    assert.strictEqual(await page.inputValue('#sc-title'), 'The Last Cut');
    assert.strictEqual(await page.evaluate(async () => (await getAllScenarios()).length), 1);
    ok('Copy to Scenario Design saves an editable copy');

    // ---- Scenario Design: new, autosave, reload ----
    await page.click('#sc-new');
    await page.waitForFunction(() => document.getElementById('sc-title') && document.getElementById('sc-title').value === '');
    await page.fill('#sc-title', 'Test of the Idol');
    for (const g of ['Jungle', 'Heist', 'Horror']) await page.click(`.sc-genre:has-text("${g}")`);
    assert(await page.locator('.sc-genre:has-text("War")').isDisabled(), 'a fourth genre is disabled');
    assert.deepStrictEqual(await page.evaluate(() => SC.cur.genres), ['Heist', 'Horror', 'Jungle']);
    await page.waitForTimeout(700);
    await page.reload();
    await page.waitForTimeout(500);
    await page.$eval('.tab-btn[data-tab="scenario-design"]', b => b.click());
    const names = await page.$$eval('#sc-pick option', os => os.map(o => o.textContent));
    assert(names.includes('Test of the Idol'), 'autosaved title survives a reload: ' + names);
    await page.selectOption('#sc-pick', { label: 'Test of the Idol' });
    await page.waitForSelector('#sc-title');
    ok('Scenario Design autosaves as you type');

    // ---- Map: drag a plot point to the edge, see the warning ----
    const box = await page.locator('.sc-map-edit svg').boundingBox();
    const toPx = (x, y) => [box.x + (x + 1.5) / 39 * box.width, box.y + (y + 1.5) / 39 * box.height];
    assert.strictEqual(await page.locator('.sc-checks-list li.warn').count(), 0);
    let [sx, sy] = toPx(9, 9); let [tx, ty] = toPx(2, 9);
    await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 6 }); await page.mouse.up();
    await page.waitForTimeout(500);
    const pp1 = await page.evaluate(() => SC.cur.plotPoints[1]);
    assert.strictEqual(pp1.x, 2, 'plot point moved to x=2: ' + JSON.stringify(pp1));
    assert(await page.locator('.sc-checks-list li.warn', { hasText: 'from a table side' }).count(), 'edge warning shows');
    ok('Dragging a plot point moves it in half-inch steps and warns when it is under 6" from a side');

    // ---- Terrain, deployment, rules, plot points ----
    await page.click('.sc-map-tools button:has-text("Terrain")');
    await page.fill('.sc-ter-editor input[type="text"]', 'Temple');
    await page.press('.sc-ter-editor input[type="text"]', 'Enter');
    await page.locator('.sc-ter-editor input[type="text"]').blur().catch(() => {});
    await page.waitForTimeout(300);
    assert.strictEqual(await page.evaluate(() => SC.cur.map.terrain[0].label), 'Temple');
    assert(await page.locator('.sc-map-edit svg text', { hasText: 'Temple' }).count());
    await page.selectOption('.sc-fs:has(legend:text("At a glance")) select >> nth=1', 'corners');
    await page.waitForTimeout(200);
    assert.strictEqual(await page.locator('.sc-map-edit svg path[d*=" A12 12 "]').count(), 4, 'four corner zones');
    await page.selectOption('.sc-fs:has(legend:text("Special rules")) select', { label: 'Wandering' });
    assert.strictEqual(await page.evaluate(() => SC.cur.rules[0].name), 'Wandering');
    await page.click('button:has-text("+ Add minor plot point")');
    assert.strictEqual(await page.evaluate(() => SC.cur.plotPoints.length), 6);
    assert.strictEqual(await page.locator('.sc-map-edit svg .sc-pp').count(), 6);
    ok('Terrain, corner deployment, a common rule and an extra plot point all show on the map');

    // ---- Cards: save one character and one Adventure card, attach both ----
    await page.$eval('.tab-btn[data-tab="designer"]', b => b.click());
    await page.fill('#f-name', 'Temple Guard');
    await page.click('#btn-save-card'); await page.waitForTimeout(500);
    await page.$eval('.tab-btn[data-tab="adventure"]', b => b.click());
    await page.fill('#ac-title', 'The Idol'); await page.selectOption('#ac-kind', 'Reward');
    await page.click('#ac-save'); await page.waitForTimeout(500);
    await page.$eval('.tab-btn[data-tab="scenario-design"]', b => b.click());
    await page.click('button:has-text("+ Attach cards")');
    await page.waitForSelector('.sc-pick-item');
    assert.strictEqual(await page.locator('.sc-pick-item').count(), 2);
    await page.locator('.sc-pick-item input').nth(0).check(); await page.locator('.sc-pick-item input').nth(1).check();
    await page.click('button:has-text("Attach ticked cards")');
    assert.strictEqual(await page.locator('.sc-card-strip figure').count(), 2);
    ok('NPC and Reward cards attach to the scenario');

    // ---- Preview and PDF ----
    await page.click('#sc-preview');
    assert.strictEqual(await page.textContent('.sc-preview-body .sc-title'), 'Test of the Idol');
    assert.strictEqual(await page.locator('.sc-preview-body .sc-card-grid img').count(), 2);
    await page.keyboard.press('Escape');
    assert.strictEqual(await page.locator('.sc-preview-overlay').count(), 0);
    [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sc-pdf')]);
    file = path.join(tmp, 'mine.pdf'); await dl.saveAs(file);
    const pages = pdfPages(file);
    assert(pages >= 4, 'scenario pages plus a card page and a back page, got ' + pages);
    ok(`Preview shows the scenario; Print PDF makes ${pages} pages including card fronts and Reward backs`);

    // ---- Export and import ----
    [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Export file")')]);
    const exported = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(exported);
    const pack = JSON.parse(fs.readFileSync(exported, 'utf8'));
    assert.strictEqual(pack.app, 'pulp-alley-workshop'); assert.strictEqual(pack.type, 'scenario');
    assert.strictEqual(pack.scenario.title, 'Test of the Idol'); assert.strictEqual(pack.scenario.cards.length, 2);
    const before = await page.evaluate(async () => (await getAllScenarios()).length);
    await page.setInputFiles('#sc-import-file', exported);
    await page.waitForTimeout(600);
    const after = await page.evaluate(async () => (await getAllScenarios()).map(s => s.title));
    assert.strictEqual(after.length, before + 1, 'import adds a new scenario');
    assert.strictEqual(after.filter(t => t === 'Test of the Idol').length, 2);
    ok('Export file and Import file round-trip a scenario with its cards');

    // ---- Backup includes scenarios ----
    const backup = await page.evaluate(async () => (await exportAllData()).scenarios.length);
    assert.strictEqual(backup, after.length);
    ok('Export Backup includes scenarios');

    // ---- Delete goes to Recently Deleted and can be restored ----
    await page.click('.sc-toolbar .btn-danger');
    await page.waitForTimeout(400);
    const trash = await page.evaluate(async () => (await getAllTrash()).filter(t => t.kind === 'scenario'));
    assert.strictEqual(trash.length, 1);
    await page.evaluate(async (id) => restoreFromTrash(id), trash[0].id);
    assert.strictEqual(await page.evaluate(async () => (await getAllScenarios()).length), after.length);
    ok('Deleting a scenario sends it to Recently Deleted, and it restores');

    // ---- Submit ----
    await page.$eval('.tab-btn[data-tab="submit"]', b => b.click());
    await page.selectOption('#sc-sub-pick', { label: 'Test of the Idol' });
    await page.fill('#sc-sub-name', 'Tester <b>Bold</b>');
    await page.click('#sc-sub-download');
    assert(/tick the three boxes/.test(await page.textContent('#sc-submit p[aria-live]')));
    for (const cb of await page.$$('.sc-submit input[type="checkbox"]')) await cb.check();
    [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sc-sub-download')]);
    const subFile = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(subFile);
    assert(/^submission-test-of-the-idol\.pulp-scenario\.json$/.test(dl.suggestedFilename()), dl.suggestedFilename());
    const sub = JSON.parse(fs.readFileSync(subFile, 'utf8'));
    assert.strictEqual(sub.submission.credit, 'Tester <b>Bold</b>'); assert(sub.submission.agreed);
    assert(await page.isVisible('#sc-sub-mail'));
    assert(/subject=Pulp%20Alley%20scenario%20submission/.test(await page.getAttribute('#sc-sub-mail', 'href')));
    ok('Submit checks the boxes, downloads a submission file and fills in an email');

    // ---- Publish tool, run into a temporary folder ----
    const out = path.join(tmp, 'scenarios');
    const env = Object.assign({}, process.env, { PA_SCENARIOS_DIR: out });
    execFileSync('node', [path.join(ROOT, 'tools/add-submission.js'), subFile, '--summary', 'A <script>test</script> line'], { env });
    const idx = JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8'));
    const e = idx.entries[0];
    assert.strictEqual(e.id, 'test-of-the-idol'); assert.strictEqual(e.author, 'Tester Bold', 'HTML stripped from credit');
    assert.strictEqual(e.summary, 'A test line'); assert.strictEqual(e.playtested, false);
    assert.strictEqual(e.map.plotPoints.length, 6);
    const pub = JSON.parse(fs.readFileSync(path.join(out, e.file), 'utf8')).scenario;
    assert.strictEqual(pub.cards.length, 2);
    assert(pub.cards.every(c => /^cards\/\d\d-.+\.png$/.test(c.png) && fs.existsSync(path.join(out, e.id, c.png))), 'card pictures saved as PNG files');
    execFileSync('node', [path.join(ROOT, 'tools/add-submission.js'), '--feedback', e.id, '3'], { env });
    assert.strictEqual(JSON.parse(fs.readFileSync(path.join(out, 'index.json'), 'utf8')).entries[0].playtested, true);
    ok('tools/add-submission.js publishes a submission, strips HTML, saves card PNGs and marks it Playtested after 3 reports');

    // ---- Guide spark ----
    await page.$eval('.tab-btn[data-tab="scenario-guide"]', b => b.click());
    assert.strictEqual(await page.locator('#sc-guide .sc-table tbody tr').count(), 12);
    await page.click('#sc-spark-roll');
    const where = await page.textContent('.sc-spark p');
    await page.click('#sc-spark-use');
    await page.waitForSelector('#sc-title');
    const bg = await page.evaluate(() => SC.cur.background);
    assert(bg.startsWith('In ' + where.replace('Where: ', '')), 'spark becomes the background: ' + bg);
    ok('Design guide lists 12 common rules and the spark generator starts a scenario');
    assert.deepStrictEqual(errors, []);
    await ctx.close();

    // ---- Phone ----
    const pctx = await browser.newContext({ ...devices['iPhone 14'], deviceScaleFactor: 1 });
    const ph = await pctx.newPage();
    await ph.goto(URL + '#scenario-design');
    await ph.waitForTimeout(500);
    await ph.tap('#sc-new');
    await ph.waitForSelector('.sc-map-panel');
    const lay = await ph.evaluate(() => {
      const pp = document.querySelector('.sc-fs:nth-of-type(5)'); // any fieldset
      const plot = [...document.querySelectorAll('.sc-fs')].find(f => f.querySelector('legend').textContent === 'Plot points').getBoundingClientRect();
      const rules = [...document.querySelectorAll('.sc-fs')].find(f => f.querySelector('legend').textContent === 'Special rules').getBoundingClientRect();
      const map = document.querySelector('.sc-map-panel').getBoundingClientRect();
      return { sideways: document.documentElement.scrollWidth > innerWidth, mapAfterPlot: map.top > plot.bottom - 1 && map.bottom < rules.top + 1, nav: (() => { const n = document.querySelector('nav.tabs'); const tops = new Set([...n.children].map(c => Math.round(c.getBoundingClientRect().top))); return tops.size === 1 && (n.scrollWidth <= n.clientWidth || getComputedStyle(n).overflowX === 'auto'); })() };
    });
    assert(!lay.sideways, 'no sideways scroll on a phone');
    assert(lay.mapAfterPlot, 'phone: the map sits between Plot points and Special rules');
    assert(lay.nav, 'phone: the menu items stay on one row, and swipe when they do not fit');
    for (const t of ['scenarios', 'scenario-guide', 'submit']) {
      await ph.$eval(`.tab-btn[data-tab="${t}"]`, b => b.click());
      await ph.waitForTimeout(400);
      assert(!(await ph.evaluate(() => document.documentElement.scrollWidth > innerWidth)), t + ': no sideways scroll on a phone');
    }
    ok('Phone: map follows the plot points, menus stay on one row, no sideways scrolling on scenario pages');
    await pctx.close();
  } catch (err) {
    console.error('FAILED:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})();
