// paper.js: one paper size (A4 or US Letter) for every printout and PDF,
// remembered in this browser. Loaded before anything that draws a page.

const PAPERS = {
  a4: { key: 'a4', label: 'A4', w: 210, h: 297, pxW: 2480, pxH: 3508 },               // px at 300 dpi
  letter: { key: 'letter', label: 'US Letter', w: 215.9, h: 279.4, pxW: 2550, pxH: 3300 },
};
const PAPER_KEY = 'pulp-alley-paper';
let paperChoice = null;

function getPaper() {
  if (!paperChoice) {
    try { paperChoice = localStorage.getItem(PAPER_KEY); } catch (e) { /* private browsing */ }
    // First visit: Letter where the browser says US or Canada, else A4.
    if (!PAPERS[paperChoice]) paperChoice = /-(US|CA)$/i.test(navigator.language || '') ? 'letter' : 'a4';
  }
  return PAPERS[paperChoice];
}

// How far from the sheet edge a crop mark starts (mm). Three rows of cards
// leave only about 6 mm top and bottom on Letter.
function paperMarkStart(margin) { return Math.min(4, margin / 3); }

// The browser's own Print uses the same size as the PDFs.
function applyPaper() {
  const p = getPaper();
  let css = document.getElementById('paper-css');
  if (!css) { css = document.createElement('style'); css.id = 'paper-css'; document.head.appendChild(css); }
  css.textContent = `@page { size: ${p.key === 'a4' ? 'A4' : 'letter'}; }
@page cardsheet { size: ${p.key === 'a4' ? 'A4' : 'letter'}; margin: 0; }
:root { --paper-w: ${p.w}mm; --paper-h: ${p.h}mm; }`;
  document.querySelectorAll('.paper-select select').forEach(s => { s.value = p.key; });
}

function setPaper(key) {
  if (!PAPERS[key]) return;
  paperChoice = key;
  try { localStorage.setItem(PAPER_KEY, key); } catch (e) { /* keeps for this visit */ }
  applyPaper();
  document.dispatchEvent(new CustomEvent('paperchange', { detail: key }));
}

// The "Paper" picker that sits beside each PDF or print button.
function paperSelect() {
  const label = document.createElement('label');
  label.className = 'paper-select';
  label.append('Paper ');
  const select = document.createElement('select');
  select.className = 'theme-filter-select';
  Object.values(PAPERS).forEach(p => select.add(new Option(p.label, p.key)));
  select.value = getPaper().key;
  select.addEventListener('change', () => setPaper(select.value));
  label.appendChild(select);
  return label;
}

applyPaper();
['print-download-png', 'roster-download-pdf', 'ac-pdf', 'vc-pdf', 'btn-qr-save-pdf', 'dv-pdf'].forEach(id => {
  const btn = document.getElementById(id);
  if (btn) btn.before(paperSelect());
});
