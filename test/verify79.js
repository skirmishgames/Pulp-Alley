// verify79.js: the Buying guide. A top-level menu item, its own address, a
// home tile, links to the Pulp Alley store that open in a new tab, no prices
// or stock claims, and a layout that fits a phone.
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8979;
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
    await page.goto(URL);
    await page.waitForTimeout(500);

    // Menu item sits between Rules and About, and opens the page.
    const top = await page.$$eval('nav.tabs > .menu > .menu-btn, nav.tabs > .top-tab', els => els.map(e => e.textContent.trim()));
    assert.deepStrictEqual(top, ['Cards', 'League Roster', 'Scenarios', 'Rules', 'Buying guide', 'About']);
    await page.click('.tab-btn[data-tab="buying-guide"]');
    await page.waitForTimeout(250);
    assert(await page.isVisible('#tab-buying-guide'));
    assert.strictEqual(await page.evaluate(() => location.hash), '#buying-guide');
    assert(await page.$eval('.tab-btn[data-tab="buying-guide"]', b => b.classList.contains('active')));
    ok('Buying guide is a top-level menu item between Rules and About, and opens at #buying-guide');

    // The address opens it directly.
    await page.goto(URL + '#buying-guide');
    await page.waitForTimeout(300);
    assert(await page.isVisible('#tab-buying-guide'));
    ok('A shared #buying-guide link opens the page');

    // Sections, in order.
    const heads = await page.$$eval('#tab-buying-guide h2', els => els.map(e => e.textContent.trim()));
    assert.deepStrictEqual(heads, ['Buying guide', 'Start here', 'Where to buy', 'Books', '2nd Edition cards', 'How David builds his Fortune deck', '1st Edition cards (before 2019)', 'New Solo and Horror cards', 'Tomb of the Serpent', 'Other cards in the store', 'On the way']);
    ok('All eleven sections are there, in order');

    // Every link opens in a new tab safely. Product links go to the Pulp Alley
    // store, and only the Where to buy list leaves it.
    const links = await page.$$eval('#tab-buying-guide a', as => as.map(a => ({ href: a.href, target: a.target, rel: a.rel })));
    assert(links.length >= 33, 'expected plenty of links, got ' + links.length);
    const others = links.filter(l => !l.href.startsWith('https://www.pulpalley.com/')).map(l => l.href);
    const KS = 'https://www.kickstarter.com/projects/pulp-alley/pulp-alley-tomb-of-the-serpent';
    assert.deepStrictEqual(others.filter(h => h !== KS), ['https://wargamesbuildings.co.uk/product-category/pulp_alley/', 'https://nobleknight.com/publisher/pulp-alley-miniatures', 'https://shippsy.com/r/NbgLpB']);
    assert.strictEqual(others.filter(h => h === KS).length, 5, 'Solo Bundle, Horror Bundle, the note, the Tomb of the Serpent intro and On the way link to the Kickstarter, without tracking parameters');
    links.forEach(l => {
      assert.strictEqual(l.target, '_blank');
      assert(/noopener/.test(l.rel), 'noopener on ' + l.href);
    });
    assert(/sponsored/.test(links.find(l => l.href.includes('shippsy')).rel), 'referral link is marked sponsored');
    ['001-pulp-alley-core-rules-2nd-edition', '001-q-pulp-alley-quickstart-rules', '002-pulp-alley-scenarios', '002-19-china-station',
      '1300-starter-deck', '1300-1-fortune-pack-1', '1300-1-fortune-pack-2', '1318-rewards-pack', '1324-adventure-deck', '1325-spell-deck-plus-pdf'
    ].forEach(h => assert(links.some(l => l.href.endsWith('/products/' + h)), 'missing link to ' + h));
    const buy = await page.$eval('#tab-buying-guide', e => e.innerText);
    assert(/referral link/.test(buy), 'the referral link says so');
    ok(links.length + ' links, all new-tab with noopener, product links go to the Pulp Alley store, three other shops, and the referral link is marked');

    // No prices, no stock claims, no em dashes, no curly quotes.
    const text = await page.$eval('#tab-buying-guide', e => e.innerText);
    assert(!/[$€£]\s?\d/.test(text), 'no prices');
    assert(!/sold out|in stock|out of stock/i.test(text), 'no stock claims');
    assert(!/—|–/.test(text), 'no em or en dashes');
    assert(!/[‘’“”]/.test(text), 'straight quotes only');
    ok('No prices, no stock claims, no em dashes or curly quotes');

    // Home tile.
    await page.click('#brand-home');
    await page.waitForTimeout(250);
    await page.click('.home-tile[href="#buying-guide"]');
    await page.waitForTimeout(250);
    assert(await page.isVisible('#tab-buying-guide'));
    ok('The home page has a Buying guide tile that opens it');

    // Phone: no sideways scroll, text fits.
    const ctx = await browser.newContext({ ...devices['iPhone 14'] });
    const ph = await ctx.newPage();
    await ph.goto(URL + '#buying-guide');
    await ph.waitForTimeout(400);
    const m = await ph.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    assert(m.sw <= m.cw, `phone scrolls sideways (${m.sw} > ${m.cw})`);
    ok('Fits an iPhone 14 with no sideways scroll');

    assert.deepStrictEqual(errors, [], errors.join('; '));
    ok('No page errors');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
