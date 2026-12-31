// Smoke test for the whole site. Run with: npm test
//
// 1. Data: every scenario and fan card set listed in an index file exists,
//    parses and has a unique id.
// 2. Pages: opens every page in the top menu and every fan scenario in a
//    real browser, and fails on any script error or page that stays empty.
//
// Needs the dev dependencies (npm install) and a browser
// (npx playwright install chromium). Set PW_CHROMIUM to a Chromium
// executable to use that one instead.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const handler = require('serve-handler');

const ROOT = path.join(__dirname, '..');
const failures = [];
const deckIds = new Set(); // scenarios with an Adventure Deck option
const fail = (where, msg) => failures.push(`${where}: ${msg}`);
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

function checkData() {
  const sc = readJSON('scenarios/index.json');
  const ids = new Set();
  for (const e of sc.entries) {
    if (ids.has(e.id)) fail('scenarios/index.json', `duplicate id ${e.id}`);
    ids.add(e.id);
    if (!e.theme || !String(e.theme).trim()) fail('scenarios/index.json', `${e.id} has no theme (use "Original" if it is not based on a film)`);
    try {
      const s = readJSON(path.join('scenarios', e.file)).scenario;
      // Adventure Deck option: one different card for every plot point.
      if (s.adventureDeck) {
        deckIds.add(e.id);
        const cards = s.plotPoints.map(p => p.card);
        if (cards.some(n => !Number.isInteger(n) || n < 1 || n > 47) || new Set(cards).size !== cards.length) fail(e.file, 'Adventure Deck cards must be 1 to 47, one per plot point, no repeats');
        if (![e.focus, s.playtest.focus].every(l => (l || []).some(q => /^Adventure Deck:/.test(q)))) fail(e.file, 'needs an "Adventure Deck:" playtest question here and in index.json');
      }
      if (!s || !Array.isArray(s.plotPoints) || !s.plotPoints.length) fail(e.file, 'no plot points');
      // The list preview comes from the index, so it has to match the scenario's art.
      const art = s && s.art && !/^data:/.test(s.art) ? `${path.dirname(e.file)}/${s.art}` : undefined;
      if (e.art !== art) fail('scenarios/index.json', `${e.id} art should be ${art}`);
      if (art && !fs.existsSync(path.join(ROOT, 'scenarios', art))) fail(e.file, `missing ${art}`);
    } catch (err) { fail(e.file, err.message); }
  }
  const fc = readJSON('fancards/index.json');
  for (const set of fc.sets) {
    try {
      const d = readJSON(set.file);
      const items = set.kind === 'vehicles' ? d.vehicles : d.cards;
      if (!Array.isArray(items) || !items.length) fail(set.file, 'nothing in the set');
    } catch (err) { fail(set.file, err.message); }
  }
  console.log(`data: ${sc.entries.length} scenarios, ${fc.sets.length} fan sets`);
  const themes = [...new Set(sc.entries.map(e => String(e.theme).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')))];
  const about = readJSON('scenarios/themes.json').themes;
  for (const t of new Set(sc.entries.map(e => e.theme))) if (!about[t]) fail('scenarios/themes.json', `no description for ${t}`);
  for (const [t, a] of Object.entries(about)) if (a.art && !fs.existsSync(path.join(ROOT, 'scenarios', a.art))) fail('scenarios/themes.json', `${t} cover ${a.art} is missing`);
  // Campaign guides: the file parses and every link inside the site leads somewhere.
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const guides = [];
  for (const [t, a] of Object.entries(about)) {
    if (!a.guide) continue;
    guides.push(slug(t));
    try {
      const text = JSON.stringify(readJSON(path.join('scenarios', a.guide)));
      for (const [, id] of text.matchAll(/#scenarios\/([a-z0-9-]+)/g)) if (!ids.has(id)) fail(a.guide, `links to missing scenario ${id}`);
      for (const [, id] of text.matchAll(/#fan-cards\/([a-z0-9-]+)/g)) if (!fc.sets.some(s => s.id === id)) fail(a.guide, `links to missing card set ${id}`);
    } catch (err) { fail(a.guide, err.message); }
  }
  return { scenarios: sc.entries.map(e => e.id), themes, guides, decks: fc.sets.filter(s => s.kind === 'deck').map(s => s.id) };
}

async function checkPages(scenarios, themes, guides, decks) {
  const server = http.createServer((q, s) => handler(q, s, { public: ROOT }));
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    let here = 'start';
    page.on('pageerror', e => fail(here, String(e)));
    page.on('console', m => {
      // Only our own errors count. Fonts, analytics and other sites are out of scope.
      if (m.type() !== 'error') return;
      const url = (m.location() || {}).url || '';
      if (url && !url.startsWith('http://localhost')) return;
      if (/Failed to load resource/.test(m.text())) return;
      fail(here, m.text());
    });

    await page.goto(base);
    await page.waitForTimeout(500);
    const tabs = await page.$$eval('.tab-btn[data-tab]', b => [...new Set(b.map(x => x.dataset.tab))]);
    const campaigns = [...new Set(readJSON(path.join('scenarios', 'index.json')).entries.filter(e => e.campaign).map(e => e.campaign.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')))];
    const routes = ['', ...campaigns.map(c => '#campaigns/' + c), ...tabs.map(t => '#' + t), ...themes.map(t => '#scenarios/theme/' + t), ...scenarios.map(id => '#scenarios/' + id), ...guides.map(t => '#scenarios/guide/' + t), ...decks.map(id => '#fan-cards/' + id)];

    for (const r of routes) {
      here = r || '#home';
      await page.goto(base + r);
      await page.waitForTimeout(400);
      const tab = r.replace(/^#/, '').split('/')[0] || 'home';
      const shown = await page.$eval(`#tab-${tab}`, el => el.classList.contains('active') && el.innerText.trim().length > 0).catch(() => false);
      if (!shown) fail(here, 'page did not open or is empty');
      if (r.startsWith('#scenarios/theme/')) {
        if (!await page.locator('#tab-scenarios .sc-fan-item, #tab-scenarios .sc-camp-card').count()) fail(here, 'movie page lists no scenarios');
      } else if (r.startsWith('#campaigns/')) {
        if (await page.locator('#tab-campaigns .sc-fan-item').count() < 2) fail(here, 'campaign page lists no parts');
      } else if (r.startsWith('#scenarios/guide/')) {
        if (!await page.locator('#tab-scenarios .cg-sec').count()) fail(here, 'campaign guide is empty');
      } else if (r.startsWith('#fan-cards/')) {
        await page.locator('#cd-pdf:enabled').waitFor({ timeout: 8000 }).catch(() => fail(here, 'deck did not draw'));
      } else if (r.startsWith('#scenarios/')) {
        const title = await page.locator(`#tab-scenarios`).innerText();
        if (!/Peril/i.test(title)) fail(here, 'scenario page did not render its plot points');
        if (deckIds.has(r.slice('#scenarios/'.length)) && !/Adventure Deck option/i.test(title)) fail(here, 'Adventure Deck option is missing');
      }
    }
    console.log(`pages: ${routes.length} opened`);
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  const { scenarios, themes, guides, decks } = checkData();
  await checkPages(scenarios, themes, guides, decks);
  if (failures.length) {
    console.error(`\n${failures.length} problem(s):`);
    failures.forEach(f => console.error('  ' + f));
    process.exit(1);
  }
  console.log('all good');
})().catch(err => { console.error(err); process.exit(1); });
