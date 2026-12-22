// rulesIndex.js
// Rules Index tab: searchable table of keywords -> book + printed page.
// Data lives in rulesIndexData.js (RULES_INDEX, RULES_INDEX_BOOKS). Core Rules
// keywords that the free Quickstart also explains get an expandable panel with
// that text (rulesIndexQuickstart.js, RULES_QUICKSTART).

(function () {
  const body = document.getElementById('ri-body');
  if (!body || typeof RULES_INDEX === 'undefined') return;
  const searchEl = document.getElementById('ri-search');
  const bookEl = document.getElementById('ri-book');
  const typeEl = document.getElementById('ri-type');
  const countEl = document.getElementById('ri-count');
  const qsOnlyEl = document.getElementById('ri-qs-only');
  const lettersEl = document.getElementById('ri-letters');
  let letter = '';   // '' = all keywords, otherwise 'A'..'Z' or '#' (starts with a digit)
  const emptyEl = document.getElementById('ri-empty');

  // Lowercase, drop apostrophes, turn every other non-alphanumeric run into one space.
  function norm(s) {
    return String(s).toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const BOOK_ORDER = ['core', 'ggv', 'vice'];
  const BOOK_SHORT = { core: 'Core', ggv: 'GG&amp;V', vice: 'Vice Alley' };
  const QS = (typeof RULES_QUICKSTART !== 'undefined') ? RULES_QUICKSTART : {};
  // Only Core Rules rows carry Quickstart text, so the Core page is always
  // there to send the reader to the full rule.
  const qsOf = r => (r.book === 'core' && QS[r.term]) || null;
  const rowKey = r => `${r.book}|${r.type}|${r.term}`;
  const expanded = new Set();
  const rows = RULES_INDEX.map(r => ({
    r,
    qs: qsOf(r),
    term: norm(r.term),
    hay: norm([r.term, r.alt, r.section, r.type, RULES_INDEX_BOOKS[r.book]].join(' '))
  }));

  Object.keys(RULES_INDEX_BOOKS).forEach(k => {
    const o = document.createElement('option');
    o.value = k; o.textContent = RULES_INDEX_BOOKS[k];
    bookEl.appendChild(o);
  });
  Array.from(new Set(RULES_INDEX.map(r => r.type))).sort().forEach(t => {
    const o = document.createElement('option');
    o.value = t; o.textContent = t;
    typeEl.appendChild(o);
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // Highlight query tokens inside the keyword text itself.
  function highlight(text, tokens) {
    if (!tokens.length) return escapeHtml(text);
    const lower = text.toLowerCase();
    const marks = new Array(text.length).fill(false);
    tokens.forEach(tok => {
      const re = tok.split('').map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join("['\u2019\\-\\s&]*");
      let m; const rx = new RegExp(re, 'g');
      while ((m = rx.exec(lower)) && m[0].length) {
        for (let i = m.index; i < m.index + m[0].length; i++) marks[i] = true;
      }
    });
    let out = '', open = false;
    for (let i = 0; i < text.length; i++) {
      if (marks[i] && !open) { out += '<mark>'; open = true; }
      if (!marks[i] && open) { out += '</mark>'; open = false; }
      out += escapeHtml(text[i]);
    }
    return out + (open ? '</mark>' : '');
  }

  // Lower score ranks first.
  function score(row, tokens, q) {
    if (!tokens.length) return 0;
    if (row.term === q) return 0;
    if (row.term.startsWith(q)) return 1;
    if (tokens.every(t => row.term.split(' ').some(w => w.startsWith(t)))) return 2;
    if (tokens.every(t => row.term.includes(t))) return 3;
    return 4;
  }

  const groupOf = term => {
    const c = term.charAt(0).toUpperCase();
    return c >= 'A' && c <= 'Z' ? c : '#';
  };

  // The A to Z bar. Counts follow the book, type and Quickstart filters (not the
  // search box), and a letter with nothing under it is disabled.
  function renderLetters(pool) {
    const counts = {};
    pool.forEach(x => { const g = groupOf(x.r.term); counts[g] = (counts[g] || 0) + 1; });
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    if (counts['#']) letters.unshift('#');
    lettersEl.innerHTML =
      `<button type="button" class="ri-letter ri-letter-all${letter ? '' : ' active'}" data-letter="" aria-pressed="${!letter}">All</button>` +
      letters.map(l => {
        const n = counts[l] || 0;
        return `<button type="button" class="ri-letter${letter === l ? ' active' : ''}" data-letter="${l}" aria-pressed="${letter === l}"` +
          `${n === 0 && letter !== l ? ' disabled' : ''} title="${n} keyword${n === 1 ? '' : 's'}">${l}</button>`;
      }).join('');
  }

  function pagesText(pages) {
    return (pages.length > 1 ? 'pp. ' : 'p. ') + pages.join(', ');
  }

  function blocksHtml(blocks) {
    return blocks.map(b => {
      if (typeof b === 'string') return `<p>${escapeHtml(b)}</p>`;
      if (Array.isArray(b)) return '<ul>' + b.map(i => `<li>${escapeHtml(i)}</li>`).join('') + '</ul>';
      if (b.ol) return '<ol>' + b.ol.map(i => `<li>${escapeHtml(i)}</li>`).join('') + '</ol>';
      if (b.h) return `<h4>${escapeHtml(b.h)}</h4>`;
      return '';
    }).join('');
  }

  function detailHtml(r, qs) {
    const core = `Core Rules ${pagesText([r.page].concat(r.also || []))}`;
    return `<tr class="ri-detail" data-book="${r.book}"><td colspan="4"><div class="ri-qs">` +
      `<div class="ri-qs-head"><strong>${escapeHtml(r.term)}</strong> in the Quickstart, ${pagesText(qs.qs)}. ` +
      `Full rules: <strong>${escapeHtml(core)}</strong>.</div>` +
      `<div class="ri-qs-body">${blocksHtml(qs.text)}</div></div></td></tr>`;
  }

  function render() {
    const qsOnly = qsOnlyEl && qsOnlyEl.checked;
    const q = norm(searchEl.value);
    const tokens = q ? q.split(' ') : [];
    const book = bookEl.value, type = typeEl.value;
    const pool = rows.filter(x => (!book || x.r.book === book) && (!type || x.r.type === type) && (!qsOnly || x.qs));
    renderLetters(pool);
    let hits = pool.filter(x =>
      (!letter || groupOf(x.r.term) === letter) &&
      tokens.every(t => x.hay.includes(t))
    );
    hits = hits
      .map(x => ({ x, s: score(x, tokens, q) }))
      .sort((a, b) =>
        a.s - b.s ||
        (a.s > 0 && a.s < 4 ? a.x.term.length - b.x.term.length : 0) ||
        a.x.r.term.localeCompare(b.x.r.term, 'en', { sensitivity: 'base' }) ||
        BOOK_ORDER.indexOf(a.x.r.book) - BOOK_ORDER.indexOf(b.x.r.book))
      .map(h => h.x.r);

    const qsCount = rows.filter(x => x.qs).length;
    const qsOf2 = new Map(rows.map(x => [x.r, x.qs]));
    body.innerHTML = hits.map(r => {
      const qs = qsOf2.get(r);
      const open = !!qs && expanded.has(rowKey(r));
      const qsBtn = qs
        ? `<button type="button" class="ri-qs-btn" data-key="${escapeHtml(rowKey(r))}" aria-expanded="${open}">Quickstart text</button>`
        : '';
      const also = r.also && r.also.length ? `<span class="ri-also">also p. ${r.also.join(', ')}</span>` : '';
      return `<tr data-book="${r.book}"${qs ? ' data-qs="1"' : ''}><td><span class="ri-term">${highlight(r.term, tokens)}</span>` +
        `<span class="ri-type-tag">${escapeHtml(r.type)}</span>${qsBtn}</td>` +
        `<td><span class="ri-book-full">${escapeHtml(RULES_INDEX_BOOKS[r.book])}</span><span class="ri-book-short">${BOOK_SHORT[r.book]}</span></td>` +
        `<td class="ri-page">p. <strong>${r.page}</strong>${also}</td>` +
        `<td class="ri-section">${escapeHtml(r.section)}</td></tr>` + (open ? detailHtml(r, qs) : '');
    }).join('');
    countEl.textContent = `Showing ${hits.length} of ${rows.length} keywords` +
      (letter ? ` starting with ${letter === '#' ? 'a number' : letter}` : '') + `. ${qsCount} have Quickstart text.`;
    emptyEl.style.display = hits.length ? 'none' : '';
  }

  body.addEventListener('click', (e) => {
    const btn = e.target.closest('.ri-qs-btn');
    if (!btn) return;
    const key = btn.dataset.key;
    if (expanded.has(key)) expanded.delete(key); else expanded.add(key);
    render();
    const again = Array.from(body.querySelectorAll('.ri-qs-btn')).find(b => b.dataset.key === key);
    if (again) again.focus();
  });
  if (qsOnlyEl) qsOnlyEl.addEventListener('change', render);
  // Picking a letter replaces any search, and starting a search goes back to
  // all letters, so the two never fight over the list.
  lettersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.ri-letter');
    if (!btn || btn.disabled) return;
    letter = btn.dataset.letter;
    searchEl.value = '';
    render();
    const again = lettersEl.querySelector(`.ri-letter[data-letter="${letter}"]`);
    if (again) again.focus({ preventScroll: true });
    // Bring the letters and the first keyword into view if the page was scrolled away.
    const top = lettersEl.getBoundingClientRect().top;
    if (top < 60 || top > window.innerHeight * 0.5) lettersEl.scrollIntoView({ block: 'start' });
  });
  searchEl.addEventListener('input', () => {
    if (letter && searchEl.value.trim()) letter = '';
    render();
  });
  bookEl.addEventListener('change', render);
  const topBtn = document.getElementById('ri-top');
  const showTop = () => { topBtn.hidden = !(window.scrollY > 700 && document.querySelector('#tab-rules-index.active')); };
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', showTop, { passive: true });
  document.addEventListener('tabchange', showTop);
  typeEl.addEventListener('change', render);
  render();
})();
