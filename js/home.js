// home.js: the live parts of the home page. How much is saved in this
// browser, and the newest fan scenarios.

function homePlural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }

async function homeRefreshCounts() {
  const el = document.getElementById('home-counts');
  if (!el) return;
  try {
    const [cards, adv, rosters, scen, veh] = await Promise.all([getAllCards(), getAllAdventure(), getAllRosters(), getAllScenarios(), getAllVehicles()]);
    const parts = [];
    if (cards.length) parts.push(homePlural(cards.length, 'character card', 'character cards'));
    if (adv.length) parts.push(homePlural(adv.length, 'Adventure card', 'Adventure cards'));
    if (veh.length) parts.push(homePlural(veh.length, 'vehicle card', 'vehicle cards'));
    if (rosters.length) parts.push(homePlural(rosters.length, 'league roster', 'league rosters'));
    if (scen.length) parts.push(homePlural(scen.length, 'scenario', 'scenarios'));
    if (!parts.length) { el.textContent = 'Nothing saved yet. Start with a character card or a scenario.'; return; }
    const list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
    el.textContent = `You have ${list} saved in this browser.`;
  } catch (e) {
    el.textContent = 'Saved items could not be read in this browser.';
  }
}

async function homeRefreshLatest() {
  const box = document.getElementById('home-latest-list');
  if (!box) return;
  try {
    const idx = await scLoadIndex();
    const items = (idx.entries || []).slice().sort((a, b) => String(b.added || '').localeCompare(String(a.added || ''))).slice(0, 3);
    box.innerHTML = '';
    if (!items.length) { box.appendChild(scH('p', { class: 'hint' }, 'No fan scenarios yet. Yours could be the first.')); return; }
    items.forEach(e => box.appendChild(scH('a', { class: 'home-latest-item', href: '#scenarios/' + encodeURIComponent(e.id) },
      scH('div', { class: 'home-latest-thumb', html: scFanThumb(e) }),
      scH('div', {},
        scH('strong', {}, e.title),
        scH('span', { class: 'hint' }, [e.author ? 'by ' + e.author : null, scGenresOf(e).join(', '), e.playtested ? 'Playtested' : 'Needs playtest'].filter(Boolean).join(' · '))))));
  } catch (e) {
    box.innerHTML = '';
    box.appendChild(scH('p', { class: 'hint' }, 'The fan scenarios list could not be loaded right now.'));
  }
}

document.addEventListener('tabchange', (e) => { if (e.detail === 'home') { homeRefreshCounts(); homeRefreshLatest(); } });
homeRefreshCounts();
homeRefreshLatest();
