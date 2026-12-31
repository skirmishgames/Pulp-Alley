// officialScenarios.js
// Official scenarios tab. Row layout: [number, title, players, modes, summary],
// modes being any of V (versus), C (co-op), S (solo). An optional sixth item
// is a download link for that one scenario.
// Built from the Sally 4th consolidated list (May 2025), with later titles
// and download links from the Pulp Alley store and Wargame Vault (Dec 2026).

(function () {
  const GROUPS = [
    {"name": "Core Rules", "url": "https://www.pulpalley.com/products/001-dc-pulp-alley-core-rules-2nd-edition-download", "label": "Core Rules PDF", "note": "", "rows": [[1, "Smash & Grab", "1-4", "VCS", "Claim the most plot points"], [2, "The Lost Keys", "1-4", "VCS", "A minor plot point unlocks the major one"], [3, "The Trail of Clues", "1-4", "VCS", "The first minor passed reveals where the major goes"], [4, "The Sign of Four", "1-4", "VCS", "Five reward cards and a red herring that moves a plot point"], [5, "Dangerous Delivery", "1-2", "VCS", "Carry plot points across the table and off the far side"], [6, "The Death Trap", "1-2", "VCS", "Rescue a surrounded Leader"]]},
    {"name": "Perilous Island", "url": "https://www.pulpalley.com/products/1002-perilous-island-dc", "label": "Perilous Island PDF", "note": "", "rows": [[1, "Hidalgo Fire", "1-4", "VS", "Recruit Darrow's daughter at a desert dig"], [2, "Final Flight", "1-2", "VS", "Get Elaine Darrow onto the last flight from Casablanca, or stop it"], [3, "At Death's Door", "1-2", "VS", "Find a hidden package in a warehouse"], [4, "Soerabaja Manhunt", "1-4", "VS", "Track down an old sailor on the docks"], [5, "Lagoon of Terror", "1-4", "VS", "Shipwrecked, with something in the lagoon"], [6, "Sinister Swamp", "1-4", "VS", "Search for clues among zombies"], [7, "Jungle Trail", "1-2", "VS", "Cross the jungle under attack"], [8, "Blood Sacrifice", "1-4", "VS", "Save the victim from the Great Gonga's followers"], [9, "Forbidden City", "1-3", "VS", "Shut down a metal construct with a three-altar ritual"], [10, "Hell Unleashed", "1-3", "VS", "Take the Elder Stone from the Wanderer in a collapsing city"], [11, "The Escape", "1-3", "VS", "Beat the Lagoon Terror and leave the island"]]},
    {"name": "Scenario of the Month 2018, #1 to #12", "url": "https://www.pulpalley.com/products/002-18-pulp-alley-scenarios-download", "label": "Pulp Alley: Scenarios PDF", "note": "", "rows": [[1, "The Lost Cause", "1-4", "VCS", "Protect a councillor from the colonel's soldiers"], [2, "Four Faces of Dr Fang", "1-4", "VCS", "Clear your name of a string of murders"], [3, "Crossroads Showdown", "1-4", "VCS", "Hold the crossroads for victory chips"], [4, "The Diamond Murders", "1-4", "VCS", "An investigation across four locations"], [5, "Escape from Ormuz", "1-4", "VCS", "Sneak past sentries to free the Professor"], [6, "The Fire Idol", "1", "V", "Take the idol to calm the volcano"], [7, "The Fantastic Device", "1-4", "VS", "A doomsday cult has Cerny's invention"], [8, "Massacre Road", "1-4", "VS", "Protect a VIP through a possible trap"], [9, "Mystery at the Gallop", "1-4", "VS", "Solve a mystery across four locations"], [10, "Deadrise", "1-4", "VS", "One character each against the living dead"], [11, "The 11th Guest", "1-4", "VS", "A killer loose in an old hotel"], [12, "Arctic Rescue", "1-4", "VS", "Find the inventor, bombsight and pilot of a downed plane"]]},
    {"name": "China Station (Scenario of the Month 2019, #13 to #24)", "url": "https://www.pulpalley.com/products/002-19dc-china-station", "label": "China Station PDF", "note": "", "rows": [[13, "Enemy Patrol", "1-4", "VCS", "Find your colleagues and dodge patrols"], [14, "Breakout", "1-4", "VCS", "Free a captured league"], [15, "House of Lau", "1-4", "VCS", "Lie low at the House of Fallen Flowers"], [16, "Big Trouble", "1-4", "VCS", "Shield residents from Commander Hakka's soldiers"], [17, "Inferno", "1-4", "VCS", "Catch the arsonists and their ringleader"], [18, "The Hijackers", "1-2", "VS", "Vehicles or mounts fight over a crate"], [19, "The Scroll", "1-4", "VS", "One of many fake treasure maps is real"], [20, "River Pirates", "1-4", "VS", "Chase map thieves upriver"], [21, "The Tomb", "1", "S", "Bring the scrolls together to find Dagon's tomb"], [22, "The Fog", "1-4", "VCS", "A glowing fog brings horrors to China Station"], [23, "Moon Festival", "1-4", "VS", "A festival contest where dirty tricks are cheered"], [24, "Trade War", "1-4", "VS", "Fight for the smuggling trade"]]},
    {"name": "Scenario of the Month 2020, #25 to #36", "url": "https://www.pulpalley.com/products/2020-dc-scenario-of-the-month-series-2020-pdfs-only", "label": "2020 series PDFs", "note": "", "rows": [[25, "The Diner", "1-4", "VCS", "A negotiation turns into a fight"], [26, "The Hostage", "1-4", "VCS", "Free a captive held by cultists"], [27, "The Bounty", "1-4", "VCS", "Capture a bandit leader in a trapped village"], [28, "The Courier", "1-4", "VCS", "Work out which local carries secret plans"], [29, "Bullets & Ballots", "1-4", "VS", "Campaign for the most votes"], [30, "The Preacher", "1-4", "CS", "Protect a preacher while he banishes wraiths"], [31, "Innsmouth Gold", "1", "S", "Get the gold idol out of Innsmouth"], [32, "The Escape", "1-4", "VCS", "Break your Leader out of prison"], [33, "Rocket Science", "1-4", "VCS", "Sabotage or protect a rocket launch"], [34, "The Hessian", "1-4", "VCS", "Lift a curse before the horror takes your league"], [35, "Experiment 11-6", "1-4", "CS", "Close a rift opened in a government lab"], [36, "Another World", "1-4", "VCS", "Fight a thing from space at an arctic station"]]},
    {"name": "Scenario of the Month 2021, #37 to #48", "url": "https://www.pulpalley.com/products/2021-dc-scenario-of-the-month-series-2021-pdfs-only", "label": "2021 series PDFs", "note": "", "rows": [[37, "The Lost Lagoon", "1-4", "CS", "Reach safety and save a maiden from sacrifice"], [38, "The Devil's Bargain", "1-4", "CS", "Your Leader rescues a drugged league"], [39, "The Fire Princess", "1-4", "CS", "Prove a plot against the princess, then help her escape"], [40, "Temple of Horrors", "1-4", "CS", "Rescue a trapped friend from a spider temple"], [41, "Hidden Jungle", "1-4", "CS", "Cross a jungle full of predators"], [42, "The Bug Hunt", "1-4", "CS", "Climb out past giant insects"], [43, "The Last of Them", "1-4", "CS", "Ghouls that only fire stops"], [44, "Into the Deep", "1-4", "CS", "Get out before the chambers flood"], [45, "The Cages", "1-4", "CS", "One free character rescues the rest"], [46, "City in the Jungle", "1-4", "CS", "Recover an egg from an ancient city"], [47, "Final Sacrifice", "1-4", "CS", "Rescue Darrow from the caverns"], [48, "Secret Submarine", "1-4", "CS", "Escape the island before the pirates leave by submarine"]]},
    {"name": "Scenario of the Month #49 to #53", "url": "https://www.wargamevault.com/en/publisher/5628/pulp-alley", "label": "Wargame Vault", "note": "", "rows": [[49, "Horn of Eodor", "1-4", "VCS", "Recover a stolen ceremonial horn for King Theohest"], [50, "Night Train to Nogales", "1-4", "CS", "Board a cultist train from a biplane and take back a relic"], [51, "REO Speed Wagon vs the Dinosaur", "1-4", "CS", "Lure a hunting Allosaurus into a trap"], [52, "The Reiver's Moon", "1-2", "VS", "Raiders set out to capture a rival's wife in the Borders"], [53, "The Lady from Shanghai", "1-4", "CS", "Secure a package and deliver it to the Negotiator"]]},
    {"name": "The Lost World of Lemuria", "url": "https://www.pulpalley.com/products/1007-dc-the-lost-world-of-lemuria-download", "label": "Lemuria PDF", "note": "", "rows": [[1, "Arena of Blood", "1-4", "VS", "Arena combat against beasts and Zargon"], [2, "Beast Hunt", "1-4", "VS", "Hunt exotic creatures in the jungle"], [3, "Caravan Attack", "1-4", "VS", "Save a priestess in a refugee caravan from bandits"], [4, "Dangerous Waters", "1-4", "VS", "Hunt treasure in a flooded village"], [5, "Death Rides in the Sky", "1-4", "VS", "Find an orb while pterosaurs circle"], [6, "Festival of Masks", "1-4", "VS", "Learn secrets and recruit allies at a masked ball"], [7, "Hand of Muk", "1-4", "VS", "Find the shaman, then defend him"], [8, "Hill Raiders", "1-4", "VS", "Defend the villagers from raiders"], [9, "Into the Darkness", "1-4", "VS", "Repair old pumps before the city floods"], [10, "Prisoner of Zbata", "1-4", "VS", "Free a young prince from a guarded villa"], [11, "Tunnels of Doom", "1-4", "VS", "Find a missing child underground"]]},
    {"name": "Tomb of the Serpent", "url": "https://www.wargamevault.com/en/product/208833/pulp-alley-tomb-of-the-serpent-expansion", "label": "Wargame Vault PDF", "note": "", "rows": [[0, "The Serpent's Eye", "1-4", "VS", "Track a thief through a marketplace"], [1, "The Sideshow of Horrors", "1", "VS", "Relic hunt at a carnival"], [2, "The Thing in the Well", "1", "VS", "Relic hunt in a forest"], [3, "The Haunted Hall", "1", "VS", "Relic hunt in a haunted house"], [4, "The Evil Below", "1", "VS", "Relic hunt in a cemetery"], [5, "Cairo Caper", "1", "VS", "Search without alerting the Servants of Apophis"], [6, "Dark Truths", "1-2", "VS", "Search museums, with no fighting at the start"], [7, "Shady Deals", "1-2", "VS", "Follow underworld leads"], [8, "Buried Secrets", "1-2", "VS", "Dig for artefacts in the desert"], [9, "Burning Desert", "1-3", "VS", "Cross the desert"], [10, "Nameless Ruins", "1-3", "VS", "Get through the ruins to the tomb"], [11, "Serpent's Tomb", "1-3", "VS", "Beat the traps and defeat Apophis"]]},
    {"name": "Vice Alley", "url": "https://www.pulpalley.com/products/1104-dc-vice-alley-download", "label": "Vice Alley PDF", "note": "", "rows": [[1, "Social Affair", "2-4", "V", "Gather information, no attacks"], [2, "Crime Wave", "2-4", "V", "Help or halt a spree of petty crime"], [3, "Gang War", "2-4", "V", "No plot points, only fights"], [4, "The Raid", "2", "V", "Attack and defend the plot points"], [5, "The Heist", "2", "V", "A robbery, hijacking or assassination"], [6, "The Hit", "2", "V", "Get a protected target to their event, or stop it"], [7, "Gangbusters", "2", "V", "Capture a target, or keep them free"], [8, "Investigation", "2", "V", "Gather evidence on a villain, or block it"], [9, "Queens Gambit", "2", "V", "Showdown with the big bad"]]},
    {"name": "Special scenarios (Sally 4th)", "url": "https://wargamesbuildings.co.uk/product-category/pulp_alley/pulp-alley-free-character-cards/", "label": "Sally 4th free downloads", "note": "", "rows": [[1, "The Low Road", "1-4", "VS", "A Borders clan feud over a lonely croft, with sellswords for hire"], [2, "Thunderfall", "1-4", "VCS", "Divers hunt a lost nuclear weapon among sharks"], [3, "Frostshield", "1-4", "VCS", "Perform a ritual at four sites to shield a city from the Frost", "https://wargamesbuildings.co.uk/product/pulp-alley-scenario-frostguard-free-pdf-download/"], [4, "The WaterSpire Contract", "1-4", "VCS", "Deliver a parcel to Tybalt Capulet before noon", "https://wargamesbuildings.co.uk/product/pulp-alley-scenario-waterspire-the-contract-free-pdf-download/"], [5, "The Lair of the Worm", "1-4", "VCS", "Something is killing people at a remote abbey", "https://wargamesbuildings.co.uk/product/pulp-alley-scenario-the-lair-of-the-worm-free-pdf-download/"], [6, "The Winter King", "1-4", "VCS", "The king is dead, but there may be another heir", "https://wargamesbuildings.co.uk/product/pulp-alley-scenario-the-winter-king/"]]},
    {"name": "Newer releases", "url": "", "label": "", "note": "The store does not list the titles inside the yearly series.", "rows": [], "links": [["Scenario of the Month 2025", "https://www.pulpalley.com/products/2025-scenario-of-the-month-series-download"], ["Scenario of the Month 2026: The Time Shards", "https://www.pulpalley.com/products/2026-dc-scenario-of-the-month-series-2026-pdf-only-copy"], ["Scenario of the Month 2027", "https://www.pulpalley.com/products/2027-dc-scenario-of-the-month-series-2027-pdfs-only"], ["Shadow Over Fukagawa", "https://www.pulpalley.com/products/2026-ks5-dc-scenario-shadow-over-fukagawa-pdf-only"]]}
  ];;

  const root = document.getElementById('os-list');
  if (!root) return;
  const searchEl = document.getElementById('os-search');
  const modeEl = document.getElementById('os-mode');
  const countEl = document.getElementById('os-count');
  const emptyEl = document.getElementById('os-empty');
  const MODES = { V: 'Versus', C: 'Co-op', S: 'Solo' };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const link = (url, text, cls) => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const total = GROUPS.reduce((n, g) => n + g.rows.length, 0);

  // Jump buttons. Scrolling is done in script so the page address stays put.
  const SHORT = ['Core Rules', 'Perilous Island', '2018', 'China Station', '2020', '2021', '#49 to #53', 'Lemuria', 'Tomb of the Serpent', 'Vice Alley', 'Specials', 'Newer releases'];
  const jump = document.getElementById('os-jump');
  const goTo = el => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };
  jump.addEventListener('click', e => {
    const b = e.target.closest('button'); if (b) goTo(document.getElementById(b.dataset.to));
  });
  root.addEventListener('click', e => { if (e.target.closest('.os-top')) goTo(jump); });

  function render() {
    const q = searchEl.value.trim().toLowerCase(), mode = modeEl.value;
    let shown = 0;
    const shownGroups = [];
    root.innerHTML = GROUPS.map((g, i) => {
      if (g.links) {
        if (q || mode) return '';
        shownGroups.push(i);
        return `<h3 class="os-head os-anchor" id="os-g${i}" tabindex="-1">${esc(g.name)}</h3><p class="hint">${esc(g.note)}</p><ul class="os-links">` +
          g.links.map(([text, url]) => `<li>${link(url, text, 'os-link')}</li>`).join('') + '</ul>';
      }
      const rows = g.rows.filter(r => (!mode || r[3].includes(mode)) &&
        (!q || `${r[1]} ${r[4]} ${g.name}`.toLowerCase().includes(q)));
      if (!rows.length) return '';
      shown += rows.length;
      shownGroups.push(i);
      return `<div class="os-group os-anchor" id="os-g${i}" tabindex="-1"><h3 class="os-head">${esc(g.name)}</h3>` +
        link(g.url, 'Get it: ' + g.label, 'btn-secondary os-get') + '</div>' +
        '<div class="ri-table-wrap"><table class="ri-table os-table"><thead><tr><th>#</th><th>Scenario</th><th>Players</th><th>Modes</th></tr></thead><tbody>' +
        rows.map(([n, title, players, modes, text, url]) =>
          `<tr><td class="os-num">${n}</td><td><span class="ri-term">${esc(title)}</span>` +
          (text ? `<span class="os-text">${esc(text)}</span>` : '') +
          (url ? link(url, 'Free PDF', 'os-link') : '') + `</td><td class="os-num">${players}</td>` +
          `<td class="os-modes">${[...modes].map(m => MODES[m]).join(', ')}</td></tr>`).join('') +
        '</tbody></table></div><button type="button" class="os-top">↑ Back to top</button>';
    }).join('');
    jump.innerHTML = shownGroups.map(i => `<button type="button" class="btn-secondary" data-to="os-g${i}">${esc(SHORT[i])}</button>`).join('');
    countEl.textContent = `Showing ${shown} of ${total} scenarios.`;
    emptyEl.style.display = shown ? 'none' : '';
  }

  searchEl.addEventListener('input', render);
  modeEl.addEventListener('change', render);
  render();
})();
