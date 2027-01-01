// officialScenarios.js
// Official scenarios tab: a spoiler-free guide to what is published and where
// to get it. Teasers are our own words and describe the story only, never rules.
// Row layout: [number, title, players, modes, genres, teaser, url?]
//   modes:  V (versus), C (co-op), S (solo)
//   genres: A Adventure, H Horror, M Mystery, S Sci-fi, C Crime, W War,
//           X Western, F Fantasy
// Sources: the Sally 4th consolidated list (May 2025), the scenario PDFs for
// #25 to #73, the Pulp Alley store and Wargame Vault, and Dave (Jan 2027).

(function () {
  const STORE = 'https://www.pulpalley.com/products/';
  const S4 = 'https://wargamesbuildings.co.uk/product/';

  const SOURCES = [
    { name: 'Core Rules', url: STORE + '001-dc-pulp-alley-core-rules-2nd-edition-download', shop: 'Pulp Alley',
      about: 'The six starter scenarios in the rulebook. Open-ended set-ups that fit any league and any period.', rows: [
      [1, 'Smash & Grab', '1-4', 'VCS', 'AC', 'Rival crews race to grab whatever is worth having.'],
      [2, 'The Lost Keys', '1-4', 'VCS', 'AM', 'Something valuable is locked away and the way in has gone missing.'],
      [3, 'The Trail of Clues', '1-4', 'VCS', 'M', 'One lead points to the next, and others are following it too.'],
      [4, 'The Sign of Four', '1-4', 'VCS', 'M', 'A cryptic sign and several leads, not all of them honest.'],
      [5, 'Dangerous Delivery', '1-2', 'VCS', 'A', 'Precious cargo has to get through hostile ground.'],
      [6, 'The Death Trap', '1-2', 'VCS', 'A', 'A Leader has walked into a trap and needs a way out.']] },
    { name: 'Perilous Island', url: STORE + '1002-perilous-island-dc', shop: 'Pulp Alley',
      about: 'A linked story: a search for a missing expedition that ends on an island best left alone.', rows: [
      [1, 'Hidalgo Fire', '1-4', 'VS', 'A', "Darrow's daughter is working a remote desert dig, and she may have answers."],
      [2, 'Final Flight', '1-2', 'VS', 'A', 'The last flight out of Casablanca, and not everyone wants Elaine Darrow on it.'],
      [3, "At Death's Door", '1-2', 'VS', 'CM', 'A package is hidden somewhere in a vast warehouse.'],
      [4, 'Soerabaja Manhunt', '1-4', 'VS', 'AM', 'An old sailor from the Darrow expedition has gone to ground on the docks.'],
      [5, 'Lagoon of Terror', '1-4', 'VS', 'AH', 'Shipwrecked off a strange coast, with something moving in the water.'],
      [6, 'Sinister Swamp', '1-4', 'VS', 'H', 'Clues lie in unhallowed ground where the dead do not rest.'],
      [7, 'Jungle Trail', '1-2', 'VS', 'A', 'A hard road through the jungle, and the locals are watching.'],
      [8, 'Blood Sacrifice', '1-4', 'VS', 'AH', 'Someone is about to be offered to the Great Gonga.'],
      [9, 'Forbidden City', '1-3', 'VS', 'AS', 'A lost city guards a huge metal something.'],
      [10, 'Hell Unleashed', '1-3', 'VS', 'AH', 'The ancient city is coming apart, and the Elder Stone is still inside.'],
      [11, 'The Escape', '1-3', 'VS', 'AH', 'One last dash to get off the island alive.']] },
    { name: 'Scenario of the Month 2018', short: 'SotM 2018', url: STORE + '002-18-pulp-alley-scenarios-download', shop: 'Pulp Alley', get: 'Pulp Alley: Scenarios',
      about: 'The first year, collected in one book: murders, rescues, idols and the walking dead.', rows: [
      [1, 'The Lost Cause', '1-4', 'VCS', 'AW', "A councillor is on the run from the colonel's soldiers."],
      [2, 'Four Faces of Dr Fang', '1-4', 'VCS', 'MC', 'Murders in the alleys, and you are the suspect.'],
      [3, 'Crossroads Showdown', '1-4', 'VCS', 'XA', 'Two roads meet and nobody intends to give way.'],
      [4, 'The Diamond Murders', '1-4', 'VCS', 'MC', 'A trail of bodies and gems leads to a mastermind.'],
      [5, 'Escape from Ormuz', '1-4', 'VCS', 'A', 'The Professor is locked up behind enemy sentries.'],
      [6, 'The Fire Idol', '1', 'V', 'A', 'The volcano is restless and the idol must be fetched.'],
      [7, 'The Fantastic Device', '1-4', 'VS', 'SH', "A doomsday cult has got hold of Cerny's invention."],
      [8, 'Massacre Road', '1-4', 'VS', 'AC', 'Escorting someone important down a road that smells of ambush.'],
      [9, 'Mystery at the Gallop', '1-4', 'VS', 'M', 'A classic whodunit that ranges across town.'],
      [10, 'Deadrise', '1-4', 'VS', 'H', 'The dead are up and you are on your own.'],
      [11, 'The 11th Guest', '1-4', 'VS', 'MH', 'Stranded overnight in an old hotel with a killer.'],
      [12, 'Arctic Rescue', '1-4', 'VS', 'A', 'A plane is down on the ice with an inventor and a secret aboard.']] },
    { name: 'China Station (2019)', short: 'China Station', url: STORE + '002-19dc-china-station', shop: 'Pulp Alley',
      about: 'A year in one troubled treaty port: soldiers, smugglers, pirates and something older.', rows: [
      [13, 'Enemy Patrol', '1-4', 'VCS', 'AW', 'Your friends are scattered and patrols are everywhere.'],
      [14, 'Breakout', '1-4', 'VCS', 'A', 'One of your own is behind bars.'],
      [15, 'House of Lau', '1-4', 'VCS', 'CM', 'The House of Fallen Flowers is a fine place to hide, if they will have you.'],
      [16, 'Big Trouble', '1-4', 'VCS', 'W', "Commander Hakka's soldiers are rounding up hostages."],
      [17, 'Inferno', '1-4', 'VCS', 'CM', 'Arsonists roam the night, and someone is paying them.'],
      [18, 'The Hijackers', '1-2', 'VS', 'CA', 'A mysterious crate, a fast road and people who want it.'],
      [19, 'The Scroll', '1-4', 'VS', 'MA', 'The city is full of fake treasure maps. One may be real.'],
      [20, 'River Pirates', '1-4', 'VS', 'A', 'Bandits are heading upriver with your map.'],
      [21, 'The Tomb', '1', 'S', 'AH', "Old stories say the scrolls reveal Dagon's tomb."],
      [22, 'The Fog', '1-4', 'VCS', 'H', 'A glowing fog rolls in and people start losing their minds.'],
      [23, 'Moon Festival', '1-4', 'VS', 'A', 'A festival contest where dirty tricks get cheers.'],
      [24, 'Trade War', '1-4', 'VS', 'CW', 'Private armies fight over the smuggling trade.']] },
    { name: 'Scenario of the Month 2020', short: 'SotM 2020', url: STORE + '2020-dc-scenario-of-the-month-series-2020-pdfs-only', shop: 'Pulp Alley',
      about: 'Twelve stand-alone stories, from diner standoffs to Innsmouth and an arctic station.', rows: [
      [25, 'The Diner', '1-4', 'VCS', 'C', 'A sit-down between rivals that was never going to end politely.'],
      [26, 'The Hostage', '1-4', 'VCS', 'AH', 'Cultists are holding someone who matters.'],
      [27, 'The Bounty', '1-4', 'VCS', 'XA', 'A bandit leader has a price on his head and a village around him.'],
      [28, 'The Courier', '1-4', 'VCS', 'MW', 'Someone in this quiet village is carrying secret plans.'],
      [29, 'Bullets & Ballots', '1-4', 'VS', 'C', 'Election day, the rough way.'],
      [30, 'The Preacher', '1-4', 'CS', 'H', 'A haunted churchyard and one man who can lay it to rest.'],
      [31, 'Innsmouth Gold', '1', 'S', 'HM', 'A gold idol, a rotting port town and the things beneath it.'],
      [32, 'The Escape', '1-4', 'VCS', 'A', 'Your Leader is in prison and will not wait politely.'],
      [33, 'Rocket Science', '1-4', 'VCS', 'SA', 'A desert launch site that some want to fly and others to fail.'],
      [34, 'The Hollow', '1-4', 'VCS', 'HM', "A Hessian's cursed grave and the horror it woke."],
      [35, 'Experiment 11-6', '1-4', 'CS', 'SH', 'A government lab has torn a hole in time.'],
      [36, 'From Another World', '1-4', 'VCS', 'SH', 'Something from the stars is loose in an arctic station.']] },
    { name: 'Scenario of the Month 2021', short: 'SotM 2021', url: STORE + '2021-dc-scenario-of-the-month-series-2021-pdfs-only', shop: 'Pulp Alley',
      about: 'A year-long lost-island adventure, mostly co-op and solo: lagoons, temples, caverns and a way home.', rows: [
      [37, 'The Lost Lagoon', '1-4', 'CS', 'AH', 'Washed up on a hostile shore with someone to save.'],
      [38, "The Devil's Bargain", '1-4', 'CS', 'A', 'The traders were friendly until everyone fell asleep.'],
      [39, 'The Fire Princess', '1-4', 'CS', 'AM', 'A princess will not believe she is about to be overthrown.'],
      [40, 'Temple of Horrors', '1-4', 'CS', 'AH', 'A friend is trapped in a temple full of spiders.'],
      [41, 'The Hidden Jungle', '1-4', 'CS', 'A', 'The only way out runs through predator country.'],
      [42, 'The Bug Hunt', '1-4', 'CS', 'AH', 'A cliff to climb and insects the size of dogs.'],
      [43, 'The Last of Them', '1-4', 'CS', 'H', 'The ruins are not as empty as they look.'],
      [44, 'Into the Deep', '1-4', 'CS', 'A', 'Underground, and the water is rising.'],
      [45, 'The Cages', '1-4', 'CS', 'A', 'Everyone is caged but one.'],
      [46, 'City in the Jungle', '1-4', 'CS', 'A', 'An ancient city keeps a very special egg.'],
      [47, 'The Final Sacrifice', '1-4', 'CS', 'AH', 'Darrow is held in the caverns below.'],
      [48, 'Secret Submarine', '1-4', 'CS', 'A', 'Your last ride off the island is about to leave without you.']] },
    { name: 'Scenario of the Month 2025', short: 'SotM 2025', url: STORE + '2025-scenario-of-the-month-series-download', shop: 'Pulp Alley',
      about: 'Twelve stand-alone stories in very different settings, from old Scotland to Venusian temples and a Christmas sleigh chase.', rows: [
      [49, 'The Horn of Eodor', '1-4', 'VCS', 'F', "A scheming lord hires an outlaw to steal the king's ancient horn."],
      [50, 'Night Train to Nogales', '1-4', 'CS', 'AH', 'A serpent cult has a stolen emerald and a speeding train.'],
      [51, 'REO Speed Wagon vs the Dinosaur', '1-4', 'CS', 'A', 'An Allosaurus is gaining on your truck.'],
      [52, "The Reiver's Moon", '1-2', 'VS', 'AW', 'A Highland feud rides into the lawless Borders by night.'],
      [53, 'The Lady from Shanghai', '1-4', 'CS', 'CM', 'Patrols, a mysterious package and a woman who trades in secrets.'],
      [54, 'Alien Bug Hunt', '1-4', 'CS', 'SH', 'A silent Venusian temple that is not as dead as the scanner says.'],
      [55, 'The Sarita Shootout', '1-4', 'VCS', 'X', 'A South Texas cantina, a jealous vaquero and one smile too many.'],
      [56, 'The Soerabaja Run', '1-4', 'CS', 'CA', 'Dutch soldiers are coming and your smuggling crew is scattered across town.'],
      [57, 'Airship Down', '1-4', 'CS', 'AS', 'Sky pirates, a storm and a weather machine aboard a Navy airship.'],
      [58, 'Orlock in Love', '1-4', 'CS', 'HF', 'Paris, 1625: a vampire finds something to lose.'],
      [59, 'Rocket Ranch', '1-4', 'VS', 'CS', "Foreign agents creep up on Robert Goddard's workshop near Roswell."],
      [60, "Santa's Rescue", '1-2', 'VS', 'FA', 'Frost Elves chase a powered sleigh on Christmas night.']] },
    { name: 'Scenario of the Month 2026: The Time Shards', short: 'SotM 2026', url: STORE + '2026-dc-scenario-of-the-month-series-2026-pdf-only-copy', shop: 'Pulp Alley',
      about: 'A year-long campaign: Danger Inc. is flung through time to recover the twelve Velorim stones.', rows: [
      [61, "One O'Clock", '1-2', 'VCS', 'SM', 'A stranger, an obelisk and a watch that drags you through time.'],
      [62, "Two O'Clock", '1-2', 'VS', 'A', 'A sumo tournament in old Japan, and a rival is after the same stone.'],
      [63, "Three O'Clock", '1-2', 'CS', 'AS', '67 million years back, with a triceratops behind you.'],
      [64, "Four O'Clock", '1-2', 'VCS', 'AM', 'The Lighthouse of Alexandria, and the ships below are on fire.'],
      [65, "Five O'Clock", '1-2', 'VCS', 'XH', 'Something sacred has been disturbed on the Oklahoma plains.'],
      [66, "Six O'Clock", '1-2', 'VCS', 'SM', 'A pine wilderness, and a question about who is pulling the strings.'],
      [67, "Seven O'Clock", '1-2', 'VCS', 'AF', 'A Norse chieftain wants volunteers to hunt a beast.'],
      [68, "Eight O'Clock", '1-2', 'VCS', 'A', 'A glowing stone lies in a sunken steamer on a piranha lake.'],
      [69, "Nine O'Clock", '1-2', 'VCS', 'A', 'Samarkand in 1220, a date the Professor does not like.'],
      [70, "Ten O'Clock", '1-2', 'VCS', 'HF', 'A mist where all the centuries have drifted together.'],
      [71, "Eleven O'Clock", '1-2', 'VCS', 'FA', 'A city of Serpent-Men millions of years ago.'],
      [72, 'Midnight', '1-2', 'VCS', 'FH', 'Lost in the Dreamlands, looking for the road home.']] },
    { name: 'Scenario of the Month 2027', short: 'SotM 2027', url: STORE + '2027-dc-scenario-of-the-month-series-2027-pdfs-only', shop: 'Pulp Alley',
      about: 'The current series. One release so far.', rows: [
      [73, 'Dirty Money', '1-4', 'VCS', 'C', 'A reporter tracks a counterfeiting ring to Vice Alley.']] },
    { name: 'The Lost World of Lemuria', short: 'Lemuria', url: STORE + '1007-dc-the-lost-world-of-lemuria-download', shop: 'Pulp Alley',
      about: 'Sword-and-sorcery adventure in a lost world of beasts, masked revels and buried machines.', rows: [
      [1, 'Arena of Blood', '1-4', 'VS', 'FA', 'Beasts and the mighty Zargon await in the arena.'],
      [2, 'Beast Hunt', '1-4', 'VS', 'FA', 'Exotic quarry deep in the jungle.'],
      [3, 'Caravan Attack', '1-4', 'VS', 'FA', 'A priestess travels with refugees, and bandits know it.'],
      [4, 'Dangerous Waters', '1-4', 'VS', 'FA', 'Treasure under a drowned village.'],
      [5, 'Death Rides in the Sky', '1-4', 'VS', 'F', 'An orb in a temple ruin, and pterosaurs overhead.'],
      [6, 'Festival of Masks', '1-4', 'VS', 'FM', 'A masked revel full of secrets and possible allies.'],
      [7, 'Hand of Muk', '1-4', 'VS', 'F', "The Queen's Guard is coming for the shaman."],
      [8, 'Hill Raiders', '1-4', 'VS', 'FW', 'Raiders descend on a village.'],
      [9, 'Into the Darkness', '1-4', 'VS', 'FS', 'Ancient pumps have failed and the city will flood.'],
      [10, 'Prisoner of Zbata', '1-4', 'VS', 'FA', 'A young prince is held in a fortified villa.'],
      [11, 'Tunnels of Doom', '1-4', 'VS', 'FH', 'A child is missing in the mines below.']] },
    { name: 'Tomb of the Serpent', url: 'https://www.wargamevault.com/en/product/208833/pulp-alley-tomb-of-the-serpent-expansion', shop: 'Wargame Vault',
      about: 'A linked relic hunt against the Servants of Apophis, from the marketplace to the tomb.', rows: [
      [0, "The Serpent's Eye", '1-4', 'VS', 'AC', 'A thief has vanished into a crowded market.'],
      [1, 'The Sideshow of Horrors', '1', 'VS', 'H', 'The carnival hides a relic and worse.'],
      [2, 'The Thing in the Well', '1', 'VS', 'H', 'A forest, a well and something in it.'],
      [3, 'The Haunted Hall', '1', 'VS', 'H', 'The relic is somewhere in a haunted house.'],
      [4, 'The Evil Below', '1', 'VS', 'H', 'Digging for answers in a cemetery.'],
      [5, 'Cairo Caper', '1', 'VS', 'CA', 'Quietly does it: the cult has eyes all over Cairo.'],
      [6, 'Dark Truths', '1-2', 'VS', 'M', 'The answers are in the museum collections.'],
      [7, 'Shady Deals', '1-2', 'VS', 'CM', 'The underworld knows where the artefact went.'],
      [8, 'Buried Secrets', '1-2', 'VS', 'A', 'A desert dig site with more than one interested party.'],
      [9, 'Burning Desert', '1-3', 'VS', 'A', 'The sand has its own dangers.'],
      [10, 'Nameless Ruins', '1-3', 'VS', 'AH', 'The cult holds the ruins before the tomb.'],
      [11, "Serpent's Tomb", '1-3', 'VS', 'AH', 'Face Apophis in his own house.']] },
    { name: 'Vice Alley', url: STORE + '1104-dc-vice-alley-download', shop: 'Pulp Alley',
      about: 'Gangland set-ups for competitive play: heists, hits, raids and investigations.', rows: [
      [1, 'Social Affair', '2-4', 'V', 'C', 'Polite company, sharp ears, best behaviour.'],
      [2, 'Crime Wave', '2-4', 'V', 'C', 'The neighbourhood is boiling over.'],
      [3, 'Gang War', '2-4', 'V', 'C', 'Old scores come due.'],
      [4, 'The Raid', '2', 'V', 'C', 'One side holds the joint, the other busts in.'],
      [5, 'The Heist', '2', 'V', 'C', 'A carefully planned job.'],
      [6, 'The Hit', '2', 'V', 'C', 'Someone important has an appointment and an enemy.'],
      [7, 'Gangbusters', '2', 'V', 'C', 'A wanted man who knows too much.'],
      [8, 'Investigation', '2', 'V', 'CM', 'Building a case against the big villain.'],
      [9, 'Queens Gambit', '2', 'V', 'C', 'The final showdown with the boss.']] },
    { name: 'Special scenarios (Sally 4th)', short: 'Sally 4th Specials', url: 'https://wargamesbuildings.co.uk/product-category/pulp_alley/pulp-alley-free-character-cards/', shop: 'Sally 4th', get: 'free downloads',
      about: 'Free scenarios from the UK distributor: Vikings, Border clans, sea divers and fantasy cities.', rows: [
      [1, 'The Low Road', '1-4', 'VS', 'W', 'A Borders feud over a lonely croft.'],
      [2, 'Thunderfall', '1-4', 'VCS', 'AS', 'Divers, sharks and a lost nuclear weapon.'],
      [3, 'Frostshield', '1-4', 'VCS', 'F', 'A city has little time to shield itself from the Frost.', S4 + 'pulp-alley-scenario-frostguard-free-pdf-download/'],
      [4, 'The WaterSpire Contract', '1-4', 'VCS', 'FC', 'A small parcel for Tybalt Capulet, due by noon.', S4 + 'pulp-alley-scenario-waterspire-the-contract-free-pdf-download/'],
      [5, 'The Lair of the Worm', '1-4', 'VCS', 'HF', 'Something haunts a remote abbey.', S4 + 'pulp-alley-scenario-the-lair-of-the-worm-free-pdf-download/'],
      [6, 'The Winter King', '1-4', 'VCS', 'FM', 'The king is dead, but was there another heir?', S4 + 'pulp-alley-scenario-the-winter-king/']] },
    { name: 'Shadow Over Fukagawa', url: STORE + '2026-ks5-dc-scenario-shadow-over-fukagawa-pdf-only', shop: 'Pulp Alley',
      about: 'A single scenario sold on its own.', rows: [
      [1, 'Shadow Over Fukagawa', '', '', '', 'A stand-alone release. See the store page for details.']] }
  ];

  const root = document.getElementById('os-list');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const els = { q: $('os-search'), source: $('os-source'), genre: $('os-genre'), players: $('os-players'), mode: $('os-mode') };
  const GENRES = { A: 'Adventure', C: 'Crime', F: 'Fantasy', H: 'Horror', M: 'Mystery', S: 'Sci-fi', W: 'War', X: 'Western' };
  const MODES = { V: 'Versus', C: 'Co-op', S: 'Solo' };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ext = (url, text, cls) => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const plays = (range, n) => { const [lo, hi] = range.split('-').map(Number); return !!lo && n >= lo && n <= (hi || lo); };
  const ALL = SOURCES.flatMap((src, i) => src.rows.map(([n, title, players, modes, genres, text, url]) =>
    ({ i, src, n, title, players, modes, genres: [...genres].map(g => GENRES[g]), text, url })));
  let view = 'scenarios', page = 0;

  SOURCES.forEach((s, i) => els.source.add(new Option(s.short || s.name, i)));
  Object.values(GENRES).forEach(g => els.genre.add(new Option(g, g)));

  const buy = (src, url) => ext(url || src.url, url ? 'Free PDF' : `Get it at ${src.shop}`, 'os-buy');

  function card(s) {
    return `<article class="os-card"><p class="os-src">${esc(s.src.short || s.src.name)} · #${s.n}</p>` +
      `<h3>${esc(s.title)}</h3><p class="os-text">${esc(s.text)}</p>` +
      `<p class="os-tags">${s.genres.map(g => `<span class="sc-chip">${g}</span>`).join('')}</p>` +
      `<p class="os-meta">${[s.players && s.players + (s.players === '1' ? ' player' : ' players'), [...s.modes].map(m => MODES[m]).join(', ')].filter(Boolean).join(' · ')}</p>` +
      buy(s.src, s.url) + '</article>';
  }

  function sourceCard(src, i) {
    const genres = [...new Set(src.rows.flatMap(r => [...r[4]]))].map(g => GENRES[g]);
    return `<article class="os-card"><h3>${esc(src.name)}</h3><p class="os-src">${src.rows.length} scenario${src.rows.length === 1 ? '' : 's'} · ${esc(src.shop)}</p>` +
      `<p class="os-text">${esc(src.about)}</p><p class="os-tags">${genres.map(g => `<span class="sc-chip">${g}</span>`).join('')}</p>` +
      `<div class="os-actions"><button type="button" class="btn-secondary" data-source="${i}">See scenarios</button>` +
      ext(src.url, `Get it at ${src.shop}`, 'os-buy') + '</div></article>';
  }

  function paginate(total, size) {
    const pages = Math.max(1, Math.ceil(total / size));
    page = Math.min(page, pages - 1);
    $('os-pager').hidden = pages < 2;
    $('os-page').textContent = `Page ${page + 1} of ${pages}`;
    $('os-prev').disabled = !page; $('os-next').disabled = page >= pages - 1;
  }

  function render() {
    document.querySelectorAll('[data-os-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.osView === view)));
    $('os-filters').hidden = view !== 'scenarios';
    const size = window.matchMedia('(max-width: 600px)').matches ? 6 : 12;
    if (view === 'sources') {
      paginate(SOURCES.length, size);
      root.innerHTML = SOURCES.slice(page * size, (page + 1) * size).map((src, k) => sourceCard(src, page * size + k)).join('');
      $('os-count').textContent = `${SOURCES.length} books and series.`;
      $('os-shop').hidden = true; $('os-empty').style.display = 'none';
      return;
    }
    const q = els.q.value.trim().toLowerCase(), src = els.source.value, genre = els.genre.value, n = +els.players.value, mode = els.mode.value;
    const found = ALL.filter(s => (src === '' || s.i === +src) && (!genre || s.genres.includes(genre)) &&
      (!n || plays(s.players, n)) && (!mode || s.modes.includes(mode)) &&
      (!q || `${s.title} ${s.text} ${s.src.name}`.toLowerCase().includes(q)));
    paginate(found.length, size);
    root.innerHTML = found.slice(page * size, (page + 1) * size).map(card).join('');
    $('os-count').textContent = `${found.length} of ${ALL.length} scenarios.`;
    $('os-empty').style.display = found.length ? 'none' : '';
    const shop = $('os-shop');
    shop.hidden = src === '';
    if (src !== '') {
      const s = SOURCES[+src];
      shop.innerHTML = `<p><strong>${esc(s.name)}.</strong> ${esc(s.about)}</p>` + ext(s.url, `Get ${s.get || 'it'} at ${s.shop}`, 'btn-primary sc-linkbtn');
    }
  }

  const reset = () => { page = 0; render(); };
  els.q.addEventListener('input', reset);
  [els.source, els.genre, els.players, els.mode].forEach(el => el.addEventListener('change', reset));
  $('os-clear').addEventListener('click', () => { Object.values(els).forEach(el => { el.value = ''; }); reset(); });
  document.querySelectorAll('[data-os-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.osView; reset(); }));
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-source]'); if (!b) return;
    Object.values(els).forEach(el => { el.value = ''; });
    els.source.value = b.dataset.source; view = 'scenarios'; reset(); $('os-top').scrollIntoView({ block: 'start' });
  });
  const turn = d => { page += d; render(); $('os-top').scrollIntoView({ block: 'start' }); };
  $('os-prev').addEventListener('click', () => turn(-1));
  $('os-next').addEventListener('click', () => turn(1));
  render();
})();
