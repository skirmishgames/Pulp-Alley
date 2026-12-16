// verify96.js: Binder Dividers page. Every theme and style draws all the
// dividers without errors, group checkboxes select a whole group, the choice
// is remembered after a reload, and the PDF has one A4 page per nine cards.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8996;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(p => fs.existsSync(p));

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  try {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 900 }, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL + '#dividers');
    await page.waitForSelector('#tab-dividers.active .dv-tile canvas');
    const n = await page.$$eval('.dv-tile', t => t.length);
    assert.strictEqual(n, 23);
    ok('23 dividers listed, all selected by default');

    const themes = await page.$$eval('#dv-themes button', bs => bs.map(b => b.dataset.theme));
    assert.deepStrictEqual(themes, ['pulp', 'modern', 'retro', 'space']);
    for (const t of themes) {
      await page.click(`#dv-themes button[data-theme="${t}"]`);
      const styles = await page.$$eval('#dv-styles button', bs => bs.map(b => b.dataset.style));
      for (const s of styles) {
        await page.click(`#dv-styles button[data-style="${s}"]`);
        await page.waitForTimeout(150);
        const blank = await page.$$eval('.dv-tile canvas', cs => cs.filter(c => {
          const d = c.getContext('2d').getImageData(375, 600, 1, 1).data; return d[3] === 0;
        }).length);
        assert.strictEqual(blank, 0, `${t}/${s} left a canvas blank`);
      }
    }
    ok('all 8 styles draw every divider');

    await page.click('#dv-none');
    await page.click('input[data-group-toggle="adv"]');
    assert.strictEqual(await page.$eval('#dv-count', e => e.textContent), '4 selected, 1 page');
    ok('group checkbox selects the 4 Adventure dividers');
    await page.click('.dv-tile[data-id="vehicles"]');
    await page.click('#dv-themes button[data-theme="space"]');
    await page.reload();
    await page.waitForSelector('#tab-dividers.active .dv-tile');
    assert.strictEqual(await page.$eval('#dv-count', e => e.textContent), '5 selected, 1 page');
    assert.strictEqual(await page.$eval('#dv-themes .on', e => e.dataset.theme), 'space');
    ok('theme and selection are remembered after a reload');

    await page.click('#dv-all');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dv-pdf')]);
    assert.strictEqual(dl.suggestedFilename(), 'pulp-alley-dividers-space.pdf');
    const pdf = fs.readFileSync(await dl.path()).toString('latin1');
    const pages = (pdf.match(/\/Type \/Page\b/g) || []).length;
    assert.strictEqual(pages, 3);
    assert.ok(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/.test(pdf), 'pages are A4');
    ok('PDF of all 23 dividers is 3 A4 pages');

    await page.click('#dv-none');
    await page.click('#dv-pdf');
    assert.ok((await page.$eval('#dv-status', e => e.textContent)).startsWith('Tick at least one'));
    ok('download with nothing ticked asks for a selection');

    const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await phone.goto(URL + '#dividers');
    await phone.waitForSelector('#tab-dividers.active .dv-tile');
    const over = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, 'phone scrolls sideways by ' + over);
    ok('no sideways scrolling on a phone');

    assert.deepStrictEqual(errors, []);
    ok('no page errors');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
