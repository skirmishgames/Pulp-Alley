// cardRenderer.js
// Draws a Pulp Alley character card onto a canvas at fixed print resolution.
// Standard playing card @ 300dpi = 2.5in x 3.5in = 750 x 1050 px.

const CARD_W = 750;
const CARD_H = 1050;
// Square corners, not rounded — a rounded corner needs a corner-rounder
// punch to cut cleanly, which not everyone printing these at home has; a
// straight guillotine/paper-cutter cut (see the Print Sheet's own crop
// marks in js/roster.js) handles a plain rectangle. roundedRectPath()
// still takes a radius argument everywhere it's called below, so a
// nonzero value here would still work if this is ever revisited.
const CARD_RADIUS = 0;

const DIE_ORDER = ['d12', 'd10', 'd8', 'd6'];

// Shared accent for every Resource/"Asset" Card Type (Contacts, Gear,
// Backup, Minions, Cult, Gifts — see TYPE_PRESETS and renderAssetCard
// below) — a muted olive-green, distinct from every character Card Type's
// accent, echoing the reference "Asset" card template's header color. Per
// explicit user preference all six share this one color/header treatment
// rather than each getting its own — the header text (the Card Type
// itself) is what tells them apart. Declared up top since TYPE_PRESETS
// (below) references it at module-init time.
const ASSET_ACCENT = '#4b6b3c';


// Backup characters (Core Rules p. 97) are temporary characters, so they use
// the regular character layout: Level badge, Stats, Health, Special. The p. 97 table
// only lists skills over 1d6, so everything not named below is 1d6. n=0/d=0
// is "no dice" (printed as "-d-"). Level 1 Backup have an asterisk on
// Health (knocked out instead of going down).
const _bkStats = (over) => ({
  brawl: { n: 1, d: 6 }, shoot: { n: 1, d: 6 }, dodge: { n: 1, d: 6 },
  might: { n: 1, d: 6 }, finesse: { n: 1, d: 6 }, cunning: { n: 1, d: 6 },
  ...over,
});
const _none = { n: 0, d: 0 };
const BACKUP_OPTIONS = [
  { key: '1:Brawler', role: 'Brawler', level: 1, health: 'd6', asterisk: true, stats: _bkStats({ brawl: { n: 2, d: 6 } }) },
  { key: '1:Shooter', role: 'Shooter', level: 1, health: 'd6', asterisk: true, stats: _bkStats({ shoot: { n: 2, d: 6 } }) },
  { key: '1:Scout',   role: 'Scout',   level: 1, health: 'd6', asterisk: true, stats: _bkStats({ dodge: { n: 2, d: 6 } }) },
  { key: '1:Animal',  role: 'Animal',  level: 1, health: 'd6', asterisk: true, stats: _bkStats({ brawl: { n: 2, d: 6 }, shoot: _none, dodge: { n: 2, d: 6 } }) },
  { key: '2:Brawler', role: 'Brawler', level: 2, health: 'd6', asterisk: false, stats: _bkStats({ brawl: { n: 3, d: 6 }, dodge: { n: 2, d: 6 } }) },
  { key: '2:Shooter', role: 'Shooter', level: 2, health: 'd6', asterisk: false, stats: _bkStats({ shoot: { n: 3, d: 6 }, dodge: { n: 2, d: 6 } }) },
  { key: '2:Scout',   role: 'Scout',   level: 2, health: 'd6', asterisk: false, stats: _bkStats({ dodge: { n: 3, d: 6 }, finesse: { n: 2, d: 6 } }) },
  { key: '2:Animal',  role: 'Animal',  level: 2, health: 'd6', asterisk: false, stats: _bkStats({ brawl: { n: 3, d: 6 }, shoot: _none, dodge: { n: 3, d: 6 } }) },
  { key: '3:Brawler', role: 'Brawler', level: 3, health: 'd8', asterisk: false, stats: _bkStats({ brawl: { n: 4, d: 8 }, shoot: { n: 2, d: 6 }, dodge: { n: 3, d: 8 }, might: { n: 4, d: 8 }, finesse: { n: 2, d: 6 }, cunning: { n: 2, d: 6 } }) },
  { key: '3:Shooter', role: 'Shooter', level: 3, health: 'd8', asterisk: false, stats: _bkStats({ brawl: { n: 2, d: 6 }, shoot: { n: 4, d: 8 }, dodge: { n: 3, d: 8 }, might: { n: 2, d: 6 }, finesse: { n: 2, d: 6 }, cunning: { n: 4, d: 8 } }) },
  { key: '3:Scout',   role: 'Scout',   level: 3, health: 'd8', asterisk: false, stats: _bkStats({ brawl: { n: 2, d: 6 }, shoot: { n: 2, d: 6 }, dodge: { n: 4, d: 8 }, might: { n: 2, d: 6 }, finesse: { n: 4, d: 8 }, cunning: { n: 3, d: 8 } }) },
  { key: '3:Animal',  role: 'Animal',  level: 3, health: 'd8', asterisk: false, stats: _bkStats({ brawl: { n: 5, d: 8 }, shoot: _none, dodge: { n: 4, d: 8 }, might: { n: 3, d: 8 }, finesse: { n: 2, d: 6 }, cunning: { n: 2, d: 6 } }) },
  // "Level 3: Custom — create one Sidekick of your choice": Sidekick's own
  // Level 3 / d8 / stat budget as the starting point, editable like any card.
  { key: '3:Custom',  role: 'Custom',  level: 3, health: 'd8', asterisk: false, stats: {
    brawl: { n: 3, d: 8 }, shoot: { n: 3, d: 8 }, might: { n: 3, d: 8 },
    finesse: { n: 2, d: 6 }, dodge: { n: 2, d: 6 }, cunning: { n: 2, d: 6 } } },
];
// Backup gets the whole p. 97 list. A recruited Bystander (p. 91) is a random
// Level 2 Backup, so Bystander cards are made from Backup's Level 2 rows.
function backupOptionsForType(cardType) {
  return cardType === 'Backup' ? BACKUP_OPTIONS : null;
}
// Temporary characters: regular card layout, but never roster material.
function isTemporaryCharacterType(cardType) { return cardType === 'Backup'; }
// Label as listed on p. 97, e.g. "Level 2: Brawler".
function backupOptionLabel(cardType, o) {
  return `Level ${o.level}: ${o.role}`;
}

// Saturated-but-print-safe accents: dark enough to stay legible as text/line
// color on a white background, still read fine on the dark theme too.
// Each default accent corresponds to a Gamegenic Prime Sleeves color, so a
// card's on-screen/printed accent matches the sleeve color a player would
// actually use for that role: Leader=Orange, Sidekick=Green, Ally=Blue,
// Follower=Black, Gang=Dark Gray, Villain=Red, Creature=Purple,
// Custom=Lime. accentColor stays a normal, editable color picker per card
// (see app.js), so this is only ever the starting point. When Card
// Background is one of the Classical (parchment) themes, app.js overrides
// this table and defaults every Card Type to black instead — Classical's
// fixed brown/tan palette reads better with a plain "ink" accent than a
// bright modern color.
//
// level/healthStart/healthAsterisk/maxAbilities/maxAbilityLevel/skillDiceHint
// mirror the fixed character-creation table on Core Rules p. 8-9:
// Leader/Sidekick/Ally/Follower each have a rules-mandated Level, starting
// Health die, ability budget (count + level cap), and a stat-allocation
// guideline (Gang is fixed at Level 2 per p. 21, but tracks Health by model
// count instead of a die, and its stats are auto-calculated from model
// count elsewhere — see app.js/cardRenderer.js's Gang handling).
// Villain/Creature/Custom aren't part of that table — opposition and
// homebrew characters can be any level with any abilities — so those
// fields are left undefined and nothing here ever overrides what the user
// typed for them.
// defaultStats gives the "Reset Stats" button (app.js) something concrete
// to apply: the rulebook only fixes the total dice budget per Card Type
// (skillDiceHint above) and leaves which specific skills get the higher
// tier up to the player. These pick Brawl/Shoot/Might as the "boosted"
// skills by default — matching the same split the Gang stat auto-fill
// already uses (see applyGangStatsFromModels in app.js) — as a valid,
// rules-legal starting point. Every field stays a normal, editable input
// afterward, same as everywhere else in the app.
const TYPE_PRESETS = {
  Leader: {
    // Tailwind's orange-500 (#f97316) reads a bit coral/pink once tinted
    // light for the Stats/Card Type/Health backgrounds (low-alpha tints of
    // a red-leaning orange skew toward salmon) — shifted toward a punchier,
    // more yellow-leaning orange that stays unambiguously "orange" even at
    // low opacity, and reads more distinctly from Villain's red.
    accent: '#f6930a', level: 4, healthStart: 'd10', healthAsterisk: false,
    maxAbilities: 3, maxAbilityLevel: 4,
    skillDiceHint: 'Leader: pick 4 skills to start at 3d10, the other 2 at 2d8.',
    defaultStats: {
      brawl: { n: 3, d: 10 }, shoot: { n: 3, d: 10 }, might: { n: 3, d: 10 }, finesse: { n: 3, d: 10 },
      dodge: { n: 2, d: 8 }, cunning: { n: 2, d: 8 },
    },
  },
  Sidekick: {
    accent: '#16a34a', level: 3, healthStart: 'd8', healthAsterisk: false,
    maxAbilities: 2, maxAbilityLevel: 3,
    skillDiceHint: 'Sidekick: pick 3 skills to start at 3d8, the other 3 at 2d6.',
    defaultStats: {
      brawl: { n: 3, d: 8 }, shoot: { n: 3, d: 8 }, might: { n: 3, d: 8 },
      dodge: { n: 2, d: 6 }, cunning: { n: 2, d: 6 }, finesse: { n: 2, d: 6 },
    },
  },
  Ally: {
    accent: '#2563eb', level: 2, healthStart: 'd6', healthAsterisk: false,
    maxAbilities: 1, maxAbilityLevel: 2,
    skillDiceHint: 'Ally: all skills start at d6 — pick 2 skills at 2 dice, the other 4 at 1 die.',
    defaultStats: {
      brawl: { n: 2, d: 6 }, shoot: { n: 2, d: 6 },
      might: { n: 1, d: 6 }, finesse: { n: 1, d: 6 }, dodge: { n: 1, d: 6 }, cunning: { n: 1, d: 6 },
    },
  },
  Follower: {
    accent: '#000000', level: 1, healthStart: 'd6', healthAsterisk: true,
    maxAbilities: 1, maxAbilityLevel: 1,
    skillDiceHint: 'Follower: all skills start at 1d6.',
    defaultStats: {
      brawl: { n: 1, d: 6 }, shoot: { n: 1, d: 6 }, might: { n: 1, d: 6 },
      finesse: { n: 1, d: 6 }, dodge: { n: 1, d: 6 }, cunning: { n: 1, d: 6 },
    },
  },
  Villain:  { accent: '#dc2626' },
  Creature: { accent: '#9333ea' },
  Gang:     { accent: '#3f3f46', level: 2 },
  Custom:   { accent: '#84cc16' },
  // Associates (Core Rules p. 27-28) are non-character support cast — no
  // Level, Health, or Stats at all (see renderAssociateCard below, a
  // separate landscape renderer rather than a branch in renderCard). The
  // rulebook caps a character at 2 Associate Abilities per Associate; like
  // every other maxAbilities cap in this app that's an informational
  // warning only (see computeAbilityWarnings in app.js), not a hard block,
  // since some official Associate cards (e.g. Aleister's "Circle"/"Mentor")
  // use custom-named abilities outside the 15 official ones.
  Associate: { accent: '#92400e', maxAbilities: 2 },
  // Resource/"Asset" Card Types (Resources & Assets chapter, Core Rules p.
  // 93-100) — Contacts, Gear (Gadgets folded in, called out in their own
  // description text rather than a separate Card Type), Backup, and the
  // three Dominion-perk-gated tables (Minions, Cult, Gifts). These
  // represent one-scenario consumable resources, not persistent crew — no
  // Level, Stats, Health, or Abilities at all — so they get their own
  // simpler layout (renderAssetCard below) instead of a branch through
  // renderCard. isAsset marks all six for the renderAnyCard dispatcher and
  // for app.js's field-visibility logic (Card Designer shows an "Asset
  // Details" fieldset — Cost + Description — instead of Stats/Health/
  // Abilities/Flavor for these).
  Contacts: { accent: ASSET_ACCENT, isAsset: true },
  Gear:     { accent: ASSET_ACCENT, isAsset: true },
  Minions:  { accent: ASSET_ACCENT, isAsset: true },
  Cult:     { accent: ASSET_ACCENT, isAsset: true },
  Gifts:    { accent: ASSET_ACCENT, isAsset: true },
  // Backup (p. 97): temporary characters with the regular character layout.
  // Level/Health/Stats come from the chosen BACKUP_OPTIONS row (picked in the
  // Designer), not from fixed preset values. Bystanders (p. 91) are made from
  // the Level 2 rows.
  Backup: { accent: ASSET_ACCENT, level: 1, healthStart: 'd6', healthAsterisk: true, defaultStats: BACKUP_OPTIONS[0].stats },
};

// The optional top-right Card Type tag (the "include" checkbox beside Card
// Type in the Designer). Associate cards already print "ASSOCIATE:" in their
// header, and the six resource Asset types always print their tag (their
// only identifier), so the checkbox only applies to everything else.
function cardTypeTagIsOptional(cardType) {
  if (cardType === 'Associate') return false;
  return !TYPE_PRESETS[cardType]?.isAsset;
}

// Shared palette for both Classical variants (see THEMES.classical /
// classicalNoSkull below) — kept as one object so the two themes can never
// drift apart on anything except the skull watermark.
// Combat band (fixedTint below) recolored 2026-09-07 to a warmer, more
// saturated rust-terracotta than the original pale peach, per explicit
// user preference after an A/B preview against a wider ChatGPT-suggested
// palette swap — contrast against the near-black ink text stays
// comfortably above WCAG AA (6.18:1). Attributes (fixedTint2) was tried
// alongside it during that preview but deliberately left at its original
// value — only the Combat change was confirmed liked.
const CLASSICAL_BASE = {
  bgTop: '#e9cb9f', bgBottom: '#ddbb8a',
  textPrimary: '#241b13',
  textSecondary: '#332617',
  textMuted: 'rgba(36,27,19,0.6)',
  nameBarBg: 'rgba(36,27,19,0.05)',
  healthBarBg: '#bfab63',
  borderSubtle: 'rgba(36,27,19,0.22)',
  outerBorder: 'rgba(20,14,8,0.75)',
  outerBorderDashed: true,
  placeholderBg: '#e7c786',
  placeholderPattern: 'rgba(36,27,19,0.10)',
  placeholderText: 'rgba(36,27,19,0.45)',
  fixedTint: '#d9895a',
  fixedTint2: '#c1ac9c',
  // Down/Out pills sit on the health bar's own olive-khaki background
  // (healthBarBg above), so they need an opaque fill of their own — a
  // low-alpha tint (like the other themes use) barely shows up against
  // that background color, leaving Down/Out nearly unreadable. Match the
  // grey already used for the Might/Finesse/Cunning stat row (fixedTint2)
  // instead, with solid dark-ink border/text for contrast.
  downOutFill: '#c1ac9c',
  downOutBorder: 'rgba(36,27,19,0.45)',
  downOutText: '#241b13',
  cornerAccentAlpha: 0,
  // A plain cream/white badge fill was too bright against the aged-parchment
  // palette — it drew the eye away from the rest of the card. A bronze
  // medallion look (warm brown fill, dark ink ring, cream number) reads as
  // period-appropriate and still gives the level number strong contrast.
  badgeFill: '#8a5a34',
  badgeRing: '#3d2614',
  badgeText: '#f5e8cf',
};

// 'ivory' is a near-zero ink-coverage design (still just thin lines, small
// fills, and text — no solid backgrounds), warmed off pure white so a
// printed card doesn't read as a stark printer-paper white against the
// pulp-adventure art style. 'light' (pure white) stays available for
// anyone who wants the coolest, lightest-ink option. Classical (no skull)
// is the app's actual default now — see the Card Background dropdown in
// index.html — with ivory/light offered as lighter-ink alternatives.
// 'dark' is no longer offered in that dropdown (not practical to print),
// but its definition stays here so cards saved with it before this change
// keep rendering correctly.
//
// LIGHT_BASE is pulled out (rather than inlined under 'light' below) so
// 'sciFiBlue' / 'sciFiRed' / 'sciFiGreen' can reuse the exact same bright,
// minimal-ink background — requested as Star Wars-flavored Card Background
// options after an on-screen preview (Light background, Jedi blue vs.
// Imperial red accent); Green followed for mercenaries, matching the
// user's own crew-color scheme (Blue=Empire, Red=Rebels, Green=Mercenary).
// The three SciFi themes are visually identical to 'light'; what actually
// makes them their own dropdown entries is defaultAccentForCardType in
// app.js, which forces every character Card Type's accent to that fixed
// color the same way it forces Classical's accent to black, instead of
// each Card Type keeping its own default accent color.
const LIGHT_BASE = {
  bgTop: '#ffffff', bgBottom: '#fbfbfa',
  textPrimary: '#181c24',
  textSecondary: '#333a46',
  textMuted: 'rgba(24,28,36,0.45)',
  nameBarBg: 'rgba(24,28,36,0.025)',
  healthBarBg: 'rgba(24,28,36,0.035)',
  borderSubtle: 'rgba(24,28,36,0.12)',
  outerBorder: 'rgba(24,28,36,0.22)',
  placeholderBg: '#f1f3f6',
  placeholderPattern: 'rgba(24,28,36,0.06)',
  placeholderText: 'rgba(24,28,36,0.38)',
  tintAlpha: 0.11,
  tint2: 'rgba(24,28,36,0.045)',
  downOutFill: 'rgba(24,28,36,0.02)',
  downOutBorder: 'rgba(24,28,36,0.28)',
  downOutText: 'rgba(24,28,36,0.6)',
  cornerAccentAlpha: 0,
};

const THEMES = {
  // 'Modern' is its own layout (renderModernCard below): white header, die
  // icons beside the stats, outlined Health boxes. Low ink, made for home
  // printing. The keys here are what Associate and Asset cards, which keep
  // their own layouts, draw with.
  modern: { ...LIGHT_BASE, layout: 'modern' },
  // 'Case File' (renderCaseFileCard below): a typed dossier on cream paper.
  caseFile: { ...LIGHT_BASE, layout: 'caseFile', cardBg: '#f6f3ec' },
  ivory: {
    bgTop: '#fdfaf2', bgBottom: '#f8f2e6',
    textPrimary: '#181c24',
    textSecondary: '#333a46',
    textMuted: 'rgba(24,28,36,0.45)',
    nameBarBg: 'rgba(60,50,30,0.035)',
    healthBarBg: 'rgba(60,50,30,0.05)',
    borderSubtle: 'rgba(60,50,30,0.14)',
    outerBorder: 'rgba(50,42,26,0.24)',
    placeholderBg: '#f0ece0',
    placeholderPattern: 'rgba(60,50,30,0.07)',
    placeholderText: 'rgba(45,38,25,0.42)',
    tintAlpha: 0.11,
    tint2: 'rgba(24,28,36,0.045)',
    downOutFill: 'rgba(24,28,36,0.02)',
    downOutBorder: 'rgba(24,28,36,0.28)',
    downOutText: 'rgba(24,28,36,0.6)',
    cornerAccentAlpha: 0,
  },
  light: { ...LIGHT_BASE },
  sciFiBlue: { ...LIGHT_BASE },
  sciFiRed: { ...LIGHT_BASE },
  sciFiGreen: { ...LIGHT_BASE },
  dark: {
    bgTop: '#12161d', bgBottom: '#0b0e13',
    textPrimary: '#f4f6f8',
    textSecondary: '#d7dbe0',
    textMuted: 'rgba(255,255,255,0.45)',
    nameBarBg: 'rgba(255,255,255,0.03)',
    healthBarBg: 'rgba(255,255,255,0.04)',
    borderSubtle: 'rgba(255,255,255,0.08)',
    outerBorder: 'rgba(255,255,255,0.14)',
    placeholderBg: '#1a2029',
    placeholderPattern: 'rgba(255,255,255,0.035)',
    placeholderText: 'rgba(255,255,255,0.28)',
    tintAlpha: 0.17,
    tint2: 'rgba(148,163,184,0.10)',
    downOutFill: 'rgba(255,255,255,0.06)',
    downOutBorder: 'rgba(255,255,255,0.25)',
    downOutText: 'rgba(255,255,255,0.7)',
    cornerAccentAlpha: 0.10,
  },
  // 'Classical' matches the official Pulp Alley blank character card
  // template: aged parchment paper, terracotta/taupe stat bands, olive
  // health bar, dark typewriter-brown ink, and a dashed cut-guide border.
  // Colors sampled directly from that template (CLASSICAL_BASE above).
  // classicalNoSkull is the identical palette with the background skull
  // watermark switched off — kept as a separate theme key (rather than a
  // checkbox) so it's picked the same way as every other Card Background
  // option, and so existing saved cards with theme:'classical' keep
  // rendering exactly as before.
  classical: { ...CLASSICAL_BASE, skullWatermark: 'rgba(36,27,19,0.075)' },
  classicalNoSkull: { ...CLASSICAL_BASE },
  // 'Stone' is Classical's structure with a contemporary palette: the same
  // fixed two-band Stats treatment and solid-fill level badge, but the
  // aged-parchment ground, terracotta/taupe bands, olive health bar and
  // bronze medallion are all swapped for warm-neutral stone, muted clay
  // and flat charcoal. Picked from a side-by-side preview of three
  // candidate re-colorings (cool slate / warm stone / sage) as the one
  // that modernizes the card without reading clinical next to painted
  // miniatures. Ink coverage drops a lot versus Classical's solid tan
  // ground, so it prints lighter and with more text contrast; the trade is
  // that a near-white card has no visible edge on white cardstock, which
  // the Print Sheet's crop marks (cropMarks in roster.js) cover for sheets
  // but not for a card printed on its own.
  stone: {
    bgTop: '#fbfaf8', bgBottom: '#f1efeb',
    textPrimary: '#17181a',
    textSecondary: '#33353a',
    textMuted: 'rgba(23,24,26,0.55)',
    nameBarBg: 'rgba(23,24,26,0.04)',
    healthBarBg: '#e8e3da',
    borderSubtle: 'rgba(23,24,26,0.14)',
    placeholderBg: '#efece6',
    placeholderPattern: 'rgba(23,24,26,0.06)',
    placeholderText: 'rgba(23,24,26,0.38)',
    fixedTint: '#e3c3b2',
    fixedTint2: '#ece8e2',
    downOutFill: '#ece8e2',
    downOutBorder: 'rgba(23,24,26,0.42)',
    downOutText: '#17181a',
    badgeFill: '#262522',
    badgeRing: '#0d0d0c',
    cornerAccentAlpha: 0,
  },
  // 'Sci-Fi' is a Star Wars flavoured layout, not just a recolour: ice-blue
  // header with a diamond Level badge, a full-bleed portrait running to the
  // card edge beside one merged Stats panel, and slanted Health pills. Red
  // is the card's accent (Accent Color, red by default via app.js), steel
  // blue and navy are fixed structure colours. layout:'sciFi' switches
  // renderCard onto SCIFI_* geometry; every other key is the same set the
  // other themes carry, so Associate and Asset cards still render under it.
  sciFi: {
    layout: 'sciFi',
    bgTop: '#fdfefe', bgBottom: '#fdfefe',
    textPrimary: '#1e2a35',
    textSecondary: '#1e2a35',
    textMuted: 'rgba(30,42,53,0.55)',
    nameBarBg: 'rgba(0,0,0,0)',
    healthBarBg: '#dfe7f1',
    borderSubtle: 'rgba(34,56,90,0.25)',
    outerBorder: '#9db4c6',
    placeholderBg: '#e6eef4',
    placeholderPattern: 'rgba(79,115,145,0.12)',
    placeholderText: 'rgba(44,71,94,0.5)',
    tintAlpha: 0.11,
    tint2: '#eef1f3',
    fixedTint: '#dceaf3',
    fixedTint2: '#eef1f3',
    downOutFill: '#9fb0c6',
    downOutBorder: '#9fb0c6',
    downOutText: '#172338',
    cornerAccentAlpha: 0,
    sfHeadTop: '#e6f0f6',
    sfLine: '#4f7391',
    sfFootLine: '#22385a',
    sfName: '#2c475e',
    sfAbilName: '#2c475e',
  },
};

// Build a Health dice sequence from a starting die type, e.g. 'd10' -> ['d10','d8','d6']
function healthSequenceFrom(startDie) {
  const idx = DIE_ORDER.indexOf(startDie);
  if (idx === -1) return ['d6'];
  return DIE_ORDER.slice(idx); // e.g. 'd10' -> ['d10','d8','d6']
}

function hexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function shade(hex, percent) {
  const h = hex.replace('#', '');
  let r = parseInt(h.substring(0, 2), 16);
  let g = parseInt(h.substring(2, 4), 16);
  let b = parseInt(h.substring(4, 6), 16);
  r = Math.max(0, Math.min(255, Math.round(r + (percent < 0 ? r : 255 - r) * percent)));
  g = Math.max(0, Math.min(255, Math.round(g + (percent < 0 ? g : 255 - g) * percent)));
  b = Math.max(0, Math.min(255, Math.round(b + (percent < 0 ? b : 255 - b) * percent)));
  return `rgb(${r},${g},${b})`;
}

function roundedRectPath(ctx, x, y, w, h, r) {
  const rr = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
  ctx.beginPath();
  ctx.moveTo(x + rr.tl, y);
  ctx.lineTo(x + w - rr.tr, y);
  ctx.arcTo(x + w, y, x + w, y + rr.tr, rr.tr);
  ctx.lineTo(x + w, y + h - rr.br);
  ctx.arcTo(x + w, y + h, x + w - rr.br, y + h, rr.br);
  ctx.lineTo(x + rr.bl, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr.bl, rr.bl);
  ctx.lineTo(x, y + rr.tl);
  ctx.arcTo(x, y, x + rr.tl, y, rr.tl);
  ctx.closePath();
}

// Wrap text to a max width, returns array of lines
function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Tokenize one paragraph of Asset card description text into words,
// flagging only its own leading "label" word as bold — e.g. "Gadget." /
// "BOOM:" / "Mishap:" / "Health:" / "Mindgame:" — a short word immediately
// followed by "." or ":" at the very start of the paragraph. Per explicit
// user feedback, the label should stand out as a tag for the clause that
// follows it, but the effect text itself — including any later repeat of
// that same word elsewhere in the paragraph (e.g. "the Gadget does not
// function" inside the Mishap note) — must stay regular weight. Since
// resourceCardsData.js already writes each distinct clause (Gadget tag,
// BOOM effect, Mishap rule, Health/Skills line, etc.) as its own
// \n\n-separated paragraph, "first word of the paragraph" is exactly the
// label.
function tokenizeRichText(text) {
  return text.split(/\s+/).filter(Boolean).map((word, i) => ({
    text: word,
    bold: i === 0 && /^[A-Za-z][A-Za-z'-]*[.:]$/.test(word),
  }));
}

// Like wrapLines, but for an array of { text, bold } word tokens (see
// tokenizeRichText above) — measures each word in its own font (bold vs
// normal) so a line mixing both weights still wraps at the right point.
// Returns an array of lines, each itself an array of word tokens.
function wrapRichLine(ctx, tokens, maxWidth, normalFont, boldFont) {
  ctx.font = normalFont;
  const spaceWidth = ctx.measureText(' ').width;
  const lines = [];
  let cur = [];
  let curWidth = 0;
  for (const tok of tokens) {
    ctx.font = tok.bold ? boldFont : normalFont;
    const w = ctx.measureText(tok.text).width;
    const addWidth = cur.length ? spaceWidth + w : w;
    if (curWidth + addWidth > maxWidth && cur.length) {
      lines.push(cur);
      cur = [tok];
      curWidth = w;
    } else {
      cur.push(tok);
      curWidth += addWidth;
    }
  }
  if (cur.length) lines.push(cur);
  return lines;
}

// ---- Sci-Fi layout helpers ----
// Ability names print in Rajdhani caps, so lines are wrapped word by word with
// each word measured in its own font (and letter spacing) instead of wrapLines.
function sfFont(ctx, bold, fs) {
  ctx.font = bold ? `700 ${Math.round(fs * 1.09 * 10) / 10}px Rajdhani, Inter, sans-serif` : `400 ${fs}px Inter, sans-serif`;
  ctx.letterSpacing = bold ? '1px' : '0px';
}
function buildSciFiBlocks(ctx, abilities, fs, maxWidth) {
  sfFont(ctx, false, fs);
  const spaceW = ctx.measureText(' ').width;
  let totalLines = 0;
  const out = abilities.map(a => {
    const words = [];
    if (a.name) {
      (a.name + (a.text ? ':' : '')).toUpperCase().split(/\s+/).filter(Boolean).forEach(t => words.push({ text: t, bold: true }));
    }
    (a.text || '').split(/\s+/).filter(Boolean).forEach(t => words.push({ text: t, bold: false }));
    const lines = [];
    let cur = [], curW = 0;
    for (const w of words) {
      sfFont(ctx, w.bold, fs);
      w.w = ctx.measureText(w.text).width;
      const add = cur.length ? spaceW + w.w : w.w;
      if (curW + add > maxWidth && cur.length) { lines.push(cur); cur = [w]; curW = w.w; }
      else { cur.push(w); curW += add; }
    }
    if (cur.length) lines.push(cur);
    totalLines += lines.length;
    return { lines, spaceW };
  });
  ctx.letterSpacing = '0px';
  return { out, totalLines };
}
function drawSciFiAbilities(ctx, blocks, fs, lineHeight, left, top, T) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let y = top + fs;
  for (const block of blocks) {
    for (const line of block.lines) {
      let x = left;
      for (const w of line) {
        sfFont(ctx, w.bold, fs);
        ctx.fillStyle = w.bold ? T.sfAbilName : T.textSecondary;
        ctx.fillText(w.text, x, y);
        x += w.w + block.spaceW;
      }
      y += lineHeight;
    }
    y += 8;
  }
  ctx.letterSpacing = '0px';
}
// Diamond Level badge: a rounded square turned 45 degrees, filled with the
// card's accent, with the Level in white.
function drawSciFiBadge(ctx, data, accent) {
  const cx = 85, cy = 46, side = 54.6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  roundedRectPath(ctx, -side / 2, -side / 2, side, side, 9.8);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.restore();
  const text = String(data.level ?? '');
  ctx.font = '700 40px Rajdhani, Inter, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(text);
  ctx.fillText(text, cx, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}
// One merged Stats panel: the two three-row groups on their own fills, a 3px
// steel line between them, a steel line down its left edge, and a steel line
// closing the portrait and the panel along the bottom.
function drawSciFiStats(ctx, data, S, P, accent, T, statsFontSize) {
  const rows = [
    ['Brawl', data.stats?.brawl], ['Shoot', data.stats?.shoot], ['Dodge', data.stats?.dodge],
    ['Might', data.stats?.might], ['Finesse', data.stats?.finesse], ['Cunning', data.stats?.cunning],
  ];
  const lineW = 3;
  const x0 = S.x + lineW, w = S.w - lineW;
  const y0 = S.y, y1 = S.y + S.h - lineW;
  const g1H = Math.round((y1 - y0 - lineW) / 2) + 1;
  const g2Y = y0 + g1H + lineW;
  ctx.fillStyle = T.fixedTint;
  ctx.fillRect(x0, y0, w, g1H);
  ctx.fillStyle = T.fixedTint2;
  ctx.fillRect(x0, g2Y, w, y1 - g2Y);
  ctx.fillStyle = T.sfLine;
  ctx.fillRect(x0, y0 + g1H, w, lineW);
  ctx.fillRect(S.x, S.y, lineW, S.h);
  ctx.fillRect(0, y1, CARD_W, lineW);

  const sfDieStr = (val) => !val ? '\u2014' : (val.n === 0 && val.d === 0) ? '\u2013D\u2013' : `${val.n} D ${val.d}`;
  const pad = 14;
  let fs = statsFontSize + 2;
  const fits = (f) => rows.every(([label, val]) => {
    ctx.font = `600 ${f}px Rajdhani, Inter, sans-serif`;
    ctx.letterSpacing = '1px';
    const lw = ctx.measureText(label.toUpperCase()).width;
    ctx.font = `700 ${f}px Rajdhani, Inter, sans-serif`;
    return lw + ctx.measureText(sfDieStr(val)).width + 16 <= w - pad * 2;
  });
  while (fs > 18 && !fits(fs)) fs -= 1;
  const rowH1 = g1H / 3, rowH2 = (y1 - g2Y) / 3;
  rows.forEach(([label, val], i) => {
    const cy = i < 3 ? y0 + rowH1 * (i + 0.5) : g2Y + rowH2 * (i - 3 + 0.5);
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${fs}px Rajdhani, Inter, sans-serif`;
    ctx.letterSpacing = '1px';
    ctx.fillStyle = T.textPrimary;
    ctx.textAlign = 'left';
    ctx.fillText(label.toUpperCase(), x0 + pad, cy + 2);
    ctx.font = `700 ${fs}px Rajdhani, Inter, sans-serif`;
    ctx.fillStyle = accent;
    ctx.textAlign = 'right';
    ctx.fillText(sfDieStr(val), x0 + w - pad, cy + 2);
  });
  ctx.letterSpacing = '0px';
}

// Faint stylized skull watermark, echoing the official card template's
// background motif. Drawn as one flat silhouette with the eyes/nose
// punched out via destination-out compositing.
function drawSkullWatermark(ctx, cx, cy, w, color) {
  const s = w / 200;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-70, -15);
  ctx.bezierCurveTo(-70, -95, 70, -95, 70, -15);
  ctx.lineTo(66, 28);
  ctx.bezierCurveTo(66, 52, 52, 58, 40, 58);
  ctx.lineTo(40, 80);
  ctx.lineTo(24, 80);
  ctx.lineTo(24, 58);
  ctx.lineTo(9, 58);
  ctx.lineTo(9, 80);
  ctx.lineTo(-9, 80);
  ctx.lineTo(-9, 58);
  ctx.lineTo(-24, 58);
  ctx.lineTo(-24, 80);
  ctx.lineTo(-40, 80);
  ctx.lineTo(-40, 58);
  ctx.bezierCurveTo(-52, 58, -66, 52, -66, 28);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.ellipse(-30, -10, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(30, -10, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(-11, 26);
  ctx.lineTo(11, 26);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}

const NAME_BAR_H = 118;

// Portrait now runs flush to the card's own left edge (x:0) instead of
// stopping at the Abilities text's left inset — the 28px margin it used to
// leave there just sat empty as unused background, so its width grew by
// that same 28px to fill it, while its right edge stays exactly where it
// was: flush to the Stats table's left edge (no gap). Portrait and Stats
// both start at y:NAME_BAR_H (not 14px below it) so they sit immediately
// under the name bar's accent stripe with no gap — that gap used to just
// be empty background too. Stats itself runs flush to the card's right
// edge (background fill included) instead of stopping short of it, and
// starts further right than before — tightening the label-to-dice-value
// gap inside each row — which hands the reclaimed width to the portrait.
const PORTRAIT = { x: 0, y: NAME_BAR_H, w: 440, h: 430 };
const STATS = { x: 440, y: NAME_BAR_H, w: CARD_W - 440, h: 430 };
// Sci-Fi layout: shorter header, portrait runs to the card's left edge (inside
// the 2px outer border), and one merged Stats panel on the right. A 3px steel
// line closes both along y:478 (SCIFI_PORTRAIT.y + .h).
const SCIFI_NAME_BAR_H = 88;
const SCIFI_PORTRAIT = { x: 2, y: 88, w: 463, h: 390 };
const SCIFI_STATS = { x: 465, y: 88, w: 283, h: 393 };

// Associate cards (renderAssociateCard below) are landscape — a completely
// different canvas size from every other Card Type, which all stay
// portrait (CARD_W x CARD_H above). "Standard Playing Card" @300dpi
// rotated: 3.5in x 2.5in = 1050 x 750.
const ASSOC_CARD_W = 1050;
const ASSOC_CARD_H = 750;
// A single-line header ("Associate:" pinned left, the name centered in the
// space to its right, ahead of the portrait) rather than a two-line stack
// — stacking the name below the label left the whole top-center of the
// card empty above the portrait, wasting vertical room the Abilities text
// could otherwise use.
const ASSOCIATE_HEADER_H = 90;
// Top-aligned with the Abilities block (ASSOCIATE_HEADER_H + 24, same as
// abilTop below) per explicit user feedback — it previously sat lower,
// vertically centered on the card, which left a visible gap between the
// header's dotted underline and the top of the portrait that the first
// line of Abilities text didn't have. Right edge inset 40px from the
// card's own right edge.
const ASSOCIATE_PORTRAIT = { x: 640, y: ASSOCIATE_HEADER_H + 24, w: 370, h: 420 };
// The "ASSOCIATE:" label, the Associate's name, and the Abilities body text
// all share this one size by default, per explicit user feedback — the
// original mix (label fixed at 24px, name auto-shrinking from 40px, and
// Abilities defaulting to 33px) read as inconsistent and too small. 33
// doubles as the app's existing default Abilities size elsewhere (see
// `statsFontSize`/`picked` in renderCard), so this also keeps the Associate
// card's typography in step with every other card rather than inventing a
// new number. Each of the three still auto-shrinks independently below this
// when its own content genuinely doesn't fit (a long name, a lot of
// ability text) — they match in the common case, not by force.
const ASSOCIATE_TEXT_SIZE = 33;

// Asset cards (renderAssetCard below) reuse the standard portrait card size
// (CARD_W x CARD_H). The illustration box is square — like the character
// card's own Portrait (PORTRAIT above), per explicit user feedback that it
// should match rather than read as a wide banner — same width (412) and
// the same y as PORTRAIT.y, just centered horizontally since Asset cards
// have no Stats column to sit beside it.
const ASSET_PORTRAIT = { x: (CARD_W - 412) / 2, y: PORTRAIT.y, w: 412, h: 412 };

// Card-type-aware: Associate and Asset cards' portraits live at different
// positions/sizes than every other (character) Card Type's.
function getPortraitBox(cardType, theme) {
  if (cardType === 'Associate') return { ...ASSOCIATE_PORTRAIT };
  if (TYPE_PRESETS[cardType]?.isAsset) return { ...ASSET_PORTRAIT };
  if (THEMES[theme]?.layout === 'sciFi') return { ...SCIFI_PORTRAIT };
  if (THEMES[theme]?.layout === 'modern') return { ...MODERN_PORTRAIT };
  if (THEMES[theme]?.layout === 'caseFile') return { ...CASE_PHOTO };
  return { ...PORTRAIT };
}
function getThemeNames() { return Object.keys(THEMES); }

// Renders exactly the portion of `img` that's visible inside the portrait
// box at the given pan/zoom (`view`), onto a PORTRAIT.w x PORTRAIT.h
// canvas, and returns it as a PNG data URL. Uses the identical cover-fit +
// clamped-offset math as the portrait block in renderCard() below, so the
// result is pixel-for-pixel what that block would have drawn — just
// captured on its own, sized to only what's ever actually shown, instead
// of keeping the full (possibly much larger) uploaded photo around.
// Transparent areas (possible when `view.scale` is zoomed below 1) are
// left transparent, not filled — matching how the live render lets the
// card's own background gradient show through rather than baking one in.
function renderPortraitCrop(img, view, box) {
  box = box || PORTRAIT;
  const boxW = box.w, boxH = box.h;
  const c = document.createElement('canvas');
  c.width = boxW;
  c.height = boxH;
  const ctx = c.getContext('2d');
  const v = view || { scale: 1, offsetX: 0, offsetY: 0 };
  const coverScale = Math.max(boxW / img.width, boxH / img.height) * (v.scale || 1);
  const dw = img.width * coverScale;
  const dh = img.height * coverScale;
  const maxOffX = Math.max(0, (dw - boxW) / 2);
  const maxOffY = Math.max(0, (dh - boxH) / 2);
  const ox = Math.max(-maxOffX, Math.min(maxOffX, v.offsetX || 0));
  const oy = Math.max(-maxOffY, Math.min(maxOffY, v.offsetY || 0));
  const dx = (boxW - dw) / 2 + ox;
  const dy = (boxH - dh) / 2 + oy;
  ctx.drawImage(img, dx, dy, dw, dh);
  return c.toDataURL('image/png');
}

// Name shown for a card's type. A Gang card can be styled "Fireteam" (same
// rules, different label — see gangStyle in the Designer); every other type
// shows its own name.
function cardTypeLabel(cardType, gangStyle) {
  return (cardType === 'Gang' && gangStyle === 'Fireteam') ? 'Fireteam' : cardType;
}

// Top-right Card Type pill shared by renderCard and renderAssetCard. 27px label, pill height centered on the Name text's own
// vertical center (NAME_BAR_H/2+2). Returns the pill's left edge (x).
function drawCardTypeTag(ctx, cardType, accent, tint, barH = NAME_BAR_H) {
  const label = String(cardType).toUpperCase();
  ctx.font = '700 27px Rajdhani, Inter, sans-serif';
  const tw = ctx.measureText(label).width;
  const padX = 18, pillH = 40;
  const pillW = tw + padX * 2;
  const px = CARD_W - 24 - pillW, py = (barH / 2 + 2) - pillH / 2;
  roundedRectPath(ctx, px, py, pillW, pillH, pillH / 2);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 1);
  return px;
}

// ---------------- Modern layout ----------------
const MODERN_PORTRAIT = { x: 0, y: 90, w: 400, h: 432 };
const MODERN_INK = '#15191e';
const MODERN_RULE = 5;
const MODERN_HEALTH_Y = 976;
const MODERN_COND = '"Barlow Condensed", Rajdhani, sans-serif';
const MODERN_SEMI = '"Barlow Semi Condensed", Inter, sans-serif';

// Die icon, told apart by shape and fill so it survives a greyscale print:
// d6 outlined square, d8 outlined diamond, d10 solid diamond, d12 solid
// pentagon. (cx, cy) is the icon centre.
function drawModernDie(ctx, sides, cx, cy) {
  const solid = sides >= 10;
  const shapes = {
    6: [[8, 8], [52, 8], [52, 52], [8, 52]],
    10: [[30, 1], [58, 34], [30, 59], [2, 34]],
    12: [[30, 2], [58, 23], [47, 57], [13, 57], [2, 23]],
  };
  const pts = shapes[sides] || [[30, 4], [56, 30], [30, 56], [4, 30]];
  const s = 62 / 60;
  ctx.beginPath();
  pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + (x - 30) * s, cy + (y - 30) * s));
  ctx.closePath();
  ctx.fillStyle = solid ? MODERN_INK : '#ffffff';
  ctx.fill();
  if (!solid) {
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = MODERN_INK;
    ctx.stroke();
  }
  ctx.fillStyle = solid ? '#ffffff' : MODERN_INK;
  ctx.font = `700 33px ${MODERN_COND}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(sides), cx, cy + (sides === 10 || sides === 12 ? 4 : 1));
}

// Shrinks the font until `text` fits, then trims it with "..." at the floor.
function modernFitText(ctx, text, weight, size, floor, maxW, family = MODERN_COND) {
  let fs = size;
  ctx.font = `${weight} ${fs}px ${family}`;
  while (ctx.measureText(text).width > maxW && fs > floor) {
    fs -= 1;
    ctx.font = `${weight} ${fs}px ${family}`;
  }
  if (ctx.measureText(text).width <= maxW) return text;
  while (text.length > 1 && ctx.measureText(text + '...').width > maxW) text = text.slice(0, -1);
  return text.replace(/\s+$/, '') + '...';
}

// Word wrap for one ability: a bold name followed by regular text.
function modernWrapAbility(ctx, a, fs, maxW) {
  const name = a.name ? a.name + (a.text && !/[.:!?]$/.test(a.name) ? '.' : '') : '';
  const words = [
    ...name.split(/\s+/).filter(Boolean).map(w => ({ w, bold: true })),
    ...String(a.text || '').split(/\s+/).filter(Boolean).map(w => ({ w, bold: false })),
  ];
  const lines = [];
  let line = [], width = 0;
  words.forEach(word => {
    ctx.font = `${word.bold ? 700 : 400} ${fs}px ${MODERN_SEMI}`;
    const space = ctx.measureText(' ').width;
    const w = ctx.measureText(word.w).width;
    if (line.length && width + space + w > maxW) {
      lines.push(line);
      line = [];
      width = 0;
    }
    const x = line.length ? width + space : 0;
    line.push({ ...word, x });
    width = x + w;
  });
  if (line.length) lines.push(line);
  return lines;
}

// Cover-fits the portrait in box P with the user's pan and zoom. `lift`
// brightens it with a second 'lighter' pass (Safari ignores ctx.filter).
function modernDrawPortrait(ctx, data, P, lift) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(P.x, P.y, P.w, P.h);
  ctx.clip();
  if (data.portraitImg) {
    const img = data.portraitImg;
    const view = data.portraitView || { scale: 1, offsetX: 0, offsetY: 0 };
    const cover = Math.max(P.w / img.width, P.h / img.height) * (view.scale || 1);
    const dw = img.width * cover, dh = img.height * cover;
    const maxX = Math.max(0, (dw - P.w) / 2), maxY = Math.max(0, (dh - P.h) / 2);
    const ox = Math.max(-maxX, Math.min(maxX, view.offsetX || 0));
    const oy = Math.max(-maxY, Math.min(maxY, view.offsetY || 0));
    const dx = P.x + (P.w - dw) / 2 + ox, dy = P.y + (P.h - dh) / 2 + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
    if (lift) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = lift;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  } else {
    ctx.fillStyle = '#f1f3f6';
    ctx.fillRect(P.x, P.y, P.w, P.h);
    ctx.fillStyle = 'rgba(24,28,36,0.38)';
    ctx.font = `600 22px ${MODERN_SEMI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UPLOAD IMAGE', P.x + P.w / 2, P.y + P.h / 2);
  }
  ctx.restore();
}

// Draws the abilities from `top`, shrinking the text until they end above
// `bottom`. The picker's Medium (33) is 29px in this condensed face.
function modernDrawAbilities(ctx, data, o) {
  const abilities = (data.abilities || []).filter(a => a.name || a.text)
    .map(a => (o.colon && a.name ? { ...a, name: a.name.replace(/[.:]$/, '') + ':' } : a));
  let fs = (data.abilityFontSize || 33) - 4;
  let blocks, height;
  const layout = () => {
    blocks = abilities.map(a => modernWrapAbility(ctx, a, fs, o.width));
    height = blocks.reduce((n, b) => n + b.length * fs * 1.17, 0) + Math.max(0, blocks.length - 1) * o.gap;
  };
  layout();
  while (height > o.bottom - o.top && fs > 16) {
    fs -= 0.5;
    layout();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let y = o.top;
  blocks.forEach(lines => {
    const h = lines.length * fs * 1.17;
    if (o.bar) {
      ctx.fillStyle = o.bar;
      ctx.fillRect(28, y, 8, h);
    }
    lines.forEach((line, i) => line.forEach(word => {
      ctx.font = `${word.bold ? 700 : 400} ${fs}px ${MODERN_SEMI}`;
      ctx.fillStyle = word.bold && o.nameColor ? o.nameColor : o.ink;
      ctx.fillText(word.w, o.x + word.x, y + (i + 0.5) * fs * 1.17);
    }));
    y += h + o.gap;
  });
}

// Health box labels and whether the card is a Gang's model track.
function modernHealthBoxes(data) {
  const isGang = !!data.health?.isGang;
  const seq = data.health?.sequence?.length ? data.health.sequence : (isGang ? ['5', '4', '3'] : ['d6']);
  return (isGang || data.health?.asterisk) ? [...seq, 'OUT'] : [...seq, 'DOWN', 'OUT'];
}

// Every character Card Type under the Modern theme. Same data as renderCard.
function renderModernCard(ctx, data, accent) {
  const P = MODERN_PORTRAIT;
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Header: rule, Level block, Name, Card Type and Affiliation.
  ctx.fillStyle = MODERN_INK;
  ctx.fillRect(0, P.y - MODERN_RULE, CARD_W, MODERN_RULE);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, P.y, P.y);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 58px ${MODERN_COND}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(data.level ?? ''), 45, 48);

  ctx.textAlign = 'left';
  ctx.fillStyle = MODERN_INK;
  const name = modernFitText(ctx, (data.name || 'Unnamed Character').toUpperCase(), 700, 44, 24, CARD_W - 130);
  ctx.fillText(name, 110, 34);
  ctx.letterSpacing = '3px';
  ctx.fillStyle = '#4b515a';
  const sub = [cardTypeLabel(data.cardType || '', data.gangStyle), data.affiliation]
    .filter(Boolean).join(' / ').toUpperCase();
  const subText = modernFitText(ctx, sub, 600, 19, 14, CARD_W - 130);
  ctx.fillText(subText, 110, 70);
  ctx.letterSpacing = '0px';

  // Portrait, lifted 15% so dark art does not print muddy.
  modernDrawPortrait(ctx, data, P, 0.15);
  if (data.portraitImg && data.portraitFrame) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.strokeRect(P.x + 1.5, P.y + 1.5, P.w - 3, P.h - 3);
  }

  // Stats: six equal rows exactly as tall as the portrait.
  const rows = ['brawl', 'shoot', 'dodge', 'might', 'finesse', 'cunning'];
  const rowH = P.h / rows.length;
  rows.forEach((key, i) => {
    const top = P.y + i * rowH, mid = top + rowH / 2;
    if (i < rows.length - 1) {
      const th = i === 2 ? MODERN_RULE : 2;
      ctx.fillStyle = i === 2 ? MODERN_INK : '#d5d9de';
      ctx.fillRect(P.w, top + rowH - th, CARD_W - P.w, th);
    }
    ctx.fillStyle = MODERN_INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `600 33px ${MODERN_SEMI}`;
    ctx.fillText(key[0].toUpperCase() + key.slice(1), P.w + 22, mid);
    const val = data.stats?.[key];
    ctx.textAlign = 'right';
    ctx.font = `700 48px ${MODERN_COND}`;
    if (!val || (!val.n && !val.d)) {
      ctx.fillText('–', CARD_W - 30, mid);
      return;
    }
    ctx.fillText(`${val.n}×`, CARD_W - 86, mid + 2);
    drawModernDie(ctx, val.d, CARD_W - 49, mid);
  });
  ctx.fillStyle = MODERN_INK;
  ctx.fillRect(0, P.y + P.h, CARD_W, MODERN_RULE);

  // Bottom-up: Quote, then the Gang reminder, then Abilities in what is left.
  const textX = 50, textW = 672;
  let bottom = MODERN_HEALTH_Y - 14;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  if (data.quote) {
    ctx.font = `italic 400 24px ${MODERN_SEMI}`;
    ctx.fillStyle = '#5a6069';
    const lines = wrapLines(ctx, `"${data.quote}"`, 694);
    lines.forEach((l, i) => ctx.fillText(l, CARD_W / 2, bottom - (lines.length - 1 - i) * 29));
    bottom -= lines.length * 29 + 8;
  }
  if (data.cardType === 'Gang') {
    ctx.font = `600 24px ${MODERN_SEMI}`;
    ctx.fillStyle = accent;
    ctx.fillText('Brawl/Shoot/Might: 1d6 per 2 models (round up).', CARD_W / 2, bottom);
    bottom -= 37;
  }

  modernDrawAbilities(ctx, data, {
    top: P.y + P.h + 20, bottom, x: textX, width: textW, gap: 12, ink: MODERN_INK, bar: accent,
  });

  // Health: outlined boxes, only Out filled.
  ctx.fillStyle = '#d5d9de';
  ctx.fillRect(0, MODERN_HEALTH_Y, CARD_W, 2);
  const boxes = modernHealthBoxes(data);
  const gap = 6, boxW = (CARD_W - 40 - gap * (boxes.length - 1)) / boxes.length;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 30px ${MODERN_COND}`;
  boxes.forEach((label, i) => {
    const x = 20 + i * (boxW + gap), by = MODERN_HEALTH_Y + 12;
    if (label === 'OUT') {
      ctx.fillStyle = accent;
      ctx.fillRect(x, by, boxW, 50);
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = MODERN_INK;
      ctx.strokeRect(x + 1.5, by + 1.5, boxW - 3, 47);
      ctx.fillStyle = MODERN_INK;
    }
    ctx.fillText(label + (i === 0 && data.health?.asterisk ? '*' : ''), x + boxW / 2, by + 27);
  });
  ctx.restore();
}

// ---------------- Case File layout ----------------
const CASE_PHOTO = { x: 53, y: 173, w: 324, h: 394 };
const CASE_INK = '#1c1b19';
const CASE_RED = '#a8221b';
const CASE_PAPER = '#f6f3ec';
const CASE_TYPE = '"Courier Prime", "Courier New", monospace';

function renderCaseFileCard(ctx, data, accent) {
  const P = CASE_PHOTO;
  ctx.save();
  ctx.fillStyle = CASE_PAPER;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Folder tab: the set on the left, the Affiliation on the right.
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(0, 0, CARD_W, 44);
  ctx.fillStyle = CASE_INK;
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '3px';
  const file = data.collection ? `FILE: ${String(data.collection).toUpperCase()}` : 'CASE FILE';
  ctx.textAlign = 'left';
  ctx.fillText(modernFitText(ctx, file, 700, 20, 15, 330, CASE_TYPE), 36, 23);
  if (data.affiliation) {
    ctx.textAlign = 'right';
    ctx.fillText(modernFitText(ctx, String(data.affiliation).toUpperCase(), 700, 20, 15, 330, CASE_TYPE), CARD_W - 33, 23);
  }
  ctx.letterSpacing = '0px';

  ctx.textAlign = 'left';
  ctx.fillText(modernFitText(ctx, data.name || 'Unnamed Character', 700, 56, 22, 678, CASE_TYPE), 36, 93);
  ctx.fillRect(36, 128, 678, 3);

  // Photo on a white mount, slightly askew.
  ctx.save();
  ctx.translate(215, 370);
  ctx.rotate(-1.5 * Math.PI / 180);
  ctx.translate(-215, -370);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(40, 160, 350, 420);
  ctx.strokeStyle = '#cfc8b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(40.5, 160.5, 349, 419);
  modernDrawPortrait(ctx, data, P, 0);
  if (data.portraitImg && data.portraitFrame) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.strokeRect(P.x + 1.5, P.y + 1.5, P.w - 3, P.h - 3);
  }
  ctx.restore();

  // Rubber stamp over the foot of the photo: Card Type and Level.
  const stamp = [cardTypeLabel(data.cardType || '', data.gangStyle), data.level]
    .filter(v => v !== '' && v !== undefined && v !== null).join(' · ').toUpperCase();
  ctx.save();
  ctx.letterSpacing = '2px';
  const stampText = modernFitText(ctx, stamp, 700, 30, 18, 310, CASE_TYPE);
  const sw = ctx.measureText(stampText).width + 36;
  ctx.translate(52 + sw / 2, 564);
  ctx.rotate(-7 * Math.PI / 180);
  ctx.fillStyle = CASE_PAPER;
  ctx.fillRect(-sw / 2, -24, sw, 48);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(-sw / 2 + 2, -22, sw - 4, 44);
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.fillText(stampText, 1, 1);
  ctx.restore();

  // Stats column.
  const rows = ['brawl', 'shoot', 'dodge', 'might', 'finesse', 'cunning'];
  rows.forEach((key, i) => {
    const top = 150 + i * 68, mid = top + 33;
    if (i === 2) {
      ctx.fillStyle = CASE_INK;
      ctx.fillRect(420, top + 65, 294, 3);
    } else if (i < 5) {
      ctx.fillStyle = '#8d877a';
      for (let x = 420; x < 714; x += 6) ctx.fillRect(x, top + 66, 2, 2);
    }
    ctx.fillStyle = CASE_INK;
    ctx.textAlign = 'left';
    ctx.font = `400 32px ${MODERN_SEMI}`;
    ctx.fillText(key[0].toUpperCase() + key.slice(1), 420, mid);
    const val = data.stats?.[key];
    ctx.textAlign = 'right';
    ctx.font = `700 36px ${CASE_TYPE}`;
    ctx.fillText(val && (val.n || val.d) ? `${val.n}d${val.d}` : '–', 714, mid);
  });

  // Bottom-up: Quote, Gang reminder, then Abilities in what is left.
  let bottom = 946;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  if (data.quote) {
    ctx.font = `400 24px ${CASE_TYPE}`;
    ctx.fillStyle = '#55514a';
    const lines = wrapLines(ctx, `"${data.quote}"`, 678);
    lines.forEach((l, i) => ctx.fillText(l, CARD_W / 2, bottom - 8 - (lines.length - 1 - i) * 28));
    bottom -= lines.length * 28 + 16;
  }
  if (data.cardType === 'Gang') {
    ctx.font = `600 23px ${MODERN_SEMI}`;
    ctx.fillStyle = accent;
    ctx.fillText('Brawl/Shoot/Might: 1d6 per 2 models (round up).', CARD_W / 2, bottom - 8);
    bottom -= 36;
  }
  modernDrawAbilities(ctx, data, {
    top: 600, bottom, x: 36, width: 678, gap: 7, ink: CASE_INK, nameColor: accent, colon: true,
  });

  // Health line.
  ctx.fillStyle = CASE_INK;
  ctx.fillRect(36, 954, 678, 3);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const boxes = modernHealthBoxes(data).map((label, i) => {
    const text = label + (i === 0 && data.health?.asterisk ? '*' : '');
    ctx.font = `700 30px ${CASE_TYPE}`;
    const pad = label === 'DOWN' || label === 'OUT' ? 14 : 18;
    return { label, text, w: ctx.measureText(text).width + 2 * pad + 6 };
  });
  ctx.letterSpacing = '2px';
  ctx.font = `700 20px ${CASE_TYPE}`;
  const headW = ctx.measureText('HEALTH').width;
  ctx.textAlign = 'left';
  ctx.fillText('HEALTH', 36, 1000);
  ctx.letterSpacing = '0px';
  const free = (678 - headW - boxes.reduce((n, b) => n + b.w, 0)) / boxes.length;
  let x = 36 + headW + free;
  ctx.textAlign = 'center';
  ctx.font = `700 30px ${CASE_TYPE}`;
  boxes.forEach(b => {
    const color = b.label === 'OUT' ? accent : b.label === 'DOWN' ? '#55514a' : CASE_INK;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.setLineDash(b.label === 'DOWN' ? [9, 6] : []);
    ctx.strokeRect(x + 1.5, 974.5, b.w - 3, 51);
    ctx.fillStyle = b.label === 'DOWN' ? CASE_INK : color;
    ctx.fillText(b.text, x + b.w / 2, 1001);
    x += b.w + free;
  });
  ctx.restore();
}

// data: {
//   name, level, cardType, accentColor, theme: 'light'|'dark',
//   stats: {brawl:{n,d}, shoot:{n,d}, dodge:{n,d}, might:{n,d}, finesse:{n,d}, cunning:{n,d}},
//   abilities: [{name, text}],
//   quote,
//   health: {sequence:['d10','d8','d6'], asterisk:false},
//   portraitImg: HTMLImageElement|null,
//   portraitView: {scale, offsetX, offsetY}  // pixel offsets in canvas space
// }
function renderCard(canvas, data, opts = {}) {
  const ctx = canvas.getContext('2d');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  ctx.clearRect(0, 0, CARD_W, CARD_H);

  const preset = TYPE_PRESETS[data.cardType] || TYPE_PRESETS.Custom;
  const accent = data.accentColor || preset.accent;
  const T = THEMES[data.theme] || THEMES.ivory;
  if (T.layout === 'modern') return renderModernCard(ctx, data, accent);
  if (T.layout === 'caseFile') return renderCaseFileCard(ctx, data, accent);
  const SF = T.layout === 'sciFi';
  const NB = SF ? SCIFI_NAME_BAR_H : NAME_BAR_H;
  const P = SF ? SCIFI_PORTRAIT : PORTRAIT;
  const S = SF ? SCIFI_STATS : STATS;
  // Classical uses the official template's fixed terracotta/taupe bands
  // instead of accent-tinted ones; light/dark tint the stat rows with the
  // chosen accent color.
  const tint = T.fixedTint || hexToRgba(accent, T.tintAlpha);
  const tint2 = T.fixedTint2 || T.tint2;

  ctx.save();
  roundedRectPath(ctx, 0, 0, CARD_W, CARD_H, CARD_RADIUS);
  ctx.clip();

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, T.bgTop);
  bg.addColorStop(1, T.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // subtle corner accent (modern touch, minimal ink)
  ctx.save();
  ctx.globalAlpha = T.cornerAccentAlpha;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(CARD_W - 10 - i * 18, 0);
    ctx.lineTo(CARD_W, 10 + i * 18);
    ctx.stroke();
  }
  ctx.restore();

  // ---- Name bar ----
  if (SF) {
    const hg = ctx.createLinearGradient(0, 0, 0, NB - 3);
    hg.addColorStop(0, T.sfHeadTop);
    hg.addColorStop(1, T.bgTop);
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, CARD_W, NB - 3);
    ctx.fillStyle = T.sfLine;
    ctx.fillRect(0, NB - 3, CARD_W, 3);
  } else {
    ctx.fillStyle = T.nameBarBg;
    ctx.fillRect(0, 0, CARD_W, NB);
    ctx.fillStyle = accent;
    ctx.fillRect(0, NB - 4, CARD_W, 4);
  }

  // Level badge — PREVIEW ONLY, not yet committed: three-color medallion
  // (outer ring / colored band / white center) per explicit user request,
  // matching the look of the official printed Pulp Alley cards. Ring and
  // band keep the theme's existing colors (T.badgeRing/T.badgeFill, same
  // as before); only the inner white circle + black digit are new.
  if (SF) {
    drawSciFiBadge(ctx, data, accent);
  } else {
  const badgeCx = 85, badgeCy = 59, badgeR = 38, badgeInnerR = 27;
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = T.badgeFill || accent;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = T.badgeRing || shade(accent, -0.3);
  ctx.stroke();
  // Inner white circle + black digit — always black-on-white regardless of
  // theme, so the number stays legible even under Classical's bronze badge.
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeInnerR, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#000000';
  const levelText = String(data.level ?? '');
  // 56px — sized up twice per explicit user feedback that the number
  // needed to stand out more. Confirmed safe at a flat size with no
  // fallback needed: the Level field is a 0-4 dropdown (one digit,
  // always), and per explicit user confirmation, older saved cards are
  // single-digit too — there's no real two-digit case to size around here.
  // Checked empirically against the 27px-radius white circle: the widest
  // single digit reaches ~24px from center at this size, a safe ~3px
  // margin — 60px+ starts crowding the edge.
  const levelFontSize = 56;
  ctx.font = `700 ${levelFontSize}px Rajdhani, Inter, sans-serif`;
  ctx.textAlign = 'center';
  // Precise vertical centering instead of a guessed offset: canvas's
  // 'middle' baseline centers the font's em-box, not the digit's own
  // visible shape, and these digits render with ~0 descent (nothing below
  // the baseline) — so 'middle' consistently sits the glyph too high, per
  // the reported "a bit off up" look. Measuring the glyph's own ascent/
  // descent and solving for the baseline that actually centers it fixes
  // this regardless of font size or which digit is drawn.
  const levelMetrics = ctx.measureText(levelText);
  ctx.textBaseline = 'alphabetic';
  const levelBaselineY = badgeCy + (levelMetrics.actualBoundingBoxAscent - levelMetrics.actualBoundingBoxDescent) / 2;
  ctx.fillText(levelText, badgeCx, levelBaselineY);
  }

  // Card Type tag (top-right pill, e.g. "LEADER") — opt-in via the
  // "include" checkbox beside Card Type in the Designer (data.showCardType,
  // off by default). Same pill the card used to always carry: label width
  // measured from the real text, height centered on the Name's own
  // vertical center. Returns the pill's left edge so the Name below can
  // keep clear of it.
  let tagLeft = CARD_W;
  if (data.showCardType && data.cardType) {
    tagLeft = drawCardTypeTag(ctx, cardTypeLabel(data.cardType, data.gangStyle), accent, tint, NB);
  }

  // Name text (auto-shrink to fit), centered on the card's own true
  // horizontal center (CARD_W/2) — per explicit user feedback that it
  // should be centered relative to the card, not just centered in
  // whatever space happened to be left of the badge (which, since the
  // badge sits off to the left, pulled the visual center noticeably right
  // of CARD_W/2). nameMaxW is kept symmetric around that center — capped
  // by the tighter, left-hand distance out to the badge's clearance
  // boundary (nameLeft, the same clearance the old left-aligned version
  // always used) — so a long name can never extend left under the badge,
  // even though there's more open room on the right. With the Card Type
  // tag on, the right side is the tighter one, so the same symmetric rule
  // narrows the Name to stay clear of the pill.
  {
    const nameLeft = SF ? 140 : 150;
    // Sci-Fi: true card centre too. Canvas letterSpacing adds 4px after the
    // last glyph as well, so shift 2px right to keep the glyphs optically centred.
    const nameCenterX = CARD_W / 2;
    const nameDrawX = SF ? nameCenterX + 2 : nameCenterX;
    const nameMaxW = 2 * Math.min(nameCenterX - nameLeft, tagLeft - 16 - nameCenterX);
    let fontSize = SF ? 52 : 42;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let name = data.name || 'Unnamed Character';
    if (SF) { name = name.toUpperCase(); ctx.letterSpacing = '4px'; }
    do {
      ctx.font = `700 ${fontSize}px Rajdhani, Inter, sans-serif`;
      if (ctx.measureText(name).width <= nameMaxW || fontSize <= 22) break;
      fontSize -= 2;
    } while (true);
    // If still too wide at minimum size, truncate with an ellipsis rather than
    // letting canvas squash the text horizontally.
    if (ctx.measureText(name).width > nameMaxW) {
      while (name.length > 1 && ctx.measureText(name + '...').width > nameMaxW) {
        name = name.slice(0, -1);
      }
      name = name.replace(/\s+$/, '') + '...';
    }
    ctx.fillStyle = SF ? T.sfName : T.textPrimary;
    ctx.fillText(name, nameDrawX, NB / 2 + 2);
    ctx.letterSpacing = '0px';
  }

  // ---- Portrait ----
  // Image Frame (data.portraitFrame, OFF by default): ON reproduces the
  // original look — an accent-tinted fill behind any transparent areas of
  // the upload, plus a 3px accent border around the whole box. OFF instead
  // fills transparent areas with the card's own background gradient (the
  // same `bg` gradient painted for the whole card above) so a
  // transparent-background PNG blends directly into the card instead of
  // sitting inside a visibly tinted box, and skips the border entirely so
  // the portrait gets the full box. At the default Zoom (1x, the tightest
  // "just covers the box" size) a fully opaque upload covers this fill
  // completely either way, so it only shows through actual transparency —
  // but Zoom can also go below 1x (view.scale below) to shrink the image
  // and show more of it, in which case this same fill shows as visible
  // padding around an otherwise-opaque image too, not just through
  // transparency.
  const showFrame = !!data.portraitFrame;
  // Square corners (radius 0) to match the Stats box beside it — the two
  // sit flush together, and rounded portrait corners next to Stats'
  // square ones used to look mismatched.
  roundedRectPath(ctx, P.x, P.y, P.w, P.h, 0);
  ctx.save();
  ctx.clip();
  if (data.portraitImg) {
    ctx.fillStyle = showFrame ? tint : bg;
  } else {
    ctx.fillStyle = T.placeholderBg;
  }
  ctx.fillRect(P.x, P.y, P.w, P.h);

  if (data.portraitImg) {
    const img = data.portraitImg;
    const view = data.portraitView || { scale: 1, offsetX: 0, offsetY: 0 };
    const boxW = P.w, boxH = P.h;
    const coverScale = Math.max(boxW / img.width, boxH / img.height) * (view.scale || 1);
    const dw = img.width * coverScale;
    const dh = img.height * coverScale;
    const maxOffX = Math.max(0, (dw - boxW) / 2);
    const maxOffY = Math.max(0, (dh - boxH) / 2);
    const ox = Math.max(-maxOffX, Math.min(maxOffX, view.offsetX || 0));
    const oy = Math.max(-maxOffY, Math.min(maxOffY, view.offsetY || 0));
    const dx = P.x + (boxW - dw) / 2 + ox;
    const dy = P.y + (boxH - dh) / 2 + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    // placeholder pattern
    for (let i = -P.h; i < P.w; i += 24) {
      ctx.beginPath();
      ctx.moveTo(P.x + i, P.y);
      ctx.lineTo(P.x + i + P.h, P.y + P.h);
      ctx.lineWidth = 10;
      ctx.strokeStyle = T.placeholderPattern;
      ctx.stroke();
    }
    ctx.fillStyle = T.placeholderText;
    ctx.font = '600 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UPLOAD', P.x + P.w / 2, P.y + P.h / 2 - 14);
    ctx.fillText('IMAGE', P.x + P.w / 2, P.y + P.h / 2 + 14);
  }
  ctx.restore();
  if (showFrame) {
    // Square corners, matching the clip path above.
    roundedRectPath(ctx, P.x, P.y, P.w, P.h, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.stroke();
  }

  // ---- Abilities geometry + auto-fit font size ----
  const isGang = data.cardType === 'Gang';
  const abilTop = P.y + P.h + (SF ? 20 : 22);
  const abilLeft = SF ? 34 : 28;
  const abilRight = CARD_W - (SF ? 32 : 28);
  const abilMaxWidth = abilRight - abilLeft;
  const healthBarH = 78;

  // Gang cards print a reminder of the Gang skill-dice rule at the very
  // bottom of the card, just above the Health bar — a player reading the
  // card at the table has no other way to remember that Brawl/Shoot/Might
  // scale with the gang's current model count (Dodge/Cunning/Finesse stay
  // a flat 1d6 regardless). Sized and measured here (rather than down by
  // the Health bar itself) so the Abilities/Quote auto-fit above can
  // reserve exactly the space it needs, the same way Quote already does.
  // "in the gang" dropped and the weight dropped from bold to regular per
  // explicit user feedback — the full phrase wrapped to 2 bold lines that
  // rendered poorly on a printed card; trimmed down it fits on one line.
  const gangNoteFontSize = 24;
  const gangNoteLineHeight = 29;
  const gangNoteText = 'Brawl/Shoot/Might: 1d6 per 2 models (round up).';
  let gangNoteLines = [];
  let gangNoteReserve = 0;
  if (isGang) {
    ctx.font = `400 ${gangNoteFontSize}px Inter, sans-serif`;
    gangNoteLines = wrapLines(ctx, gangNoteText, abilMaxWidth);
    gangNoteReserve = gangNoteLines.length * gangNoteLineHeight + 10;
  }

  const abilBottom = CARD_H - healthBarH - (data.quote ? 72 : 14) - gangNoteReserve;

  const abilities = (data.abilities || []).filter(a => a.name || a.text);
  // Stats (labels + dice values) always render at exactly the picked
  // Ability Text Size — Stats has its own fixed row height (S.h / 6 ≈
  // 71.7px) that comfortably fits any of the four presets (29-42px), so it
  // never needs to shrink and stays a plain, predictable size no matter
  // how long the Abilities text is. Only the Abilities block below
  // auto-fits its own separate space.
  const statsFontSize = data.abilityFontSize || 33;
  let abilFontSize = statsFontSize;
  let lineHeight;
  if (abilities.length) {
    const buildBlocks = (fs) => {
      if (SF) return buildSciFiBlocks(ctx, abilities, fs, abilMaxWidth);
      ctx.font = `400 ${fs}px Inter, sans-serif`;
      let totalLines = 0;
      const out = abilities.map(a => {
        const nameStr = a.name ? a.name + (a.text ? ': ' : '') : '';
        const full = nameStr + (a.text || '');
        const lines = wrapLines(ctx, full, abilMaxWidth);
        totalLines += lines.length;
        return { nameStr, text: a.text || '', lines };
      });
      return { out, totalLines };
    };
    const available = abilBottom - abilTop;
    const fitsAt = (fs) => {
      const r = buildBlocks(fs);
      const height = r.totalLines * (fs * 1.28) + (abilities.length - 1) * 10;
      return { out: r.out, fits: height <= available };
    };

    var res = fitsAt(abilFontSize);
    // Coarse pass: whole-pixel steps down until it fits, or the
    // print-legibility floor (16px).
    while (!res.fits && abilFontSize > 16) {
      abilFontSize -= 1;
      res = fitsAt(abilFontSize);
    }
    // Fine pass: line-wrapping only reflows text at specific pixel-width
    // thresholds, so the whole-pixel search above can overshoot — dropping
    // one more pixel can drop an entire wrapped line, leaving up to a full
    // line's worth of the Abilities box empty even though a slightly
    // bigger, still-fitting size existed in between (e.g. abilities that
    // wrap to 11 lines at 26px and overflow, but only need 10 at 25.4px —
    // whole-pixel stepping jumps straight past that to 25px/9 lines,
    // wasting the space the extra 0.4px would have recovered). Binary-
    // search the 1px gap between the size that just fit and the next size
    // up (confirmed too big by the loop above) to land right at the real
    // boundary. Capped at the size that fit the search above, so this only
    // recovers wasted space inside an auto-shrink — it never grows the
    // Abilities text past the Ability Text Size actually picked (when that
    // size already fits with no shrink needed, abilFontSize + 1 is already
    // past the pick and the loop below runs zero iterations).
    if (res.fits && abilFontSize + 1 <= statsFontSize) {
      let lo = abilFontSize, hi = abilFontSize + 1;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(mid).fits) lo = mid; else hi = mid;
      }
      // Floor (never round) to 0.1px so the final size is guaranteed to
      // still fit — rounding up could push it just past the boundary the
      // search converged on.
      const refined = Math.floor(lo * 10) / 10;
      const refinedRes = fitsAt(refined);
      if (refinedRes.fits) {
        abilFontSize = refined;
        res = refinedRes;
      }
    }
    lineHeight = Math.round(abilFontSize * 1.28);
  }

  // ---- Stats table ----
  if (SF) {
    drawSciFiStats(ctx, data, S, P, accent, T, statsFontSize);
  } else {
    const rows = [
      ['Brawl', data.stats?.brawl],
      ['Shoot', data.stats?.shoot],
      ['Dodge', data.stats?.dodge],
      ['Might', data.stats?.might],
      ['Finesse', data.stats?.finesse],
      ['Cunning', data.stats?.cunning],
    ];
    const rowH = S.h / 6;
    // Paint each same-colour group (Brawl/Shoot/Dodge, then Might/Finesse/
    // Cunning) as one fillRect instead of one per row. Three adjacent
    // same-colour fillRect calls sharing a fractional-pixel edge each get
    // anti-aliased independently, which left a faint hairline seam between
    // rows even though the colour either side of it was identical — one
    // rect per group has no internal edge left to seam.
    ctx.fillStyle = tint;
    ctx.fillRect(S.x, S.y, S.w, rowH * 3);
    ctx.fillStyle = tint2;
    ctx.fillRect(S.x, S.y + rowH * 3, S.w, S.h - rowH * 3);
    rows.forEach(([label, val], i) => {
      const ry = S.y + i * rowH;
      if (i === 3) {
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(S.x, ry, S.w, 2);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = T.textPrimary;
      ctx.font = `600 ${statsFontSize}px Inter, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, S.x + 20, ry + rowH / 2 + 1);

      // Dice pool value uses the same Inter family and the same fixed
      // statsFontSize as the stat label — bold weight keeps it the visual
      // focal point of the row without making it a different size from the
      // label. A skill set to 0d0 means the character has no rating in it
      // at all (as opposed to a normal, if weak, 1d6) — printed as "–d–"
      // instead of the literal "0d0", which reads as a data-entry mistake
      // rather than a deliberate "no skill here" mark.
      const dieStr = !val ? '—' : (val.n === 0 && val.d === 0) ? '–d–' : `${val.n} d ${val.d}`;
      ctx.font = `700 ${statsFontSize}px Inter, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillStyle = accent;
      ctx.fillText(dieStr, S.x + S.w - 20, ry + rowH / 2 + 1);
    });
    // outer border
    ctx.strokeStyle = T.borderSubtle;
    ctx.lineWidth = 1;
    ctx.strokeRect(S.x + 0.5, S.y + 0.5, S.w - 1, S.h - 1);
  }

  if (T.skullWatermark) {
    drawSkullWatermark(ctx, CARD_W / 2, (abilTop + abilBottom) / 2, 260, T.skullWatermark);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (abilities.length && SF) {
    // Unrounded line height: the fit above budgets fs * 1.28 per line, and
    // rounding it per line let a long block creep a few px past that budget.
    drawSciFiAbilities(ctx, res.out, abilFontSize, abilFontSize * 1.28, abilLeft, abilTop, T);
  } else if (abilities.length) {
    const fontSize = abilFontSize;
    let y = abilTop + fontSize;
    for (const block of res.out) {
      ctx.font = `400 ${fontSize}px Inter, sans-serif`;
      // draw first line with bold name prefix
      let firstLine = block.lines[0] || '';
      if (block.nameStr && firstLine.startsWith(block.nameStr.trim().replace(/:$/, ''))) {
        ctx.font = `700 ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = accent;
        ctx.fillText(block.nameStr, abilLeft, y);
        const w = ctx.measureText(block.nameStr).width;
        ctx.font = `400 ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = T.textSecondary;
        ctx.fillText(firstLine.slice(block.nameStr.length), abilLeft + w, y);
      } else {
        ctx.fillStyle = T.textSecondary;
        ctx.fillText(firstLine, abilLeft, y);
      }
      y += lineHeight;
      for (let i = 1; i < block.lines.length; i++) {
        ctx.fillStyle = T.textSecondary;
        ctx.font = `400 ${fontSize}px Inter, sans-serif`;
        ctx.fillText(block.lines[i], abilLeft, y);
        y += lineHeight;
      }
      y += 8;
    }
  }

  // Quote — sized to stay legible once printed at true card size (2.5"x3.5").
  // Bottom-anchored 18px above the Health bar — the bottommost of the two
  // blocks now, with the Gang skill-dice note (drawn next) stacking above
  // it instead of below, per explicit user feedback.
  let quoteReserve = 0;
  if (data.quote) {
    const quoteFontSize = 26;
    const quoteLineHeight = 32;
    ctx.font = `italic 400 ${quoteFontSize}px Inter, sans-serif`;
    ctx.fillStyle = T.textMuted;
    ctx.textAlign = 'center';
    const lines = wrapLines(ctx, `“${data.quote}”`, abilMaxWidth);
    quoteReserve = lines.length * quoteLineHeight + 10;
    let qy = CARD_H - healthBarH - 18 - (lines.length - 1) * quoteLineHeight;
    for (const l of lines) {
      ctx.fillText(l, CARD_W / 2, qy);
      qy += quoteLineHeight;
    }
    ctx.textAlign = 'left';
  }

  // Gang skill-dice reminder — printed just above the Quote (bottom-anchored
  // the same way Quote is, shifted up by `quoteReserve` so it stacks above
  // the Quote block rather than below it) so it's always on the printed
  // card itself, not just a designer-only hint. Brawl/Shoot/Might are the
  // three skills that scale with the gang's current model count (Core
  // Rules p.22); Dodge/Cunning/Finesse stay a flat 1d6 regardless, so
  // calling out only the three that change is what a player actually needs
  // mid-game. Regular weight (bold read poorly once printed, per feedback)
  // but still sized well above body text (24px vs. the 29-42px Abilities
  // range) so it reads clearly at arm's length on a printed card.
  if (isGang) {
    ctx.font = `400 ${gangNoteFontSize}px Inter, sans-serif`;
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    let gy = CARD_H - healthBarH - 18 - quoteReserve - (gangNoteLines.length - 1) * gangNoteLineHeight;
    for (const line of gangNoteLines) {
      ctx.fillText(line, CARD_W / 2, gy);
      gy += gangNoteLineHeight;
    }
    ctx.textAlign = 'left';
  }

  // ---- Health bar ----
  const hbY = CARD_H - healthBarH;
  ctx.fillStyle = T.healthBarBg;
  ctx.fillRect(0, hbY, CARD_W, healthBarH);
  ctx.fillStyle = SF ? T.sfFootLine : accent;
  ctx.fillRect(0, hbY, CARD_W, SF ? 4 : 3);

  // Gangs never roll Health checks — instead of a die-based track ending in
  // Down/Out, they show a model-count track (e.g. 5 → 4 → 3) ending in a
  // single Out state (knocked out at 2 models or fewer, no "Down" state).
  // Asterisked characters (Followers, "d6*") have no Down state either —
  // per the rulebook note, they're knocked out on a failed Health check
  // instead of going down, at any point in their sequence.
  const isGangHealth = !!data.health?.isGang;
  const noDownState = isGangHealth || !!data.health?.asterisk;
  const seq = (data.health?.sequence && data.health.sequence.length) ? data.health.sequence : (isGangHealth ? ['5', '4', '3'] : ['d6']);
  const pills = noDownState ? [...seq, 'Out'] : [...seq, 'Down', 'Out'];
  ctx.font = `700 ${SF ? 28 : 30}px Rajdhani, Inter, sans-serif`;
  const gap = SF ? 12 : 14;
  let totalW = 0;
  const widths = pills.map(p => {
    const w = SF ? Math.max(70, ctx.measureText(p.toUpperCase()).width + 28) : ctx.measureText(p.toUpperCase()).width + 26;
    totalW += w + gap;
    return w;
  });
  totalW -= gap;
  let px = (CARD_W - totalW) / 2;
  const pillH = SF ? 44 : 42;
  const pillY = SF ? hbY + 4 + (healthBarH - 4 - pillH) / 2 : hbY + (healthBarH - pillH) / 2; // vertically centered in the bar, not top-hugging
  pills.forEach((p, i) => {
    const w = widths[i];
    const isDie = i < seq.length;
    if (SF) {
      // Slanted pill: a parallelogram leaning right, 12px each side.
      ctx.beginPath();
      ctx.moveTo(px + 12, pillY);
      ctx.lineTo(px + w, pillY);
      ctx.lineTo(px + w - 12, pillY + pillH);
      ctx.lineTo(px, pillY + pillH);
      ctx.closePath();
      ctx.fillStyle = isDie ? accent : T.downOutFill;
      ctx.fill();
    } else {
      roundedRectPath(ctx, px, pillY, w, pillH, pillH / 2);
      ctx.fillStyle = isDie ? tint : T.downOutFill;
      ctx.fill();
      ctx.strokeStyle = isDie ? accent : T.downOutBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = SF ? (isDie ? '#ffffff' : T.downOutText) : (isDie ? accent : T.downOutText);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.toUpperCase() + (isDie && data.health?.asterisk && i === 0 ? '*' : ''), px + w / 2, pillY + pillH / 2 + 2);
    px += w + gap;
  });

  if (SF) {
    // 2px outer border, drawn last so nothing paints over it.
    ctx.strokeStyle = T.outerBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2);
  }

  ctx.restore(); // end clip

  // No outer border stroke — removed per explicit user request. It used
  // to double as a cut guide, but with CARD_RADIUS now 0 (square corners,
  // see above) the card's own printed edge is already a clean straight
  // cut line, so a separate dashed line just inside it was redundant.
  // opts.suppressCutGuideBorder is still accepted (and still passed by
  // the Print Sheet's renderCardForPrintSheet() in app.js) for backward
  // compatibility, but has nothing left to suppress.
}

// Associates (Core Rules p. 27-28) are non-character support cast — a
// helpful butler, bartender, mentor, and so on — with no Level, Stats, or
// Health. Rather than threading a special case through every section of
// renderCard() above (Stats table, Health bar, Level badge, all
// meaningless here), this is a separate, much simpler landscape renderer:
// an "Associate:" label + the user's name across the top, a portrait
// centre-right with a margin from the card's own edge, and the rest of the
// card given over to the Associate's abilities — matching the layout of
// the official sample cards (Aleister; Mortdecai / The Art Dealer) the app
// was built against.
//
// data: {
//   name, cardType: 'Associate', accentColor, theme: 'ivory'|'classical'|...,
//   abilities: [{name, text}],
//   abilityFontSize,
//   portraitImg: HTMLImageElement|null,
//   portraitView: {scale, offsetX, offsetY},
//   portraitFrame,
// }
function renderAssociateCard(canvas, data, opts = {}) {
  const ctx = canvas.getContext('2d');
  canvas.width = ASSOC_CARD_W;
  canvas.height = ASSOC_CARD_H;
  ctx.clearRect(0, 0, ASSOC_CARD_W, ASSOC_CARD_H);

  const preset = TYPE_PRESETS.Associate;
  const accent = data.accentColor || preset.accent;
  const T = THEMES[data.theme] || THEMES.ivory;
  const tint = T.fixedTint || hexToRgba(accent, T.tintAlpha);

  ctx.save();
  roundedRectPath(ctx, 0, 0, ASSOC_CARD_W, ASSOC_CARD_H, CARD_RADIUS);
  ctx.clip();

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, ASSOC_CARD_H);
  bg.addColorStop(0, T.bgTop);
  bg.addColorStop(1, T.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ASSOC_CARD_W, ASSOC_CARD_H);

  if (T.skullWatermark) {
    drawSkullWatermark(ctx, ASSOC_CARD_W / 2, ASSOC_CARD_H / 2, 260, T.skullWatermark);
  }

  // ---- Header: "ASSOCIATE:" pinned top-left (constant), the name centered
  // in the remaining space to its right (ahead of the portrait) on the same
  // line, sat on a dotted underline echoing the official template's
  // "fill in the blank" look. One line, not two — stacking the name below
  // the label instead left the whole top-center of the card empty. ----
  ctx.fillStyle = T.nameBarBg;
  ctx.fillRect(0, 0, ASSOC_CARD_W, ASSOCIATE_HEADER_H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, ASSOCIATE_HEADER_H - 4, ASSOC_CARD_W, 4);

  const headerLeft = 40;
  const headerBaselineY = 56;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${ASSOCIATE_TEXT_SIZE}px Rajdhani, Inter, sans-serif`;
  ctx.fillStyle = accent;
  ctx.fillText('ASSOCIATE:', headerLeft, headerBaselineY);
  const labelWidth = ctx.measureText('ASSOCIATE:').width;

  {
    // The name's own available strip: right of the label (with a gap), left
    // of the portrait/Abilities column boundary (with a margin) — never the
    // literal center of the whole card, since that would run it into either
    // the label or the portrait depending on how long the name is.
    const nameAreaLeft = headerLeft + labelWidth + 28;
    const nameAreaRight = ASSOCIATE_PORTRAIT.x - 30;
    const nameCenterX = (nameAreaLeft + nameAreaRight) / 2;
    const maxW = nameAreaRight - nameAreaLeft;
    let fontSize = ASSOCIATE_TEXT_SIZE;
    let name = data.name || 'Unnamed Associate';
    do {
      ctx.font = `700 ${fontSize}px Rajdhani, Inter, sans-serif`;
      if (ctx.measureText(name).width <= maxW || fontSize <= 22) break;
      fontSize -= 2;
    } while (true);
    if (ctx.measureText(name).width > maxW) {
      while (name.length > 1 && ctx.measureText(name + '...').width > maxW) {
        name = name.slice(0, -1);
      }
      name = name.replace(/\s+$/, '') + '...';
    }
    ctx.fillStyle = T.textPrimary;
    ctx.textAlign = 'center';
    ctx.fillText(name, nameCenterX, headerBaselineY);
    ctx.textAlign = 'left';

    ctx.save();
    ctx.strokeStyle = T.borderSubtle;
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(nameAreaLeft, headerBaselineY + 14);
    ctx.lineTo(nameAreaRight, headerBaselineY + 14);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ---- Portrait (centre-right, margin from the card's edge) ----
  const showFrame = !!data.portraitFrame;
  roundedRectPath(ctx, ASSOCIATE_PORTRAIT.x, ASSOCIATE_PORTRAIT.y, ASSOCIATE_PORTRAIT.w, ASSOCIATE_PORTRAIT.h, 6);
  ctx.save();
  ctx.clip();
  if (data.portraitImg) {
    ctx.fillStyle = showFrame ? tint : bg;
  } else {
    ctx.fillStyle = T.placeholderBg;
  }
  ctx.fillRect(ASSOCIATE_PORTRAIT.x, ASSOCIATE_PORTRAIT.y, ASSOCIATE_PORTRAIT.w, ASSOCIATE_PORTRAIT.h);

  if (data.portraitImg) {
    const img = data.portraitImg;
    const view = data.portraitView || { scale: 1, offsetX: 0, offsetY: 0 };
    const boxW = ASSOCIATE_PORTRAIT.w, boxH = ASSOCIATE_PORTRAIT.h;
    const coverScale = Math.max(boxW / img.width, boxH / img.height) * (view.scale || 1);
    const dw = img.width * coverScale;
    const dh = img.height * coverScale;
    const maxOffX = Math.max(0, (dw - boxW) / 2);
    const maxOffY = Math.max(0, (dh - boxH) / 2);
    const ox = Math.max(-maxOffX, Math.min(maxOffX, view.offsetX || 0));
    const oy = Math.max(-maxOffY, Math.min(maxOffY, view.offsetY || 0));
    const dx = ASSOCIATE_PORTRAIT.x + (boxW - dw) / 2 + ox;
    const dy = ASSOCIATE_PORTRAIT.y + (boxH - dh) / 2 + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    for (let i = -ASSOCIATE_PORTRAIT.h; i < ASSOCIATE_PORTRAIT.w; i += 24) {
      ctx.beginPath();
      ctx.moveTo(ASSOCIATE_PORTRAIT.x + i, ASSOCIATE_PORTRAIT.y);
      ctx.lineTo(ASSOCIATE_PORTRAIT.x + i + ASSOCIATE_PORTRAIT.h, ASSOCIATE_PORTRAIT.y + ASSOCIATE_PORTRAIT.h);
      ctx.lineWidth = 10;
      ctx.strokeStyle = T.placeholderPattern;
      ctx.stroke();
    }
    ctx.fillStyle = T.placeholderText;
    ctx.font = '600 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UPLOAD', ASSOCIATE_PORTRAIT.x + ASSOCIATE_PORTRAIT.w / 2, ASSOCIATE_PORTRAIT.y + ASSOCIATE_PORTRAIT.h / 2 - 14);
    ctx.fillText('IMAGE', ASSOCIATE_PORTRAIT.x + ASSOCIATE_PORTRAIT.w / 2, ASSOCIATE_PORTRAIT.y + ASSOCIATE_PORTRAIT.h / 2 + 14);
  }
  ctx.restore();
  if (showFrame) {
    roundedRectPath(ctx, ASSOCIATE_PORTRAIT.x, ASSOCIATE_PORTRAIT.y, ASSOCIATE_PORTRAIT.w, ASSOCIATE_PORTRAIT.h, 6);
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.stroke();
  }

  // ---- Abilities (the rest of the card) — same coarse + fine auto-fit
  // shrink as the character card's Abilities block (see renderCard above),
  // just against this card's own left-column geometry. ----
  const abilLeft = headerLeft;
  const abilTop = ASSOCIATE_HEADER_H + 24;
  const abilRight = ASSOCIATE_PORTRAIT.x - 30;
  const abilBottom = ASSOC_CARD_H - 40;
  const abilMaxWidth = abilRight - abilLeft;
  const abilities = (data.abilities || []).filter(a => a.name || a.text);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (abilities.length) {
    const picked = data.abilityFontSize || ASSOCIATE_TEXT_SIZE;
    let fontSize = picked;
    const buildBlocks = (fs) => {
      ctx.font = `400 ${fs}px Inter, sans-serif`;
      let totalLines = 0;
      const out = abilities.map(a => {
        const nameStr = a.name ? a.name + (a.text ? ': ' : '') : '';
        const full = nameStr + (a.text || '');
        const lines = wrapLines(ctx, full, abilMaxWidth);
        totalLines += lines.length;
        return { nameStr, text: a.text || '', lines };
      });
      return { out, totalLines };
    };
    const available = abilBottom - abilTop;
    const fitsAt = (fs) => {
      const r = buildBlocks(fs);
      const height = r.totalLines * (fs * 1.28) + (abilities.length - 1) * 14;
      return { out: r.out, fits: height <= available };
    };
    let res = fitsAt(fontSize);
    while (!res.fits && fontSize > 16) {
      fontSize -= 1;
      res = fitsAt(fontSize);
    }
    if (res.fits && fontSize + 1 <= picked) {
      let lo = fontSize, hi = fontSize + 1;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(mid).fits) lo = mid; else hi = mid;
      }
      const refined = Math.floor(lo * 10) / 10;
      const refinedRes = fitsAt(refined);
      if (refinedRes.fits) { fontSize = refined; res = refinedRes; }
    }
    const lineHeight = Math.round(fontSize * 1.28);

    let y = abilTop + fontSize;
    for (const block of res.out) {
      ctx.font = `400 ${fontSize}px Inter, sans-serif`;
      let firstLine = block.lines[0] || '';
      if (block.nameStr && firstLine.startsWith(block.nameStr.trim().replace(/:$/, ''))) {
        ctx.font = `700 ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = accent;
        ctx.fillText(block.nameStr, abilLeft, y);
        const w = ctx.measureText(block.nameStr).width;
        ctx.font = `400 ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = T.textSecondary;
        ctx.fillText(firstLine.slice(block.nameStr.length), abilLeft + w, y);
      } else {
        ctx.fillStyle = T.textSecondary;
        ctx.fillText(firstLine, abilLeft, y);
      }
      y += lineHeight;
      for (let i = 1; i < block.lines.length; i++) {
        ctx.fillStyle = T.textSecondary;
        ctx.font = `400 ${fontSize}px Inter, sans-serif`;
        ctx.fillText(block.lines[i], abilLeft, y);
        y += lineHeight;
      }
      y += 14;
    }
  } else {
    ctx.fillStyle = T.placeholderText;
    ctx.font = 'italic 400 20px Inter, sans-serif';
    ctx.fillText('Add up to 2 Abilities…', abilLeft, abilTop + 26);
  }

  ctx.restore(); // end clip

  // No outer border stroke — see renderCard()'s matching comment.
}

// Resource/"Asset" cards (Resources & Assets chapter, Core Rules p. 93-100)
// — Contacts, Gear, Backup, Minions, Cult, and Gifts. These are
// one-scenario consumables, not characters: no Level/Stats/Health/
// Abilities, just a Cost, a Name, and a Description pulled from (or typed
// to match) the rulebook's own tables. Reuses the same portrait/name-bar/
// badge/type-tag visual language as renderCard's header (see PORTRAIT/
// NAME_BAR_H above) so an Asset card still reads as "part of the same
// deck" — the Cost badge plays the same visual role the Level badge does
// on a character card (both are just "the point cost," which is exactly
// what a character's Level already represents) — just with the whole
// lower card given over to one auto-shrinking block of description text
// instead of Stats/Abilities/Health.
//
// data: {
//   name, cardType: one of Contacts/Gear/Backup/Minions/Cult/Gifts,
//   accentColor, theme,
//   assetCost, assetDescription,
//   portraitImg: HTMLImageElement|null, portraitView, portraitFrame,
// }
function renderAssetCard(canvas, data, opts = {}) {
  const ctx = canvas.getContext('2d');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  ctx.clearRect(0, 0, CARD_W, CARD_H);

  const preset = TYPE_PRESETS[data.cardType] || { accent: ASSET_ACCENT };
  const accent = data.accentColor || preset.accent;
  const T = THEMES[data.theme] || THEMES.ivory;
  // Deliberately NOT T.fixedTint (the Classical theme's own peach/tan tint,
  // used by character cards) — per explicit user feedback, Asset cards
  // (Contacts/Gear/Backup/Minions/Cult/Gifts) should keep one consistent
  // green identity, distinct from character cards at a glance, in any Card
  // Background — so the Cost badge and Type tag pill below always derive
  // their color from `accent` (green by default — see
  // defaultAccentForCardType in app.js, which no longer forces these
  // types to black under Classical the way it does for character cards).
  const tint = hexToRgba(accent, 0.16);

  ctx.save();
  roundedRectPath(ctx, 0, 0, CARD_W, CARD_H, CARD_RADIUS);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, T.bgTop);
  bg.addColorStop(1, T.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // ---- Header / name bar — same layout language as renderCard's: a Cost
  // badge on the left, the Card Type as a pill top-right, and the item's
  // Name auto-shrinking to fit the space between them. ----
  ctx.fillStyle = T.nameBarBg;
  ctx.fillRect(0, 0, CARD_W, NAME_BAR_H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, NAME_BAR_H - 4, CARD_W, 4);

  // Badge fill/ring also ignore the Classical theme's own brown/cream badge
  // colors for the same reason as `tint` above — always accent-green, not
  // theme-brown. PREVIEW ONLY, not yet committed: three-color medallion
  // (ring / colored band / white center) matching renderCard's Level badge
  // above, per explicit user request.
  {
    const badgeCx = 85, badgeCy = 59, badgeR = 38, badgeInnerR = 27;
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = shade(accent, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, badgeInnerR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#000000';
    // Kept at 44px. The Cost field is a 1-4 dropdown (single digit), so
  // this could grow like renderCard's Level badge if the number needs to
  // stand out more.
  ctx.font = '700 44px Rajdhani, Inter, sans-serif';
    ctx.textAlign = 'center';
    const cost = data.assetCost;
    const costText = cost === undefined || cost === null || cost === '' ? '' : String(cost);
    // Same precise vertical-centering fix as renderCard's Level badge above.
    const costMetrics = ctx.measureText(costText);
    ctx.textBaseline = 'alphabetic';
    const costBaselineY = badgeCy + (costMetrics.actualBoundingBoxAscent - costMetrics.actualBoundingBoxDescent) / 2;
    ctx.fillText(costText, badgeCx, costBaselineY);
  }

  // The resource types always carry the Card Type pill — it's their only
  // identifier (the optional "include" tag only applies to character cards).
  const tagLeft = drawCardTypeTag(ctx, data.cardType || 'Asset', accent, tint);

  {
    const nameX = 150;
    const nameMaxW = tagLeft - 24 - nameX;
    let fontSize = 42;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let name = data.name || 'Unnamed Asset';
    do {
      ctx.font = `700 ${fontSize}px Rajdhani, Inter, sans-serif`;
      if (ctx.measureText(name).width <= nameMaxW || fontSize <= 22) break;
      fontSize -= 2;
    } while (true);
    if (ctx.measureText(name).width > nameMaxW) {
      while (name.length > 1 && ctx.measureText(name + '...').width > nameMaxW) {
        name = name.slice(0, -1);
      }
      name = name.replace(/\s+$/, '') + '...';
    }
    ctx.fillStyle = T.textPrimary;
    ctx.fillText(name, nameX, NAME_BAR_H / 2 + 2);
  }

  // ---- Portrait (optional illustration) — identical box/crop/placeholder
  // logic to renderCard's, just at ASSET_PORTRAIT's own position/size. ----
  const showFrame = !!data.portraitFrame;
  roundedRectPath(ctx, ASSET_PORTRAIT.x, ASSET_PORTRAIT.y, ASSET_PORTRAIT.w, ASSET_PORTRAIT.h, 0);
  ctx.save();
  ctx.clip();
  if (data.portraitImg) {
    ctx.fillStyle = showFrame ? tint : bg;
  } else {
    ctx.fillStyle = T.placeholderBg;
  }
  ctx.fillRect(ASSET_PORTRAIT.x, ASSET_PORTRAIT.y, ASSET_PORTRAIT.w, ASSET_PORTRAIT.h);
  if (data.portraitImg) {
    const img = data.portraitImg;
    const view = data.portraitView || { scale: 1, offsetX: 0, offsetY: 0 };
    const boxW = ASSET_PORTRAIT.w, boxH = ASSET_PORTRAIT.h;
    const coverScale = Math.max(boxW / img.width, boxH / img.height) * (view.scale || 1);
    const dw = img.width * coverScale;
    const dh = img.height * coverScale;
    const maxOffX = Math.max(0, (dw - boxW) / 2);
    const maxOffY = Math.max(0, (dh - boxH) / 2);
    const ox = Math.max(-maxOffX, Math.min(maxOffX, view.offsetX || 0));
    const oy = Math.max(-maxOffY, Math.min(maxOffY, view.offsetY || 0));
    const dx = ASSET_PORTRAIT.x + (boxW - dw) / 2 + ox;
    const dy = ASSET_PORTRAIT.y + (boxH - dh) / 2 + oy;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    for (let i = -ASSET_PORTRAIT.h; i < ASSET_PORTRAIT.w; i += 24) {
      ctx.beginPath();
      ctx.moveTo(ASSET_PORTRAIT.x + i, ASSET_PORTRAIT.y);
      ctx.lineTo(ASSET_PORTRAIT.x + i + ASSET_PORTRAIT.h, ASSET_PORTRAIT.y + ASSET_PORTRAIT.h);
      ctx.lineWidth = 10;
      ctx.strokeStyle = T.placeholderPattern;
      ctx.stroke();
    }
    ctx.fillStyle = T.placeholderText;
    ctx.font = '600 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UPLOAD IMAGE', ASSET_PORTRAIT.x + ASSET_PORTRAIT.w / 2, ASSET_PORTRAIT.y + ASSET_PORTRAIT.h / 2 - 12);
    ctx.font = '400 15px Inter, sans-serif';
    ctx.fillText('(optional)', ASSET_PORTRAIT.x + ASSET_PORTRAIT.w / 2, ASSET_PORTRAIT.y + ASSET_PORTRAIT.h / 2 + 12);
  }
  ctx.restore();
  if (showFrame) {
    roundedRectPath(ctx, ASSET_PORTRAIT.x, ASSET_PORTRAIT.y, ASSET_PORTRAIT.w, ASSET_PORTRAIT.h, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    ctx.stroke();
  }

  // ---- Description — one auto-shrinking block of text (same coarse + fine
  // shrink approach as Abilities in renderCard/renderAssociateCard above),
  // filling the rest of the card. A blank line in the typed text (pressing
  // Enter twice in the Description textarea) becomes a paragraph gap. ----
  const descLeft = 28, descRight = CARD_W - 28;
  const descTop = ASSET_PORTRAIT.y + ASSET_PORTRAIT.h + 26;
  const descMaxWidth = descRight - descLeft;
  let description = (data.assetDescription || '').trim();

  // A closing "<film>. Official: <rulebook name>." paragraph is a credit
  // line, not rules text: it is drawn small and centred at the card's foot.
  let footer = '';
  const credit = description.match(/\n\s*([^\n]*\bOfficial: [^\n]+)$/);
  if (credit) {
    footer = credit[1].trim();
    description = description.slice(0, credit.index).trim();
  }
  const descBottom = CARD_H - (footer ? 62 : 36);
  if (footer) {
    let footSize = 20;
    ctx.font = `italic 400 ${footSize}px Inter, sans-serif`;
    while (ctx.measureText(footer).width > descMaxWidth && footSize > 14) {
      footSize -= 1;
      ctx.font = `italic 400 ${footSize}px Inter, sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = T.textSecondary;
    ctx.fillText(footer, CARD_W / 2, CARD_H - 24);
  }

  if (T.skullWatermark) {
    drawSkullWatermark(ctx, CARD_W / 2, (descTop + descBottom) / 2, 260, T.skullWatermark);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (description) {
    const paragraphs = description.split(/\n+/).map(p => p.trim()).filter(Boolean);
    // Tokenized once (independent of font size) so each paragraph's
    // leading-label bold flag doesn't need recomputing on every shrink-fit
    // attempt.
    const paragraphTokens = paragraphs.map(p => tokenizeRichText(p));
    const buildLines = (fs) => {
      const normalFont = `400 ${fs}px Inter, sans-serif`;
      const boldFont = `700 ${fs}px Inter, sans-serif`;
      const out = [];
      paragraphTokens.forEach((tokens, i) => {
        out.push(...wrapRichLine(ctx, tokens, descMaxWidth, normalFont, boldFont));
        if (i < paragraphTokens.length - 1) out.push('');
      });
      return out;
    };
    const available = descBottom - descTop;
    const fitsAt = (fs) => {
      const lines = buildLines(fs);
      const gapLines = lines.filter(l => l === '').length;
      const textLines = lines.length - gapLines;
      const height = textLines * (fs * 1.32) + gapLines * (fs * 0.7);
      return { lines, fits: height <= available };
    };
    // Matches ASSOCIATE_TEXT_SIZE / the character card's default Ability
    // Text Size (33px, "Medium") per explicit user feedback — there's
    // plenty of room on an Asset card (no Stats table competing for
    // space), so the description should start at the same readable size
    // as everywhere else instead of a smaller Asset-specific default.
    const picked = ASSOCIATE_TEXT_SIZE;
    let fontSize = picked;
    let res = fitsAt(fontSize);
    while (!res.fits && fontSize > 15) {
      fontSize -= 1;
      res = fitsAt(fontSize);
    }
    // Fine pass: recover space the whole-pixel search above could have
    // overshot (see the identical rationale on renderCard's Abilities
    // auto-fit above) — never grows past `picked`.
    if (res.fits && fontSize + 1 <= picked) {
      let lo = fontSize, hi = fontSize + 1;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        if (fitsAt(mid).fits) lo = mid; else hi = mid;
      }
      const refined = Math.floor(lo * 10) / 10;
      const refinedRes = fitsAt(refined);
      if (refinedRes.fits) { fontSize = refined; res = refinedRes; }
    }
    const lineHeight = Math.round(fontSize * 1.32);
    const gapHeight = Math.round(fontSize * 0.7);
    const normalFont = `400 ${fontSize}px Inter, sans-serif`;
    const boldFont = `700 ${fontSize}px Inter, sans-serif`;
    ctx.font = normalFont;
    const spaceWidth = ctx.measureText(' ').width;
    ctx.fillStyle = T.textSecondary;
    let y = descTop + fontSize;
    for (const line of res.lines) {
      if (line === '') { y += gapHeight; continue; }
      // Each line is an array of { text, bold } word tokens (see
      // tokenizeRichText/wrapRichLine) — draw word-by-word so each
      // paragraph's own leading label (e.g. "Gadget.", "BOOM:", "Mishap:",
      // "Health:") renders bold while the rest of the effect text —
      // including any later repeat of that same word — stays regular
      // weight.
      let x = descLeft;
      for (const tok of line) {
        ctx.font = tok.bold ? boldFont : normalFont;
        ctx.fillText(tok.text, x, y);
        x += ctx.measureText(tok.text).width + spaceWidth;
      }
      y += lineHeight;
    }
  } else {
    ctx.fillStyle = T.placeholderText;
    ctx.font = 'italic 400 20px Inter, sans-serif';
    ctx.fillText('Add a description, or Browse the Asset Library…', descLeft, descTop + 26);
  }

  ctx.restore(); // end clip

  // No outer border stroke — see renderCard()'s matching comment.
}

// Dispatcher used everywhere a card gets rendered/re-rendered (live preview,
// Save to My Cards, Download PNG) — Associate cards need the landscape
// renderer, Asset cards (Contacts/Gear/Backup/Minions/Cult/Gifts) need the
// simpler no-Stats/no-Health renderer, and every other Card Type keeps
// using renderCard.
function renderAnyCard(canvas, data, opts = {}) {
  if (data.cardType === 'Associate') return renderAssociateCard(canvas, data, opts);
  if (TYPE_PRESETS[data.cardType]?.isAsset) return renderAssetCard(canvas, data, opts);
  return renderCard(canvas, data, opts);
}
