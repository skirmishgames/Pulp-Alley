// vehicles.js
// Vehicle Cards tab: build a vehicle from a Gadgets, Guns & Vehicles
// profile, add armor, guns and modifications, pick a style (Classical
// pulp, Modern, Sci-fi) and a card size, save to My Vehicles (own
// IndexedDB store, see db.js), download a PNG and print a PDF.
// Data and rules: vehicleData.js. Drawing: vehicleRenderer.js.
// Loaded after app.js and adventure.js (uses escapeHtml, escapeAttr,
// slugify, refreshTrashBadge, advLoadImageFile).

const vehEl = (id) => document.getElementById(id);
const vehState = {
  editingId: null,
  createdAt: null,
  image: null,       // { dataURL, el }
  guns: [],          // [{ size, mods: [] }]
  selected: new Set(),
  records: [],
};

const VEH_BASE_SPECIALS = ['Nimble', 'Open', 'Lumbering', 'Slow'];

// ---------------------------------------------------------------- form building
function vehCurrentStyle() {
  const r = document.querySelector('input[name="vc-style"]:checked');
  return r && VEH_STYLES[r.value] ? r.value : 'classical';
}

// keepId: a saved vehicle's profile that this style does not offer, listed anyway.
function vehBuildPresetOptions(keepId) {
  const style = vehCurrentStyle();
  const sel = vehEl('vc-preset');
  const keep = keepId || sel.value;
  sel.innerHTML = Object.entries(VEH_CATEGORIES).map(([cat, c]) => {
    const list = VEH_PRESETS.filter(p => p.cat === cat && (vehPresetInStyle(p, style) || p.id === keepId));
    if (!list.length) return '';
    return `<optgroup label="${escapeAttr(c.label)}">` +
      list.map(p => `<option value="${p.id}">${escapeHtml(p.types[style])}${p.types[style] !== p.types.classical ? ' (' + escapeHtml(p.types.classical) + ')' : ''}, Size ${p.size}${vehPresetInStyle(p, style) ? '' : ' (Classical only)'}</option>`).join('') +
      '</optgroup>';
  }).join('');
  sel.value = keep && sel.querySelector(`option[value="${keep}"]`) ? keep : 'coupe';
}

// The nearest profile a style offers: same kind, closest Size, then closest seats. Horse-drawn
// vehicles become the ground vehicle of the closest Size.
function vehNearestPreset(id, style) {
  const p = vehPreset(id);
  if (!p || vehPresetInStyle(p, style)) return id;
  const pick = (cat) => VEH_PRESETS.filter(q => q.cat === cat && vehPresetInStyle(q, style))
    .sort((a, b) => Math.abs(a.size - p.size) - Math.abs(b.size - p.size) || Math.abs(a.pass - p.pass) - Math.abs(b.pass - p.pass))[0];
  const q = (p.cat === 'primitive' ? null : pick(p.cat)) || pick('ground');
  return q ? q.id : 'coupe';
}

function vehBuildNameList() {
  const p = vehPreset(vehEl('vc-preset').value) || vehPreset('coupe');
  const list = (VEH_NAMES[vehCurrentStyle()] || VEH_NAMES.classical)[p.family] || [];
  vehEl('vc-name-list').innerHTML = list.map(n => `<option value="${escapeAttr(n)}"></option>`).join('');
}

function vehBuildSpecials() {
  vehEl('vc-specials').innerHTML = VEH_BASE_SPECIALS.map(s =>
    `<label class="checkbox-label" title="${escapeAttr(VEH_RULES[s])}"><input type="checkbox" class="vc-special" value="${s}"> ${s}</label>`).join('');
}

function vehBuildMods() {
  const cat = vehEl('vc-cat').value;
  const size = +vehEl('vc-size').value || 1;
  const checked = new Set(Array.from(document.querySelectorAll('.vc-mod:checked')).map(c => c.value));
  const list = vehModList(cat).filter(m => !m.armor && !m.gun && (!m.cats || m.cats.includes(cat)));
  vehEl('vc-mods').innerHTML = list.map(m => {
    const ok = vehSizeOk(m, size);
    const tip = VEH_RULES[m.name] || (m.id === 'reliable' ? 'Reliability goes up one die type.' : m.id === 'transport' ? '+2 passenger spaces.' : m.id === 'superior' ? '+1 Defense.' : m.id === 'twinMount' ? 'Guns become 5d8.' : m.id === 'fixedGun' ? 'Light gun fired by the pilot in an attack. 5d6, Reliability d6.' : m.id === 'swivelGun' ? 'Light gun with its own crewman. 5d6, Reliability d6.' : m.id === 'mineDropper' || m.id === 'spikeDropper' ? '' : '');
    return `<label class="checkbox-label vc-mod-item${ok ? '' : ' is-off'}" title="${escapeAttr(tip + (ok ? '' : ' Needs ' + vehSizeText(m) + '.'))}"><input type="checkbox" class="vc-mod" value="${m.id}"${checked.has(m.id) ? ' checked' : ''}> ${escapeHtml(m.name)} <span class="vc-mod-meta">${m.points} pt${m.points === 1 ? '' : 's'}${ok ? '' : ', ' + vehSizeText(m)}</span></label>`;
  }).join('');
}

function vehRenderGunRows() {
  const box = vehEl('vc-guns');
  if (!vehState.guns.length) { box.innerHTML = '<p class="hint" style="margin:4px 0">No guns. Add one below.</p>'; return; }
  box.innerHTML = vehState.guns.map((g, i) => `
    <div class="vc-gun" data-i="${i}">
      <div class="field-row">
        <label class="grow">Gun ${i + 1}
          <select data-gun="size">
            ${['Light', 'Medium', 'Heavy'].map(s => `<option value="${s}"${g.size === s ? ' selected' : ''}>${s} (${VEH_GUNS[s].dice}d6, crew ${VEH_GUNS[s].crew}, ${VEH_MODS.find(m => m.gun === s).points} pt${s === 'Light' ? '' : 's'})</option>`).join('')}
          </select>
        </label>
        <button type="button" class="btn-ghost vc-gun-remove" data-gun="remove">Remove</button>
      </div>
      <div class="vc-gun-mods">
        ${VEH_GUN_MODS.filter(m => m.sizes.includes(g.size)).map(m => `<label class="checkbox-label" title="${escapeAttr(m.text || (m.crew ? 'Crew -1.' : m.d8 ? 'Rolls d8s with direct fire.' : ''))}"><input type="checkbox" data-gun="mod" value="${m.id}"${(g.mods || []).includes(m.id) ? ' checked' : ''}> ${escapeHtml(m.name)} <span class="vc-mod-meta">${m.points}</span></label>`).join('')}
      </div>
    </div>`).join('');
}

function vehApplyCategory() {
  const cat = vehEl('vc-cat').value;
  const plane = cat === 'plane';
  vehEl('vc-defense-wrap').style.display = plane ? '' : 'none';
  vehEl('vc-armor-wrap').style.display = plane ? 'none' : '';
  vehEl('vc-guns-fieldset').style.display = plane ? 'none' : '';
  vehEl('vc-mods-legend').textContent = plane ? 'Airplane modifications' : 'Modifications';
  const c = VEH_CATEGORIES[cat];
  vehEl('vc-cat-hint').textContent = c.rules.length ? `Every ${c.unit.toLowerCase()} also has: ${c.rules.join(', ')}.` : '';
  vehBuildMods();
}

// Fills the profile from a preset (GGV tables). Leaves name, style, image alone.
function vehApplyPreset(id) {
  const p = vehPreset(id);
  if (!p) return;
  vehEl('vc-cat').value = p.cat;
  vehEl('vc-size').value = String(p.size);
  vehEl('vc-pass').value = String(p.pass);
  vehEl('vc-rel').value = p.rel;
  vehEl('vc-defense').value = String(p.defense || 0);
  vehEl('vc-points').value = String(p.points);
  document.querySelectorAll('.vc-special').forEach(c => { c.checked = p.special.includes(c.value); });
  vehEl('vc-type').value = p.types[vehCurrentStyle()];
  if (p.cat === 'plane') { vehEl('vc-armor').value = 'none'; vehState.guns = []; vehRenderGunRows(); }
  vehApplyCategory();
  // Some profiles are a modification of another (the Helicopter).
  document.querySelectorAll('.vc-mod').forEach(c => {
    if ((p.mods || []).includes(c.value)) c.checked = true;
    else if (c.value === 'helicopter') c.checked = false;
  });
  vehBuildNameList();
}

function vehCollect() {
  const mods = {};
  document.querySelectorAll('.vc-mod:checked').forEach(c => { mods[c.value] = 1; });
  return {
    style: vehCurrentStyle(),
    presetId: vehEl('vc-preset').value,
    cat: vehEl('vc-cat').value,
    name: vehEl('vc-name').value.trim(),
    typeName: vehEl('vc-type').value.trim(),
    size: +vehEl('vc-size').value || 1,
    pass: +vehEl('vc-pass').value || 1,
    rel: vehEl('vc-rel').value,
    defense: +vehEl('vc-defense').value || 0,
    points: +vehEl('vc-points').value || 0,
    special: Array.from(document.querySelectorAll('.vc-special:checked')).map(c => c.value),
    armor: vehEl('vc-cat').value === 'plane' ? 'none' : vehEl('vc-armor').value,
    mods,
    guns: vehEl('vc-cat').value === 'plane' ? [] : vehState.guns.map(g => ({ size: g.size, mods: (g.mods || []).slice() })),
    notes: vehEl('vc-notes').value.trim(),
    quote: vehEl('vc-quote').value.trim(),
    cardSize: vehEl('vc-cardsize').value,
    accent: vehEl('vc-accent').value,
    showRules: vehEl('vc-showrules').checked,
    imgZoom: +vehEl('vc-zoom').value || 1,
    imgX: +vehEl('vc-pan-x').value || 0,
    imgY: +vehEl('vc-pan-y').value || 0,
    sepia: vehEl('vc-sepia').checked,
    image: vehState.image ? vehState.image.dataURL : null,
  };
}

function vehUpdateSummary(data) {
  const d = vehDerive(data);
  const gear = Math.ceil(d.modPoints / 2);
  vehEl('vc-points-summary').innerHTML = d.modPoints
    ? `Base ${data.points} + ${d.modPoints} modification point${d.modPoints === 1 ? '' : 's'} (${gear} Gear) = <strong>${d.points} points</strong>`
    : `<strong>${d.points} points</strong>`;
  const sizeKey = data.cardSize !== 'auto' ? data.cardSize : vehAutoCardSize(d.size);
  vehEl('vc-size-hint').textContent = data.cardSize === 'auto' ? `Auto picks ${VEH_CARD_SIZES[sizeKey].label} for Size ${d.size}.` : '';
  const w = vehEl('vc-warnings');
  w.innerHTML = d.warnings.map(t => `<li>${escapeHtml(t)}</li>`).join('');
  w.style.display = d.warnings.length ? '' : 'none';
}

let vehDrawToken = 0;
async function vehRedraw() {
  const token = ++vehDrawToken;
  await vehLoadFonts();
  if (token !== vehDrawToken) return;
  const data = vehCollect();
  const canvas = vehEl('vc-canvas');
  const r = renderVehicleCard(canvas, data, vehState.image ? vehState.image.el : null, { placeholder: true });
  canvas.style.aspectRatio = `${canvas.width} / ${canvas.height}`;
  canvas.dataset.size = r.sizeKey;
  vehUpdateSummary(data);
}

function vehSetImageControls() {
  const has = !!vehState.image;
  vehEl('vc-img-controls').style.display = has ? '' : 'none';
  vehEl('vc-image-hint').style.display = has ? 'none' : '';
  vehEl('vc-image-btn').textContent = has ? '🖼 Change image' : '🖼 Upload image';
  vehEl('vc-image-btn').className = has ? 'btn-secondary' : 'btn-primary';
}
async function vehSetImageFromDataURL(dataURL) {
  if (!dataURL) { vehState.image = null; vehSetImageControls(); return; }
  const el = new Image();
  el.src = dataURL;
  try { await el.decode(); } catch { /* draw skips a broken image */ }
  vehState.image = { dataURL, el };
  vehSetImageControls();
}

function vehSetStyle(style) {
  const r = document.querySelector(`input[name="vc-style"][value="${style}"]`);
  if (r) r.checked = true;
}

function vehOnStyleChange(prevStyle) {
  const style = vehCurrentStyle();
  const p = vehPreset(vehEl('vc-preset').value);
  // Swap the type name and accent only if they were still the old style's defaults.
  if (p && (!vehEl('vc-type').value.trim() || vehEl('vc-type').value === p.types[prevStyle])) vehEl('vc-type').value = p.types[style];
  if (!vehEl('vc-accent').dataset.custom) vehEl('vc-accent').value = VEH_STYLES[style].accent;
  vehEl('vc-sepia').checked = style === 'classical';
  const was = vehEl('vc-preset').value;
  const now = vehNearestPreset(was, style);
  vehBuildPresetOptions(now);
  if (now !== was) {
    vehEl('vc-preset').value = now;
    vehApplyPreset(now);
    vehFlash(`${vehPreset(was).types.classical} is not offered in ${VEH_STYLES[style].label}, so the profile is now ${vehPreset(now).types[style]}.`);
  }
  vehBuildNameList();
}

function vehResetForm() {
  vehState.editingId = null;
  vehState.createdAt = null;
  const keepStyle = vehCurrentStyle(); // a garage usually stays in one style
  vehEl('vc-form').reset();
  vehSetStyle(keepStyle);
  delete vehEl('vc-accent').dataset.custom;
  vehEl('vc-accent').value = VEH_STYLES[keepStyle].accent;
  vehEl('vc-sepia').checked = keepStyle === 'classical';
  vehState.image = null; vehSetImageControls();
  vehState.guns = []; vehRenderGunRows();
  vehBuildPresetOptions();
  vehEl('vc-preset').value = 'coupe';
  vehApplyPreset('coupe');
  vehEl('vc-zoom').value = 1; vehEl('vc-pan-x').value = 0; vehEl('vc-pan-y').value = 0;
  vehRedraw();
}

async function vehLoadRecord(rec, asCopy) {
  const d = rec.formData || {};
  vehState.editingId = asCopy ? null : rec.id;
  vehState.createdAt = asCopy ? null : (rec.createdAt || null);
  vehSetStyle(VEH_STYLES[d.style] ? d.style : 'classical');
  vehBuildPresetOptions(vehPreset(d.presetId) ? d.presetId : 'coupe');
  vehEl('vc-preset').value = vehPreset(d.presetId) ? d.presetId : 'coupe';
  vehEl('vc-cat').value = VEH_CATEGORIES[d.cat] ? d.cat : 'ground';
  vehEl('vc-name').value = d.name || '';
  vehEl('vc-type').value = d.typeName || '';
  vehEl('vc-size').value = String(Math.max(1, Math.min(4, +d.size || 1)));
  vehEl('vc-pass').value = String(+d.pass || 1);
  vehEl('vc-rel').value = VEH_DIE_ORDER.includes(d.rel) ? d.rel : 'd8';
  vehEl('vc-defense').value = String(+d.defense || 0);
  vehEl('vc-points').value = String(+d.points || 0);
  document.querySelectorAll('.vc-special').forEach(c => { c.checked = (d.special || []).includes(c.value); });
  vehEl('vc-armor').value = d.armor && vehModById(d.armor) ? d.armor : 'none';
  vehState.guns = (d.guns || []).map(g => ({ size: g.size, mods: (g.mods || []).slice() }));
  vehRenderGunRows();
  vehApplyCategory();
  document.querySelectorAll('.vc-mod').forEach(c => { c.checked = !!(d.mods || {})[c.value]; });
  vehEl('vc-notes').value = d.notes || '';
  vehEl('vc-quote').value = d.quote || '';
  vehEl('vc-cardsize').value = VEH_CARD_SIZES[d.cardSize] ? d.cardSize : 'auto';
  vehEl('vc-accent').value = /^#[0-9a-f]{6}$/i.test(d.accent || '') ? d.accent : VEH_STYLES[vehCurrentStyle()].accent;
  if (d.accent && d.accent !== VEH_STYLES[vehCurrentStyle()].accent) vehEl('vc-accent').dataset.custom = '1'; else delete vehEl('vc-accent').dataset.custom;
  vehEl('vc-showrules').checked = d.showRules !== false;
  vehEl('vc-zoom').value = d.imgZoom || 1;
  vehEl('vc-pan-x').value = d.imgX || 0;
  vehEl('vc-pan-y').value = d.imgY || 0;
  vehEl('vc-sepia').checked = !!d.sepia;
  vehBuildNameList();
  await vehSetImageFromDataURL(d.image || null);
  vehRedraw();
}

// ---------------------------------------------------------------- save / list
function vehFlash(msg) {
  const el = vehEl('vc-save-status');
  el.textContent = msg;
  setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 3500);
}

async function vehRenderPNG(data, imgEl) {
  await vehLoadFonts();
  const c = document.createElement('canvas');
  const r = renderVehicleCard(c, data, imgEl, { placeholder: false });
  return { dataURL: c.toDataURL('image/png'), sizeKey: r.sizeKey, canvas: c };
}

async function vehSave() {
  const data = vehCollect();
  if (!data.name) { vehFlash('Give the vehicle a name first.'); vehEl('vc-name').focus(); return; }
  const png = await vehRenderPNG(data, vehState.image ? vehState.image.el : null);
  const now = Date.now();
  const id = vehState.editingId || `vc-${now}-${Math.random().toString(36).slice(2, 8)}`;
  const rec = { id, createdAt: vehState.createdAt || now, updatedAt: now, formData: data, sizeKey: png.sizeKey, pngDataURL: png.dataURL };
  await saveVehicle(rec);
  vehState.editingId = id; vehState.createdAt = rec.createdAt;
  await refreshVehicles();
  if (typeof refreshBackupBanner === 'function') refreshBackupBanner();
  vehFlash('Saved to My Vehicles.');
}

async function refreshVehicles() {
  if (!vehEl('vc-list')) return;
  vehState.records = await getAllVehicles();
  const filter = vehEl('vc-filter-style').value;
  const rows = vehState.records
    .filter(r => !filter || r.formData?.style === filter)
    .sort((a, b) => String(a.formData?.name || '').localeCompare(String(b.formData?.name || '')));
  [...vehState.selected].forEach(id => { if (!vehState.records.some(r => r.id === id)) vehState.selected.delete(id); });
  vehEl('vc-deck-title').textContent = `My Vehicles (${vehState.records.length})`;
  vehEl('vc-empty').style.display = vehState.records.length ? 'none' : '';
  vehEl('vc-list').innerHTML = rows.map(r => {
    const d = r.formData || {};
    const der = vehDerive(d);
    const sz = VEH_CARD_SIZES[r.sizeKey] ? r.sizeKey : 'standard';
    return `
    <div class="ac-item vc-item${vehState.selected.has(r.id) ? ' selected' : ''}" data-id="${escapeAttr(r.id)}">
      <label class="ac-item-check"><input type="checkbox" data-act="select"${vehState.selected.has(r.id) ? ' checked' : ''} aria-label="Select ${escapeAttr(d.name || 'vehicle')}"></label>
      <img src="${r.pngDataURL}" alt="" style="aspect-ratio:${VEH_CARD_SIZES[sz].w} / ${VEH_CARD_SIZES[sz].h}">
      <div class="ac-item-body">
        <div class="ac-item-title">${escapeHtml(d.name || 'Unnamed')}</div>
        <div class="ac-item-meta">${escapeHtml(d.typeName || '')} &middot; ${escapeHtml((VEH_STYLES[d.style] || VEH_STYLES.classical).label)} &middot; ${der.points} pts &middot; ${escapeHtml(VEH_CARD_SIZES[sz].label.split(' (')[0])}</div>
        <div class="ac-item-actions">
          <button type="button" class="btn-secondary" data-act="edit">Edit</button>
          <button type="button" class="btn-secondary" data-act="duplicate">Duplicate</button>
          <button type="button" class="btn-danger" data-act="delete">Delete</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

async function vehDuplicate(rec) {
  const now = Date.now();
  const d = { ...rec.formData, name: (rec.formData.name || 'Unnamed') + ' copy' };
  await saveVehicle({ ...rec, id: `vc-${now}-${Math.random().toString(36).slice(2, 8)}`, createdAt: now, updatedAt: now, formData: d });
  await refreshVehicles();
}

// ---------------------------------------------------------------- downloads
async function vehDownloadPNG() {
  const data = vehCollect();
  const png = await vehRenderPNG(data, vehState.image ? vehState.image.el : null);
  const base = (typeof slugify === 'function' ? slugify(data.name || 'vehicle-card') : 'vehicle-card') || 'vehicle-card';
  png.canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${base}.png`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

// One card size per page, with crop marks. Standard: 3 x 3,
// Tarot and Large: 2 x 2. Cards are re-drawn from their form data so the
// PDF always matches the current renderer.
async function vehDownloadPDF() {
  const picked = vehState.records.filter(r => vehState.selected.has(r.id));
  if (!picked.length) { vehFlash('Select at least one vehicle first.'); return; }
  await vehLoadFonts();
  const { jsPDF } = window.jspdf;
  const paper = getPaper();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: paper.key });
  const groups = { standard: [], tarot: [], large: [] };
  for (const r of picked) {
    let imgEl = null;
    if (r.formData?.image) { imgEl = new Image(); imgEl.src = r.formData.image; try { await imgEl.decode(); } catch { imgEl = null; } }
    const png = await vehRenderPNG(r.formData || {}, imgEl);
    groups[png.sizeKey].push(png.dataURL);
  }
  let first = true;
  Object.entries(groups).forEach(([key, list]) => {
    if (!list.length) return;
    const S = VEH_CARD_SIZES[key];
    const per = S.perRow * S.perCol;
    const X0 = (paper.w - S.mmW * S.perRow) / 2, Y0 = (paper.h - S.mmH * S.perCol) / 2;
    for (let i = 0; i < list.length; i += per) {
      if (!first) doc.addPage();
      first = false;
      doc.setDrawColor(90); doc.setLineWidth(0.2);
      for (let c = 0; c <= S.perRow; c++) { const x = X0 + c * S.mmW; doc.line(x, paperMarkStart(Y0), x, Y0 - 1); doc.line(x, paper.h - paperMarkStart(Y0), x, Y0 + S.mmH * S.perCol + 1); }
      for (let rr = 0; rr <= S.perCol; rr++) { const y = Y0 + rr * S.mmH; doc.line(4, y, X0 - 2, y); doc.line(paper.w - 4, y, X0 + S.mmW * S.perRow + 2, y); }
      list.slice(i, i + per).forEach((url, n) => doc.addImage(url, 'PNG', X0 + (n % S.perRow) * S.mmW, Y0 + Math.floor(n / S.perRow) * S.mmH, S.mmW, S.mmH, undefined, 'FAST'));
    }
  });
  doc.save('vehicle-cards.pdf');
  vehFlash(`PDF ready: ${picked.length} vehicle${picked.length === 1 ? '' : 's'}.`);
}

// ---------------------------------------------------------------- wiring
(function vehInit() {
  if (!vehEl('vc-form')) return;
  vehBuildSpecials();
  vehBuildPresetOptions();
  vehEl('vc-preset').value = 'coupe';
  vehApplyPreset('coupe');
  vehEl('vc-accent').value = VEH_STYLES[vehCurrentStyle()].accent;
  vehRenderGunRows();
  vehSetImageControls();

  let lastStyle = vehCurrentStyle();
  document.querySelectorAll('input[name="vc-style"]').forEach(r => r.addEventListener('change', () => {
    vehOnStyleChange(lastStyle); lastStyle = vehCurrentStyle(); vehRedraw();
  }));
  vehEl('vc-form').addEventListener('input', () => vehRedraw());
  vehEl('vc-form').addEventListener('change', () => vehRedraw());
  vehEl('vc-preset').addEventListener('change', (e) => { vehApplyPreset(e.target.value); vehRedraw(); });
  vehEl('vc-size').addEventListener('change', () => { vehBuildMods(); });
  vehEl('vc-accent').addEventListener('input', () => { vehEl('vc-accent').dataset.custom = '1'; });
  vehEl('vc-accent-reset').addEventListener('click', () => { delete vehEl('vc-accent').dataset.custom; vehEl('vc-accent').value = VEH_STYLES[vehCurrentStyle()].accent; vehRedraw(); });
  vehEl('vc-name-roll').addEventListener('click', () => {
    const p = vehPreset(vehEl('vc-preset').value) || vehPreset('coupe');
    vehEl('vc-name').value = vehRandomName(p.family, vehCurrentStyle(), vehEl('vc-name').value);
    vehRedraw();
  });
  vehEl('vc-preset-reset').addEventListener('click', () => { vehApplyPreset(vehEl('vc-preset').value); vehRedraw(); });

  vehEl('vc-gun-add').addEventListener('click', () => {
    const size = +vehEl('vc-size').value || 1;
    vehState.guns.push({ size: size >= 3 && !vehState.guns.length ? 'Medium' : 'Light', mods: [] });
    vehRenderGunRows(); vehRedraw();
  });
  vehEl('vc-guns').addEventListener('change', (e) => {
    const row = e.target.closest('.vc-gun');
    if (!row) return;
    const g = vehState.guns[+row.dataset.i];
    if (e.target.dataset.gun === 'size') {
      g.size = e.target.value;
      g.mods = (g.mods || []).filter(id => (vehGunModById(id) || { sizes: [] }).sizes.includes(g.size));
      vehRenderGunRows();
    } else if (e.target.dataset.gun === 'mod') {
      g.mods = Array.from(row.querySelectorAll('input[data-gun="mod"]:checked')).map(c => c.value);
      // Only one replacement (Death Ray, Flamethrower, Grappling Gun) per gun.
      const rep = g.mods.filter(id => vehGunModById(id).replace);
      if (rep.length > 1) { g.mods = g.mods.filter(id => !vehGunModById(id).replace || id === e.target.value); vehRenderGunRows(); }
    }
    vehRedraw();
  });
  vehEl('vc-guns').addEventListener('click', (e) => {
    if (e.target.dataset.gun !== 'remove') return;
    vehState.guns.splice(+e.target.closest('.vc-gun').dataset.i, 1);
    vehRenderGunRows(); vehRedraw();
  });

  const useImageFile = async (file) => {
    if (!file || !/^image\//.test(file.type)) { if (file) vehFlash('That file is not an image.'); return; }
    try {
      await vehSetImageFromDataURL(await advLoadImageFile(file));
      vehEl('vc-zoom').value = 1; vehEl('vc-pan-x').value = 0; vehEl('vc-pan-y').value = 0;
      vehRedraw();
    } catch (err) { vehFlash(err.message); }
  };
  vehEl('vc-image-btn').addEventListener('click', () => vehEl('vc-image-file').click());
  vehEl('vc-image-file').addEventListener('change', async (e) => { await useImageFile(e.target.files[0]); e.target.value = ''; });
  const cv = vehEl('vc-canvas');
  cv.addEventListener('dragover', (e) => { e.preventDefault(); cv.classList.add('is-drop'); });
  cv.addEventListener('dragleave', () => cv.classList.remove('is-drop'));
  cv.addEventListener('drop', (e) => { e.preventDefault(); cv.classList.remove('is-drop'); useImageFile(e.dataTransfer.files[0]); });
  // The image controls sit under the preview, outside the form.
  vehEl('vc-img-controls').addEventListener('input', () => vehRedraw());
  vehEl('vc-img-controls').addEventListener('change', () => vehRedraw());
  vehEl('vc-remove-image').addEventListener('click', async () => { await vehSetImageFromDataURL(null); vehRedraw(); });

  vehEl('vc-save').addEventListener('click', vehSave);
  vehEl('vc-new').addEventListener('click', vehResetForm);
  vehEl('vc-png').addEventListener('click', vehDownloadPNG);
  vehEl('vc-pdf').addEventListener('click', vehDownloadPDF);
  vehEl('vc-filter-style').addEventListener('change', refreshVehicles);
  vehEl('vc-select-all').addEventListener('click', () => {
    const filter = vehEl('vc-filter-style').value;
    const visible = vehState.records.filter(r => !filter || r.formData?.style === filter);
    const allOn = visible.length && visible.every(r => vehState.selected.has(r.id));
    visible.forEach(r => allOn ? vehState.selected.delete(r.id) : vehState.selected.add(r.id));
    refreshVehicles();
  });
  vehEl('vc-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const row = btn.closest('.vc-item');
    const rec = vehState.records.find(r => r.id === row.dataset.id);
    if (!rec) return;
    const act = btn.dataset.act;
    if (act === 'select') {
      if (btn.checked) vehState.selected.add(rec.id); else vehState.selected.delete(rec.id);
      row.classList.toggle('selected', btn.checked);
    } else if (act === 'edit') {
      await vehLoadRecord(rec);
      vehEl('vc-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (act === 'duplicate') {
      await vehDuplicate(rec);
    } else if (act === 'delete') {
      if (!confirm(`Move “${rec.formData?.name || 'this vehicle'}” to Recently Deleted?`)) return;
      await trashVehicle(rec.id);
      vehState.selected.delete(rec.id);
      if (vehState.editingId === rec.id) { vehState.editingId = null; vehState.createdAt = null; }
      await refreshVehicles();
      if (typeof refreshTrashBadge === 'function') refreshTrashBadge();
    }
  });

  refreshVehicles();
  vehRedraw();
})();
