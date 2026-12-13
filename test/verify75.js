// verify75.js: Pulp Alley Workshop rename, pulp theme and the compact
// Character Cards layout (one-row header, three columns on laptops,
// help tips, folded Card style, backup tools in My Cards, phone View card).
const { chromium, devices } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8975;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);
const TABS = ['designer', 'adventure', 'gallery', 'roster', 'print', 'quickref', 'rules-index', 'buying-guide', 'about'];

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  try {
    // ---- Name, header and theme ----
    let page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL + '#designer');
    await page.waitForTimeout(500);
    assert.strictEqual(await page.title(), 'Pulp Alley Workshop');
    assert.strictEqual((await page.textContent('.brand-name')).replace(/\s+/g, ' ').trim(), 'Pulp Alley Workshop');
    assert(!(await page.content()).includes('Card Maker'), 'old name still on the page');
    ok('Site is called Pulp Alley Workshop');

    assert.strictEqual(await page.locator('header .backup-actions').count(), 0, 'backup tools should not be in the header');
    assert.strictEqual(await page.locator('#tab-gallery .backup-actions #btn-export-backup').count(), 1);
    assert.strictEqual(await page.locator('#tab-gallery .backup-actions #btn-recently-deleted').count(), 1);
    ok('Backup tools moved from the header to My Cards');

    const look = await page.evaluate(() => {
      const cs = (s) => getComputedStyle(document.querySelector(s));
      return {
        headerBg: cs('header.topbar').backgroundColor,
        tabFont: cs('.tab-btn').fontFamily,
        brandFont: getComputedStyle(document.querySelector('.brand-name')).fontFamily,
        bodyFont: getComputedStyle(document.body).fontFamily,
        primary: cs('#btn-save-card').backgroundColor,
      };
    });
    assert.strictEqual(look.headerBg, 'rgb(36, 27, 19)');
    assert(/Oswald/.test(look.tabFont), look.tabFont);
    assert(/Alfa Slab One/.test(look.brandFont), look.brandFont);
    assert(!/Inter|Rajdhani/.test(look.bodyFont), look.bodyFont);
    assert.strictEqual(look.primary, 'rgb(181, 47, 40)');
    ok('Pulp theme: ink header, Oswald tabs, Alfa Slab brand, red Save, system body font');

    // Card fonts still load even though no site text uses them.
    await page.waitForTimeout(500);
    const fonts = await page.evaluate(() => [document.fonts.check('700 20px Rajdhani'), document.fonts.check('400 20px Inter'), document.fonts.check('700 20px Inter')]);
    assert.deepStrictEqual(fonts, [true, true, true], 'card fonts not loaded: ' + JSON.stringify(fonts));
    ok('Card fonts (Rajdhani, Inter) are loaded for the canvas');

    // No em dashes in any tab's visible text.
    for (const t of TABS) {
      await page.$eval(`.tab-btn[data-tab=\"${t}\"]`, b => b.click());
      await page.waitForTimeout(150);
      const txt = await page.evaluate((id) => document.getElementById('tab-' + id).innerText + document.querySelector('header').innerText + document.querySelector('.site-footer').innerText, t);
      assert(!txt.includes('—'), `em dash on the ${t} tab: ` + txt.slice(Math.max(0, txt.indexOf('—') - 60), txt.indexOf('—') + 20));
    }
    ok('No em dashes in visible text on any tab');
    await page.$eval('.tab-btn[data-tab=\"designer\"]', b => b.click());

    // ---- Help tips ----
    assert(!(await page.isVisible('#tip-theme')));
    await page.click('button[aria-controls="tip-theme"]');
    assert(await page.isVisible('#tip-theme'));
    assert.strictEqual(await page.getAttribute('button[aria-controls="tip-theme"]', 'aria-expanded'), 'true');
    await page.click('button[aria-controls="tip-theme"]');
    assert(!(await page.isVisible('#tip-theme')));
    // A tip inside a label must not steal the label's field.
    await page.click('#level-field-wrap .label-line', { position: { x: 2, y: 5 } });
    assert.strictEqual(await page.evaluate(() => document.activeElement.id), 'f-level');
    ok('? tips show and hide their note, and labels still focus their field');

    // ---- Card style folded, state remembered ----
    assert.strictEqual(await page.$eval('#card-style-details', d => d.open), false);
    assert(!(await page.isVisible('#f-theme')));
    await page.click('#card-style-details > summary');
    assert(await page.isVisible('#f-theme'));
    await page.reload();
    await page.waitForTimeout(300);
    assert.strictEqual(await page.$eval('#card-style-details', d => d.open), true);
    await page.click('#card-style-details > summary');
    ok('Card style is folded by default and remembers being opened');

    // ---- Level beside Card Type ----
    const typeBox = await page.locator('#f-cardType').boundingBox();
    const levelBox = await page.locator('#f-level').boundingBox();
    assert(Math.abs(typeBox.y - levelBox.y) < 4 && levelBox.x > typeBox.x, 'Level should sit on the Card Type row');
    ok('Level sits beside Card Type');
    assert.deepStrictEqual(errors, []);
    await page.close();

    // ---- Scrolling on common screens ----
    const sizes = [
      { w: 1920, h: 1080, maxPage: 1080, header: 'one' },
      { w: 1440, h: 900, maxPage: 900, header: 'one' },
      { w: 1366, h: 768, maxPage: 768 + 60, header: 'one' },
      { w: 1280, h: 720, maxPage: 720 + 60, header: 'one' },
      { w: 1180, h: 820, maxPage: 820, header: 'one' },
      { w: 1024, h: 768, maxPage: 768 * 1.8, header: 'one' },
    ];
    for (const s of sizes) {
      page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
      await page.goto(URL + '#designer');
      await page.waitForTimeout(400);
      const m = await page.evaluate(() => {
        const r = (sel) => document.querySelector(sel).getBoundingClientRect();
        const tabTops = new Set([...document.querySelectorAll('nav.tabs > .tab-btn, nav.tabs > .menu')].map(b => Math.round(b.getBoundingClientRect().top)));
        return {
          page: document.documentElement.scrollHeight,
          sideways: document.documentElement.scrollWidth > innerWidth,
          tabRows: tabTops.size,
          headerH: r('header.topbar').height,
          brandTop: r('.brand').top, tabsTop: r('.tabs').top,
          left: r('.designer-col-left'), prev: r('#preview-panel'), right: r('.designer-col-right'),
          save: r('#btn-save-card'),
        };
      });
      assert(!m.sideways, `${s.w}: sideways scroll`);
      assert.strictEqual(m.tabRows, 1, `${s.w}: tabs wrapped`);
      if (s.header === 'one') assert(m.headerH < 70, `${s.w}: header ${m.headerH}px, expected one row`);
      else assert(m.tabsTop > m.brandTop + 20, `${s.w}: expected tabs on their own row`);
      assert(m.page <= s.maxPage, `${s.w}x${s.h}: page is ${m.page}px, expected <= ${s.maxPage}`);
      assert(m.save.bottom <= s.h, `${s.w}x${s.h}: Save button below the screen (${m.save.bottom})`);
      if (s.w >= 1100) assert(m.left.right <= m.prev.left && m.prev.right <= m.right.left, `${s.w}: expected three columns`);
      else assert(m.prev.left >= m.left.right, `${s.w}: expected the preview beside the form`);
      ok(`${s.w}x${s.h}: page ${m.page}px, Save on screen, ${s.w >= 1100 ? 'three columns' : 'preview beside form'}`);
      await page.close();
    }

    // ---- Phone: View card ----
    const ctx = await browser.newContext({ ...devices['iPhone 14'], deviceScaleFactor: 1 });
    page = await ctx.newPage();
    await page.goto(URL + '#designer');
    await page.waitForTimeout(500);
    await page.evaluate(() => document.getElementById('abilities-fieldset').scrollIntoView());
    await page.waitForTimeout(300);
    const y = await page.evaluate(() => scrollY);
    assert(!(await page.$eval('#btn-view-card', b => b.hidden)), 'View card should show with the card off screen');
    await page.tap('#btn-view-card');
    await page.waitForTimeout(300);
    const sheet = await page.evaluate(() => {
      const c = document.getElementById('card-canvas').getBoundingClientRect();
      const sv = document.getElementById('btn-save-card').getBoundingClientRect();
      return { top: c.top, bottom: sv.bottom, vh: innerHeight, open: document.body.classList.contains('sheet-open') };
    });
    assert(sheet.open && sheet.top >= 0 && sheet.bottom <= sheet.vh, 'card and Save should fit on screen: ' + JSON.stringify(sheet));
    await page.tap('#preview-panel .sheet-close');
    await page.waitForTimeout(300);
    assert.strictEqual(await page.evaluate(() => scrollY), y, 'closing should return to the same place');
    await page.$eval('.tab-btn[data-tab=\"gallery\"]', b => b.click());
    await page.waitForTimeout(200);
    assert(await page.$eval('#btn-view-card', b => b.hidden), 'View card should hide on My Cards');
    ok('Phone: View card opens the card over the form and closes back to the same spot');
    await ctx.close();
  } catch (e) {
    console.error('FAILED:', e);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();
