// clueDeck.js: printable decks on the Fan Made Cards page (kind "deck" in
// fancards/index.json). A deck is not made of character cards: it prints
// straight from here, fronts and backs on one double-sided sheet, and never
// goes to My Cards. Drawn in the Case File look with the divider icons.

const CD_W = 750, CD_H = 1050;
const CD_COL = { paper: '#f6f3ec', band: '#d9c89d', bandText: '#c3ae7c', ink: '#14181d', red: '#9b1c1c', slate: '#39424b', dim: '#8b8577' };
const CD_MONO = '"Courier Prime", "Courier New", monospace', CD_SANS = '"Barlow Semi Condensed", "Arial Narrow", sans-serif';

function cdSpaced(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; }
// Largest size up to `size` at which `text` fits `max` pixels.
function cdFit(ctx, text, font, size, max) {
  do { ctx.font = font(size); } while (ctx.measureText(text).width > max && --size > 20);
}
function cdWrap(ctx, text, max) {
  const out = []; let line = '';
  String(text).split(/\s+/).forEach(w => { const t = line ? line + ' ' + w : w; if (line && ctx.measureText(t).width > max) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line);
  return out;
}
function cdRule(ctx, y, w = 4) { ctx.fillStyle = CD_COL.ink; ctx.fillRect(51, y, CD_W - 102, w); }

function cdDrawFront(cv, c, header) {
  cv.width = CD_W; cv.height = CD_H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = CD_COL.paper; ctx.fillRect(0, 0, CD_W, CD_H);
  ctx.fillStyle = CD_COL.band; ctx.fillRect(0, 0, CD_W, 75);
  ctx.fillStyle = CD_COL.ink; ctx.textBaseline = 'alphabetic';
  ctx.font = `700 28px ${CD_MONO}`; cdSpaced(ctx, 4);
  ctx.fillText(header.toUpperCase(), 51, 48);
  ctx.textAlign = 'right'; ctx.fillText(c.label.toUpperCase(), CD_W - 47, 48); ctx.textAlign = 'left'; cdSpaced(ctx, 0);
  cdFit(ctx, c.name, s => `700 ${s}px ${CD_MONO}`, 60, CD_W - 102);
  ctx.fillText(c.name, 51, 146); cdRule(ctx, 170);
  if (c.notes) { cdDrawNotes(ctx, c); return; }

  // The icon, as a photo clipped to the file, with a stamp over its corner.
  ctx.save(); ctx.translate(CD_W / 2, 384); ctx.rotate(-2 * Math.PI / 180);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cfc8b8'; ctx.lineWidth = 2;
  ctx.fillRect(-177, -177, 354, 354); ctx.strokeRect(-177, -177, 354, 354);
  ctx.fillStyle = c.dim ? CD_COL.dim : CD_COL.slate; ctx.fillRect(-156, -156, 312, 312);
  ctx.translate(-117, -117); ctx.scale(234 / 512, 234 / 512); ctx.fillStyle = CD_COL.paper;
  (DIVIDER_ICONS[c.icon] || []).forEach(d => ctx.fill(new Path2D(d)));
  ctx.restore();
  ctx.save(); ctx.font = `700 36px ${CD_MONO}`; cdSpaced(ctx, 3);
  const st = c.label.toUpperCase(), sw = ctx.measureText(st).width + 30;
  ctx.translate(CD_W - 93 - sw / 2, 508); ctx.rotate(-7 * Math.PI / 180);
  ctx.fillStyle = CD_COL.paper; ctx.strokeStyle = CD_COL.red; ctx.lineWidth = 6;
  ctx.fillRect(-sw / 2, -30, sw, 60); ctx.strokeRect(-sw / 2, -30, sw, 60);
  ctx.fillStyle = CD_COL.red; ctx.textAlign = 'center'; ctx.fillText(st, 1, 12); ctx.restore();

  ctx.fillStyle = CD_COL.red; cdFit(ctx, c.group, s => `700 ${s}px ${CD_MONO}`, 38, CD_W - 102); ctx.fillText(c.group, 51, 638);
  ctx.fillStyle = CD_COL.ink; ctx.font = `600 43px ${CD_SANS}`;
  cdWrap(ctx, c.text, CD_W - 102).forEach((l, i) => ctx.fillText(l, 51, 698 + i * 54));
  const foot = c.foot.split('\n'), y = CD_H - 42 - foot.length * 47;
  cdRule(ctx, y - 18); ctx.font = `600 36px ${CD_SANS}`;
  foot.forEach((l, i) => ctx.fillText(l, 51, y + 32 + i * 47));
}

// Case Notes: boxes to tick and lines to write on.
function cdDrawNotes(ctx, c) {
  let y = 222;
  const box = (x, by) => { ctx.strokeStyle = CD_COL.ink; ctx.lineWidth = 3; ctx.fillStyle = '#fff'; ctx.fillRect(x, by - 26, 30, 30); ctx.strokeRect(x, by - 26, 30, 30); };
  c.notes.forEach(([title, items]) => {
    ctx.fillStyle = CD_COL.red; ctx.font = `700 31px ${CD_MONO}`; ctx.fillText(title, 51, y); y += 48;
    items.forEach((it, i) => {
      const x = 51 + (i % 2) * 332, by = y + Math.floor(i / 2) * 48;
      box(x, by); ctx.fillStyle = CD_COL.ink; cdFit(ctx, it, s => `600 ${s}px ${CD_SANS}`, 34, 280); ctx.fillText(it, x + 44, by);
    });
    y += Math.ceil(items.length / 2) * 48 + 18;
  });
  y += 14;
  c.lines.forEach(l => {
    ctx.fillStyle = CD_COL.ink; ctx.font = `600 34px ${CD_SANS}`; ctx.fillText(l, 51, y);
    const x = 51 + ctx.measureText(l).width + 14; ctx.fillRect(x, y + 3, CD_W - 51 - x, 2); y += 70;
  });
}

// The back reads the same either way up, so a card turned round in the deck
// gives nothing away. No border, so a slightly shifted print does not either.
function cdDrawBack(cv, [word, pattern]) {
  cv.width = CD_W; cv.height = CD_H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = CD_COL.band; ctx.fillRect(0, 0, CD_W, CD_H);
  const half = (draw) => { [0, 1].forEach(k => { ctx.save(); if (k) { ctx.translate(CD_W, CD_H); ctx.rotate(Math.PI); } draw(); ctx.restore(); }); };
  half(() => {
    ctx.beginPath(); ctx.rect(0, 0, CD_W, CD_H / 2); ctx.clip();
    ctx.fillStyle = CD_COL.bandText; ctx.font = `700 26px ${CD_MONO}`; cdSpaced(ctx, 3);
    for (let i = 0; i < 16; i++) ctx.fillText((pattern + '  /  ').repeat(8), -30 - (i % 2) * 105, 20 + i * 36);
  });
  ctx.save(); ctx.translate(CD_W / 2, CD_H / 2); ctx.rotate(-24 * Math.PI / 180);
  ctx.fillStyle = CD_COL.red; ctx.fillRect(-600, -127, 1200, 254);
  ctx.fillStyle = CD_COL.paper; [-118, 112].forEach(y => ctx.fillRect(-600, y, 1200, 6));
  ctx.restore();
  half(() => {
    ctx.translate(CD_W / 2, CD_H / 2); ctx.rotate(-24 * Math.PI / 180);
    ctx.fillStyle = CD_COL.paper; ctx.textAlign = 'center'; ctx.font = `700 98px ${CD_MONO}`; cdSpaced(ctx, 30);
    ctx.fillText(word, 15, -22);
  });
}
const cdBackOf = (deck, c) => deck.backs[c.back || 'clue'];

// Fronts on page 1, backs on page 2 in mirrored columns, so they meet when the
// sheet is flipped on its long edge.
function cdBuildPDF(deck) {
  const { jsPDF } = window.jspdf;
  const paper = getPaper(), doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: paper.key });
  const CW = 63.5, CH = 88.9, X0 = (paper.w - CW * 3) / 2, Y0 = (paper.h - CH * 3) / 2, BLEED = 2;
  const cv = document.createElement('canvas');
  const page = (cards, col, draw) => {
    // Colour past the outer cut lines, under the cards.
    const rows = Math.ceil(cards.length / 3);
    cards.forEach((c, n) => { doc.setFillColor(...col); doc.rect(X0 + pos(n) * CW - BLEED, Y0 + Math.floor(n / 3) * CH - BLEED, CW + BLEED * 2, CH + BLEED * 2, 'F'); });
    cards.forEach((c, n) => { draw(cv, c); doc.addImage(cv.toDataURL('image/png'), 'PNG', X0 + pos(n) * CW, Y0 + Math.floor(n / 3) * CH, CW, CH, undefined, 'FAST'); });
    doc.setDrawColor(90); doc.setLineWidth(0.2);
    const top = paperMarkStart(Y0);
    for (let i = 0; i <= 3; i++) { const x = X0 + i * CW; doc.line(x, top, x, Y0 - BLEED - 0.3); doc.line(x, paper.h - top, x, Y0 + CH * rows + BLEED + 0.3); }
    for (let i = 0; i <= rows; i++) { const y = Y0 + i * CH; doc.line(4, y, X0 - BLEED - 0.3, y); doc.line(paper.w - 4, y, X0 + CW * 3 + BLEED + 0.3, y); }
  };
  let pos;
  for (let s = 0; s < deck.cards.length; s += 9) {
    const cards = deck.cards.slice(s, s + 9);
    if (s) doc.addPage();
    pos = n => n % 3; page(cards, [246, 243, 236], (c, d) => cdDrawFront(c, d, deck.header));
    doc.addPage();
    pos = n => 2 - n % 3; page(cards, [217, 200, 157], (c, d) => cdDrawBack(c, cdBackOf(deck, d)));
  }
  return doc;
}

// The deck's own page, in place of the usual set preview.
async function cdShowDeck(entry, root) {
  root.innerHTML = '';
  const status = scH('p', { class: 'hint', 'aria-live': 'polite' }, 'Drawing the cards…');
  const btn = scH('button', { type: 'button', class: 'btn-primary', id: 'cd-pdf', disabled: true }, '⬇ Print PDF');
  const body = scH('div', { class: 'fc-preview-body' });
  root.appendChild(scH('div', { class: 'panel fc-preview' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, entry.title), scH('a', { class: 'btn-ghost sc-linkbtn', href: '#fan-cards' }, '← All sets')),
    fcGenreChips(entry),
    scH('p', { class: 'sc-fan-meta' }, 'by ' + entry.author),
    scH('p', { class: 'fc-summary' }, entry.summary),
    scH('div', { class: 'fc-actions' }, paperSelect(), btn, entry.guide ? scH('a', { class: 'btn-secondary sc-linkbtn', href: entry.guide }, 'How to play the campaign') : null),
    status,
    scH('ol', { class: 'sc-steps cd-steps' },
      scH('li', {}, 'Print at 100% (actual size), double-sided, flipped on the long edge.'),
      scH('li', {}, 'Try plain paper first and hold it up to the light to see that fronts and backs line up.'),
      scH('li', {}, 'Use heavy card, or opaque sleeves, so the fronts do not show through. Cut on the marks: every card is 2.5 x 3.5 in.')),
    body));
  window.scrollTo(0, 0);
  let deck;
  try { deck = await fcLoadSet(entry); } catch (e) { status.textContent = e.message; return; }
  await fcFontsReady();
  const tile = (name, draw) => {
    const cv = document.createElement('canvas'); draw(cv);
    const src = cv.toDataURL('image/png');
    return scH('button', { type: 'button', class: 'gallery-card fc-card cd-card', onclick: () => fcOpenLightbox(src, name) },
      scH('img', { src, alt: name, width: '750', height: '1050', class: 'fc-img loaded' }), scH('span', { class: 'gc-name' }, name));
  };
  const group = (title, tiles) => body.append(scH('h3', { class: 'fc-aff' }, title), scH('div', { class: 'gallery-grid fc-grid' }, tiles));
  const seen = new Set();
  group('Fronts', deck.cards.filter(c => c.notes ? !seen.has(c.name) && seen.add(c.name) : true).map(c => tile(c.name, cv => cdDrawFront(cv, c, deck.header))));
  group('Backs', Object.entries(deck.backs).map(([k, b]) => tile(k === 'clue' ? 'Every clue card' : 'Case Notes', cv => cdDrawBack(cv, b))));
  status.textContent = `${deck.cards.length} cards on ${Math.ceil(deck.cards.length / 9)} double-sided sheet${deck.cards.length > 9 ? 's' : ''}.`;
  btn.disabled = false;
  btn.addEventListener('click', () => {
    btn.disabled = true;
    try { cdBuildPDF(deck).save(entry.id + '.pdf'); status.textContent = 'PDF ready. Print at 100% (actual size), double-sided, flipped on the long edge.'; }
    catch (e) { status.textContent = 'Making the PDF failed: ' + e.message; }
    btn.disabled = false;
  });
}
