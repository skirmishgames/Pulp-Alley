// scenarioGen.js: the Scenario Generator page.
// Rolls a whole scenario from the tables in scenarioGenData.js. Every part can
// be locked or re-rolled on its own. A scenario is stored as a small "picks"
// object, so the same picks always give the same text. The picks are also the
// share code in the address (#scenario-gen/<code>).
// Uses helpers from scenarios.js (scH, scEsc) and scStartNew to hand a
// scenario over to Scenario Design.

// ---------------------------------------------------------------- state
const SG = {
  opts: { players: 'any', mode: 'any', genre: 'any', complexity: 2, npcs: 'auto', cards: 'deck' },
  picks: null,
  locked: new Set(),
  S: null,
  notes: [],
  focus: null,
};
const SG_VERSION = 1;
const SG_COMPLEXITY = { 1: 'Simple: 1 special rule, no twist', 2: 'Standard: 2 special rules and a twist', 3: 'Busy: 3 special rules and a twist' };

// ---------------------------------------------------------------- helpers
function sgRng(seed) {
  let a = (seed >>> 0) || 1;
  const f = () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    f,
    int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(f() * arr.length)],
    chance: (p) => f() < p,
    wpick: (items, wf) => {
      const ws = items.map(wf);
      const tot = ws.reduce((x, y) => x + y, 0);
      if (!items.length) return null;
      if (tot <= 0) return items[Math.floor(f() * items.length)];
      let x = f() * tot;
      for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x < 0) return items[i]; }
      return items[items.length - 1];
    },
    shuffle: (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; },
  };
  return r;
}
const sgSeed = () => 1 + Math.floor(Math.random() * 2147483646);
const sgCap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const sgThe = (name) => (/^(the|a|an)\s/i.test(name) ? name : 'the ' + name);
const sgClamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const sgFill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));

// ---------------------------------------------------------------- context
// Everything a text builder needs, worked out from the picks. "excl" names a
// slot whose own keys are left out, so a part never conflicts with itself.
function sgKeysOf(picks, excl) {
  const used = new Set();
  const add = (arr) => (arr || []).forEach(k => used.add(k));
  const frame = SG_FRAMES[picks.fr.id];
  if (excl !== 'frame') add(frame.uses);
  if (picks.mj && excl !== 'major') { const j = SG_MAJOR_JOBS.find(x => x.id === picks.mj.job); if (j) add(j.uses); }
  (picks.mi || []).forEach((m, i) => { if (excl !== 'minor' + i) { const j = SG_JOBS.find(x => x.id === m.job); if (j) add(j.uses); } });
  (picks.ru || []).forEach((u, i) => { if (excl !== 'rule' + i && SG_RULES[u.id]) add(SG_RULES[u.id].uses); });
  if (picks.tw && excl !== 'twist' && SG_TWISTS[picks.tw.id]) add(SG_TWISTS[picks.tw.id].uses);
  return used;
}

function sgCtx(picks, excl) {
  const st = picks.st, fr = picks.fr;
  const g = SG_GENRES[st.g];
  const place = g.places[st.p] || g.places[0];
  const foeRow = g.foes[st.f] || g.foes[0];
  const frame = Object.assign({ id: fr.id }, SG_FRAMES[fr.id]);
  const used = sgKeysOf(picks, excl);
  const minors = (picks.mi || []).map(m => ({ name: m.name, the: sgThe(m.name), kind: m.kind, job: m.job }));
  const players = fr.n;
  const vpBits = [];
  (picks.mi || []).forEach(m => { const j = SG_JOBS.find(x => x.id === m.job); if (j && j.vp && j.vp !== 1) vpBits.push(`${sgThe(m.name)} (worth ${j.vp})`); });
  const c = {
    picks, frame, genre: st.g, g, place: { phrase: place[0], title: place[1] },
    foe: { group: foeRow[0], one: foeRow[1], many: foeRow[2], role: foeRow[3] },
    mode: fr.m, players, turns: fr.t, leagues: fr.m === 'Solo' ? 2 : Math.max(1, players),
    hazard: g.hazard, cover: g.cover,
    npcLevel: (picks.cx || 2) >= 3 ? 2 : 1,
    npcCount: sgClamp(players + 1, 2, 4),
    waveCount: sgClamp(fr.m === 'Solo' ? 2 : players, 2, 3),
    majorName: picks.mj ? picks.mj.name : 'the Defending Leader',
    majorThe: picks.mj ? sgThe(picks.mj.name) : 'the Defending Leader',
    minors,
    vpNotes: vpBits.length ? ', except ' + vpBits.join(' and ') : '',
    twistTurn: picks.tw ? picks.tw.t : 3,
    dk: !!(picks.fl && picks.fl.dk),
    has: (k) => used.has(k),
  };
  // A fifth plot point for the "A New Lead" twist, worked out from the twist seed.
  const tr = sgRng((picks.tw ? picks.tw.s : 1) + 17);
  const have = new Set([c.majorName].concat(minors.map(m => m.name)));
  const ek = tr.pick(SG_KINDS);
  const ep = tr.shuffle(SG_CORE_PLOT[ek]).find(n => !have.has(n)) || SG_CORE_PLOT[ek][0];
  c.extraKind = SG_KIND_LABEL[ek]; c.extraPlot = sgThe(ep);
  return c;
}

// ---------------------------------------------------------------- what is allowed
function sgRuleAllowed(id, c) {
  const d = SG_RULES[id];
  if (!d) return false;
  if (c.frame.noRules && c.frame.noRules.includes(id)) return false;
  if (d.modes && !d.modes.includes(c.mode)) return false;
  if (d.minPlayers && c.players < d.minPlayers) return false;
  if ((d.uses || []).some(k => c.has(k))) return false;
  if (d.when && !d.when(c)) return false;
  return true;
}
function sgTwistAllowed(id, c) {
  const d = SG_TWISTS[id];
  if (!d || !d.text) return false;
  if ((d.uses || []).some(k => c.has(k))) return false;
  if (d.when && !d.when(c)) return false;
  return true;
}
function sgJobAllowed(job, kind, c, taken) {
  if (taken.has(job.id)) return false;
  if (!job.kinds.includes(kind)) return false;
  if (job.needsMajor && (c.frame.noMajor || c.frame.noMajorAtSetup)) return false;
  if (c.frame.jobOnly && !c.frame.jobOnly.includes(job.id)) return false;
  if (c.frame.jobExclude && c.frame.jobExclude.includes(job.id)) return false;
  if (job.rwd && c.dk) return false;
  if ((job.uses || []).some(k => c.has(k))) return false;
  return true;
}
function sgMajorJobAllowed(job, c) {
  if (c.frame.majorJobOnly && !c.frame.majorJobOnly.includes(job.id)) return false;
  if (job.id === 'perilheart' && (c.frame.noMajorAtSetup || c.frame.id === 'delivery')) return false;
  if ((job.uses || []).some(k => c.has(k))) return false;
  return true;
}
function sgSpoilerAllowed(id, c) {
  const d = SG_SPOILERS[id];
  if (!d) return false;
  if (c.frame.noSpoiler && id !== 'none') return false;
  if (c.frame.redHerring) return id === 'herring';
  if (id === 'herring') return false;
  if (d.needsTwist && !c.picks.tw) return false;
  return true;
}

// ---------------------------------------------------------------- rolling
function sgRollStory(opts) {
  const r = sgRng(sgSeed());
  const genre = opts.genre !== 'any' && SG_GENRES[opts.genre] ? opts.genre : r.pick(SG_GENRE_NAMES);
  const g = SG_GENRES[genre];
  return { g: genre, p: r.int(0, g.places.length - 1), f: r.int(0, g.foes.length - 1), s: sgSeed() };
}

// Mode, number of players, shape, deployment and turn limit.
function sgRollFrame(opts, picks) {
  const r = sgRng(sgSeed());
  const notes = [];
  let mode = opts.mode, n = opts.players === 'any' ? 'any' : +opts.players;
  if (n === 1 && mode !== 'any' && mode !== 'Solo') notes.push('One player is always a Solo game, so the type was set to Solo.');
  if (n === 1) mode = 'Solo';
  if (mode === 'Solo') { if (n !== 'any' && n !== 1) notes.push('Solo is always one player, so the number of players was set to 1.'); n = 1; }
  if (mode === 'any') mode = n === 'any' ? r.wpick(['Versus', 'Co-op', 'Solo'], m => ({ Versus: 6, 'Co-op': 2.5, Solo: 1.5 }[m])) : r.wpick(['Versus', 'Co-op'], m => (m === 'Versus' ? 7 : 3));
  if (mode === 'Solo') n = 1;
  if (n === 'any') n = r.wpick([2, 3, 4], k => (mode === 'Co-op' ? [4, 3, 1][k - 2] : [5, 3, 2][k - 2]));
  if (mode !== 'Solo' && n < 2) n = 2;
  const leagues = mode === 'Solo' ? 2 : n;
  let ids = SG_FRAME_IDS.filter(id => { const f = SG_FRAMES[id]; return f.modes.includes(mode) && leagues >= f.players[0] && leagues <= f.players[1] && !(mode === 'Solo' && f.players[0] > 2); });
  if (!ids.length) ids = ['smash'];
  const id = r.wpick(ids, k => (SG_FRAMES[k].core ? 3 : 2));
  const f = SG_FRAMES[id];
  const d = r.wpick(f.deploy, x => x[1])[0];
  const t = r.pick(f.turns);
  return { value: { id, d, t, m: mode, n, s: sgSeed() }, notes };
}

function sgPlotName(r, genre, kind, taken) {
  const mine = SG_GENRES[genre].items.filter(i => i[1] === kind && !taken.has(i[0])).map(i => i[0]);
  const core = SG_CORE_PLOT[kind].filter(n => !taken.has(n));
  if (mine.length && (r.chance(0.6) || !core.length)) return r.pick(mine);
  return r.pick(core.length ? core : SG_CORE_PLOT[kind]);
}
function sgTakenNames(picks, skip) {
  const t = new Set();
  if (picks.mj && skip !== 'major') t.add(picks.mj.name);
  (picks.mi || []).forEach((m, i) => { if (skip !== 'minor' + i) t.add(m.name); });
  return t;
}

function sgRollMajor(picks) {
  const c = sgCtx(picks, 'major');
  if (c.frame.noMajor) return null;
  const r = sgRng(sgSeed());
  const kind = r.wpick(SG_KINDS, k => ({ treasure: 3, info: 2, enc: 2, contraband: 1 }[k]));
  const name = sgPlotName(r, picks.st.g, kind, sgTakenNames(picks, 'major'));
  const pool = SG_MAJOR_JOBS.filter(j => sgMajorJobAllowed(j, c));
  const job = r.wpick(pool, j => j.w) || SG_MAJOR_JOBS[0];
  return { name, kind, job: job.id, s: sgSeed() };
}
function sgRollMinor(picks, i, keepKind) {
  const c = sgCtx(picks, 'minor' + i);
  const r = sgRng(sgSeed());
  const kind = keepKind || SG_KINDS[i];
  const name = sgPlotName(r, picks.st.g, kind, sgTakenNames(picks, 'minor' + i));
  const taken = new Set((picks.mi || []).filter((m, k) => k !== i).map(m => m.job));
  const pool = SG_JOBS.filter(j => sgJobAllowed(j, kind, c, taken));
  const job = pool.length ? r.pick(pool) : null;
  return { name, kind, job: job ? job.id : null, s: sgSeed() };
}

// The list of rule slots for these picks: required ones first, then free ones.
function sgRuleLayout(picks, opts, flags) {
  const out = [];
  const coop = picks.fr.m === 'Co-op';
  if (coop) out.push({ k: 'fixed', id: 'commoncause' });
  if (flags.npc || coop) out.push({ k: 'npc' });
  if (flags.horror) out.push({ k: 'fixed', id: 'horror' });
  const total = Math.max(picks.cx || 2, out.length);
  while (out.length < total) out.push({ k: 'free' });
  return out;
}

function sgRollRule(picks, i, kind) {
  const c = sgCtx(picks, 'rule' + i);
  const r = sgRng(sgSeed());
  const have = (picks.ru || []).filter((u, k) => k !== i).map(u => SG_RULES[u.id]).filter(Boolean);
  let ids = Object.keys(SG_RULES).filter(id => sgRuleAllowed(id, c));
  if (kind === 'npc') ids = ids.filter(id => SG_RULES[id].npc);
  else ids = ids.filter(id => !SG_RULES[id].npc && SG_RULES[id].w > 0);
  if (kind === 'free' && (picks.cx || 2) === 1) {
    const hasEsc = have.some(d => d.cat === 'escalation' || d.cat === 'asymmetry' || d.esc);
    const esc = ids.filter(id => ['escalation', 'asymmetry'].includes(SG_RULES[id].cat));
    if (!hasEsc && esc.length) ids = esc;
  }
  const id = r.wpick(ids, k => SG_RULES[k].w * (have.some(d => d.cat === SG_RULES[k].cat) ? 0.35 : 1));
  return id ? { id, s: sgSeed() } : null;
}

function sgRollTwist(picks) {
  const c = sgCtx(picks, 'twist');
  const r = sgRng(sgSeed());
  const ids = Object.keys(SG_TWISTS).filter(id => sgTwistAllowed(id, c));
  if (!ids.length) return null;
  const turns = picks.fr.t;
  const ts = turns >= 7 ? [3, 4, 5] : turns >= 6 ? [3, 4] : [2, 3];
  return { id: r.pick(ids), t: r.pick(ts), s: sgSeed() };
}

function sgRollSpoiler(picks) {
  const c = sgCtx(picks, 'spoiler');
  const r = sgRng(sgSeed());
  const ids = Object.keys(SG_SPOILERS).filter(id => sgSpoilerAllowed(id, c));
  if (c.frame.redHerring) return { id: 'herring' };
  if ((picks.cx || 2) === 1) return { id: 'none' };
  return { id: r.wpick(ids, k => SG_SPOILERS[k].w) || 'none' };
}

const SG_SLOTS = ['story', 'frame', 'major', 'minor0', 'minor1', 'minor2', 'minor3', 'rule0', 'rule1', 'rule2', 'rule3', 'twist', 'spoiler'];

// Roll everything that is not locked, or only the named slot. Anything left
// over that no longer fits is rolled again unless it is locked.
function sgRoll(only) {
  const opts = SG.opts;
  let picks = SG.picks;
  const full = !only;
  SG.notes = [];
  const skip = (slot) => SG.locked.has(slot) || (!full && only !== slot);
  if (!picks) picks = { v: SG_VERSION, cx: opts.complexity };
  if (full) picks.cx = opts.complexity;

  if (!picks.st || !skip('story')) picks.st = sgRollStory(opts);
  if (!picks.fr || !skip('frame')) {
    const res = sgRollFrame(opts, picks);
    picks.fr = res.value; SG.notes = SG.notes.concat(res.notes);
  }
  // Flags that decide which kinds of rule appear. Decided when everything is rolled.
  if (full || !picks.fl || only === 'frame') {
    const coop = picks.fr.m === 'Co-op';
    let npc = opts.npcs === 'yes' || coop;
    if (opts.npcs === 'auto' && !coop) npc = Math.random() < 0.4;
    if (opts.npcs === 'no' && coop) SG.notes.push('Co-op needs an opposition, so non-player characters are in.');
    const hp = picks.st.g === 'Horror' ? 0.7 : ['Fantasy', 'Mystery'].includes(picks.st.g) ? 0.2 : 0;
    picks.fl = { npc, horror: Math.random() < hp, dk: opts.cards !== 'core' };
  }
  if (SG_FRAMES[picks.fr.id].noMajor) picks.mj = null;
  else if (!picks.mj || !skip('major')) picks.mj = sgRollMajor(picks);

  if (!picks.mi) {
    const kinds = sgRng(sgSeed()).shuffle(SG_KINDS);
    picks.mi = kinds.map(k => ({ name: '', kind: k, job: null, s: 1 }));
    for (let i = 0; i < 4; i++) picks.mi[i] = sgRollMinor(picks, i, kinds[i]);
  } else {
    for (let i = 0; i < 4; i++) if (!skip('minor' + i)) picks.mi[i] = sgRollMinor(picks, i, picks.mi[i].kind);
  }

  // Rules first, then the twist: the twist is checked against the rules.
  const layout = sgRuleLayout(picks, opts, picks.fl);
  const old = picks.ru || [];
  const stale = { k: 'x', id: '', s: 1 };
  const next = [];
  layout.forEach((slot, i) => {
    let u = old[i] && old[i].k === slot.k ? old[i] : null;
    if (slot.k === 'fixed') u = { k: 'fixed', id: slot.id, s: u && u.id === slot.id ? u.s : sgSeed() };
    else if (!u || !skip('rule' + i)) {
      picks.ru = next.concat(old.slice(i).map((x, k) => (SG.locked.has('rule' + (i + k)) || !full ? x : stale)));
      const rolled = sgRollRule(picks, i, slot.k);
      u = rolled ? { k: slot.k, id: rolled.id, s: rolled.s } : (u || null);
    }
    next.push(u || stale);
  });
  picks.ru = next.filter(u => u.id);

  const wantTwist = (picks.cx || 2) >= 2;
  if (!wantTwist) picks.tw = null;
  else if (!picks.tw || !skip('twist')) picks.tw = sgRollTwist(picks);

  if (!picks.sp || !skip('spoiler')) picks.sp = sgRollSpoiler(picks);

  // Repair: anything unlocked that conflicts with the rest is rolled again.
  sgRepair(picks);
  SG.picks = picks;
}

function sgRepair(picks) {
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    const hasMajor = !SG_FRAMES[picks.fr.id].noMajor;
    if (hasMajor && picks.mj && !SG.locked.has('major')) {
      const c = sgCtx(picks, 'major');
      const j = SG_MAJOR_JOBS.find(x => x.id === picks.mj.job);
      if (!j || !sgMajorJobAllowed(j, c)) { picks.mj = sgRollMajor(picks); changed = true; }
    }
    picks.mi.forEach((m, i) => {
      if (SG.locked.has('minor' + i)) return;
      const c = sgCtx(picks, 'minor' + i);
      const j = SG_JOBS.find(x => x.id === m.job);
      const taken = new Set(picks.mi.filter((q, k) => k !== i).map(q => q.job));
      if (!j || !sgJobAllowed(j, m.kind, c, taken)) { picks.mi[i] = sgRollMinor(picks, i, m.kind); changed = true; }
    });
    picks.ru.forEach((u, i) => {
      if (u.k === 'fixed' || SG.locked.has('rule' + i)) return;
      const c = sgCtx(picks, 'rule' + i);
      if (!sgRuleAllowed(u.id, c)) { const n = sgRollRule(picks, i, u.k); if (n) { picks.ru[i] = { k: u.k, id: n.id, s: n.s }; changed = true; } }
    });
    if (picks.tw && !SG.locked.has('twist')) {
      const c = sgCtx(picks, 'twist');
      if (!sgTwistAllowed(picks.tw.id, c)) { picks.tw = sgRollTwist(picks); changed = true; }
    }
    if (picks.sp) {
      const c = sgCtx(picks, 'spoiler');
      if (!sgSpoilerAllowed(picks.sp.id, c) && !SG.locked.has('spoiler')) { picks.sp = sgRollSpoiler(picks); changed = true; }
    }
    if (!changed) break;
  }
}

// ---------------------------------------------------------------- Adventure Deck cards
// One Scenario card per plot point, picked to suit the plot point's kind. The cards
// are shuffled into a stack at the table, so which plot point gets which card is
// random in play. Spoilers and cards the scenario cannot use are left out.
function sgDeckLine(card) {
  const names = card.sk.split('').map(k => SG_DECK_SKILL[k]);
  const list = names.length < 3 ? names.join(' or ') : names.slice(0, -1).join(', ') + ', or ' + names[names.length - 1];
  return `Roll ${card.k} success${card.k > 1 ? 'es' : ''} with ${list}.`;
}
function sgPickCards(picks, c, hasNpc) {
  const plots = (picks.mj ? [picks.mj] : []).concat(picks.mi);
  const horror = (picks.ru || []).some(u => u.id === 'horror');
  const noMove = !!(picks.mj && picks.mj.job === 'wanders');
  const ok = card => !(card.fail === 'horror' && !horror) && !(card.fail === 'df2npc' && !hasNpc) && !(card.fail === 'move' && noMove);
  const used = new Set();
  const out = [];
  plots.forEach(p => {
    const r = sgRng(p.s + 99);
    const named = SG_DECK.find(d => d.name === p.name && ok(d) && !used.has(d.n));
    let card = named;
    if (!card) {
      const fit = SG_DECK_FIT[p.kind] || SG_DECK_FIT.info;
      const pool = SG_DECK.filter(d => ok(d) && !used.has(d.n));
      card = r.wpick(pool, d => fit[d.kind] || 0.5);
    }
    if (card) {
      used.add(card.n);
      out.push({ n: card.n, no: 'PA SC ' + String(card.n).padStart(3, '0'), name: card.name, k: card.k, line: sgDeckLine(card), pass: SG_DECK_PASS[card.pass], fail: SG_DECK_FAIL[card.fail] });
    }
  });
  return out;
}

// ---------------------------------------------------------------- resolve to text
function sgResolve(picks) {
  const c = sgCtx(picks);
  const frame = c.frame, g = c.g;
  const st = picks.st;
  const rs = sgRng(st.s);
  // title, tagline
  const pat = rs.pick(SG_TITLES);
  let title = sgFill(pat, { Place: c.place.title, Foes: c.foe.many });
  title = title.replace(/^The The /, 'The ').replace(/(\S) The /g, '$1 the ');
  const tagline = rs.pick(g.quotes);
  const complication = rs.pick(SG_COMPLICATIONS);
  const ctaTpl = rs.pick(frame.ctas || SG_CTA);
  const tokens = {
    Place: sgCap(c.place.phrase), place: c.place.phrase, Major: sgCap(c.majorThe), major: c.majorThe,
    Foe: sgCap(c.foe.group), foe: c.foe.group, Complication: complication, turns: String(c.turns),
  };
  let cta = sgFill(ctaTpl, tokens);
  if (!frame.ctas) cta += ' ' + frame.cta;
  // hooks
  let hooks;
  if (frame.hooks) hooks = frame.hooks.slice();
  else {
    const n = sgClamp(c.leagues, 2, 4);
    hooks = rs.shuffle(SG_HOOKS).slice(0, n).map(h => sgCap(sgFill(h, { major: c.majorThe, place: c.place.phrase, foe: c.foe.group })));
  }
  // names start lower case ("the Jade Disk"), so fix the ones that open a sentence
  const caps = (t) => t.replace(/([.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
  cta = caps(cta); hooks = hooks.map(caps);
  // plot points
  const plots = [];
  const addPlot = (p, label, major, idx) => {
    const jobs = major ? SG_MAJOR_JOBS : SG_JOBS;
    const job = jobs.find(j => j.id === p.job);
    const r = sgRng(p.s);
    const text = job && job.text ? job.text(c, r) : '';
    const vp = major ? 3 : (job && job.vp) || 1;
    plots.push({ label, major, kind: p.kind, kindLabel: SG_KIND_LABEL[p.kind], name: p.name, the: sgThe(p.name), text, tag: job && job.tag ? job.tag : null, vp, slot: major ? 'major' : 'minor' + idx });
  };
  if (picks.mj) addPlot(picks.mj, 'M', true, 0);
  picks.mi.forEach((m, i) => addPlot(m, String(i + 1), false, i));
  // peril and challenge beats: each plot point gets its own, with no repeats
  const usedBeats = new Set();
  const beatTokens = { hazard: c.hazard, foes: c.foe.group.replace(/^the /i, '') };
  const beat = (r, pool) => {
    const free = pool.filter(b => !usedBeats.has(b));
    const b = r.pick(free.length ? free : pool);
    usedBeats.add(b);
    return sgCap(sgFill(b, beatTokens));
  };
  const seeds = (picks.mj ? [picks.mj] : []).concat(picks.mi);
  plots.forEach((p, i) => {
    const r = sgRng(seeds[i].s + 31);
    const pool = p.major ? SG_MAJOR_BEATS : SG_BEATS[p.kind];
    p.peril = beat(r, pool.peril);
    p.challenge = beat(r, pool.challenge);
  });
  // special rules
  const rules = [];
  if (frame.special) { const sp = frame.special(c); rules.push({ name: sp.name, text: sp.text, ref: frame.ref, fixed: true, from: 'shape' }); }
  picks.ru.forEach((u, i) => {
    const d = SG_RULES[u.id];
    if (!d) return;
    const r = sgRng(u.s);
    rules.push({ name: d.name, text: d.text(c, r), ref: d.ref || '', npc: !!d.npc, fixed: u.k === 'fixed', slot: 'rule' + i, i });
  });
  // twist
  let twist = null;
  if (picks.tw && SG_TWISTS[picks.tw.id]) {
    const d = SG_TWISTS[picks.tw.id];
    twist = { name: d.name, turn: picks.tw.t, text: d.text(c, sgRng(picks.tw.s)) };
  }
  // spoiler
  const spd = SG_SPOILERS[picks.sp.id];
  let spoiler = spd && spd.text ? { name: spd.name, text: spd.text(Object.assign({}, c, { twistTurn: picks.tw ? picks.tw.t : 3 })), ref: spd.ref } : null;
  if (spoiler && c.dk) {
    const no = 'PA SC ' + String(SG_DECK_SPOILER[picks.sp.id]).padStart(3, '0');
    spoiler = { name: spoiler.name, no, ref: 'Adventure Deck ' + no, text: spoiler.text.replace(/Reward stack/g, 'Scenario stack').replace(/the Rewards\b/g, 'the Scenario stack') };
  }
  const cards = c.dk ? sgPickCards(picks, c, rules.some(x => x.npc)) : [];
  // victory
  let victory;
  if (c.mode === 'Co-op' && !frame.roles) {
    victory = `The player leagues win or lose together. At the end of turn #${c.turns}, add up the victory points held by all player characters: 3 for the major plot point and 1 for each minor plot point${c.vpNotes}. The players win if they hold at least 5 victory points between them and a player character holds the major plot point. Otherwise the ${c.foe.many} win.`;
  } else victory = frame.victory(c);
  // set-up
  const dep = SG_DEPLOY[picks.fr.d];
  const tr = sgRng(st.s + 3);
  const terrain = tr.shuffle(g.terrain).slice(0, 5);
  const setup = [
    { label: 'Terrain', text: `Use a 3' x 3' table with 6 to 8 terrain pieces. Suggested: ${terrain.join('; ')}.` },
    { label: 'Plot points', text: frame.pp(c) + ' Mark each with a 20 mm (0.75") marker.' },
    { label: 'Deployment', text: frame.id === 'deathtrap' ? 'See Plot points for how each league deploys.' : (dep.text + (c.leagues < 4 && picks.fr.d === 'corners' ? ' With fewer than four leagues, some corners stay empty.' : '')) },
    { label: 'Director', text: SG_SETUP_LINES.director + ' ' + SG_SETUP_LINES.deck },
    c.dk
      ? { label: 'Scenario cards', text: `Take the ${cards.length} cards listed under Scenario cards from the Adventure Deck${spoiler ? ` and add the ${spoiler.name} (${spoiler.no})` : ''}. Shuffle them into one face-down Scenario stack. When a character passes the peril of a plot point, draw the top Scenario card instead of a Fortune card. It is the challenge. If the character passes it, its printed reward replaces a Reward card and the character becomes Director. If they fail, apply its Fail effect each time it is failed.` }
      : { label: 'Rewards', text: `Draw five random Reward cards to form the rewards stack.` + (spoiler ? ` Add the ${spoiler.name} spoiler (see below).` : '') },
    { label: 'Random events', text: SG_SETUP_LINES.events },
  ];
  if (c.mode === 'Solo') setup.push({ label: 'Solo', text: SG_SETUP_LINES.solo });
  const npcRule = rules.find(x => x.npc);
  // glance
  const playersText = c.mode === 'Solo' ? '1 (you against a bot league)' : c.mode === 'Co-op' ? `${c.players} (together against non-player characters)` : String(c.players);
  const ppText = frame.noMajor ? '4 minor (the Defending Leader counts as the major)' : frame.noMajorAtSetup ? '1 major (placed later) + 4 minor' : '1 major + 4 minor';
  const glance = [
    ['Players / leagues', playersText],
    ['Type', c.mode],
    ['Setting', `${picks.st.g}: ${c.place.phrase}`],
    ['Shape', frame.name],
    ['Plot points', ppText],
    ['Deployment', frame.id === 'deathtrap' ? 'Special (see set-up)' : dep.short],
    ['Turn limit', `${c.turns} turns`],
    c.dk ? ['Cards', `${cards.length} Adventure Deck Scenario cards` + (spoiler ? ` + ${spoiler.name}` : '')] : ['Rewards', '5 random Reward cards' + (spoiler ? ` + ${spoiler.name}` : '')],
  ];
  const notes = [];
  notes.push(`Shape: ${frame.name}. ${frame.blurb} ${frame.core ? 'See' : 'Source:'} ${frame.ref}.`);
  if (c.mode === 'Co-op') notes.push('Co-op: the non-player characters are the opposition. Every player league acts as friends of the others.');
  if (picks.cx === 1) notes.push('Simple: one special rule and no twist, a good start for a first game.');
  const hookTitle = frame.roles ? 'Which side are you?' : 'Why is your league here?';
  return {
    title, tagline, cta, hooks, hookTitle, plots, cards, rules, twist, spoiler, victory, setup, glance, notes,
    c, picks, npcRule, mode: c.mode, players: c.players, turns: c.turns, genre: picks.st.g, frame,
  };
}

// ---------------------------------------------------------------- share code
function sgEncode(picks) {
  const json = JSON.stringify(picks);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function sgDecode(code) {
  try {
    const b64 = String(code).replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(b64 + '==='.slice((b64.length + 3) % 4))));
    const p = JSON.parse(json);
    return sgValidate(p) ? p : null;
  } catch (e) { return null; }
}
function sgValidate(p) {
  if (!p || p.v !== SG_VERSION || !p.st || !p.fr || !Array.isArray(p.mi) || p.mi.length !== 4 || !Array.isArray(p.ru) || !p.sp) return false;
  const g = SG_GENRES[p.st.g];
  if (!g || !g.places[p.st.p] || !g.foes[p.st.f]) return false;
  const f = SG_FRAMES[p.fr.id];
  if (!f || !SG_DEPLOY[p.fr.d] || !(p.fr.t >= 3 && p.fr.t <= 12) || !['Versus', 'Co-op', 'Solo'].includes(p.fr.m) || !(p.fr.n >= 1 && p.fr.n <= 4)) return false;
  if (!f.noMajor && !(p.mj && p.mj.name && SG_KIND_LABEL[p.mj.kind])) return false;
  if (!p.mi.every(m => m && m.name && SG_KIND_LABEL[m.kind])) return false;
  if (!p.ru.every(u => u && SG_RULES[u.id])) return false;
  if (p.tw && !SG_TWISTS[p.tw.id]) return false;
  if (!SG_SPOILERS[p.sp.id]) return false;
  p.cx = [1, 2, 3].includes(p.cx) ? p.cx : 2;
  p.fl = p.fl || { npc: false, horror: false };
  p.fl.dk = !!p.fl.dk;
  if (f.noMajor) p.mj = null;
  return true;
}
function sgShareUrl() {
  return location.origin + location.pathname + '#scenario-gen/' + sgEncode(SG.picks);
}
function sgSyncHash() {
  if (!SG.picks || !history.replaceState) return;
  history.replaceState(null, '', '#scenario-gen/' + sgEncode(SG.picks));
}

// ---------------------------------------------------------------- plain text
function sgToText(S) {
  const L = [];
  L.push(S.title.toUpperCase());
  L.push(S.tagline);
  L.push('');
  L.push(S.cta);
  L.push('');
  L.push(S.hookTitle.toUpperCase());
  S.hooks.forEach(h => L.push('- ' + h));
  L.push('');
  L.push('AT A GLANCE');
  S.glance.forEach(([k, v]) => L.push(`${k}: ${v}`));
  L.push('');
  L.push('SET-UP');
  S.setup.forEach(x => L.push(`${x.label}: ${x.text}`));
  L.push('');
  L.push('PLOT POINTS');
  S.plots.forEach(p => {
    L.push(`${p.major ? 'Major' : 'Minor ' + p.label}: ${p.name} (${p.kindLabel}, ${p.vp} VP).${p.text ? ' ' + p.text : ''}`);
    L.push(`  Peril: ${p.peril}`);
    L.push(`  Challenge: ${p.challenge}`);
  });
  L.push('');
  if (S.cards.length) {
    L.push('SCENARIO CARDS (Adventure Deck, shuffled into one stack)');
    S.cards.forEach(k => L.push(`${k.no} ${k.name}. ${k.line} Pass: ${k.pass} Fail: ${k.fail}`));
    L.push('');
  }
  L.push('SPECIAL RULES');
  S.rules.forEach(r => L.push(`${r.name}. ${r.text}`));
  if (S.twist) { L.push(''); L.push(`TWIST: ${S.twist.name} (end of turn #${S.twist.turn}; announce it one turn early)`); L.push(S.twist.text); }
  if (S.spoiler) { L.push(''); L.push(`SPOILER: ${S.spoiler.name}${S.spoiler.no ? ' (' + S.spoiler.no + ')' : ''}`); L.push(S.spoiler.text); }
  L.push('');
  L.push('VICTORY');
  L.push(S.victory);
  L.push('');
  L.push('Made with the Pulp Alley Workshop Scenario Generator.');
  L.push(sgShareUrl());
  return L.join('\n');
}

// ---------------------------------------------------------------- hand over to Scenario Design
function sgToDesign(S) {
  const c = S.c;
  const deployPreset = S.picks.fr.d;
  const plotPoints = S.plots.map((p, i) => {
    const bp = scBlankPlotPoint(p.major ? 'major' : 'minor', p.major ? 0 : (S.picks.mj ? i : i + 1));
    const tags = p.tag && SC_PP_TAGS.some(t => t.id === p.tag) ? [p.tag] : [];
    return Object.assign(bp, { name: p.name, text: `${p.kindLabel}.${p.text ? ' ' + p.text : ''}`, peril: p.peril, challenge: p.challenge, tags, reward: '' });
  });
  const rules = S.rules.map(r => ({ name: r.name, text: r.text }));
  if (S.twist) rules.push({ name: 'Twist: ' + S.twist.name, text: `End of turn #${S.twist.turn}. ${S.twist.text}` });
  if (S.spoiler) rules.push({ name: 'Spoiler: ' + S.spoiler.name, text: S.spoiler.text });
  const turnLimit = SC_TURN_LIMITS.includes(String(c.turns)) ? String(c.turns) : 'Special';
  return {
    title: S.title,
    tagline: S.tagline.replace(/^"|"$/g, ''),
    genres: SC_GENRES.includes(S.genre) ? [S.genre] : [],
    setting: S.genre,
    background: S.cta,
    hooks: S.hooks.slice(0, 4),
    players: c.mode === 'Solo' ? '1' : String(c.players),
    modes: [c.mode],
    deployment: { preset: SC_DEPLOYMENT[deployPreset] ? deployPreset : 'special', note: S.frame.id === 'deathtrap' ? 'See Set-up.' : '' },
    turnLimit,
    rewards: (S.cards.length ? `${S.cards.length} Adventure Deck Scenario cards` : '5 random Reward cards') + (S.spoiler ? ` + ${S.spoiler.name}` : ''),
    table: '3x3',
    setup: { terrain: S.setup[0].text.replace(/^Use a 3' x 3' table with 6 to 8 terrain pieces\. /, ''), plotPoints: S.setup[1].text, rewards: S.cards.length ? S.setup.find(x => x.label === 'Scenario cards').text + (S.spoiler ? ' ' + S.spoiler.text : '') + ' Cards: ' + S.cards.map(k => `${k.no} ${k.name}`).join(', ') + '.' : (S.spoiler ? S.spoiler.text : '') },
    plotPoints, rules, victory: S.victory, award: '',
    notes: `Made with the Scenario Generator.\n${sgShareUrl()}`,
  };
}

// ---------------------------------------------------------------- PDF
// The same layout as a Scenario Design PDF, without saving a copy there.
// The Scenario cards are written out so the printout is enough to play.
async function sgSavePDF() {
  const S = SG.S;
  if (!S) return;
  const sc = scNormalize(Object.assign(scNewScenario(), sgToDesign(S), { notes: '' }));
  if (sc.turnLimit === 'Special') sc.turnNote = `${S.turns} turns`;
  // The spoiler and the cards each appear once, under Special rules.
  const step = S.setup.find(x => x.label === 'Scenario cards' || x.label === 'Rewards');
  if (step) sc.setup.rewards = step.text;
  if (S.cards.length) sc.rules.push({ name: 'Scenario cards', text: S.cards.map(k => `${k.no} ${k.name}. ${k.line} Pass: ${k.pass} Fail: ${k.fail}`).join('\n\n') });
  const btn = sgEl('sg-pdf');
  btn.disabled = true;
  sgSay('Making the PDF…');
  try { await scPrint(sc); sgSay('Saved the PDF.'); }
  catch (e) { sgSay('Could not make the PDF: ' + e.message); }
  btn.disabled = false;
}

// ---------------------------------------------------------------- page
function sgEl(id) { return document.getElementById(id); }

function sgSelect(id, label, options, value) {
  const sel = scH('select', { id }, options.map(([v, t]) => scH('option', { value: String(v) }, t)));
  sel.value = String(value);
  return scH('label', { class: 'sg-opt', for: id }, scH('span', {}, label), sel);
}

function sgBuildShell() {
  const root = sgEl('sg-root');
  if (!root || root.dataset.built) return;
  root.dataset.built = '1';
  const o = SG.opts;
  const opts = scH('div', { class: 'sg-opts' },
    sgSelect('sg-o-mode', 'Type', [['any', 'Any'], ['Versus', 'Versus'], ['Co-op', 'Co-op'], ['Solo', 'Solo']], o.mode),
    sgSelect('sg-o-players', 'Players', [['any', 'Any'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], o.players),
    sgSelect('sg-o-genre', 'Genre', [['any', 'Any']].concat(SG_GENRE_NAMES.map(g => [g, g])), o.genre),
    sgSelect('sg-o-cx', 'Size', [[1, 'Simple'], [2, 'Standard'], [3, 'Busy']], o.complexity),
    sgSelect('sg-o-npc', 'Non-player characters', [['auto', 'Maybe'], ['yes', 'Always'], ['no', 'Never']], o.npcs),
    sgSelect('sg-o-cards', 'Plot point cards', [['deck', 'Adventure Deck'], ['core', 'Core rules (Reward cards)']], o.cards));
  root.appendChild(scH('div', { class: 'panel sg-head' },
    scH('h2', { class: 'ac-h' }, 'Scenario Generator'),
    scH('p', {}, 'Roll a complete scenario in one click: a setting, a shape, five plot points that each do something different and come with their own peril and challenge scene, special rules, a twist and a call to action. Lock the parts you like and re-roll the rest. When you are happy, save it as a PDF, copy it, share the link or open it in Scenario Design to edit and print.'),
    opts,
    scH('p', { class: 'hint', id: 'sg-opt-hint' }, ''),
    scH('div', { class: 'sc-row sg-actions' },
      scH('button', { type: 'button', class: 'btn-primary', id: 'sg-roll-all' }, '🎲 Roll a new scenario'),
      scH('button', { type: 'button', class: 'btn-secondary', id: 'sg-pdf' }, '⬇ Save as PDF'),
      paperSelect(),
      scH('button', { type: 'button', class: 'btn-secondary', id: 'sg-copy' }, 'Copy as text'),
      scH('button', { type: 'button', class: 'btn-secondary', id: 'sg-link' }, 'Copy link'),
      scH('button', { type: 'button', class: 'btn-secondary', id: 'sg-design' }, '✎ Open in Scenario Design'),
      scH('button', { type: 'button', class: 'btn-ghost', id: 'sg-unlock' }, 'Unlock all')),
    scH('p', { class: 'sg-status', id: 'sg-status', role: 'status', 'aria-live': 'polite' }, '')));
  root.appendChild(scH('div', { id: 'sg-out' }));
  root.appendChild(sgFeedbackPanel());

  const readOpts = () => {
    SG.opts = { players: sgEl('sg-o-players').value, mode: sgEl('sg-o-mode').value, genre: sgEl('sg-o-genre').value, complexity: +sgEl('sg-o-cx').value, npcs: sgEl('sg-o-npc').value, cards: sgEl('sg-o-cards').value };
  };
  ['sg-o-mode', 'sg-o-players', 'sg-o-genre', 'sg-o-cx', 'sg-o-npc', 'sg-o-cards'].forEach(id => sgEl(id).addEventListener('change', () => { readOpts(); sgRollAndShow(null, 'Options changed. Rolled again, keeping anything you locked.'); }));
  sgEl('sg-roll-all').addEventListener('click', () => { readOpts(); sgRollAndShow(null, 'Rolled a new scenario.'); });
  sgEl('sg-unlock').addEventListener('click', () => { SG.locked.clear(); sgRender(); sgSay('Everything is unlocked.'); });
  sgEl('sg-pdf').addEventListener('click', sgSavePDF);
  sgEl('sg-copy').addEventListener('click', () => sgCopy(sgToText(SG.S), 'Copied the scenario as text.'));
  sgEl('sg-link').addEventListener('click', () => sgCopy(sgShareUrl(), 'Copied the link. It opens this exact scenario.'));
  sgEl('sg-design').addEventListener('click', () => { if (typeof scStartNew === 'function') scStartNew(sgToDesign(SG.S)); });
  sgEl('sg-out').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const slot = b.dataset.slot;
    SG.focus = `${b.dataset.act}:${slot}`;
    if (b.dataset.act === 'lock') {
      if (SG.locked.has(slot)) SG.locked.delete(slot); else SG.locked.add(slot);
      sgRender();
      sgSay(SG.locked.has(slot) ? 'Locked. It stays when you roll again.' : 'Unlocked.');
    } else if (b.dataset.act === 'roll') {
      sgRollAndShow(slot, 'Re-rolled that part.');
    }
  });
}

function sgFeedbackPanel() {
  const n = (o) => Object.keys(o).length;
  const plotNames = SG_KINDS.reduce((a, k) => a + SG_CORE_PLOT[k].length, 0) + SG_GENRE_NAMES.reduce((a, g) => a + SG_GENRES[g].items.length, 0);
  const places = SG_GENRE_NAMES.reduce((a, g) => a + SG_GENRES[g].places.length, 0);
  const body = encodeURIComponent('Scenario code (copy it from the address bar or the Copy link button):\n\n\nWhat worked:\n\n\nWhat did not, or what was missing:\n\n\nNew content I would add (a rule, a twist, a plot point, a genre):\n');
  const mail = `mailto:${SC_CONTACT}?subject=${encodeURIComponent('Scenario Generator feedback')}&body=${body}`;
  return scH('section', { class: 'panel sg-feedback' },
    scH('h3', {}, 'How it works, and how to help'),
    scH('p', {}, `The generator draws from ${n(SG_GENRES)} genres with ${places} places, ${plotNames} plot point names (the 40 printed in the Core Rules, p. 78, plus our own), ${n(SG_FRAMES)} scenario shapes (the six Core Rules scenarios plus ${n(SG_FRAMES) - 6} of ours), ${SG_JOBS.length} plot point jobs, ${n(SG_RULES)} special rules, ${n(SG_TWISTS)} twists and ${n(SG_SPOILERS) - 1} spoiler cards. Plot point challenges and rewards come from the ${SG_DECK.length} Scenario cards of the Adventure Deck (2024), or from the core Fortune and Reward cards if you switch that option. Everything it writes is a starting point to playtest, not a finished scenario.`),
    scH('p', {}, 'Each minor plot point gets a different job, so four minors do four things. Special rules and twists are checked against each other, so two things that change the same part of the game are never combined. Where a rule comes from the Scenarios book, its page is shown.'),
    scH('p', {}, 'Found something that reads wrong, plays badly, or is missing? Send the scenario code with a note, or send new content: a rule, a twist, a plot point, a place or a whole genre.'),
    scH('p', {}, scH('a', { class: 'btn-secondary sg-mail', href: mail }, '✉ Send feedback or new content')));
}

function sgSay(msg) { const el = sgEl('sg-status'); if (el) el.textContent = msg; }
function sgCopy(text, msg) {
  const done = () => sgSay(msg);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => sgCopyFallback(text, done));
  else sgCopyFallback(text, done);
}
function sgCopyFallback(text, done) {
  const ta = scH('textarea', { style: 'position:fixed;left:-9999px;top:0' }); ta.value = text;
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { sgSay('Could not copy. Select the text and copy it by hand.'); }
  ta.remove();
}

function sgRollAndShow(only, msg) {
  sgRoll(only);
  sgSyncHash();
  sgRender();
  sgSay(msg + (SG.S ? ' ' + SG.S.title + '.' : '') + (SG.notes.length ? ' ' + SG.notes.join(' ') : ''));
  const hint = sgEl('sg-opt-hint'); if (hint) hint.textContent = SG.notes.join(' ');
}

function sgCtl(slot, label, opts) {
  const locked = SG.locked.has(slot);
  const kids = [];
  if (!(opts && opts.noRoll)) kids.push(scH('button', { type: 'button', class: 'sg-mini', 'data-act': 'roll', 'data-slot': slot, 'aria-label': `Re-roll ${label}`, disabled: locked }, '🎲 Re-roll'));
  kids.push(scH('button', { type: 'button', class: 'sg-mini' + (locked ? ' on' : ''), 'data-act': 'lock', 'data-slot': slot, 'aria-pressed': locked ? 'true' : 'false', 'aria-label': `Lock ${label}` }, locked ? '🔒 Locked' : '🔓 Lock'));
  return scH('span', { class: 'sg-ctl' }, kids);
}
function sgBlock(title, slot, label, body, opts) {
  return scH('div', { class: 'sg-block' + (slot && SG.locked.has(slot) ? ' is-locked' : '') },
    scH('div', { class: 'sg-block-head' }, scH('h3', {}, title), slot ? sgCtl(slot, label, opts) : null), body);
}

function sgRender() {
  const out = sgEl('sg-out');
  if (!out || !SG.picks) return;
  const S = sgResolve(SG.picks);
  SG.S = S;
  out.innerHTML = '';
  const card = scH('article', { class: 'panel sg-card', 'aria-label': S.title });

  // story
  const storyHead = scH('div', { class: 'sg-title-row' },
    scH('div', {}, scH('h2', { class: 'sg-title' }, S.title), scH('p', { class: 'sg-tagline' }, S.tagline)),
    sgCtl('story', 'the story and setting'));
  card.appendChild(scH('div', { class: 'sg-story' + (SG.locked.has('story') ? ' is-locked' : '') }, storyHead,
    scH('p', { class: 'sg-cta' }, S.cta),
    scH('h4', {}, S.hookTitle),
    scH('ul', { class: 'sg-hooks' }, S.hooks.map(h => scH('li', {}, h)))));

  // glance and shape
  const gl = scH('dl', { class: 'sg-glance' });
  S.glance.forEach(([k, v]) => { gl.appendChild(scH('dt', {}, k)); gl.appendChild(scH('dd', {}, v)); });
  card.appendChild(sgBlock('At a glance', 'frame', 'the shape, players and deployment', gl));

  // set-up
  const su = scH('dl', { class: 'sg-setup' });
  S.setup.forEach(x => { su.appendChild(scH('dt', {}, x.label)); su.appendChild(scH('dd', {}, x.text)); });
  card.appendChild(sgBlock('Set-up', null, '', su));

  // plot points
  const pl = scH('ol', { class: 'sg-plots' });
  S.plots.forEach(p => {
    pl.appendChild(scH('li', { class: 'sg-plot' + (p.major ? ' is-major' : '') + (SG.locked.has(p.slot) ? ' is-locked' : '') },
      scH('span', { class: 'sg-chip sg-chip-n', 'aria-hidden': 'true' }, p.label),
      scH('div', { class: 'sg-plot-body' },
        scH('div', { class: 'sg-plot-top' },
          scH('strong', {}, `${p.major ? 'Major: ' : 'Minor ' + p.label + ': '}${p.name}`),
          scH('span', { class: 'sg-chip' }, p.kindLabel),
          p.tag ? scH('span', { class: 'sg-chip sg-chip-tag' }, p.tag) : null,
          scH('span', { class: 'sg-chip sg-chip-vp' }, `${p.vp} VP`)),
        p.text ? scH('p', {}, p.text) : scH('p', { class: 'sg-plain' }, 'A plain plot point with no extra rule.'),
        scH('p', { class: 'sg-beat' }, scH('strong', {}, 'Peril: '), p.peril),
        scH('p', { class: 'sg-beat' }, scH('strong', {}, 'Challenge: '), p.challenge)),
      sgCtl(p.slot, p.name)));
  });
  if (!S.picks.mj) pl.insertBefore(scH('li', { class: 'sg-plot is-major' },
    scH('span', { class: 'sg-chip sg-chip-n', 'aria-hidden': 'true' }, 'M'),
    scH('div', { class: 'sg-plot-body' }, scH('div', { class: 'sg-plot-top' }, scH('strong', {}, 'Major: the Defending Leader'), scH('span', { class: 'sg-chip sg-chip-vp' }, '3 VP')),
      scH('p', {}, 'No major plot point is placed. The Defending Leader takes its place (see Set-up).'))), pl.firstChild);
  card.appendChild(scH('div', { class: 'sg-block' }, scH('div', { class: 'sg-block-head' }, scH('h3', {}, 'Plot points')), pl));

  // Adventure Deck cards
  if (S.cards.length) {
    const cl = scH('ul', { class: 'sg-cards' });
    S.cards.forEach(k => cl.appendChild(scH('li', { class: 'sg-dcard' },
      scH('div', { class: 'sg-plot-top' }, scH('strong', {}, k.name), scH('span', { class: 'sg-chip' }, k.no), scH('span', { class: 'sg-chip sg-chip-vp' }, `${k.k} success${k.k > 1 ? 'es' : ''}`)),
      scH('p', {}, k.line),
      scH('p', {}, scH('strong', {}, 'Pass: '), k.pass),
      scH('p', {}, scH('strong', {}, 'Fail: '), k.fail))));
    card.appendChild(sgBlock('Scenario cards', null, '', scH('div', {},
      scH('p', { class: 'sg-note' }, 'From the Adventure Deck (2024). Shuffle these into the Scenario stack. They are drawn at random, so any card can land on any plot point. Without the deck, set Plot point cards to Core rules above.'),
      cl)));
  }

  // rules
  const rl = scH('div', { class: 'sg-rules' });
  S.rules.forEach(r => {
    const slot = r.slot;
    rl.appendChild(scH('div', { class: 'sg-rule' + (slot && SG.locked.has(slot) ? ' is-locked' : '') },
      scH('div', { class: 'sg-rule-head' },
        scH('strong', {}, r.name),
        r.ref ? scH('span', { class: 'sg-ref' }, r.ref) : null,
        slot ? (r.fixed ? scH('span', { class: 'sg-req' }, r.fixed && !r.npc ? 'Required' : '') : sgCtl(slot, r.name)) : scH('span', { class: 'sg-req' }, 'From the shape')),
      scH('p', {}, r.text)));
  });
  card.appendChild(scH('div', { class: 'sg-block' }, scH('div', { class: 'sg-block-head' }, scH('h3', {}, 'Special rules')), rl));

  // twist, spoiler
  if (S.twist) {
    card.appendChild(sgBlock('Twist', 'twist', 'the twist', scH('div', { class: 'sg-rule' },
      scH('div', { class: 'sg-rule-head' }, scH('strong', {}, S.twist.name), scH('span', { class: 'sg-ref' }, `End of turn #${S.twist.turn}`)),
      scH('p', {}, S.twist.text),
      scH('p', { class: 'sg-plain' }, 'Announce it at the end of the turn before, so both sides can plan for it.'))));
  }
  if (S.spoiler) {
    card.appendChild(sgBlock('Spoiler card', 'spoiler', 'the spoiler card', scH('div', { class: 'sg-rule' },
      scH('div', { class: 'sg-rule-head' }, scH('strong', {}, S.spoiler.name), scH('span', { class: 'sg-ref' }, S.spoiler.ref)),
      scH('p', {}, S.spoiler.text))));
  } else {
    card.appendChild(sgBlock('Spoiler card', 'spoiler', 'the spoiler card', scH('p', { class: 'sg-plain' }, 'None this time. Re-roll to see if one turns up.')));
  }

  // victory and notes
  card.appendChild(scH('div', { class: 'sg-block sg-victory' }, scH('div', { class: 'sg-block-head' }, scH('h3', {}, 'Victory')), scH('p', {}, S.victory)));
  card.appendChild(scH('ul', { class: 'sg-notes' }, S.notes.map(n => scH('li', {}, n))));
  out.appendChild(card);

  if (SG.focus) {
    const [act, slot] = SG.focus.split(':');
    const b = out.querySelector(`button[data-act="${act}"][data-slot="${slot}"]:not([disabled])`) || out.querySelector(`button[data-act="lock"][data-slot="${slot}"]`);
    if (b) b.focus({ preventScroll: true });
    SG.focus = null;
  }
}

// ---------------------------------------------------------------- wiring
function sgOpen() {
  sgBuildShell();
  const m = location.hash.match(/^#\/?scenario-gen\/(.+)$/);
  if (m) {
    const p = sgDecode(decodeURIComponent(m[1]));
    if (p) {
      if (!SG.picks || sgEncode(SG.picks) !== sgEncode(p)) { SG.picks = p; SG.locked.clear(); SG.focus = null; }
      sgRender();
      return;
    }
    sgRollAndShow(null, 'That link did not open, so here is a new scenario.');
    return;
  }
  if (!SG.picks) { sgRollAndShow(null, 'Rolled a new scenario.'); return; }
  sgSyncHash();
  sgRender();
}
document.addEventListener('tabchange', (e) => { if (e.detail === 'scenario-gen') sgOpen(); });
