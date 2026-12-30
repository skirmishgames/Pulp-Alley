#!/usr/bin/env node
// Publishes a fan scenario sent in from the Submit page.
//
//   node tools/add-submission.js submission-the-title.pulp-scenario.json [--playtested] [--summary "One line"] [--license "..."]
//   node tools/add-submission.js --list
//   node tools/add-submission.js --feedback <id> <count>     (3 or more marks it Playtested)
//   node tools/add-submission.js --remove <id>
//
// It checks the file, strips anything that looks like HTML, keeps only the
// fields the site uses, saves card pictures as PNG files in
// scenarios/<id>/cards/, writes scenarios/<id>/scenario.json and adds the
// entry to scenarios/index.json. Commit and push to put it live.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = process.env.PA_SCENARIOS_DIR ? path.resolve(process.env.PA_SCENARIOS_DIR) : path.join(ROOT, 'scenarios');
const INDEX = path.join(DIR, 'index.json');
const NEEDED = 3;
const today = () => new Date().toISOString().slice(0, 10);

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const has = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const OPT = { theme: flag('--theme'), summary: flag('--summary'), license: flag('--license'), playtested: has('--playtested') };

function readIndex() {
  if (!fs.existsSync(INDEX)) return { updated: today(), entries: [] };
  return JSON.parse(fs.readFileSync(INDEX, 'utf8'));
}
function writeIndex(idx) {
  idx.updated = today();
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(INDEX, JSON.stringify(idx, null, 2) + '\n');
}
const clean = (s, max = 4000) => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const num = (v, d, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const slug = (s) => String(s || 'scenario').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'scenario';
const TABLES = { '2x2': [24, 24], '3x3': [36, 36], '4x3': [48, 36], '4x4': [48, 48] };
const PRESETS = ['sides', 'corners', 'scattered', 'special'];
const KINDS = ['building', 'blocking', 'difficult', 'perilous', 'obscuring', 'water', 'door', 'zone', 'exit'];
const MODES = ['Versus', 'Co-op', 'Solo', 'Gamemaster'];
const GENRES = ['Action', 'Crime', 'Espionage', 'Fantasy', 'Heist', 'Horror', 'Jungle', 'Mystery', 'Noir', 'Pirates', 'Sci-Fi', 'Superhero', 'War', 'Western'];
const TAGS = ['No-Drop', 'Wandering', 'Bound', 'Perilous', 'Placed later'];
const DEPLOY_SHORT = { sides: 'Sides: 6"', corners: 'Corners: 12"', scattered: 'Scattered', special: 'Special' };

function sanitize(raw) {
  const s = raw && raw.type === 'scenario' && raw.scenario ? raw.scenario : raw;
  if (!s || typeof s !== 'object' || !Array.isArray(s.plotPoints)) throw new Error('Not a Pulp Alley Workshop scenario file.');
  const table = TABLES[s.table] ? s.table : '3x3';
  const [W, H] = TABLES[table];
  const xy = (o) => ({ x: num(o && o.x, W / 2, 0, W), y: num(o && o.y, H / 2, 0, H) });
  return {
    title: clean(s.title, 60) || 'Untitled scenario',
    author: clean(s.author, 60),
    tagline: clean(s.tagline, 200),
    setting: clean(s.setting, 40),
    terrainSet: clean(s.terrainSet, 80),
    genres: (Array.isArray(s.genres) ? s.genres : []).filter(g => GENRES.includes(g)).slice(0, 3),
    version: clean(s.version, 8) || '1.0',
    background: clean(s.background, 4000),
    hooks: (Array.isArray(s.hooks) ? s.hooks : []).map(h => clean(h, 200)).filter(Boolean).slice(0, 4),
    players: clean(s.players, 30) || '1 to 4',
    modes: (Array.isArray(s.modes) ? s.modes : []).filter(m => MODES.includes(m)),
    deployment: { preset: PRESETS.includes(s.deployment && s.deployment.preset) ? s.deployment.preset : 'special', note: clean(s.deployment && s.deployment.note, 200) },
    turnLimit: clean(s.turnLimit, 10) || '6',
    turnNote: clean(s.turnNote, 160),
    rewards: clean(s.rewards, 200),
    table,
    setup: { terrain: clean(s.setup && s.setup.terrain, 2000), plotPoints: clean(s.setup && s.setup.plotPoints, 1000), rewards: clean(s.setup && s.setup.rewards, 800) },
    ...(s.plotPoints.some(p => p && p.card) ? { adventureDeck: { stack: s.adventureDeck && s.adventureDeck.stack === 'shuffled' ? 'shuffled' : 'named', note: clean(s.adventureDeck && s.adventureDeck.note, 800), ...(s.adventureDeck && +s.adventureDeck.spoiler === 48 ? { spoiler: 48 } : {}) } } : {}),
    plotPoints: s.plotPoints.slice(0, 12).map(p => Object.assign({
      kind: p && p.kind === 'major' ? 'major' : 'minor', name: clean(p && p.name, 60), text: clean(p && p.text, 1500), peril: clean(p && p.peril, 200), challenge: clean(p && p.challenge, 200),
      ...(Number.isInteger(+(p && p.card)) && +p.card >= 1 && +p.card <= 47 ? { card: +p.card } : {}),
      tags: (Array.isArray(p && p.tags) ? p.tags : []).map(t => (t === 'Hidden' ? 'Placed later' : t)).filter(t => TAGS.includes(t)), reward: clean(p && p.reward, 80),
    }, xy(p))),
    rules: (Array.isArray(s.rules) ? s.rules : []).slice(0, 20).map(r => ({ name: clean(r && r.name, 60), text: clean(r && r.text, 2500) })).filter(r => r.name || r.text),
    victory: clean(s.victory, 1500),
    award: clean(s.award, 300),
    notes: clean(s.notes, 2500),
    playtest: { status: 'needs', feedback: 0, focus: (Array.isArray(s.playtest && s.playtest.focus) ? s.playtest.focus : []).map(f => clean(f, 200)).filter(Boolean).slice(0, 8) },
    map: {
      terrain: (Array.isArray(s.map && s.map.terrain) ? s.map.terrain : []).slice(0, 40).map(t => Object.assign({
        shape: t && t.shape === 'circle' ? 'circle' : 'rect', kind: KINDS.includes(t && t.kind) ? t.kind : 'blocking', label: clean(t && t.label, 30),
        w: num(t && t.w, 6, 1, 48), h: num(t && t.h, 6, 1, 48),
      }, xy(t))),
      extras: (Array.isArray(s.map && s.map.extras) ? s.map.extras : []).slice(0, 20).map(m => Object.assign({ label: clean(m && m.label, 24) }, xy(m))),
    },
    cards: (Array.isArray(s.cards) ? s.cards : []).slice(0, 36),
  };
}

function plotSummary(pp) {
  const maj = pp.filter(p => p.kind === 'major').length, min = pp.length - maj;
  return [maj ? maj + ' major' : '', min ? min + ' minor' : ''].filter(Boolean).join(' + ');
}

function add(file) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const sc = sanitize(raw);
  const sub = raw.submission || {};
  const idx = readIndex();
  let id = slug(sc.title), n = 2;
  while (idx.entries.some(e => e.id === id)) id = slug(sc.title) + '-' + n++;
  const dir = path.join(DIR, id);
  fs.mkdirSync(path.join(dir, 'cards'), { recursive: true });
  sc.cards = sc.cards.map((c, i) => {
    const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(c && c.png || '');
    if (!m) { console.warn(`  skipped card ${i + 1}: not a PNG picture`); return null; }
    const name = `${String(i + 1).padStart(2, '0')}-${slug(c.name)}.png`;
    fs.writeFileSync(path.join(dir, 'cards', name), Buffer.from(m[1], 'base64'));
    const out = { src: c.src === 'adventure' ? 'adventure' : 'card', id: clean(c.id, 80), name: clean(c.name, 60), kind: clean(c.kind, 30), png: 'cards/' + name };
    if (out.src === 'adventure') out.back = { kind: clean(c.back && c.back.kind, 20), style: c.back && c.back.style === 'parchment' ? 'parchment' : 'yellow' };
    return out;
  }).filter(Boolean);
  if (!sc.cards.length) fs.rmdirSync(path.join(dir, 'cards'));
  sc.id = id;
  fs.writeFileSync(path.join(dir, 'scenario.json'), JSON.stringify({ app: 'pulp-alley-workshop', type: 'scenario', schema: 1, scenario: sc }, null, 2) + '\n');
  const summary = OPT.summary;
  const entry = {
    id, title: sc.title, author: clean(sub.credit, 60) || sc.author || 'unknown', genres: sc.genres,
    theme: clean(OPT.theme, 60) || 'Original',
    summary: clean(summary, 240) || sc.tagline,
    players: sc.players, modes: sc.modes,
    turnLimit: /^\d+$/.test(sc.turnLimit) ? sc.turnLimit + ' turns' : sc.turnLimit,
    deployment: DEPLOY_SHORT[sc.deployment.preset], plotPoints: plotSummary(sc.plotPoints),
    ...(sc.terrainSet ? { terrainSet: sc.terrainSet } : {}),
    version: sc.version, added: today(), updated: today(),
    playtested: OPT.playtested, feedback: 0, focus: sc.playtest.focus,
    license: clean(OPT.license, 200) || 'Shared for free, personal use.',
    file: id + '/scenario.json',
    map: {
      table: sc.table, deployment: sc.deployment.preset,
      plotPoints: sc.plotPoints.map(p => ({ kind: p.kind, x: p.x, y: p.y })),
      terrain: sc.map.terrain.map(t => ({ shape: t.shape, kind: t.kind, x: t.x, y: t.y, w: t.w, h: t.h })),
    },
  };
  idx.entries.push(entry);
  writeIndex(idx);
  console.log(`Added "${entry.title}" by ${entry.author} as scenarios/${id}/ (${sc.cards.length} card picture${sc.cards.length === 1 ? '' : 's'}).`);
}

if (has('--list')) {
  const idx = readIndex();
  if (!idx.entries.length) console.log('No fan scenarios yet.');
  idx.entries.forEach(e => console.log(`${e.id}  "${e.title}" by ${e.author}  v${e.version}  ${e.playtested ? 'Playtested' : `Needs playtest (${e.feedback || 0}/${NEEDED})`}`));
} else if (args.includes('--remove')) {
  const id = flag('--remove');
  const idx = readIndex();
  const before = idx.entries.length;
  idx.entries = idx.entries.filter(e => e.id !== id);
  if (idx.entries.length === before) { console.error(`No entry called ${id}.`); process.exit(1); }
  writeIndex(idx);
  console.log(`Removed ${id} from the list. Its folder scenarios/${id}/ is still there; delete it with git rm -r if you want it gone.`);
} else if (args.includes('--feedback')) {
  const i = args.indexOf('--feedback'); const id = args[i + 1], count = Number(args[i + 2]);
  const idx = readIndex(); const e = idx.entries.find(x => x.id === id);
  if (!e || !Number.isFinite(count)) { console.error('Usage: --feedback <id> <count>'); process.exit(1); }
  e.feedback = count; if (count >= NEEDED) e.playtested = true; e.updated = today();
  writeIndex(idx);
  console.log(`${id}: ${count} report${count === 1 ? '' : 's'}${e.playtested ? ', Playtested' : ''}.`);
} else if (args[0]) {
  try { add(args[0]); } catch (err) { console.error('Could not add it: ' + err.message); process.exit(1); }
} else {
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 8).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
}
