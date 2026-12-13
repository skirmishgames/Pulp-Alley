// verify78.js: starting-profile warnings for Stats, Level and Health.
// A Leader with 5d10 Brawl is flagged, the rulebook's own sample characters
// (which use abilities like Marksman and Agile) are not, and Reset clears it.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8978;
const URL = `http://localhost:${PORT}/index.html#designer`;
const ok = (m) => console.log('OK   ' + m);

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL);
    await page.waitForTimeout(500);

    const setStats = async (vals) => {
      for (const [k, [n, d]] of Object.entries(vals)) {
        await page.selectOption(`.stat-row[data-stat="${k}"] select.stat-n`, String(n));
        await page.selectOption(`.stat-row[data-stat="${k}"] select.stat-d`, String(d));
      }
    };
    const warnText = () => page.textContent('#stat-warnings');
    const flagged = () => page.$$eval('.stat-row.stat-flag', rows => rows.map(r => r.dataset.stat).sort());
    const pickType = async (t) => { await page.selectOption('#f-cardType', t); await page.waitForTimeout(150); };
    const setAbilities = async (names) => {
      await page.evaluate((ns) => {
        state.abilities.length = 0;
        ns.forEach(n => { const a = findAbilityByName(n); state.abilities.push(a ? { name: a.name, text: a.text, baseName: a.name } : { name: n, text: '' }); });
        updatePreview();
      }, names);
    };

    // A fresh Leader is clean.
    assert.strictEqual((await warnText()).trim(), '', 'fresh Leader has no stat warning');
    assert.deepStrictEqual(await flagged(), []);
    ok('A fresh Leader card has no stat warning');

    // The screenshot case: Brawl 5d10, Shoot 5d10, Might 3d10, Finesse 3d10, Dodge 3d8, Cunning 3d8.
    await setStats({ brawl: [5, 10], shoot: [5, 10], might: [3, 10], finesse: [3, 10], dodge: [3, 8], cunning: [3, 8] });
    let t = await warnText();
    assert(/Leader/.test(t) && /p\. 9/.test(t) && /four skills start at 3d10 and two at 2d8/.test(t), 'names the Leader rule: ' + t);
    assert(/Brawl 5d10 \(expected 3d10\)/.test(t) && /Dodge 3d8 \(expected 2d8\)/.test(t), 'lists the bad skills: ' + t);
    assert.deepStrictEqual(await flagged(), ['brawl', 'cunning', 'dodge', 'shoot']);
    ok('Leader with 5d10 Brawl and Shoot and 3d8 Dodge and Cunning is flagged, and only those four rows are marked');

    // Reset puts it back.
    await page.click('#reset-stats');
    await page.waitForTimeout(150);
    assert.strictEqual((await warnText()).trim(), '');
    assert.deepStrictEqual(await flagged(), []);
    ok('Reset clears the warning and the row marks');

    // Rulebook sample Leader Raven: 2d8 / 4d10 Shoot / 4d10 Dodge / 2d8 / 3d10 / 3d10 with Agile and Marksman.
    await setStats({ brawl: [2, 8], shoot: [4, 10], dodge: [4, 10], might: [2, 8], finesse: [3, 10], cunning: [3, 10] });
    assert((await warnText()).trim() !== '', 'without the abilities, 4d10 is flagged');
    await setAbilities(['Agile', 'Marksman']);
    assert.strictEqual((await warnText()).trim(), '', 'Agile + Marksman explain 4d10 Shoot and Dodge');
    ok('Raven from the Core Rules (4d10 Shoot and Dodge) is flagged without Agile and Marksman and clean with them');

    // Level and Health.
    await setAbilities([]);
    await page.click('#reset-stats');
    await page.selectOption('#f-level', '3');
    await page.waitForTimeout(100);
    assert(/Level 4 \(p\. 9\)\. This card is Level 3/.test(await warnText()), await warnText());
    await page.selectOption('#f-level', '4');
    await page.selectOption('#f-healthStart', 'd8');
    await page.waitForTimeout(100);
    assert(/Health d10 \(p\. 9\)\. This card has d8/.test(await warnText()), await warnText());
    await setAbilities(['Big']);
    await page.selectOption('#f-healthStart', 'd12');
    await page.waitForTimeout(100);
    assert(!/Health/.test(await warnText()), 'Big raises Health one die type: ' + await warnText());
    ok('A wrong Level or Health die is flagged, and Big raising Health to d12 is accepted');
    await setAbilities([]);
    await pickType('Leader');

    // Each other type: clean on arrival, flagged when over, clean again with Reset.
    for (const [type, over, wantRule] of [
      ['Sidekick', { brawl: [4, 8] }, /three skills start at 3d8 and three at 2d6/],
      ['Ally', { brawl: [3, 6] }, /two skills start at 2d6 and four at 1d6/],
      ['Follower', { brawl: [2, 6] }, /every skill starts at 1d6/],
    ]) {
      await pickType(type);
      assert.strictEqual((await warnText()).trim(), '', `${type} starts clean`);
      await setStats(over);
      const w = await warnText();
      assert(wantRule.test(w), `${type}: ${w}`);
      assert(/Brawl/.test(w));
      await page.click('#reset-stats');
      await page.waitForTimeout(100);
      assert.strictEqual((await warnText()).trim(), '', `${type} Reset clears`);
    }
    ok('Sidekick, Ally and Follower start clean, flag an over-the-limit Brawl with their own rule, and clear on Reset');

    // Follower Health must keep the asterisk.
    await pickType('Follower');
    await page.uncheck('#f-healthAsterisk');
    await page.waitForTimeout(100);
    assert(/d6\*/.test(await warnText()), await warnText());
    await page.check('#f-healthAsterisk');
    ok('A Follower without the d6* asterisk is flagged');

    // Gang: formula from models, clean on arrival, flagged when edited past it.
    await pickType('Gang');
    assert.strictEqual((await warnText()).trim(), '', 'Gang starts clean');
    await setStats({ shoot: [5, 8] });
    assert(/Gang/.test(await warnText()) && /Shoot 5d8/.test(await warnText()), await warnText());
    ok('A Gang edited past the model-count formula is flagged');

    // Types with no fixed profile are never flagged.
    for (const type of ['Villain', 'Creature', 'Custom']) {
      await pickType(type);
      await setStats({ brawl: [5, 12], shoot: [5, 12] });
      assert.strictEqual((await warnText()).trim(), '', `${type} has no starting profile to check`);
    }
    ok('Villain, Creature and Custom are never flagged');

    // Custom ability: warning keeps a note that it was not counted.
    await pickType('Leader');
    await setStats({ brawl: [5, 10] });
    await setAbilities(['Sharpshooter of Doom']);
    assert(/Custom abilities are not counted/.test(await warnText()), await warnText());
    ok('A custom ability adds a "not counted" note to the warning');

    // Layout: the warning sits inside the Stats box and the page does not scroll sideways.
    await pickType('Leader');
    await setStats({ brawl: [5, 10] });
    const box = await page.evaluate(() => {
      const w = document.getElementById('stat-warnings').getBoundingClientRect();
      const f = document.getElementById('stats-fieldset').getBoundingClientRect();
      return { inside: w.left >= f.left && w.right <= f.right && w.bottom <= f.bottom, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
    });
    assert(box.inside, 'warning is inside the Stats fieldset');
    assert(box.sw <= box.cw);
    ok('The warning sits inside the Stats box with no sideways scroll');

    assert.deepStrictEqual(errors, [], 'no page errors: ' + errors.join('; '));
    ok('No page errors');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
