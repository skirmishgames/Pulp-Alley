// scenarioData.js: fixed data for Scenario Design, the design guide and the
// fan scenarios. All wording here is our own summary; page numbers point to
// the books for the full rules.

const SC_CONTACT = 'skirmishgames.app@gmail.com';
const SC_PLAYTESTS_NEEDED = 3;
const SC_APP_ID = 'pulp-alley-workshop';
const SC_FILE_SCHEMA = 1;

const SC_MODES = ['Versus', 'Co-op', 'Solo', 'Gamemaster'];

// Genres to tag and filter scenarios by (pick up to 3).
const SC_GENRES = ['Action', 'Crime', 'Espionage', 'Fantasy', 'Heist', 'Horror', 'Jungle', 'Mystery', 'Noir', 'Pirates', 'Sci-Fi', 'Superhero', 'War', 'Western'];
const SC_MAX_GENRES = 3;
function scGenresOf(sc) {
  const g = (Array.isArray(sc && sc.genres) ? sc.genres : []).filter(x => SC_GENRES.includes(x));
  if (g.length) return g.slice(0, SC_MAX_GENRES);
  // Older files only had a free-text setting; pick up any genre named in it.
  const s = String((sc && sc.setting) || '').toLowerCase().replace(/[^a-z]/g, ' ');
  return SC_GENRES.filter(x => s.split(/\s+/).includes(x.toLowerCase().replace(/[^a-z]/g, '')) || (x === 'Sci-Fi' && /\bsci\s*fi\b/.test(s))).slice(0, SC_MAX_GENRES);
}

const SC_TABLES = {
  '2x2': { w: 24, h: 24, label: "2' × 2'" },
  '3x3': { w: 36, h: 36, label: "3' × 3' (standard)" },
  '4x3': { w: 48, h: 36, label: "4' × 3'" },
  '4x4': { w: 48, h: 48, label: "4' × 4'" },
};

const SC_DEPLOYMENT = {
  sides: { label: 'Sides, 6"', short: 'Sides: 6"' },
  corners: { label: 'Corners, 12"', short: 'Corners: 12"' },
  scattered: { label: 'Scattered', short: 'Scattered' },
  special: { label: 'Special (draw your own zones)', short: 'Special' },
};

const SC_TURN_LIMITS = ['4', '5', '6', '7', '8', '9', '10', '12', 'None', 'Special'];

// Plot point tags shown as chips on the plot point and in print.
const SC_PP_TAGS = [
  { id: 'No-Drop', tip: 'Can never be dropped, handed over or lost once claimed.' },
  { id: 'Wandering', tip: 'Moves 1d8" in a random direction at the end of each turn.' },
  { id: 'Bound', tip: 'Stays on the table after it is passed, so others can attempt it too.' },
  { id: 'Perilous', tip: 'Treat the plot point as a peril as well as a challenge.' },
  { id: 'Placed later', tip: 'Not placed at set-up. A special rule says when and where it appears.' },
];

// Map terrain kinds and their colours on the map.
const SC_TERRAIN_KINDS = {
  building: { label: 'Building (blocks LOS)', fill: '#7a5c3e', stroke: '#4a3522', text: '#fbf7ee' },
  blocking: { label: 'Blocks line of sight', fill: '#8c7b63', stroke: '#5c4d3a', text: '#fbf7ee' },
  difficult: { label: 'Difficult area', fill: '#a9b56a', stroke: '#6b7a2e', text: '#241b13' },
  perilous: { label: 'Perilous area', fill: '#d9774f', stroke: '#9c3f22', text: '#241b13' },
  obscuring: { label: 'Obscuring', fill: '#b9c4a8', stroke: '#7f8c6c', text: '#241b13' },
  water: { label: 'Deep water', fill: '#7fa7c4', stroke: '#3f6f91', text: '#241b13' },
  door: { label: 'Door', fill: '#35c4d4', stroke: '#10232b', text: '#10232b' },
  zone: { label: 'Deployment zone', fill: 'rgba(181,47,40,0.18)', stroke: '#b52f28', text: '#7a1d18' },
  exit: { label: 'Exit or objective area', fill: 'rgba(243,207,82,0.45)', stroke: '#a88a1c', text: '#241b13' },
};

// Common special rules. "text" is a starting point the designer edits.
const SC_STANDARD_RULES = [
  { name: 'Non-Player Characters', ref: 'Scenarios p. 85', summary: 'Characters no player controls. They activate after everyone else, attack the nearest player character and never play cards.',
    text: 'In this scenario the [name] are non-player characters. Place [number] at [where] at the end of turn #1. Unless engaged, each one moves 6" toward the closest player character and then attacks if able.' },
  { name: 'Reinforcements', ref: 'Scenarios p. 9 (example)', summary: 'Knocked-out NPCs come back from a set place, keeping pressure on.',
    text: 'Whenever a [name] is knocked out, place a new one at [where].' },
  { name: 'No-Drop', ref: 'Scenarios p. 86', summary: 'A plot point that can never be dropped, handed over or lost.',
    text: '[Plot point] is no-drop. Once claimed it cannot be dropped, transferred or lost for the rest of the scenario.' },
  { name: 'Wandering', ref: 'Scenarios p. 86', summary: 'A plot point, NPC or bystander that drifts 1d8" in a random direction at the end of each turn.',
    text: 'At the end of each turn, [plot point or character] moves 1d8" in a random direction.' },
  { name: 'Bound', ref: 'Scenarios p. 86', summary: 'A plot point that stays on the table after it is passed, so others can try it too.',
    text: '[Plot point] is bound. It stays on the table after it is passed and other characters may attempt it. The first character to pass it [bonus].' },
  { name: 'Common Cause', ref: 'Scenarios p. 86', summary: 'Player characters cannot attack each other. Can be switched on or off mid-game.',
    text: 'Common Cause is in effect: player characters cannot attack other player characters. It ends when [trigger].' },
  { name: 'Low Visibility', ref: 'Scenarios p. 86', summary: 'Line of sight is limited to 12" for everyone.',
    text: 'Low Visibility: line of sight is limited to 12" for all characters [for the whole scenario / until trigger].' },
  { name: 'On the Edge', ref: 'Scenarios p. 86', summary: 'The table edges become perilous or difficult to a set depth.',
    text: 'On the Edge: everything within [6" or 12"] of the table sides is [perilous or difficult].' },
  { name: 'Exhaustion', ref: 'Scenarios p. 2 and p. 86', summary: 'An exhausted character who goes down is knocked out at once.',
    text: '[Who] become exhausted when [trigger]. An exhausted character who goes down is immediately knocked out.' },
  { name: 'Bystanders', ref: 'Scenarios p. 84', summary: 'Wandering locals that can be recruited with a challenge, or turn hostile.',
    text: 'Place [number] bystanders [where]. They wander 1d8" at the end of each turn and can be recruited with the bystander challenge.' },
  { name: 'Horror', ref: 'Scenarios p. 83', summary: 'Adds the Horror deck. Horrific characters and encounters must be named at set-up.',
    text: 'This scenario uses the Horror deck. The [name] are horrific.' },
  { name: 'Search sites', ref: 'Fan pattern', summary: 'The prize is not on the table. Characters search marked sites until it turns up.',
    text: 'Place [number] search markers, each over 6" from the sides and from each other. A character in contact may search as an action by passing a challenge. The [first / second / third] successful search places [plot point] 1d8" from that marker.' },
  { name: 'Locked objective', ref: 'Fan pattern', summary: 'The major plot point cannot be attempted until something else is done.',
    text: '[Plot point] cannot be attempted until [a character holds a minor plot point / two clues have been passed / turn #4].' },
  { name: 'Late arrival', ref: 'Fan pattern', summary: 'The prize turns up partway through, so the early turns are about position.',
    text: '[Plot point] is not placed at set-up. At the end of turn #[n] it arrives [where].' },
  { name: 'Carry it out', ref: 'Fan pattern', summary: 'Holding is not enough: the prize has to leave the table.',
    text: 'A character holding [plot point] cannot move more than [8"] in one move. If it moves off the table at [exit], its league wins. If nobody gets out by the end of turn #[n], [who wins].' },
  { name: 'Stealth and alarm', ref: 'Fan pattern', summary: 'Quiet until somebody slips up.',
    text: 'The [name] stay where they are until a player character shoots, brawls or fails a peril within [12"] of one of them. From then on the alarm is raised: they move 6" toward the closest player character and attack, and [number] more arrive at [where] at the end of each turn, to a maximum of [number].' },
  { name: 'Closing wall', ref: 'Fan pattern', summary: 'Fire, flood or fog eats the table from the edges.',
    text: 'At the end of turn #2, everything within 3" of a table side is [perilous / obscuring]. At the end of each later turn it moves in another 3".' },
  { name: 'Changing gloves', ref: 'Fan pattern', summary: 'One normal action is banned at first, then allowed.',
    text: 'Until [turn #n or trigger], no character may [shoot / brawl / rush]. After that all actions are allowed.' },
  { name: 'Spoiler or twist', ref: 'Core Rules, Spoilers', summary: 'A hidden card or timed event that changes the goal partway through.',
    text: 'At the end of turn #[n], [what changes]. Announce it one turn early so both sides can react.' },
];

// Spark generator tables (our own).
const SC_SPARKS = {
  place: ['a fog-bound dockyard', 'a jungle airstrip', 'a burning museum', 'a mountain monastery', 'a rail yard at midnight', 'a drowned temple',
    'a carnival after closing', 'an embassy gala', 'a desert excavation', 'a zeppelin mooring mast', 'a riverboat casino', 'a frozen research station'],
  prize: ['a stolen idol', 'a coded ledger', 'a kidnapped scientist', 'a map fragment', 'a crate of prototype rifles', 'the last vial of a serum',
    'a defector with a briefcase', 'a cursed mask', 'a pilot who knows the way', 'a photograph that ends careers', 'a radio transmitter', 'a key to the vault'],
  opposition: ['a rival league', 'mob enforcers', 'cultists in robes', 'a jungle tribe defending its land', 'colonial soldiers', 'sky pirates',
    'a mad scientist and his creations', 'corrupt police', 'mercenaries on contract', 'an ancient guardian', 'a secret society', 'smugglers'],
  complication: ['the floor is collapsing', 'a storm cuts visibility to 12"', 'the prize moves every turn', 'the police arrive on turn 4', 'a fire spreads each turn',
    'the lights go out', 'bystanders panic and run', 'the only exit is guarded', 'two prizes are fakes', 'the clock is one turn shorter than you think', 'a wild animal is loose', 'nobody can fire before turn 2'],
  twist: ['the client was the villain', 'a minor plot point turns out to be the real prize', 'a rival offers a truce, then breaks it', 'the prize is alive and has opinions',
    'reinforcements arrive for the losing side', 'the exit changes', 'an NPC switches sides', 'the trap was meant for someone else', 'the map was wrong',
    'the building starts to sink', 'a second villain appears', 'the prize is cursed: whoever holds it is hindered'],
};

// Default text for a brand new scenario.
const SC_DEFAULT_VICTORY = 'Standard victory: 3 victory points for the major plot point and 1 for each minor plot point. The league with the most victory points wins.';
const SC_DEFAULT_PP_PLACEMENT = 'The major plot point goes in the centre. Players take turns placing the minor plot points, each over 6" from the table sides and from every other plot point.';

function scUid() { return 'sc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }

function scBlankPlotPoint(kind, i) {
  const spots = [[18, 18], [9, 9], [27, 9], [9, 27], [27, 27], [18, 8], [18, 28]];
  const [x, y] = spots[Math.min(i, spots.length - 1)];
  return { kind, name: '', text: '', peril: '', challenge: '', tags: [], reward: '', x, y };
}

function scNewScenario() {
  const now = Date.now();
  return {
    id: scUid(), title: '', author: '', tagline: '', setting: '', terrainSet: '', genres: [], version: '1.0',
    background: '', hooks: ['', ''],
    art: '', // cover picture: a file beside scenario.json, or a data URL
    players: '1 to 4', modes: ['Versus', 'Co-op', 'Solo'],
    deployment: { preset: 'sides', note: '' },
    turnLimit: '6', turnNote: '', rewards: '5 random Reward cards',
    table: '3x3',
    setup: { terrain: '', plotPoints: SC_DEFAULT_PP_PLACEMENT, rewards: '' },
    plotPoints: [scBlankPlotPoint('major', 0), scBlankPlotPoint('minor', 1), scBlankPlotPoint('minor', 2), scBlankPlotPoint('minor', 3), scBlankPlotPoint('minor', 4)],
    adventureDeck: { stack: 'named', note: '' }, // optional Scenario cards: see scDeckOption
    rules: [],
    victory: SC_DEFAULT_VICTORY, award: '',
    cards: [],
    notes: '',
    playtest: { status: 'needs', feedback: 0, focus: [] },
    map: { terrain: [], extras: [] },
    createdAt: now, updatedAt: now,
  };
}

// Fills in anything an older or hand-made scenario file is missing.
function scNormalize(sc) {
  const base = scNewScenario();
  const out = Object.assign({}, base, sc || {});
  out.deployment = Object.assign({}, base.deployment, out.deployment || {});
  out.setup = Object.assign({}, base.setup, out.setup || {});
  out.playtest = Object.assign({}, base.playtest, out.playtest || {});
  out.adventureDeck = Object.assign({}, base.adventureDeck, out.adventureDeck || {});
  out.map = Object.assign({ terrain: [], extras: [] }, out.map || {});
  if (!Array.isArray(out.map.terrain)) out.map.terrain = [];
  if (!Array.isArray(out.map.extras)) out.map.extras = [];
  if (!Array.isArray(out.hooks)) out.hooks = [];
  if (!Array.isArray(out.modes)) out.modes = [];
  out.genres = scGenresOf(out);
  if (!Array.isArray(out.rules)) out.rules = [];
  if (!Array.isArray(out.cards)) out.cards = [];
  if (!Array.isArray(out.playtest.focus)) out.playtest.focus = [];
  if (!Array.isArray(out.plotPoints)) out.plotPoints = [];
  out.plotPoints = out.plotPoints.map((p, i) => Object.assign(scBlankPlotPoint(p && p.kind === 'major' ? 'major' : 'minor', i), p || {}, { tags: (Array.isArray(p && p.tags) ? p.tags : []).map(t => (t === 'Hidden' ? 'Placed later' : t)) }));
  if (!SC_TABLES[out.table]) out.table = '3x3';
  if (!SC_DEPLOYMENT[out.deployment.preset]) out.deployment.preset = 'special';
  return out;
}
