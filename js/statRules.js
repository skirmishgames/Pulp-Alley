// statRules.js
// Starting-profile check for the Stats, Level and Health fields of a card.
//
// Core Rules p. 9-10 fix what each character type starts with:
//   Leader   (Level 4) Health d10. Four skills at 3d10, two at 2d8.
//   Sidekick (Level 3) Health d8.  Three skills at 3d8, three at 2d6.
//   Ally     (Level 2) Health d6.  Two skills at 2d6, four at 1d6.
//   Follower (Level 1) Health d6*. All skills at 1d6.
// Gang skills come from the model count (p. 22): Brawl, Shoot and Might roll
// 1d6 per 2 models (rounded up), the other three are 1d6. A Mob is 1d6 all round.
//
// A card's printed profile is not always the bare starting profile, though.
// Many abilities add dice or shift dice-types, and the book's own sample
// Leader has 4d10 Shoot (3d10 plus Marksman). So this is a warning, not a
// block, and it asks one question: is there any legal starting allocation
// that, with this card's abilities applied, gives the stats on the card?
// If yes, say nothing. If no, name the skills that are furthest off.
//
// Pure functions only: no DOM access here (app.js does the wiring).

const STAT_KEYS = ['brawl', 'shoot', 'dodge', 'might', 'finesse', 'cunning'];
const STAT_LABELS = { brawl: 'Brawl', shoot: 'Shoot', dodge: 'Dodge', might: 'Might', finesse: 'Finesse', cunning: 'Cunning' };
const STAT_DIE_ORDER = [6, 8, 10, 12];

// hi = the higher tier [dice, die-type], lo = the lower tier. "high" is how
// many of the six skills start at the higher tier.
// Number of dice and dice-type are chosen separately (p. 9-10): a Leader
// puts 3 dice on four skills and d10 on four skills, but they need not be
// the same four. The rulebook's own Sky Pirates do this.
const STAT_START = {
  Leader:   { high: 4, hi: [3, 10], lo: [2, 8], page: 9,  text: 'four skills start with 3 dice and two with 2, and separately four skills start at d10 and two at d8' },
  Sidekick: { high: 3, hi: [3, 8],  lo: [2, 6], page: 9,  text: 'three skills start with 3 dice and three with 2, and separately three skills start at d8 and three at d6' },
  Ally:     { high: 2, hi: [2, 6],  lo: [1, 6], page: 10, text: 'two skills start with 2 dice and four with 1, all at d6' },
  Follower: { high: 0, hi: [1, 6],  lo: [1, 6], page: 10, text: 'every skill starts at 1d6' },
};

// What each stat-changing ability does to a profile.
//   add:   fixed +dice on named skills
//   pick:  +1 die on this many skills of the player's choice
//   none:  reduces these skills to no-dice
//   shift: dice-type steps (+1 raise, -1 reduce), 'health' included
//   raise: raise one skill that is currently `from` to `to`
//   any:   changes the rules for rolling so the profile can't be checked
const STAT_ABILITY_EFFECTS = {
  'Agile':         { add: { dodge: 1 } },
  'Clever':        { add: { cunning: 1 } },
  'Fierce':        { add: { brawl: 1 } },
  'Marksman':      { add: { shoot: 1 } },
  'Mighty':        { add: { might: 1 } },
  'Savvy':         { add: { finesse: 1 } },
  'Brainy':        { add: { dodge: 1, cunning: 1 }, none: ['brawl'] },
  'Sly':           { add: { dodge: 1, finesse: 1 }, none: ['brawl'] },
  'Animal':        { pick: 2, none: ['shoot'] },
  'Two-Fisted':    { pick: 2, none: ['shoot'] },
  'Reanimated':    { none: ['dodge'] },
  'Harmless':      { none: ['brawl', 'shoot'] },
  'Mindless':      { shift: { brawl: 1, might: 1, cunning: -1, finesse: -1 } },
  'Big':           { shift: { health: 1, might: 1, dodge: -1, finesse: -1 } },
  'Giant':         { shift: { health: 1, brawl: 1, might: 1, dodge: -1, finesse: -1 } },
  'Impervious':    { shift: { dodge: -1 } },
  'Monstrous':     { shift: { dodge: -1 } },
  'Extraordinary': { raise: { from: 8, to: 10 } },
  'Inhuman':       { raise: { from: 10, to: 12 } },
  'True Believer': { any: true },
};

function statDieShift(d, steps) {
  if (!d) return 0;
  const i = STAT_DIE_ORDER.indexOf(d) + steps;
  if (i < 0) return 0;
  return STAT_DIE_ORDER[Math.min(i, STAT_DIE_ORDER.length - 1)];
}

// No dice means 0 dice or a 0-sided die; both print as "-d-".
function statNorm(s) {
  const n = +(s && s.n) || 0, d = +(s && s.d) || 0;
  return (n > 0 && d > 0) ? { n, d } : { n: 0, d: 0 };
}

function statLabel(s) {
  const v = statNorm(s);
  return v.n ? `${v.n}d${v.d}` : 'no dice';
}

function statSubsets(items, k) {
  if (k === 0) return [[]];
  if (items.length < k) return [];
  const [first, ...rest] = items;
  return statSubsets(rest, k - 1).map(s => [first, ...s]).concat(statSubsets(rest, k));
}

// Distance between two skills: dice difference plus dice-type steps.
function statGap(a, b) {
  const x = statNorm(a), y = statNorm(b);
  if (!x.n && !y.n) return 0;
  if (!x.n || !y.n) return 4 + Math.max(x.n, y.n);
  return Math.abs(x.n - y.n) + Math.abs(STAT_DIE_ORDER.indexOf(x.d) - STAT_DIE_ORDER.indexOf(y.d));
}

// The expected starting skills for a card type, as a list of candidate
// profiles: every way of choosing which skills get more dice, crossed with
// every way of choosing which skills get the bigger die.
function statBaseCandidates(cardType, models, mob) {
  if (cardType === 'Gang') {
    const combat = mob ? 1 : Math.min(5, Math.max(1, Math.ceil((models || 5) / 2)));
    const skills = {};
    STAT_KEYS.forEach(k => { skills[k] = { n: (k === 'brawl' || k === 'shoot' || k === 'might') ? combat : 1, d: 6 }; });
    return [skills];
  }
  const start = STAT_START[cardType];
  if (!start) return null;
  const subsets = statSubsets(STAT_KEYS, start.high);
  const out = [];
  subsets.forEach(moreDice => {
    subsets.forEach(biggerDie => {
      const skills = {};
      STAT_KEYS.forEach(k => {
        skills[k] = {
          n: moreDice.includes(k) ? start.hi[0] : start.lo[0],
          d: biggerDie.includes(k) ? start.hi[1] : start.lo[1],
        };
      });
      out.push(skills);
    });
  });
  return out;
}

function statCloneSkills(skills) {
  const out = {};
  STAT_KEYS.forEach(k => { out[k] = { n: skills[k].n, d: skills[k].d }; });
  return out;
}

// Applies every stat-changing ability to every starting profile and returns
// all the profiles that could result. Returns null when it can't be checked.
function statExpandCandidates(bases, effects) {
  let cands = bases.map(statCloneSkills);

  effects.forEach(e => {
    cands.forEach(c => {
      Object.entries(e.add || {}).forEach(([k, n]) => { if (c[k].d) c[k].n += n; });
      (e.none || []).forEach(k => { c[k] = { n: 0, d: 0 }; });
      Object.entries(e.shift || {}).forEach(([k, steps]) => {
        if (k === 'health') return;
        const d = statDieShift(c[k].d, steps);
        c[k] = d ? { n: c[k].n, d } : { n: 0, d: 0 };
      });
    });
  });

  const picks = effects.filter(e => e.pick);
  const raises = effects.filter(e => e.raise);
  if (picks.length > 4 || raises.length > 4) return null;

  for (const e of picks) {
    const next = [];
    for (const c of cands) {
      for (const pair of statSubsets(STAT_KEYS, e.pick)) {
        const copy = statCloneSkills(c);
        pair.forEach(k => { if (copy[k].d) copy[k].n += 1; });
        next.push(copy);
      }
    }
    cands = next;
    if (cands.length > 30000) return null;
  }

  raises.forEach(e => {
    const next = [];
    cands.forEach(c => {
      const hits = STAT_KEYS.filter(k => c[k].d === e.raise.from);
      if (!hits.length) { next.push(c); return; }
      hits.forEach(k => { const copy = statCloneSkills(c); copy[k].d = e.raise.to; next.push(copy); });
    });
    cands = next;
  });
  return cands;
}

function statProfileGap(cand, shown) {
  return STAT_KEYS.reduce((sum, k) => sum + statGap(cand[k], shown[k]), 0);
}

// ctx: { stats, level, healthStart ('d10'), healthAsterisk, models, abilities: [{name, baseName}] }
// Returns an array of warning strings and the skills to flag in the form.
function computeStatCheck(cardType, ctx) {
  const result = { warnings: [], flagged: [] };
  const isGang = cardType === 'Gang';
  const start = STAT_START[cardType];
  if (!start && !isGang) return result;

  const named = (ctx.abilities || []).filter(a => a && a.name && a.name.trim());
  const seen = new Set();
  const effects = [];
  let customCount = 0, mob = false, unverifiable = false;
  named.forEach(a => {
    const base = (a.baseName || a.name).trim();
    const key = base.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    if (key === 'mob') mob = true;
    const known = typeof findAbilityByName === 'function' ? findAbilityByName(base) : null;
    if (!known) { customCount++; return; }
    const fx = STAT_ABILITY_EFFECTS[known.name];
    if (!fx) return;
    if (fx.any) { unverifiable = true; return; }
    effects.push(fx);
  });

  // ---- Level ----
  const wantLevel = isGang ? 2 : TYPE_PRESETS[cardType].level;
  if (wantLevel !== undefined && ctx.level !== undefined && +ctx.level !== wantLevel) {
    result.warnings.push(`${cardType === 'Gang' ? 'Gangs are' : cardType + 's are'} Level ${wantLevel} (p. ${isGang ? 22 : start.page}). This card is Level ${ctx.level}.`);
  }

  // ---- Health (Gangs track models instead of a die) ----
  if (!isGang && ctx.healthStart) {
    const preset = TYPE_PRESETS[cardType];
    let want = +String(preset.healthStart).replace('d', '');
    effects.forEach(e => { if (e.shift && e.shift.health) want = statDieShift(want, e.shift.health); });
    const have = +String(ctx.healthStart).replace('d', '');
    if (have !== want) {
      const why = want !== +String(preset.healthStart).replace('d', '') ? ' with its abilities' : '';
      result.warnings.push(`${cardType}s start with Health d${want}${preset.healthAsterisk ? '*' : ''}${why} (p. ${start.page}). This card has d${have}.`);
    } else if (preset.healthAsterisk && !ctx.healthAsterisk) {
      result.warnings.push(`Followers use Health d6* and are knocked out, not downed, by a failed Health check (p. 10).`);
    }
  }

  // ---- Skills ----
  if (unverifiable || !ctx.stats) return result;
  const bases = statBaseCandidates(cardType, ctx.models, mob);
  if (!bases) return result;
  const cands = statExpandCandidates(bases, effects);
  if (!cands || !cands.length) return result;

  const shown = {};
  STAT_KEYS.forEach(k => { shown[k] = statNorm(ctx.stats[k]); });

  let best = null, bestGap = Infinity;
  for (const c of cands) {
    const gap = statProfileGap(c, shown);
    if (gap < bestGap) { best = c; bestGap = gap; if (!gap) break; }
  }
  if (bestGap === 0) return result;

  const off = STAT_KEYS.filter(k => statGap(best[k], shown[k]) > 0);
  result.flagged = off;
  const rule = isGang
    ? 'Brawl, Shoot and Might are 1d6 per 2 models, rounded up, and the rest are 1d6'
    : start.text;
  const page = isGang ? 22 : start.page;
  const parts = off.map(k => `${STAT_LABELS[k]} ${statLabel(shown[k])} (expected ${statLabel(best[k])})`);
  const lead = `Stats don't fit a ${cardType}'s starting profile (p. ${page}): ${rule}, then abilities add or shift dice.`;
  const tail = customCount ? ' Custom abilities are not counted, so ignore this if one changes your skills.' : '';
  result.warnings.push(lead + ' Check ' + parts.join(', ') + '.' + tail);
  return result;
}
