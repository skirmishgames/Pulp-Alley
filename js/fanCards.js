// fanCards.js: the Fan Made Cards page. Ready-made sets of character cards
// (fancards/index.json lists them) that can be previewed and added to My Cards.
//
// Adding a set never changes or removes anything already in My Cards. Each
// card in a set has a fixed id, so a card that is already in My Cards
// (added before, maybe edited since) is left alone, and only the missing
// ones are added. Because nothing is overwritten, no backup is needed first.
// Sets ship without art: each card is drawn here, on the reader's own
// browser, as it is added.

const FC_TYPE_ORDER = ['Leader', 'Sidekick', 'Ally', 'Follower', 'Gang', 'Creature', 'Villain', 'Associate', 'Custom', 'Gear'];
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
  if (!data || !Array.isArray(data.cards)) throw new Error(`"${entry.title}" is not a card set.`);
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
async function fcDrawCard(formData) {
  const cv = document.createElement('canvas');
  renderAnyCard(cv, { ...formData, portraitImg: null, portraitView: { scale: 1, offsetX: 0, offsetY: 0 } });
  return cv.toDataURL('image/png');
}

async function fcDrawCached(entry, c) {
  const m = fcPngCache[entry.id] || (fcPngCache[entry.id] = {});
  if (!m[c.id]) m[c.id] = await fcDrawCard(c.formData);
  return m[c.id];
}

async function fcFontsReady() {
  if (!document.fonts) return;
  if (document.fonts.load) {
    await Promise.all(['600 40px Rajdhani', '700 40px Rajdhani', '400 24px Inter', '500 24px Inter', '600 24px Inter', '700 24px Inter', '800 24px Inter']
      .map(f => document.fonts.load(f).catch(() => null)));
  }
  await document.fonts.ready;
}

// Adds every card of the set that is not in My Cards yet. Returns counts.
async function fcAddSet(entry, onProgress) {
  const set = await fcLoadSet(entry);
  const have = new Set((await getAllCards()).map(c => c.id));
  const missing = set.cards.filter(c => c && c.id && !have.has(c.id));
  await fcFontsReady();
  const now = Date.now();
  for (let i = 0; i < missing.length; i++) {
    const c = missing[i];
    if (onProgress) onProgress(i + 1, missing.length);
    const pngDataURL = await fcDrawCached(entry, c);
    await saveCard({
      id: c.id,
      formData: { ...c.formData },
      portraitDataURL: null,
      portraitView: { scale: 1, offsetX: 0, offsetY: 0 },
      pngDataURL,
      fanSet: entry.id,
      createdAt: now,
      updatedAt: now,
    });
    // Let the page breathe so the progress text updates on slow devices.
    if (i % 8 === 7) await new Promise(r => setTimeout(r, 0));
  }
  return { added: missing.length, already: set.cards.length - missing.length, total: set.cards.length };
}

function fcShowInMyCards(theme) {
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

// The Add to My Cards button, Show in My Cards button and status line for one set.
// Used by the set tile and by the preview page. onChange gets the ids now in My Cards.
function fcAddControls(entry, set, onChange) {
  const status = scH('p', { class: 'fc-status hint' }, 'Checking My Cards…');
  const addBtn = scH('button', { type: 'button', class: 'btn-primary' }, '＋ Add to My Cards');
  const showBtn = scH('button', { type: 'button', class: 'btn-secondary', hidden: true, onclick: () => fcShowInMyCards(entry.theme) }, 'Show in My Cards');

  const refresh = async () => {
    const ids = new Set((await getAllCards()).map(c => c.id));
    const inMine = set.cards.filter(c => ids.has(c.id)).length;
    const total = set.cards.length;
    showBtn.hidden = inMine === 0;
    if (inMine === total) {
      addBtn.disabled = true; addBtn.textContent = '✓ All in My Cards';
      status.textContent = `All ${total} cards are in My Cards.`;
    } else {
      addBtn.disabled = false; addBtn.textContent = inMine ? `＋ Add the other ${total - inMine}` : '＋ Add to My Cards';
      status.textContent = inMine
        ? `${inMine} of ${total} cards are already in My Cards. Adding brings in the other ${total - inMine} and leaves yours as they are.`
        : `Adds ${total} cards to My Cards. Nothing you already have is changed or removed.`;
    }
    if (onChange) onChange(ids);
  };

  addBtn.addEventListener('click', async () => {
    addBtn.disabled = true;
    try {
      const res = await fcAddSet(entry, (i, n) => { status.textContent = `Drawing card ${i} of ${n}…`; });
      await refresh();
      status.textContent = res.added
        ? `Added ${res.added} card${res.added === 1 ? '' : 's'} to My Cards.` + (res.already ? (res.already === 1 ? ' 1 was already there and was left as it is.' : ` ${res.already} were already there and were left as they are.`) : '')
        : 'Every card in this set is already in My Cards.';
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

function fcSetTile(entry) {
  const meta = scH('p', { class: 'sc-fan-meta' }, entry.author ? 'by ' + entry.author : '');
  const counts = scH('p', { class: 'fc-counts' });
  const status = scH('p', { class: 'fc-status hint' }, 'Loading…');
  const previewBtn = scH('button', { type: 'button', class: 'btn-ghost fc-list-btn', disabled: true, onclick: () => fcShowPreview(entry) }, 'Preview cards');
  const actions = scH('div', { class: 'fc-actions' }, previewBtn);

  const tile = scH('article', { class: 'panel fc-set', 'data-set': entry.id },
    scH('h3', {}, entry.title), meta,
    entry.summary ? scH('p', { class: 'sc-fan-sum' }, entry.summary) : null,
    counts, actions, status);

  fcLoadSet(entry).then(set => {
    const types = fcCount(set.cards, 'cardType');
    const typeText = FC_TYPE_ORDER.filter(t => types[t]).map(t => fcPlural(types[t], t)).join(', ');
    const affs = fcCount(set.cards, 'affiliation');
    const affText = Object.keys(affs).sort().map(a => `${a} ${affs[a]}`).join(' · ');
    counts.textContent = `${set.cards.length} cards: ${typeText}. ${affText}.`;
    previewBtn.disabled = false;
    const ctl = fcAddControls(entry, set);
    actions.insertBefore(ctl.addBtn, previewBtn);
    actions.insertBefore(ctl.showBtn, previewBtn);
    status.replaceWith(ctl.status);
  }).catch(e => { status.textContent = e.message; });

  return tile;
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
  const root = document.getElementById('fc-root');
  if (!root) return;
  root.innerHTML = '';
  const back = scH('button', { type: 'button', class: 'btn-ghost', onclick: () => fcRenderPage() }, '← All sets');
  const actions = scH('div', { class: 'fc-actions' });
  const progress = scH('p', { class: 'hint fc-progress' }, 'Loading cards…');
  const body = scH('div', { class: 'fc-preview-body' });
  const panel = scH('div', { class: 'panel fc-preview' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, entry.title), back),
    scH('p', { class: 'hint' }, 'Preview only: these cards are not in My Cards unless you add them. Click a card to enlarge it. The cards come without portraits.'),
    actions, progress, body);
  root.appendChild(panel);
  window.scrollTo(0, 0);

  let set;
  try { set = await fcLoadSet(entry); } catch (e) { progress.textContent = e.message; return; }

  const ctl = fcAddControls(entry, set, ids => {
    body.querySelectorAll('.fc-card').forEach(el => el.classList.toggle('owned', ids.has(el.dataset.id)));
  });
  actions.append(ctl.addBtn, ctl.showBtn);
  actions.after(ctl.status);

  const queue = [];
  const affs = [...new Set(set.cards.map(c => c.formData?.affiliation || 'Other'))].sort();
  affs.forEach(aff => {
    const group = set.cards.filter(c => (c.formData?.affiliation || 'Other') === aff)
      .sort((a, b) => (FC_TYPE_ORDER.indexOf(a.formData.cardType) - FC_TYPE_ORDER.indexOf(b.formData.cardType)) || a.formData.name.localeCompare(b.formData.name));
    const grid = scH('div', { class: 'gallery-grid fc-grid' });
    group.forEach(c => {
      const img = scH('img', { alt: c.formData.name, width: '750', height: '1050', class: 'fc-img' });
      const card = scH('div', { class: 'gallery-card fc-card', 'data-id': c.id },
        img,
        scH('div', { class: 'gc-name' }, c.formData.name, scH('span', { class: 'fc-type' }, ' ' + c.formData.cardType)),
        scH('span', { class: 'fc-owned' }, 'In My Cards'));
      card.addEventListener('click', () => { if (img.src) fcOpenLightbox(img.src, c.formData.name); });
      grid.appendChild(card);
      queue.push({ c, img });
    });
    body.appendChild(scH('h3', { class: 'fc-aff' }, aff, scH('span', { class: 'fc-aff-n' }, ` ${group.length}`)));
    body.appendChild(grid);
  });
  ctl.refresh();

  await fcFontsReady();
  for (let i = 0; i < queue.length; i++) {
    if (!panel.isConnected) return; // the user went back or left the page
    progress.textContent = `Drawing card ${i + 1} of ${queue.length}…`;
    try {
      queue[i].img.src = await fcDrawCached(entry, queue[i].c);
      queue[i].img.classList.add('loaded');
    } catch (e) { /* leave this one blank and carry on */ }
    if (i % 3 === 2) await new Promise(r => setTimeout(r, 0));
  }
  progress.remove();
}

async function fcRenderPage() {
  const root = document.getElementById('fc-root');
  if (!root) return;
  root.innerHTML = '';
  const list = scH('div', { class: 'fc-sets' }, scH('p', { class: 'hint' }, 'Loading…'));
  root.appendChild(scH('div', { class: 'panel' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, 'Fan Made Cards')),
    scH('p', { class: 'hint' }, 'Ready-made card sets for themes and settings. Preview a set to see every card, then add it to My Cards to edit, print or build a league with the cards like any of your own. Adding a set only adds cards: nothing already in My Cards is changed or removed. The cards come without portraits, so add your own art in the designer.'),
    list));
  let idx;
  try { idx = await fcLoadIndex(); } catch (e) { list.innerHTML = ''; list.appendChild(scH('p', {}, e.message)); return; }
  list.innerHTML = '';
  const sets = idx.sets || [];
  if (!sets.length) { list.appendChild(scH('p', { class: 'library-empty' }, 'No card sets yet.')); return; }
  sets.forEach(entry => list.appendChild(fcSetTile(entry)));
}

document.addEventListener('tabchange', (e) => { if (e.detail === 'fan-cards') fcRenderPage(); });
if (location.hash === '#fan-cards') fcRenderPage();
