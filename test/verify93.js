// Buy Me a Coffee link: a Support block on About, and a footer link on every page.
const { chromium } = require('playwright');
const http = require('http'); const handler = require('serve-handler');
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const ok = (m) => console.log('OK  ' + m);
(async () => {
  const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(fs.existsSync);
  const server = http.createServer((q, s) => handler(q, s, { public: path.join(__dirname, '..') }));
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/index.html';
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const URL = 'https://buymeacoffee.com/skirmishgames';

  await page.goto(base + '#about'); await page.waitForTimeout(400);
  const block = page.locator('.about-block', { has: page.locator('h2', { hasText: 'Support the project' }) });
  assert.strictEqual(await block.count(), 1); ok('About has a Support the project block');
  const link = block.locator('a');
  assert.strictEqual(await link.getAttribute('href'), URL);
  assert.strictEqual(await link.getAttribute('target'), '_blank');
  assert.strictEqual(await link.getAttribute('rel'), 'noopener'); ok('About button opens the page in a new tab, safely');
  const heads = await page.$$eval('#tab-about .about-block h2', h => h.map(x => x.textContent));
  assert(heads.indexOf('Support the project') > heads.indexOf('Feedback and bug reports') && heads.indexOf('Support the project') < heads.indexOf('Good to know')); ok('block sits after Feedback, before Good to know');

  for (const hash of ['designer', 'gallery', 'scenarios', 'buying-guide', 'about']) {
    await page.goto(base + '#' + hash); await page.waitForTimeout(250);
    const a = page.locator('.site-footer a[href="' + URL + '"]');
    assert.strictEqual(await a.count(), 1, hash); assert(await a.isVisible(), hash);
  }
  ok('footer link shows on every page checked');

  for (const hash of ['about', 'home']) {
    await page.goto(base + '#' + hash); await page.waitForTimeout(250);
    const txt = await page.evaluate(() => document.body.innerText);
    assert(!txt.includes('—'), 'em dash');
  }
  ok('no em dashes');

  // Phone width: no sideways scroll, footer wraps.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(base + '#about'); await page.waitForTimeout(300);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); ok('phone: no sideways scroll');

  assert.deepStrictEqual(errors, []); ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
