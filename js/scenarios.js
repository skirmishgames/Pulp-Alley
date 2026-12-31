// scenarios.js: Scenario Design (write your own), Fan scenarios (read,
// print and copy shared ones), the design guide and the Submit page.
// Scenarios save in this browser (IndexedDB 'scenarios' store, see db.js).

// ---------------------------------------------------------------- helpers
const scEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Paragraphs from plain text: blank line = new paragraph, **bold** allowed.
function scParas(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  return t.split(/\n\s*\n/).map(p => '<p>' + scEsc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') + '</p>').join('');
}
function scSlug(s) { return String(s || 'scenario').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'scenario'; }
function scH(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) { if (kid == null || kid === false) continue; el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid); }
  return el;
}
function scDownloadJSON(obj, name) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function scToDataURL(url) {
  return fetch(url).then(r => { if (!r.ok) throw new Error('Could not load ' + url); return r.blob(); })
    .then(b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }));
}
function scPlotLabel(sc, i) {
  const p = sc.plotPoints[i];
  if (p.kind === 'major') return 'M';
  return String(sc.plotPoints.slice(0, i + 1).filter(q => q.kind !== 'major').length);
}
function scPlotSummary(sc) {
  const maj = sc.plotPoints.filter(p => p.kind === 'major').length, min = sc.plotPoints.length - maj;
  const parts = [];
  if (maj) parts.push(`${maj} major`);
  if (min) parts.push(`${min} minor`);
  return parts.length ? parts.join(' + ') + ' plot point' + (sc.plotPoints.length === 1 ? '' : 's') : 'None';
}
function scDeployText(sc) {
  const d = SC_DEPLOYMENT[sc.deployment.preset] || SC_DEPLOYMENT.special;
  return d.short + (sc.deployment.note ? '. ' + sc.deployment.note.trim().replace(/[.\s]+$/, '') : '');
}
function scTurnText(sc) {
  const t = sc.turnLimit === 'None' ? 'None' : sc.turnLimit === 'Special' ? 'Special' : `${sc.turnLimit} turns`;
  return t + (sc.turnNote ? '. ' + sc.turnNote.trim().replace(/[.\s]+$/, '') : '');
}
function scGlanceRows(sc) {
  return [
    ['Players', sc.players || '1 to 4'],
    ['Type', (sc.modes || []).join(', ') || 'Versus'],
    ['Table', (SC_TABLES[sc.table] || SC_TABLES['3x3']).label.replace(' (standard)', '')],
    ...(sc.terrainSet ? [['Terrain Set', sc.terrainSet]] : []),
    ['Plot Points', scPlotSummary(sc)],
    ['Deployment', scDeployText(sc)],
    ['Turn Limit', scTurnText(sc)],
    ['Rewards', sc.rewards || '5 random Reward cards'],
    ...(scDeckOption(sc) ? [['Adventure Deck', 'Optional: replaces the Reward cards']] : []),
    ['Special Rules', sc.rules.filter(r => r.name).map(r => r.name).join(', ') || 'None'],
  ];
}
function scFeedbackHref(sc, authorOverride) {
  const qs = (sc.playtest.focus || []).filter(Boolean).map((f, i) => `${i + 1}. ${f}\n   Answer:\n`).join('\n');
  const body = `Scenario: ${sc.title || 'Untitled'} (version ${sc.version || '1.0'})\nDesigner: ${authorOverride || sc.author || 'unknown'}\n\n` +
    `Number of players:\nType (Versus, Co-op, Solo):\nLeagues used:\nReward cards or the Adventure Deck option:\nTurns played and how long it took:\nWho won, and how:\n\n` +
    (qs ? `WHAT TO TEST\n${qs}\n` : '') +
    `ANYTHING ELSE\nRules that were unclear:\nPlot points that felt too easy or too hard:\nWould you play it again?\n`;
  return `mailto:${SC_CONTACT}?subject=${encodeURIComponent(`Playtest feedback: ${sc.title || 'Untitled'} v${sc.version || '1.0'}`)}&body=${encodeURIComponent(body)}`;
}

// ---------------------------------------------------------------- checks
function scChecks(sc) {
  const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
  const out = [];
  const name = (i) => sc.plotPoints[i].name || `Plot point ${scPlotLabel(sc, i)}`;
  sc.plotPoints.forEach((p, i) => {
    const edge = Math.min(p.x, p.y, t.w - p.x, t.h - p.y);
    if (edge < 6) out.push({ level: 'warn', pp: i, msg: `${name(i)} is ${edge.toFixed(1)}" from a table side. The usual rule is over 6".` });
    for (let j = i + 1; j < sc.plotPoints.length; j++) {
      const q = sc.plotPoints[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 6) out.push({ level: 'warn', pp: i, msg: `${name(i)} and ${name(j)} are ${d.toFixed(1)}" apart. The usual rule is over 6".` });
    }
    if (sc.deployment.preset === 'corners') {
      const corners = [[0, 0], [t.w, 0], [0, t.h], [t.w, t.h]];
      if (corners.some(([cx, cy]) => Math.hypot(p.x - cx, p.y - cy) < 18)) out.push({ level: 'warn', pp: i, msg: `${name(i)} is within 6" of a corner deployment zone. Characters deploy over 6" from plot points.` });
    }
  });
  if (!sc.title.trim()) out.push({ level: 'todo', msg: 'Give the scenario a title.' });
  if (!sc.background.trim()) out.push({ level: 'todo', msg: 'Write the background story.' });
  if (!sc.plotPoints.length) out.push({ level: 'todo', msg: 'Add at least one plot point.' });
  sc.plotPoints.forEach((p, i) => { if (!p.name.trim()) out.push({ level: 'todo', msg: `Name plot point ${scPlotLabel(sc, i)}.` }); });
  if (!sc.victory.trim()) out.push({ level: 'todo', msg: 'Say how the scenario is won.' });
  // Peril and challenge scenes. Older files write them inside the plot point text.
  const bare = sc.plotPoints.filter(p => !(p.peril && p.challenge) && !/peril\s*:[\s\S]*challenge\s*:/i.test(p.text || '')).length;
  if (bare) out.push({ level: 'todo', msg: `Write the peril and challenge scenes for ${bare} plot point${bare === 1 ? '' : 's'}.` });
  sc.plotPoints.forEach((p, i) => {
    if (/\b(Might|Finesse|Cunning|Brawl|Shoot|Dodge)\b/.test(`${p.peril || ''} ${p.challenge || ''}`)) out.push({ level: 'warn', pp: null, msg: `${name(i)}: a peril or challenge scene names a skill. The cards decide the test.` });
  });
  if (sc.turnLimit === 'None') out.push({ level: 'todo', msg: 'With no turn limit, say in Wrap-up what ends the game if nobody can finish it.' });
  if (sc.rules.some(r => /non-player|\bNPC/i.test(r.text || '')) && !sc.rules.some(r => /\bmov(e|es)\b/i.test(r.text || ''))) out.push({ level: 'todo', msg: 'Say how the non-player characters move and who they go after.' });
  return out;
}

// ---------------------------------------------------------------- map
const SC_ZONE_COLOURS = ['rgba(181,47,40,0.20)', 'rgba(43,77,121,0.20)', 'rgba(107,97,36,0.24)', 'rgba(110,60,130,0.20)'];
function scMapSVG(sc, opts = {}) {
  const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
  const W = t.w, H = t.h;
  const bad = new Set(opts.editable ? scChecks(sc).filter(c => c.pp != null).map(c => c.pp) : []);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" class="sc-map-svg" viewBox="-1.5 -1.5 ${W + 3} ${H + 3}" role="img" aria-label="Table map, ${scEsc(t.label)}">`;
  s += `<rect x="-1.5" y="-1.5" width="${W + 3}" height="${H + 3}" fill="#3a2d20"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="#ead9b0" stroke="#6b5a3c" stroke-width="0.12"/>`;
  for (let x = 6; x < W; x += 6) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="rgba(36,27,19,0.13)" stroke-width="0.07"/>`;
  for (let y = 6; y < H; y += 6) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(36,27,19,0.13)" stroke-width="0.07"/>`;
  const dp = sc.deployment.preset;
  if (dp === 'sides') {
    s += `<rect x="0" y="0" width="${W}" height="6" fill="${SC_ZONE_COLOURS[0]}"/><rect x="0" y="${H - 6}" width="${W}" height="6" fill="${SC_ZONE_COLOURS[1]}"/>`;
    s += `<rect x="0" y="6" width="6" height="${H - 12}" fill="${SC_ZONE_COLOURS[2]}"/><rect x="${W - 6}" y="6" width="6" height="${H - 12}" fill="${SC_ZONE_COLOURS[3]}"/>`;
  } else if (dp === 'corners') {
    const q = (cx, cy, sx, sy, c) => `<path d="M${cx} ${cy} L${cx + 12 * sx} ${cy} A12 12 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + 12 * sy} Z" fill="${c}"/>`;
    s += q(0, 0, 1, 1, SC_ZONE_COLOURS[0]) + q(W, 0, -1, 1, SC_ZONE_COLOURS[1]) + q(0, H, 1, -1, SC_ZONE_COLOURS[2]) + q(W, H, -1, -1, SC_ZONE_COLOURS[3]);
  }
  // With doors on the map, room names go on top so a door never hides one.
  const hasDoors = (sc.map.terrain || []).some(tr => tr.kind === 'door');
  let labels = '';
  (sc.map.terrain || []).forEach((tr, i) => {
    const k = SC_TERRAIN_KINDS[tr.kind] || SC_TERRAIN_KINDS.blocking;
    const sel = opts.selected === i;
    const shape = tr.shape === 'circle'
      ? `<ellipse cx="0" cy="0" rx="${tr.w / 2}" ry="${tr.h / 2}" fill="${k.fill}" stroke="${sel ? '#241b13' : k.stroke}" stroke-width="${sel ? 0.25 : 0.12}"${tr.kind === 'zone' || tr.kind === 'exit' ? ' stroke-dasharray="0.6 0.4"' : ''}/>`
      : `<rect x="${-tr.w / 2}" y="${-tr.h / 2}" width="${tr.w}" height="${tr.h}" rx="0.3" fill="${k.fill}" stroke="${sel ? '#241b13' : k.stroke}" stroke-width="${sel ? 0.25 : 0.12}"${tr.kind === 'zone' || tr.kind === 'exit' ? ' stroke-dasharray="0.6 0.4"' : ''}/>`;
    const fs = Math.max(0.7, Math.min(1.2, tr.w / Math.max(4, (tr.label || '').length * 0.55)));
    const text = (tr.label ? `<text x="0" y="${tr.h < 4.5 ? -tr.h / 2 - 0.35 : -tr.h / 2 + fs * 1.05}" text-anchor="middle" font-size="${fs}" stroke="${tr.h < 4.5 ? '#ead9b0' : 'none'}" stroke-width="0.25" paint-order="stroke" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" fill="${tr.h < 4.5 ? '#241b13' : k.text}">${scEsc(tr.label)}</text>` : '');
    s += `<g class="sc-ter" data-drag="ter:${i}" transform="translate(${tr.x} ${tr.y})">${shape}${hasDoors ? '' : text}</g>`;
    if (hasDoors && text) labels += `<g transform="translate(${tr.x} ${tr.y})" pointer-events="none">${text}</g>`;
  });
  s += labels;
  (sc.map.extras || []).forEach((m, i) => {
    s += `<g class="sc-extra" data-drag="ex:${i}" transform="translate(${m.x} ${m.y})"><path d="M0 -1 L1 0 L0 1 L-1 0 Z" fill="#2b4d79" stroke="#fbf7ee" stroke-width="0.12"/>` +
      `<text x="0" y="2.1" text-anchor="middle" font-size="0.95" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" fill="#1d3759">${scEsc(m.label || 'Marker')}</text></g>`;
  });
  sc.plotPoints.forEach((p, i) => {
    const major = p.kind === 'major', lab = scPlotLabel(sc, i);
    const r = major ? 1.05 : 0.85;
    s += `<g class="sc-pp" data-drag="pp:${i}" transform="translate(${p.x} ${p.y})">` +
      (opts.editable ? `<circle r="6" fill="none" stroke="${bad.has(i) ? 'rgba(185,28,28,0.7)' : 'rgba(36,27,19,0.12)'}" stroke-width="0.1" stroke-dasharray="0.5 0.4"/>` : '') +
      `<circle r="${r}" fill="${major ? '#b52f28' : '#f3cf52'}" stroke="${bad.has(i) ? '#b91c1c' : '#241b13'}" stroke-width="${bad.has(i) ? 0.3 : 0.15}"/>` +
      `<text x="0" y="${r * 0.38}" text-anchor="middle" font-size="${major ? 1.1 : 1.0}" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" fill="${major ? '#fbf7ee' : '#241b13'}">${lab}</text>` +
      (p.name ? `<text x="0" y="${r + 1.25}" text-anchor="middle" font-size="0.95" font-family="Oswald, Arial Narrow, sans-serif" font-weight="700" fill="#241b13" stroke="#ead9b0" stroke-width="0.25" paint-order="stroke">${scEsc(p.name.length > 26 ? p.name.slice(0, 25) + '…' : p.name)}</text>` : '') +
      '</g>';
  });
  return s + '</svg>';
}
// SVG to a PNG data URL, for the PDF.
function scMapPNG(sc, px = 1400) {
  return new Promise((resolve, reject) => {
    const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
    const svg = scMapSVG(sc).replace('<svg ', `<svg width="${px}" height="${Math.round(px * (t.h + 3) / (t.w + 3))}" `);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0); resolve(c.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

// ---------------------------------------------------------------- reader
// The scenario as a page: a readable main column in the order of the
// official scenarios, with At a glance and the map in a side column that
// stays in view while you read.
// ---------------------------------------------------------------- Adventure Deck option
// A scenario can also be played with Scenario cards from the Adventure Deck
// (2024) in place of the Reward cards. Each plot point names its card by
// number (`card`); `adventureDeck.stack` is 'named' (each card sits beside its
// plot point) or 'shuffled' (one face-down stack, for scenarios with a spoiler).
// Only the challenge is shown here: the reward and fail effect are on the card.
function scDeckNo(n) { return 'PA SC ' + String(n).padStart(3, '0'); }
function scDeckOption(sc) {
  if (typeof SG_DECK === 'undefined') return null;
  const cards = sc.plotPoints.map((p, i) => ({ i, plot: p.name || 'Unnamed plot point', card: SG_DECK.find(d => d.n === +p.card) })).filter(x => x.card);
  if (!cards.length) return null;
  const ad = sc.adventureDeck || {}, shuffled = ad.stack === 'shuffled', count = cards.length;
  const spoiler = shuffled && +ad.spoiler === SG_DECK_SPOILER.herring ? `the Red Herring (${scDeckNo(ad.spoiler)})` : '';
  const steps = [
    shuffled
      ? `Leave the Reward cards out. Shuffle the ${count} Scenario cards below${spoiler ? ` and ${spoiler}` : ''} into one face-down stack.`
      : 'Leave the Reward cards out. Put each Scenario card below face up beside its plot point, so everyone can see what it asks for.',
    shuffled
      ? 'Attempt a plot point: resolve the peril as normal. If it is passed, draw the top Scenario card instead of a Fortune card. That card is the challenge. If the attempt fails, leave the card beside the plot point for the next one.'
      : 'Attempt a plot point: resolve the peril as normal. If it is passed, roll the challenge on the plot point\'s Scenario card instead of drawing a Fortune card. If a rule lets you skip the peril, go straight to the Scenario card.',
    'Pass: attach the card to the character as its reward and become Director. Fail: apply the Fail effect on the card, every time.',
    'If the plot point is dropped, its card goes back beside it as the challenge and the reward. A one-use reward that has been used does not come back.',
  ];
  if (spoiler) steps.push('If you draw the Red Herring, the plot point is not passed and the attempt ends. Do what Set-up says for the Red Herring, but shuffle it back into the Scenario stack.');
  if (!shuffled) steps.push('A plot point that starts the game held has no reward yet. Its card is used if it is dropped.');
  if (cards.some(x => x.card.fail === 'move')) steps.push('A marker moved by a card stops at walls, blocking terrain and the table edge.');
  steps.push('In a campaign, draw one random Reward card for each plot point you hold at the end, for its League Reward.');
  return { cards, steps, shuffled, note: String(ad.note || '').trim() };
}
const SC_DECK_INTRO = 'Optional. Play this scenario with Scenario cards from the Adventure Deck (2024) instead of Reward cards. Everything else stays the same.';
function scDeckHTML(sc) {
  const o = scDeckOption(sc);
  if (!o) return '';
  const rows = o.cards.map(x => `<li>${o.shuffled ? '' : `<span class="sc-pp-badge ${sc.plotPoints[x.i].kind === 'major' ? 'major' : ''}">${scPlotLabel(sc, x.i)}</span>`}<div>${o.shuffled ? '' : `<span class="sc-deck-plot">${scEsc(x.plot)}</span>`}<strong>${scEsc(x.card.name)}</strong> <span class="sc-deck-no">${scDeckNo(x.card.n)}</span><span class="sc-deck-line">${scEsc(sgDeckLine(x.card))}</span></div></li>`).join('');
  return `<section class="sc-sec sc-deck"><h3>Adventure Deck option</h3><p>${SC_DECK_INTRO}</p><ul class="sc-deck-list">${rows}</ul><ol class="sc-deck-steps">${o.steps.map(t => `<li>${scEsc(t)}</li>`).join('')}</ol>${o.note ? `<div class="sc-rule-box"><h4>In this scenario</h4>${scParas(o.note)}</div>` : ''}</section>`;
}

function scReaderHTML(sc, opts = {}) {
  const base = opts.cardsBase || '';
  const hooks = sc.hooks.filter(h => h.trim());
  const dp = SC_DEPLOYMENT[sc.deployment.preset] || SC_DEPLOYMENT.special;
  const glanceRows = [
    ['Players', sc.players || '1 to 4'],
    ['Type', (sc.modes || []).join(', ') || 'Versus'],
    ['Table', (SC_TABLES[sc.table] || SC_TABLES['3x3']).label.replace(' (standard)', '')],
    ...(sc.terrainSet ? [['Terrain set', sc.terrainSet]] : []),
    ['Plot points', scPlotSummary(sc)],
    ['Deployment', sc.deployment.preset === 'special' ? 'Special, see Set-up' : dp.short],
    ['Turn limit', scTurnText(sc)],
    ['Rewards', sc.rewards || '5 random Reward cards'],
    ...(scDeckOption(sc) ? [['Adventure Deck', 'Optional: replaces the Reward cards']] : []),
  ];
  const glance = glanceRows.map(([k, v]) => `<div class="sc-glance-row"><dt>${scEsc(k)}</dt><dd>${scEsc(v)}</dd></div>`).join('');
  const setupRows = [
    ['Terrain', sc.setup.terrain],
    ['Plot points', sc.setup.plotPoints],
    ['Deployment', sc.deployment.note ? (sc.deployment.preset === 'special' ? sc.deployment.note : dp.short + '. ' + sc.deployment.note) : dp.short],
    ['Rewards', sc.setup.rewards],
  ].filter(([, v]) => v && String(v).trim());
  const setup = setupRows.map(([k, v]) => `<div class="sc-setup-row"><dt>${scEsc(k)}</dt><dd>${scEsc(String(v).trim().replace(/([^.!?])$/, '$1.'))}</dd></div>`).join('');
  const ppHTML = sc.plotPoints.map((p, i) => `
    <div class="sc-pp-card ${p.kind === 'major' ? 'major' : ''}">
      <div class="sc-pp-head"><span class="sc-pp-badge ${p.kind === 'major' ? 'major' : ''}">${scPlotLabel(sc, i)}</span>
        <div class="sc-pp-titles"><span class="sc-pp-kind">${p.kind === 'major' ? 'Major plot point' : 'Minor plot point'}</span>
        <strong class="sc-pp-name">${scEsc(p.name || 'Unnamed plot point')}</strong></div>
        ${p.tags.length ? `<span class="sc-pp-tags">${p.tags.map(t => `<span class="sc-chip">${scEsc(t)}</span>`).join('')}</span>` : ''}</div>
      ${scParas(p.text)}
      ${p.peril ? `<p class="sc-pp-beat"><strong>Peril:</strong> ${scEsc(p.peril)}</p>` : ''}
      ${p.challenge ? `<p class="sc-pp-beat"><strong>Challenge:</strong> ${scEsc(p.challenge)}</p>` : ''}
      ${p.reward ? `<p class="sc-pp-reward"><span>Card</span> ${scEsc(p.reward)}</p>` : ''}
    </div>`).join('');
  const rules = sc.rules.filter(r => r.name || r.text).map(r => {
    const twist = /^twist\s*:/i.test(r.name || '');
    const name = twist ? r.name.replace(/^twist\s*:\s*/i, '') : (r.name || 'Special rule');
    return `<div class="sc-rule-box${twist ? ' twist' : ''}">${twist ? '<span class="sc-rule-eye">Twist</span>' : ''}<h4>${scEsc(name)}</h4>${scParas(r.text)}</div>`;
  }).join('');
  const cards = sc.cards.length ? `<section class="sc-sec"><h3>Scenario cards</h3><div class="sc-card-grid">${sc.cards.map(c => `<figure><img src="${scEsc(/^data:/.test(c.png) ? c.png : base + c.png)}" alt="${scEsc(c.name)}" loading="lazy"><figcaption>${scEsc(c.name)}</figcaption></figure>`).join('')}</div></section>` : '';
  const art = sc.art ? `<figure class="sc-art"><img src="${scEsc(/^data:/.test(sc.art) ? sc.art : base + sc.art)}" alt="Illustration for ${scEsc(sc.title)}"></figure>` : '';
  return `
  <article class="sc-reader">
    <header class="sc-title-block">
      <div class="sc-kicker">Pulp Alley scenario${sc.genres.length ? ' · ' + scEsc(sc.genres.join(' · ')) : ''}</div>
      <h2 class="sc-title">${scEsc(sc.title || 'Untitled scenario')}</h2>
      <div class="sc-byline">${sc.author ? 'by ' + scEsc(sc.author) + ' · ' : ''}version ${scEsc(sc.version || '1.0')}</div>
      ${sc.terrainSet ? `<div class="sc-row"><span class="sc-badge sc-terrain">Terrain: ${scEsc(sc.terrainSet)}</span></div>` : ''}
      ${sc.tagline ? `<blockquote class="sc-tagline">“${scEsc(sc.tagline.replace(/^["“]|["”]$/g, ''))}”</blockquote>` : ''}
    </header>
    ${art}
    <div class="sc-layout">
      <aside class="sc-aside">
        <section class="sc-side-box"><h3>At a glance</h3><dl class="sc-glance">${glance}</dl></section>
        <section class="sc-side-box sc-map-sec"><h3>Map</h3><button type="button" class="sc-map sc-map-zoom" aria-label="Enlarge the map" title="Click to enlarge">${scMapSVG(sc)}<span class="sc-map-zoom-hint" aria-hidden="true">⤢ Enlarge</span></button>
          <p class="sc-map-key"><span class="sc-key major">M</span> major plot point <span class="sc-key">1</span> minor plot point. Shaded strips are deployment zones. Grid squares are 6".</p></section>
      </aside>
      <div class="sc-main">
        <section class="sc-sec"><h3>Background</h3>${scParas(sc.background) || '<p class="hint">No background yet.</p>'}</section>
        ${hooks.length ? `<section class="sc-sec"><h3>Why is your league here?</h3><ul class="sc-hooks">${hooks.map(h => `<li>${scEsc(h)}</li>`).join('')}</ul></section>` : ''}
        <section class="sc-sec"><h3>Set-up</h3><dl class="sc-setup">${setup}</dl></section>
        <section class="sc-sec"><h3>Plot points</h3><div class="sc-pp-list">${ppHTML || '<p class="hint">No plot points yet.</p>'}</div></section>
        ${rules ? `<section class="sc-sec"><h3>Special rules</h3><div class="sc-rule-list">${rules}</div></section>` : ''}
        ${scDeckHTML(sc)}
        <section class="sc-sec"><h3>Wrap-up</h3><div class="sc-win">${scParas(sc.victory)}${sc.award ? `<p><strong>Award.</strong> ${scEsc(sc.award)}</p>` : ''}</div></section>
        ${cards}
        ${sc.notes ? `<section class="sc-sec"><h3>Designer's notes</h3><div class="sc-notes">${scParas(sc.notes)}</div></section>` : ''}
      </div>
    </div>
  </article>`;
}

// Click a scenario map to see it full screen.
function scOpenMapZoom(svgEl, title) {
  const close = () => { ov.remove(); document.removeEventListener('keydown', esc); if (opener) opener.focus(); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const opener = document.activeElement;
  const big = svgEl.cloneNode(true);
  big.removeAttribute('width'); big.removeAttribute('height');
  const ov = scH('div', { class: 'modal-overlay sc-map-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Map' + (title ? ': ' + title : '') },
    scH('div', { class: 'sc-map-big' },
      scH('div', { class: 'sc-map-big-head' },
        scH('h2', {}, title ? title + ': map' : 'Map'),
        scH('button', { type: 'button', class: 'modal-close', 'aria-label': 'Close map', onclick: close }, '✕')),
      scH('div', { class: 'sc-map-big-svg' }, big),
      scH('p', { class: 'sc-map-key' }, scH('span', { class: 'sc-key major' }, 'M'), ' major plot point ', scH('span', { class: 'sc-key' }, '1'), ' minor plot point. Shaded strips are deployment zones. Grid squares are 6". Press Esc or click outside to close.')));
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.addEventListener('keydown', esc);
  document.body.appendChild(ov);
  ov.querySelector('.modal-close').focus();
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.sc-map-zoom');
  if (!btn) return;
  const svg = btn.querySelector('svg'); if (!svg) return;
  const reader = btn.closest('.sc-reader');
  const t = reader && reader.querySelector('.sc-title');
  scOpenMapZoom(svg, t ? t.textContent : '');
});

function scPlaytestPanel(sc) {
  const p = sc.playtest || {};
  const n = p.feedback || 0, done = p.status === 'playtested' || n >= SC_PLAYTESTS_NEEDED;
  const focus = (p.focus || []).filter(Boolean);
  return scH('div', { class: 'panel sc-playtest' },
    scH('div', { class: 'sc-row' },
      scH('span', { class: 'sc-badge ' + (done ? 'ok' : 'todo') }, done ? 'Playtested' : 'Needs playtest'),
      scH('span', { class: 'sc-badge grey' }, 'Version ' + (sc.version || '1.0')),
      scH('span', { class: 'hint', style: 'margin:0' }, done ? `Reported on ${Math.max(n, SC_PLAYTESTS_NEEDED)} times.` : `${n} of ${SC_PLAYTESTS_NEEDED} playtest reports so far.`)),
    done ? null : scH('p', {}, 'Play it, then tell the designer how it went. It counts as Playtested after ' + SC_PLAYTESTS_NEEDED + ' reports.'),
    focus.length ? scH('div', {}, scH('h4', {}, 'What to pay attention to'), scH('ul', {}, focus.map(f => scH('li', {}, f)))) : null,
    scH('a', { class: 'btn-secondary sc-linkbtn', href: scFeedbackHref(sc) }, '✉ Send playtest feedback'),
    scH('p', { class: 'hint' }, 'Opens an email to ' + SC_CONTACT + ' with the questions filled in.'));
}

// ---------------------------------------------------------------- PDF
async function scLoadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  await Promise.all(['400 60px "Alfa Slab One"', '700 30px Oswald'].map(f => document.fonts.load(f).catch(() => null)));
}
// Title strip for the PDF: one compact band, about 15 mm tall on the page.
const SC_BANNER = { w: 2126, h: 180 };
function scBannerPNG(sc) {
  const c = document.createElement('canvas'); c.width = SC_BANNER.w; c.height = SC_BANNER.h;
  const x = c.getContext('2d');
  x.fillStyle = '#241b13'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#f3cf52'; x.fillRect(0, c.height - 10, c.width, 10);
  x.textBaseline = 'alphabetic';
  const right = ['PULP ALLEY SCENARIO' + (sc.genres.length ? '  ·  ' + sc.genres.join(' · ').toUpperCase() : ''),
    (sc.author ? 'BY ' + sc.author.toUpperCase() + '  ·  ' : '') + 'VERSION ' + (sc.version || '1.0')];
  x.font = '700 30px Oswald, "Arial Narrow", sans-serif';
  const rw = Math.max(...right.map(t => x.measureText(t).width));
  x.textAlign = 'right';
  x.fillStyle = '#f3cf52'; x.fillText(right[0], c.width - 40, 72);
  x.fillStyle = '#e2d3b4'; x.fillText(right[1], c.width - 40, 122);
  x.textAlign = 'left';
  let size = 96; const title = sc.title || 'Untitled scenario';
  do { x.font = `400 ${size}px "Alfa Slab One", Georgia, serif`; size -= 4; } while (x.measureText(title).width > c.width - rw - 140 && size > 40);
  x.fillStyle = '#fbf7ee'; x.fillText(title, 40, 128);
  return c.toDataURL('image/png');
}
async function scBuildPDF(sc, opts = {}) {
  await scLoadFonts();
  const { jsPDF } = window.jspdf;
  const paper = getPaper();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: paper.key });
  const W = 180, M = (paper.w - W) / 2, BOTTOM = paper.h - 17;
  const INK = [36, 27, 19], OLIVE = [107, 97, 36], RED = [181, 47, 40], DIM = [100, 83, 63];
  let y = M;
  const footer = () => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...DIM);
    doc.text(`${sc.title || 'Untitled scenario'}${sc.author ? ' by ' + sc.author : ''}, version ${sc.version || '1.0'}. Fan-made scenario for Pulp Alley (Pulp Alley © David Phipps). Made with Pulp Alley Workshop, pulpalley.skirmishgames.app`, M, paper.h - 7, { maxWidth: W });
  };
  const newPage = () => { footer(); doc.addPage(); y = M; };
  const need = (h) => { if (y + h > BOTTOM) newPage(); };
  const section = (title) => {
    need(16);
    y += 2;
    doc.setFillColor(...OLIVE); doc.rect(M, y, W, 6.5, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(251, 247, 238);
    doc.text(title.toUpperCase(), M + 2.5, y + 4.6);
    y += 10; doc.setTextColor(...INK);
  };
  const para = (text, o = {}) => {
    const size = o.size || 10, lh = size * 0.42;
    doc.setFont('helvetica', o.style || 'normal'); doc.setFontSize(size); doc.setTextColor(...(o.color || INK));
    String(text || '').replace(/\*\*(.+?)\*\*/g, '$1').split(/\n\s*\n/).forEach((p, pi) => {
      const lines = doc.splitTextToSize(p.replace(/\n/g, ' ').trim(), o.width || (W - (o.indent || 0)));
      lines.forEach(l => { need(lh); doc.text(l, M + (o.indent || 0), y + lh * 0.8); y += lh; });
      y += o.gap != null ? o.gap : 2;
    });
  };
  const lead = (label, text) => {
    if (!text) return;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
    const lw = doc.getTextWidth(label + ' ');
    const lines = doc.splitTextToSize(label + ' ' + String(text).replace(/\n+/g, ' '), W);
    const lh = 4.2;
    lines.forEach((l, i) => {
      need(lh);
      if (i === 0) { doc.setFont('helvetica', 'bold'); doc.text(label, M, y + lh * 0.8); doc.setFont('helvetica', 'normal'); doc.text(l.slice(label.length + 1), M + lw, y + lh * 0.8); }
      else { doc.setFont('helvetica', 'normal'); doc.text(l, M, y + lh * 0.8); }
      y += lh;
    });
    y += 2;
  };

  // Title banner and quote
  const bh = W * SC_BANNER.h / SC_BANNER.w;
  doc.addImage(scBannerPNG(sc), 'PNG', M, y, W, bh); y += bh + 3.5;
  if (sc.art) {
    // A missing picture should not stop the PDF.
    const art = /^data:/.test(sc.art) ? sc.art : await scToDataURL((opts.cardsBase || '') + sc.art).catch(() => null);
    if (art) {
      const p = doc.getImageProperties(art), aw = Math.min(150, 90 * p.width / p.height), ah = aw * p.height / p.width;
      doc.addImage(art, p.fileType, M + (W - aw) / 2, y, aw, ah); y += ah + 3;
    }
  }
  if (sc.tagline) para('“' + sc.tagline.replace(/^["“]|["”]$/g, '') + '”', { style: 'italic', size: 10, color: DIM, gap: 1.5 });

  // At a glance box
  const rows = scGlanceRows(sc);
  doc.setFontSize(9.5);
  const rowLines = rows.map(([k, v]) => doc.splitTextToSize(v, W - 42));
  const boxH = rowLines.reduce((a, l) => a + l.length * 4 + 1.2, 0) + 5;
  need(boxH);
  doc.setFillColor(243, 234, 214); doc.setDrawColor(216, 198, 162); doc.rect(M, y, W, boxH, 'FD');
  let by = y + 4;
  rows.forEach(([k], i) => {
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...OLIVE); doc.text(k.toUpperCase(), M + 3, by + 2.8);
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...INK);
    rowLines[i].forEach((l, li) => doc.text(l, M + 38, by + 2.8 + li * 4));
    by += rowLines[i].length * 4 + 1.2;
  });
  y += boxH + 4;

  section('Background'); para(sc.background || '');
  const hooks = sc.hooks.filter(h => h.trim());
  if (hooks.length) { section('Why is your league here?'); hooks.forEach(h => para('•  ' + h, { indent: 0 })); }

  section('Set-up');
  lead('Terrain.', sc.setup.terrain); lead('Plot points.', sc.setup.plotPoints); lead('Rewards.', sc.setup.rewards); lead('Deployment.', scDeployText(sc) + '.');

  // Map, as large as fits (new page if under 110 mm left)
  const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
  const mapPNG = await scMapPNG(sc);
  let mw = 130, mh = mw * (t.h + 3) / (t.w + 3);
  if (y + mh + 12 > BOTTOM) { if (BOTTOM - y - 12 >= 100) { mh = BOTTOM - y - 12; mw = mh * (t.w + 3) / (t.h + 3); } else newPage(); }
  section('Map');
  doc.addImage(mapPNG, 'PNG', M + (W - mw) / 2, y, mw, mh); y += mh + 2;
  para('M is the major plot point, numbers are minor plot points. Shaded edges or corners are deployment zones. Grid squares are 6".', { size: 8, color: DIM });

  section('Plot points');
  sc.plotPoints.forEach((p, i) => {
    need(12);
    const lab = scPlotLabel(sc, i);
    doc.setFillColor(...(p.kind === 'major' ? RED : [243, 207, 82])); doc.circle(M + 2.6, y + 2.4, 2.6, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...(p.kind === 'major' ? [255, 255, 255] : INK)); doc.text(lab, M + 2.6, y + 3.4, { align: 'center' });
    doc.setFontSize(10.5); doc.setTextColor(...INK);
    const head = (p.name || 'Unnamed plot point') + `  (${p.kind === 'major' ? 'major' : 'minor'}${p.tags.length ? ', ' + p.tags.join(', ').toLowerCase() : ''})`;
    doc.text(head, M + 7, y + 3.6); y += 6.5;
    if (p.text) para(p.text, { indent: 7 });
    if (p.peril) para('Peril: ' + p.peril, { indent: 7, style: 'italic', gap: 0.5 });
    if (p.challenge) para('Challenge: ' + p.challenge, { indent: 7, style: 'italic' });
    if (p.reward) para('Reward: ' + p.reward, { indent: 7, style: 'italic', color: DIM });
    y += 1;
  });

  const rules = sc.rules.filter(r => r.name || r.text);
  if (rules.length) { section('Special rules'); rules.forEach(r => { need(10); para(r.name || 'Special rule', { style: 'bold', size: 10.5, gap: 0.5 }); para(r.text); }); }

  const deck = scDeckOption(sc);
  if (deck) {
    section('Adventure Deck option'); para(SC_DECK_INTRO);
    deck.cards.forEach(x => para(`${deck.shuffled ? '' : x.plot + ': '}**${x.card.name}** (${scDeckNo(x.card.n)}). ${sgDeckLine(x.card)}`, { indent: 4, gap: 0.8 }));
    y += 1.5;
    deck.steps.forEach((t, i) => para(`${i + 1}. ${t}`, { gap: 1 }));
    if (deck.note) { y += 1; para('In this scenario', { style: 'bold', gap: 0.5 }); para(deck.note); }
  }

  section('Wrap-up'); para(sc.victory); if (sc.award) lead('Award.', sc.award);
  if (sc.notes) { section("Designer's notes"); para(sc.notes, { size: 9.5 }); }
  footer();

  // Card pages, 9 to a page with crop marks; Adventure card backs follow, mirrored.
  const cards = sc.cards.filter(c => c.png);
  if (cards.length) {
    const imgs = await Promise.all(cards.map(c => /^data:/.test(c.png) ? c.png : scToDataURL((opts.cardsBase || '') + c.png)));
    const CW = 63.5, CH = 88.9, X0 = (paper.w - CW * 3) / 2, Y0 = (paper.h - CH * 3) / 2, edge = paperMarkStart(Y0);
    const marks = () => {
      doc.setDrawColor(90); doc.setLineWidth(0.2);
      for (let i = 0; i <= 3; i++) {
        const xx = X0 + i * CW, yy = Y0 + i * CH;
        doc.line(xx, edge, xx, Y0 - 1); doc.line(xx, paper.h - edge, xx, Y0 + CH * 3 + 1);
        doc.line(4, yy, X0 - 2, yy); doc.line(paper.w - 4, yy, X0 + CW * 3 + 2, yy);
      }
    };
    const backs = {};
    const backFor = (c) => {
      const key = (c.back && c.back.kind) + ':' + (c.back && c.back.style);
      if (!backs[key] && typeof renderAdventureBack === 'function') { const cv = document.createElement('canvas'); renderAdventureBack(cv, c.back || {}); backs[key] = cv.toDataURL('image/png'); }
      return backs[key];
    };
    for (let i = 0; i < cards.length; i += 9) {
      const chunk = cards.slice(i, i + 9);
      doc.addPage(); marks();
      chunk.forEach((c, n) => doc.addImage(imgs[i + n], 'PNG', X0 + (n % 3) * CW, Y0 + Math.floor(n / 3) * CH, CW, CH, undefined, 'FAST'));
      if (chunk.some(c => c.src === 'adventure')) {
        doc.addPage(); marks();
        chunk.forEach((c, n) => { if (c.src === 'adventure' && backFor(c)) doc.addImage(backFor(c), 'PNG', X0 + (2 - (n % 3)) * CW, Y0 + Math.floor(n / 3) * CH, CW, CH, undefined, 'FAST'); });
      }
    }
  }
  return doc;
}
async function scPrint(sc, opts) {
  const doc = await scBuildPDF(sc, opts);
  doc.save(scSlug(sc.title) + '.pdf');
}

// ---------------------------------------------------------------- shared file format
function scPackage(sc, submission) {
  const out = { app: SC_APP_ID, type: 'scenario', schema: SC_FILE_SCHEMA, exportedAt: new Date().toISOString(), scenario: JSON.parse(JSON.stringify(sc)) };
  if (submission) out.submission = submission;
  return out;
}
function scUnpackage(data) {
  const raw = data && data.type === 'scenario' && data.scenario ? data.scenario : data;
  if (!raw || typeof raw !== 'object' || !('plotPoints' in raw) || !('title' in raw)) throw new Error('This file is not a Pulp Alley Workshop scenario.');
  return scNormalize(raw);
}

// ---------------------------------------------------------------- Scenario Design
const SC = { mine: [], cur: null, timer: null, sel: null, fanIndex: null };
const scRoot = (id) => document.getElementById(id);

function scStatus(msg) { const el = scRoot('sc-status'); if (el) { el.textContent = msg; } }
function scSaveSoon() {
  if (!SC.cur) return;
  scStatus('Saving…');
  clearTimeout(SC.timer);
  SC.timer = setTimeout(scSaveNow, 350);
}
async function scSaveNow() {
  clearTimeout(SC.timer);
  if (!SC.cur) return;
  SC.cur.updatedAt = Date.now();
  await saveScenario(JSON.parse(JSON.stringify(SC.cur)));
  const i = SC.mine.findIndex(s => s.id === SC.cur.id);
  if (i >= 0) SC.mine[i] = SC.cur; else SC.mine.unshift(SC.cur);
  scStatus('Saved in this browser');
  const opt = document.querySelector(`#sc-pick option[value="${SC.cur.id}"]`);
  if (opt) opt.textContent = SC.cur.title || 'Untitled scenario';
  if (typeof refreshBackupBanner === 'function') refreshBackupBanner();
}
async function scRefreshMine() {
  SC.mine = (await getAllScenarios()).map(scNormalize);
  if (SC.cur && !SC.mine.find(s => s.id === SC.cur.id)) SC.cur = null;
  if (document.getElementById('tab-scenario-design').classList.contains('active') || !SC.cur) scRenderDesign();
}

// Small form helpers bound to an object key.
function scInput(obj, key, o = {}) {
  const el = o.rows ? scH('textarea', { rows: o.rows, placeholder: o.placeholder || '', maxlength: o.max || 4000 }) : scH('input', { type: o.type || 'text', placeholder: o.placeholder || '', maxlength: o.max || 200, list: o.list });
  el.value = obj[key] == null ? '' : obj[key];
  if (o.id) el.id = o.id;
  el.addEventListener('input', () => { obj[key] = el.value; if (o.onInput) o.onInput(el.value); scSaveSoon(); });
  return el;
}
function scSelect(obj, key, options, o = {}) {
  const el = scH('select', {});
  options.forEach(([v, label]) => el.appendChild(scH('option', { value: v }, label)));
  el.value = obj[key];
  if (o.id) el.id = o.id;
  el.addEventListener('change', () => { obj[key] = el.value; if (o.onChange) o.onChange(el.value); scSaveSoon(); });
  return el;
}
let scTipN = 0;
function scField(label, control, tip, cls) {
  const id = control.id || ('scf-' + (++scTipN)); control.id = id;
  const tipId = tip ? 'tip-sc-' + scTipN : null;
  const lab = scH('label', { for: id, class: cls || null },
    scH('span', { class: 'label-line' }, label, tip ? scH('button', { type: 'button', class: 'tip-btn', 'aria-expanded': 'false', 'aria-controls': tipId, 'aria-label': 'About ' + label, title: tip }, '?') : null),
    control);
  return tip ? scH('div', { class: 'sc-field' }, lab, scH('p', { class: 'hint tip-text', id: tipId, hidden: true }, tip)) : lab;
}
// order: on narrow screens the form and the map panel merge into one
// column, and the map slots in right after the plot points.
const SC_ORDER = { 'Scenario': 1, 'Story': 2, 'At a glance': 3, 'Set-up': 4, 'Plot points': 5, 'Special rules': 7, 'Wrap-up': 8, 'Cards': 9 };
function scFieldset(title, ...kids) { return scH('fieldset', { class: 'sc-fs', style: `order:${SC_ORDER[title] || 10}` }, scH('legend', {}, title), ...kids); }

function scRenderDesign() {
  const root = scRoot('sc-design'); if (!root) return;
  root.innerHTML = '';
  const pick = scH('select', { id: 'sc-pick', 'aria-label': 'My scenarios' },
    scH('option', { value: '' }, SC.mine.length ? 'Open one of my scenarios…' : 'No saved scenarios yet'),
    SC.mine.map(s => scH('option', { value: s.id }, s.title || 'Untitled scenario')));
  if (SC.cur) pick.value = SC.cur.id;
  pick.addEventListener('change', () => { const s = SC.mine.find(x => x.id === pick.value); if (s) { SC.cur = s; SC.sel = null; scRenderDesign(); } });
  const fileIn = scH('input', { type: 'file', accept: '.json,application/json', class: 'visually-hidden', id: 'sc-import-file' });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0]; fileIn.value = ''; if (!f) return;
    try {
      const sc = scUnpackage(JSON.parse(await f.text()));
      if (SC.mine.find(s => s.id === sc.id)) sc.id = scUid();
      sc.createdAt = sc.updatedAt = Date.now();
      SC.cur = sc; await scSaveNow(); scRenderDesign(); scStatus(`Imported “${sc.title || 'Untitled scenario'}”.`);
    } catch (e) { alert(e.message); }
  });
  root.appendChild(scH('div', { class: 'panel sc-toolbar' },
    scH('h2', { class: 'ac-h' }, 'Scenario Design'),
    pick,
    scH('button', { type: 'button', class: 'btn-primary', id: 'sc-new', onclick: () => scStartNew() }, '＋ New scenario'),
    SC.cur ? scH('button', { type: 'button', class: 'btn-secondary', onclick: scDuplicate }, '⧉ Duplicate') : null,
    SC.cur ? scH('button', { type: 'button', class: 'btn-danger', onclick: scDelete }, 'Delete') : null,
    fileIn, scH('label', { for: 'sc-import-file', class: 'btn-secondary file-btn' }, '⬆ Import file'),
    scH('span', { class: 'hint', id: 'sc-status', 'aria-live': 'polite' }, '')));
  if (!SC.cur) {
    root.appendChild(scH('div', { class: 'panel sc-empty' },
      scH('h3', {}, 'Write your own scenario'),
      scH('p', {}, 'Scenario Design follows the shape of the official scenarios: background, at a glance, set-up, plot points, special rules, wrap-up and a map. It saves as you type, prints as a PDF, and can be shared with other fans.'),
      scH('div', { class: 'sc-row' },
        scH('button', { type: 'button', class: 'btn-primary', onclick: () => scStartNew() }, '＋ Start a new scenario'),
        scH('button', { type: 'button', class: 'btn-secondary', onclick: () => activateTab('scenario-guide') }, 'Read the design guide'),
        scH('button', { type: 'button', class: 'btn-secondary', onclick: () => activateTab('scenarios') }, 'See fan scenarios'))));
    return;
  }
  const sc = SC.cur;
  const form = scH('div', { class: 'sc-form' });
  const side = scH('div', { class: 'sc-side' });
  root.appendChild(scH('div', { class: 'sc-design-grid' }, form, side));
  const redrawMap = () => scRenderMapPanel(side);

  // Scenario basics
  form.appendChild(scFieldset('Scenario',
    scField('Title', scInput(sc, 'title', { placeholder: 'e.g. The Lost Cause', max: 60, id: 'sc-title' })),
    scField('Pulp quote', scInput(sc, 'tagline', { placeholder: 'A one-line hook in quotes, like a film poster', max: 160 }), 'One punchy line that sets the mood. The official scenarios open with one.'),
    scH('div', { class: 'field-row' },
      scField('Credit', scInput(sc, 'author', { placeholder: 'Your name', max: 60 })),
      scField('Version', scInput(sc, 'version', { max: 8 }), 'Start at 1.0. Raise it (1.1, 1.2) each time you change the rules after playtesting.', 'narrow')),
    scGenrePicker(sc)));

  // Story
  const hooksBox = scH('div', { class: 'sc-list' });
  const drawHooks = () => {
    hooksBox.innerHTML = '';
    sc.hooks.forEach((h, i) => {
      const inp = scH('input', { type: 'text', maxlength: 200, placeholder: i === 0 ? 'e.g. You were hired by the villain, and then betrayed' : 'Another reason to be here', 'aria-label': 'Hook ' + (i + 1) });
      inp.value = h; inp.addEventListener('input', () => { sc.hooks[i] = inp.value; scSaveSoon(); });
      hooksBox.appendChild(scH('div', { class: 'sc-list-row' }, inp, scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove hook', onclick: () => { sc.hooks.splice(i, 1); drawHooks(); scSaveSoon(); } }, '✕')));
    });
    if (sc.hooks.length < 4) hooksBox.appendChild(scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => { sc.hooks.push(''); drawHooks(); } }, '+ Add a hook'));
  };
  drawHooks();
  form.appendChild(scFieldset('Story',
    scField('Background', scInput(sc, 'background', { rows: 6, max: 3000, placeholder: 'Two or three short paragraphs: what happened, who wants what, and why the leagues meet tonight.' }), 'Leave a blank line between paragraphs. **Double stars** make bold text.'),
    scField('Why is your league here?', hooksBox, 'Two to four short backstories so any league has a reason to join in.')));

  // At a glance
  const modes = scH('div', { class: 'sc-checks' }, SC_MODES.map(m => {
    const cb = scH('input', { type: 'checkbox' }); cb.checked = sc.modes.includes(m);
    cb.addEventListener('change', () => { sc.modes = SC_MODES.filter(x => (x === m ? cb.checked : sc.modes.includes(x))); scSaveSoon(); });
    return scH('label', { class: 'checkbox-label' }, cb, m);
  }));
  form.appendChild(scFieldset('At a glance',
    scH('div', { class: 'field-row' },
      scField('Players', scInput(sc, 'players', { list: 'sc-players-list', max: 30 })),
      scField('Table', scSelect(sc, 'table', Object.entries(SC_TABLES).map(([k, v]) => [k, v.label]), { onChange: () => { scClampMap(sc); redrawMap(); } }))),
    scH('datalist', { id: 'sc-players-list' }, ['1 to 4', '2 to 4', '2', '1 or 2', '1 (solo)'].map(v => scH('option', { value: v }))),
    scField('Type', modes),
    scH('div', { class: 'field-row' },
      scField('Deployment', scSelect(sc.deployment, 'preset', Object.entries(SC_DEPLOYMENT).map(([k, v]) => [k, v.label]), { onChange: redrawMap }), 'Sides: each league within 6" of one side. Corners: within 12" of a corner. Scattered: one character at a time anywhere. Always over 6" from plot points and enemies.'),
      scField('Deployment note', scInput(sc.deployment, 'note', { placeholder: 'Optional, e.g. Attacker on the north side', max: 160 }))),
    scH('div', { class: 'field-row' },
      scField('Turn limit', scSelect(sc, 'turnLimit', SC_TURN_LIMITS.map(v => [v, v === 'None' || v === 'Special' ? v : v + ' turns'])), null, 'narrow'),
      scField('Turn note', scInput(sc, 'turnNote', { placeholder: 'Optional, e.g. 7 for Solo', max: 120 }))),
    scField('Rewards', scInput(sc, 'rewards', { max: 160 }), 'Usually 5 Reward cards. Name any special Reward cards on the plot points below.'),
    scField('Terrain set (optional)', scInput(sc, 'terrainSet', { max: 80 }), 'Name it if the table is built for one, such as Tenfold Dungeon: Cyberpunk City. It shows as a tag on the scenario.')));

  // Set-up
  form.appendChild(scFieldset('Set-up',
    scField('Terrain', scInput(sc.setup, 'terrain', { rows: 2, max: 800, placeholder: 'Where it happens and what terrain to use. Name difficult, perilous and blocking areas.' })),
    scField('Placing plot points', scInput(sc.setup, 'plotPoints', { rows: 2, max: 800 })),
    scField('Rewards set-up', scInput(sc.setup, 'rewards', { rows: 2, max: 600, placeholder: 'Optional, e.g. place the five Reward cards face up near the table' }))));

  // Plot points
  const ppBox = scH('div', { class: 'sc-list' });
  const drawPP = () => {
    ppBox.innerHTML = '';
    sc.plotPoints.forEach((p, i) => {
      const tags = scH('div', { class: 'sc-checks' }, SC_PP_TAGS.map(t => {
        const cb = scH('input', { type: 'checkbox' }); cb.checked = p.tags.includes(t.id);
        cb.addEventListener('change', () => { p.tags = SC_PP_TAGS.map(x => x.id).filter(x => (x === t.id ? cb.checked : p.tags.includes(x))); scSaveSoon(); });
        return scH('label', { class: 'checkbox-label', title: t.tip }, cb, t.id);
      }));
      const kind = scSelect(p, 'kind', [['major', 'Major'], ['minor', 'Minor']], { onChange: () => { drawPP(); redrawMap(); } });
      kind.setAttribute('aria-label', 'Plot point kind');
      ppBox.appendChild(scH('div', { class: 'sc-item' },
        scH('div', { class: 'sc-item-head' },
          scH('span', { class: 'sc-pp-badge ' + (p.kind === 'major' ? 'major' : '') }, scPlotLabel(sc, i)),
          kind,
          (() => { const n = scInput(p, 'name', { placeholder: p.kind === 'major' ? 'e.g. The Councilor' : 'e.g. The Radio', max: 60, onInput: redrawMap }); n.setAttribute('aria-label', 'Plot point name'); return n; })(),
          scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove plot point', onclick: () => { sc.plotPoints.splice(i, 1); drawPP(); redrawMap(); scSaveSoon(); } }, '✕')),
        (() => { const t = scInput(p, 'text', { rows: 2, max: 1200, placeholder: 'What it is in the story, and any rules: how to claim it, what happens when you do.' }); t.setAttribute('aria-label', 'Plot point rules'); return t; })(),
        (() => { const t = scInput(p, 'peril', { max: 200, placeholder: 'Peril: why reaching it is dangerous, e.g. The floor is giving way.' }); t.setAttribute('aria-label', 'Peril scene'); return t; })(),
        (() => { const t = scInput(p, 'challenge', { max: 200, placeholder: 'Challenge: what the character does there, e.g. Crack the safe before the guard is back.' }); t.setAttribute('aria-label', 'Challenge scene'); return t; })(),
        tags,
        (() => { const r = scInput(p, 'reward', { placeholder: 'Reward card it gives (optional)', max: 80 }); r.setAttribute('aria-label', 'Reward card'); return r; })(),
        (() => {
          const s = scH('select', { 'aria-label': 'Adventure Deck card' }, scH('option', { value: '' }, 'Adventure Deck card (optional)'), SG_DECK.map(d => scH('option', { value: d.n }, `${d.name} (${scDeckNo(d.n)}): ${sgDeckLine(d)}`)));
          s.value = p.card || ''; s.addEventListener('change', () => { if (s.value) p.card = +s.value; else delete p.card; scSaveSoon(); });
          return s;
        })()));
    });
    ppBox.appendChild(scH('div', { class: 'sc-row' },
      scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => { sc.plotPoints.push(scBlankPlotPoint('minor', sc.plotPoints.length)); scClampMap(sc); drawPP(); redrawMap(); scSaveSoon(); } }, '+ Add minor plot point'),
      sc.plotPoints.some(p => p.kind === 'major') ? null : scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => { sc.plotPoints.unshift(scBlankPlotPoint('major', 0)); drawPP(); redrawMap(); scSaveSoon(); } }, '+ Add major plot point')));
  };
  drawPP();
  form.appendChild(scFieldset('Plot points', scH('p', { class: 'hint' }, 'Usually 1 major and 4 minor. Drag them on the map to place them.'), ppBox,
    scField('Adventure Deck option', scSelect(sc.adventureDeck, 'stack', [['named', 'Each card beside its plot point'], ['shuffled', 'Shuffle the cards into one stack']]), 'Pick an Adventure Deck card on each plot point to offer the scenario with Scenario cards in place of Reward cards. Leave them blank for no option.'),
    scField('Adventure Deck note', scInput(sc.adventureDeck, 'note', { rows: 2, max: 800, placeholder: 'Optional: anything this scenario does differently with the cards.' }))));

  // Special rules
  const rulesBox = scH('div', { class: 'sc-list' });
  const std = scH('select', { 'aria-label': 'Add a standard rule' }, scH('option', { value: '' }, 'Add a common rule…'), SC_STANDARD_RULES.map((r, i) => scH('option', { value: i }, r.name)));
  std.addEventListener('change', () => { const r = SC_STANDARD_RULES[+std.value]; std.value = ''; if (!r) return; sc.rules.push({ name: r.name, text: r.text }); drawRules(); scSaveSoon(); });
  const drawRules = () => {
    rulesBox.innerHTML = '';
    sc.rules.forEach((r, i) => {
      const n = scInput(r, 'name', { placeholder: 'Rule name, e.g. Moving Plot Points', max: 60 }); n.setAttribute('aria-label', 'Rule name');
      const t = scInput(r, 'text', { rows: 3, max: 2000, placeholder: 'Exactly what happens, when, and to whom.' }); t.setAttribute('aria-label', 'Rule text');
      rulesBox.appendChild(scH('div', { class: 'sc-item' }, scH('div', { class: 'sc-item-head' }, n, scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove rule', onclick: () => { sc.rules.splice(i, 1); drawRules(); scSaveSoon(); } }, '✕')), t));
    });
    rulesBox.appendChild(scH('div', { class: 'sc-row' }, scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => { sc.rules.push({ name: '', text: '' }); drawRules(); } }, '+ Add a rule'), std));
  };
  drawRules();
  form.appendChild(scFieldset('Special rules', rulesBox));

  // Wrap-up
  form.appendChild(scFieldset('Wrap-up',
    scField('Victory', scInput(sc, 'victory', { rows: 3, max: 1200 })),
    scField('Award', scInput(sc, 'award', { placeholder: 'Optional extra prize for the winner', max: 300 }))));

  // Cards
  const cardsBox = scH('div', { class: 'sc-card-strip' });
  const drawCards = () => {
    cardsBox.innerHTML = '';
    sc.cards.forEach((c, i) => cardsBox.appendChild(scH('figure', {}, scH('img', { src: c.png, alt: c.name }), scH('figcaption', {}, c.name),
      scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove ' + c.name, onclick: () => { sc.cards.splice(i, 1); drawCards(); scSaveSoon(); } }, '✕'))));
    cardsBox.appendChild(scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => scOpenCardPicker(drawCards) }, '+ Attach cards'));
  };
  drawCards();
  form.appendChild(scFieldset('Cards', scH('p', { class: 'hint' }, 'Attach NPC cards from My Cards and Reward or Spoiler cards from your Adventure Deck. They print with the scenario. Make them first in Character Cards and Adventure Cards.'), cardsBox));

  // Notes and playtesting
  const focusBox = scH('div', { class: 'sc-list' });
  const drawFocus = () => {
    focusBox.innerHTML = '';
    sc.playtest.focus.forEach((f, i) => {
      const inp = scH('input', { type: 'text', maxlength: 200, placeholder: 'e.g. Is the Councilor too hard to reach in 6 turns?', 'aria-label': 'Question ' + (i + 1) });
      inp.value = f; inp.addEventListener('input', () => { sc.playtest.focus[i] = inp.value; scSaveSoon(); });
      focusBox.appendChild(scH('div', { class: 'sc-list-row' }, inp, scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove question', onclick: () => { sc.playtest.focus.splice(i, 1); drawFocus(); scSaveSoon(); } }, '✕')));
    });
    if (sc.playtest.focus.length < 8) focusBox.appendChild(scH('button', { type: 'button', class: 'btn-secondary sc-add', onclick: () => { sc.playtest.focus.push(''); drawFocus(); } }, '+ Add a question'));
  };
  drawFocus();
  form.appendChild(scFieldset("Designer's notes and playtesting",
    scField("Designer's notes", scInput(sc, 'notes', { rows: 3, max: 2000, placeholder: 'Advice for whoever runs it: what to announce, which choices matter, league sizes that work.' })),
    scField('What should playtesters look at?', focusBox, 'These questions go into the playtest feedback email. New scenarios count as Playtested after ' + SC_PLAYTESTS_NEEDED + ' reports.')));

  scRenderMapPanel(side);
}

// Genre chips: pick up to SC_MAX_GENRES. Players filter Fan scenarios by them.
function scGenrePicker(sc) {
  const box = scH('div', { class: 'sc-genres', role: 'group', 'aria-label': 'Genres' });
  const draw = () => {
    box.innerHTML = '';
    SC_GENRES.forEach(g => {
      const on = sc.genres.includes(g), full = !on && sc.genres.length >= SC_MAX_GENRES;
      box.appendChild(scH('button', { type: 'button', class: 'sc-genre' + (on ? ' on' : ''), 'aria-pressed': String(on), disabled: full, onclick: () => {
        sc.genres = on ? sc.genres.filter(x => x !== g) : SC_GENRES.filter(x => x === g || sc.genres.includes(x));
        draw(); scSaveSoon();
      } }, g));
    });
  };
  draw();
  return scH('div', { class: 'sc-field' },
    scH('span', { class: 'label-line sc-genre-label' }, `Genres (up to ${SC_MAX_GENRES})`, scH('button', { type: 'button', class: 'tip-btn', 'aria-expanded': 'false', 'aria-controls': 'tip-sc-genres', 'aria-label': 'About genres', title: 'Players filter Fan scenarios by genre, so pick the ones that fit the story and the terrain.' }, '?')),
    scH('p', { class: 'hint tip-text', id: 'tip-sc-genres', hidden: true }, 'Players filter Fan scenarios by genre, so pick the ones that fit the story and the terrain.'),
    box);
}

function scClampMap(sc) {
  const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
  const clamp = (o) => { o.x = Math.max(0, Math.min(t.w, o.x)); o.y = Math.max(0, Math.min(t.h, o.y)); };
  sc.plotPoints.forEach(clamp); sc.map.terrain.forEach(clamp); sc.map.extras.forEach(clamp);
}

function scRenderMapPanel(side) {
  const sc = SC.cur; if (!sc) return;
  side.innerHTML = '';
  const map = scH('div', { class: 'sc-map sc-map-edit', html: scMapSVG(sc, { editable: true, selected: SC.sel }) });
  const t = SC_TABLES[sc.table] || SC_TABLES['3x3'];
  // Dragging: plot points, terrain and markers move in half-inch steps.
  const svg = map.querySelector('svg');
  let drag = null;
  const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-drag]'); if (!g) { if (SC.sel != null) { SC.sel = null; scRenderMapPanel(side); } return; }
    const [kind, idx] = g.dataset.drag.split(':');
    const obj = kind === 'pp' ? sc.plotPoints[+idx] : kind === 'ter' ? sc.map.terrain[+idx] : sc.map.extras[+idx];
    const p = pt(e);
    drag = { g, kind, idx: +idx, obj, dx: p.x - obj.x, dy: p.y - obj.y, moved: false };
    g.setPointerCapture(e.pointerId); e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pt(e);
    const x = Math.max(0, Math.min(t.w, Math.round((p.x - drag.dx) * 2) / 2)), y = Math.max(0, Math.min(t.h, Math.round((p.y - drag.dy) * 2) / 2));
    if (x !== drag.obj.x || y !== drag.obj.y) { drag.moved = true; drag.obj.x = x; drag.obj.y = y; drag.g.setAttribute('transform', `translate(${x} ${y})`); }
  });
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.kind === 'ter' && !d.moved) SC.sel = d.idx;
    if (d.moved || d.kind === 'ter') { scSaveSoon(); scRenderMapPanel(side); }
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);

  const addTer = (shape) => { sc.map.terrain.push({ shape, kind: shape === 'circle' ? 'perilous' : 'building', label: '', x: t.w / 2, y: t.h / 2 + 6, w: shape === 'circle' ? 4 : 8, h: shape === 'circle' ? 4 : 6 }); SC.sel = sc.map.terrain.length - 1; scSaveSoon(); scRenderMapPanel(side); };
  const tools = scH('div', { class: 'sc-row sc-map-tools' },
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => addTer('rect') }, '+ Terrain'),
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => addTer('circle') }, '+ Area'),
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => { sc.map.terrain.push({ shape: 'rect', kind: 'door', label: '', x: t.w / 2, y: t.h / 2, w: 2.5, h: 1 }); SC.sel = sc.map.terrain.length - 1; scSaveSoon(); scRenderMapPanel(side); } }, '+ Door'),
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => { sc.map.extras.push({ label: 'NPC', x: t.w / 2 + 6, y: t.h / 2 }); scSaveSoon(); scRenderMapPanel(side); } }, '+ Marker'));
  let editor = null;
  if (SC.sel != null && sc.map.terrain[SC.sel]) {
    const tr = sc.map.terrain[SC.sel];
    const num = (key, label) => { const i = scH('input', { type: 'number', min: 1, max: 48, step: 0.5, value: tr[key], 'aria-label': label }); i.addEventListener('change', () => { tr[key] = Math.max(1, Math.min(48, +i.value || 1)); scSaveSoon(); scRenderMapPanel(side); }); return i; };
    const lab = scH('input', { type: 'text', maxlength: 30, placeholder: 'Label, e.g. Hangar', 'aria-label': 'Terrain label' }); lab.value = tr.label || '';
    lab.addEventListener('change', () => { tr.label = lab.value; scSaveSoon(); scRenderMapPanel(side); });
    const kind = scH('select', { 'aria-label': 'Terrain kind' }, Object.entries(SC_TERRAIN_KINDS).map(([k, v]) => scH('option', { value: k }, v.label))); kind.value = tr.kind;
    kind.addEventListener('change', () => { tr.kind = kind.value; scSaveSoon(); scRenderMapPanel(side); });
    editor = scH('div', { class: 'sc-ter-editor' },
      scH('div', { class: 'sc-row' }, lab, kind),
      scH('div', { class: 'sc-row' }, scH('span', { class: 'hint', style: 'margin:0' }, 'Size (inches)'), num('w', 'Width'), '×', num('h', 'Height'),
        scH('button', { type: 'button', class: 'btn-danger', onclick: () => { sc.map.terrain.splice(SC.sel, 1); SC.sel = null; scSaveSoon(); scRenderMapPanel(side); } }, 'Remove'),
        scH('button', { type: 'button', class: 'btn-ghost', onclick: () => { SC.sel = null; scRenderMapPanel(side); } }, 'Done')));
  }
  const extras = sc.map.extras.map((m, i) => {
    const inp = scH('input', { type: 'text', maxlength: 24, 'aria-label': 'Marker label' }); inp.value = m.label;
    inp.addEventListener('change', () => { m.label = inp.value; scSaveSoon(); scRenderMapPanel(side); });
    return scH('div', { class: 'sc-list-row' }, scH('span', { class: 'sc-diamond' }, '◆'), inp, scH('button', { type: 'button', class: 'btn-ghost sc-x', 'aria-label': 'Remove marker', onclick: () => { sc.map.extras.splice(i, 1); scSaveSoon(); scRenderMapPanel(side); } }, '✕'));
  });
  const checks = scChecks(sc);
  side.appendChild(scH('div', { class: 'panel sc-map-panel', style: 'order:6' },
    scH('div', { class: 'sc-row sc-map-head' }, scH('h3', {}, 'Map'), scH('span', { class: 'hint', style: 'margin:0' }, 'Drag to place. Tap terrain to edit it.')),
    map, tools, editor, extras.length ? scH('div', { class: 'sc-list' }, extras) : null,
    scH('div', { class: 'sc-checks-list' },
      checks.length ? scH('ul', {}, checks.map(c => scH('li', { class: c.level }, c.msg))) : scH('p', { class: 'sc-ok' }, '✓ Ready to print and share.'))));
  side.appendChild(scH('div', { class: 'panel sc-actions', style: 'order:11' },
    scH('button', { type: 'button', class: 'btn-primary', id: 'sc-pdf', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { await scSaveNow(); await scPrint(sc); } finally { b.disabled = false; } } }, '⬇ Print PDF'),
    paperSelect(),
    scH('button', { type: 'button', class: 'btn-secondary', id: 'sc-preview', onclick: () => scPreview(sc) }, '👁 Preview'),
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => scDownloadJSON(scPackage(sc), scSlug(sc.title) + '.pulp-scenario.json') }, '⬇ Export file'),
    scH('button', { type: 'button', class: 'btn-secondary', onclick: () => { SC.submitId = sc.id; activateTab('submit'); } }, '✉ Submit')));
}

async function scStartNew(seed) {
  const sc = scNewScenario();
  if (seed) Object.assign(sc, seed);
  SC.cur = sc; SC.sel = null;
  SC.mine.unshift(sc);
  activateTab('scenario-design');
  scRenderDesign();
  const t = document.getElementById('sc-title'); if (t && !isTouchScreen()) t.focus();
  await scSaveNow();
}
async function scDuplicate() {
  const copy = scNormalize(JSON.parse(JSON.stringify(SC.cur)));
  copy.id = scUid(); copy.title = (copy.title || 'Untitled scenario') + ' (copy)'; copy.createdAt = copy.updatedAt = Date.now();
  SC.cur = copy; await scSaveNow(); scRenderDesign(); scStatus('Duplicated. You are editing the copy.');
}
async function scDelete() {
  if (!SC.cur || !confirm(`Delete “${SC.cur.title || 'Untitled scenario'}”? It goes to Recently Deleted in My Cards for 30 days.`)) return;
  await trashScenario(SC.cur.id);
  SC.mine = SC.mine.filter(s => s.id !== SC.cur.id); SC.cur = null;
  if (typeof refreshTrashBadge === 'function') refreshTrashBadge();
  scRenderDesign();
}

// Preview in a full-screen overlay.
function scPreview(sc, opts = {}) {
  const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const ov = scH('div', { class: 'modal-overlay sc-preview-overlay', role: 'dialog', 'aria-label': 'Scenario preview' },
    scH('div', { class: 'modal-panel sc-preview-panel' },
      scH('div', { class: 'modal-header' }, scH('h2', {}, 'Preview'), scH('button', { type: 'button', class: 'modal-close', 'aria-label': 'Close', onclick: close }, '✕')),
      scH('div', { class: 'sc-preview-body', html: scReaderHTML(sc, opts) })));
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.addEventListener('keydown', esc);
  document.body.appendChild(ov);
  ov.querySelector('.modal-close').focus();
}

// Attach character cards (NPCs) and Adventure cards (Rewards, Spoilers).
async function scOpenCardPicker(done) {
  const sc = SC.cur;
  const [chars, adv] = await Promise.all([getAllCards(), getAllAdventure()]);
  const have = new Set(sc.cards.map(c => c.src + ':' + c.id));
  const items = [
    ...chars.filter(c => c.pngDataURL && c.formData && c.formData.cardType !== 'Associate').map(c => ({ src: 'card', id: c.id, name: c.formData.name || 'Unnamed', kind: c.formData.cardType, png: c.pngDataURL })),
    ...adv.filter(c => c.pngDataURL).map(c => ({ src: 'adventure', id: c.id, name: c.formData.title || 'Untitled', kind: c.formData.kind, png: c.pngDataURL, back: { kind: c.formData.kind, style: c.formData.style } })),
  ];
  const close = () => ov.remove();
  const list = scH('div', { class: 'sc-pick-grid' });
  if (!items.length) list.appendChild(scH('p', { class: 'library-empty' }, 'No saved cards yet. Save NPC cards in Character Cards, or Reward and Spoiler cards in Adventure Cards, then come back.'));
  const boxes = items.map(it => {
    const cb = scH('input', { type: 'checkbox' }); cb.checked = have.has(it.src + ':' + it.id);
    list.appendChild(scH('label', { class: 'sc-pick-item' }, cb, scH('img', { src: it.png, alt: '' }), scH('span', {}, it.name), scH('small', {}, it.src === 'adventure' ? 'Adventure: ' + it.kind : it.kind)));
    return [cb, it];
  });
  const ov = scH('div', { class: 'modal-overlay', role: 'dialog', 'aria-label': 'Attach cards' },
    scH('div', { class: 'modal-panel' },
      scH('div', { class: 'modal-header' }, scH('h2', {}, 'Attach cards'), scH('button', { type: 'button', class: 'modal-close', 'aria-label': 'Close', onclick: close }, '✕')),
      scH('p', { class: 'hint', style: 'padding:0 22px' }, 'Ticked cards print with the scenario. Associate cards are landscape and are left out.'),
      list,
      scH('div', { class: 'sc-row', style: 'padding:12px 22px 18px' }, scH('button', { type: 'button', class: 'btn-primary', onclick: () => {
        const keep = sc.cards.filter(c => !items.some(it => it.src === c.src && it.id === c.id));
        sc.cards = keep.concat(boxes.filter(([cb]) => cb.checked).map(([, it]) => it));
        scSaveSoon(); close(); done();
      } }, 'Attach ticked cards'))));
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.body.appendChild(ov);
}

// ---------------------------------------------------------------- Fan scenarios
async function scLoadIndex() {
  if (SC.fanIndex) return SC.fanIndex;
  const r = await fetch('scenarios/index.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('Could not load the fan scenarios list.');
  SC.fanIndex = await r.json();
  return SC.fanIndex;
}
async function scLoadFan(entry) {
  const r = await fetch('scenarios/' + entry.file, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Could not load that scenario.');
  const sc = scNormalize((await r.json()).scenario || {});
  return { sc, base: 'scenarios/' + entry.file.replace(/[^/]+$/, '') };
}
function scFanBadges(e) {
  const done = !!e.playtested;
  return scH('div', { class: 'sc-row' },
    scH('span', { class: 'sc-badge ' + (done ? 'ok' : 'todo') }, done ? 'Playtested' : 'Needs playtest'),
    e.version ? scH('span', { class: 'sc-badge grey' }, 'v' + e.version) : null,
    !done && e.feedback ? scH('span', { class: 'hint', style: 'margin:0' }, `${e.feedback} of ${SC_PLAYTESTS_NEEDED} reports`) : null);
}
// Small map for the list, drawn from the outline stored in index.json.
function scFanThumb(e) {
  if (!e.map) return '';
  const stub = scNormalize({ title: e.title, plotPoints: (e.map.plotPoints || []).map(p => ({ kind: p.kind, x: p.x, y: p.y, name: '' })),
    table: e.map.table, deployment: { preset: e.map.deployment }, map: { terrain: (e.map.terrain || []).map(t => Object.assign({}, t, { label: '' })), extras: [] } });
  return scMapSVG(stub);
}
// Player counts a free-text players value covers: "2" is [2], "2 to 4" is
// [2, 3, 4], "1 or 2" is [1, 2]. Lets the list filter by number of players.
function scPlayerCounts(text) {
  const s = String(text || '');
  const r = s.match(/(\d+)\s*(?:to|-|\u2013)\s*(\d+)/i);
  if (r) { const out = []; for (let n = +r[1]; n <= Math.min(+r[2], 12); n++) out.push(n); return out; }
  return (s.match(/\d+/g) || []).map(Number);
}
// Movie theme of a fan scenario, from index.json. Scenarios not based on a
// film are "Original", which sorts last in the filter and the index.
function scThemeOf(e) { return String((e && e.theme) || 'Original').trim() || 'Original'; }
function scThemeSort(a, b) { return (a === 'Original') - (b === 'Original') || a.localeCompare(b); }
// One card per movie theme, with its own page at #scenarios/theme/<slug>.
function scThemeSlug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function scThemeHref(t) { return '#scenarios/theme/' + scThemeSlug(t); }
async function scLoadThemes() {
  if (SC.fanThemes) return SC.fanThemes;
  // Descriptions are a nicety: without them the cards still work.
  try { const r = await fetch('scenarios/themes.json', { cache: 'no-cache' }); if (r.ok) SC.fanThemes = (await r.json()).themes || {}; } catch (e) { /* offline */ }
  return SC.fanThemes || {};
}
// Campaign scenarios first and in play order, the rest by title.
function scPlayOrder(a, b) {
  const ca = a.campaign, cb = b.campaign;
  if (!ca !== !cb) return ca ? -1 : 1;
  return (ca ? ca.name.localeCompare(cb.name) || ca.part - cb.part : 0) || a.title.localeCompare(b.title);
}
function scCampaignBadge(c) { return scH('span', { class: 'sc-badge sc-campaign' }, 'Campaign · ' + (c.label || `Part ${c.part} of ${c.of}`)); }
function scFanItem(e) {
  return scH('a', { class: 'sc-fan-item', href: '#scenarios/' + encodeURIComponent(e.id) },
    e.art ? scH('img', { class: 'sc-theme-art', src: 'scenarios/' + e.art, alt: 'Illustration for ' + e.title, loading: 'lazy' }) : null,
    scH('div', { class: 'sc-fan-thumb', html: scFanThumb(e) }),
    scH('div', { class: 'sc-fan-body' },
      scH('h3', {}, e.title),
      e.campaign ? scH('div', { class: 'sc-row' }, scCampaignBadge(e.campaign)) : null,
      e.campaign && e.campaign.note ? scH('p', { class: 'sc-fan-note' }, e.campaign.note) : null,
      scH('p', { class: 'sc-fan-meta' }, [scThemeOf(e), e.author ? 'by ' + e.author : null, e.players ? e.players + ' players' : null, e.turnLimit ? e.turnLimit : null].filter(Boolean).join(' · ')),
      e.summary ? scH('p', { class: 'sc-fan-sum' }, e.summary) : null,
      e.terrainSet ? scH('div', { class: 'sc-row' }, scH('span', { class: 'sc-badge sc-terrain' }, e.terrainSet)) : null,
      scGenresOf(e).length ? scH('div', { class: 'sc-genre-tags' }, scGenresOf(e).map(g => scH('span', { class: 'sc-chip' }, g))) : null,
      scFanBadges(e)));
}
// A movie's optional cover picture: a file path relative to scenarios/, from themes.json.
function scThemeArt(t, about) {
  return about && about.art ? scH('img', { class: 'sc-theme-art', src: 'scenarios/' + about.art, alt: 'Cover art for ' + t }) : null;
}
// The movie card and page describe the one-shots, where a movie has its own text for them.
function scOneShotBlurb(a) { return (a && (a.oneShots || a.description)) || ''; }
function scThemeCard(t, ents, about = {}) {
  const campaigns = [...new Set(ents.filter(e => e.campaign).map(e => e.campaign.name))];
  return scH('a', { class: 'sc-theme-card', href: scThemeHref(t) },
    scThemeArt(t, about),
    scH('h3', {}, t),
    scOneShotBlurb(about) ? scH('p', { class: 'sc-fan-sum' }, scOneShotBlurb(about)) : null,
    scH('div', { class: 'sc-row' },
      scH('span', { class: 'sc-badge grey' }, ents.length === 1 ? '1 scenario' : ents.length + ' scenarios'),
      campaigns.length ? scH('span', { class: 'sc-badge sc-campaign' }, campaigns.length === 1 ? 'Campaign' : campaigns.length + ' campaigns') : null));
}
function scRenderThemePage(root, idx, about, slug) {
  const back = scH('div', { class: 'sc-row sc-crumbs' }, scH('a', { class: 'btn-secondary sc-linkbtn', href: '#scenarios' }, '← All movies'));
  const theme = [...new Set((idx.entries || []).map(scThemeOf))].find(t => scThemeSlug(t) === slug);
  if (!theme) { root.append(back, scH('div', { class: 'panel' }, scH('p', {}, 'There are no scenarios under that movie.'))); return; }
  const ents = idx.entries.filter(e => scThemeOf(e) === theme).sort(scPlayOrder);
  const single = ents.filter(e => !e.campaign), campaigns = scCampaignNames(ents);
  const panel = scH('div', { class: 'panel' }, scH('h2', {}, theme), about[theme] ? scH('p', { class: 'hint' }, single.length ? scOneShotBlurb(about[theme]) : about[theme].description) : null, scThemeArt(theme, about[theme]));
  if (single.length) panel.append(scH('div', { class: 'sc-fan-list' }, single.map(scFanItem)));
  if (campaigns.length) panel.append(scH('h3', { class: 'sc-theme-sec' }, campaigns.length === 1 ? 'Campaign' : 'Campaigns'),
    scH('div', { class: 'sc-fan-list' }, campaigns.map(n => scCampaignCard(n, ents.filter(e => e.campaign), about))));
  root.append(back, panel);
}
// Campaigns have their own page (#campaigns) and one page each
// (#campaigns/<slug>). The One-shots page lists everything else.
function scCampaignHref(name) { return '#campaigns/' + scThemeSlug(name); }
// A campaign can have its own blurb and picture in themes.json
// (theme.campaigns[name]); otherwise it uses the movie's.
function scCampaignAbout(about, theme, name) {
  const t = about[theme] || {};
  return Object.assign({ description: t.description, art: t.art }, (t.campaigns || {})[name]);
}
function scCampaignNames(entries) {
  return [...new Set(entries.filter(e => e.campaign).map(e => e.campaign.name))].sort((a, b) => a.localeCompare(b));
}
function scCampaignCard(name, entries, about) {
  const parts = entries.filter(e => e.campaign && e.campaign.name === name);
  const theme = scThemeOf(parts[0]), mine = scCampaignAbout(about, theme, name);
  const singles = entries.filter(e => !e.campaign && scThemeOf(e) === theme).length;
  return scH('div', { class: 'sc-camp' },
    scH('a', { class: 'sc-theme-card sc-camp-card', href: scCampaignHref(name) },
      scThemeArt(name, mine),
      scH('h3', {}, name),
      mine.description ? scH('p', { class: 'sc-fan-sum' }, mine.description) : null,
      scH('div', { class: 'sc-row' },
        theme === name ? null : scH('span', { class: 'sc-badge grey' }, theme),
        scH('span', { class: 'sc-badge sc-campaign' }, parts.length + ' parts'))),
    singles ? scH('a', { class: 'sc-also', href: scThemeHref(theme) }, `Also: ${singles === 1 ? '1 one-shot' : singles + ' one-shots'}`) : null);
}
async function scRenderCampaigns(slug) {
  const root = scRoot('sc-camp'); if (!root) return;
  let idx, about;
  try { [idx, about] = await Promise.all([scLoadIndex(), scLoadThemes()]); } catch (e) { root.innerHTML = ''; root.appendChild(scH('p', {}, e.message)); return; }
  root.innerHTML = '';
  const entries = idx.entries || [], names = scCampaignNames(entries);
  if (!slug) {
    root.appendChild(scH('div', { class: 'panel' }, scH('h2', {}, 'Campaigns'),
      scH('p', { class: 'hint' }, 'Linked scenarios made by fans, played in order. Pick a campaign to see its parts.'),
      scH('div', { class: 'sc-fan-list' }, names.map(n => scCampaignCard(n, entries, about)))));
    return;
  }
  const back = scH('div', { class: 'sc-row sc-crumbs' }, scH('a', { class: 'btn-secondary sc-linkbtn', href: '#campaigns' }, '← All campaigns'));
  const name = names.find(n => scThemeSlug(n) === slug);
  if (!name) { root.append(back, scH('div', { class: 'panel' }, scH('p', {}, 'There is no campaign at this address.'))); return; }
  const parts = entries.filter(e => e.campaign && e.campaign.name === name).sort(scPlayOrder);
  const theme = scThemeOf(parts[0]);
  const singles = entries.filter(e => !e.campaign && scThemeOf(e) === theme).length;
  const mine = scCampaignAbout(about, theme, name);
  root.append(back, scH('div', { class: 'panel' }, scH('h2', {}, name + ' campaign'),
    mine.description ? scH('p', { class: 'hint' }, mine.description) : null,
    scThemeArt(name, mine),
    about[theme] && about[theme].guide ? scGuideCallout(theme) : null,
    scH('h3', { class: 'sc-theme-sec' }, 'In play order'),
    scH('div', { class: 'sc-fan-list' }, parts.map(scFanItem)),
    singles ? scH('p', {}, scH('a', { class: 'sc-also', href: scThemeHref(theme) }, `Also: ${theme} one-shots`)) : null));
  window.scrollTo(0, 0);
}
// A campaign's rules, when its movie has a "guide" file in themes.json, on
// their own page at #scenarios/guide/<slug>.
function scGuideHref(t) { return '#scenarios/guide/' + scThemeSlug(t); }
function scGuideCallout(t) {
  return scH('div', { class: 'cg-callout' },
    scH('p', {}, scH('strong', {}, 'New here? Read the guide first. '), 'It covers the clue deck, the order of play, scoring and what still needs testing.'),
    scH('a', { class: 'btn-primary sc-linkbtn', href: scGuideHref(t) }, 'How to play this campaign'));
}
// Guide text: escaped, then **bold** and [links](#address).
function cgText(s) {
  return scEsc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(((?:#|mailto:|https:)[^)\s]+)\)/g, '<a href="$2">$1</a>');
}
function cgBlock(b) {
  const items = (l) => l.map(t => scH('li', { html: cgText(t) }));
  if (b.p) return scH('p', { html: cgText(b.p) });
  if (b.steps) return scH('ol', { class: 'sc-steps' }, items(b.steps));
  if (b.list) return scH('ul', { class: 'sc-steps' }, items(b.list));
  if (b.table) {
    const rows = b.plain ? b.table : b.table.slice(1);
    return scH('div', { class: 'cg-table' }, scH('table', { class: 'sc-table' },
      b.plain ? null : scH('thead', {}, scH('tr', {}, b.table[0].map(t => scH('th', { scope: 'col', html: cgText(t) })))),
      scH('tbody', {}, rows.map(r => scH('tr', {}, r.map((t, i) => b.plain && !i ? scH('th', { scope: 'row', html: cgText(t) }) : scH('td', { html: cgText(t) })))))));
  }
  return null;
}
async function scRenderCampaignGuide(slug) {
  const root = scRoot('sc-fan'); if (!root) return;
  root.innerHTML = '';
  let g, theme;
  try {
    const about = await scLoadThemes();
    theme = Object.keys(about).find(t => about[t].guide && scThemeSlug(t) === slug);
    if (!theme) throw new Error('There is no campaign guide at this address.');
    const r = await fetch('scenarios/' + about[theme].guide, { cache: 'no-cache' });
    if (!r.ok) throw new Error('The guide could not be loaded right now.');
    g = await r.json();
  } catch (e) { root.replaceChildren(scH('p', {}, e.message)); return; }
  const go = (id) => { const el = document.getElementById('cg-' + id); el.scrollIntoView({ block: 'start' }); el.focus({ preventScroll: true }); };
  const sections = g.sections.map(s => {
    const body = s.blocks.map(cgBlock);
    return scH('section', { id: 'cg-' + s.id, tabindex: '-1', class: 'cg-sec' + (s.tests ? ' cg-tests' : '') }, scH('h3', {}, s.title),
      s.spoiler ? scH('details', {}, scH('summary', {}, 'Spoilers. Open this after the envelope.'), body) : body);
  });
  root.replaceChildren(
    scH('div', { class: 'sc-row sc-crumbs' }, scH('a', { class: 'btn-secondary sc-linkbtn', href: scThemeHref(theme) }, '← ' + theme)),
    scH('article', { class: 'panel cg' },
      scH('p', { class: 'cg-eye' }, 'Campaign guide'), scH('h2', {}, g.title), scH('p', { class: 'cg-intro' }, g.intro),
      scH('div', { class: 'sc-row' }, (g.links || []).map(l => scH('a', { class: (l.main ? 'btn-primary' : 'btn-secondary') + ' sc-linkbtn', href: l.href }, l.label))),
      scH('nav', { class: 'cg-nav', 'aria-label': 'In this guide' }, g.sections.map(s => scH('button', { type: 'button', onclick: () => go(s.id) }, s.title))),
      sections));
  window.scrollTo(0, 0);
}
// The Fan scenarios page: movie cards, or one movie's scenarios when a slug is given.
async function scRenderFanList(slug) {
  const root = scRoot('sc-fan'); if (!root) return;
  root.innerHTML = '';
  if (slug) {
    let idx, about;
    try { [idx, about] = await Promise.all([scLoadIndex(), scLoadThemes()]); } catch (e) { root.appendChild(scH('p', {}, e.message)); return; }
    root.innerHTML = '';
    scRenderThemePage(root, idx, about, slug);
    return;
  }
  const list = scH('div', { class: 'sc-fan-list' }, scH('p', { class: 'hint' }, 'Loading…'));
  const q = scH('input', { type: 'search', placeholder: 'Search scenarios', 'aria-label': 'Search fan scenarios', class: 'gallery-search' });
  const genre = scH('select', { 'aria-label': 'Genre' }, scH('option', { value: '' }, 'Any genre'));
  const players = scH('select', { 'aria-label': 'Players' }, scH('option', { value: '' }, 'Any number of players'));
  const mode = scH('select', { 'aria-label': 'Type' }, scH('option', { value: '' }, 'Any type'));
  const played = scH('select', { 'aria-label': 'Playtested' }, scH('option', { value: '' }, 'Played or not'), scH('option', { value: 'yes' }, 'Playtested'), scH('option', { value: 'no' }, 'Needs playtest'));
  root.appendChild(scH('div', { class: 'panel' },
    scH('div', { class: 'gallery-toolbar' }, scH('h2', {}, 'One-shot scenarios'),
      scH('div', { class: 'gallery-meta' }, q, genre, players, mode, played,
        scH('button', { type: 'button', class: 'btn-secondary', onclick: () => activateTab('scenario-design') }, '✎ Write your own'),
        scH('button', { type: 'button', class: 'btn-primary', onclick: () => activateTab('submit') }, '✉ Submit yours'))),
    scH('p', { class: 'hint' }, 'Stand-alone scenarios made by fans, credited to their designers and free to play. Pick a movie to see its scenarios, or search them all. Read one here, print it as a PDF, or copy it into Scenario Design to change it. You need the Pulp Alley Core Rules to play.'),
    list));
  let idx, about;
  try { [idx, about] = await Promise.all([scLoadIndex(), scLoadThemes()]); } catch (e) { list.innerHTML = ''; list.appendChild(scH('p', {}, e.message)); return; }
  const all = idx.entries || [];
  idx = Object.assign({}, idx, { entries: all.filter(e => !e.campaign) });
  // Movie themes in use, alphabetical, with Original last.
  const usedThemes = [...new Set((idx.entries || []).map(scThemeOf))].sort(scThemeSort);
  // Only genres that at least one fan scenario uses, so no choice leads to an empty list.
  const usedGenres = SC_GENRES.filter(g => (idx.entries || []).some(e => scGenresOf(e).includes(g)));
  usedGenres.forEach(g => genre.appendChild(scH('option', { value: g }, g)));
  if (!usedGenres.length) genre.hidden = true;
  // Same for player counts and types: only what a fan scenario offers. There are
  // no Co-op or Solo scenarios yet, so the Type filter stays hidden until at least
  // two types are in use (a one-choice filter narrows nothing).
  const usedCounts = [...new Set((idx.entries || []).flatMap(e => scPlayerCounts(e.players)))].sort((a, b) => a - b);
  usedCounts.forEach(n => players.appendChild(scH('option', { value: String(n) }, n + (n === 1 ? ' player' : ' players'))));
  if (!usedCounts.length) players.hidden = true;
  const usedModes = SC_MODES.filter(m => (idx.entries || []).some(e => (e.modes || []).includes(m)));
  usedModes.forEach(m => mode.appendChild(scH('option', { value: m }, m)));
  if (usedModes.length < 2) mode.hidden = true;
  const draw = () => {
    list.innerHTML = '';
    const term = q.value.trim().toLowerCase();
    // Nothing searched or filtered: show the movie cards.
    if (!term && !genre.value && !players.value && !mode.value && !played.value) {
      list.append(...usedThemes.map(t => {
        const camps = scCampaignNames(all.filter(e => scThemeOf(e) === t));
        return scH('div', { class: 'sc-camp' }, scThemeCard(t, idx.entries.filter(e => scThemeOf(e) === t), about[t]),
          camps.length ? scH('a', { class: 'sc-also', href: camps.length === 1 ? scCampaignHref(camps[0]) : '#campaigns' }, camps.length === 1 ? 'Also: a campaign' : `Also: ${camps.length} campaigns`) : null);
      }));
      return;
    }
    const items = (idx.entries || []).filter(e => (!genre.value || scGenresOf(e).includes(genre.value)) && (!players.value || scPlayerCounts(e.players).includes(+players.value)) && (!mode.value || (e.modes || []).includes(mode.value)) && (!played.value || (played.value === 'yes') === !!e.playtested) &&
      (!term || [e.title, scThemeOf(e), scGenresOf(e).join(' '), e.author, e.summary].join(' ').toLowerCase().includes(term)))
      .sort((x, y) => scThemeSort(scThemeOf(x), scThemeOf(y)) || scPlayOrder(x, y));
    if (!items.length) { list.appendChild(scH('p', { class: 'library-empty' }, 'No scenarios match. ', scH('a', { href: '#submit' }, 'Submit yours'), '.')); return; }
    list.append(...items.map(scFanItem));
  };
  q.addEventListener('input', draw); genre.addEventListener('change', draw); players.addEventListener('change', draw); mode.addEventListener('change', draw); played.addEventListener('change', draw);
  draw();
}
// A failure here says so on the page, never a blank one.
async function scOpenFan(id) {
  try { await scShowFan(id); } catch (err) {
    console.error(err);
    const root = scRoot('sc-fan');
    if (root) root.appendChild(scH('p', { role: 'alert' }, 'This scenario could not be shown. Reload the page. If it happens again, report this message: ' + (err && err.message || err)));
  }
}
async function scShowFan(id) {
  const root = scRoot('sc-fan'); if (!root) return;
  root.innerHTML = '';
  const status = scH('p', { class: 'hint' }, 'Loading…');
  const crumb = scH('a', { class: 'btn-secondary sc-linkbtn', href: '#scenarios' }, '← All movies');
  root.appendChild(scH('div', { class: 'sc-row sc-crumbs' }, crumb));
  root.appendChild(status);
  let e, sc, base;
  try {
    const idx = await scLoadIndex();
    e = (idx.entries || []).find(x => x.id === id); if (!e) throw new Error('That scenario is not on the list.');
    ({ sc, base } = await scLoadFan(e));
  } catch (err) { status.textContent = err.message; return; }
  status.remove();
  crumb.href = e.campaign ? scCampaignHref(e.campaign.name) : scThemeHref(scThemeOf(e));
  crumb.textContent = '← ' + (e.campaign ? e.campaign.name + ' campaign' : scThemeOf(e));
  if (history.replaceState) history.replaceState(null, '', '#scenarios/' + encodeURIComponent(id));
  sc.playtest = Object.assign({}, sc.playtest, { feedback: e.feedback || 0, status: e.playtested ? 'playtested' : 'needs', focus: e.focus || sc.playtest.focus || [] });
  if (e.version) sc.version = e.version;
  const guided = e.campaign && ((await scLoadThemes())[scThemeOf(e)] || {}).guide;
  const pdfBtn = scH('button', { type: 'button', class: 'btn-primary', id: 'sc-fan-pdf', onclick: async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await scPrint(sc, { cardsBase: base }); } catch (err) { alert(err.message); } finally { b.disabled = false; } } }, '⬇ Print PDF');
  const copyBtn = scH('button', { type: 'button', class: 'btn-secondary', id: 'sc-fan-copy', onclick: async () => {
    const copy = scNormalize(JSON.parse(JSON.stringify(sc)));
    for (const c of copy.cards) if (c.png && !/^data:/.test(c.png)) c.png = await scToDataURL(base + c.png);
    if (copy.art && !/^data:/.test(copy.art)) copy.art = await scToDataURL(base + copy.art);
    copy.id = scUid(); copy.createdAt = copy.updatedAt = Date.now(); copy.origin = { id: e.id, author: e.author || '', version: e.version || '' };
    SC.cur = copy; await scSaveNow(); SC.mine = (await getAllScenarios()).map(scNormalize); SC.cur = SC.mine.find(s => s.id === copy.id) || copy;
    activateTab('scenario-design'); scRenderDesign(); scStatus(`Copied “${copy.title}” into your scenarios.`);
  } }, '✎ Copy to Scenario Design');
  const linkBtn = scH('button', { type: 'button', class: 'btn-secondary', onclick: async () => {
    const url = location.origin + location.pathname + '#scenarios/' + encodeURIComponent(id);
    try { await navigator.clipboard.writeText(url); linkBtn.textContent = '✓ Link copied'; } catch { prompt('Copy this link:', url); }
  } }, '🔗 Copy link');
  root.appendChild(scH('div', { class: 'panel sc-credit' },
    scH('p', {}, scH('strong', {}, e.title), ' by ', e.author || 'unknown', '. ', e.license || 'Shared for free, personal use.'),
    e.campaign ? scH('p', {}, scCampaignBadge(e.campaign), ' ' + e.campaign.name + ' ', guided ? scH('a', { href: scGuideHref(scThemeOf(e)) }, 'How to play the campaign') : null) : null,
    scH('div', { class: 'sc-row' }, typeof paperSelect === 'function' ? paperSelect() : null, pdfBtn, copyBtn, linkBtn)));
  root.appendChild(scH('div', { class: 'panel sc-reader-panel', html: scReaderHTML(sc, { cardsBase: base }) }));
  root.appendChild(scPlaytestPanel(Object.assign({}, sc, { author: e.author })));
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- Submit
function scRenderSubmit() {
  const root = scRoot('sc-submit'); if (!root) return;
  root.innerHTML = '';
  const pick = scH('select', { id: 'sc-sub-pick' }, scH('option', { value: '' }, SC.mine.length ? 'Choose one of your scenarios…' : 'You have no saved scenarios yet'), SC.mine.map(s => scH('option', { value: s.id }, s.title || 'Untitled scenario')));
  if (SC.submitId) pick.value = SC.submitId;
  const name = scH('input', { type: 'text', id: 'sc-sub-name', maxlength: 60, placeholder: 'How you want to be credited' });
  const fillName = () => { const s = SC.mine.find(x => x.id === pick.value); if (s && !name.value) name.value = s.author || ''; };
  pick.addEventListener('change', fillName); fillName();
  const tested = scH('select', { id: 'sc-sub-tested' }, ['Not yet', 'Once', '2 or 3 times', 'Many times'].map(t => scH('option', {}, t)));
  const notes = scH('textarea', { rows: 3, id: 'sc-sub-notes', placeholder: 'Anything I should know', maxlength: 1500 });
  const oks = [0, 1, 2].map(() => scH('input', { type: 'checkbox' }));
  const mail = scH('a', { class: 'btn-secondary sc-linkbtn', id: 'sc-sub-mail', hidden: true }, '✉ Open an email to ' + SC_CONTACT);
  const msg = scH('p', { class: 'hint', 'aria-live': 'polite' });
  const dl = scH('button', { type: 'button', class: 'btn-primary', id: 'sc-sub-download', onclick: () => {
    const sc = SC.mine.find(x => x.id === pick.value);
    if (!sc) { msg.textContent = 'Choose a scenario first.'; return; }
    if (!name.value.trim()) { msg.textContent = 'Add the name to credit.'; return; }
    if (!oks.every(o => o.checked)) { msg.textContent = 'Please tick the three boxes.'; return; }
    const sub = { credit: name.value.trim(), playtested: tested.value, notes: notes.value.trim(), agreed: true, date: new Date().toISOString().slice(0, 10) };
    scDownloadJSON(scPackage(sc, sub), `submission-${scSlug(sc.title)}.pulp-scenario.json`);
    mail.href = `mailto:${SC_CONTACT}?subject=${encodeURIComponent('Pulp Alley scenario submission: ' + (sc.title || 'Untitled'))}&body=${encodeURIComponent(`Hi Ivan,\n\nAttached is my scenario for the Pulp Alley Workshop fan scenarios.\n\nTitle: ${sc.title || 'Untitled'}\nCredit as: ${sub.credit}\nPlaytested: ${sub.playtested}\n\nNotes: ${sub.notes || '-'}\n\n(Remember to attach the file you just downloaded.)\n`)}`;
    mail.hidden = false; msg.textContent = 'File downloaded. Now attach it to an email.';
  } }, '⬇ Download submission file');
  root.appendChild(scH('div', { class: 'panel sc-submit' },
    scH('h2', { class: 'ac-h' }, 'Submit your scenario'),
    scH('p', {}, 'Fan scenarios appear on the One-shots or Campaigns page, credited to you, for every Pulp Alley player to read, print and play. Submissions come in by email and I check each one by hand before it goes up.'),
    scH('ol', { class: 'sc-steps' },
      scH('li', {}, scH('strong', {}, 'Write it in Scenario Design. '), 'Fill in every section and place the plot points on the map. Attach any NPC or Reward cards it needs.'),
      scH('li', {}, scH('strong', {}, 'Download a submission file. '), 'The form below packs the scenario, its map and its cards into one file.'),
      scH('li', {}, scH('strong', {}, 'Email it. '), 'Attach the file to an email to ', scH('a', { href: 'mailto:' + SC_CONTACT }, SC_CONTACT), '. The email button fills in the subject and details. You still attach the file yourself.'),
      scH('li', {}, scH('strong', {}, 'Wait for the review. '), 'I read it, print it and reply if anything needs changing. Accepted scenarios start as Needs playtest and become Playtested after ' + SC_PLAYTESTS_NEEDED + ' reports.'))));
  root.appendChild(scH('div', { class: 'panel sc-submit' },
    scH('h3', {}, 'Make your submission file'),
    scField('Scenario', pick), scField('Credit me as', name), scField('How many times has it been played?', tested), scField('Notes for the reviewer', notes),
    scH('label', { class: 'checkbox-label' }, oks[0], 'This is my own work, or I have permission from everyone who made it.'),
    scH('label', { class: 'checkbox-label' }, oks[1], 'Pictures on attached cards are mine, public domain or used with permission, and the text is not copied from official books.'),
    scH('label', { class: 'checkbox-label' }, oks[2], 'I agree it can be published for free on this site with my name, and edited for layout or typos.'),
    scH('div', { class: 'sc-row' }, dl, mail), msg));
  root.appendChild(scH('div', { class: 'panel sc-submit' }, scH('h3', {}, 'Before you send'), scH('ul', {},
    scH('li', {}, 'Play it at least once. Untested scenarios are welcome and are marked Needs playtest.'),
    scH('li', {}, 'Print the PDF and read it as a stranger would: could you set it up without asking the designer anything?'),
    scH('li', {}, 'Write rules in the game\'s own terms: plot point, peril, challenge, Director, Recovery.'),
    scH('li', {}, 'Keep the email under 20 MB. Card pictures make the file bigger.'))));
}

// ---------------------------------------------------------------- Guide
function scRollSpark() {
  const r = (a) => a[Math.floor(Math.random() * a.length)];
  return { place: r(SC_SPARKS.place), prize: r(SC_SPARKS.prize), opposition: r(SC_SPARKS.opposition), complication: r(SC_SPARKS.complication), twist: r(SC_SPARKS.twist) };
}
// Icons for the design guide. Each is a 24 x 24 line drawing.
const SC_GI = {
  title: '<path d="M4 6h16M12 6v13M9 19h6"/>', story: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  glance: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6M16 5a3.5 3.5 0 0 1 0 7M18 14c2 1 3 3 4 6"/>',
  setup: '<path d="M3 20h18M5 20l3-9 3 9M13 20v-7h6v7M13 13l3-4 3 4"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>', key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4M21 12v3"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 8 4s4 1 4 3c0-2 3-5 4-3s-1 3-4 3"/>', scene: '<path d="M3 9h18v11H3zM3 9l2-5 4 1-2 4M9 5l5 1-2 3M14 6l5 1-1 2"/>',
  ruler: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 1-2 0-5 1-8z"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>', dead: '<path d="M4 12h12M11 7l5 5-5 5M20 5v14"/>',
  card: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 9a2 2 0 1 1 2 3v1M12 16h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  star: '<path d="M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z"/>', rules: '<path d="M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5"/>',
};
const SC_RULE_ICON = { 'Non-Player Characters': 'people', Reinforcements: 'people', 'No-Drop': 'pin', Wandering: 'move', Bound: 'pin', 'Common Cause': 'people', 'Low Visibility': 'glance', 'On the Edge': 'ruler', Exhaustion: 'dead', Bystanders: 'move', Horror: 'fire', 'Search sites': 'glance', 'Locked objective': 'key', 'Late arrival': 'clock', 'Carry it out': 'gift', 'Stealth and alarm': 'ban', 'Closing wall': 'fire', 'Changing gloves': 'ban', 'Spoiler or twist': 'bolt' };
const scGi = (k) => `<svg class="sc-gi" viewBox="0 0 24 24" aria-hidden="true">${SC_GI[k]}</svg>`;
const scTiles = (items, cls) => `<ul class="sc-tiles${cls ? ' ' + cls : ''}">` + items.map(([k, t, d]) => `<li>${scGi(k)}<div><strong>${t}</strong><span>${d}</span></div></li>`).join('') + '</ul>';
// A small picture of a 3' x 3' table (36 units) with its deployment zones.
function scZoneSVG(kind) {
  const zone = {
    sides: '<path d="M0 0h36v6H0zM0 30h36v6H0zM0 6h6v24H0zM30 6h6v24h-6z"/>',
    corners: '<path d="M0 0h12A12 12 0 0 1 0 12zM36 0v12A12 12 0 0 1 24 0zM36 36H24a12 12 0 0 1 12-12zM0 36V24a12 12 0 0 1 12 12z"/>',
    scattered: '<circle cx="8" cy="11" r="3.500"/><circle cx="25" cy="7" r="3.500"/><circle cx="14" cy="27" r="3.500"/><circle cx="29" cy="24" r="3.500"/>',
    special: '<path d="M0 0h36v8H0z"/><circle cx="18" cy="24" r="7"/>',
  }[kind];
  return `<svg class="sc-zone" viewBox="-1 -1 38 38" aria-hidden="true"><rect class="t" width="36" height="36"/><g class="z">${zone}</g><circle class="m" cx="18" cy="18" r="2.500"/></svg>`;
}
function scRenderGuide() {
  const root = scRoot('sc-guide'); if (!root) return;
  root.innerHTML = '';
  const sparkOut = scH('div', { class: 'sc-spark', 'aria-live': 'polite' });
  let spark = null;
  const roll = () => {
    spark = scRollSpark();
    sparkOut.innerHTML = `<p><strong>Where:</strong> ${scEsc(spark.place)}</p><p><strong>The prize:</strong> ${scEsc(spark.prize)}</p><p><strong>Standing in the way:</strong> ${scEsc(spark.opposition)}</p><p><strong>Complication:</strong> ${scEsc(spark.complication)}</p><p><strong>Twist:</strong> ${scEsc(spark.twist)}</p>`;
  };
  roll();
  const sec = (id, icon, title, html) => scH('section', { class: 'panel sc-guide-sec', id }, scH('h3', { class: 'sc-gh', html: scGi(icon) + `<span>${title}</span>` }), scH('div', { html }));
  const rulesTiles = scTiles(SC_STANDARD_RULES.map(r => [SC_RULE_ICON[r.name] || 'rules', scEsc(r.name), `${scEsc(r.summary)} <em>${scEsc(r.ref)}</em>`]), 'compact');
  const parts = [['g-parts', 'rules', 'The parts'], ['g-pp', 'pin', 'Plot points'], ['g-shape', 'target', 'Shape and pressure'], ['g-deploy', 'map', 'Deployment and turns'], ['g-twist', 'bolt', 'Twists'], ['g-npc', 'people', 'NPCs'], ['g-rules', 'card', 'Common rules'], ['g-test', 'dice', 'Playtesting'], ['g-spark', 'fire', 'Spark generator']];
  root.appendChild(scH('div', { class: 'panel' }, scH('h2', { class: 'ac-h' }, 'Scenario design guide'),
    scH('p', {}, 'How the official scenarios are built, and how to make yours play well. The rules themselves are in the Pulp Alley Core Rules and the Scenarios book; this page points to them.'),
    scH('nav', { class: 'sc-guide-nav' }, parts.map(([id, k, t]) => scH('button', { type: 'button', class: 'btn-secondary', html: scGi(k) + `<span>${t}</span>`, 'data-g': id, onclick: () => scGuideShow(id) })))));
  root.appendChild(sec('g-parts', 'rules', 'The parts of a scenario',
    '<p>Almost every official scenario has these parts, in this order. Scenario Design follows it.</p>' + scTiles([
      ['title', 'Title and a pulp quote', 'One line that sells the mood.'],
      ['story', 'Background', 'What happened, who wants what, why tonight. 2 or 3 short paragraphs.'],
      ['glance', 'At a glance', 'Players, type, plot points, deployment, turn limit, rewards, special rule names.'],
      ['people', 'Why is your league here?', '2 to 4 hooks so any league fits.'],
      ['setup', 'Set-up', 'Terrain theme, where plot points go, how rewards are laid out.'],
      ['pin', 'Plot points and special rules', 'One entry per plot point, then what makes this scenario different.'],
      ['cup', 'Wrap-up', 'How it is won, and any award.'],
      ['map', 'Map and cards', "A 3' × 3' map with zones and plot points, plus NPC and Reward cards."]], 'numbered')));
  root.appendChild(sec('g-pp', 'pin', 'Plot points with teeth',
    '<p>Make each one worth fighting over, and make it change the game when claimed.</p>' + scTiles([
      ['move', 'A story and a rule', '"The Guide wanders 1d8" each turn" gives a plot point you chase.'],
      ['key', 'Minor ones matter', 'A key, clue or shortcut toward the major one: rush or prepare?'],
      ['gift', 'Reward cards', 'A named Reward per plot point makes each feel different.'],
      ['scene', 'Two short scenes', 'Peril: why reaching it is dangerous. Challenge: what you do there. Vary the danger and never name a skill, because the cards decide the test.'],
      ['ruler', 'Space them out', 'Usually over 6" from the table sides and each other. The map warns you.']])));
  root.appendChild(sec('g-shape', 'target', 'Shape and pressure',
    '<p>One headline idea: a way to win, one squeeze, one moment of change.</p>' + scTiles([
      ['target', 'Objective', 'A race, a locked or late major, a search, a prize to carry off, a position to hold.'],
      ['fire', 'Pressure', 'NPCs, a spreading hazard, moving plot points or an alarm. One is usually enough.'],
      ['bolt', 'Change', 'A turn number, a card, or something a player does.'],
      ['ban', 'Take something away', 'No shooting until turn 3, or no running indoors.'],
      ['dead', 'Cover the dead end', 'Say what happens if nobody gets the prize.']])));
  root.appendChild(sec('g-deploy', 'map', 'Deployment and turn limits',
    '<ul class="sc-zones">' + [['sides', 'Sides (6")', 'A straight race to the middle.'], ['corners', 'Corners (12")', 'Stretches the table, suits four leagues.'], ['scattered', 'Scattered', 'An ambush, or a party where everyone is inside.'], ['special', 'Special', 'Attacker and defender. Draw the zones on the map.']]
      .map(([k, t, d]) => `<li>${scZoneSVG(k)}<strong>${t}</strong><span>${d}</span></li>`).join('') + '</ul>' +
    '<div class="sc-turns">' + [1, 2, 3, 4, 5, 6, 7].map(n => `<span class="${n === 6 ? 'norm' : ''}">${n}</span>`).join('') + '</div>' +
    '<p>6 turns is the norm. 7 for a sprawling table or many plot points, 4 or 5 for a tense set piece. Tell players up front.</p>'));
  root.appendChild(sec('g-twist', 'bolt', 'Twists',
    '<p>Pick one kind and write exactly what happens.</p>' + scTiles([
      ['card', 'Spoiler cards', 'Hidden in the Reward stack (Red Herring, It\'s a Trap, Unexpected Twist). Core Rules, Spoilers.'],
      ['clock', 'Timed or triggered events', 'A special rule: "At the end of turn 3 the bridge collapses." Announce it a turn early.']]) +
    '<p>"There is a betrayal" is not a rule. "When the Councilor is claimed, Common Cause ends" is.</p>'));
  root.appendChild(sec('g-npc', 'people', 'NPCs and bystanders', scTiles([
      ['target', 'Non-player characters', 'Hostile to everyone, activate after all player characters, attack the nearest one and never play cards (Scenarios p. 85). Say where they appear, how they move and whether they come back.'],
      ['move', 'Bystanders', 'Wander 1d8" and can be recruited with a challenge (Scenarios p. 84).']]) +
    '<p>Make NPC cards in Character Cards and attach them to the scenario so they print with it.</p>'));
  root.appendChild(sec('g-rules', 'card', 'Common special rules', '<p>Add any of these in Scenario Design with "Add a common rule", then edit the text.</p>' + rulesTiles));
  root.appendChild(sec('g-test', 'dice', 'Playtesting', scTiles([
      ['dice', 'Play it solo first', 'Most problems show up in the first game.'],
      ['pen', 'Write your questions', 'Add them under "What should playtesters look at?". They go into the feedback email.'],
      ['glance', 'Watch for', 'A plot point nobody goes for, a rule people keep asking about, games decided by turn 3.'],
      ['star', 'Raise the version', 'Each time you change rules. ' + SC_PLAYTESTS_NEEDED + ' reports make a fan scenario Playtested.']], 'numbered')));
  root.appendChild(scH('section', { class: 'panel sc-guide-sec', id: 'g-spark' }, scH('h3', { class: 'sc-gh', html: scGi('fire') + '<span>Spark generator</span>' }),
    scH('p', {}, 'Stuck for an idea? Roll a spark and build from it. Want a whole scenario to start from? Try the ', scH('a', { href: '#scenario-gen' }, 'Scenario Generator'), '.'), sparkOut,
    scH('div', { class: 'sc-row' },
      scH('button', { type: 'button', class: 'btn-secondary', id: 'sc-spark-roll', onclick: roll }, '🎲 Roll again'),
      scH('button', { type: 'button', class: 'btn-primary', id: 'sc-spark-use', onclick: () => scStartNew({
        background: `In ${spark.place}, the leagues race for ${spark.prize}. Standing in the way: ${spark.opposition}.\n\nComplication: ${spark.complication}.\n\nTwist: ${spark.twist}.`,
      }) }, 'Start a scenario from this'))));
  scGuideLayout();
}

// The guide shows one section at a time.
function scGuideShow(id, stay) {
  const root = scRoot('sc-guide');
  root.querySelectorAll('.sc-guide-sec').forEach(x => { x.hidden = x.id !== id; });
  root.querySelectorAll('.sc-guide-nav button').forEach(b => { if (b.dataset.g === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  if (!stay) root.querySelector('.sc-guide-nav').scrollIntoView({ block: 'nearest' });
}
// Move the contents list beside the text and add Previous and Next to each section.
function scGuideLayout() {
  const root = scRoot('sc-guide');
  const nav = root.querySelector('.sc-guide-nav');
  root.insertBefore(nav, root.children[1]);
  const secs = [...root.querySelectorAll('.sc-guide-sec')];
  const names = [...nav.querySelectorAll('button')].map(b => b.textContent);
  const step = (i, label, cls) => scH('button', { type: 'button', class: 'btn-secondary ' + cls, onclick: () => { scGuideShow(secs[i].id, true); root.querySelector('.sc-guide-sec:not([hidden])').scrollIntoView({ block: 'start' }); } }, label);
  secs.forEach((x, i) => x.appendChild(scH('div', { class: 'sc-guide-steps' },
    i > 0 ? step(i - 1, '\u2190 ' + names[i - 1], 'prev') : null,
    i < secs.length - 1 ? step(i + 1, names[i + 1] + ' \u2192', 'next') : null)));
  scGuideShow(secs[0].id, true);
}

// ---------------------------------------------------------------- wiring
document.addEventListener('tabchange', (e) => {
  if (e.detail === 'scenario-design') scRenderDesign();
  if (e.detail === 'scenarios' && !/^#scenarios\/./.test(location.hash)) scRenderFanList();
  if (e.detail === 'campaigns' && !/^#campaigns\/./.test(location.hash)) scRenderCampaigns();
  if (e.detail === 'submit') scRenderSubmit();
  if (e.detail === 'scenario-guide' && !scRoot('sc-guide').childElementCount) scRenderGuide();
});
// Saved scenarios load from browser storage, which can be slow or never answer
// (seen in Safari). Only the pages that list them wait for it.
const scMineReady = (async () => {
  try { SC.mine = (await getAllScenarios()).map(scNormalize); } catch (e) { SC.mine = []; }
})();
// After every script on the page has run.
document.addEventListener('DOMContentLoaded', () => {
  if (/^#\/?(scenario-design|submit)\b/.test(location.hash)) scMineReady.then(routeFromHash);
  else routeFromHash();
});
