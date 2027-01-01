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
    { name: 'Core Rules', print: STORE + '001-pulp-alley-core-rules-2nd-edition', url: STORE + '001-dc-pulp-alley-core-rules-2nd-edition-download', shop: 'Pulp Alley',
      about: 'The six starter scenarios in the rulebook. Open-ended set-ups that fit any league and any period.', rows: [
      [1, 'Smash & Grab', '1-4', 'VCS', 'AC', "A free-for-all grab. Several leagues have turned up at the same spot, everything worth having is up for grabs, and nobody intends to leave empty-handed. A good first game in any setting."],
      [2, 'The Lost Keys', '1-4', 'VCS', 'AM', "Something valuable sits behind a lock and the keys are scattered. Your league has to work out where to look before a rival gets there first, and the clock is not generous."],
      [3, 'The Trail of Clues', '1-4', 'VCS', 'M', "One clue leads to another, and each find points further down the trail. Every league is following the same case, so knowing what others do not is the whole advantage."],
      [4, 'The Sign of Four', '1-4', 'VCS', 'M', "A mysterious sign has drawn every league to the same ground. The leads look promising, but not all of them are what they seem, and a false trail can send you the wrong way."],
      [5, 'Dangerous Delivery', '1-2', 'VCS', 'A', "One side has to get across the table with the goods and get out. The other side is determined that they never will. A straight attack-and-escape story for two players."],
      [6, 'The Death Trap', '1-2', 'VCS', 'A', "An old enemy has had enough of your interference. A Leader is cut off and surrounded, and the rest of the league has to fight through before it is too late."]] },
    { name: 'Perilous Island', play: 'c', campaign: "A three-act hunt for the missing Lord Darrow, from a Mexican dig through Casablanca, Athens and Soerabaja to Perilous Island. The players have some say in how it progresses.", url: STORE + '1002-perilous-island-dc', shop: 'Pulp Alley',
      about: 'A linked story: a search for a missing expedition that ends on an island best left alone.', rows: [
      [1, 'Hidalgo Fire', '1-4', 'VS', 'A', "The campaign opens in the Mexican desert, where Lady Elaine Darrow is digging up Toltec ruins. Her father has gone missing on the other side of the world, and persuading her to help you find him is another matter."],
      [2, 'Final Flight', '1-2', 'VS', 'A', "The only lead points to Athens, but you are forced to stop in Casablanca. Rebel attacks have thrown the city into chaos and the airport is packed with people trying to get out."],
      [3, "At Death's Door", '1-2', 'VS', 'CM', "With E.J. Demas unconscious in hospital and Customs refusing to release a mysterious package, you plan a night raid on a government warehouse patrolled by watchmen."],
      [4, 'Soerabaja Manhunt', '1-4', 'VS', 'AM', "In Soerabaja, you hear that Lord Darrow befriended a half-mad sailor who talked of a lost island of man-eating lizards and cannibals. He is back in town without Darrow. Find him."],
      [5, 'Lagoon of Terror', '1-4', 'VS', 'AH', "The leagues reach the legendary Perilous Island, rising out of the Indian Ocean behind sharp rocks, sheer cliffs and fog. Getting ashore is the first trial."],
      [6, 'Sinister Swamp', '1-4', 'VS', 'H', "A stinking swamp of mist, insects and sucking mud. You are looking for any sign the Darrow Expedition passed this way, and the dead here do not stay down."],
      [7, 'Jungle Trail', '1-2', 'VS', 'A', "Jungle so thick it is night at noon, with grasping vines, hidden traps and hooting calls closing in from every side. Someone is toying with you."],
      [8, 'Blood Sacrifice', '1-4', 'VS', 'AH', "A strange beast bellows in the night, then a scream. Bare footprints circle the camp, and a young witchdoctor believes a human sacrifice will bring him greater power."],
      [9, 'Forbidden City', '1-3', 'VS', 'AS', "The walls of the ancient Enochean city loom over the jungle, far too advanced for their age. Darrow's journal describes a ritual that opens the gates, and something inhuman is listening."],
      [10, 'Hell Unleashed', '1-3', 'VS', 'AH', "Lord Darrow stumbles out of the temple clutching a glowing orb of pure Perilium, horribly changed. The ground is shaking and the sky is darkening with ash."],
      [11, 'The Escape', '1-3', 'VS', 'AH', "The island is erupting. There is nothing left to find, only a race to the boats, with something large still waiting in the lagoon."]] },
    { name: 'Scenario of the Month 2018', short: 'SotM 2018', url: STORE + '002-18-pulp-alley-scenarios-download', shop: 'Pulp Alley', get: 'Pulp Alley: Scenarios',
      about: 'The first year, collected in one book: murders, rescues, idols and the walking dead.', rows: [
      [1, 'The Lost Cause', '1-4', 'VCS', 'AW', "Years of civil war have torn apart the small nation of San Marcos, and an end to it may finally be close. A councillor carrying that hope is being hunted by the colonel's soldiers across villages and plantations."],
      [2, 'Four Faces of Dr Fang', '1-4', 'VCS', 'MC', "Eight gruesome murders in a few days have Vice Alley on edge. Strangers are watched closely, and your name has come up. Find the real killer before the neighbourhood makes up its own mind."],
      [3, 'Crossroads Showdown', '1-4', 'VCS', 'XA', "The sleepy border town of Sarita is the prize in a fight over the smuggling racket. Hired guns are picking sides, and the last league standing will run the town."],
      [4, 'The Diamond Murders', '1-4', 'VCS', 'MC', "Foreign racketeers are flooding King City with fake diamonds, and the syndicate always seems one step ahead of the special deputy sent to stop it. The bodies are starting to pile up."],
      [5, 'Escape from Ormuz', '1-4', 'VCS', 'A', "The famous inventor Professor Zdenko Cerny has been seized by the secret society G13 and locked in their island fortress. Get him out before they force his secrets from him."],
      [6, 'The Fire Idol', '1', 'V', 'A', "A witchdoctor has called on the power of the Fire Idol to drive foreigners from his ancestral land. Smoke is pouring from the volcano and an eruption may be close."],
      [7, 'The Fantastic Device', '1-4', 'VS', 'SH', "A doomsday cult has got its hands on one of Cerny's inventions, Device 1138, which looks like an ordinary brown suitcase. The world is in real trouble until someone gets it back."],
      [8, 'Massacre Road', '1-4', 'VS', 'AC', "Mother Gerhardt and her family run most of the state's smuggling from an old barn on a dirt road. The big syndicate in King City wants in, and the Gerhardts are not about to share."],
      [9, 'Mystery at the Gallop', '1-4', 'VS', 'M', "A stay at the Gallop Hotel draws you into a strange and dangerous mystery. Gather the clues and bring the criminal to justice before it is too late."],
      [10, 'Deadrise', '1-4', 'VS', 'H', "A savage post-apocalyptic world where the dead are rising. There is no treasure and no mission here. The only goal is to stay alive."],
      [11, 'The 11th Guest', '1-4', 'VS', 'MH', "A storm washes out a bridge and stranded holiday travellers spend the night in an old hotel. The guests gather in the bar, and the evening takes a dark turn."],
      [12, 'Arctic Rescue', '1-4', 'VS', 'A', "A plane testing a secret bombsight has come down somewhere north of the Arctic Circle. Lead the rescue and bring back the inventor and the device before others reach them."]] },
    { name: 'China Station (2019)', play: 'b', campaign: "Twelve episodes played in order. An intercepted message to Commander Hakka mentions Code 3-2-7, and every league wants it: first to learn what it is, then to track it down. The book says each scenario also works on its own.", short: 'China Station', url: STORE + '002-19dc-china-station', shop: 'Pulp Alley',
      about: 'A year in one troubled treaty port: soldiers, smugglers, pirates and something older.', rows: [
      [13, 'Enemy Patrol', '1-4', 'VCS', 'AW', "A foreign warship has sunk your vessel off the coast of China. You swim ashore to find Commander Hakka's patrols rounding up survivors, and your colleagues are out there somewhere."],
      [14, 'Breakout', '1-4', 'VCS', 'A', "One of your people was taken in the night and is being held in Commander Hakka's camp. Break them out before it is too late."],
      [15, 'House of Lau', '1-4', 'VCS', 'CM', "The House of Fallen Flowers is the best-known address in China Station, and any sailor will point the way. Madame Lau's is where secrets collect and where trouble eventually follows."],
      [16, 'Big Trouble', '1-4', 'VCS', 'W', "Stung by a recent embarrassment, Commander Hakka has sent soldiers into the streets to terrorise residents and take hostages. Someone has to protect the town."],
      [17, 'Inferno', '1-4', 'VCS', 'CM', "Arsonists are rampaging through China Station after dark. Stop them, catch the ringleader and get him to say who is behind it."],
      [18, 'The Hijackers', '1-2', 'VS', 'CA', "On a twisting stretch of country road, two leagues fight over a mysterious crate. One is set on delivering it and the other is racing to stop them."],
      [19, 'The Scroll', '1-4', 'VS', 'MA', "Ancient treasure maps have been appearing all over China Station, and most are clever fakes. One of them may be the real thing."],
      [20, 'River Pirates', '1-4', 'VS', 'A', "Bandits have stolen an old treasure map and are making their escape upriver. Catch them and take back the scroll before they disappear."],
      [21, 'The Tomb', '1', 'S', 'AH', "Legend says that bringing the ancient scrolls together under a full moon will reveal Dagon's tomb. It is only an old story, and you are about to test it."],
      [22, 'The Fog', '1-4', 'VCS', 'H', "A glowing fog is swallowing China Station, and people caught in it are losing their minds. Survive the horrors and solve the mystery before you join them."],
      [23, 'Moon Festival', '1-4', 'VS', 'A', "Merchants and notables sponsor teams for the annual autumn festival, and outsiders may enter. Competitors soon learn the contests are not about fair play."],
      [24, 'Trade War', '1-4', 'VS', 'CW', "Factions are fighting over the smuggling trade around China Station. To settle it quickly, you have been recruited to lead one of the private armies."]] },
    { name: 'Scenario of the Month 2020', short: 'SotM 2020', url: STORE + '2020-dc-scenario-of-the-month-series-2020-pdfs-only', shop: 'Pulp Alley',
      about: 'Twelve stand-alone stories, from diner standoffs to Innsmouth and an arctic station.', rows: [
      [25, 'The Diner', '1-4', 'VCS', 'C', "Rival leaders agree to meet on neutral ground and bury the hatchet. You have quietly arranged for your people to move in on your signal, and you may not be the only one with a plan."],
      [26, 'The Hostage', '1-4', 'VCS', 'AH', "Strange chanting rings through the night. Followers of the Serpent Cult have kidnapped Zdenko Cerny and are holding him in a warehouse, and what he knows must not fall into their hands."],
      [27, 'The Bounty', '1-4', 'VCS', 'XA', "The outlaw El Indio has been terrorising the region and there is a large reward for him, dead or alive. You have tracked his gang to the village of Tucumcari. It may be a trap."],
      [28, 'The Courier', '1-4', 'VCS', 'MW', "A courier is travelling in disguise with a valuable package. Find out who it is and stop the delivery, without spooking them so early that they vanish."],
      [29, 'Bullets & Ballots', '1-4', 'VS', 'C', "It is election day and the political bosses have sent their supporters into the streets to win votes by any means necessary. Whoever comes out ahead takes control of the city."],
      [30, 'The Preacher', '1-4', 'CS', 'H', "Angry spirits have driven the residents from their homes. A mysterious preacher may be able to send them back, if you can keep him alive and keep your own nerve."],
      [31, 'Innsmouth Gold', '1', 'S', 'HM', "A shifty trader had no idea what his old statue was worth, and now you have the gold idol. All that remains is to leave the town of Innsmouth, which does not want you to."],
      [32, 'The Escape', '1-4', 'VCS', 'A', "Your Leader has been captured. While they work on a way out from inside, the rest of the league can cause trouble outside to help the escape along."],
      [33, 'Rocket Science', '1-4', 'VCS', 'SA', "Goddard's rocket is preparing to launch and the site is buzzing. You may be there to protect the project from a saboteur or to stop the launch yourself."],
      [34, 'The Hollow', '1-4', 'VCS', 'HM', "Near midnight you are stranded in a sleepy little town with a dark secret about a headless Hessian rider. To see morning, you need to solve the mystery and end an old evil."],
      [35, 'Experiment 11-6', '1-4', 'CS', 'SH', "Dr. Park's research into parallel dimensions has broken through inside a top-secret facility, and it has gone badly wrong. Rescue the test subject and close the portal."],
      [36, 'From Another World', '1-4', 'VCS', 'SH', "Something has attacked a remote Arctic outpost, and it is not from Earth. Hold the station and make sure it never reaches the rest of the world."]] },
    { name: 'Scenario of the Month 2021', play: 'b', campaign: "The Darrow expedition is shipwrecked on a mysterious island and fights its way inland to a lost city, a mysterious Doctor and, with luck, a way home. Each scenario is also written to stand alone.", short: 'SotM 2021', url: STORE + '2021-dc-scenario-of-the-month-series-2021-pdfs-only', shop: 'Pulp Alley',
      about: 'A year-long lost-island adventure, mostly co-op and solo: lagoons, temples, caverns and a way home.', rows: [
      [37, 'The Lost Lagoon', '1-4', 'CS', 'AH', "The opening chapter of the lost-island story. Lord Darrow's search for proof of a lost civilisation has ended in a sunken steamer, and on the beach of a strange lagoon the locals are launching a canoe for a ritual sacrifice."],
      [38, "The Devil's Bargain", '1-4', 'CS', 'A', "The survivors reach an isolated trading post looking for help. The traders are shifty-eyed and surly, and something suggests they have been out here too long."],
      [39, 'The Fire Princess', '1-4', 'CS', 'AM', "After days of hard travel the expedition reaches the village of the Fire Princess. She is welcoming, but there are rumours that a rival faction means to overthrow her."],
      [40, 'Temple of Horrors', '1-4', 'CS', 'AH', "Scattered and hunted in the deep jungle, Lord Darrow and a few others take shelter in what looks like a long-deserted temple. It is not deserted."],
      [41, 'The Hidden Jungle', '1-4', 'CS', 'A', "A hidden valley full of plants long thought extinct lies between towering cliffs. It is as if the party has walked thousands of years into the past, and the way out is on the far side."],
      [42, 'The Bug Hunt', '1-4', 'CS', 'AH', "Trapped between jungle predators and a sheer cliff, the survivors have one way forward: up. The climb leads through caves that are already occupied."],
      [43, 'The Last of Them', '1-4', 'CS', 'H', "The ruins on top of the cliff are magnificent and Darrow is thrilled. The foraging parties find no game at all, and some say they have seen something moving."],
      [44, 'Into the Deep', '1-4', 'CS', 'A', "A rescue into the dark, damp caves beneath the ruins turns into a maze of half-flooded tunnels. Finding your companions is one problem and finding the way back is another."],
      [45, 'The Cages', '1-4', 'CS', 'A', "You are prisoners in the fortress of the mysterious Doctor, and the only hope is a daring escape past walls, cells and laboratories."],
      [46, 'City in the Jungle', '1-4', 'CS', 'A', "The trail leads into an ancient city buried in the jungle, the home of the Enocheans. To get into the inner city you first need to secure a very particular egg."],
      [47, 'The Final Sacrifice', '1-4', 'CS', 'AH', "The chase goes deep into alien ruins and a twisted structure like a misshapen pyramid. Somewhere inside, a ritual is about to begin."],
      [48, 'Secret Submarine', '1-4', 'CS', 'A', "The finale. The Doctor is leaving the island by secret submarine, and that submarine may be your last chance to get off Perilous Island too."]] },
    { name: 'Scenario of the Month 2025', short: 'SotM 2025', url: STORE + '2025-scenario-of-the-month-series-download', shop: 'Pulp Alley',
      about: 'Twelve stand-alone stories in very different settings, from old Scotland to Venusian temples and a Christmas sleigh chase.', rows: [
      [49, 'The Horn of Eodor', '1-4', 'VCS', 'F', "The scheming Lord Skula has waited years for a chance to weaken King Theohest. He hires Garrek, a former Ranger turned mercenary, to steal the Horn of Eodor from under the castle guard and its protective magic."],
      [50, 'Night Train to Nogales', '1-4', 'CS', 'AH', "The Serpent Cult has lifted a huge emerald called the Serpent's Eye from a museum and seized a train bound for Mexico City. It is now racing through Arizona under a full moon, and someone has to get aboard."],
      [51, 'REO Speed Wagon vs the Dinosaur', '1-4', 'CS', 'A', "A pickup truck tears through a dense island jungle with a thirty-foot Allosaurus, known to the islanders as Great Gonga, right behind it. Minerva says she has a plan. It begins with driving faster."],
      [52, "The Reiver's Moon", '1-2', 'VS', 'AW', "Clan Munro and Clan MacGregor have feuded for generations over land and honour. Word reaches the Munro chieftain that Mary MacGregor is travelling through the Borders, and he sees his chance."],
      [53, 'The Lady from Shanghai', '1-4', 'CS', 'CM', "Shanghai, 1930. Captain Wolf and his crew have minutes to find the Negotiator, a woman whose secrets could topple empires, while patrols with shoot-on-sight orders work the alleys."],
      [54, 'Alien Bug Hunt', '1-4', 'CS', 'SH', "A team explores a black stone temple covered in Venusian warnings about the Guardians of the Core. The scanner says nothing is alive down there. Something is chittering anyway."],
      [55, 'The Sarita Shootout', '1-4', 'VCS', 'X', "A cowhand in the South Texas town of Sarita falls for Rosa, who dances in the cantina. So has Jorge Valdez, a young vaquero with a quick temper and a quicker pistol."],
      [56, 'The Soerabaja Run', '1-4', 'CS', 'CA', "Captain Wolf's smugglers have made a fortune under the noses of the Dutch authorities, and tonight their luck runs out. Soldiers are on the way and the crew has to gather at the ship."],
      [57, 'Airship Down', '1-4', 'CS', 'AS', "September 1925. The Navy airship USS Shenandoah flies straight into a storm to test Cerny's weather control device, with the secret agent known as the Phantom Ace at the controls. Others want the machine."],
      [58, 'Orlock in Love', '1-4', 'CS', 'HF', "Paris, 1625. Count Orlok saves Élodie de Varenne from cutthroats on the Pont Neuf, and for once his face does not send someone running. A gothic romance with claws."],
      [59, 'Rocket Ranch', '1-4', 'VS', 'CS', "October 1933. Foreign agents creep up on Robert Goddard's lonely workshop in the New Mexico desert to steal his rocket plans before dawn."],
      [60, "Santa's Rescue", '1-2', 'VS', 'FA', "Kris Kringle takes a prototype powered sleigh on a test run for his last stop of the season, in Enid, Oklahoma. It is not a quiet flight, and young Gauge is along to help."]] },
    { name: 'Scenario of the Month 2026: The Time Shards', play: 'b', campaign: "Danger Inc. jumps through history to recover the twelve Velorim stones, with some rewards carrying into the next game. Single episodes can be played with your own leagues.", short: 'SotM 2026', url: STORE + '2026-dc-scenario-of-the-month-series-2026-pdf-only-copy', shop: 'Pulp Alley',
      about: 'A year-long campaign: Danger Inc. is flung through time to recover the twelve Velorim stones.', rows: [
      [61, "One O'Clock", '1-2', 'VCS', 'SM', "The campaign opens as A.J. Danger and company find themselves in a blank white void beside a towering obelisk. A stranger tells them time itself is in danger and only the twelve Velorim stones can mend it."],
      [62, "Two O'Clock", '1-2', 'VS', 'A', "Feudal Japan. A Daimyo who has lost a battle is hosting a sumo tournament to refill his ranks, and the festive crowds at his gate hide an ominous mood."],
      [63, "Three O'Clock", '1-2', 'CS', 'AS', "Sixty-seven million years ago, Danger Inc. is running from a furious triceratops when the jungle ends at the edge of a sheer drop. The way on is up."],
      [64, "Four O'Clock", '1-2', 'VCS', 'AM', "The team arrives in a dusty storeroom packed with ancient scrolls, close to the sea in Alexandria. The great lighthouse and a harbour in trouble are waiting outside."],
      [65, "Five O'Clock", '1-2', 'VCS', 'XH', "A blazing afternoon on the Oklahoma plains turns into a swirling red vortex, and A.J. finds herself face to face with a tall figure. Something here has been disturbed."],
      [66, "Six O'Clock", '1-2', 'VCS', 'SM', "Five travellers step out of a portal into a deep pine forest. Mak has started asking why the people they meet through history have not made more of a fuss, and it is a good question."],
      [67, "Seven O'Clock", '1-2', 'VCS', 'AF', "A grey-bearded Norse chieftain is tired of burying his people and calls for volunteers to hunt the beast that has been taking them. He points straight at the outlanders."],
      [68, "Eight O'Clock", '1-2', 'VCS', 'A', "Brazil, 1828. A paddle steamer carrying a strongbox with the Glowing Stone went down in a storm on a jungle lake. The wreck is still there, and so are the piranhas."],
      [69, "Nine O'Clock", '1-2', 'VCS', 'A', "The travellers appear in a busy marketplace in Samarkand in February 1220. The Professor knows the date matters before he can remember why."],
      [70, "Ten O'Clock", '1-2', 'VCS', 'HF', "A.J. is lost in a mist with no horizon, where the ground shifts from cobblestones to desert sand and voices speak in many languages. The centuries seem to have run together."],
      [71, "Eleven O'Clock", '1-2', 'VCS', 'FA', "Recovering the stones should have been the end. Instead the team is looking down on a black-towered city of Serpent-Men, ringed by steaming jungle and volcanoes."],
      [72, 'Midnight', '1-2', 'VCS', 'FH', "The finale. Under a violet sky with two moons, the travellers learn from Mad Aziz that they are in the Dreamlands. There are roads out, if they can find the right one."]] },
    { name: 'Scenario of the Month 2027', short: 'SotM 2027', url: STORE + '2027-dc-scenario-of-the-month-series-2027-pdfs-only', shop: 'Pulp Alley',
      about: 'The current series. One release so far.', rows: [
      [73, 'Dirty Money', '1-4', 'VCS', 'C', "January 1931. Counterfeit bills are turning up in gambling dens and department stores along the coast. Star reporter Betty Bixler has bought the address of a secret printing operation in Vice Alley."]] },
    { name: 'The Lost World of Lemuria', play: 'c', campaign: "Your league is stranded in Lemuria, a lost world ruled by Queen Shekhan, and has to make its way there. You can arrive from the eruption of Perilous Island or by other routes, and scenarios are mostly drawn at random.", short: 'Lemuria', url: STORE + '1007-dc-the-lost-world-of-lemuria-download', shop: 'Pulp Alley',
      about: 'Sword-and-sorcery adventure in a lost world of beasts, masked revels and buried machines.', rows: [
      [1, 'Arena of Blood', '1-4', 'VS', 'FA', "The strange surface dwellers are the day's entertainment. Thousands of Lemurians fill the arena to watch you fight ravenous beasts, and it is a chance to prove your worth."],
      [2, 'Beast Hunt', '1-4', 'VS', 'FA', "The wild country holds caves rumoured to be home to a legendary Lemurian dragon. Hunting here is not for the timid."],
      [3, 'Caravan Attack', '1-4', 'VS', 'FA', "Troops disguised as common bandits are attacking a refugee caravan. In the middle of it, someone important is worth protecting."],
      [4, 'Dangerous Waters', '1-4', 'VS', 'FA', "The rising sea has swallowed whole villages along the coast, leaving only rooftops. Treasures lie in the buildings below for anyone willing to go after them."],
      [5, 'Death Rides in the Sky', '1-4', 'VS', 'F', "A strange crystal orb that helped build Lemuria's protective barriers lies among old ruins. Others want it, and the sky is not safe."],
      [6, 'Festival of Masks', '1-4', 'VS', 'FM', "Costumed revellers fill the streets for the annual celebration. Behind the masks are powerful nobles whose support could change your fortunes."],
      [7, 'Hand of Muk', '1-4', 'VS', 'F', "The Queen's troopers are scouring the area for the man known as the Hand of Muk. Reach him first."],
      [8, 'Hill Raiders', '1-4', 'VS', 'FW', "You are passing through a small village when highland raiders attack. Without help, its food and livestock will be carried off."],
      [9, 'Into the Darkness', '1-4', 'VS', 'FS', "The ancient machinery that holds back the water is failing. Repair it before the city floods."],
      [10, 'Prisoner of Zbata', '1-4', 'VS', 'FA', "A young prince is secretly held in the shadow of Fortress Zbata by soldiers loyal to the Queen. Freeing him could turn other nobles against her."],
      [11, 'Tunnels of Doom', '1-4', 'VS', 'FH', "The search for a missing child leads to an abandoned mine. If the child still lives, you have to find him fast."]] },
    { name: 'Tomb of the Serpent', play: 'c', campaign: "Three chapters against the Servants of Apophis: gather relics, cross the Burning Desert and reach the Serpent's tomb. Expect 11 to 15 games.", url: 'https://www.wargamevault.com/en/product/208833/pulp-alley-tomb-of-the-serpent-expansion', shop: 'Wargame Vault',
      about: 'A linked relic hunt against the Servants of Apophis, from the marketplace to the tomb.', rows: [
      [0, "The Serpent's Eye", '1-4', 'VS', 'AC', 'A thief has vanished into a crowded market.'],
      [1, 'The Sideshow of Horrors', '1', 'VS', 'H', "A petty thief in Brownwood, Texas has sold some stolen curios to a travelling museum of oddities. The relic is somewhere in the loud, lewd carnival, and the Servants of Apophis want it too."],
      [2, 'The Thing in the Well', '1', 'VS', 'H', "As Napoleon's troops closed in, a fleeing nobleman dropped a small bundle down a stone well in the woods. It is still there, in deep cold water, and you are not the only one looking."],
      [3, 'The Haunted Hall', '1', 'VS', 'H', "A storm, a restless old dog and a master writing feverishly by night. Your dreams lead you to the Scottish Borders and a house that hides its secret behind more than a door."],
      [4, 'The Evil Below', '1', 'VS', 'H', "A small, orderly walled cemetery north of Savigliano looks peaceful. Beneath the surface, something is clawing for the relic held by a weeping statue."],
      [5, 'Cairo Caper', '1', 'VS', 'CA', "The plan is simple: get the relic by any means necessary. Do it cleanly and the cult will never know. Raise the alarm and you may leave with nothing."],
      [6, 'Dark Truths', '1-2', 'VS', 'M', "Research time. The answers lie in dusty collections across the city, among crates, card files, suspicious guards and curators who may not be honest."],
      [7, 'Shady Deals', '1-2', 'VS', 'CM', "A local swears that Mad Aziz has the artefact you want and offers to take you to him. Plenty of people will betray the cult for a price. Some will betray you."],
      [8, 'Buried Secrets', '1-2', 'VS', 'A', "A seemingly trustworthy local offers to lead you to a dig site where Hyksos relics can be found. The desert has given up many secrets and still holds many more."],
      [9, 'Burning Desert', '1-3', 'VS', 'A', "The broken wastes between you and your goal are a constant fight for survival, some days with more bullets than others."],
      [10, 'Nameless Ruins', '1-3', 'VS', 'AH', "A lost valley of queerly shaped black ruins, ringed by cult camps. At its centre an excavation pit surrounds a squat black pyramid."],
      [11, "Serpent's Tomb", '1-3', 'VS', 'AH', "The finale in the hidden tomb where the gods imprisoned Apophis, the Great Serpent. Bind the ancient enemy before its worshippers can free it."]] },
    { name: 'Vice Alley', play: 'c', campaign: "A crime syndicate is choking King City. Syndicate leagues climb the underworld ranks towards the boss, while a vigilante works to unmask the Specter.", url: STORE + '1104-dc-vice-alley-download', shop: 'Pulp Alley',
      about: 'Gangland set-ups for competitive play: heists, hits, raids and investigations.', rows: [
      [1, 'Social Affair', '2-4', 'V', 'C', "A society occasion where everyone is on their best behaviour and listening hard. Charm and sharp ears matter as much as fists."],
      [2, 'Crime Wave', '2-4', 'V', 'C', "The Syndicate is on a rampage and low-level thugs are terrorising the people of King City. The streets belong to whoever can hold them."],
      [3, 'Gang War', '2-4', 'V', 'C', "Old scores between gangs come due in open war for territory."],
      [4, 'The Raid', '2', 'V', 'C', "A raid strikes at the heart of a rival: cut off their supporters, wreck their supplies and disrupt the operation."],
      [5, 'The Heist', '2', 'V', 'C', "A job with a plan. It can be played as a robbery, a hijacking, a safe-cracking, a grift or even a quiet assassination."],
      [6, 'The Hit', '2', 'V', 'C', "An important target has an appointment to keep. One side has to get them there and the other has to make sure they never arrive."],
      [7, 'Gangbusters', '2', 'V', 'C', "The vigilante is after a criminal who knows too much about the Specter's operation, and the other side wants that criminal silent."],
      [8, 'Investigation', '2', 'V', 'CM', "The vigilante gathers the evidence needed to unmask the Specter, while the opposition tries to carry it off."],
      [9, 'Queens Gambit', '2', 'V', 'C', "The showdown with the Red Queen. An extremely dangerous finale to the Vice Alley story."]] },
    { name: 'Special scenarios (Sally 4th)', short: 'Sally 4th Specials', url: 'https://wargamesbuildings.co.uk/product-category/pulp_alley/pulp-alley-free-character-cards/', shop: 'Sally 4th', get: 'free downloads',
      about: 'Free scenarios from the UK distributor: Vikings, Border clans, sea divers and fantasy cities.', rows: [
      [1, 'The Low Road', '1-4', 'VS', 'W', 'A Borders feud over a lonely croft.'],
      [2, 'Thunderfall', '1-4', 'VCS', 'AS', 'Divers, sharks and a lost nuclear weapon.'],
      [3, 'Frostshield', '1-4', 'VCS', 'F', "A race against the Frost. The city has little time to shield itself, and your league is part of the effort to get it done.", S4 + 'pulp-alley-scenario-frostguard-free-pdf-download/'],
      [4, 'The WaterSpire Contract', '1-4', 'VCS', 'FC', "The first WaterSpire episode. A small parcel is meant for Tybalt Capulet and it is due by noon. Each player leads a pair of seasoned characters through the city.", S4 + 'pulp-alley-scenario-waterspire-the-contract-free-pdf-download/'],
      [5, 'The Lair of the Worm', '1-4', 'VCS', 'HF', 'Something haunts a remote abbey.', S4 + 'pulp-alley-scenario-the-lair-of-the-worm-free-pdf-download/'],
      [6, 'The Winter King', '1-4', 'VCS', 'FM', 'The king is dead, but was there another heir?', S4 + 'pulp-alley-scenario-the-winter-king/']] },
    { name: 'Zeppelin Scenario (2016)', short: 'Zeppelin', url: '', shop: 'Pulp Alley',
      about: 'A free stand-alone mystery made for the Scholz Zeppelin model by Crossover Miniatures.', rows: [
      [1, 'The Scholz Zeppelin', '2-4', 'V', 'AM', 'Your league is on the maiden voyage of a new Scholz Zeppelin when a bomb threat starts a game of cat and mouse. Where is the bomb, has it been planted, and who is behind it? Your aims may change as the truth comes out.']] },
    { name: 'Shadow Over Fukagawa', url: STORE + '2026-ks5-dc-scenario-shadow-over-fukagawa-pdf-only', shop: 'Pulp Alley',
      about: 'A single scenario sold on its own.', rows: [
      [1, 'Shadow Over Fukagawa', '', '', '', 'A stand-alone release. See the store page for details.']] }
  ];

  const root = document.getElementById('os-list');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const els = { q: $('os-search'), play: $('os-play'), source: $('os-source'), genre: $('os-genre'), players: $('os-players'), mode: $('os-mode') };
  const PLAY = { s: 'One-shot', c: 'Campaign', b: 'Campaign, plays alone too' };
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

  const buy = (src, url) => url || src.url ? ext(url || src.url, url ? 'Free PDF' : `Get it at ${src.shop}`, 'os-buy') : '<p class="os-meta">Free release</p>';

  const chips = list => `<p class="os-tags">${list.map(g => `<span class="sc-chip">${g}</span>`).join('')}</p>`;

  function row(s) {
    const meta = [s.players && s.players + (s.players === '1' ? ' player' : ' players'), [...s.modes].map(m => MODES[m]).join(', ')].filter(Boolean);
    return `<li class="os-row"><div class="os-main"><h3>${esc(s.title)}</h3><p class="os-src">${esc(s.src.short || s.src.name)} · #${s.n}</p>` +
      `<p class="os-text">${esc(s.text)}</p></div>` +
      `<div class="os-side">${chips(s.genres)}${`<p class="os-play">${PLAY[s.src.play || 's']}</p>` + meta.map(m => `<p class="os-meta">${m}</p>`).join('')}${buy(s.src, s.url)}</div></li>`;
  }

  function sourceRow(src, i) {
    const genres = [...new Set(src.rows.flatMap(r => [...r[4]]))].map(g => GENRES[g]);
    return `<li class="os-row"><div class="os-main"><h3>${esc(src.name)}</h3><p class="os-src">${src.rows.length} scenario${src.rows.length === 1 ? '' : 's'} · ${esc(src.shop)}</p>` +
      `<p class="os-text">${esc(src.about)}</p>` +
      (src.campaign ? `<p class="os-text"><strong>Campaign:</strong> ${esc(src.campaign)}</p>` : '') + `${chips(genres)}</div>` +
      `<div class="os-side"><p class="os-play">${PLAY[src.play || 's']}</p><button type="button" class="btn-secondary" data-source="${i}">See scenarios</button>` +
      (src.url ? ext(src.url, `Get it at ${src.shop}`, 'os-buy') : '<p class="os-meta">Free release</p>') +
      (src.print ? ext(src.print, 'Printed book', 'os-buy') : '') + '</div></li>';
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
    const size = window.matchMedia('(max-width: 600px)').matches ? 5 : 8;
    if (view === 'sources') {
      paginate(SOURCES.length, size);
      root.innerHTML = SOURCES.slice(page * size, (page + 1) * size).map((src, k) => sourceRow(src, page * size + k)).join('');
      $('os-count').textContent = `${SOURCES.length} books and series.`;
      $('os-shop').hidden = true; $('os-empty').style.display = 'none';
      return;
    }
    const q = els.q.value.trim().toLowerCase(), src = els.source.value, genre = els.genre.value, n = +els.players.value, mode = els.mode.value, play = els.play.value;
    const found = ALL.filter(s => (src === '' || s.i === +src) && (!genre || s.genres.includes(genre)) &&
      (!n || plays(s.players, n)) && (!mode || s.modes.includes(mode)) &&
      (!play || (play === 'alone' ? s.src.play !== 'c' : !!s.src.play)) &&
      (!q || `${s.title} ${s.text} ${s.src.name}`.toLowerCase().includes(q)));
    paginate(found.length, size);
    root.innerHTML = found.slice(page * size, (page + 1) * size).map(row).join('');
    $('os-count').textContent = `${found.length} of ${ALL.length} scenarios.`;
    $('os-empty').style.display = found.length ? 'none' : '';
    const shop = $('os-shop');
    shop.hidden = src === '';
    if (src !== '') {
      const s = SOURCES[+src];
      shop.innerHTML = `<p><strong>${esc(s.name)}.</strong> ${esc(s.about)}${s.campaign ? ' <strong>Campaign:</strong> ' + esc(s.campaign) : ''}</p>` + (s.url ? ext(s.url, `Get ${s.get || 'it'} at ${s.shop}`, 'btn-primary sc-linkbtn') : '') +
        (s.print ? ext(s.print, 'Printed book', 'btn-secondary sc-linkbtn') : '');
    }
  }

  const reset = () => { page = 0; render(); };
  els.q.addEventListener('input', reset);
  [els.play, els.source, els.genre, els.players, els.mode].forEach(el => el.addEventListener('change', reset));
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
