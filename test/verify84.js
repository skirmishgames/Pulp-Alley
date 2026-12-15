// verify84.js: Scenario Generator with the Adventure Deck (2024). The 47 Scenario
// cards are in the data, each scenario lists one card per plot point with its full
// text, the spoiler is named by its card number, the Core rules option switches
// back to Reward cards, and share links keep the choice.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8984;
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
    const roll = async () => { await page.click('#sg-roll-all'); await page.waitForTimeout(30); };

    // the deck data
    const d = await page.evaluate(() => ({
      n: SG_DECK.length, nums: SG_DECK.map(c => c.n).join(','),
      names: ['Strong-Arm', 'Nervous Informant', 'Cryptic Message', 'The Ringleader', 'Remarkable Discovery'].map(n => SG_DECK.find(c => c.name === n).n),
      sample: (() => { const c = SG_DECK.find(x => x.n === 45); return [c.k, c.sk, SG_DECK_PASS[c.pass], SG_DECK_FAIL[c.fail]]; })(),
      kinds: SG_DECK.every(c => ['info', 'enc', 'item', 'lock'].includes(c.kind)),
      spoilers: JSON.stringify(SG_DECK_SPOILER),
    }));
    assert.strictEqual(d.n, 47);
    assert.strictEqual(d.nums, Array.from({ length: 47 }, (_, i) => i + 1).join(','));
    assert.deepStrictEqual(d.names, [1, 8, 30, 46, 47]);
    assert.deepStrictEqual(d.sample, [3, 'MFC', 'Once per turn, you may re-roll one Might, Finesse, or Cunning die.', 'Discard 2 random Fortune cards or deploy an NPC in contact.']);
    assert(d.kinds);
    assert.strictEqual(d.spoilers, '{"herring":48,"trap":49,"twist":50}');
    ok('47 Adventure Deck cards are in the data, numbered 1 to 47, with printed text');

    // default is the deck
    assert.strictEqual(await page.$eval('#sg-o-cards', e => e.value), 'deck');
    const t = await cardText();
    assert(/Scenario cards/i.test(t) && /PA SC \d{3}/.test(t), 'cards listed');
    const nCards = await page.$$eval('#sg-out .sg-dcard', e => e.length);
    const nPlots = await page.$$eval('#sg-out .sg-plot', e => e.length);
    const hasMajorPlot = await page.$$eval('#sg-out .sg-plot strong', e => e.some(x => /^Major: /.test(x.textContent) && !/Defending Leader/.test(x.textContent)));
    assert.strictEqual(nCards, hasMajorPlot ? 5 : 4);
    assert(nPlots >= nCards);
    const first = await page.$eval('#sg-out .sg-dcard', e => e.innerText);
    assert(/Roll \d success(es)? with /.test(first) && /Pass:/.test(first) && /Fail:/.test(first), first);
    ok('the default scenario lists one Adventure Deck card per plot point, in full');

    // set-up and glance describe the Scenario stack, no Reward stack
    const setup = await page.$$eval('#sg-out .sg-setup dt', e => e.map(x => x.textContent.toLowerCase()));
    assert(setup.includes('scenario cards') && !setup.includes('rewards'), setup.join('|'));
    assert(/instead of a Fortune card/.test(t));
    ok('set-up says to draw a Scenario card instead of a Fortune card');

    // across many rolls: no dup cards, no Reward-stack wording, spoiler carries its number
    const sweep = await page.evaluate(() => {
      const bad = []; let spoilers = 0;
      for (let i = 0; i < 300; i++) {
        SG.opts = Object.assign({}, SG.opts, { cards: 'deck', complexity: 1 + i % 3, npcs: ['auto', 'yes', 'no'][i % 3] });
        SG.locked.clear(); SG.picks = null; sgRoll(null);
        const S = sgResolve(SG.picks);
        if (new Set(S.cards.map(k => k.n)).size !== S.cards.length) bad.push('dup');
        const hasH = SG.picks.ru.some(u => u.id === 'horror'), hasN = S.rules.some(r => r.npc);
        S.cards.forEach(k => { const c = SG_DECK.find(x => x.n === k.n); if (c.fail === 'horror' && !hasH) bad.push('horror ' + k.n); if (c.fail === 'df2npc' && !hasN) bad.push('npc ' + k.n); });
        if (S.spoiler) { spoilers++; if (!/PA SC 04[89]|PA SC 050/.test(S.spoiler.no)) bad.push('spoiler no'); if (/Reward stack/.test(S.spoiler.text)) bad.push('reward stack'); }
        const all = [S.setup.map(x => x.text.replace('replaces a Reward card', '')).join(' '), S.plots.map(p => p.text).join(' ')].join(' ');
        if (/Reward (stack|card)/.test(all)) bad.push('reward wording');
        if (S.plots.some(p => /Reward/.test(p.text))) bad.push('job with Reward');
      }
      return { bad: bad.slice(0, 5), spoilers };
    });
    assert.deepStrictEqual(sweep.bad, []);
    assert(sweep.spoilers > 20, 'spoilers appear: ' + sweep.spoilers);
    ok('300 rolls: no duplicate cards, no Horror or NPC card without the rule, no Reward wording');

    // Core rules option goes back to Reward cards
    await page.selectOption('#sg-o-cards', 'core'); await page.waitForTimeout(50);
    const core = await cardText();
    assert(!(await page.$('#sg-out .sg-dcard')));
    assert(/5 random Reward cards/.test(core) && !/PA SC \d{3}/.test(core));
    ok('Core rules option brings back the five Reward cards and drops the deck');
    await page.selectOption('#sg-o-cards', 'deck'); await page.waitForTimeout(50);

    // the address keeps the choice
    await roll();
    const url = page.url();
    const p2 = await ctx.newPage();
    await p2.goto(url); await p2.waitForSelector('#sg-out .sg-card');
    const a = await cardText();
    const b = await p2.$eval('#sg-out .sg-card', e => e.innerText);
    assert.strictEqual(a, b);
    ok('a shared link opens the same scenario with the same cards');
    await p2.close();

    // copy as text carries the cards
    await page.click('#sg-copy'); await page.waitForTimeout(100);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    assert(/SCENARIO CARDS \(Adventure Deck/.test(clip) && /PA SC \d{3} /.test(clip) && /Pass: /.test(clip));
    assert(!/[–—‘’“”]/.test(clip));
    ok('copy as text includes the Scenario cards, with plain punctuation');

    // phone width
    await page.setViewportSize({ width: 390, height: 844 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(over <= 1, 'sideways scroll ' + over);
    ok('no sideways scroll at phone width');

    assert.deepStrictEqual(errors, []);
    ok('no page errors');
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error('FAIL ' + (e && e.stack || e)); process.exit(1); });
