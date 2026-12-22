// scenarioGenData.js: the tables behind the Scenario Generator.
// Everything here is plain data or small text builders, so new entries can be
// added without touching the generator itself (scenarioGen.js).
//
// What comes from the books and what is ours:
//  - Plot point names in SG_CORE_PLOT (Information, Encounters, Treasures,
//    Contraband) are the printed d10 tables in the Core Rules, p. 78.
//  - The scenario shapes marked "core" in SG_FRAMES follow Core Rules
//    scenarios #1 to #6 (p. 79 to 82). The wording is our own summary.
//  - Special rules marked with a ref (Scenarios p. 85, 86 and so on) follow
//    the Scenarios book. The rest, and everything else in this file, is ours.
//
// Writing rules for anything added here: Canadian English, straight quotes,
// no dashes used as punctuation, "+1 bonus", "re-roll", "hits", "Health
// check", "Fortune card".

// ---------------------------------------------------------------- core plot point tables
const SG_CORE_PLOT = {
  info: ['Sealed Blueprints', 'Torn Photograph', 'Cryptic Report', 'Coded Message', 'Incomplete Map', 'Mysterious Letter', 'Bloodstained Journal', 'Burned Documents', 'Classified Plans', 'Official Orders'],
  enc: ['Nervous Informant', 'Sleeping Guard', 'Crooked Beggar', 'Injured Hostage', 'Foreign Agent', 'Talkative Officer', 'Suspicious Diplomat', 'Missing Child', 'Clever Scientist', 'Bound Prisoner'],
  treasure: ['Crystal Skull', 'Gold Monkey', 'Cursed Amulet', 'Lemurian Idol', 'Stygian Dagger', 'Jeweled Orb', 'Ivory Falcon', 'Jade Disk', 'Sacred Tablet', 'Ancient Key'],
  contraband: ['Wired Bomb', 'Hijacked Explosives', 'Concealed Rifles', 'Camouflaged Munitions', 'Booby-Trapped Shipment', 'Dangerous Chemicals', 'Unfamiliar Transmitter', 'Abandoned Weapons', 'Serum Canister', 'Smashed Receiver'],
};
const SG_KIND_LABEL = { info: 'Information', enc: 'Encounter', treasure: 'Treasure', contraband: 'Contraband' };
const SG_KINDS = ['info', 'enc', 'treasure', 'contraband'];

// Adventure Deck (2024) Scenario cards, PA SC 001 to 047, transcribed from the
// printed cards (full list: Card Decks folder, "Adventure Deck 2024 - Scenario Cards.txt").
// A plot point card gives the challenge (replacing the Fortune card) and the reward
// (replacing the Reward card). Rows: [number, name, successes, skills (M F C), pass, fail, kind].
// kind is the generator's own tag for matching plot points: info, enc (a person),
// item (an object) or lock (a barrier or machine in the way).
const SG_DECK_PASS = {
  f1: "Draw 1 Fortune card (one-use).",
  f2: "Draw 2 Fortune cards and then discard 1 card (one-use).",
  rr_mf: "Once per turn, you may re-roll a Might or Finesse die.",
  rr_ff: "Once per turn, you may re-roll a Finesse or Cunning die.",
  rr_cm: "Once per turn, you may re-roll a Cunning or Might die.",
  rr_any: "Once per turn, you may re-roll one Might, Finesse, or Cunning die.",
  rr_mf_typo: "Once per turn, you may re-roll a Might or Finesse die." /* printed as "One per turn" on PA SC 013 */,
  bx: "Before you roll for a challenge, you may gain a +X bonus (one-use).",
  bx_g: "Before you roll for a challenge, gain a +X bonus (one-use).",
  s1: "After you roll for a challenge, you may add 1 success (one-use).",
  sx: "After you roll for a challenge, you may add X successes (one-use).",
  p1m: "You gain a +1 bonus to all Might rolls.",
  p1f: "You gain a +1 bonus to all Finesse rolls.",
  p1c: "You gain a +1 bonus to all Cunning rolls.",
  rec: "Roll a Recovery check or draw 2 Fortune cards (one-use).",
};
const SG_DECK_FAIL = {
  df: "Discard 1 random Fortune card.",
  diff: "The difficulty of this challenge is increased by 1.",
  peril: "The area (3\" dia.) around this marker becomes perilous.",
  horror: "Draw 1 Horror card.",
  move: "Move this marker 1d8\" in a random direction.",
  noprev: "Previous successes do not apply. (no Long Actions)",
  none: "No effect.",
  df2npc: "Discard 2 random Fortune cards or deploy an NPC in contact.",
};
const SG_DECK_SKILL = { M: 'Might', F: 'Finesse', C: 'Cunning' };
const SG_DECK = [
  [1, "Strong-Arm", 1, 'M', 'f1', 'df', 'enc'],
  [2, "Menacing Brute", 2, 'M', 'rr_mf', 'df', 'enc'],
  [3, "Show of Strength", 2, 'M', 'bx', 'peril', 'lock'],
  [4, "Rusty Lock", 1, 'M', 'f1', 'diff', 'lock'],
  [5, "Heavy Barrier", 2, 'M', 's1', 'noprev', 'lock'],
  [6, "Disturbing Remains", 2, 'M', 'bx_g', 'horror', 'item'],
  [7, "Probing Inquiry", 1, 'MF', 'f1', 'diff', 'info'],
  [8, "Nervous Informant", 2, 'MF', 's1', 'move', 'enc'],
  [9, "The Negotiator", 3, 'MF', 'sx', 'df', 'enc'],
  [10, "Locked Door", 1, 'MF', 'f1', 'none', 'lock'],
  [11, "System Failure", 2, 'MF', 'rr_mf', 'peril', 'lock'],
  [12, "Startling Image", 3, 'MF', 'p1m', 'horror', 'info'],
  [13, "Back-Alley Deal", 2, 'MF', 'rr_mf_typo', 'peril', 'enc'],
  [14, "Talk Fast", 1, 'F', 'f1', 'df', 'enc'],
  [15, "Talented Performer", 2, 'F', 'rr_ff', 'df', 'enc'],
  [16, "Old Friend", 2, 'F', 'bx', 'move', 'enc'],
  [17, "Lucky Find", 1, 'F', 'f1', 'none', 'item'],
  [18, "Underhanded Scheme", 2, 'F', 's1', 'df', 'enc'],
  [19, "Hidden Compartment", 2, 'F', 'bx', 'noprev', 'item'],
  [20, "Familiar Face", 1, 'FC', 'f1', 'move', 'enc'],
  [21, "Complex Apparatus", 2, 'FC', 'rr_ff', 'peril', 'lock'],
  [22, "Sophisticated Device", 3, 'FC', 'rr_any', 'diff', 'lock'],
  [23, "Junction Box", 1, 'FC', 's1', 'none', 'lock'],
  [24, "Clue Fragment", 2, 'FC', 'bx', 'noprev', 'info'],
  [25, "Formal Introduction", 3, 'FC', 'p1f', 'move', 'enc'],
  [26, "Connect the Pieces", 2, 'FC', 'rr_ff', 'none', 'info'],
  [27, "Gathering Facts", 1, 'C', 'f1', 'none', 'info'],
  [28, "Puzzling Advice", 2, 'C', 'rr_cm', 'df', 'info'],
  [29, "Mysterious Code", 2, 'C', 's1', 'none', 'info'],
  [30, "Cryptic Message", 1, 'C', 'f1', 'diff', 'info'],
  [31, "Restricted Knowledge", 2, 'C', 'bx', 'df', 'info'],
  [32, "Lost Key", 2, 'C', 's1', 'noprev', 'item'],
  [33, "The Fixer", 1, 'CM', 'f1', 'none', 'enc'],
  [34, "Suspicious Stranger", 2, 'CM', 'rr_cm', 'move', 'enc'],
  [35, "The Brain", 3, 'FC', 'sx', 'none', 'enc'],
  [36, "Cursed Object", 1, 'CM', 'f1', 'horror', 'item'],
  [37, "Unsettling Oddity", 2, 'CM', 'f2', 'horror', 'enc'],
  [38, "Forced Shutdown", 3, 'CM', 'p1c', 'peril', 'lock'],
  [39, "Persuasive Argument", 2, 'CM', 'rr_cm', 'df', 'enc'],
  [40, "Unusual Package", 2, 'MFC', 'f2', 'none', 'item'],
  [41, "Secret Rendezvous", 3, 'MFC', 'sx', 'df', 'enc'],
  [42, "Chance Encounter", 1, 'MFC', 'f1', 'move', 'enc'],
  [43, "Missing Parts", 2, 'MFC', 'rr_any', 'none', 'item'],
  [44, "Strange Box", 3, 'MFC', 'rec', 'noprev', 'item'],
  [45, "Corrupt Official", 3, 'MFC', 'rr_any', 'df2npc', 'enc'],
  [46, "The Ringleader", 3, 'MFC', 'f2', 'df2npc', 'enc'],
  [47, "Remarkable Discovery", 3, 'MFC', 'rec', 'none', 'item'],
].map(r => ({ n: r[0], name: r[1], k: r[2], sk: r[3], pass: r[4], fail: r[5], kind: r[6] }));
// Spoiler cards in the same deck.
const SG_DECK_SPOILER = { herring: 48, trap: 49, twist: 50 };
// Which kind of card suits which kind of plot point, with weights.
const SG_DECK_FIT = {
  info: { info: 6, lock: 2, enc: 1 },
  enc: { enc: 6, lock: 1 },
  treasure: { item: 6, lock: 3 },
  contraband: { item: 6, lock: 3 },
};

// ---------------------------------------------------------------- genres
// places: [phrase, short name for titles]
// items:  [name, kind] with kind info / enc / treasure / contraband
// foes:   [group (plural), one NPC, many NPCs, role] role: brawler, shooter, scout, animal
// terrain: pieces for the table, with what they do in brackets
// hazard: what fills a perilous area. cover: what fills an obscuring area.
// quotes: taglines.
const SG_GENRES = {
  Action: {
    hazard: 'flames', cover: 'smoke',
    places: [['a half-built skyscraper', 'Skyline Tower'], ['a container port at night', 'Pier Nine'], ['a mountain highway checkpoint', 'Redline Pass'], ['an airport hangar', 'Hangar Twelve'], ['a downtown parking garage', 'Level Five'], ['a railway bridge over a gorge', 'The Gorge Bridge']],
    items: [['Detonator Codes', 'info'], ['Black Box Recorder', 'info'], ['Protected Witness', 'enc'], ['Getaway Pilot', 'enc'], ['Case of Bearer Bonds', 'treasure'], ['Prototype Body Armour', 'treasure'], ['Stolen Rifle Crate', 'contraband'], ['Armed Warhead', 'contraband']],
    foes: [['hired mercenaries', 'Mercenary', 'Mercenaries', 'shooter'], ['rogue commandos', 'Commando', 'Commandos', 'shooter'], ['corrupt security guards', 'Guard', 'Guards', 'brawler'], ['armed smugglers', 'Smuggler', 'Smugglers', 'shooter'], ['rival strike teams', 'Operative', 'Operatives', 'scout'], ['bribed dock police', 'Officer', 'Officers', 'brawler']],
    terrain: ['Shipping containers or concrete blocks (block line-of-sight)', 'Parked vehicles (difficult)', 'A rooftop gap or scaffold edge (perilous)', 'Burning wreckage (perilous)', 'Smoke drifting off a fire (obscuring)', 'Low barriers (difficult)'],
    quotes: ['"Get in, get it, get out. The first part is easy."', '"The plan was solid. Then the plan met the enemy."', '"Somebody is going to be late for dinner."'],
  },
  Crime: {
    hazard: 'a gas leak', cover: 'steam',
    places: [['a back-room card club', 'The Back Room Club'], ['a shuttered pawn shop', 'Silver Pawn'], ['a rain-slick alley behind a theatre', 'Stage Door Alley'], ['a harbour warehouse', 'The Pier Warehouse'], ['a speakeasy cellar', 'The Cellar'], ['a courthouse records vault', 'The Records Vault']],
    items: [['Ledger of Payoffs', 'info'], ['Wiretap Recording', 'info'], ['Frightened Bookkeeper', 'enc'], ['Crooked Judge', 'enc'], ['Case of Marked Bills', 'treasure'], ['Diamond Necklace', 'treasure'], ['Crate of Bootleg Whisky', 'contraband'], ['Satchel of Counterfeit Plates', 'contraband']],
    foes: [['mob enforcers', 'Enforcer', 'Enforcers', 'brawler'], ['crooked detectives', 'Detective', 'Detectives', 'shooter'], ['gangsters in fedoras', 'Gangster', 'Gangsters', 'shooter'], ['hired torpedoes', 'Torpedo', 'Torpedoes', 'shooter'], ['dock-gang muscle', 'Thug', 'Thugs', 'brawler'], ['rival family soldiers', 'Soldier', 'Soldiers', 'brawler']],
    terrain: ['Brick buildings (block line-of-sight)', 'Parked cars (difficult)', 'Stacked crates (difficult)', 'Steam and cigar smoke (obscuring)', 'An open trapdoor or rooftop gap (perilous)', 'Low walls and fences (difficult)'],
    quotes: ['"Everybody is on the take. Tonight you find out who pays best."', '"The books do not balance. Somebody is going to have to."', '"A square deal is a rumour. A good alibi is forever."'],
  },
  Espionage: {
    hazard: 'live wires', cover: 'smoke',
    places: [['an embassy ballroom', 'The Embassy Ball'], ['a Cold War checkpoint', 'Checkpoint Nine'], ['a safe house above a bakery', 'The Safe House'], ['a night train to the border', 'The Night Express'], ['a casino on the Riviera', 'Riviera Casino'], ['a hidden radio station', 'Station Zero']],
    items: [['Microfilm Canister', 'info'], ['Cipher Book', 'info'], ['Double Agent', 'enc'], ['Defecting Scientist', 'enc'], ['Diplomatic Pouch', 'treasure'], ['Gold Bullion Case', 'treasure'], ['Radio Beacon', 'contraband'], ['Nerve Agent Vial', 'contraband']],
    foes: [['secret police', 'Agent', 'Agents', 'shooter'], ['embassy guards', 'Guard', 'Guards', 'brawler'], ['foreign operatives', 'Operative', 'Operatives', 'scout'], ['hired assassins', 'Assassin', 'Assassins', 'shooter'], ['counter-intelligence men', 'Watcher', 'Watchers', 'scout'], ['border sentries', 'Sentry', 'Sentries', 'shooter']],
    terrain: ['Curtained walls and partitions (block line-of-sight)', 'Marble columns (block line-of-sight)', 'Banquet tables (difficult)', 'A skylight or balcony edge (perilous)', 'Cigarette smoke (obscuring)', 'Potted palms and screens (difficult)'],
    quotes: ['"Trust nobody. Especially the person who told you that."', '"Everyone in this room is lying. Only some of them are armed."', '"The mission is simple. The people are the problem."'],
  },
  Fantasy: {
    hazard: 'arcane fire', cover: 'enchanted mist',
    places: [['a ruined watchtower', 'The Broken Watch'], ['a goblin market under a bridge', 'Troll Bridge Market'], ['a moonlit standing circle', 'The Moon Ring'], ['a dwarven forge hall', 'The Forge Hall'], ['a haunted crossroads inn', 'The Last Inn'], ['a dragon-scorched village', 'Ashfall']],
    items: [['Spellbook Page', 'info'], ['Prophecy Scroll', 'info'], ['Exiled Wizard', 'enc'], ['Wandering Bard', 'enc'], ['Dragon-Tooth Crown', 'treasure'], ['Elven Blade', 'treasure'], ['Barrel of Black Powder', 'contraband'], ['Vial of Wyrm Venom', 'contraband']],
    foes: [['goblin raiders', 'Goblin', 'Goblins', 'brawler'], ['hired sellswords', 'Sellsword', 'Sellswords', 'brawler'], ['cultists of the old gods', 'Cultist', 'Cultists', 'brawler'], ['wolf riders', 'Wolf Rider', 'Wolf Riders', 'animal'], ['orc archers', 'Archer', 'Archers', 'shooter'], ['the crown\'s knights', 'Knight', 'Knights', 'brawler']],
    terrain: ['Ruined walls and standing stones (block line-of-sight)', 'Thick briars (difficult)', 'A chasm or rotten bridge (perilous)', 'Enchanted mist (obscuring)', 'Fallen timber (difficult)', 'A boggy pool (perilous)'],
    quotes: ['"The old magic wakes. It is in a bad mood."', '"Every dragon hoard has a thief. Tonight there are several."', '"The prophecy is vague. The swords are not."'],
  },
  Heist: {
    hazard: 'laser trip wires', cover: 'knockout gas',
    places: [['a private bank vault', 'The Vault'], ['a museum after hours', 'Midnight Museum'], ['a casino counting room', 'The Counting Room'], ['a jeweller on the high street', 'Diamond Row'], ['an armoured car depot', 'Depot Seven'], ['an auction house cellar', 'The Auction Cellar']],
    items: [['Floor Plans', 'info'], ['Guard Rota', 'info'], ['Inside Man', 'enc'], ['Safecracker', 'enc'], ['Bag of Uncut Gems', 'treasure'], ['Gold Ingots', 'treasure'], ['Alarm Override Box', 'contraband'], ['Smuggled Detonators', 'contraband']],
    foes: [['private security guards', 'Guard', 'Guards', 'shooter'], ['vault sentries', 'Sentry', 'Sentries', 'shooter'], ['off-duty police', 'Officer', 'Officers', 'brawler'], ['hired bodyguards', 'Bodyguard', 'Bodyguards', 'brawler'], ['rival crooks', 'Crook', 'Crooks', 'shooter'], ['alarm response men', 'Responder', 'Responders', 'scout']],
    terrain: ['Display cases and counters (difficult)', 'Vault walls and pillars (block line-of-sight)', 'Laser grid (perilous)', 'Skylight or air shaft (perilous)', 'Knockout gas (obscuring)', 'Rope barriers and crates (difficult)'],
    quotes: ['"The plan has eleven steps. Step six is the only one that matters."', '"Nobody gets hurt. That is the plan. It will not survive."', '"Quiet hands, quick feet, deaf ears."'],
  },
  Horror: {
    hazard: 'a spreading blight', cover: 'creeping fog',
    places: [['a fog-bound graveyard', 'Gravehill'], ['an abandoned asylum', 'Ashby Asylum'], ['a lighthouse on a dead coast', 'Dead Light'], ['a cellar beneath a chapel', 'The Chapel Cellar'], ['a village where nobody answers the door', 'Silent Hollow'], ['a derelict funfair', 'Carrion Fair']],
    items: [['Diary of the Last Keeper', 'info'], ['Black Mass Pages', 'info'], ['Terrified Survivor', 'enc'], ['Hermit Priest', 'enc'], ['Reliquary of Bone', 'treasure'], ['Silver Crucifix', 'treasure'], ['Sealed Coffin', 'contraband'], ['Jar of Grave Dust', 'contraband']],
    foes: [['shambling ghouls', 'Ghoul', 'Ghouls', 'brawler'], ['robed cultists', 'Cultist', 'Cultists', 'brawler'], ['hungry hounds', 'Hound', 'Hounds', 'animal'], ['restless dead', 'Wight', 'Wights', 'brawler'], ['possessed villagers', 'Villager', 'Villagers', 'brawler'], ['things in the fog', 'Stalker', 'Stalkers', 'scout']],
    terrain: ['Crypts and chapel walls (block line-of-sight)', 'Gravestones and fallen trees (difficult)', 'A half-open grave or well (perilous)', 'Creeping fog (obscuring)', 'Iron fences (difficult)', 'Rotten floorboards (perilous)'],
    quotes: ['"The dead keep their own counsel. Mostly."', '"Do not go down to the cellar. You will, of course."', '"Something is wrong with the quiet."'],
  },
  Jungle: {
    hazard: 'quicksand', cover: 'jungle mist',
    places: [['an overgrown mission station', 'The Mission Ruins'], ['a jungle airstrip', 'Green Strip'], ['a drowned temple', 'The Drowned Temple'], ['a riverside trading post', 'The Muddy Post'], ['a rope bridge over a ravine', 'Widow Bridge'], ['a cliffside Lemurian ruin', 'Lemuria Steps']],
    items: [['Expedition Journal', 'info'], ['Carved Tablet Rubbing', 'info'], ['Wounded Guide', 'enc'], ['Captured Botanist', 'enc'], ['Golden Idol', 'treasure'], ['Jade Mask', 'treasure'], ['Crate of Dynamite', 'contraband'], ['Poisoned Dart Case', 'contraband']],
    foes: [['jungle guardians', 'Guardian', 'Guardians', 'scout'], ['rival treasure hunters', 'Hunter', 'Hunters', 'shooter'], ['cannibal tribesmen', 'Warrior', 'Warriors', 'brawler'], ['giant crocodiles', 'Crocodile', 'Crocodiles', 'animal'], ['colonial soldiers', 'Soldier', 'Soldiers', 'shooter'], ['wild boar', 'Boar', 'Boars', 'animal']],
    terrain: ['Thick jungle (block line-of-sight, difficult)', 'Ruined temple walls (block line-of-sight)', 'Swamp and quicksand (perilous)', 'Rope bridge or river crossing (perilous)', 'Jungle mist (obscuring)', 'Fallen logs and vines (difficult)'],
    quotes: ['"The map ends here. The jungle does not."', '"Some treasures want to be found. This one wants a meal."', '"Walk softly. Everything here is hungry."'],
  },
  Mystery: {
    hazard: 'a gas leak', cover: 'fog',
    places: [['a country house during a storm', 'Blackwood Hall'], ['a seaside hotel off-season', 'Grand Marine Hotel'], ['an observatory on the hill', 'The Observatory'], ['a private library after midnight', 'Midnight Library'], ['a stalled train in the snow', 'The Stalled Express'], ['a theatre on opening night', 'Opening Night']],
    items: [['Torn Telegram', 'info'], ['Forged Will', 'info'], ['Frightened Butler', 'enc'], ['Visiting Inspector', 'enc'], ['Missing Heirloom', 'treasure'], ['Locked Strongbox', 'treasure'], ['Poisoned Decanter', 'contraband'], ['Hidden Revolver', 'contraband']],
    foes: [['the household staff', 'Servant', 'Servants', 'brawler'], ['hired heavies', 'Heavy', 'Heavies', 'brawler'], ['suspicious guests', 'Guest', 'Guests', 'shooter'], ['secret society members', 'Member', 'Members', 'brawler'], ['the killer\'s accomplices', 'Accomplice', 'Accomplices', 'shooter'], ['panicked locals', 'Local', 'Locals', 'scout']],
    terrain: ['Library shelves and walls (block line-of-sight)', 'Furniture and tables (difficult)', 'A balcony or open stairwell (perilous)', 'Thick fog or cigar smoke (obscuring)', 'Draped curtains (obscuring)', 'Low garden walls (difficult)'],
    quotes: ['"Everyone in this house has a motive. One of them has a plan."', '"The butler did not do it. The butler knows who did."', '"There is always one clue nobody wanted found."'],
  },
  Noir: {
    hazard: 'a broken pipe', cover: 'fog',
    places: [['a rain-soaked street corner', 'Rainy Corner'], ['a jazz club with a back office', 'Blue Note Club'], ['a flophouse on the east side', 'The Eastside Flophouse'], ['a dockside diner', 'The Pier Diner'], ['a precinct basement', 'The Precinct Basement'], ['a hotel with a bad reputation', 'The Hotel Aurora']],
    items: [['Blackmail Photographs', 'info'], ['Dead Man\'s Letter', 'info'], ['Femme Fatale', 'enc'], ['Honest Cop', 'enc'], ['Envelope of Cash', 'treasure'], ['Pearl Necklace', 'treasure'], ['Hidden Revolver', 'contraband'], ['Bag of Powder', 'contraband']],
    foes: [['crooked cops', 'Cop', 'Cops', 'shooter'], ['mob muscle', 'Goon', 'Goons', 'brawler'], ['gunmen on a payroll', 'Gunman', 'Gunmen', 'shooter'], ['jealous husbands', 'Husband', 'Husbands', 'brawler'], ['hired shadows', 'Shadow', 'Shadows', 'scout'], ['bribed bellhops', 'Bellhop', 'Bellhops', 'scout']],
    terrain: ['Brick walls and tenements (block line-of-sight)', 'Parked sedans (difficult)', 'Rain barrels and bins (difficult)', 'Fog off the river (obscuring)', 'Fire escape or open elevator shaft (perilous)', 'Neon-lit alley mouth (difficult)'],
    quotes: ['"It was a quiet night. Then somebody paid me to ask questions."', '"Trouble has a certain walk. This one was wearing heels."', '"In this town, the truth is a luxury."'],
  },
  Pirates: {
    hazard: 'hot tar and fire', cover: 'cannon smoke',
    places: [['a smugglers\' cove at low tide', 'Cutlass Cove'], ['a ship aground on a reef', 'The Wreck'], ['a harbour tavern', 'The Salty Dog'], ['a fortress on a headland', 'Fort Bleak'], ['a jungle island beach', 'Skull Beach'], ['the deck of a boarded galleon', 'The Boarded Deck']],
    items: [['Treasure Map', 'info'], ['Captain\'s Log', 'info'], ['Marooned Sailor', 'enc'], ['Governor\'s Daughter', 'enc'], ['Chest of Doubloons', 'treasure'], ['Jewelled Cutlass', 'treasure'], ['Barrels of Gunpowder', 'contraband'], ['Smuggled Rum', 'contraband']],
    foes: [['navy marines', 'Marine', 'Marines', 'shooter'], ['rival pirates', 'Buccaneer', 'Buccaneers', 'brawler'], ['mutinous crew', 'Mutineer', 'Mutineers', 'brawler'], ['the governor\'s guard', 'Redcoat', 'Redcoats', 'shooter'], ['cursed sailors', 'Revenant', 'Revenants', 'brawler'], ['harbour toughs', 'Cutthroat', 'Cutthroats', 'brawler']],
    terrain: ['Cargo and cannon (difficult)', 'Ship hulls and sails (block line-of-sight)', 'Rotting planks over water (perilous)', 'Cannon smoke (obscuring)', 'Rigging and ropes (difficult)', 'Deep tide pools (perilous)'],
    quotes: ['"Dead men tell no tales. Dead men also have no use for gold."', '"The tide will not wait, and neither will the navy."', '"Every map lies. This one lies with confidence."'],
  },
  'Sci-Fi': {
    hazard: 'venting plasma', cover: 'coolant steam',
    places: [['a derelict space station', 'Station Kappa'], ['a freighter in dry dock', 'The Dry Dock'], ['a colony outpost on a dust world', 'Dustfall Outpost'], ['an orbital data vault', 'The Data Vault'], ['a spaceport cantina', 'The Port Cantina'], ['a mining platform above a gas giant', 'The Gas Giant Platform']],
    items: [['Navigation Core', 'info'], ['Encrypted Datapad', 'info'], ['Stranded Engineer', 'enc'], ['Rogue Android', 'enc'], ['Power Crystal', 'treasure'], ['Alien Artifact', 'treasure'], ['Stolen Blaster Crate', 'contraband'], ['Experimental Reactor Cell', 'contraband']],
    foes: [['corporate security troops', 'Trooper', 'Troopers', 'shooter'], ['space pirates', 'Raider', 'Raiders', 'shooter'], ['malfunctioning robots', 'Drone', 'Drones', 'brawler'], ['alien scavengers', 'Scavenger', 'Scavengers', 'scout'], ['bounty hunters', 'Hunter', 'Hunters', 'shooter'], ['mutated stowaways', 'Stowaway', 'Stowaways', 'animal']],
    terrain: ['Bulkheads and machinery (block line-of-sight)', 'Cargo crates (difficult)', 'A vented corridor (perilous)', 'Coolant steam (obscuring)', 'Broken gantry or open airlock (perilous)', 'Cable-strewn floor (difficult)'],
    quotes: ['"Nobody can hear you in space. Nobody is listening, either."', '"The manifest says empty. The manifest is lying."', '"The ship is fine. It is the passengers who are the problem."'],
  },
  Superhero: {
    hazard: 'falling debris', cover: 'dust',
    places: [['a city plaza under siege', 'Founders Plaza'], ['a research tower roof', 'Apex Tower'], ['a collapsing subway tunnel', 'Line Nine'], ['a villain\'s hidden lair', 'The Lair'], ['a rooftop above a parade', 'The Parade Rooftop'], ['a chemical plant at dusk', 'Plant Seven']],
    items: [['Villain\'s Master Plan', 'info'], ['Hacked Security Feed', 'info'], ['Kidnapped Reporter', 'enc'], ['Reformed Henchman', 'enc'], ['Power Core', 'treasure'], ['Mystic Gauntlet', 'treasure'], ['Gas Bomb Cache', 'contraband'], ['Mutagen Canisters', 'contraband']],
    foes: [['masked henchmen', 'Henchman', 'Henchmen', 'brawler'], ['robot guards', 'Robot', 'Robots', 'brawler'], ['elite squad members', 'Elite', 'Elites', 'shooter'], ['mind-controlled citizens', 'Thrall', 'Thralls', 'brawler'], ['gadget-armed thieves', 'Gadgeteer', 'Gadgeteers', 'shooter'], ['mutated beasts', 'Beast', 'Beasts', 'animal']],
    terrain: ['Toppled billboards and walls (block line-of-sight)', 'Wrecked cars (difficult)', 'A shattered street or open sewer (perilous)', 'Settling dust (obscuring)', 'Rubble piles (difficult)', 'Live power cables (perilous)'],
    quotes: ['"With great power comes a great mess to clean up."', '"Somebody call the heroes. Wait, that is you."', '"The city is on fire. Again."'],
  },
  War: {
    hazard: 'a minefield', cover: 'battlefield smoke',
    places: [['a bombed-out village', 'The Ruined Village'], ['a river crossing at dawn', 'The Bridge at Dawn'], ['a field hospital', 'The Field Hospital'], ['a mountain pass fort', 'Fort Pass'], ['a railway junction', 'The Railhead'], ['a farmhouse behind enemy lines', 'The Farmhouse']],
    items: [['Intercepted Orders', 'info'], ['Codebook', 'info'], ['Downed Pilot', 'enc'], ['Resistance Contact', 'enc'], ['Regimental Strongbox', 'treasure'], ['Captured Eagle Standard', 'treasure'], ['Ammunition Dump', 'contraband'], ['Field Radio', 'contraband']],
    foes: [['enemy patrols', 'Soldier', 'Soldiers', 'shooter'], ['elite stormtroopers', 'Stormtrooper', 'Stormtroopers', 'shooter'], ['hunting snipers', 'Sniper', 'Snipers', 'scout'], ['collaborator militia', 'Militiaman', 'Militiamen', 'brawler'], ['border guards', 'Guard', 'Guards', 'shooter'], ['straggling deserters', 'Deserter', 'Deserters', 'scout']],
    terrain: ['Ruined walls and rubble (block line-of-sight)', 'Barbed wire and trenches (difficult)', 'A minefield or crater (perilous)', 'Battlefield smoke (obscuring)', 'Sandbags and low walls (difficult)', 'A shattered bridge (perilous)'],
    quotes: ['"The orders are clear. The map is not."', '"Hold the line. Preferably with the line still holding."', '"Behind enemy lines, every shadow has a rifle."'],
  },
  Western: {
    hazard: 'a burning wagon', cover: 'dust',
    places: [['a one-street prairie town', 'Dry Gulch'], ['a train stalled on the trestle', 'Trestle Junction'], ['a silver mine entrance', 'Silver Spur Mine'], ['a saloon at high noon', 'The Rusty Spur'], ['a canyon stagecoach pass', 'Red Canyon'], ['a ranch under siege', 'Lazy K Ranch']],
    items: [['Deed to the Mine', 'info'], ['Telegraph Message', 'info'], ['Frightened Sheriff', 'enc'], ['Travelling Doctor', 'enc'], ['Strongbox of Gold', 'treasure'], ['Silver Pocket Watch', 'treasure'], ['Crate of Dynamite', 'contraband'], ['Barrel of Rye Whisky', 'contraband']],
    foes: [['outlaws', 'Outlaw', 'Outlaws', 'shooter'], ['hired guns', 'Gunslinger', 'Gunslingers', 'shooter'], ['the cattle baron\'s riders', 'Rider', 'Riders', 'shooter'], ['railroad detectives', 'Detective', 'Detectives', 'shooter'], ['spooked cattle', 'Steer', 'Steers', 'animal'], ['bounty hunters', 'Hunter', 'Hunters', 'shooter']],
    terrain: ['Wooden storefronts and barns (block line-of-sight)', 'Water troughs and barrels (difficult)', 'A rickety wooden bridge (perilous)', 'Drifting dust (obscuring)', 'Cactus and brush (difficult)', 'A mine shaft or ravine edge (perilous)'],
    quotes: ['"This town ain\'t big enough. It is also the only one with water."', '"The sun is high and the sheriff is low."', '"Folks around here settle things. Usually all at once."'],
  },
};
const SG_GENRE_NAMES = Object.keys(SG_GENRES);

// ---------------------------------------------------------------- story pieces
// A complication is one sentence that goes after the place in the call to action.
const SG_COMPLICATIONS = [
  'A storm is rolling in and nobody has long.', 'The lights failed an hour ago.', 'The authorities are already on their way.',
  'Half the exits are blocked.', 'Nobody here is who they claim to be.', 'The ground is not as solid as it looks.',
  'Someone raised the alarm too early.', 'Word has spread and a crowd is gathering.', 'The whole place is due to be shut down at dawn.',
  'A rival crew arrived ten minutes ahead of you.', 'Every minute counts, and the clock is already running.', 'Whatever happens next, there will be witnesses.',
];

// Call to action openings. Tokens: {Place} {place} {Major} {major} {Foe} {foe} {Complication} {turns}
const SG_CTA = [
  '{Place}. {Complication} Inside, {major} waits for whoever reaches it first, and {foe} will not make that easy.',
  '{Foe} have {major}, and they plan to be gone before anyone notices. {Complication} Your league has {turns} turns to take it, or take it back.',
  'Tonight it all happens at {place}. {Complication} {Major} is somewhere in the middle of it, and every league on the table knows it.',
  'The rumour was true: {major} is at {place}. So are {foe}. {Complication}',
  'Everything pointed to {place}. {Complication} Now {foe} stand between your league and {major}, and there is no time to be careful.',
];

// Why is your league here? Tokens: {major} {place} {foe}
const SG_HOOKS = [
  'A client with deep pockets hired you to bring back {major}. No questions, no receipts.',
  'You owe someone a favour, and {major} is how it gets repaid.',
  'A rival league got there first once. This time you will not let them.',
  'You followed the rumour of {major} across half the map and the trail ends here.',
  'Someone you trust is caught inside {place}, and {major} is the price of getting them out.',
  'You were only here to watch {foe}. Then {major} turned up and the plan changed.',
  'The authorities will not touch this, so it falls to you to reach {major} first.',
  'You were promised a share of {major}, and you intend to collect it.',
  'Word is that {major} can settle an old score. You brought plenty of those.',
  'A mentor left you a map. It ends at {place}, and {major} is marked in red.',
  'The rent is due and business is slow. {major} pays.',
  'You were never meant to be here. {major} makes it worth the trouble.',
];

// Title patterns. Tokens: {Place} {Foes} (title-case plural)
const SG_TITLES = ['Trouble at {Place}', 'Showdown at {Place}', 'Night at {Place}', 'Last Call at {Place}', 'The {Foes} of {Place}', 'Race for {Place}', 'Before Dawn at {Place}', 'Under Siege at {Place}', 'Nobody Leaves {Place}', 'Welcome to {Place}'];

// ---------------------------------------------------------------- plot point jobs
// Every minor plot point gets a different job, so four minors do four things.
// kinds: which plot point kinds suit it. uses: conflicts (two things that use
// the same key are never combined). tag: shown as a chip, matches the tags in
// Scenario Design. vp: victory points it is worth. needsMajor: refers to it.
// text(c, r): the rule text. c has the other plot points, r is a random helper.
const SG_JOBS = [
  { id: 'key', kinds: ['info', 'treasure', 'contraband'], needsMajor: true, uses: ['keybonus'], text: c => `A character holding it gets a +1 bonus on the plot point challenge for ${c.majorThe}.` },
  { id: 'guide', kinds: ['enc'], tag: 'Wandering', uses: ['wander'], text: () => `Wandering. While nobody holds it, it moves 1d8" in a random direction at the end of each turn.` },
  { id: 'double', kinds: ['treasure', 'contraband', 'enc'], vp: 2, uses: ['vp'], text: () => `Worth 2 victory points instead of 1.` },
  { id: 'drain', kinds: ['contraband', 'treasure', 'info'], uses: ['fortune'], text: () => `When a character takes it, each other player discards one Fortune card of their choice. A player with no Fortune card discards nothing.` },
  { id: 'cache', kinds: ['contraband', 'treasure'], uses: ['reward'], rwd: true, text: () => `The character who passes it draws two Reward cards, keeps one and returns the other to the stack.` },
  { id: 'leverage', kinds: ['info', 'enc'], uses: ['vp'], text: () => `The league holding it at the end of the game takes 1 victory point from one other league of its choice.` },
  { id: 'nodrop', kinds: ['info', 'treasure', 'enc'], tag: 'No-Drop', uses: ['hold'], text: () => `No-drop. Once claimed it cannot be dropped, transferred or lost.` },
  { id: 'bound', kinds: ['info', 'treasure', 'contraband'], tag: 'Bound', uses: ['bound'], rwd: true, text: () => `Bound. It stays on the table after it is passed. Every league may pass it once, and each draws its own Reward card when it does.` },
  { id: 'late', kinds: ['info', 'enc', 'contraband', 'treasure'], tag: 'Placed later', uses: ['late'], text: (c, r) => `Not placed at set-up. At the end of turn #${r.int(2, 3)} the Director places it ${r.pick(['touching the centre of the table', 'in the middle of any table quarter', 'on the side of the table furthest from the Director'])}, in full view of everyone.` },
  { id: 'recruit', kinds: ['enc'], uses: ['backup'], text: () => `The league that takes it gains one random Level 1 Backup character (Brawler, Shooter, Animal or Scout) until the end of the scenario. Place it in contact with the character who passed the plot point.` },
  { id: 'tonic', kinds: ['contraband', 'treasure'], uses: ['recover'], text: () => `The league holding it gets a +1 bonus on its Recovery checks.` },
  { id: 'tipoff', kinds: ['info', 'enc'], uses: ['fortune'], text: () => `When a character takes it, its league draws one Fortune card.` },
  { id: 'edge', kinds: ['info', 'treasure', 'contraband'], uses: ['reroll'], text: () => `Once per turn, the character holding it may re-roll one die on a plot point challenge.` },
  { id: 'trap', kinds: ['treasure', 'contraband'], uses: ['trap'], text: () => `Booby-trapped. The first character to fail its plot point challenge is injured automatically, with no Health check. The trap only goes off once.` },
  { id: 'curse', kinds: ['treasure'], vp: 2, uses: ['vp', 'curse'], text: () => `Cursed. The character holding it is hindered on Brawl and Shoot, and it is worth 2 victory points instead of 1.` },
];

// What the major plot point does on top of being worth 3 victory points.
// A null job is a plain major plot point.
const SG_MAJOR_JOBS = [
  { id: 'plain', w: 4, uses: [], text: null },
  { id: 'heavy', w: 2, uses: ['carry'], text: () => `Heavy. A character holding it cannot rush, and its move is at most 8".` },
  { id: 'hunted', w: 2, uses: ['target'], text: () => `Marked. While a character holds it, every other league gets a +1 bonus on Shoot and Brawl against that character.` },
  { id: 'wanders', w: 1, uses: ['majorMove', 'wander'], tag: 'Wandering', text: () => `Wandering. While nobody holds it, it moves 1d8" in a random direction at the end of each turn.` },
  { id: 'perilheart', w: 1, uses: ['heart'], text: c => `It sits inside a 5" perilous area (${c.hazard}). Treat the whole area as perilous terrain.` },
];

// ---------------------------------------------------------------- peril and challenge beats
// A short scene for every plot point: why reaching it is dangerous (peril) and
// what the character does once there (challenge). Fiction only. The cards decide
// the test, so a beat never names a skill, a number or a result.
// Tokens: {hazard} from the genre, {foes} the opposition group.
const SG_BEATS = {
  info: {
    peril: [
      'The only way to it runs along a ledge that is already breaking up.',
      'Someone rigged the hiding place, and the thread is almost too fine to see.',
      'It lies in the open, under the eyes of every one of the {foes}.',
      'The room around it is filling with {hazard}.',
      'A watchman sits right beside it, and he is only pretending to sleep.',
      'The shelves above it lean further with every footstep.',
    ],
    challenge: [
      'Make sense of it before the ink, the signal or your nerve gives out.',
      'Piece the fragments together while the shouting gets closer.',
      'Find the one line that matters in a pile of lies.',
      'Copy what you can before someone notices it has moved.',
      'Prise it out of its hiding place without tearing it apart.',
      'Crack the cipher with whatever is in your pockets.',
    ],
  },
  enc: {
    peril: [
      'Two of the {foes} are leaning on them, and neither likes company.',
      'They are armed, frightened and ready to do something foolish.',
      'The floor between you and them is slick, rotten or worse.',
      'Their guard dog has already seen you.',
      'They have backed into a corner that {hazard} is creeping toward.',
      'A crowd presses round them, and anyone in it could be holding a blade.',
    ],
    challenge: [
      'Talk them round, buy them off or drag them out. Decide fast.',
      'Get the truth out of them before they change their story.',
      'Convince them you are the safest choice in the room.',
      'Cut them loose and get them on their feet.',
      'Win their trust while someone else is calling their name.',
      'Stop them bolting and make them say where it is.',
    ],
  },
  treasure: {
    peril: [
      'The plinth sits on a plate that clicks when weight shifts.',
      'Getting there means a jump nobody sensible would try.',
      'Something that guards it has just woken up.',
      'The ground around it is giving way, one slab at a time.',
      'A marksman has had it in view all evening.',
      'Its last owner is still lying beside it, and so is whatever got them.',
    ],
    challenge: [
      'Lift it free without setting off what holds it.',
      'Open the case before the lock jams for good.',
      'Tell the real one from the very good copy.',
      'Wrap it, strap it and get a firm grip on something that does not want to be held.',
      'Work it loose while the whole place shakes.',
      'Haul it out of the dark before the light dies.',
    ],
  },
  contraband: {
    peril: [
      'One spark near these crates and nobody goes home.',
      'The load has shifted and is one nudge from coming down.',
      'The owners left a surprise for anyone who came looking.',
      'Something is leaking from it, and the fumes make the room swim.',
      'It sits in the one spot every enemy can see.',
      'The planks under it sag over a long drop.',
    ],
    challenge: [
      'Make it safe, or at least safe enough to carry.',
      'Find the right crate among the wrong ones.',
      'Break the seals before someone raises the alarm.',
      'Shift the weight without waking it up.',
      'Get it onto your shoulder and keep your footing.',
      'Pull the right pin, peg or cord.',
    ],
  },
};
const SG_MAJOR_BEATS = {
  peril: [
    'Every approach is covered, and the last stretch has no cover at all.',
    'The whole centre of the place is coming apart around it.',
    'Whoever put it there expected you, and they were thorough.',
    'The {foes} have saved their worst for anyone who gets this close.',
    'A wall of {hazard} stands between you and it.',
  ],
  challenge: [
    'This is what you came for. Get your hands on it and do not let go.',
    'Beat the final lock while the clock runs down and everyone closes in.',
    'Take charge of it before anyone else can claim they saw it first.',
    'Free it, shoulder it and turn for home.',
    'Do in seconds what was meant to take an hour.',
  ],
};

// ---------------------------------------------------------------- scenario frames
// The shape of the scenario: who deploys where, how plot points are placed and
// how it is won. "core" frames follow Core Rules scenarios #1 to #6.
// players: [min, max]. modes: where it works. deploy: [preset, weight]
// pp(c): how plot points are placed. victory(c): how it is won.
const SG_STD_VP = c => `At the end of turn #${c.turns}, each league scores 3 victory points for the major plot point it holds and 1 for each minor plot point it holds${c.vpNotes}. The league with the most victory points wins. If leagues tie, the one holding the major plot point wins.`;
const SG_PP_NORMAL = () => `The major plot point goes in the centre of the table. Starting with the Director, players take turns placing the four minor plot points. Every plot point must be over 6" from the table sides and from every other plot point. All plot points are placed openly.`;

const SG_FRAMES = {
  smash: {
    name: 'Smash and Grab', core: true, ref: 'Core Rules p. 79 (scenario #1)', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['sides', 3], ['corners', 2], ['scattered', 1]], turns: [6, 6, 6, 7, 5, 8],
    cta: 'Grab what you can and keep it.', pp: SG_PP_NORMAL, victory: SG_STD_VP,
    blurb: 'The plain race for the objectives: everyone deploys, everyone runs for the plot points.',
  },
  lostkeys: {
    name: 'The Lost Keys', core: true, ref: 'Core Rules p. 79 (scenario #2)', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['scattered', 1]], turns: [6, 6, 7],
    cta: 'Find the key before you try the door.', pp: SG_PP_NORMAL, victory: SG_STD_VP,
    special: () => ({ name: 'The Lost Keys', text: `A character cannot attempt the major plot point unless they are holding a minor plot point.` }),
    blurb: 'The major plot point is locked until somebody holds a minor one.',
  },
  trail: {
    name: 'The Trail of Clues', core: true, ref: 'Core Rules p. 80 (scenario #3)', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['corners', 1]], turns: [6, 6, 7], noMajorAtSetup: true, jobExclude: ['late', 'key'],
    noRules: ['guards', 'strict', 'heart', 'moving', 'slippery'],
    cta: 'Follow the trail. Whoever cracks the first clue finds the real prize.',
    pp: c => `Do not place the major plot point at set-up. Take turns placing one minor plot point 12" from each table corner. The first player to pass a minor plot point places the major plot point (as well as drawing ${c.dk ? 'a Scenario card' : 'a Reward'} as normal). It must be over 6" from that player's characters and over 6" from all table sides.`,
    victory: SG_STD_VP,
    blurb: 'The major plot point only appears once somebody follows the first clue.',
  },
  signfour: {
    name: 'The Sign of Four', core: true, ref: 'Core Rules p. 80 (scenario #4)', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['corners', 1]], turns: [6, 6, 7], redHerring: true, allNoDrop: true, uses: ['hold'],
    cta: 'Trust nothing you pick up. Some of it was left for you on purpose.',
    pp: SG_PP_NORMAL, victory: SG_STD_VP,
    special: () => ({ name: 'Sign of Four', text: `All plot points are no-drop for this scenario: they cannot be dropped, transferred or lost.` }),
    blurb: 'Every plot point is no-drop, and a Red Herring is shuffled in with the cards that are drawn for plot points.',
  },
  delivery: {
    name: 'Dangerous Delivery', core: true, ref: 'Core Rules p. 81 (scenario #5)', players: [1, 2], modes: ['Versus', 'Solo'], roles: ['Attackers', 'Defenders'],
    deploy: [['corners', 1]], turns: [6, 6, 7], noPPRules: true, uses: ['roles'], noSpoiler: true,
    jobOnly: ['double', 'leverage', 'tonic', 'curse', 'guide'], majorJobOnly: ['plain', 'heavy', 'hunted'],
    noRules: ['nodrop', 'strict', 'hot', 'moving', 'heart', 'guards', 'alarm', 'shortcut', 'underdog', 'target', 'local', 'truce', 'crowd', 'raiders', 'closing', 'slippery'],
    ctas: ['{Place}. {Complication} {Major} is on the move, and {foe} mean to stop it before it reaches the edge of the table.', 'The goods are in hand and the way out is long. {Complication} At {place}, {foe} are waiting.'],
    cta: 'One side runs. The other side stops them.',
    pp: () => `The Director chooses to be the Attackers or the Defenders. The Attackers start the scenario holding the major plot point and minor plot points 1 and 2, each held by a different attacking character, so no Attacker starts holding more than one. The Defenders place minor plot points 3 and 4 as normal, over 6" from the table sides and from each other. The Defenders cannot attempt or pass plot points.`,
    victory: c => `The Attackers score only the plot points they hold when they break through: a character holding plot points that moves off the table within 12" of the Defenders' deployment corner takes the plot point rewards with them. The Defenders score every other plot point at the end of turn #${c.turns}. Score 3 victory points for the major plot point and 1 for each minor${c.vpNotes}. The league with the most victory points wins.`,
    hooks: ['You are the Attackers, with the goods and a long way to go.', 'You are the Defenders, and nothing leaves the table on your watch.'],
    blurb: 'One league carries the goods across the table. The other has to stop them.',
  },
  deathtrap: {
    name: 'The Death Trap', core: true, ref: 'Core Rules p. 82 (scenario #6)', players: [1, 2], modes: ['Versus', 'Solo'], roles: ['Attackers', 'Defenders'],
    deploy: [['special', 1]], turns: [6, 6, 7], noMajor: true, noPPRules: true, uses: ['roles'], noSpoiler: true,
    jobExclude: ['late', 'bound'], noRules: ['strict', 'hot', 'moving', 'heart', 'underdog', 'target', 'local', 'truce', 'shortcut', 'raiders', 'closing', 'slippery'],
    ctas: ['{Place}. {Complication} One leader is cut off, {foe} are closing in, and the rest of the league is a long way off.', 'Everything pointed to {place}. {Complication} A leader is surrounded, and the people who can save them have not arrived yet.'],
    cta: 'One leader is cut off and surrounded. Their friends have to get there in time.',
    pp: () => `There is no major plot point: the Defending Leader takes its place. The Director chooses to be the Attackers or the Defenders. Defenders deploy their Leader within 6" of one corner and all other characters within 12" of the opposite corner. The Attackers then deploy within 6" of the Defending Leader, but not closer than 1". After leagues deploy, take turns placing the four minor plot points, each over 6" from every friendly character. While the Defending Leader is down, any character may attempt to capture or rescue them as if they were a plot point. If that succeeds, the Defending Leader no longer rolls Recovery checks and from then on counts as a plot point instead of a character.`,
    victory: c => `At the end of turn #${c.turns}, each league scores 1 victory point for each minor plot point it holds${c.vpNotes}. In addition, if the Defending Leader has avoided being knocked out or held by an enemy, the Defenders score 3 victory points. Otherwise the Attackers score them. The league with the most victory points wins.`,
    hooks: ['You are the Attackers. Your enemy is cut off and this is the moment you have waited for.', 'You are the Defenders. Your Leader is surrounded. Everyone else must reach them in time.'],
    blurb: 'A leader is separated from their league and surrounded by the enemy.',
  },
  extraction: {
    name: 'Extraction', core: false, ref: 'Generator original', players: [2, 4], modes: ['Versus', 'Solo'],
    deploy: [['sides', 1]], turns: [6, 7, 7, 8],
    cta: 'Take it and get it out. Your own door is the only one that counts.',
    pp: SG_PP_NORMAL,
    victory: c => `A league wins immediately if a character holding the major plot point moves off the table within 6" of that league's own deployment edge. If nobody does by the end of turn #${c.turns}, each league scores 3 victory points for the major plot point and 1 for each minor plot point it holds${c.vpNotes}, and the league with the most victory points wins. If leagues tie, the one holding the major plot point wins.`,
    blurb: 'Whoever carries the major plot point out through their own edge wins outright.',
  },
  centre: {
    name: 'Hold the Centre', core: false, ref: 'Generator original', players: [2, 4], modes: ['Versus', 'Solo'],
    deploy: [['corners', 2], ['sides', 1]], turns: [6, 7, 7],
    cta: 'Hold the middle and take what you can from the edges.',
    pp: SG_PP_NORMAL,
    special: c => ({ name: 'Hold the Centre', text: `From the end of turn #3, at the end of each turn, the league with the most characters within 6" of the centre of the table takes a Control marker. If leagues tie for the most, nobody takes one. A league with no character in the area cannot take one.` }),
    victory: c => `At the end of turn #${c.turns}, each league scores 3 victory points for the major plot point it holds, 1 for each minor plot point it holds${c.vpNotes}, and 1 for each Control marker it has. The league with the most victory points wins. If leagues tie, the one with more Control markers wins.`,
    blurb: 'Plot points as normal, plus a running score for whoever holds the middle.',
  },
};
Object.assign(SG_FRAMES, {
  twoclues: {
    name: 'Two Clues', core: false, ref: 'Generator original', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['corners', 2], ['sides', 1]], turns: [6, 7, 7], noMajorAtSetup: true, jobExclude: ['late', 'key'],
    noRules: ['guards', 'strict', 'heart', 'moving', 'slippery'],
    cta: 'One clue is a rumour. Two will tell you where to look.',
    pp: () => `Do not place the major plot point at set-up. Take turns placing the four minor plot points, each over 6" from the table sides and from each other. When the second minor plot point is passed, a player whose league did not pass it places the major plot point over 6" from every character and table side, or as far as the table allows. If two have not been passed by the end of turn #3, the Director places it in the centre.`,
    victory: SG_STD_VP,
    blurb: 'The major plot point appears once two clues are in, and the other side chooses where.',
  },
  zerohour: {
    name: 'Zero Hour', core: false, ref: 'Generator original', players: [1, 4], modes: ['Versus', 'Co-op', 'Solo'],
    deploy: [['sides', 2], ['corners', 1]], turns: [6, 7], noMajorAtSetup: true, jobExclude: ['late', 'key'],
    noRules: ['guards', 'strict', 'heart', 'moving', 'slippery'],
    cta: 'The prize is not here yet. Be in the right place when it is.',
    pp: () => `Do not place the major plot point at set-up. Take turns placing the four minor plot points, each over 6" from the table sides and from each other. At the end of turn #3 the major plot point arrives in the centre of the table. A league holding a minor plot point at that moment may move it up to 3" (if several do, the Director's league moves last).`,
    victory: SG_STD_VP,
    blurb: 'The major plot point arrives at the end of turn #3. The first half is about position.',
  },
});
const SG_FRAME_IDS = Object.keys(SG_FRAMES);

const SG_DEPLOY = {
  sides: { label: 'Sides, 6"', short: 'Sides: 6"', text: `Starting with the Director, each player picks a table side and deploys their league within 6" of it. One league per side. Characters deploy over 6" from all plot points and enemies.` },
  corners: { label: 'Corners, 12"', short: 'Corners: 12"', text: `Starting with the Director, each player picks a table corner and deploys their league within 12" of it. One league per corner. Characters deploy over 6" from all plot points and enemies.` },
  scattered: { label: 'Scattered', short: 'Scattered', text: `Starting with the Director, players take turns deploying one character at a time until every league is deployed. The whole table counts as the deployment area. Characters deploy over 6" from all plot points and enemies.` },
  special: { label: 'Special', short: 'Special', text: `See the set-up for how each league deploys.` },
};

// ---------------------------------------------------------------- spoilers
// A spoiler card is shuffled into the Reward stack. It looks like a Reward but
// is not one (Core Rules p. 56).
const SG_SPOILERS = {
  none: { name: 'None', w: 6 },
  herring: { name: 'Red Herring', w: 2, ref: 'Core Rules p. 80', text: c => `Shuffle the Red Herring into the Reward stack. If you draw it, the plot point is not passed: move that plot point 1d8" in a random direction. Then return the Red Herring to the Rewards if 4 or more plot points are still on the table. Otherwise remove it from play.` },
  trap: { name: 'It\'s a Trap!', w: 2, needsFoe: true, ref: 'Core Rules p. 56', text: c => `Shuffle It's a Trap! into the Reward stack. If you draw it, the plot point is not passed. Place one ${c.foe.one} (a non-player character) 1d8" in a random direction from the character who drew it. Set the card aside until the end of the turn, then return it to the Rewards.` },
  twist: { name: 'Unexpected Twist', w: 2, needsTwist: true, ref: 'Core Rules p. 56', text: c => `Shuffle the Unexpected Twist into the Reward stack. If you draw it, the plot point is not passed and the scenario's twist happens right now, instead of at the end of turn #${c.twistTurn}. Then remove the card from play. If the twist has already happened, return the card to the Rewards.` },
};

// ---------------------------------------------------------------- NPC helper
// How an NPC is described: "Level 1 Shooter Backup stats".
function sgNpcStats(c) {
  const role = { brawler: 'Brawler', shooter: 'Shooter', scout: 'Scout', animal: 'Animal' }[c.foe.role] || 'Brawler';
  return `Level ${c.npcLevel} ${role} Backup stats`;
}
const SG_NPC_BASE = `They are non-player characters (Scenarios p. 85). They never play cards and never become the Director.`;

// ---------------------------------------------------------------- special rules
// cat: escalation, asymmetry, terrain, plot, npc, bystander, horror, coop.
// uses: conflict keys. when(c): can this rule appear? w: weight. std: official rule ref.
// text(c, r): the rule text. c is the context, r a random helper.
const SG_RULES = {
  lowvis: { name: 'Low Visibility', cat: 'terrain', uses: ['vis'], w: 2, ref: 'Scenarios p. 86',
    text: (c, r) => r.chance(0.6) ? `Line-of-sight is limited to 12" for all characters.` : `Line-of-sight is limited to 12" for all characters until the end of turn #${r.int(2, 3)}. After that it is normal.` },
  edge: { name: 'On the Edge', cat: 'terrain', uses: ['edge'], w: 2, ref: 'Scenarios p. 86',
    text: (c, r) => `Everything within ${r.pick(['6"', '6"', '12"'])} of the table sides is ${r.pick(['difficult', 'perilous'])}. This starts at the beginning of turn #2, so deployment is not affected.` },
  creeping: { name: 'Creeping Danger', cat: 'escalation', uses: ['edge'], w: 2, when: c => c.turns >= 6,
    text: () => `From the start of turn #3, everything within 6" of the table sides is difficult. From the start of turn #5 it is perilous instead.` },
  hazards: { name: 'Rising Hazard', cat: 'escalation', uses: ['hazard'], w: 3,
    text: c => `From the end of turn #2, at the end of each turn the Director places one 3" perilous area (${c.hazard}) anywhere on the table, over 3" from any plot point. Areas stay until the end of the scenario.` },
  drift: { name: 'Drifting Cover', cat: 'terrain', uses: ['cover'], w: 2,
    text: c => `Place a 6" obscuring area (${c.cover}) in the centre of the table. At the end of each turn it moves 1d8" in a random direction.` },
  heart: { name: 'Perilous Heart', cat: 'terrain', uses: ['heart'], w: 1, when: c => !c.frame.noMajor && !c.frame.noMajorAtSetup && c.frame.id !== 'delivery' && !c.has('heart'),
    text: c => `The major plot point sits in the centre of a 5" perilous area (${c.hazard}). Everything inside that area is perilous.` },
  nodrop: { name: 'No-Drop', cat: 'plot', uses: ['hold'], w: 2, ref: 'Scenarios p. 86', when: c => !c.frame.allNoDrop && !c.has('hold'),
    text: () => `All minor plot points are no-drop. Once claimed, a minor plot point cannot be dropped, transferred or lost.` },
  strict: { name: 'Strict Order', cat: 'plot', uses: ['order'], w: 1, when: c => !c.frame.noMajorAtSetup,
    text: () => `Number the four minor plot points 1 to 4 when they are placed. A minor plot point cannot be attempted until every lower-numbered minor plot point has been passed.` },
  hot: { name: 'Hot Potato', cat: 'escalation', uses: ['majorhold'], w: 2, when: c => !c.frame.noMajor && c.frame.id !== 'delivery' && !c.has('carry'),
    text: () => `At the end of each turn, the player whose character holds the major plot point must discard one Fortune card or the character drops the plot point where they stand. A player with no Fortune card drops it.` },
  moving: { name: 'Moving Prize', cat: 'plot', uses: ['majorMove', 'wander'], w: 1, when: c => !c.frame.noMajor && !c.frame.noMajorAtSetup && !c.has('wander') && !c.has('majorMove'),
    text: () => `At the end of each turn, if nobody holds the major plot point, it moves 1d8" in a random direction (Wandering).` },
  shortcut: { name: 'Shortcut', cat: 'terrain', uses: ['shortcut'], w: 2,
    text: (c, r) => `Place two shortcut markers (${r.pick(['a service tunnel', 'a hidden stair', 'a ladder and rope', 'a secret door'])}) on opposite sides of the table, each over 6" from every plot point. A character that starts its move in contact with one marker may move to the other instead of moving normally, and ends the move in contact with it.` },
  truce: { name: 'Uneasy Truce', cat: 'asymmetry', uses: ['cc'], w: 2, modes: ['Versus'], minPlayers: 2, when: c => c.frame.id !== 'delivery' && c.frame.id !== 'deathtrap',
    text: (c, r) => `Common Cause is in effect until the end of turn #${r.int(2, 3)}: player characters cannot attack each other. From the next turn, every league is an enemy of every other league.` },
  local: { name: 'Home Turf', cat: 'asymmetry', uses: ['turf'], w: 2, modes: ['Versus'], minPlayers: 2, when: c => !c.frame.roles,
    text: () => `After rolling for starting Director, the player with the lowest roll is the Local. Roll again to break ties. Local characters ignore perilous areas for the whole scenario.` },
  underdog: { name: 'Underdog', cat: 'asymmetry', uses: ['catchup'], w: 2, modes: ['Versus'], minPlayers: 2,
    text: () => `At the start of each turn from turn #2, the league with the fewest victory points (counting the plot points it holds) draws one extra Fortune card. If leagues tie for the fewest, nobody draws.` },
  target: { name: 'Public Enemy', cat: 'escalation', uses: ['catchup', 'target'], w: 2, modes: ['Versus'], minPlayers: 2,
    text: () => `At the end of each turn, the league holding the most victory points is Public Enemy until the end of the next turn. Every other league gets a +1 bonus on Shoot and Brawl against its characters. If leagues tie for the most, there is no Public Enemy.` },
  sudden: { name: 'Sudden Death', cat: 'escalation', uses: ['exhaust'], w: 2, ref: 'Scenarios p. 86', when: c => c.turns >= 6,
    text: c => `From the start of turn #${Math.max(4, c.turns - 2)}, all characters are exhausted. A character that goes down is immediately knocked out and removed from play.` },
  commoncause: { name: 'Common Cause', cat: 'coop', uses: ['cc'], w: 0, ref: 'Scenarios p. 86',
    text: () => `Common Cause is in effect for the whole scenario: player characters cannot attack each other. The player leagues work together against the non-player characters.` },
  closing: { name: 'Closing Wall', cat: 'escalation', uses: ['edge', 'vis'], w: 2, when: c => c.turns >= 6,
    text: c => `${sgCap(c.cover)} closes in from every side. At the end of turn #2, everything within 3" of a table side is perilous and obscuring. At the end of each later turn the wall moves in another 3".` },
  slippery: { name: 'Slippery Prize', cat: 'plot', uses: ['majorMove', 'wander'], w: 1, when: c => !c.frame.noMajor && !c.frame.noMajorAtSetup && !c.has('wander') && !c.has('majorMove'),
    text: () => `At the end of each turn, if nobody holds the major plot point, it vanishes and turns up again 1d8" in a random direction from a random minor plot point still on the table (or from the centre if none is left).` },
  // ---- non-player characters. Only one of these per scenario.
  raiders: { name: 'Raiders', cat: 'npc', npc: true, uses: ['npc'], w: 2,
    text: c => `At the end of turn #1, place ${c.npcCount} ${c.foe.many} (${sgNpcStats(c)}), each touching a different table corner chosen at random. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest unheld plot point, or toward the nearest table side if carrying one. A ${c.foe.one} in contact with an unheld plot point picks it up (only one each). If it leaves the table, that plot point is gone. If it is knocked down, the plot point stays where it fell.` },
  hunters: { name: 'Hunters', cat: 'npc', npc: true, uses: ['npc'], w: 3, ref: 'Scenarios p. 85',
    text: c => `At the end of turn #1, place ${c.npcCount} ${c.foe.many} (${sgNpcStats(c)}), each touching a different table corner chosen at random. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest player character and then attacks if able.` },
  guards: { name: 'Guards', cat: 'npc', npc: true, uses: ['npc'], w: 3, ref: 'Scenarios p. 85', when: c => !c.frame.noMajorAtSetup,
    text: c => `At set-up, place one ${c.foe.one} (${sgNpcStats(c)}) within 3" of each minor plot point. ${SG_NPC_BASE} A ${c.foe.one} does not move until a player character is within 6" of it. After that, it moves 6" toward the closest player character and attacks if able.` },
  sentries: { name: 'Sentries', cat: 'npc', npc: true, uses: ['npc'], w: 2, ref: 'Scenarios p. 85',
    text: c => `At set-up, place ${c.npcCount} ${c.foe.many} (${sgNpcStats(c)}) at random spots over 6" from every plot point. ${SG_NPC_BASE} At the end of each turn, a ${c.foe.one} that has not spotted anyone moves 1d8" in a random direction. When a player character is within 12" and in line-of-sight, that ${c.foe.one} moves 12" toward the closest such character and attacks if able, and from then on it hunts instead of wandering.` },
  alarm: { name: 'Alarm Bells', cat: 'npc', npc: true, uses: ['npc'], w: 3, ref: 'Scenarios p. 85',
    text: c => `At the end of each turn in which a plot point was passed, place one ${c.foe.one} (${sgNpcStats(c)}) touching the table edge nearest to where it was passed. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest player character and attacks if able. No more than 6 ${c.foe.many} appear this way.` },
  tide: { name: 'Endless Tide', cat: 'npc', npc: true, uses: ['npc'], w: 2, ref: 'Scenarios p. 85',
    text: c => `At the end of turn #1, place 2 ${c.foe.many} (${sgNpcStats(c)}), each touching a different table corner chosen at random. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest player character and attacks if able. Reinforcements: whenever one is knocked out, place a new ${c.foe.one} touching the table corner nearest to the major plot point${c.frame.noMajor || c.frame.noMajorAtSetup ? ' (or the centre of the table if it is not on the table)' : ''}. No more than 4 replacements arrive.` },
  wave: { name: 'Incoming', cat: 'npc', npc: true, uses: ['npc'], w: 2, ref: 'Scenarios p. 85', when: c => c.turns >= 5,
    text: c => `At the end of turns #2, #3 and #4, place one ${c.foe.one} (${sgNpcStats(c)}) touching a random table edge. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest player character and attacks if able.` },
  // ---- bystanders
  crowd: { name: 'Local Crowd', cat: 'bystander', uses: ['crowd'], w: 2, ref: 'Scenarios p. 84',
    text: (c, r) => `Place ${r.int(2, 4)} bystanders on the table, each over 6" from every plot point and from each other. They wander 1d8" in a random direction at the end of each turn. A character in contact with a bystander may try to recruit them as an action (Bystander Challenge, Core Rules p. 91).` },
  // ---- horror
  horror: { name: 'Horror', cat: 'horror', uses: ['horror'], w: 0, ref: 'Scenarios p. 83',
    text: c => c.has('npc') ? `This scenario uses the Horror deck (Core Rules p. 90). The ${c.foe.many} and the major plot point are horrific. Mark them clearly at set-up.` : `This scenario uses the Horror deck (Core Rules p. 90). The major plot point is a horrific encounter. Mark it clearly at set-up.` },
};

// ---------------------------------------------------------------- twists
// Things that happen at the end of a turn and change the situation. Announce
// them one turn early so the change feels fair.
const SG_TWISTS = {
  cavalry: { name: 'The Cavalry', uses: ['backup'], when: c => c.mode !== 'Co-op' && c.players >= 2 || c.mode === 'Solo',
    text: c => `The league with the fewest victory points gains one random Level 1 Backup character (Brawler, Shooter, Animal or Scout) until the end of the scenario. Place it within 6" of that league's deployment area. If leagues tie for the fewest, each of them gains one.` },
  switch: { name: 'The Switch', uses: ['vp', 'switch'], when: c => !c.frame.noMajor && !c.frame.noMajorAtSetup && c.frame.id !== 'delivery',
    text: c => `The prize was a decoy. From now on, ${c.minors[1].the} is worth 3 victory points and ${c.majorThe} is worth only 1.` },
  wakes: { name: 'It Wakes', uses: ['majorMove', 'wander'], when: c => !c.frame.noMajor && !c.has('majorMove') && !c.has('wander') && !c.has('carry'),
    text: c => `${c.majorThe} starts to move. If nobody holds it, it moves 1d8" in a random direction at the end of each turn from now on (Wandering).` },
  storm: { name: 'The Weather Turns', uses: ['vis'], when: c => !c.has('vis'),
    text: () => `Visibility closes in. For the rest of the scenario, line-of-sight is limited to 12" for all characters.` },
  sirens: { name: 'Closing Net', uses: ['edge'], when: c => !c.has('edge'),
    text: () => `The way out is closing. For the rest of the scenario, everything within 6" of the table sides is perilous.` },
  newlead: { name: 'A New Lead', uses: ['extra'], when: c => c.frame.id !== 'deathtrap',
    text: c => `A fifth minor plot point appears: ${c.extraPlot} (${c.extraKind}). The Director places it touching the centre of the table. It is worth 1 victory point and is not covered by any other special rule.` },
  second: { name: 'Second Wave', uses: ['npcwave'], 
    text: c => `${c.foe.many.replace(/^./, ch => ch.toUpperCase())} burst onto the table. Place ${c.waveCount} ${c.foe.many} (${sgNpcStats(c)}) touching the table edge farthest from the Director's deployment area. ${SG_NPC_BASE} Unless engaged, each moves 6" toward the closest player character and attacks if able.` },
  heavy: { name: 'Heavy Hands', uses: ['fortune'], when: c => !c.has('fortune'),
    text: () => `The stakes are getting too high. At the end of every turn from now on, each league holding two or more plot points must discard one Fortune card or drop one plot point of its choice.` },
  shake: { name: 'Shake-Up', uses: ['fortune'], when: c => !c.has('fortune'),
    text: () => `Everyone is thrown off. Each player discards their Fortune hand and draws two Fortune cards. Whoever is the Director stays the Director.` },
  stakes: { name: 'Rising Stakes', uses: ['vp', 'switch'], when: c => !c.frame.noMajor && !c.frame.noMajorAtSetup && c.frame.id !== 'delivery',
    text: c => `The price just went up. From now on, ${c.majorThe} is worth 5 victory points instead of 3.` },
  cave: { name: 'Sudden Collapse', uses: ['hazard'], when: c => !c.has('hazard'),
    text: c => `Part of the place gives way (${c.hazard}). The Director places two 4" perilous areas, each touching the centre of the table and each other, then each other player in turn may move one of them up to 3".` },
  noway: { name: 'No Way Back', uses: ['exhaust'], when: c => c.turns >= 6,
    text: () => `The gloves come off. For the rest of the scenario, a character that goes down is immediately knocked out and removed from play.` },
  guard: { name: 'Shift Change', uses: ['npcshift'], when: c => c.has('npc'),
    text: c => `The new shift arrives. Place one extra ${c.foe.one} (${sgNpcStats(c)}) next to every ${c.foe.one} already on the table that has not been knocked out, to a maximum of 4 new ones. They follow the same rules as the others.` },
};

// ---------------------------------------------------------------- glossary of terms used in set-up
const SG_SETUP_LINES = {
  events: `Each player rolls once on the Random Events table (Core Rules p. 77), as normal.`,
  director: `Roll a d6 for each player. The highest roll starts as the Director.`,
  deck: `Shuffle the Fortune deck and place it near the table.`,
  solo: `Solo: use the Solo deck instead of the Fortune deck, and play the other league as bots (Core Rules p. 89).`,
};
