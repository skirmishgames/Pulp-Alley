// Categories for the Perk Library, so perks can be filtered by what they do
// and not only by slot cost. These are this tool's own groupings (the
// rulebook lists perks by slot cost), so they are a guide, not rules.
// A perk can sit in more than one category.
const PERK_CATEGORIES = [
  { id: 'resources', label: 'Resource points',        hint: 'Extra Gear, Contacts, Backup and other points at set-up' },
  { id: 'abilities', label: 'Extra abilities',        hint: 'Lets your characters take abilities they could not otherwise have' },
  { id: 'roster',    label: 'Roster and leadership',  hint: 'Who can be on the roster, the Leader and Sidekicks, and Director rules' },
  { id: 'combat',    label: 'Combat and shooting',    hint: 'Shooting, brawling and range rules' },
  { id: 'dice',      label: 'Dice and re-rolls',      hint: 'Bonuses, re-rolls and skill dice-types' },
  { id: 'fortune',   label: 'Fortune and recovery',   hint: 'Fortune cards, challenges, perils and Recovery checks' },
  { id: 'dominion',  label: 'Dominion',               hint: 'Unlocks or needs Dominion: Minions, Gifts and Cults' }
];

// Two-letter codes keep this table short. Keys are perk names.
const PERK_CATEGORY_CODES = {
  re: 'resources', ab: 'abilities', ro: 'roster', co: 'combat',
  di: 'dice', fo: 'fortune', dm: 'dominion'
};

const PERK_TAGS_RAW = {
  // 0 slots
  'Dominion': 'dm',
  // 1 slot
  'Altar': 'dm re', 'Amphibians': 'ab', 'Base': 're', 'Companions': 'ab ro',
  'Crewmates': 'co di', 'Garage': 're', 'Jack of All Trades': 'ab re', 'Keen Senses': 'fo di',
  'Long Range': 'co di', 'Mastermind': 'ro', 'On the Run': 'fo', 'Reanimated': 'ab',
  'Resourceful': 'fo', 'Short Range': 'co di', 'Specialists': 'di', 'Stable': 're',
  'Well Armed': 'co di', 'Workshop': 're',
  // 2 slots
  'Ancient Sect': 'dm re', 'Animals': 'ab', 'Bastion of Science': 're', 'Call to Arms': 're',
  'Company of Heroes': 'ro', 'Dark Pact': 'dm re', 'Flyers': 'ab', 'Greater Purpose': 'ro',
  'Nefarious': 'co', 'Network of Supporters': 're', 'Noblesse': 'ab', 'Overlord': 'dm re',
  'Riders': 'ab', 'Shapeshifters': 'ab', 'Skilled': 'di', 'Tenacious': 'fo',
  // 3 slots
  'Daredevil Adventurers': 'ab', 'Eagle-Eyed Troopers': 'ab', 'Intrepid Explorers': 'ab', 'Shadowy Agents': 'ab',
  // 4 and 10 slots
  'Duo': 'ro ab', 'League of Legends': 'ro'
};

// name -> array of category ids, built once.
const PERK_TAGS = {};
for (const [name, codes] of Object.entries(PERK_TAGS_RAW)) {
  PERK_TAGS[name] = codes.split(' ').map(c => PERK_CATEGORY_CODES[c]);
}

function perkCategoriesOf(perk) {
  return PERK_TAGS[perk.name] || [];
}
