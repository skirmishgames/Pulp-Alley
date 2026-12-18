// verify98.js: the home page shows the game cover art in the hero. It loads, has alt text,
// sits beside the text on a wide screen and above it on a phone, and adds no sideways scroll.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8998;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
  const errors = [], failed = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400) failed.push(r.url()); });
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForTimeout(600);

  const img = await page.$eval('.home-cover img', i => ({ ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, alt: i.alt, src: i.currentSrc }));
  assert(img.ok, 'cover image loaded');
  assert(img.alt.length > 20, 'cover has real alt text');
  ok('the cover loads (' + img.src.split('/').pop() + ') and has alt text');

  const wide = await page.evaluate(() => {
    const hero = document.querySelector('.home-hero').getBoundingClientRect();
    const c = document.querySelector('.home-cover').getBoundingClientRect();
    const lead = document.querySelector('.home-lead').getBoundingClientRect();
    const top = document.querySelector('.home-hero-top').getBoundingClientRect();
    const s = document.querySelector('.home-steps').getBoundingClientRect();
    return { coverRight: c.right, heroRight: hero.right, coverW: c.width, heroW: hero.width, coverLeft: c.left, leadRight: lead.right, stepsTop: s.top, topBottom: top.bottom, heroH: hero.height, coverH: c.height, topH: top.height };
  });
  assert(Math.abs(wide.coverRight - wide.heroRight) <= 1, 'art runs to the right edge of the hero');
  assert(wide.coverW / wide.heroW > 0.5, 'art is large: ' + (wide.coverW / wide.heroW).toFixed(2));
  assert(wide.leadRight < wide.coverLeft + wide.coverW * 0.5, 'intro text stays out of the figures');
  assert(wide.stepsTop >= wide.topBottom - 1, 'the four steps sit under the art');
  assert(Math.abs(wide.coverH - wide.topH) <= 1, 'art fills the hero height');
  assert(wide.heroH < 520, 'hero stays compact: ' + wide.heroH);
  ok('wide screen: large art fills the right side behind the text, steps underneath, hero ' + Math.round(wide.heroH) + 'px tall');

  for (const [w, h] of [[820, 1000], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    const m = await page.evaluate(() => {
      const c = document.querySelector('.home-cover').getBoundingClientRect();
      const t = document.querySelector('.home-hero-text').getBoundingClientRect();
      return { above: c.bottom <= t.top + 1, over: document.documentElement.scrollWidth - innerWidth, h: c.height };
    });
    assert(m.above, w + 'px: cover is above the text');
    assert(m.over <= 1, w + 'px: sideways scroll ' + m.over);
    assert(m.h < 320, w + 'px: cover banner is short enough (' + m.h + ')');
  }
  ok('tablet and phone: the cover is a short banner above the text, no sideways scroll');

  assert.deepStrictEqual(failed, [], 'no failed requests: ' + failed);
  assert.deepStrictEqual(errors, []);
  ok('no failed requests, no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL ' + (e && e.stack || e)); process.exit(1); });
