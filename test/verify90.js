// Adventure Cards: image upload sits under the card preview, with a visible button.
const { chromium } = require('playwright');
const http = require('http'); const handler = require('serve-handler');
const assert = require('assert'); const fs = require('fs'); const path = require('path'); const os = require('os');
(async () => {
  const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(fs.existsSync);
  const server = http.createServer((q, s) => handler(q, s, { public: path.join(__dirname, '..') }));
  await new Promise(r => server.listen(0, r));
  const url = 'http://localhost:' + server.address().port + '/index.html#adventure';
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1400, height: 1100 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(url); await page.waitForTimeout(600);
  const ok = (m) => console.log('OK  ' + m);

  assert.strictEqual(await page.$('#ac-form #ac-image-file'), null, 'file input is outside the form');
  assert(await page.isVisible('#ac-image-btn'), 'upload button visible without scrolling the form');
  assert.strictEqual((await page.textContent('#ac-image-btn')).trim(), '🖼 Upload image'); ok('button visible, outside the form');
  const btnBox = await page.locator('#ac-image-btn').boundingBox();
  const cvBox = await page.locator('#ac-canvas').boundingBox();
  assert(btnBox.y > cvBox.y + cvBox.height - 2, 'button sits under the card'); ok('button is under the preview');
  assert(await page.evaluate(() => document.getElementById('ac-image-btn').className) === 'btn-primary'); ok('primary style while empty');

  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#7799bb'; x.fillRect(0, 0, 800, 400); x.fillStyle = '#332211'; x.fillRect(0, 250, 800, 150); return c.toDataURL('image/png').split(',')[1]; });
  const art = path.join(os.tmpdir(), 'ac-art-90.png'); fs.writeFileSync(art, Buffer.from(b64, 'base64'));

  // Upload from the back side: should flip to the front so the art is seen.
  await page.fill('#ac-title', 'Strong-Arm');
  await page.click('#ac-show-back');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#ac-image-btn')]);
  await chooser.setFiles(art); await page.waitForTimeout(500);
  assert(await page.isVisible('#ac-img-controls'), 'controls show'); ok('controls show after upload');
  assert((await page.textContent('#ac-image-btn')).includes('Change image')); ok('button becomes Change image');
  assert(await page.evaluate(() => document.getElementById('ac-show-front').classList.contains('active'))); ok('upload from the back flips to the front');
  assert(!(await page.isVisible('#ac-image-hint'))); ok('hint hides');

  // Sliders redraw even though they sit outside the form.
  const a = await page.evaluate(() => document.getElementById('ac-canvas').toDataURL());
  await page.fill('#ac-zoom', '2'); await page.waitForTimeout(300);
  assert.notStrictEqual(await page.evaluate(() => document.getElementById('ac-canvas').toDataURL()), a); ok('zoom slider redraws');
  const b = await page.evaluate(() => document.getElementById('ac-canvas').toDataURL());
  await page.uncheck('#ac-sepia'); await page.waitForTimeout(300);
  assert.notStrictEqual(await page.evaluate(() => document.getElementById('ac-canvas').toDataURL()), b); ok('sepia toggle redraws');

  // Save, edit, image comes back; New Card resets sepia and the image.
  await page.fill('#ac-pass', 'Draw 1 Fortune card.'); await page.fill('#ac-fail', 'Discard 1.');
  await page.click('#ac-save'); await page.waitForTimeout(400);
  await page.click('#ac-new'); await page.waitForTimeout(300);
  assert(!(await page.isVisible('#ac-img-controls'))); assert(await page.isChecked('#ac-sepia'));
  assert((await page.textContent('#ac-image-btn')).includes('Upload image')); ok('New Card resets image, sepia and button');

  // Remove image.
  await page.setInputFiles('#ac-image-file', art); await page.waitForTimeout(400);
  await page.click('#ac-remove-image'); await page.waitForTimeout(300);
  assert(!(await page.isVisible('#ac-img-controls'))); assert(await page.isVisible('#ac-image-hint')); ok('Remove image restores the hint');

  // Drag and drop onto the card.
  await page.evaluate(async (b64) => {
    const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const dt = new DataTransfer(); dt.items.add(new File([u], 'drop.png', { type: 'image/png' }));
    document.getElementById('ac-canvas').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, b64);
  await page.waitForTimeout(500);
  assert(await page.isVisible('#ac-img-controls')); ok('drop on the card loads the image');

  await page.screenshot({ path: '/tmp/ac-ui.png' });
  assert.deepStrictEqual(errors, []); ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
