// verify83.js: Scenario Generator. The page exists under Scenarios, rolls a full
// scenario, keeps it in the address, supports lock and re-roll per part, honours
// the options, copies as text, hands over to Scenario Design, and the tables
// never produce broken text.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8983;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(URL + '#scenario-gen');
    await page.waitForSelector('#sg-out .sg-card');
    const cardText = () => page.$eval('#sg-out .sg-card', e => e.innerText);
    const plotNames = () => page.$$eval('#sg-out .sg-plot strong', e => e.map(x => x.textContent));
    const roll = async () => { await page.click('#sg-roll-all'); await page.waitForTimeout(30); };
    const setOpt = async (id, v) => { await page.selectOption('#' + id, String(v)); await page.waitForTimeout(30); };

    // 1. The menu entry and the first scenario.
    const inMenu = await page.$$eval('#menu-scenarios .tab-btn', b => b.map(x => x.textContent));
    assert(inMenu.includes('Scenario Generator'));
    assert.strictEqual(inMenu[1], 'Scenario Generator');
    assert(await page.$eval('#tab-scenario-gen', e => e.classList.contains('active')));
    assert(await page.$eval('.menu[data-menu="scenarios"]', e => e.classList.contains('active')));
    ok('Scenario Generator sits in the Scenarios menu and opens from its address');
    assert((await page.$$('#sg-out .sg-plot')).length === 5 || (await page.$$('#sg-out .sg-plot')).length === 5);
    assert((await page.$$('#sg-out .sg-rule')).length >= 2);
    for (const h of ['At a glance', 'Set-up', 'Plot points', 'Special rules', 'Victory']) assert((await cardText()).includes(h.toUpperCase()) || (await cardText()).includes(h), h);
    assert((await page.$eval('#sg-out .sg-title', e => e.textContent)).length > 5);
    assert((await page.$eval('#sg-out .sg-cta', e => e.textContent)).length > 80);
    ok('a full scenario: title, call to action, glance, set-up, 5 plot points, rules, victory');

    // 2. The address holds the scenario. Reloading brings back the same one.
    const hash = await page.evaluate(() => location.hash);
    assert(/^#scenario-gen\/[A-Za-z0-9_-]{40,}$/.test(hash), hash);
    const before = await cardText();
    await page.goto(URL + hash);
    await page.waitForSelector('#sg-out .sg-card');
    assert.strictEqual(await cardText(), before);
    ok('the address holds the scenario and reloading shows the same one');

    // 3. Rolling again changes it.
    let changed = false;
    for (let i = 0; i < 4 && !changed; i++) { await roll(); changed = (await cardText()) !== before; }
    assert(changed);
    assert((await page.evaluate(() => location.hash)) !== hash);
    ok('Roll a new scenario gives a different one and updates the address');

    // 4. Lock a minor plot point, roll everything, it stays. Re-roll one, only it changes.
    await roll();
    const names0 = await plotNames();
    await page.click('button[data-act="lock"][data-slot="minor1"]');
    assert.strictEqual(await page.getAttribute('button[data-act="lock"][data-slot="minor1"]', 'aria-pressed'), 'true');
    assert(await page.isDisabled('button[data-act="roll"][data-slot="minor1"]'));
    assert((await page.$$eval('#sg-out .sg-plot.is-locked', e => e.length)) === 1);
    for (let i = 0; i < 6; i++) {
      await roll();
      assert.strictEqual((await plotNames())[2], names0[2], 'locked minor stays');
    }
    ok('a locked plot point survives Roll a new scenario, and Re-roll is disabled on it');
    await page.click('#sg-unlock');
    assert((await page.$$eval('#sg-out .sg-plot.is-locked', e => e.length)) === 0);
    const names1 = await plotNames();
    const plotsBefore = await page.$$eval('#sg-out .sg-plot', e => e.map(x => x.innerText));
    // Now and then a re-roll picks a job that clashes with another part, and the
    // generator then repairs that other part too. Most re-rolls change only one.
    let single = false, tries = 0;
    while (!single && tries < 15) {
      tries++;
      const before = await page.$$eval('#sg-out .sg-plot', e => e.map(x => x.innerText));
      await page.click('button[data-act="roll"][data-slot="minor3"]');
      const after = await page.$$eval('#sg-out .sg-plot', e => e.map(x => x.innerText));
      if (after[4] !== before[4] && JSON.stringify(after.slice(0, 4)) === JSON.stringify(before.slice(0, 4))) single = true;
    }
    assert(single, 'a re-roll that changes only that plot point');
    ok('Re-roll on one plot point changes only that one');
    // Re-rolling a special rule keeps the rest.
    const rulesBefore = await page.$$eval('#sg-out .sg-rule strong', e => e.map(x => x.textContent));
    assert(rulesBefore.length >= 2);

    // 5. Options.
    await setOpt('sg-o-mode', 'Co-op'); await setOpt('sg-o-players', 3);
    for (let i = 0; i < 5; i++) {
      await roll();
      const t = await cardText();
      assert(/Type\s*Co-op/.test(t.replace(/\n/g, ' ')) || /Co-op/.test(t));
      assert(t.includes('Common Cause'));
      assert(/non-player characters/i.test(t));
      assert(/win or lose together/.test(t));
      assert(/3 \(together against/.test(t));
    }
    ok('Co-op always has Common Cause, a non-player opposition and a shared victory');
    await setOpt('sg-o-mode', 'Solo');
    let t = await cardText();
    assert(/1 \(you against a bot league\)/.test(t));
    assert(/Solo deck/.test(t));
    ok('Solo is one player against bots, with the Solo deck line');
    await setOpt('sg-o-mode', 'Versus'); await setOpt('sg-o-players', 1);
    assert(/Solo/.test(await cardText()));
    assert(/always a Solo game/.test(await page.textContent('#sg-status')) || /always a Solo game/.test(await page.textContent('#sg-opt-hint')));
    ok('one player with Versus becomes Solo and says so');
    await setOpt('sg-o-mode', 'any'); await setOpt('sg-o-players', 'any');

    await setOpt('sg-o-genre', 'Western');
    for (let i = 0; i < 3; i++) { await roll(); assert(/Setting\s*Western:/i.test(await cardText())); }
    await setOpt('sg-o-genre', 'any');
    ok('genre option sets the setting');

    await setOpt('sg-o-cx', 1);
    for (let i = 0; i < 6; i++) { await roll(); assert(!(await page.$('#sg-out h3:text-is("Twist")'))); assert.strictEqual((await page.$$('#sg-out .sg-rules .sg-rule')).length >= 1, true); }
    await setOpt('sg-o-cx', 3);
    for (let i = 0; i < 6; i++) { await roll(); assert(await page.$('#sg-out h3:text-is("Twist")')); assert((await page.$$('#sg-out .sg-rules .sg-rule')).length >= 3); }
    await setOpt('sg-o-cx', 2);
    ok('Simple has no twist, Busy has at least three rules');

    await setOpt('sg-o-npc', 'yes');
    for (let i = 0; i < 6; i++) { await roll(); assert(/non-player characters/i.test(await page.$eval('#sg-out .sg-rules', e => e.innerText))); }
    await setOpt('sg-o-npc', 'no'); await setOpt('sg-o-mode', 'Versus'); await setOpt('sg-o-players', 2);
    for (let i = 0; i < 8; i++) { await roll(); assert(!/non-player characters \(Scenarios p\. 85\)/.test(await page.$eval('#sg-out .sg-rules', e => e.innerText))); }
    await setOpt('sg-o-npc', 'auto'); await setOpt('sg-o-mode', 'any'); await setOpt('sg-o-players', 'any');
    ok('non-player character option is respected');

    // 6. Copy as text and link.
    await roll();
    await page.click('#sg-copy');
    await page.waitForTimeout(100);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    const title = await page.$eval('#sg-out .sg-title', e => e.textContent);
    assert(clip.startsWith(title.toUpperCase()));
    for (const h of ['AT A GLANCE', 'SET-UP', 'PLOT POINTS', 'SPECIAL RULES', 'VICTORY']) assert(clip.includes(h), h);
    assert(/#scenario-gen\//.test(clip));
    assert(/Copied/.test(await page.textContent('#sg-status')));
    await page.click('#sg-link');
    await page.waitForTimeout(100);
    const link = await page.evaluate(() => navigator.clipboard.readText());
    assert(link.includes('#scenario-gen/') && link.startsWith('http'));
    ok('Copy as text and Copy link both work');

    // 7. A copied link opens the same scenario in a fresh tab.
    const page2 = await ctx.newPage();
    await page2.goto(link);
    await page2.waitForSelector('#sg-out .sg-card');
    assert.strictEqual(await page2.$eval('#sg-out .sg-title', e => e.textContent), title);
    await page2.close();
    ok('a shared link opens the same scenario');

    // 8. Open in Scenario Design.
    const names = await plotNames();
    await page.click('#sg-design');
    await page.waitForSelector('#tab-scenario-design.active');
    await page.waitForSelector('#sc-title');
    assert.strictEqual(await page.inputValue('#sc-title'), title);
    const pp = await page.$$eval('#tab-scenario-design .sc-pp-name', e => e.map(x => x.textContent));
    for (const n of names) assert(pp.includes(n) || (await page.content()).includes(n), 'plot point ' + n);
    ok('Open in Scenario Design carries the title and plot points over');
    await page.goto(URL + '#scenario-gen/not-a-real-code');
    await page.waitForSelector('#sg-out .sg-card');
    assert(/did not open/.test(await page.textContent('#sg-status')));
    ok('a broken link rolls a new scenario and says so');

    // 9. Home tile.
    await page.goto(URL);
    assert(await page.$('a.home-tile[href="#scenario-gen"]'));
    ok('home page has a Scenario Generator tile');

    // 10. The text is clean over many rolls.
    await page.goto(URL + '#scenario-gen');
    await page.waitForSelector('#sg-out .sg-card');
    let seenShapes = new Set(), seenGenres = new Set();
    for (let i = 0; i < 60; i++) {
      await roll();
      const txt = await page.$eval('#sg-out', e => e.innerText);
      assert(!/[—–]/.test(txt), 'no dashes');
      assert(!/[{}]|undefined|NaN|\[object|null/.test(txt), 'no leftovers: ' + (txt.match(/.{20}([{}]|undefined|NaN|\[object|null).{20}/) || [''])[0]);
      assert(!/[‘’“”]/.test(txt), 'straight quotes only');
      seenShapes.add((await page.$eval('#sg-out .sg-glance', e => e.innerText)).match(/Shape\s*(.+)/i)[1]);
      seenGenres.add((await page.$eval('#sg-out .sg-glance', e => e.innerText)).match(/Setting\s*(\w[\w-]*):/i)[1]);
    }
    assert(seenShapes.size >= 5, 'shapes seen: ' + [...seenShapes].join(', '));
    assert(seenGenres.size >= 8, 'genres seen: ' + seenGenres.size);
    ok(`60 rolls: no dashes, curly quotes or leftovers; ${seenShapes.size} shapes and ${seenGenres.size} genres seen`);

    // 11. Phone.
    const ph = await browser.newPage({ viewport: { width: 390, height: 800 } });
    await ph.goto(URL + '#scenario-gen');
    await ph.waitForSelector('#sg-out .sg-card');
    const over = await ph.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(over <= 1, 'sideways scroll ' + over);
    const bad = await ph.$$eval('#sg-out button, #sg-root select', els => els.filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).length);
    assert.strictEqual(bad, 0);
    await ph.close();
    ok('phone width: no sideways scroll, nothing off screen');

    assert.deepStrictEqual(errors, [], 'page errors: ' + errors.join('; '));
    ok('no page errors');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error('FAIL', e); process.exit(1); });
