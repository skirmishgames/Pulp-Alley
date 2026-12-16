// verify73.js — Print Sheet links to the Binder Dividers page.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const assert = require('assert');
const handler = require('serve-handler');
const ROOT = path.join(__dirname, '..');
const PORT = 8973;
const ok = (m) => console.log('OK   ' + m);
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch((p => p ? { executablePath: p } : {})(['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(p => require('fs').existsSync(p))));
  try {
    const page = await (await browser.newContext({ acceptDownloads: true })).newPage();
    await page.goto(`http://localhost:${PORT}/index.html#designer`);
    await page.$eval('.tab-btn[data-tab=\"print\"]', b => b.click());
    assert(await page.isVisible('#print-dividers'), 'dividers link visible on Print Sheet');
    assert.strictEqual(await page.getAttribute('#print-dividers', 'href'), '#dividers');
    await page.click('#print-dividers');
    await page.waitForSelector('#tab-dividers.active .dv-tile');
    ok('Print Sheet "Binder dividers" opens the Binder Dividers page');
    console.log('verify73: all checks passed');
  } catch (e) { console.error('FAILED:', e); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
})();
