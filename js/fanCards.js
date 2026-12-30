// fanCards.js: the Fan Made Cards, Vehicles and Gadgets pages. Ready-made sets
// (fancards/index.json lists them; "kind" picks the page) that can be previewed
// and added to My Cards or My Vehicles.
//
// Adding a set never changes or removes anything already in My Cards. Each
// card in a set has a fixed id, so a card that is already in My Cards
// (added before, maybe edited since) is left alone, and only the missing
// ones are added. Because nothing is overwritten, no backup is needed first.
// Sets ship without art: each card is drawn here, on the reader's own
// browser, as it is added.

const FC_TYPE_ORDER = ['Leader', 'Sidekick', 'Ally', 'Follower', 'Gang', 'Creature', 'Villain', 'Associate', 'Custom', 'Gear'];
const FC_KINDS = {
  cards: { tab: 'fan-cards', root: 'fc-root', title: 'Fan Made Cards', one: 'card', mine: 'My Cards',
    intro: 'Pick a set to see its cards and add them to My Cards.' },
  gadgets: { tab: 'fan-gadgets', root: 'fg-root', title: 'Fan Made Gadgets', one: 'card', mine: 'My Cards',
    intro: 'Pick a set of Gear cards to see it and add it to My Cards.' },
  vehicles: { tab: 'fan-vehicles', root: 'fv-root', title: 'Fan Made Vehicles', one: 'vehicle', mine: 'My Vehicles',
    intro: 'Pick a set of vehicles to see it and add it to My Vehicles.' },
};
const fcKind = (entry) => FC_KINDS[entry.kind] || FC_KINDS.cards;
const fcItems = (set) => set.vehicles || set.cards;
const fcSaved = (entry) => entry.kind === 'vehicles' ? getAllVehicles() : getAllCards();
let fcIndexCache = null;
const fcSetCache = {};
// Card images drawn for the preview, reused when the set is added.
const fcPngCache = {};

async function fcLoadIndex() {
  if (fcIndexCache) return fcIndexCache;
  const r = await fetch('fancards/index.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('The list of card sets could not be loaded right now.');
  fcIndexCache = await r.json();
  return fcIndexCache;
}

async function fcLoadSet(entry) {
  if (fcSetCache[entry.id]) return fcSetCache[entry.id];
  const r = await fetch(entry.file, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`"${entry.title}" could not be loaded right now.`);
  const data = await r.json();
  if (!data || !Array.isArray(fcItems(data))) throw new Error(`"${entry.title}" is not a card set.`);
  fcSetCache[entry.id] = data;
  return data;
}

function fcCount(list, key) {
  const out = {};
  list.forEach(c => { const k = c.formData?.[key] || 'Other'; out[k] = (out[k] || 0) + 1; });
  return out;
}

function fcPlural(n, one) {
  if (one === 'Gear') return `${n} Gear card${n === 1 ? '' : 's'}`;
  if (n === 1) return `1 ${one}`;
  return `${n} ${one === 'Ally' ? 'Allies' : one + 's'}`;
}

// Draws the card the same way Save does in the designer, without a portrait.
// A set may carry pictures (weapon cards do); most come without.
async function fcImage(src) {
  if (!src) return null;
  const img = new Image();
  img.src = src;
  try { await img.decode(); } catch (e) { return null; }
  return img;
}

async function fcDrawCard(formData, portrait) {
  const cv = document.createElement('canvas');
  renderAnyCard(cv, { ...formData, portraitImg: await fcImage(portrait), portraitView: { scale: 1, offsetX: 0, offsetY: 0 } });
  return cv.toDataURL('image/png');
}

// { dataURL, sizeKey }. sizeKey is only set for vehicles, which come in three sizes.
async function fcDrawCached(entry, c) {
  const m = fcPngCache[entry.id] || (fcPngCache[entry.id] = {});
  if (!m[c.id]) m[c.id] = entry.kind === 'vehicles' ? await vehRenderPNG(c.formData, null) : { dataURL: await fcDrawCard(c.formData, c.portraitDataURL) };
  return m[c.id];
}

async function fcFontsReady() {
  if (!document.fonts) return;
  if (document.fonts.load) {
    await Promise.all(['600 40px Rajdhani', '700 40px Rajdhani', '400 24px Inter', '500 24px Inter', '600 24px Inter', '700 24px Inter', '800 24px Inter', '600 24px "Barlow Condensed"', '700 24px "Barlow Condensed"', '400 24px "Barlow Semi Condensed"', 'italic 400 24px "Barlow Semi Condensed"', '600 24px "Barlow Semi Condensed"', '700 24px "Barlow Semi Condensed"', '400 24px "Courier Prime"', '700 24px "Courier Prime"']
      .map(f => document.fonts.load(f).catch(() => null)));
  }
  await document.fonts.ready;
}

// Adds every card of the set that is not in My Cards yet. Returns counts.
async function fcAddSet(entry, onProgress) {
  const set = await fcLoadSet(entry);
  const have = new Set((await fcSaved(entry)).map(c => c.id));
  const missing = fcItems(set).filter(c => c && c.id && !have.has(c.id));
  await fcFontsReady();
  const now = Date.now();
  for (let i = 0; i < missing.length; i++) {
    const c = missing[i];
    if (onProgress) onProgress(i + 1, missing.length);
    const png = await fcDrawCached(entry, c);
    if (entry.kind === 'vehicles') {
      await saveVehicle({ id: c.id, formData: { ...c.formData }, sizeKey: png.sizeKey, pngDataURL: png.dataURL, fanSet: entry.id, createdAt: now, updatedAt: now });
    } else await saveCard({
      id: c.id,
      formData: { ...c.formData },
      portraitDataURL: c.portraitDataURL || null,
      portraitView: { scale: 1, offsetX: 0, offsetY: 0 },
      pngDataURL: png.dataURL,
      fanSet: entry.id,
      createdAt: now,
      updatedAt: now,
    });
    // Let the page breathe so the progress text updates on slow devices.
    if (i % 8 === 7) await new Promise(r => setTimeout(r, 0));
  }
  return { added: missing.length, already: fcItems(set).length - missing.length, total: fcItems(set).length };
}

function fcShowMine(entry) {
  if (entry.kind === 'vehicles') {
    activateTab('vehicles');
    document.getElementById('vc-list')?.scrollIntoView();
    return;
  }
  const theme = entry.theme;
  setGallerySection(entry.kind === 'gadgets' ? 'assets' : 'characters');
  activateTab('gallery');
  const sel = document.getElementById('gallery-theme-filter');
  if (!sel) return;
  // refreshGallery() rebuilds the Theme list from saved cards; pick the set's Theme after that.
  getAllCards().then(cards => {
    refreshThemeOptions(cards);
    if ([...sel.options].some(o => o.value === theme)) sel.value = theme;
    refreshGallery();
  });
}

// The Add button, Show button and status line for one set.
// Used by the set tile and by the preview page. onChange gets the ids now in My Cards.
function fcAddControls(entry, set, onChange) {
  const { mine, one } = fcKind(entry);
  const many = (n) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const status = scH('p', { class: 'fc-status hint' }, `Checking ${mine}…`);
  const addBtn = scH('button', { type: 'button', class: 'btn-primary' }, `＋ Add to ${mine}`);
  const showBtn = scH('button', { type: 'button', class: 'btn-secondary', hidden: true, onclick: () => fcShowMine(entry) }, `Show in ${mine}`);

  const refresh = async () => {
    const ids = new Set((await fcSaved(entry)).map(c => c.id));
    const inMine = fcItems(set).filter(c => ids.has(c.id)).length;
    const total = fcItems(set).length;
    showBtn.hidden = inMine === 0;
    if (inMine === total) {
      addBtn.disabled = true; addBtn.textContent = `✓ All in ${mine}`;
      status.textContent = `All ${total} ${one}s are in ${mine}.`;
    } else {
      addBtn.disabled = false; addBtn.textContent = inMine ? `＋ Add the other ${total - inMine}` : `＋ Add to ${mine}`;
      status.textContent = inMine
        ? `${inMine} of ${total} ${one}s are already in ${mine}. Adding brings in the other ${total - inMine} and leaves yours as they are.`
        : `Adds ${many(total)} to ${mine}. Nothing you already have is changed or removed.`;
    }
    if (onChange) onChange(ids);
  };

  addBtn.addEventListener('click', async () => {
    addBtn.disabled = true;
    try {
      const res = await fcAddSet(entry, (i, n) => { status.textContent = `Drawing ${one} ${i} of ${n}…`; });
      await refresh();
      status.textContent = res.added
        ? `Added ${many(res.added)} to ${mine}.` + (res.already ? (res.already === 1 ? ' 1 was already there and was left as it is.' : ` ${res.already} were already there and were left as they are.`) : '')
        : `Every ${one} in this set is already in ${mine}.`;
      if (typeof refreshBackupBanner === 'function') refreshBackupBanner();
      if (typeof homeRefreshCounts === 'function') homeRefreshCounts();
    } catch (e) {
      status.textContent = 'Adding the set failed: ' + e.message;
      addBtn.disabled = false;
    }
  });
  refresh();
  return { addBtn, showBtn, status, refresh };
}

const fcGenres = (entry) => entry.genres || [];
const fcGenreChips = (entry) => scH('span', { class: 'fc-genres' }, fcGenres(entry).map(g => scH('span', { class: 'sc-chip' }, g)));

// One button per set. The description and the Add button are on the set's own page.
function fcSetTile(entry) {
  const count = scH('span', { class: 'fc-tile-count' }, 'Loading…');
  const owned = scH('span', { class: 'fc-tile-owned', hidden: true });
  const tile = scH('button', { type: 'button', class: 'fc-tile', 'data-set': entry.id, onclick: () => fcShowPreview(entry) },
    scH('span', { class: 'fc-tile-title' }, entry.title),
    fcGenreChips(entry),
    scH('span', { class: 'fc-tile-foot' }, count, owned));

  fcLoadSet(entry).then(async set => {
    const total = fcItems(set).length;
    count.textContent = `${total} ${fcKind(entry).one}${total === 1 ? '' : 's'}`;
    const ids = new Set((await fcSaved(entry)).map(c => c.id));
    const mine = fcItems(set).filter(c => ids.has(c.id)).length;
    owned.hidden = !mine;
    owned.textContent = mine === total ? `✓ In ${fcKind(entry).mine}` : `${mine} in ${fcKind(entry).mine}`;
  }).catch(e => { count.textContent = e.message; });

  return tile;
}

// "41 cards: 3 Leaders, ... Heroes 16." for the set's own page.
function fcBreakdown(entry, set) {
  if (entry.kind === 'vehicles') return '';
  const types = fcCount(set.cards, 'cardType');
  const typeText = FC_TYPE_ORDER.filter(t => types[t]).map(t => fcPlural(types[t], t)).join(', ');
  const affs = fcCount(set.cards, 'affiliation');
  const affText = Object.keys(affs).sort().map(a => `${a} ${affs[a]}`).join(' · ');
  return `${set.cards.length} cards: ${typeText}. ${affText}.`;
}

// A card enlarged over the page. Click or Escape closes it.
function fcOpenLightbox(src, name) {
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const box = scH('div', { class: 'fc-lightbox', role: 'dialog', 'aria-label': name, onclick: close },
    scH('img', { src, alt: name }));
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
}

// The preview page: every card of the set drawn as it will look, grouped by
// Affiliation then Card Type. Nothing is saved to My Cards from here unless the
// user presses Add to My Cards.
async function fcShowPreview(entry) {
  const kind = fcKind(entry);
  const root = document.getElementById(kind.root);
  if (!root) return;
  if (history.replaceState) history.replaceState(null, '', `#${kind.tab}/${entry.id}`);
  if (entry.kind === 'deck') { cdShowDeck(entry, root); return; }
  root.innerHTML = '';
  const back = scH('button', { type: 'button', class: 'btn-ghost', onclick: () => { if (history.replaceState) history.replaceState(null, '', '#' + kind.tab); fcRenderPage(entry.kind); } }, '← All sets');
  const actions = scH('div', { class: 'fc-actions' });
  const progress = scH('p', { class: 'hint fc-progress' }, `Loading ${kind.one}s…`);
  const body = scH('div', { class: 'fc-preview-body' });
  const counts = scH('p', { class: 'fc-counts' });
  const panel = scH('div', { class: 'panel fc-preview' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, entry.title), back),
    fcGenreChips(entry),
    entry.author ? scH('p', { class: 'sc-fan-meta' }, 'by ' + entry.author) : null,
    entry.summary ? scH('p', { class: 'fc-summary' }, entry.summary) : null,
    counts,
    scH('p', { class: 'hint fc-note' }, `Preview only: these are not in ${kind.mine} unless you add them. Click a card to enlarge it.`),
    actions, progress, body);
  root.appendChild(panel);
  window.scrollTo(0, 0);

  let set;
  try { set = await fcLoadSet(entry); } catch (e) { progress.textContent = e.message; return; }

  counts.textContent = fcBreakdown(entry, set);

  const ctl = fcAddControls(entry, set, ids => {
    body.querySelectorAll('.fc-card').forEach(el => el.classList.toggle('owned', ids.has(el.dataset.id)));
  });
  actions.append(ctl.addBtn, ctl.showBtn);
  actions.after(ctl.status);

  const queue = [];
  const groupOf = (c) => c.group || c.formData?.affiliation || 'Other';
  const affs = [...new Set(fcItems(set).map(groupOf))].sort();
  affs.forEach(aff => {
    const group = fcItems(set).filter(c => groupOf(c) === aff)
      .sort((a, b) => (FC_TYPE_ORDER.indexOf(a.formData.cardType) - FC_TYPE_ORDER.indexOf(b.formData.cardType)) || a.formData.name.localeCompare(b.formData.name));
    const grid = scH('div', { class: 'gallery-grid fc-grid' });
    group.forEach(c => {
      const img = scH('img', { alt: c.formData.name, width: '750', height: '1050', class: 'fc-img' });
      const card = scH('div', { class: 'gallery-card fc-card', 'data-id': c.id },
        img,
        scH('div', { class: 'gc-name' }, c.formData.name, scH('span', { class: 'fc-type' }, ' ' + (c.formData.cardType || c.formData.typeName))),
        scH('span', { class: 'fc-owned' }, `In ${kind.mine}`));
      card.addEventListener('click', () => { if (img.src) fcOpenLightbox(img.src, c.formData.name); });
      grid.appendChild(card);
      queue.push({ c, img });
    });
    body.appendChild(scH('h3', { class: 'fc-aff' }, aff, scH('span', { class: 'fc-aff-n' }, ` ${group.length}`)));
    body.appendChild(grid);
  });
  ctl.refresh();
  if (!fcItems(set).some(c => c.portraitDataURL)) panel.querySelector('p.fc-note').append(' The cards come without pictures.');

  await fcFontsReady();
  for (let i = 0; i < queue.length; i++) {
    if (!panel.isConnected) return; // the user went back or left the page
    progress.textContent = `Drawing ${kind.one} ${i + 1} of ${queue.length}…`;
    try {
      const png = await fcDrawCached(entry, queue[i].c);
      const size = png.sizeKey && VEH_CARD_SIZES[png.sizeKey];
      if (size) Object.assign(queue[i].img, { width: size.w, height: size.h }), queue[i].img.style.aspectRatio = `${size.w} / ${size.h}`;
      queue[i].img.src = png.dataURL;
      queue[i].img.classList.add('loaded');
    } catch (e) { /* leave this one blank and carry on */ }
    if (i % 3 === 2) await new Promise(r => setTimeout(r, 0));
  }
  progress.remove();
}

async function fcRenderPage(kindId = 'cards') {
  const kind = FC_KINDS[kindId] || FC_KINDS.cards;
  const root = document.getElementById(kind.root);
  if (!root) return;
  root.innerHTML = '';
  const list = scH('div', { class: 'fc-sets' }, scH('p', { class: 'hint' }, 'Loading…'));
  const filters = scH('div', { class: 'fc-filters', role: 'group', 'aria-label': 'Filter by genre' });
  root.appendChild(scH('div', { class: 'panel' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, kind.title)),
    scH('p', { class: 'hint' }, kind.intro),
    filters, list));
  let idx;
  try { idx = await fcLoadIndex(); } catch (e) { list.innerHTML = ''; list.appendChild(scH('p', {}, e.message)); return; }
  list.innerHTML = '';
  const sets = (idx.sets || []).filter(s => fcKind(s) === kind);
  if (!sets.length) { list.appendChild(scH('p', { class: 'library-empty' }, 'No sets yet.')); return; }
  const tiles = sets.map(entry => ({ entry, el: fcSetTile(entry) }));
  tiles.forEach(t => list.appendChild(t.el));
  const genres = [...new Set(sets.flatMap(fcGenres))].sort();
  if (genres.length < 2) return;
  const buttons = ['All', ...genres].map(g => scH('button', { type: 'button', class: 'fc-filter', 'aria-pressed': String(g === 'All'), onclick: () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === g)));
    tiles.forEach(t => { t.el.hidden = g !== 'All' && !fcGenres(t.entry).includes(g); });
  } }, g));
  buttons.forEach(b => filters.appendChild(b));
}

// Opens one set from its address (#fan-cards/heat). Unknown ids show the list.
async function fcOpenSet(id) {
  let entry;
  try { entry = ((await fcLoadIndex()).sets || []).find(s => s.id === id); } catch (e) { return; }
  if (entry) fcShowPreview(entry);
}

const fcKindOfTab = (tab) => Object.keys(FC_KINDS).find(k => FC_KINDS[k].tab === tab);
document.addEventListener('tabchange', (e) => { const k = fcKindOfTab(e.detail); if (k) fcRenderPage(k); });
{
  const [tab, id] = location.hash.slice(1).split('/');
  if (fcKindOfTab(tab)) { fcRenderPage(fcKindOfTab(tab)); if (id) fcOpenSet(id); }
}
