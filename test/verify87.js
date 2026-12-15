// verify87.js: Vehicle Cards. The page is in the Cards menu, a profile fills
// the stats, styles swap the type name, names roll from the style's list,
// guns and modifications change Passengers and Points, saving lists the
// vehicle, delete goes to Recently Deleted and restores, the PDF downloads,
// and Export Backup carries the vehicles.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const handler = require('serve-handler');
const assert = require('assert');
const PORT = 8987;
const ROOT = path.join(__dirname, '..');
const ok = (m) => console.log('OK   ' + m);
const exe = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => fs.existsSync(p));
(async () => {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('dialog', d => d.accept());
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForTimeout(400);

  await page.click('.menu[data-menu="cards"] .menu-btn');
  await page.click('.tab-btn[data-tab="vehicles"]');
  await page.waitForTimeout(300);
  assert(await page.isVisible('#tab-vehicles'));
  assert.strictEqual(await page.evaluate(() => location.hash), '#vehicles');
  ok('Vehicle Cards opens from the Cards menu');

  // Default profile is the Coupe from GGV p. 7.
  assert.strictEqual(await page.inputValue('#vc-preset'), 'coupe');
  assert.strictEqual(await page.inputValue('#vc-pass'), '4');
  assert.strictEqual(await page.inputValue('#vc-rel'), 'd8');
  await page.selectOption('#vc-preset', 'truck');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.inputValue('#vc-size'), '3');
  assert.strictEqual(await page.inputValue('#vc-pass'), '10');
  assert.strictEqual(await page.inputValue('#vc-rel'), 'd10');
  assert.strictEqual(await page.inputValue('#vc-type'), 'Cargo Truck');
  assert(await page.isChecked('.vc-special[value="Lumbering"]'));
  ok('a profile fills Size, Passengers, Reliability and Special');

  // Styles swap the type name and the name list.
  await page.click('.vc-style-opt:has(input[value="scifi"])');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.inputValue('#vc-type'), 'Repulsor Hauler');
  await page.click('#vc-name-roll');
  const rolled = await page.inputValue('#vc-name');
  assert(await page.evaluate((n) => VEH_NAMES.scifi.truck.includes(n), rolled), 'rolled a sci-fi truck name: ' + rolled);
  const listLen = await page.$$eval('#vc-name-list option', o => o.length);
  assert(listLen >= 10);
  ok('Sci-fi swaps the type to "Repulsor Hauler" and rolls a sci-fi name');

  // Guns and modifications: Heavy Gun -3 seats, Transport +2, points.
  await page.fill('#vc-name', 'Ore Crawler 9');
  await page.selectOption('#vc-armor', 'heavyArmor');
  await page.click('#vc-gun-add');
  await page.waitForTimeout(100);
  assert.strictEqual(await page.inputValue('.vc-gun select[data-gun="size"]'), 'Medium');
  await page.selectOption('.vc-gun select[data-gun="size"]', 'Heavy');
  await page.check('.vc-gun input[value="turret"]');
  await page.check('.vc-mod[value="transport"]');
  await page.waitForTimeout(200);
  const der = await page.evaluate(() => vehDerive(vehCollect()));
  assert.strictEqual(der.pass, 9);
  assert.strictEqual(der.armor, 3);
  assert.strictEqual(der.points, 3 + Math.ceil((3 + 3 + 1 + 1) / 2));
  assert(der.specials.includes('Slow'));
  assert.strictEqual(der.guns[0].firepower, '9d6');
  assert(/7 points/.test(await page.textContent('#vc-points-summary')));
  ok('Heavy Armor, a Heavy Gun with Turret and Transport give 9 seats, Armor 3, Slow, 7 points');

  // The book's worked example: Custom Sedan totals 6 points (GGV p. 33).
  const sedan = await page.evaluate(() => vehDerive({ cat: 'ground', size: 2, pass: 5, rel: 'd8', points: 2, special: [], armor: 'mediumArmor', mods: { enclosed: 1, reinforced: 1, spikeDropper: 1 }, guns: [{ size: 'Light', mods: ['fixedForward', 'rapidFire'] }] }));
  assert.strictEqual(sedan.points, 6);
  assert.strictEqual(sedan.guns[0].firepower, '5d8');
  assert.strictEqual(sedan.guns[0].crew, 'Driver');
  ok('the Custom Sedan example comes to 6 points');

  // Warnings: a Heavy Gun on a Size 1 bike.
  const warn = await page.evaluate(() => vehDerive({ cat: 'ground', size: 1, pass: 1, rel: 'd6', points: 2, special: ['Open'], armor: 'none', mods: {}, guns: [{ size: 'Heavy', mods: [] }] }).warnings);
  assert(warn.some(w => /Heavy Gun needs Size 3/.test(w)));
  assert(warn.some(w => /crew/.test(w)));
  ok('a Heavy Gun on a motorcycle warns about Size and crew');

  // Card size follows Size.
  assert.strictEqual(await page.$eval('#vc-canvas', c => c.dataset.size), 'large');
  await page.selectOption('#vc-preset', 'motorcycle');
  await page.waitForTimeout(200);
  assert.strictEqual(await page.$eval('#vc-canvas', c => [c.dataset.size, c.width, c.height].join()), 'standard,750,1050');
  await page.selectOption('#vc-cardsize', 'tarot');
  await page.waitForTimeout(200);
  assert.strictEqual(await page.$eval('#vc-canvas', c => [c.width, c.height].join()), '825,1425');
  ok('Auto picks Standard for Size 1 and Large for Size 3; Tarot can be forced');

  // Planes: Defense shows, armor and guns hide.
  await page.selectOption('#vc-cardsize', 'auto');
  await page.selectOption('#vc-preset', 'singleseat');
  await page.waitForTimeout(150);
  assert(await page.isVisible('#vc-defense-wrap'));
  assert(!(await page.isVisible('#vc-guns-fieldset')));
  assert(!(await page.isVisible('#vc-armor-wrap')));
  assert(await page.$('.vc-mod[value="twinMount"]'));
  ok('an airplane shows Defense and the airplane modifications');

  // Styles offer only the vehicles of their era.
  await page.click('.vc-style-opt:has(input[value="classical"])');
  await page.selectOption('#vc-preset', 'wagon');
  await page.waitForTimeout(150);
  await page.click('.vc-style-opt:has(input[value="modern"])');
  await page.waitForTimeout(200);
  const modernOpts = await page.$$eval('#vc-preset option', o => o.map(x => x.value));
  for (const id of ['chariot', 'buggy', 'carriage', 'wagon', 'coach']) assert(!modernOpts.includes(id), 'Modern has no ' + id);
  assert(modernOpts.includes('dogsled') && modernOpts.includes('canoe'));
  assert.strictEqual(await page.inputValue('#vc-preset'), 'pickup', 'a Wagon becomes the nearest ground vehicle (Size 2, 6 seats)');
  assert(/not offered in Modern/.test(await page.textContent('#vc-save-status')));
  await page.click('.vc-style-opt:has(input[value="scifi"])');
  await page.waitForTimeout(200);
  const sciOpts = await page.$$eval('#vc-preset option', o => o.map(x => x.value));
  for (const id of ['dogsled', 'chariot', 'wagon', 'kayak', 'canoe']) assert(!sciOpts.includes(id), 'Sci-fi has no ' + id);
  assert.strictEqual((await page.$$eval('#vc-preset optgroup', g => g.map(x => x.label))).includes('Primitive vehicles'), false);
  await page.click('.vc-style-opt:has(input[value="classical"])');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.$$eval('#vc-preset option', o => o.length), 30);
  ok('Modern drops horse-drawn vehicles, Sci-fi also drops the dog sled and paddle boats, Classical has all 30');

  // Image upload sits right under the preview.
  assert(await page.isVisible('#vc-image-btn'));
  const below = await page.evaluate(() => vehEl('vc-image-btn').getBoundingClientRect().top - vehEl('vc-canvas').getBoundingClientRect().bottom);
  assert(below >= 0 && below < 40, 'the upload button is just under the card: ' + below);
  assert(!(await page.isVisible('#vc-img-controls')));
  await page.setInputFiles('#vc-image-file', path.join(__dirname, 'fixture-opaque-square.png'));
  await page.waitForTimeout(400);
  assert(await page.isVisible('#vc-img-controls'));
  assert(/Change image/.test(await page.textContent('#vc-image-btn')));
  await page.click('#vc-remove-image');
  await page.waitForTimeout(200);
  assert(!(await page.isVisible('#vc-img-controls')));
  assert(/Upload image/.test(await page.textContent('#vc-image-btn')));
  ok('Upload image sits under the card, shows framing controls, and Remove image clears it');

  // Save, list, edit, duplicate.
  await page.selectOption('#vc-preset', 'coupe');
  await page.fill('#vc-name', 'Black Phantom');
  await page.click('.vc-style-opt:has(input[value="classical"])');
  await page.click('#vc-save');
  await page.waitForTimeout(400);
  assert.strictEqual(await page.$$eval('#vc-list .vc-item', e => e.length), 1);
  assert(/My Vehicles \(1\)/.test(await page.textContent('#vc-deck-title')));
  await page.click('#vc-list .vc-item [data-act="duplicate"]');
  await page.waitForTimeout(300);
  assert.strictEqual(await page.$$eval('#vc-list .vc-item', e => e.length), 2);
  await page.click('#vc-new');
  await page.waitForTimeout(150);
  assert.strictEqual(await page.inputValue('#vc-name'), '');
  await page.click('#vc-list .vc-item:has-text("Black Phantom copy") [data-act="edit"]');
  await page.waitForTimeout(300);
  assert.strictEqual(await page.inputValue('#vc-name'), 'Black Phantom copy');
  ok('Save, Duplicate and Edit work');

  // PDF
  await page.click('#vc-select-all');
  await page.waitForTimeout(150);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#vc-pdf')]);
  assert.strictEqual(dl.suggestedFilename(), 'vehicle-cards.pdf');
  ok('Print selected downloads vehicle-cards.pdf');

  // Backup carries vehicles.
  const backup = await page.evaluate(() => exportAllData());
  assert.strictEqual(backup.vehicles.length, 2);
  ok('Export Backup includes the vehicles');

  // Delete to Recently Deleted and restore.
  await page.click('#vc-list .vc-item:has-text("Black Phantom copy") [data-act="delete"]');
  await page.waitForTimeout(300);
  assert.strictEqual(await page.$$eval('#vc-list .vc-item', e => e.length), 1);
  const trash = await page.evaluate(() => getAllTrash());
  const t = trash.find(x => x.kind === 'vehicle');
  assert(t);
  await page.evaluate((id) => restoreFromTrash(id), t.id);
  await page.evaluate(() => refreshVehicles());
  await page.waitForTimeout(200);
  assert.strictEqual(await page.$$eval('#vc-list .vc-item', e => e.length), 2);
  ok('Delete moves a vehicle to Recently Deleted and it restores');

  // Home tile and count.
  await page.click('#brand-home');
  await page.waitForTimeout(300);
  assert(await page.isVisible('.home-tile[href="#vehicles"]'));
  assert(/2 vehicle cards/.test(await page.textContent('#home-counts')));
  ok('Home has a Vehicle Cards tile and counts saved vehicles');

  // Phone: no sideways scroll.
  await page.goto(`http://localhost:${PORT}/index.html#vehicles`);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(over <= 1, 'no sideways scroll on a phone: ' + over);
  ok('fits a phone screen');

  assert.deepStrictEqual(errors, []);
  ok('no page errors');
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
