// verify97.js: the "Sci-Fi" Card Background. It is in the dropdown, turns the
// Accent Color red, draws the diamond badge, merged Stats panel and slanted
// Health pills, works for every card type, and the Star Wars fan set uses it.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8997;
const URL = `http://localhost:${PORT}/index.html`;
const ok = (m) => console.log('OK   ' + m);
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(p => fs.existsSync(p));

(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(URL + '#designer');
    await page.waitForTimeout(600);
    await page.evaluate(() => { document.getElementById('card-style-details').open = true; });

    // dropdown + accent default
    const opts = await page.$$eval('#f-theme option', o => o.map(x => [x.value, x.textContent.trim()]));
    assert(opts.some(([v, t]) => v === 'sciFi' && t === 'Sci-Fi'), 'Sci-Fi option present');
    await page.selectOption('#f-cardType', 'Leader');
    await page.selectOption('#f-theme', 'sciFi');
    assert.strictEqual(await page.inputValue('#f-accentColor'), '#b3262b');
    await page.selectOption('#f-cardType', 'Ally');
    assert.strictEqual(await page.inputValue('#f-accentColor'), '#b3262b');
    ok('Sci-Fi is in the Card Background list and defaults the Accent Color to red');

    await page.evaluate(() => Promise.all(['600 30px Rajdhani', '700 30px Rajdhani', '400 24px Inter', '700 24px Inter'].map(f => document.fonts.load(f))));
    const px = (cv, x, y) => cv.getContext('2d').getImageData(x, y, 1, 1).data.slice(0, 3).join(',');
    const draw = (extra) => page.evaluate(async (extra) => {
      const stats = { brawl: { n: 3, d: 10 }, shoot: { n: 3, d: 10 }, dodge: { n: 2, d: 6 }, might: { n: 3, d: 10 }, finesse: { n: 2, d: 8 }, cunning: { n: 3, d: 10 } };
      const cv = document.createElement('canvas');
      renderAnyCard(cv, Object.assign({ name: 'Din Djarin', level: 4, cardType: 'Leader', accentColor: '#b3262b', theme: 'sciFi', stats,
        abilities: [{ name: 'Beskar', text: 'Short text.' }], health: { sequence: ['d10', 'd8', 'd6'], asterisk: false },
        portraitImg: null, portraitView: { scale: 1, offsetX: 0, offsetY: 0 } }, extra));
      const g = (x, y) => Array.from(cv.getContext('2d').getImageData(x, y, 1, 1).data.slice(0, 3)).join(',');
      return { w: cv.width, h: cv.height, badge: g(85, 46), line: g(300, 86), bottom: g(300, 479), vbar: g(466, 200), foot: g(300, 972), border: g(0, 500) };
    }, extra);
    const r = await draw({});
    assert.strictEqual(r.w, 750); assert.strictEqual(r.h, 1050);
    assert.strictEqual(r.badge, '179,38,43', 'diamond badge is the accent red');
    assert.strictEqual(r.line, '79,115,145', 'steel line under the header');
    assert.strictEqual(r.bottom, '79,115,145', 'steel line closes portrait and stats');
    assert.strictEqual(r.vbar, '79,115,145', 'steel line left of Stats');
    assert.strictEqual(r.foot, '34,56,90', 'navy line above the Health row');
    ok('diamond badge, steel lines and Health row are drawn where the design puts them');

    // the name is centred on the card (x 375), not on the space right of the badge
    for (const nm of ['John Wick', 'X', 'Din Djarin']) {
      const c = await page.evaluate(async (nm) => {
        const cv = document.createElement('canvas');
        renderAnyCard(cv, { name: nm, level: 3, cardType: 'Leader', accentColor: '#b3262b', theme: 'sciFi', stats: {}, abilities: [], health: { sequence: ['d6'] }, portraitImg: null, portraitView: { scale: 1, offsetX: 0, offsetY: 0 } });
        const d = cv.getContext('2d').getImageData(130, 12, 600, 62).data;
        let lo = 1e9, hi = -1;
        for (let y = 0; y < 62; y++) for (let x = 0; x < 600; x++) { if (d[(y * 600 + x) * 4] < 150) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
        return (lo + hi) / 2 + 130;
      }, nm);
      assert(Math.abs(c - 375) <= 4, nm + ' name centre ' + c + ' should be 375');
    }
    ok('card name is centred on the card width');

    // every card type draws under Sci-Fi without errors
    const types = ['Leader', 'Sidekick', 'Ally', 'Follower', 'Villain', 'Creature', 'Gang', 'Custom', 'Associate', 'Contacts', 'Gear', 'Backup'];
    for (const t of types) {
      const res = await draw({ cardType: t, showCardType: true, quote: 'A quote.', health: { sequence: t === 'Gang' ? ['5', '4', '3'] : ['d8', 'd6'], isGang: t === 'Gang', asterisk: t === 'Follower' } });
      assert(res.w > 0 && res.h > 0, t);
    }
    ok('all ' + types.length + ' card types draw under Sci-Fi');

    // long ability text shrinks to fit: nothing is painted over the Health row's navy line
    const long = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(8);
    const rl = await draw({ abilities: [{ name: 'One', text: long }, { name: 'Two', text: long }, { name: 'Three', text: long }] });
    assert.strictEqual(rl.foot, '34,56,90');
    const dirty = await page.evaluate(async () => {
      const cv = document.createElement('canvas');
      const long = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(8);
      renderAnyCard(cv, { name: 'X', level: 2, cardType: 'Ally', accentColor: '#b3262b', theme: 'sciFi', stats: {}, abilities: [{ name: 'One', text: long }, { name: 'Two', text: long }, { name: 'Three', text: long }], health: { sequence: ['d6'] }, portraitImg: null, portraitView: { scale: 1, offsetX: 0, offsetY: 0 } });
      // the band just above the Health row's navy line (y 960-971) should be clean
      const d = cv.getContext('2d').getImageData(40, 960, 670, 12).data;
      for (let i = 0; i < d.length; i += 4) if (d[i] < 200) return true;
      return false;
    });
    assert(!dirty, 'ability text stays above the Health row');
    ok('long ability text shrinks to stay above the Health row');

    // portrait box follows the theme
    const boxes = await page.evaluate(() => [getPortraitBox('Leader', 'sciFi'), getPortraitBox('Leader', 'classicalNoSkull'), getPortraitBox('Associate', 'sciFi')]);
    assert.deepStrictEqual(boxes[0], { x: 2, y: 88, w: 463, h: 390 });
    assert.strictEqual(boxes[1].w, 440);
    assert.strictEqual(boxes[2].w, 370);
    ok('the portrait box is 463x390 under Sci-Fi and unchanged elsewhere');

    // the Star Wars fan set uses it
    const set = JSON.parse(fs.readFileSync(path.join(ROOT, 'fancards', 'star-wars.json'), 'utf8'));
    assert(set.cards.length > 0);
    for (const c of set.cards) {
      assert.strictEqual(c.formData.theme, 'sciFi', c.formData.name);
      assert.strictEqual(c.formData.accentColor, '#b3262b', c.formData.name);
    }
    ok('all ' + set.cards.length + ' Star Wars fan cards use Sci-Fi with the red accent');

    assert.deepStrictEqual(errors, [], 'no page errors: ' + errors.join('; '));
    console.log('verify97 passed');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
