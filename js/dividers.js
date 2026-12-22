// dividers.js: the Binder Dividers page. Pick a theme and a style, tick the
// dividers you want, and download them as an A4 or US Letter PDF: 3 x 3 cards of
// 63.5 x 88.9 mm with crop marks, printed at 100%. Everything is drawn in the
// browser from dividerData.js, dividerIcons.js and dividerRenderer.js.
// The last theme, style and selection are remembered in this browser.

const DV_KEY = 'pa-dividers';
const dvState = { theme: 'pulp', style: 'pulpParchment', selected: new Set(DIVIDERS.map(d => d.id)), built: false };

function dvLoadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(DV_KEY) || 'null');
    if (!p) return;
    const t = DIVIDER_THEMES.find(x => x.id === p.theme);
    if (t) { dvState.theme = t.id; dvState.style = t.styles.some(s => s.id === p.style) ? p.style : t.styles[0].id; }
    if (Array.isArray(p.selected)) dvState.selected = new Set(p.selected.filter(id => DIVIDERS.some(d => d.id === id)));
  } catch (e) { /* storage can be blocked; defaults are fine */ }
}
function dvSavePrefs() {
  try { localStorage.setItem(DV_KEY, JSON.stringify({ theme: dvState.theme, style: dvState.style, selected: [...dvState.selected] })); } catch (e) { /* ignore */ }
}

function dvCard(d) { return { ...d, icon: d.icon[dvState.theme], index: DIVIDERS.indexOf(d) + 1 }; }

function dvEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }

function dvBuild() {
  const root = document.getElementById('dv-root');
  if (!root || dvState.built) return;
  dvState.built = true;
  root.innerHTML = `
  <div class="panel about-panel dv-panel">
    <div class="about-block">
      <h2>Binder dividers</h2>
      <p>Divider cards for keeping your printed cards in a binder or deck box. Pick a theme and a style, tick the dividers you want, then download a PDF. Cards are standard size, 2.5 x 3.5 in (63.5 x 88.9 mm), nine to an A4 or US Letter page with crop marks. Print at 100% (actual size).</p>
    </div>
    <div class="about-block dv-controls">
      <div class="dv-row"><span class="dv-label">Theme</span><div class="dv-chips" id="dv-themes" role="radiogroup" aria-label="Theme"></div></div>
      <div class="dv-row"><span class="dv-label">Style</span><div class="dv-chips" id="dv-styles" role="radiogroup" aria-label="Style"></div></div>
      <p class="hint" id="dv-ink" hidden>This style has a dark background and uses a lot of ink on a home printer.</p>
    </div>
    <div class="about-block">
      <div class="dv-toolbar">
        <button type="button" class="btn-secondary" id="dv-all">Select all</button>
        <button type="button" class="btn-secondary" id="dv-none">Clear</button>
        <span class="dv-count" id="dv-count" aria-live="polite"></span>
        <button type="button" class="btn-primary" id="dv-pdf">&#11015; Download PDF</button>
      </div>
      <p class="dv-status hint" id="dv-status" aria-live="polite"></p>
      <div id="dv-groups"></div>
    </div>
    <p class="about-legal">Icons from <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> by Lorc, Delapouite, Skoll, sbed, Darkzaitzev and Willdabeast, under <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>. Pulp Alley is the property of David Phipps.</p>
  </div>`;

  const groups = document.getElementById('dv-groups');
  groups.innerHTML = DIVIDER_GROUPS.map(g => {
    const items = DIVIDERS.filter(d => d.group === g.id);
    return `<section class="dv-group" data-group="${g.id}">
      <div class="dv-group-head"><label><input type="checkbox" data-group-toggle="${g.id}"> ${dvEsc(g.label)}</label><span class="dv-group-n"></span></div>
      <div class="dv-grid">${items.map(d => `
        <label class="dv-tile" data-id="${d.id}">
          <canvas width="750" height="1050" aria-hidden="true"></canvas>
          <span class="dv-name"><input type="checkbox" data-id="${d.id}"> ${dvEsc(d.title)}</span>
        </label>`).join('')}</div>
    </section>`;
  }).join('');

  document.getElementById('dv-themes').addEventListener('click', e => {
    const b = e.target.closest('button[data-theme]'); if (!b) return;
    const t = DIVIDER_THEMES.find(x => x.id === b.dataset.theme);
    dvState.theme = t.id; dvState.style = t.styles[0].id; dvSavePrefs(); dvRefresh();
  });
  document.getElementById('dv-styles').addEventListener('click', e => {
    const b = e.target.closest('button[data-style]'); if (!b) return;
    dvState.style = b.dataset.style; dvSavePrefs(); dvRefresh();
  });
  groups.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.groupToggle) {
      DIVIDERS.filter(d => d.group === t.dataset.groupToggle).forEach(d => t.checked ? dvState.selected.add(d.id) : dvState.selected.delete(d.id));
    } else if (t.dataset.id) {
      t.checked ? dvState.selected.add(t.dataset.id) : dvState.selected.delete(t.dataset.id);
    }
    dvSavePrefs(); dvSyncChecks();
  });
  document.getElementById('dv-all').addEventListener('click', () => { DIVIDERS.forEach(d => dvState.selected.add(d.id)); dvSavePrefs(); dvSyncChecks(); });
  document.getElementById('dv-none').addEventListener('click', () => { dvState.selected.clear(); dvSavePrefs(); dvSyncChecks(); });
  document.getElementById('dv-pdf').addEventListener('click', dvDownloadPDF);
}

function dvSyncChecks() {
  document.querySelectorAll('#dv-groups input[data-id]').forEach(i => {
    i.checked = dvState.selected.has(i.dataset.id);
    i.closest('.dv-tile').classList.toggle('on', i.checked);
  });
  DIVIDER_GROUPS.forEach(g => {
    const ids = DIVIDERS.filter(d => d.group === g.id).map(d => d.id);
    const n = ids.filter(id => dvState.selected.has(id)).length;
    const box = document.querySelector(`#dv-groups input[data-group-toggle="${g.id}"]`);
    box.checked = n === ids.length; box.indeterminate = n > 0 && n < ids.length;
    box.closest('.dv-group-head').querySelector('.dv-group-n').textContent = `${n} of ${ids.length}`;
  });
  const n = dvState.selected.size, pages = Math.ceil(n / 9);
  document.getElementById('dv-count').textContent = n ? `${n} selected, ${pages} page${pages === 1 ? '' : 's'}` : 'None selected';
}

async function dvRefresh() {
  const theme = DIVIDER_THEMES.find(t => t.id === dvState.theme);
  document.getElementById('dv-themes').innerHTML = DIVIDER_THEMES.map(t =>
    `<button type="button" role="radio" aria-checked="${t.id === dvState.theme}" class="dv-chip${t.id === dvState.theme ? ' on' : ''}" data-theme="${t.id}">${dvEsc(t.label)}</button>`).join('');
  document.getElementById('dv-styles').innerHTML = theme.styles.map(s =>
    `<button type="button" role="radio" aria-checked="${s.id === dvState.style}" class="dv-chip${s.id === dvState.style ? ' on' : ''}" data-style="${s.id}">${dvEsc(s.label)}${s.heavyInk ? ' <span class="dv-ink-tag">dark</span>' : ''}</button>`).join('');
  document.getElementById('dv-ink').hidden = !theme.styles.find(s => s.id === dvState.style).heavyInk;
  dvSyncChecks();
  await loadDividerFonts().catch(() => null);
  document.querySelectorAll('#dv-groups .dv-tile').forEach(tile => {
    const d = DIVIDERS.find(x => x.id === tile.dataset.id);
    drawDivider(tile.querySelector('canvas'), dvCard(d), dvState.style);
  });
}

async function dvDownloadPDF() {
  const status = document.getElementById('dv-status');
  const picked = DIVIDERS.filter(d => dvState.selected.has(d.id));
  if (!picked.length) { status.textContent = 'Tick at least one divider first.'; return; }
  status.textContent = 'Making the PDF…';
  await loadDividerFonts().catch(() => null);
  const { jsPDF } = window.jspdf;
  const paper = getPaper();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: paper.key });
  const CW = 63.5, CH = 88.9, X0 = (paper.w - CW * 3) / 2, Y0 = (paper.h - CH * 3) / 2;
  const marks = () => {
    doc.setDrawColor(90); doc.setLineWidth(0.2);
    for (let i = 0; i <= 3; i++) {
      const x = X0 + i * CW, y = Y0 + i * CH;
      doc.line(x, paperMarkStart(Y0), x, Y0 - 1); doc.line(x, paper.h - paperMarkStart(Y0), x, Y0 + CH * 3 + 1);
      doc.line(4, y, X0 - 2, y); doc.line(paper.w - 4, y, X0 + CW * 3 + 2, y);
    }
  };
  const cv = document.createElement('canvas');
  picked.forEach((d, n) => {
    if (n % 9 === 0) { if (n) doc.addPage(); marks(); }
    drawDivider(cv, dvCard(d), dvState.style);
    const k = n % 9;
    doc.addImage(cv.toDataURL('image/png'), 'PNG', X0 + (k % 3) * CW, Y0 + Math.floor(k / 3) * CH, CW, CH, undefined, 'FAST');
  });
  const theme = DIVIDER_THEMES.find(t => t.id === dvState.theme);
  doc.save(`pulp-alley-dividers-${theme.id}.pdf`);
  status.textContent = `PDF ready: ${picked.length} divider${picked.length === 1 ? '' : 's'}. Print at 100% (actual size).`;
}

function dvOpen() {
  if (!dvState.built) { dvLoadPrefs(); dvBuild(); }
  dvRefresh();
}
document.addEventListener('tabchange', e => { if (e.detail === 'dividers') dvOpen(); });
if (location.hash === '#dividers') dvOpen();
