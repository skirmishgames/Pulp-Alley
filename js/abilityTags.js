// Categories for the Ability Library, so abilities can be filtered by what
// they do and not only by level. These are this tool's own groupings (the
// rulebook only sorts abilities by level), so they are a guide, not rules.
// An ability can sit in more than one category.
const ABILITY_CATEGORIES = [
  { id: 'melee',    label: 'Melee',                  hint: 'Brawl, close combat and what happens after a brawl' },
  { id: 'ranged',   label: 'Ranged',                 hint: 'Shooting, range and shootouts' },
  { id: 'bursts',   label: 'Bursts and areas',       hint: 'Templates, perilous areas, smoke and blasts' },
  { id: 'defence',  label: 'Defence and recovery',   hint: 'Dodge, cover, Health and Recovery checks' },
  { id: 'movement', label: 'Movement',               hint: 'Speed, flying, rushing and disengaging' },
  { id: 'stealth',  label: 'Stealth and spotting',   hint: 'Hiding, sneaking and spotting checks' },
  { id: 'skills',   label: 'Skill dice and bonuses', hint: 'Extra dice, +1 bonuses, re-rolls and dice-type changes' },
  { id: 'fortune',  label: 'Fortune and perils',     hint: 'Fortune cards, challenges and perils' },
  { id: 'team',     label: 'Team and resources',     hint: 'Helping colleagues, roster, gear and other resource points' },
  { id: 'control',  label: 'Control and horror',     hint: 'Controlling enemies, mind effects and Horror' },
  { id: 'creature', label: 'Creatures and NPCs',     hint: 'Animals, monsters, minions and NPC-only abilities' },
  { id: 'drawback', label: 'Drawbacks',              hint: 'Abilities that cost you something, or are taken for a trade-off' }
];

// Two-letter codes keep this table short. Keys are ability names.
const ABILITY_CATEGORY_CODES = {
  me: 'melee', ra: 'ranged', bu: 'bursts', de: 'defence', mo: 'movement', st: 'stealth',
  sk: 'skills', fo: 'fortune', te: 'team', co: 'control', cr: 'creature', dr: 'drawback'
};

const ABILITY_TAGS_RAW = {
  // Level 1
  'Acrobat': 'sk de', 'Agile': 'sk de', 'Animal': 'cr sk', 'Aquatic': 'cr mo',
  'Armored': 'de', 'Beast': 'cr dr', 'Brainy': 'sk', 'Brute': 'me sk', 'Clever': 'sk',
  'Covert': 'st', 'Crafty': 'sk', 'Crush': 'me cr', 'Evasive': 'st cr', 'Fierce': 'me sk',
  'Goon': 'cr dr', 'Hard-Nosed': 'sk', 'Marksman': 'ra sk', 'Mighty': 'sk', 'Mindless': 'cr sk',
  'Monster': 'cr co', 'Mounted': 'mo', 'Plan': 'sk', 'Reanimated': 'cr de dr', 'Savvy': 'sk',
  'Shadowy': 'st', 'Sharp': 'ra sk', 'Short Burst': 'bu', 'Short Range': 'ra', 'Slam': 'me sk',
  'Sly': 'sk de', 'Speedy': 'mo', 'Swarm': 'cr fo', 'Torment': 'co cr', 'Toxin': 'cr de',
  'Trick': 'ra sk', 'Vicious': 'cr fo', 'True Believer': 'sk dr', 'Two-Fisted': 'sk dr', 'Winged': 'mo cr',
  // Level 2
  'Big': 'de sk', 'Long Burst': 'bu', 'Burst Fire': 'bu', 'Close Combat': 'me ra', 'Daredevil': 'fo',
  'Dithering': 'dr', 'Doc': 'te de', 'Drag': 'ra', 'Eagle-Eyed': 'ra', 'Faint of Heart': 'dr',
  'Harmless': 'dr', 'Hindrance': 'dr', 'Insight': 'fo', 'Intrepid': 'mo', 'Impetuous': 'dr',
  'Inventor': 'te', 'Noblesse': 'de', 'Relentless': 'me mo', 'Shapeshifter': 'cr', 'Shock': 'co',
  'Smoke': 'bu st', 'Unearthly': 'de co', 'Unlucky': 'dr fo', 'T.B.D.': 'sk', 'Trench Fighter': 'de ra',
  'Drop Burst': 'bu mo', 'Extended Burst': 'bu', 'Heavy Burst': 'bu', 'Sustained Burst': 'bu',
  'Sweeping Burst': 'bu', 'Tactical Burst': 'bu',
  // Level 3
  'Aid': 'te', 'Bodyguard': 'te de', 'Brash': 'mo', 'Captain': 'te', 'Crackshot': 'ra', 'Dashing': 'ra sk',
  'Deadeye': 'ra', 'Deductive': 'fo', 'Dread Gaze': 'co ra', 'Gadgeteer': 'te', 'Gearhead': 'te',
  'Indomitable': 'de', 'Moxie': 'me', 'Muscles of Steel': 'me sk', 'Paralyzer': 'co mo',
  'Quick-Dodge': 'sk de', 'Quick-Shot': 'ra sk', 'Quick-Strike': 'me sk', 'Quick-Witted': 'sk',
  'Reach': 'me ra', 'Ruthless': 'ra', 'Savage': 'me', 'Shrewd': 'sk de', 'Two-Guns': 'ra', 'Veteran': 'ra',
  'Combat Sense': 'me ra', 'Sleuth': 'fo', 'Snipe': 'ra fo', 'Touched': 'co', 'Occult': 'fo cr',
  // Level 4
  'Blaggard': 'me', 'Cloak & Dagger': 'st', 'Cloud Minds': 'st co', 'Commander': 'te', 'Cursed Presence': 'fo co',
  'Danger Sense': 'fo de', 'Dark Presence': 'bu st', 'Disarming': 'me co', 'Drain Life': 'me de',
  'Extraordinary': 'sk', 'Flying Tackle': 'me', 'Foul': 'me ra', 'Grappler': 'me co', 'Hardboiled': 'de',
  'Impervious': 'de', 'Inhuman': 'sk', 'Inspiring': 'te', 'Intimidating': 'me co', 'Iron Will': 'de',
  'Lucky Devil': 'fo', 'Loyal Following': 'te', 'Master of Disguise': 'st', 'Mindblast': 'co bu',
  'Nerves of Steel': 'de sk', 'Rally': 'te', 'Regenerate': 'de', 'Rugged': 'de me', 'Scoundrel': 'te',
  'Summon': 'te cr', 'Tactician': 'te', 'Untouchable': 'de', 'Wealthy': 'te', 'Fade': 'st',
  'Gambler': 'fo', 'Wild Card': 'fo',
  // Epic
  'Blood Frenzy': 'me mo', 'Concentrate': 'sk', 'Consume': 'me', 'Creeper': 'dr', 'Dauntless': 'sk de',
  'Double-Dealing': 'me', 'Immolate': 'bu ra', 'Giant': 'de sk cr', 'Insidious': 'co', 'Juggernaut': 'mo',
  'Long Reach': 'me ra', 'Mend': 'de', 'Mesmerize': 'co', 'Monstrous': 'de cr', 'Predator': 'st cr',
  'Protection': 'fo de', 'Rampage': 'bu', 'Revive': 'de', 'Unspeakable': 'co',
  // Gang-only
  'Armed': 'ra', 'Dangerous': 'me', 'Disciplined': 'de', 'Loyal': 'de', 'Mob': 'te', 'Sixth-Man': 'te'
};

// name -> array of category ids, built once.
const ABILITY_TAGS = {};
for (const [name, codes] of Object.entries(ABILITY_TAGS_RAW)) {
  ABILITY_TAGS[name] = codes.split(' ').map(c => ABILITY_CATEGORY_CODES[c]);
}

function abilityCategoriesOf(ability) {
  return ABILITY_TAGS[ability.name] || [];
}
