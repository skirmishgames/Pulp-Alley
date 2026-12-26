// learn.js: the Learn To Play page. Teaches the free Pulp Alley Quickstart
// Rules in our own words, with small things to try in each section.
// Practice challenges and the sample turn are made up for teaching; they are
// not Fortune cards.
(function () {
  const root = document.getElementById('lp-root');
  if (!root) return;
  const tab = document.getElementById('tab-learn');

  const PDF = 'https://www.pulpalley.com/products/f001-q-dc-pulp-alley-quickstart-free-download';
  const HOWTO = 'https://www.youtube.com/playlist?list=PL5sjn64oN6aZVaJaq6b_300NyBQ3B0cZP';
  const SOLO = 'https://www.youtube.com/playlist?list=PL5sjn64oN6abKZMTFrvBISJUGaMPAmyFO';

  // Small DOM helper. "html" sets innerHTML (only our own fixed text goes there).
  function h(tag, attrs, ...kids) {
    const el = document.createElementNS(/^(svg|rect|circle|line|g|text)$/.test(tag) ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== null && v !== false) el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return el;
  }
  const btn = (label, onclick, extra) => h('button', { type: 'button', class: 'lp-btn', onclick, ...extra }, label);
  const html = (s, cls) => h('div', { html: s, class: cls || null });
  const d = (sides) => 1 + Math.floor(Math.random() * sides);
  const roll = (n, sides) => Array.from({ length: Math.max(0, n) }, () => d(sides));
  const hits = (dice) => dice.filter(v => v >= 4).length;
  const die = (v, sides, attrs) => h(attrs && attrs.onclick ? 'button' : 'span', { class: 'lp-die s' + sides + (v >= 4 ? ' hit' : ''), ...(attrs && attrs.onclick ? { type: 'button' } : {}), 'aria-label': `d${sides} rolled ${v}${v >= 4 ? ', success' : ''}`, ...attrs }, String(v), h('small', {}, 'd' + sides));
  const box = (title, ...kids) => h('div', { class: 'lp-box' }, h('h4', {}, title), ...kids);
  const select = (label, options, onchange) => {
    const s = h('select', { onchange }, options.map(([v, t]) => h('option', { value: v }, t)));
    return { el: h('label', {}, label, s), s };
  };

  // ---------------- Drawings (all our own) ----------------
  // 24 x 24 line icons, stroked in the current colour.
  const ICONS = {
    intro: '<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5L15 20.5 9 18 3 20.5zM9 3.5V18M15 6v14.5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
    turn: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 2.5V7h-4.5M6 21.5V17h4.5"/>',
    move: '<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2.5V21M11 15l1.5-6.5L8 10v3M12.5 8.5l3 3.5h3.5M3 8h3M2 12h3"/>',
    fight: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    perils: '<path d="M12 3l10 17.5H2zM12 10v4.5M12 17.5h.01"/>',
    plots: '<path d="M5 22V3M5 4h12l-2.5 4L17 12H5"/>',
    first: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6"/>',
    health: '<path d="M12 20.5S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.5 2.5C20.5 15 12 20.5 12 20.5z"/>',
    brawl: '<path d="M4 20l5-5M6.5 12.5l5 5M9 15L20 4v-.5h-3L6.5 14"/>',
    shoot: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    dodge: '<path d="M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6z"/>',
    might: '<path d="M2 9v6M5 7v10M19 7v10M22 9v6M5 12h14"/>',
    finesse: '<path d="M20 4C11 4 6 9 6 16l-3 5M6 16c6 0 11-3 14-12M9 13h6"/>',
    cunning: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    shift: '<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    hand: '<rect x="3" y="7" width="10" height="14" rx="1.5"/><path d="M9 5l9.5 2.5-3 12"/>',
    door: '<path d="M5 21V4h11v17M3 21h18M13 12h.01"/>',
    block: '<path d="M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>'
  };
  const icon = (name, cls) => {
    const s = h('svg', { class: 'lp-ic' + (cls ? ' ' + cls : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    s.innerHTML = ICONS[name];
    return s;
  };
  // A row of picture tiles: [icon, heading, text]
  const tiles = (list, cls) => h('ul', { class: 'lp-tiles' + (cls ? ' ' + cls : '') }, list.map(([ic, title, text]) =>
    h('li', {}, icon(ic), h('div', {}, h('strong', {}, title), h('span', {}, text)))));
  // A diagram from our own SVG markup, with a caption for screen readers.
  const draw_ = (viewBox, label, inner, cls) => {
    const s = h('svg', { class: 'lp-art' + (cls ? ' ' + cls : ''), viewBox, role: 'img', 'aria-label': label });
    s.innerHTML = inner;
    return h('figure', { class: 'lp-fig' }, s, h('figcaption', {}, label));
  };
  // A little game figure on its base: "a" is your side (gold), "b" the enemy.
  const man = (x, y, side) => `<g transform="translate(${x} ${y})"><ellipse class="base ${side}" cx="0" cy="0" rx="15" ry="5"/><circle class="body ${side}" cx="0" cy="-34" r="7"/><path class="body ${side}" d="M-10 -2 L-7 -24 Q0 -29 7 -24 L10 -2 L3 -2 L0 -13 L-3 -2 Z"/></g>`;
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = (d) => `${x2 - 9 * Math.cos(a + d)} ${y2 - 9 * Math.sin(a + d)}`;
    return `<path class="line" d="M${x1} ${y1}L${x2} ${y2}M${p(.5)}L${x2} ${y2}L${p(-.5)}"/>`;
  };

  const ART = {
    cycle: () => {
      const node = (x, ic, label) => `<g transform="translate(${x} 0)"><circle class="node" cx="40" cy="40" r="30"/><g class="ico" transform="translate(22 22) scale(1.5)">${ICONS[ic]}</g><text x="40" y="90">${label}</text></g>`;
      return draw_('0 0 440 122', 'A turn: draw, direct, act, recover. Direct and act repeat until nobody is ready.',
        node(0, 'hand', 'Draw') + node(120, 'turn', 'Direct') + node(240, 'move', 'Act') + node(360, 'health', 'Recover') +
        arrow(76, 40, 124, 40) + arrow(196, 40, 244, 40) + arrow(316, 40, 364, 40) +
        '<path class="line dash" d="M280 96 Q280 118 220 118 Q160 118 160 100"/>' + arrow(160, 108, 160, 96));
    },
    fights: () => draw_('0 0 440 110', 'Shootout: fight at a distance. Brawl: fight in contact.',
      man(30, 80, 'a') + man(180, 80, 'b') + '<path class="line dash" d="M46 52H164"/>' + arrow(150, 52, 166, 52) + arrow(60, 52, 44, 52) + '<text x="105" y="104">Shootout</text>' +
      man(320, 80, 'a') + man(350, 80, 'b') + '<path class="burst" d="M335 8l5 11 12-5-5 12 11 5-12 4 3 12-10-8-8 9 0-13-12-1 10-8-7-10 11 4z"/><text x="335" y="104">Brawl</text>'),
    move: () => draw_('0 0 440 92', 'Up to 6 inches: free. Over 6 and up to 12 inches: no action and -1 Shoot.',
      '<rect class="ok" x="20" y="34" width="200" height="18"/><rect class="warn" x="220" y="34" width="200" height="18"/>' +
      [0, 6, 12].map((v, i) => `<path class="line" d="M${20 + i * 200} 28v30"/><text x="${20 + i * 200}" y="76">${v}"</text>`).join('') +
      '<text x="120" y="22">Fight or act</text><text x="320" y="22">Fight only, -1 Shoot</text>'),
    block: () => {
      const sq = (x, y, v, cls) => `<rect class="${cls}" x="${x}" y="${y}" width="34" height="34" rx="6"/><text class="num" x="${x + 17}" y="${y + 23}">${v}</text>`;
      return draw_('0 0 440 120', 'Blocking: spend your 6 to cancel their 5. Your 8 is left and scores one hit.',
        '<text x="50" y="28">You</text><text x="50" y="100">Enemy</text>' + sq(110, 6, 6, 'gone') + sq(160, 6, 8, 'hit') + sq(110, 78, 5, 'gone') + sq(160, 78, 2, 'miss') +
        '<path class="line" d="M127 44v30M119 53l16 12M135 53l-16 12"/>' + arrow(204, 23, 260, 23) + '<text x="320" y="28">1 hit</text>');
    },
    attempt: () => {
      const card = (x, ic, label) => `<g transform="translate(${x} 0)"><rect class="node" x="0" y="6" width="90" height="70" rx="8"/><g class="ico" transform="translate(27 23) scale(1.5)">${ICONS[ic]}</g><text x="45" y="96">${label}</text></g>`;
      return draw_('0 0 440 104', 'Attempting a plot point: beat the peril, then the challenge, then take a reward.',
        card(10, 'perils', '1. Peril') + card(175, 'plots', '2. Challenge') + card(340, 'first', 'Reward') + arrow(108, 41, 167, 41) + arrow(273, 41, 332, 41));
    },
    score: () => draw_('0 0 440 116', 'The major plot point is worth 3 victory points. Each of the four minor ones is worth 1.',
      '<circle class="major" cx="60" cy="50" r="34"/><text class="num onmajor" x="60" y="57">3</text><text x="60" y="108">Major</text>' +
      [170, 240, 310, 380].map(x => `<circle class="minor" cx="${x}" cy="50" r="22"/><text class="num onminor" x="${x}" y="57">1</text>`).join('') + '<text x="275" y="108">Minor</text>')
  };

  // ---------------- The two Quickstart leagues ----------------
  const DICE_TYPES = [6, 8, 10, 12];
  const P = (name, role, health, brawl, shoot, dodge, might, finesse, cunning, notes) =>
    ({ name, role, health, brawl, shoot, dodge, might, finesse, cunning, notes });
  const SKY = [
    P('Raven', 'Leader', 10, '2d8', '4d10', '4d10', '2d8', '3d10', '3d10', ['Trick: once per turn, discard a card for +1 to Shoot or Finesse.', 'Agile: +1 Dodge die (already counted).', 'Marksman: +1 Shoot die (already counted).']),
    P('Number-Two', 'Sidekick', 8, '3d8', '4d8', '3d8', '2d6', '2d6', '2d6', ['Quick-Shot: once per turn, shift Shoot down for +2 Shoot against a close enemy.', 'Marksman: +1 Shoot die (already counted).']),
    P('Twenty-One', 'Ally', 6, '2d6', '2d6', '2d6', '1d6', '1d6', '1d6', ['Agile: +1 Dodge die (already counted).'])
  ];
  const PHANTOMS = [
    P('Phantom Ace', 'Leader', 10, '4d10', '4d10', '2d8', '3d10', '3d10', '2d8', []),
    P('Gauge', 'Sidekick', 8, '3d8', '2d6', '3d8', '2d6', '2d6', '4d8', []),
    P('Roswell', 'Sidekick', 8, '5d8', null, '4d8', '3d8', '2d6', '2d6', [])
  ];
  const SKILL_HELP = {
    brawl: 'Brawl: hand-to-hand and armed close combat.',
    shoot: 'Shoot: fighting an enemy at a distance.',
    dodge: 'Dodge: avoiding harm, from an enemy or a peril.',
    might: 'Might: strength and willpower. Used for many challenges.',
    finesse: 'Finesse: agility of body and mind. Used for many challenges.',
    cunning: 'Cunning: knowledge and understanding. Used for many challenges.'
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // An injured character cannot roll bigger dice than their current Health.
  const pool = (c, skill, health) => {
    if (!c[skill]) return null;
    const [n, sides] = c[skill].split('d').map(Number);
    return { n, sides: Math.min(sides, health || c.health) };
  };

  // ---------------- Sections ----------------
  function secIntro() {
    const turn = ['Draw: every player draws a Fortune card (three on turn 1).',
      'Direct: the Director picks which player activates next.',
      'Act: that player moves one character, then may fight or do an action.',
      'Repeat Direct and Act until nobody is ready.',
      'Recover: injured characters try to get better. Then the next turn starts.'];
    const list = h('ol', { class: 'lp-stepper' }, turn.map(t => h('li', {}, t)));
    let i = -1;
    return [
      html(`<p>You run a league: usually 3 to 6 characters such as a Leader, a Sidekick and some Allies. You race the other leagues to claim plot points in a story, and you fight them when they get in the way. It plays with 1 to 4 players: solo, versus or co-op.</p>
        <p>You need dice (d6, d8, d10 and d12, five or six of each per player), a Fortune deck, a league roster, a tape measure in inches, miniatures, terrain and a 3' x 3' space. Any figures from 15mm to 54mm work.</p>`, 'm-new'),
      html(`<ul><li>No action points. Each character activates once a turn: move, then fight or act.</li>
        <li>No turn-by-turn initiative roll. The Director chooses who goes next, and the role changes hands through play.</li>
        <li>Fights are simultaneous. The defender shoots or swings back.</li>
        <li>One target number for everything: 4+.</li>
        <li>You win on plot points. Wiping out the other side is not the goal.</li></ul>`, 'm-other'),
      html(`<p>Draw, then Direct and Act until nobody is ready, then Recover. 4+ is a success. Major plot point 3 VP, minor 1 VP.</p>`, 'm-remind'),
      tiles([['plots', 'Grab', 'Claim plot points'], ['fight', 'Fight', 'Stop rivals who get in the way'], ['first', 'Win', 'Most victory points']], 'm-new'),
      ART.cycle(),
      box('The shape of a turn', list, h('div', { class: 'lp-row' }, btn('Walk me through it', () => {
        i = (i + 1) % turn.length;
        [...list.children].forEach((li, n) => n === i ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'));
      })))
    ];
  }

  function secDice() {
    // Free roller
    const tray = h('div', { class: 'lp-dice' }), out = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    const n = select('How many dice', [1, 2, 3, 4, 5, 6].map(x => [x, x]));
    const s = select('Dice type', DICE_TYPES.map(x => [x, 'd' + x]));
    n.s.value = 4; s.s.value = 10;
    const go = () => {
      const r = roll(+n.s.value, +s.s.value);
      tray.replaceChildren(...r.map(v => die(v, +s.s.value)));
      out.textContent = `${hits(r)} success${hits(r) === 1 ? '' : 'es'}.`;
    };
    // Character card
    const card = h('div', {});
    function showCard(c) {
      const info = h('p', { class: 'lp-out', 'aria-live': 'polite' }, 'Tap a skill or Health to see what it does.');
      card.replaceChildren(
        h('p', {}, h('strong', {}, `${c.name}, ${c.role}`)),
        h('div', { class: 'lp-stats' },
          btn([icon('health'), h('span', {}, 'Health'), h('b', {}, 'd' + c.health)], () => info.textContent = `Health d${c.health}: the die you roll to shrug off hits. It steps down when you are injured.`),
          Object.keys(SKILL_HELP).map(k => btn([icon(k), h('span', {}, cap(k)), h('b', {}, c[k])], () => {
            info.textContent = `${SKILL_HELP[k]} ${c.name} rolls ${c[k]}.`;
            const p = pool(c, k); n.s.value = p.n; s.s.value = p.sides; go();
          }))),
        info, h('ul', {}, c.notes.map(t => h('li', { class: 'lp-small' }, t))));
    }
    const who = select('Character', SKY.map((c, i) => [i, c.name]), () => showCard(SKY[+who.s.value]));
    showCard(SKY[0]);
    return [
      html(`<div class="lp-rule">Every die that rolls 4 or higher is one success. No modifier ever changes that.</div>`),
      html(`<p>A skill such as 3d10 means roll three ten-sided dice. Bigger dice succeed more often. Modifiers change what you pick up:</p>
`, 'm-new'),
      tiles([['plus', 'Bonus or penalty', 'Add or remove dice. No dice left: no roll.'], ['shift', 'Shift up or down', 'Change die type. d12 is the top; below d6 you cannot roll.'], ['turn', 'Re-roll', 'One die, once. Keep the new result.']], 'm-new'),
      html(`<p>Each profile has six skill pools, a Health die and abilities. Bonuses add dice, shifts change die type (d6 to d12), and you never re-roll the same die twice.</p>`, 'm-other'),
      html(`<p>4+ succeeds. Bonus or penalty changes dice count. Shift changes die type. One re-roll per die.</p>`, 'm-remind'),
      box('Read a character card (tap a skill to roll it)', who.el, card),
      box('Dice roller', h('div', { class: 'lp-row' }, n.el, s.el, btn('Roll', go)), tray, out)
    ];
  }

  function secTurn() {
    // A scripted sample turn showing who is ready and who is Director.
    const sky = ['Raven', 'Number-Two', 'Twenty-One'], pha = ['Phantom Ace', 'Gauge', 'Roswell'];
    const script = [
      [0, null, 'Setup: a d6 high roll makes the Sky Pirates the Director. Everyone is ready.'],
      [0, 'Raven', 'The Director may pick themselves. Raven activates.'],
      [0, 'Gauge', 'The Sky Pirates still direct, so they pick the Phantoms. The Phantoms choose Gauge.'],
      [0, 'Number-Two', 'Gauge did nothing to take the role, so the Sky Pirates still direct. They pick themselves: Number-Two shoots, but nobody is injured. No change.'],
      [1, 'Phantom Ace', 'The Sky Pirates pick the Phantoms. Phantom Ace injures Twenty-One and takes no injury. That is a clear win: the Phantoms become Director.'],
      [1, 'Roswell', 'The Phantoms now direct. They pick themselves and send Roswell.'],
      [0, 'Twenty-One', 'Only one ready character is left. Twenty-One grabs a plot point and draws a reward, which makes the Sky Pirates Director.'],
      [0, null, 'Nobody is ready. Go to the end of the turn and roll Recovery.']
    ];
    let i = 0;
    const done = new Set();
    const teams = h('div', { class: 'lp-cols' }), say = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    function draw() {
      const [dir, , text] = script[i];
      done.clear();
      script.slice(0, i + 1).forEach(s => s[1] && done.add(s[1]));
      teams.replaceChildren(...[['Sky Pirates', sky], ['Phantom Agents', pha]].map(([name, list], t) =>
        h('div', { class: 'lp-team' + (t === dir ? ' dir' : '') },
          h('strong', {}, name + (t === dir ? ' (Director)' : '')), h('br', {}),
          list.map(c => h('span', { class: done.has(c) ? 'done' : null }, c)))));
      say.textContent = `${i + 1}/${script.length}. ${text}`;
    }
    draw();
    return [
      html(`<p>The <strong>Director</strong> has the initiative. They pick a player (themselves included) who still has a ready character. That player chooses which character goes.</p>
        <p>You take over as Director in two main ways: <strong>clearly win a fight</strong> (injure your enemy without being injured), or <strong>take a reward card</strong>.</p>
        <p><strong>Fortune cards:</strong> draw three on turn 1 and one each turn after. The top of a card is an effect you can play; the bottom is a challenge. Keep your hand private. A discard is your choice unless the effect says random.</p>`, 'm-new'),
      html(`<p>Alternating activation, except the Director decides who is next, so you can go twice or make your opponent move first. Cards in hand give you interrupts.</p>`, 'm-other'),
      html(`<p>Activate: card effects, automatic effects, fight if engaged, move, then attack or action. Director changes on a clear win or a reward.</p>`, 'm-remind'),
      box('A sample turn', teams, say, h('div', { class: 'lp-row' },
        btn('Back', () => { i = Math.max(0, i - 1); draw(); }),
        btn('Next', () => { i = Math.min(script.length - 1, i + 1); draw(); }),
        btn('Start again', () => { i = 0; draw(); })))
    ];
  }

  function secMove() {
    // Table is in inches: 18" x 18" corner of a board. Drag the figure from START.
    const START = { x: 3, y: 15 };
    const ZONES = [{ kind: 'perilous', x: 2, y: 5, w: 5, h: 4, fill: 'var(--perilous-f)' }, { kind: 'difficult', x: 8, y: 11, w: 3, h: 6, fill: 'var(--difficult-f)' }];
    const svg = h('svg', { class: 'lp-table lp-move', viewBox: '0 0 18 18', tabindex: 0, role: 'application', 'aria-label': 'Movement practice table. Drag the figure, or use the arrow keys.' });
    const ring = (r, label) => [h('circle', { cx: START.x, cy: START.y, r, fill: 'none', stroke: 'var(--text-dim)', 'stroke-width': .1, 'stroke-dasharray': '.4 .3' }), h('text', { x: START.x + r - .9, y: START.y + 1 }, label)];
    const path = h('line', { x1: START.x, y1: START.y, x2: START.x, y2: START.y, stroke: 'var(--text)', 'stroke-width': .8, opacity: .25, 'stroke-linecap': 'round' });
    const fig = h('circle', { class: 'fig', cx: START.x, cy: START.y, r: .6 });
    svg.append(...ZONES.flatMap(z => [h('rect', { x: z.x, y: z.y, width: z.w, height: z.h, fill: z.fill }), h('text', { x: z.x + .2, y: z.y + 1.4 }, z.kind)]),
      ...ring(6, '6"'), ...ring(12, '12"'), path, h('text', { x: START.x - 1.2, y: START.y + 1.8 }, 'START'), fig);
    const say = h('p', { class: 'lp-out', 'aria-live': 'polite' }, 'Drag the gold figure.');
    let pos = { ...START };
    // Does the straight path (base width included) touch the zone?
    const touches = (z, b) => {
      for (let t = 0; t <= 1; t += .02) {
        const x = START.x + (b.x - START.x) * t, y = START.y + (b.y - START.y) * t;
        if (Math.hypot(x - Math.max(z.x, Math.min(x, z.x + z.w)), y - Math.max(z.y, Math.min(y, z.y + z.h))) <= .4) return true;
      }
      return false;
    };
    function place(x, y) {
      x = Math.max(.6, Math.min(17.4, x)); y = Math.max(.6, Math.min(17.4, y));
      let dist = Math.hypot(x - START.x, y - START.y);
      if (dist > 12) { x = START.x + (x - START.x) * 12 / dist; y = START.y + (y - START.y) * 12 / dist; dist = 12; }
      pos = { x, y };
      fig.setAttribute('cx', x); fig.setAttribute('cy', y); path.setAttribute('x2', x); path.setAttribute('y2', y);
      const per = touches(ZONES[0], pos), dif = touches(ZONES[1], pos), run = dist > 6;
      const t = [`${dist.toFixed(1)}".`];
      if (per && run) t.push('Not allowed: a path that touches a perilous area cannot go over 6".');
      else {
        if (per) t.push('You touch a perilous area, so you encounter a peril.');
        if (run) t.push('Over 6": no action this activation, and -1 Shoot.');
        if (dif && run) t.push('Running through difficult ground: you encounter a peril.');
        if (dif && !run) t.push('Difficult ground is safe at 6" or less.');
        if (!per && !run) t.push('No limits: you can still fight or do an action.');
      }
      say.textContent = t.join(' ');
    }
    const fromEvent = (e) => {
      const r = svg.getBoundingClientRect();
      place((e.clientX - r.left) / r.width * 18, (e.clientY - r.top) / r.height * 18);
    };
    let dragging = false;
    svg.addEventListener('pointerdown', (e) => { dragging = true; svg.setPointerCapture(e.pointerId); fromEvent(e); });
    svg.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    svg.addEventListener('pointerup', () => { dragging = false; });
    svg.addEventListener('pointercancel', () => { dragging = false; });
    svg.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) { e.preventDefault(); place(pos.x + k[0], pos.y + k[1]); }
    });
    return [
      html(`<p>You may move up to 12" before you attack or act. Moving up to 6" costs nothing. Opening a door or readying a weapon is part of the move.</p>
`, 'm-new'),
      ART.move(),
      tiles([['move', 'Over 6"', 'No action this activation, and -1 Shoot.'], ['perils', 'Perilous areas', 'Moving or activating in one means a peril. No going over 6".'],
        ['shift', 'Difficult areas', 'A peril only if you also move over 6".'], ['fight', 'Enemies', 'Stay 1" away unless rushing into contact. Pass through friends only.'],
        ['ban', 'Engaged', 'In contact with an enemy, you cannot simply walk off.'], ['door', 'Climb and leap', 'In perilous ground: 6" up or down, 3" across.']], 'm-new'),
      html(`<p>Move 12". Past 6" you lose your action. No zone of control beyond base contact, but your path must stay 1" from enemies you are not charging. A rush needs no line of sight and normally goes to the nearest enemy by the shortest path.</p>`, 'm-other'),
      html(`<p>12" max. Over 6": no action, -1 Shoot. Perilous: no running, peril on contact. Difficult: peril only when running.</p>`, 'm-remind'),
      box('Try a move', svg, say)
    ];
  }

  function secFight() {
    const who = select('Your Sky Pirate', SKY.map((c, i) => [i, c.name]), reset);
    const foe = select('Target', PHANTOMS.map((c, i) => [i, c.name]), reset);
    const kind = select('Kind of fight', [['shoot', 'Shootout (at a distance)'], ['brawl', 'Brawl (in contact)']], () => { fillSkills(); setup(); });
    const skill = select('Your skill', [], () => {});
    const range = select('Range', [[1, 'Within 6" (+1 Shoot)'], [0, '6" to 24"'], [-1, 'Over 24" (-1 Shoot)']]);
    range.s.value = 0;
    const running = h('input', { type: 'checkbox' });
    const runLabel = h('label', { class: 'lp-check' }, running, 'I moved over 6" first (-1 Shoot)');
    const status = h('div', { class: 'lp-cols' }), board = h('div', {}), say = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    let me, them, fights;
    function fillSkills() {
      const k = kind.s.value;
      skill.s.replaceChildren(h('option', { value: k }, cap(k) + ' (attack)'), h('option', { value: 'dodge' }, 'Dodge'));
      range.el.hidden = runLabel.hidden = k !== 'shoot';
    }
    function reset() {
      me = { c: SKY[+who.s.value] }; them = { c: PHANTOMS[+foe.s.value] };
      me.health = me.c.health; them.health = them.c.health; fights = 0;
      setup();
    }
    function ladder(f) {
      const steps = DICE_TYPES.filter(x => x <= f.c.health);
      return h('div', { class: 'lp-team' }, h('strong', {}, f.c.name), h('div', { class: 'lp-health' },
        h('span', { class: f.health === 0 ? 'on' : null }, 'Down'), steps.map(x => h('span', { class: f.health === x ? 'on' : null }, 'd' + x))),
        h('div', { class: 'lp-small' }, f.health === 0 ? 'Down' : f.health < f.c.health ? 'Injured: no die bigger than d' + f.health : 'Healthy'));
    }
    function setup() {
      status.replaceChildren(ladder(me), ladder(them));
      const down = me.health === 0 || them.health === 0;
      board.replaceChildren(h('div', { class: 'lp-row' },
        down ? btn('End of turn: roll Recovery', recover) : btn('Roll the fight', fight),
        btn('Reset', reset)));
      if (!down) say.textContent = fights ? `Another fight this turn takes -${fights} to Shoot and Brawl.` : 'Pick your options and roll.';
    }
    // The defender picks whichever skill should give more successes.
    function defenderSkill(k) {
      const a = pool(them.c, k, them.health), b = pool(them.c, 'dodge', them.health);
      const avg = (p) => p ? p.n * (p.sides - 3) / p.sides : -1;
      return avg(a) >= avg(b) ? k : 'dodge';
    }
    function side(f, sk, mine) {
      const p = pool(f.c, sk, f.health);
      let n = p.n, mods = [];
      const mod = (v, why) => { if (v) { n += v; mods.push(`${v > 0 ? '+' : ''}${v} ${why}`); } };
      // Phantom Ace is a Veteran: no multiple fights penalty in shootouts.
      if (sk !== 'dodge' && !(sk === 'shoot' && f.c.name === 'Phantom Ace')) mod(-fights, 'multiple fights');
      if (sk === 'shoot') { mod(+range.s.value, 'range'); if (mine && running.checked) mod(-1, 'moved fast'); }
      return { f, sk, sides: p.sides, mods, dice: roll(n, p.sides).map(v => ({ v, gone: false })) };
    }
    function fight() {
      const k = kind.s.value;
      const A = side(me, skill.s.value, true), D = side(them, defenderSkill(k), false);
      const youBlock = D.sk !== 'dodge';
      say.textContent = `${me.c.name} uses ${cap(A.sk)}. ${them.c.name} answers with ${cap(D.sk)}. ` + (youBlock ? 'You control blocking.' : 'They dodged, so they control blocking.');
      // Block: cancel one of your successes to cancel an enemy success of equal or lower value.
      const pairFor = (blocker, target) => blocker.dice.filter(x => !x.gone && x.v >= 4 && x.v >= target.v).sort((a, b) => a.v - b.v)[0];
      const block = (blocker, target) => { const m = pairFor(blocker, target); if (m) { m.gone = target.gone = true; } return !!m; };
      // Worth blocking if our die cannot hurt them (Dodge), or for the computer, to stop a hit.
      const auto = (blocker, other) => other.dice.filter(x => !x.gone && x.v >= 4).sort((a, b) => b.v - a.v).forEach(t => block(blocker, t));
      if (!youBlock) auto(D, A);
      function show(final) {
        const row = (S, other, canClick) => h('div', {},
          h('strong', {}, `${S.f.c.name}: ${cap(S.sk)}`),
          S.mods.length ? h('div', { class: 'lp-small' }, S.mods.join(', ')) : null,
          h('div', { class: 'lp-dice' }, S.dice.length ? S.dice.map(x => die(x.v, S.sides, canClick && !final && !x.gone && x.v >= 4 && pairFor(other, x)
            ? { onclick: () => { block(other, x); show(false); }, title: 'Block this success' }
            : { class: 'lp-die s' + S.sides + (x.v >= 4 ? ' hit' : '') + (x.gone ? ' gone' : '') })) : 'No dice'));
        board.replaceChildren(row(A, D, false), row(D, A, youBlock),
          final ? null : h('div', { class: 'lp-box' }, h('p', {}, youBlock
            ? 'Tap an enemy success to block it. It costs one of your successes of equal or higher value. Blocking is optional.'
            : 'The defender has used their blocks.'),
            btn('Apply hits', () => resolve(A, D))));
      }
      show(false);
    }
    function healthCheck(f, n) {
      if (!n || f.health === 0) return `${f.c.name} takes no hits.`;
      const r = roll(n, f.health), sides = f.health, ok = hits(r) >= n;
      if (!ok) f.health = f.health === 6 ? 0 : f.health - 2;
      return `${f.c.name} takes ${n} hit${n > 1 ? 's' : ''} and rolls ${n}d${sides} (${r.join(', ')}): ${ok ? 'passes, no injury' : f.health ? 'fails, drops to d' + f.health : 'fails and is down'}.`;
    }
    function resolve(A, D) {
      const score = (S) => S.sk === 'dodge' ? 0 : S.dice.filter(x => !x.gone && x.v >= 4).length;
      const onThem = score(A), onMe = score(D), before = [me.health, them.health];
      const lines = [healthCheck(them, onThem), healthCheck(me, onMe)];
      const iHurt = them.health !== before[1], theyHurt = me.health !== before[0];
      if (iHurt && !theyHurt) lines.push('Clear win: you become the Director.');
      else if (theyHurt && !iHurt) lines.push('Clear win for them: they become the Director.');
      else lines.push('No clear winner, so the Director does not change.');
      if (A.sk === 'dodge' && !onMe) lines.push('You dodged and took no hits, so you may move 1" away.');
      fights++;
      setup();
      say.textContent = lines.join(' ');
    }
    function recover() {
      const lines = [];
      for (const f of [me, them]) {
        if (f.health >= f.c.health) continue;
        const v = d(6), wasDown = f.health === 0;
        if (v >= 4) { f.health = wasDown ? 6 : f.health + 2; lines.push(`${f.c.name} rolls ${v}: ${wasDown ? 'back up at d6' : 'recovers to d' + f.health}.`); }
        else if (wasDown) { lines.push(`${f.c.name} rolls ${v}: knocked out and removed. Press Reset to fight again.`); f.out = true; }
        else lines.push(`${f.c.name} rolls ${v}: no change.`);
      }
      fights = 0; setup();
      if (me.out || them.out) board.replaceChildren(h('div', { class: 'lp-row' }, btn('Reset', reset)));
      say.textContent = lines.join(' ');
    }
    fillSkills(); reset();
    return [
      html(`<p>A fight starts when you shoot at an enemy (<strong>shootout</strong>), move into one, or activate already touching one (<strong>brawl</strong>). Both sides are at risk.</p>
`, 'm-new'),
      ART.fights(),
      tiles([['hand', '1. Declare', 'Attack skill or Dodge, attacker first.'], ['plus', '2. Modify', 'Apply bonuses, penalties and shifts.'], ['dice', '3. Roll', 'Both sides. Each 4+ succeeds.'],
        ['block', '4. Block', 'One side only: the attacker, unless the defender dodged.'], ['health', '5. Hits', 'Each success left is a hit. Dodge never hits.']], 'm-new numbered'),
      ART.block(),
      html(`        <p><strong>Hits:</strong> roll one Health die per hit. All of them must be 4+, or your Health drops one step. Below d6 you are down.</p>
        <p><strong>Shooting:</strong> you must normally pick the nearest unengaged enemy, in range and in sight. After any fight, the attacker's activation ends.</p>`, 'm-new'),
      html(`<p>Opposed, simultaneous pools. Instead of a save against each hit, one Health check rolls as many dice as hits and all must pass. One side may spend its own successes to cancel the other's, die for die, with a die of equal or higher value.</p>`, 'm-other'),
      html(`<p>Declare, modify, roll, block, apply hits. Close +1 Shoot, over 24" -1, moved over 6" -1, each earlier fight this turn -1.</p>`, 'm-remind'),
      box('Fight practice', h('div', { class: 'lp-cols' }, who.el, foe.el, kind.el, skill.el, range.el, runLabel), status, say, board,
        h('p', { class: 'lp-small' }, 'Practice version: Fortune cards and once-per-turn abilities are left out.'))
    ];
  }

  function secPerils() {
    const CHALLENGES = [{ skills: ['finesse', 'cunning'], n: 1 }, { skills: ['might'], n: 1 }, { skills: ['might', 'finesse'], n: 2 }, { skills: ['cunning'], n: 2 }];
    const pick = () => CHALLENGES[d(CHALLENGES.length) - 1];
    const text = (c) => `${c.n} success${c.n > 1 ? 'es' : ''} with ${c.skills.map(cap).join(' or ')}`;
    const who = select('Who attempts the plot point', SKY.map((c, i) => [i, c.name]), () => reset());
    const area = h('div', {}), say = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    let health, goal, saved;
    const me = () => SKY[+who.s.value];
    function reset() { health = me().health; goal = null; saved = 0; say.textContent = ''; peril(); }
    function choose(ch, dodge, then) {
      const opts = ch.skills.concat(dodge ? ['dodge'] : []);
      return h('div', { class: 'lp-row' }, opts.map(k => {
        const p = pool(me(), k, health);
        return btn(`Roll ${cap(k)} (${p.n}d${p.sides})`, () => then(k, roll(p.n, p.sides), p.sides));
      }));
    }
    const dice = (r, sides) => h('div', { class: 'lp-dice' }, r.map(v => die(v, sides)));
    function peril() {
      const ch = pick();
      area.replaceChildren(h('p', {}, h('strong', {}, 'Step 1, the peril: '), text(ch) + '.'), choose(ch, true, (k, r, s) => {
        const ok = hits(r) >= ch.n;
        const next = [dice(r, s)];
        if (ok && k !== 'dodge') { say.textContent = 'Passed. On to the plot point.'; next.push(btn('Continue', plot)); }
        else if (ok) { say.textContent = 'Dodged: no hits, but your activation ends.'; next.push(btn('Next activation', peril)); }
        else {
          const hr = roll(ch.n, health), pass = hits(hr) >= ch.n;
          if (!pass) health = health === 6 ? 0 : health - 2;
          say.textContent = `Failed. You take ${ch.n} hit${ch.n > 1 ? 's' : ''} (Health roll ${hr.join(', ')}): ${pass ? 'no injury' : health ? 'you drop to d' + health : 'you are down'}. Your activation ends.`;
          next.push(health ? btn('Next activation', peril) : btn('Start again', reset));
        }
        area.replaceChildren(...next);
      }));
    }
    function plot() {
      goal = goal || pick();
      say.textContent = saved ? `You have ${saved} success${saved > 1 ? 'es' : ''} banked from earlier.` : '';
      area.replaceChildren(h('p', {}, h('strong', {}, 'Step 2, the plot point: '), text(goal) + '.'), choose(goal, false, (k, r, s) => {
        saved += hits(r);
        const won = saved >= goal.n;
        say.textContent = won ? 'Plot point claimed. Take a reward card, and you are now the Director.'
          : `Not yet: ${saved} of ${goal.n}. No hits for failing here. The challenge stays and your successes carry over, but the next attempt starts with a new peril.`;
        area.replaceChildren(dice(r, s), won ? btn('Start again', reset) : btn('Try again next turn', peril));
      }));
    }
    reset();
    return [
      html(`<p>Anything dangerous that is not a fight is a <strong>peril</strong>. You flip the top card of the deck: its lower half names the skills and how many successes you need. Fail and you take that many hits and your activation ends. You may roll Dodge instead, but then your activation ends even if you pass.</p>
        <p><strong>Actions</strong> (such as attempting a plot point) are one per turn, never while engaged or after moving over 6", and they end your activation. A full action also means no move.</p>
        <p><strong>Health:</strong> d12, d10, d8, d6, then down. While injured, no skill die can be bigger than your Health die. At the end of each turn, each injured character rolls a d6: 4+ recovers one step. A down character who fails is knocked out.</p>`, 'm-new'),
      html(`<p>Hazards are resolved by drawing a challenge card, so there are no terrain charts. Failed objective tests bank their successes for you or a friend.</p>`, 'm-other'),
      html(`<p>Peril fail: hits and activation ends. Plot point fail: no hits, successes bank. Recovery 4+ on a d6.</p>`, 'm-remind'),
      ART.attempt(),
      box('Attempt a plot point', who.el, say, area, h('p', { class: 'lp-small' }, 'Practice challenges, not real Fortune cards.'))
    ];
  }

  function secPlots() {
    const major = h('input', { type: 'checkbox' });
    const minor = select('Minor plot points held', [0, 1, 2, 3, 4].map(x => [x, x]), () => score());
    const out = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    const score = () => { const v = (major.checked ? 3 : 0) + +minor.s.value; out.textContent = `${v} victory point${v === 1 ? '' : 's'}, and ${v} Reputation for your league.`; };
    major.addEventListener('change', score);
    score();
    return [
      html(`<p>A scenario normally has <strong>one major and four minor plot points</strong>. Touch one and spend your action to attempt it: first a peril, then the plot point challenge. Pass and you take a reward card.</p>
`, 'm-new'),
      ART.score(),
      tiles([['plus', 'Reward', 'Top half helps that character now. Bottom half pays your league later.'], ['ban', 'Dropped', 'Down or out: the plot point returns to the table with the same reward.'],
        ['hand', 'Hand it over', 'An action, to a friend within 6". Not touching? Roll a challenge.']], 'm-new'),
      html(`<p>Objectives decide the game. Each one gives a bonus to its holder, drops when they fall and cannot be attempted while held.</p>`, 'm-other'),
      html(`<p>Attempt: in contact, action, peril then challenge. Major 3, minor 1.</p>`, 'm-remind'),
      box('Count your score', h('label', { class: 'lp-check' }, major, 'I hold the major plot point'), minor.el, out)
    ];
  }

  function secFirst() {
    const steps = [
      'Each player picks a league. Here: Sky Pirates against Phantom Agents. Rosters are open information.',
      'Take turns placing 7 to 12 terrain pieces. Agree what is perilous, difficult or blocks sight.',
      'Place the major plot point in the centre.',
      'Take turns placing four minor plot points, all over 6" from the edges and from each other.',
      'Roll a d6 each: high roll is the Director. Shuffle the Fortune deck and set out five random reward cards.',
      'Starting with the Director, each league deploys within 6" of a side, over 6" from plot points and enemies. Play 6 turns.'];
    const TERRAIN = [[6, 8, 6, 5], [23, 6, 5, 6], [9, 22, 5, 5], [24, 23, 6, 4], [15, 9, 4, 3], [16, 27, 5, 3], [3, 16, 3, 5]];
    const PLOTS = [[18, 18, 'M'], [11, 17, '1'], [25, 16, '1'], [18, 8, '1'], [18, 25, '1']];
    const svg = h('svg', { class: 'lp-table', viewBox: '0 0 36 36', role: 'img', 'aria-label': 'Set-up diagram for Smash and Grab on a 3 foot table' });
    const say = h('p', { class: 'lp-out', 'aria-live': 'polite' });
    let i = 0;
    function draw() {
      const kids = [];
      if (i === 0) kids.push(h('text', { x: 14, y: 18.5 }, "3' x 3' table"));
      if (i >= 1) TERRAIN.forEach(([x, y, w, hh]) => kids.push(h('rect', { x, y, width: w, height: hh, fill: 'var(--building-f)', stroke: 'var(--building-s)', 'stroke-width': .25 })));
      PLOTS.forEach(([x, y, l], n) => {
        if (i >= (n === 0 ? 2 : 3)) kids.push(h('circle', { cx: x, cy: y, r: n ? 1 : 1.4, fill: n ? 'var(--mustard)' : 'var(--map-pp)' }),
          h('text', { x: x - .5, y: y + .5, style: `fill:${n ? '#14181d' : 'var(--map-ppt)'}` }, l));
      });
      if (i >= 5) kids.push(
        h('rect', { x: 0, y: 0, width: 6, height: 36, fill: 'var(--mustard)', opacity: .35 }), h('rect', { x: 30, y: 0, width: 6, height: 36, fill: 'var(--mustard)', opacity: .35 }),
        h('text', { x: .6, y: 34 }, 'Pirates'), h('text', { x: 30.4, y: 2.4 }, 'Agents'));
      if (i >= 5) [[3, 10, 'a'], [3, 18, 'a'], [3, 26, 'a'], [33, 10, 'b'], [33, 18, 'b'], [33, 26, 'b']].forEach(([x, y, side]) => {
        const g = h('g', {}); g.innerHTML = `<g transform="translate(${x} ${y}) scale(.07)">${man(0, 17, side)}</g>`; kids.push(g); });
      svg.replaceChildren(...kids);
      say.textContent = `Step ${i + 1} of ${steps.length}. ${steps[i]}`;
    }
    draw();
    return [
      html(`<p><strong>Smash & Grab</strong> is the first Quickstart scenario: 1 to 4 players, 6 turns, one major and four minor plot points, leagues start on opposite sides, no special rules. Download the Quickstart for the league sheets.</p>
        <p>Next, try <strong>The Lost Keys</strong>: everyone deploys scattered, one character at a time, and you need a minor plot point in hand before you may try the major one.</p>`, 'm-new'),
      html(`<p>Smash & Grab: 3' x 3' table, sides deployment, 6 turns, 1 major and 4 minor objectives. The Lost Keys uses scattered deployment and gates the major objective behind a minor one.</p>`, 'm-other'),
      html(`<p>Terrain 7 to 12, plot points over 6" apart and from edges, d6 for Director, deploy over 6" from plot points and enemies.</p>`, 'm-remind'),
      box('Set up Smash & Grab', svg, say, h('div', { class: 'lp-row' },
        btn('Back', () => { i = Math.max(0, i - 1); draw(); }), btn('Next', () => { i = Math.min(steps.length - 1, i + 1); draw(); })))
    ];
  }

  // [question, options, index of the right one]
  const SECTIONS = [
    ['intro', 'The game', secIntro, [['What wins a scenario?', ['Knocking out every enemy', 'Holding the most victory points from plot points', 'Having the most cards'], 1]]],
    ['dice', 'Dice and characters', secDice, [['You roll 3, 4 and 7. How many successes?', ['One', 'Two', 'Three'], 1], ['A 3d6 roll is shifted up. What do you roll?', ['4d6', '3d8', '2d8'], 1]]],
    ['turn', 'Turns', secTurn, [['Which of these makes you the Director?', ['Moving first', 'Injuring an enemy without being injured', 'Playing any card'], 1]]],
    ['move', 'Moving', secMove, [['You move 8" over open ground. Can you still attempt a plot point?', ['Yes', 'No'], 1], ['You walk 4" through difficult ground. Peril?', ['Yes', 'No'], 1]]],
    ['fight', 'Fighting', secFight, [['The defender chooses Dodge. Who controls blocking?', ['The attacker', 'The defender'], 1], ['You take 2 hits on a d8 Health and roll 5 and 2. Result?', ['No injury', 'Health drops to d6', 'You are knocked out'], 1]]],
    ['perils', 'Perils and health', secPerils, [['You fail a plot point challenge. Do you take hits?', ['Yes', 'No'], 1]]],
    ['plots', 'Plot points', secPlots, [['You hold the major and one minor plot point. Score?', ['2', '4', '5'], 1]]],
    ['first', 'Your first game', secFirst, []]
  ];

  function quiz(list) {
    return list.map(([q, options, right]) => {
      const row = h('div', { class: 'lp-row' });
      options.forEach((o, i) => row.append(btn(o, (e) => {
        [...row.children].forEach(b => b.classList.remove('right', 'wrong'));
        e.currentTarget.classList.add(i === right ? 'right' : 'wrong');
        msg.textContent = i === right ? 'Correct.' : 'Not quite. Try again.';
      })));
      const msg = h('div', { class: 'lp-small', 'aria-live': 'polite' });
      return h('div', { class: 'lp-quiz' }, h('strong', {}, 'Check: ' + q), row, msg);
    });
  }

  // ---------------- Page ----------------
  const link = (href, label, cls) => h('a', { class: cls || 'btn-secondary', href, target: '_blank', rel: 'noopener' }, label);
  const links = () => h('div', { class: 'lp-links' }, link(PDF, 'Read the free Quickstart PDF', 'btn-primary'), link(HOWTO, '▶ How to Play videos'), link(SOLO, '▶ Solo playthroughs'));
  const modeRow = h('div', { class: 'lp-modes', role: 'group', 'aria-label': 'Choose how much to show' });
  const nav = h('nav', { class: 'lp-nav', 'aria-label': 'Learn to play sections' });
  const sections = [], built = new Set();
  let current = 'intro';

  function setMode(m) {
    tab.dataset.mode = m;
    [...modeRow.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    try { localStorage.setItem('pulp-alley-learn-mode', m); } catch (e) { /* not saved */ }
  }
  function show(id) {
    const k = Math.max(0, SECTIONS.findIndex(s => s[0] === id));
    const [key, title, make, questions] = SECTIONS[k];
    current = key;
    if (!built.has(key)) {
      const prev = SECTIONS[k - 1], next = SECTIONS[k + 1];
      sections[k].append(h('h2', { class: 'lp-h' }, icon(key, 'badge'), title), ...make(), ...quiz(questions), h('div', { class: 'lp-row' },
        prev ? btn('← ' + prev[1], () => go(prev[0])) : null,
        next ? btn(next[1] + ' →', () => go(next[0])) : null));
      built.add(key);
    }
    sections.forEach((s, i) => s.hidden = i !== k);
    [...nav.children].forEach((b, i) => b.setAttribute('aria-current', String(i === k)));
  }
  // A button press: show the section, update the address, scroll to it.
  function go(id) {
    show(id);
    if (history.replaceState) history.replaceState(null, '', '#learn/' + current);
    nav.scrollIntoView({ block: 'start' });
  }
  window.lpOpen = show;

  [['new', 'New to this'], ['other', 'I play other skirmish games'], ['remind', 'Just remind me']].forEach(([m, t]) =>
    modeRow.append(btn(t, () => setMode(m), { 'data-m': m })));
  SECTIONS.forEach(([id, title], i) => {
    nav.append(btn([icon(id), h('span', {}, `${i + 1}. ${title}`)], () => go(id)));
    sections.push(h('section', { class: 'panel', 'data-sec': id, hidden: true }));
  });
  root.append(
    h('div', { class: 'panel' }, h('h2', {}, 'Learn to play'),
      h('p', {}, 'Learn Pulp Alley by trying it. Pick a path, then take the sections in order or jump to the one you need.'),
      links(), modeRow),
    nav, ...sections,
    h('div', { class: 'panel' }, h('h3', {}, 'Keep going'), links(),
      h('p', { class: 'lp-small' }, 'Based on the free Pulp Alley Quickstart Rules. Pulp Alley belongs to David Phipps. The Quickstart leaves out character creation, vehicles, stealth, bursts, horror and more; those are in the Core Rules.')));
  let saved = 'new';
  try { saved = localStorage.getItem('pulp-alley-learn-mode') || 'new'; } catch (e) { /* default */ }
  setMode(['new', 'other', 'remind'].includes(saved) ? saved : 'new');
  show('intro');
  // The page may have been opened straight at #learn/<section> before this ran.
  const m = location.hash.match(/^#\/?learn\/(\w+)/);
  if (m) show(m[1]);
})();
