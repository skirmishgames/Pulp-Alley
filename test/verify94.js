// verify94.js: header menus on a phone with touch (iPhone size). The open panel must be
// visible, on top, and tappable; a tap outside closes it; the address bar sliding
// (a height-only resize) or a tiny scroll must not close it.
const { chromium, devices } = require('playwright');
const path = require('path');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8994;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForTimeout(500);

  for (const key of ['cards', 'scenarios', 'rules']) {
    const btn = `.menu[data-menu="${key}"] .menu-btn`;
    await page.locator(btn).tap();
    await page.waitForTimeout(300);
    const panel = `#menu-${key}`;
    assert(await page.isVisible(panel), key + ' panel opens on tap');
    const geo = await page.$eval(panel, p => {
      const r = p.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 20);
      return { parentIsBody: p.parentElement === document.body, l: r.left, r: r.right, t: r.top, b: r.bottom, vw: innerWidth, vh: innerHeight, covered: !p.contains(hit) };
    });
    assert(geo.parentIsBody, key + ' panel sits outside the scrolling tab row');
    assert(geo.l >= 0 && geo.r <= geo.vw + 0.5, `${key} panel inside the width (${geo.l}..${geo.r} of ${geo.vw})`);
    assert(geo.t > 0 && geo.b <= geo.vh, key + ' panel inside the height');
    assert(!geo.covered, key + ' panel is on top');
    await page.locator(btn).tap();
    await page.waitForTimeout(200);
    assert(!(await page.isVisible(panel)), key + ' second tap closes it');
    assert(await page.$eval(panel, p => p.parentElement.classList.contains('menu')), key + ' panel goes back into its menu');
  }
  ok('Cards, Scenarios and Rules open on tap, stay inside the screen, sit on top and close on a second tap');

  // Survives what iOS does on its own: the address bar changes the height, and the page nudges.
  await page.locator('.menu[data-menu="scenarios"] .menu-btn').tap();
  await page.waitForTimeout(200);
  const vp = page.viewportSize();
  await page.setViewportSize({ width: vp.width, height: vp.height - 80 });
  await page.waitForTimeout(150);
  assert(await page.isVisible('#menu-scenarios'), 'a height-only resize keeps the menu open');
  await page.evaluate(() => window.scrollBy(0, 6));
  await page.waitForTimeout(150);
  assert(await page.isVisible('#menu-scenarios'), 'a 6px nudge keeps the menu open');
  await page.setViewportSize(vp);
  ok('a height-only resize and a tiny scroll do not close the menu');

  // Choosing a page with a tap.
  await page.locator('#menu-scenarios .tab-btn[data-tab="scenario-design"]').tap();
  await page.waitForTimeout(300);
  assert(await page.isVisible('#tab-scenario-design'), 'tapping an item opens its page');
  assert(!(await page.isVisible('#menu-scenarios')), 'and the menu closes');
  assert(await page.$eval('.menu[data-menu="scenarios"]', m => m.classList.contains('active')), 'the menu lights up for its page');
  assert(await page.$eval('#menu-scenarios', p => p.parentElement.classList.contains('menu')));
  ok('tapping an item opens its page, closes the menu and lights the menu button');

  // Tap on plain page area closes it.
  await page.locator('.menu[data-menu="rules"] .menu-btn').tap();
  await page.waitForTimeout(200);
  assert(await page.isVisible('#menu-rules'));
  await page.touchscreen.tap(vp.width / 2, vp.height - 40);
  await page.waitForTimeout(200);
  assert(!(await page.isVisible('#menu-rules')), 'a tap on the page closes the menu');
  ok('a tap outside closes the menu');

  // Opening one menu closes the other.
  await page.locator('.menu[data-menu="cards"] .menu-btn').tap();
  await page.locator('.menu[data-menu="rules"] .menu-btn').tap();
  await page.waitForTimeout(200);
  assert(!(await page.isVisible('#menu-cards')) && await page.isVisible('#menu-rules'));
  ok('only one menu is open at a time');
  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL ' + (e && e.stack || e)); process.exit(1); });
