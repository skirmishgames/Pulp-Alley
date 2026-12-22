// ---------------- Quick Reference ----------------
// One source of truth (QR_PAGES below) drives both the on-screen sheets in
// #qr-sheets and the two-page US Letter PDF from "Save as PDF", so a rules fix is
// made once and both stay in step.
//
// Rich-text markup used in the data:
//   **bold**   _italic_   [[6]] a die face   ->  an arrow   - minus sign
//   (the arrow and the minus are written as the Unicode characters below)
//
// jsPDF's built-in Helvetica only covers WinAnsi. The PDF renderer draws
// arrows and die faces as shapes, and swaps the U+2212 minus for an en dash,
// so nothing outside WinAnsi reaches doc.text().

const QR_CATS = {
  turn:   { label: 'Turn & Activation',          color: '#14213d', icon: 'cycle' },
  fight:  { label: 'Fighting',                   color: '#9b1c1c', icon: 'swords' },
  move:   { label: 'Moving & Evading',           color: '#1f5f6b', icon: 'path' },
  dice:   { label: 'Dice, Modifiers & Saves',    color: '#2f6b2f', icon: 'die' },
  action: { label: 'Actions, Perils & Scenario', color: '#5b2a86', icon: 'bolt' },
  lookup: { label: 'Lookup',                     color: '#c49a1a', icon: 'search', text: '#5a3a0a' },
};
const QR_CAT_ORDER = ['turn', 'fight', 'move', 'dice', 'action'];

// 24x24 line icons. "currentColor" is swapped for a real colour when an
// icon is rasterised for the PDF.
const QR_ICONS = {
  cycle:    '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
  swords:   '<path d="M4 4l11 11"/><path d="M12.5 17.5l5-5"/><path d="M15.5 15.5L20 20"/><path d="M20 4L9 15"/><path d="M6.5 12.5l5 5"/><path d="M8.5 15.5L4 20"/>',
  path:     '<path d="M4 19c5 0 4-7 8-7s3-6 8-6"/><path d="M16 3.5L20 6l-2.5 4"/>',
  die:      '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/>',
  bolt:     '<path d="M13 2.5L4.5 13.5h6.5l-1 8 8.5-11H12z"/>',
  search:   '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  clapper:  '<rect x="3" y="9.5" width="18" height="11" rx="1.5"/><path d="M3.4 9.5l-.8-4 16.6-3 .8 4z"/><path d="M8 5.6l2.6 3.4"/><path d="M13.2 4.7l2.6 3.4"/>',
  book:     '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  play:     '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="currentColor"/>',
  one:      '<circle cx="12" cy="12" r="9"/><path d="M10 9l2.5-2v10"/><path d="M10 17h5"/>',
  list:     '<path d="M9.5 6H20"/><path d="M9.5 12H20"/><path d="M9.5 18H20"/><circle cx="5" cy="6" r="1.3" fill="currentColor"/><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="5" cy="18" r="1.3" fill="currentColor"/>',
  shield:   '<path d="M12 3l7.5 3v5.5c0 4.8-3.3 8.3-7.5 9.5-4.2-1.2-7.5-4.7-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  heart:    '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  plusminus:'<path d="M4 8h7"/><path d="M7.5 4.5v7"/><path d="M13 16.5h7"/><path d="M17.5 4L6.5 20"/>',
  scales:   '<path d="M12 4v16"/><path d="M7 20h10"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/>',
  medkit:   '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7.5v9"/><path d="M7.5 12h9"/>',
  dodge:    '<path d="M3 18l6-7 4 4 7-9"/><path d="M15 6h5v5"/>',
  exit:     '<path d="M14 4h5v16h-5"/><path d="M15 12H4"/><path d="M8 8l-4 4 4 4"/>',
  crosshair:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4"/><path d="M12 18v4"/><path d="M2 12h4"/><path d="M18 12h4"/>',
  split:    '<path d="M12 21v-8"/><path d="M12 13L5.5 5.5"/><path d="M12 13l6.5-7.5"/><path d="M5 10V5h5"/><path d="M14 5h5v5"/>',
  wall:     '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9.7h18"/><path d="M3 14.3h18"/><path d="M9 5v4.7"/><path d="M15 5v4.7"/><path d="M6 9.7v4.6"/><path d="M12 9.7v4.6"/><path d="M18 9.7v4.6"/><path d="M9 14.3V19"/><path d="M15 14.3V19"/>',
  shuffle:  '<path d="M3 7h4l10 10h4"/><path d="M3 17h4l3-3"/><path d="M14 10l3-3h4"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/>',
  warning:  '<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.3" r="1" fill="currentColor" stroke="none"/>',
  pin:      '<path d="M12 21.5s-6.5-6.3-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11.5-6.5 11.5z"/><circle cx="12" cy="10" r="2.3"/>',
  burst:    '<path d="M12 2l2 5.5 5.5-2.5-2.5 5.5L22 12l-5 1.8 2.5 5.7-5.5-2.5L12 22l-2-5-5.5 2.5L7 13.8 2 12l5-1.5L4.5 5l5.5 2.5z"/>',
  eyeoff:   '<path d="M3 3l18 18"/><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 9 6 9 6a15.5 15.5 0 0 1-3 3.4"/><path d="M6.6 7.6C4.3 9.2 3 12 3 12s4 6 9 6c1.6 0 3.1-.4 4.4-1.1"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/>',
};

const QR_PAGES = [
  {
    sub: 'The turn, activation & fighting · Pulp Alley 2nd Edition Core Rules (2019)',
    remember: [
      { icon: 'die',    text: 'Every die that rolls **4+** is one success.' },
      { icon: 'path',   text: 'Moving and fighting are **not** Actions.' },
      { icon: 'heart',  text: 'Health drops **one dice-type** per failed check, never more.' },
      { icon: 'swords', text: "A fight ends the attacker's activation." },
    ],
    columns: [
      [
        { title: 'Director & Initiative', cat: 'turn', icon: 'clapper', items: [
          'The Director picks any player with a **ready** character, including themselves, to activate one. Repeat until none are ready, then go to End of Turn. Only one Director at a time, and they keep the role until another player takes it.',
          '**You become the Director by clearly winning a fight:** inflict an injury without suffering one.',
          '**Or by taking a Reward card**, normally from passing a plot point.',
        ] },
        { title: 'Key Terms', cat: 'turn', icon: 'book', items: [
          '**Ready:** a character is ready before and during their own activation. A character that is down is never ready.',
          '**Activation:** the Director selects a player, who activates one ready character. Only one at a time.',
          '**Active character:** the one currently activated. In any fight they are the **attacker** and the other is the **defender**, whatever skill either chooses.',
          '**Action:** attempting a plot point, using an ability that says it is an action, and so on. **Moving and fighting are not Actions.**',
          '**Engaged:** in contact with an enemy. A fight between engaged characters is a **brawl**, between unengaged characters a **shootout**.',
        ] },
        { title: 'Activation Sequence', cat: 'turn', icon: 'play', ordered: true, items: [
          '**Fortune Effects.** Pause so other players may play cards.',
          '**Automatic Effects.** Resolve effects from your situation and position: perilous areas, horror, and so on.',
          '**Fight On.** Already engaged? A brawl starts. Your activation ends when it resolves.',
          '**Move** up to 12". _(see Moving)_',
          '**Attack or Action.** Fight, or perform one Action. Your activation ends when it resolves.',
          '**End of Activation.**',
        ], note: 'The sequence stops the moment your activation ends.' },
        { title: 'Moving', cat: 'move', icon: 'path', items: [
          'Move up to **12"**. Up to 6" has no effect on fighting or actions.',
          '**Over 6"** (running): −1 Shoot this activation, and **no Action** this activation. You may still fight.',
          '**You cannot move while engaged.** _(see Disengage)_',
          "Path cannot come within 1\" of an enemy you don't mean to engage, and cannot cross impassible terrain.",
          'Over 6" touching a **perilous** area is not allowed; touching a **difficult** area gives you a peril.',
        ] },
        { title: 'One Action Per Turn', cat: 'action', icon: 'one', items: [
          'Only during your own activation, only if you are **not engaged**, and **once per turn**, not per activation.',
          'Cannot move over 6" and act in the same activation. A **full action** allows no movement at all.',
          'Your activation ends automatically once the action resolves.',
        ] },
        { title: 'When a Fight Starts', cat: 'fight', icon: 'swords', items: [
          '**Fight On:** you activate already engaged → brawl.',
          '**Rush:** you move into contact with an enemy → brawl.',
          '**Ranged attack** while unengaged → shootout.',
          '**Rush target:** normally the nearest enemy by the shortest path. You may ignore an enemy already engaged, any enemy farther from the major plot point than you, or one you simply cannot reach.',
          '**Shoot target:** normally the nearest **unengaged** enemy, in range and in line-of-sight. Needs at least 1d6 Shoot before modifiers.',
        ] },
      ],
      [
        { title: 'Fight Sequence: Brawl & Shootout', cat: 'fight', icon: 'list', ordered: true,
          intro: 'Both kinds of fight use the same five steps.', items: [
          '**Skills.** Attacker declares first, then the defender. In a brawl: Brawl or Dodge. In a shootout: Shoot or Dodge. If you cannot attack, you must Dodge.',
          '**Modifiers.** Attacker applies first, then the defender.',
          '**Roll.** Both players roll. Each **4+** is one success.',
          '**Block.** Only one player blocks: the **defender if they chose Dodge**, otherwise the **attacker**. _(see Blocking)_',
          '**Results.** Each unblocked success scores 1 hit. The target rolls a Health check _(see Health)_. **Dodge successes never inflict hits.** Both sides can be hit in the same fight.',
        ], note: "The attacker's activation ends. Both characters count as having been in a fight, whatever the result." },
        { title: 'Blocking', cat: 'fight', icon: 'shield', items: [
          '**Only one player blocks in a fight.** The attacker normally has it. The defender has it instead if they chose Dodge.',
          "To cancel one of the opponent's successes, **spend one of your own successes showing an equal or higher number**, one for one.",
          '**Example:** your [[6]] cancels their [[4]] [[5]] or [[6]]. Your [[4]] cancels only their [[4]].',
        ] },
        { title: 'Health, Hits & Injuries', cat: 'fight', icon: 'heart', ladder: true, items: [
          'Take one or more hits: roll a Health check using your **current** dice-type, **1 die per hit**. Every die must roll 4+ to pass.',
          '**Pass:** no injury. **Fail:** Health drops **one dice-type**. It can never drop more than one per check, however many dice failed.',
          '**In cover:** re-roll 1 (only 1) failed Health die. _(see Cover save)_',
          '**Injured:** current Health below your starting dice-type. Your skill dice-type is capped at your current Health.',
          '**Down** (Health below d6): never ready, cannot activate, and **cannot be engaged, rushed or attacked**. Rolls no Health checks, blocks nothing, drops all plot points.',
        ] },
        { title: 'Fight Modifiers', cat: 'dice', icon: 'plusminus', mods: [
          { v: '+1', text: '**Shoot** at close range: target up to 6".' },
          { v: '−1', text: '**Shoot** at long range: target over 24".' },
          { v: '−1', text: '**Shoot** when moving fast: you moved over 6". Active character only.' },
          { v: '−1', text: '**Brawl and Shoot** for each earlier fight you had this turn, whichever skill was used, even if you rolled no dice.' },
        ], note: 'Modifiers change the **number of dice** you roll and are cumulative; below 1 die you roll none. They never apply to challenges, and most do not apply to Dodge.' },
        { title: 'Opposed Checks', cat: 'dice', icon: 'scales',
          plain: 'Both characters roll the named skill. **To win you must roll more successes than everyone else**, so a tie wins nothing.' },
        { title: 'End of Turn: Recovery', cat: 'turn', icon: 'medkit', items: [
          'Roll **1d6** for each injured character. **4+:** Health improves one dice-type. Fail: no effect.',
          '**If down, pass:** Health returns to **d6** and you stand up. If in contact with an enemy you may disengage.',
          '**If down, fail: knocked out.** Removed for the rest of the scenario.',
          'End-of-turn scenario effects resolve after all recovery checks.',
        ] },
      ],
    ],
  },
  {
    sub: 'Dodging, splitting dice, cover, perils, bursts & stealth',
    remember: [
      { icon: 'dodge', text: 'Dodge is always available, in any fight or peril.' },
      { icon: 'exit',  text: 'Disengage must end **1" clear of every enemy**.' },
      { icon: 'split', text: 'Splitting dice counts as **one** fight.' },
      { icon: 'eyeoff', text: 'Hidden characters cannot be targeted at all.' },
    ],
    columns: [
      [
        { title: 'Dodge', cat: 'move', icon: 'dodge', items: [
          'Dodge replaces Brawl or Shoot in any fight. **Dodge successes never inflict hits**, they only block.',
          'Most fight modifiers do not apply to Dodge, but deep water, injuries and cards still do.',
          '**The attacker may Dodge too**: a harrying attack or suppressive fire.',
          '**Dodging a peril:** roll Dodge instead of the skill the challenge lists. **Pass:** no hits. **Fail:** hits equal to the challenge number _(see Perils & challenges)_. Either way your activation ends.',
        ] },
        { title: 'Disengage', cat: 'move', icon: 'exit', items: [
          'Each time you choose Dodge **for a fight or a peril**, you may move 1" away if you also took no hits.',
          'You must end that move **at least 1" from every enemy**. If that is impossible, you cannot disengage.',
          'The 1" must be **away from** the enemy or peril, or any direction if you are inside it, such as in a perilous area or burst. You cannot move through any character or barrier.',
          'Contacting a perilous or difficult area while disengaging **does not** trigger a peril.',
          'Two characters disengaging from each other: the **active character moves first**. You may also disengage when you recover from down _(see End of turn)_.',
        ] },
        { title: 'Defensive Fire', cat: 'move', icon: 'crosshair', items: [
          'If the attacker **moved over 3"** to rush you, you may answer with **Shoot** as well as Brawl or Dodge.',
          'Defensive fire always gets the **close range +1** _(see Fight modifiers)_, even if the attacker rushed from over 6" away.',
          '**Not available** if you are already engaged with another enemy.',
        ] },
        { title: 'Splitting Dice: Multiple Enemies', cat: 'fight', icon: 'split', items: [
          '**You must split** when you rush, or activate in contact with, more than one enemy.',
          '**Brawl:** choose Brawl or Dodge (not both), assign at least 1 die to each enemy, and resolve the fights in any order.',
          '**Shoot:** assign dice starting with the nearest enemy. **Every target must be within close range (6")**, but only the first target gets the +1.',
          'Splitting counts as **one fight** for the multiple fights penalty _(see Fight modifiers)_, however many targets.',
          'Injured partway through: it applies at once and may drop your dice-type or knock you down before the rest resolve.',
          '**Dodge and take no hits:** you may disengage _(see Disengage)_, which cancels every remaining fight and ends your activation.',
        ] },
        { title: 'Cover Save', cat: 'dice', icon: 'wall', items: [
          'You are in cover when **in contact with terrain between you and the shooter**, or on ground at least **3"** above them.',
          'In cover, **re-roll 1 (only 1) failed Health die** _(see Health)_. One cover save per fight.',
          '**Obscuring areas** (smoke, scattered foliage) do not block line-of-sight, but one that fully crosses the line-of-sight puts the target in cover without contact.',
        ] },
        { title: 'Shooting Into an Engagement', cat: 'fight', icon: 'shuffle', items: [
          'Only when you have **no unengaged enemy** to attack, and **never** into a group containing a friendly.',
          'Resolved as an **unopposed attack**: the targets choose no skill and roll no dice. Apply your modifiers, roll, and assign each success as a hit to a **random** character in the group.',
          'Counts as a fight for you and for anyone you hit.',
        ] },
      ],
      [
        { title: 'Perils & Challenges', cat: 'action', icon: 'warning', items: [
          'A challenge card names one or more **skills** and a **challenge number**. Choose a listed skill, or Dodge, and roll that many successes to pass. Several characters caught at once: draw **one** card, each rolls against it.',
          '**Peril. Pass:** no effect, continue your activation. **Fail:** hits equal to the challenge number, and your activation ends.',
          'You meet a peril each time you attempt a plot point, and when you activate or move in a perilous area.',
        ] },
        { title: 'Plot Points', cat: 'action', icon: 'pin', items: [
          'Attempting one is an **Action**; you must be in contact with the marker and you meet a **peril** first _(see Perils & challenges)_.',
          '**Pass:** draw a Reward card, take the plot point, and **become the Director**.',
          '**Fail:** the challenge stays in play and every success counts toward the next attempt, by you or a colleague. A new peril is drawn each time.',
          'Held plot points cannot be attempted by anyone else; all are dropped when you go down or out.',
          '**Transfer** to a colleague within 6" is an action: automatic in contact, otherwise roll a challenge. It does not make you Director.',
        ] },
        { title: 'Bursts', cat: 'action', icon: 'burst', items: [
          'Placing a burst is an **Action** and a **special attack**, not a fight. Needs an ability such as Burst Fire or Long Burst.',
          '**3" burst:** centre within 12" and in line-of-sight. **Short/long burst:** narrow point against your base. Placed touching your own base, it does not affect you.',
          'Its edge cannot be within 1" of a friendly or of an enemy engaged with one, and cannot pass through walls or barriers.',
          '**Resolving:** if anyone is in contact, draw **one** peril, everyone touching rolls against it, then the burst is removed.',
          '**Hold fire:** nobody in contact and it stays as a trap. The first character to touch it, friend or foe, meets the peril and it is removed. It blocks no line-of-sight and is not perilous ground.',
          'Also removed the instant its owner is injured or fights, otherwise at end of turn.',
        ] },
        { title: 'Stealth, Spotting & Ambush', cat: 'action', icon: 'eyeoff', items: [
          "**Hide** is an Action, available only when out of every enemy's line-of-sight.",
          'Hidden characters **cannot be rushed, attacked or targeted**, and block no line-of-sight or movement.',
          '**Sneak:** move up to 3" and stay hidden. Move farther, act, or get spotted, and hiding ends.',
          "**Spotting** is automatic when an enemy activates or moves within **12\"** of your hidden character and would otherwise see them; once per activation each. Searcher rolls **Cunning** against the hidden character's **Finesse**, who must **win** to stay hidden, so a tie means spotted.",
          '**Ambush:** a hidden character attacking rolls a spotting check first. **Win:** the attack is unopposed _(see Shooting into an engagement)_; if the target goes down or out you stay hidden, otherwise you are spotted. **Lose:** spotted at once, and the attack is a normal fight.',
        ] },
        { title: 'Where Do I Look?', cat: 'lookup', icon: 'search', lookup: [
          ['An enemy rushed me from over 3" away', 'Defensive fire', 'crosshair', 'p. 2'],
          ["I'm behind terrain and just failed a Health check", 'Cover save', 'wall', 'p. 2'],
          ["I'm in contact with two or more enemies", 'Splitting dice', 'split', 'p. 2'],
          ['Every enemy I can see is already fighting', 'Shooting into an engagement', 'shuffle', 'p. 2'],
          ['I want out of this brawl', 'Disengage', 'exit', 'p. 2'],
          ['We both rolled successes', 'Blocking', 'shield', 'p. 1'],
        ] },
      ],
    ],
  },
];

// Health ladder chips: label, fill.
const QR_LADDER = [
  ['d10', '#2f6b2f'], ['d8', '#5c7f22'], ['d6', '#b7791f'], ['DOWN', '#b4441c'], ['OUT', '#4a4a4a'],
];

// ---------- On-screen rendering ----------

function qrIconSVG(name, cls) {
  return `<svg class="${cls || 'qr-ico'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${QR_ICONS[name] || ''}</svg>`;
}

function qrRichHTML(s) {
  let h = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  h = h.replace(/\[\[(\d)\]\]/g, '<span class="qr-die">$1</span>');
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/_\((.+?)\)_/g, '<em class="qr-see">($1)</em>');
  h = h.replace(/_(.+?)_/g, '<em>$1</em>');
  h = h.replace(/→/g, '<span class="qr-arrow">→</span>');
  return h;
}

function qrBoxHTML(box) {
  const cat = QR_CATS[box.cat];
  const parts = [];
  parts.push(`<h4>${qrIconSVG(box.icon)}<span>${qrRichHTML(box.title)}</span></h4>`);
  if (box.intro) parts.push(`<p class="qr-intro">${qrRichHTML(box.intro)}</p>`);
  if (box.ladder) {
    parts.push('<div class="qr-ladder" aria-label="Health: d10, d8, d6, Down, Out">' +
      QR_LADDER.map(([l, c], i) => (i ? '<span class="qr-ladder-arrow">→</span>' : '') +
        `<span class="qr-ladder-step" style="background:${c}">${l}</span>`).join('') + '</div>');
  }
  if (box.items) {
    const tag = box.ordered ? 'ol' : 'ul';
    parts.push(`<${tag}>${box.items.map(t => `<li>${qrRichHTML(t)}</li>`).join('')}</${tag}>`);
  }
  if (box.mods) {
    parts.push('<div class="qr-mods">' + box.mods.map(m =>
      `<div class="qr-mod"><span class="qr-mod-badge ${m.v.startsWith('+') ? 'qr-mod-plus' : 'qr-mod-minus'}">${m.v}</span><span>${qrRichHTML(m.text)}</span></div>`).join('') + '</div>');
  }
  if (box.plain) parts.push(`<p class="qr-plain">${qrRichHTML(box.plain)}</p>`);
  if (box.lookup) {
    parts.push('<div class="qr-lookup">' + box.lookup.map(([q, a, ic, pg]) =>
      `<div class="qr-lookup-row"><div class="qr-lookup-q">${qrRichHTML(q)}</div><div class="qr-lookup-a">${qrIconSVG(ic, 'qr-ico-sm')}<span>${a} &middot; ${pg}</span></div></div>`).join('') + '</div>');
  }
  if (box.note) parts.push(`<p class="qr-note">${qrRichHTML(box.note)}</p>`);
  return `<div class="qr-box qr-box-${box.cat}${box.lookup ? ' qr-box-lookup' : ''}" style="--qr-cat:${cat.color}">${parts.join('')}</div>`;
}

function renderQuickReference() {
  const host = document.getElementById('qr-sheets');
  if (!host) return;
  host.innerHTML = QR_PAGES.map((pg, i) => `
    <div class="qr-sheet qr-sheet-page">
      <div class="qr-banner">
        <div>
          <h3 class="qr-banner-title">Pulp Alley · Quick Reference</h3>
          <p class="qr-banner-sub">${pg.sub.replace(/&/g, '&amp;')}</p>
        </div>
        <div class="qr-banner-right">
          <div class="qr-success">${qrIconSVG('die', 'qr-success-die')}Success = 4+</div>
          <div class="qr-success-sub">on any die · Page ${i + 1} of ${QR_PAGES.length}</div>
        </div>
      </div>
      <div class="qr-remember">
        <div class="qr-remember-label">Remember</div>
        ${pg.remember.map(r => `<div class="qr-remember-tip">${qrIconSVG(r.icon, 'qr-ico-tip')}<span>${qrRichHTML(r.text)}</span></div>`).join('')}
      </div>
      <div class="qr-columns">
        ${pg.columns.map(col => `<div class="qr-col">${col.map(qrBoxHTML).join('')}</div>`).join('')}
      </div>
      <div class="qr-categories" aria-label="Section colours">
        ${QR_CAT_ORDER.map(k => `<div class="qr-cat"><span class="qr-cat-chip" style="background:${QR_CATS[k].color}">${qrIconSVG(QR_CATS[k].icon)}</span>${QR_CATS[k].label.replace(/&/g, '&amp;')}</div>`).join('')}
      </div>
    </div>`).join('');
}

// ---------- PDF rendering ----------

function qrIconPNG(name, color, px) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(QR_ICONS[name] || '').replace(/currentColor/g, color)}</svg>`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = px; c.height = px;
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function qrHexRGB(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
// Mix a colour toward white: t = 0 keeps it, t = 1 is white.
function qrTint(rgb, t) { return rgb.map(v => Math.round(v + (255 - v) * t)); }

// Splits rich text into words; each word is a list of runs that sit
// together without a space between them.
function qrParseRich(s) {
  s = s.replace(/−/g, '–');
  const runs = [];
  const re = /\*\*(.+?)\*\*|_(.+?)_|\[\[(\d)\]\]|(→)|([^*_\[→]+|[*_\[])/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[1] != null) runs.push({ t: m[1], b: true });
    else if (m[2] != null) runs.push({ t: m[2], i: true });
    else if (m[3] != null) runs.push({ die: m[3] });
    else if (m[4] != null) runs.push({ arrow: true });
    else runs.push({ t: m[5] });
  }
  const words = [];
  let cur = [];
  const flush = () => { if (cur.length) { words.push(cur); cur = []; } };
  for (const r of runs) {
    if (r.die || r.arrow) { cur.push(r); continue; }
    const pieces = r.t.split(/( +)/);
    for (const p of pieces) {
      if (!p) continue;
      if (/^ +$/.test(p)) { flush(); continue; }
      cur.push({ t: p, b: r.b, i: r.i });
    }
  }
  flush();
  return words;
}

// Small seeded random so a brush stroke looks hand-made but is the same
// every time the PDF is built.
function qrRand(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Closed smooth curve through points (Catmull-Rom turned into Beziers),
// drawn with jsPDF's relative-segment lines().
function qrSmoothShape(doc, pts, style) {
  const n = pts.length, segs = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    segs.push([c1[0] - p1[0], c1[1] - p1[1], c2[0] - p1[0], c2[1] - p1[1], p2[0] - p1[0], p2[1] - p1[1]]);
  }
  doc.lines(segs, pts[0][0], pts[0][1], [1, 1], style, true);
}

// Section titles sit on a torn brush stroke in the category colour, and a
// faint rail in the same colour runs down beside the section's text.
const QR_PDF_TITLE_H = 2.0;    // title band height, in ems of body text
const QR_PDF_TITLE_GAP = 0.5;  // space under the title, in ems

async function downloadQuickReferencePDF() {
  const { jsPDF } = window.jspdf;
  // The text size is fitted to whichever paper is picked.
  const paper = getPaper();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: paper.key });
  const PT = 25.4 / 72;
  const pageW = paper.w, pageH = paper.h, M = 7, colGap = 6.5;
  const contentW = pageW - M * 2;
  const colW = (contentW - colGap) / 2;
  const INK = [28, 26, 24], DIM = [85, 82, 78], GOLD = [196, 154, 26], GOLD_INK = [150, 110, 14];
  const CREAM = [251, 246, 228], NAVY = qrHexRGB(QR_CATS.turn.color);

  const iconCache = {};
  async function icon(name, color) {
    const k = name + color;
    if (!iconCache[k]) iconCache[k] = await qrIconPNG(name, color, 96);
    return iconCache[k];
  }
  const needed = [];
  QR_PAGES.forEach(pg => {
    pg.remember.forEach(r => needed.push([r.icon, '#7a5a0a']));
    pg.columns.flat().forEach(b => {
      needed.push([b.icon, '#ffffff']);
      (b.lookup || []).forEach(row => needed.push([row[2], QR_CATS.turn.color]));
    });
  });
  needed.push(['die', '#ffffff']);
  await Promise.all(needed.map(([n, c]) => icon(n, c)));
  const ic = (n, c) => iconCache[n + c];

  function setFont(run, size) {
    doc.setFont('helvetica', run.b && run.i ? 'bolditalic' : run.b ? 'bold' : run.i ? 'italic' : 'normal');
    doc.setFontSize(size);
  }
  function atomW(run, size) {
    const em = size * PT;
    if (run.die) return em * 1.05;
    if (run.arrow) return em * 0.95;
    setFont(run, size);
    // jsPDF measures with kerning but draws without it, so measure without.
    return doc.getStringUnitWidth(run.t, { doKerning: false }) * size * PT;
  }
  function wordW(word, size) { return word.reduce((a, r) => a + atomW(r, size), 0); }

  function wrap(text, size, width, base) {
    const words = qrParseRich(text).map(w => w.map(r => Object.assign({}, base, r, { b: r.b || (base && base.b), i: r.i || (base && base.i) })));
    doc.setFont('helvetica', 'normal'); doc.setFontSize(size);
    const space = doc.getTextWidth(' ');
    const lines = [];
    let line = [], lw = 0;
    for (const w of words) {
      const ww = wordW(w, size);
      if (line.length && lw + space + ww > width) { lines.push(line); line = []; lw = 0; }
      lw += (line.length ? space : 0) + ww;
      line.push(w);
    }
    if (line.length) lines.push(line);
    return { lines, space };
  }

  function drawLines(wrapped, x, yTop, size, lh, color) {
    const em = size * PT;
    wrapped.lines.forEach((line, li) => {
      const base = yTop + li * lh + em * 0.78;
      let cx = x;
      line.forEach((w, wi) => {
        if (wi) cx += wrapped.space;
        w.forEach(r => {
          const rw = atomW(r, size);
          if (r.die) {
            const s = em * 0.98;
            doc.setDrawColor(...INK); doc.setLineWidth(0.18); doc.setFillColor(255, 255, 255);
            doc.roundedRect(cx + 0.03 * em, base - em * 0.78, s, s, s * 0.22, s * 0.22, 'FD');
            doc.setFont('helvetica', 'bold'); doc.setFontSize(size * 0.82); doc.setTextColor(...INK);
            doc.text(r.die, cx + 0.03 * em + s / 2, base - em * 0.06, { align: 'center' });
          } else if (r.arrow) {
            const ay = base - em * 0.3;
            doc.setDrawColor(...color); doc.setFillColor(...color); doc.setLineWidth(em * 0.07);
            doc.line(cx + em * 0.1, ay, cx + em * 0.62, ay);
            doc.triangle(cx + em * 0.85, ay, cx + em * 0.55, ay - em * 0.2, cx + em * 0.55, ay + em * 0.2, 'F');
          } else {
            setFont(r, size); doc.setTextColor(...color);
            doc.text(r.t, cx, base);
          }
          cx += rw;
        });
      });
    });
  }

  // ---- Section titles ----
  // Draws a section title on its brush stroke at (x, y); w is the most
  // room it may take and h the band height.
  function drawTitle(title, iconName, col, x, y, w, h, fs) {
    const tfs = fs + 1.15;
    const text = title.toUpperCase();
    doc.setFont('helvetica', 'bold'); doc.setFontSize(tfs);
    const tw = doc.getTextWidth(text);
    const icS = iconName ? h * 0.62 : 0;
    const textY = y + h / 2 + tfs * PT * 0.35;
    const pw = Math.min(w, (iconName ? icS + 2.8 : 1.6) + tw + 5.2);
    const rnd = qrRand(title);
    const j = (a) => (rnd() - 0.5) * a;
    const tilt = (t) => -0.5 * t;
    // Wavy top and bottom, ragged dry-brush tail on the right.
    const pts = [];
    const steps = 6;
    for (let i = 0; i <= steps; i++) pts.push([x + 0.6 + (pw - 2.2) * i / steps, y + 0.2 + j(0.8) + tilt(i / steps)]);
    pts.push([x + pw - 0.6, y + h * 0.2 + j(0.3)], [x + pw + 0.5, y + h * 0.35], [x + pw - 0.9, y + h * 0.52],
      [x + pw + 0.2, y + h * 0.7], [x + pw - 1.2, y + h * 0.88]);
    for (let i = steps; i >= 0; i--) pts.push([x + 0.9 + (pw - 2.6) * i / steps, y + h - 0.2 + j(0.8) + tilt(i / steps)]);
    pts.push([x - 0.4, y + h * 0.8], [x + 0.5, y + h * 0.55], [x - 0.3, y + h * 0.3]);
    doc.setFillColor(...col);
    qrSmoothShape(doc, pts, 'F');
    if (iconName) doc.addImage(ic(iconName, '#ffffff'), 'PNG', x + 1.6, y + (h - icS) / 2, icS, icS);
    doc.setTextColor(255, 255, 255);
    doc.text(text, x + (iconName ? 1.6 + icS + 1.3 : 2.4), textY);
  }

  // ---- One section: measure (draw=false) or draw (draw=true). ----
  function box(b, x, y, fs, draw) {
    const cat = QR_CATS[b.cat];
    const col = qrHexRGB(cat.color);
    const em = fs * PT, lh = em * 1.22;
    const hdrH = em * QR_PDF_TITLE_H;
    const isLookup = !!b.lookup;
    const padL = isLookup ? 2.4 : 2.2;
    const innerX = x + padL, innerW = colW - padL - (isLookup ? 2.4 : 0);
    let cy = y + hdrH + em * QR_PDF_TITLE_GAP + (isLookup ? 1.2 : 0);
    const bodyTop = y + hdrH + em * 0.2;
    const ops = [];

    if (b.intro) {
      const w = wrap(b.intro, fs - 0.4, innerW, { i: true }); const yy = cy;
      ops.push(() => drawLines(w, innerX, yy, fs - 0.4, lh * 0.96, DIM));
      cy += w.lines.length * lh * 0.96 + em * 0.35;
    }
    if (b.ladder) {
      const yy = cy, chipH = em * 1.4;
      ops.push(() => {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(fs * 0.9);
        let cx = innerX;
        QR_LADDER.forEach(([l, c], i) => {
          if (i) {
            const ay = yy + chipH / 2;
            doc.setDrawColor(...DIM); doc.setFillColor(...DIM); doc.setLineWidth(em * 0.07);
            doc.line(cx + em * 0.2, ay, cx + em * 0.7, ay);
            doc.triangle(cx + em * 0.95, ay, cx + em * 0.65, ay - em * 0.2, cx + em * 0.65, ay + em * 0.2, 'F');
            cx += em * 1.15;
          }
          const tw = doc.getTextWidth(l) + em * 1.2;
          doc.setFillColor(...qrHexRGB(c));
          doc.roundedRect(cx, yy, tw, chipH, chipH / 2, chipH / 2, 'F');
          doc.setTextColor(255, 255, 255);
          doc.text(l, cx + tw / 2, yy + chipH / 2 + em * 0.32, { align: 'center' });
          cx += tw;
        });
      });
      cy += chipH + em * 0.5;
    }
    if (b.items) {
      const mW = b.ordered ? em * 1.6 : em * 0.95;
      b.items.forEach((t, i) => {
        const w = wrap(t, fs, innerW - mW);
        const yy = cy;
        ops.push(() => {
          if (b.ordered) {
            const r = em * 0.54;
            doc.setFillColor(...col);
            doc.circle(innerX + r, yy + em * 0.47, r, 'F');
            doc.setFont('helvetica', 'bold'); doc.setFontSize(fs * 0.78); doc.setTextColor(255, 255, 255);
            doc.text(String(i + 1), innerX + r, yy + em * 0.47 + em * 0.27, { align: 'center' });
          } else {
            doc.setFillColor(...col);
            doc.circle(innerX + em * 0.24, yy + em * 0.46, em * 0.16, 'F');
          }
          drawLines(w, innerX + mW, yy, fs, lh, INK);
        });
        cy += w.lines.length * lh + em * 0.28;
      });
      cy -= em * 0.28;
    }
    if (b.mods) {
      const bW = em * 2.2, bH = em * 1.3;
      b.mods.forEach(m => {
        const w = wrap(m.text, fs, innerW - bW - em * 0.6);
        const yy = cy, rowH = Math.max(bH, w.lines.length * lh);
        ops.push(() => {
          doc.setFillColor(...(m.v.startsWith('+') ? [47, 107, 47] : [155, 28, 28]));
          doc.roundedRect(innerX, yy, bW, bH, bH / 2, bH / 2, 'F');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(fs); doc.setTextColor(255, 255, 255);
          doc.text(m.v.replace('−', '–'), innerX + bW / 2, yy + bH / 2 + em * 0.34, { align: 'center' });
          drawLines(w, innerX + bW + em * 0.6, yy + (w.lines.length === 1 ? (bH - lh) / 2 : 0), fs, lh, INK);
        });
        cy += rowH + em * 0.32;
      });
      cy -= em * 0.32;
    }
    if (b.plain) {
      const w = wrap(b.plain, fs, innerW); const yy = cy;
      ops.push(() => drawLines(w, innerX, yy, fs, lh, INK));
      cy += w.lines.length * lh;
    }
    if (b.lookup) {
      const qW = innerW * 0.54, aX = innerX + qW + em * 0.6, aW = innerW - qW - em * 0.6, icS = em * 1.05;
      b.lookup.forEach(([q, a, icn, pg], i) => {
        const wq = wrap(q, fs, qW), wa = wrap(`**${a} · ${pg}**`, fs, aW - icS - em * 0.35);
        const yy = cy, rowH = Math.max(wq.lines.length, wa.lines.length) * lh;
        ops.push(() => {
          drawLines(wq, innerX, yy, fs, lh, INK);
          doc.addImage(ic(icn, QR_CATS.turn.color), 'PNG', aX, yy + em * 0.02, icS, icS);
          drawLines(wa, aX + icS + em * 0.35, yy, fs, lh, NAVY);
          if (i < b.lookup.length - 1) {
            doc.setDrawColor(228, 210, 160); doc.setLineWidth(0.15);
            doc.line(innerX, yy + rowH + em * 0.28, innerX + innerW, yy + rowH + em * 0.28);
          }
        });
        cy += rowH + em * 0.56;
      });
      cy -= em * 0.56;
      cy += 1.6;
    }
    if (b.note) {
      cy += em * 0.3;
      const w = wrap(b.note, fs - 0.4, innerW, { i: true }); const yy = cy;
      ops.push(() => drawLines(w, innerX, yy, fs - 0.4, lh * 0.96, DIM));
      cy += w.lines.length * lh * 0.96;
    }
    const h = cy - y;

    if (draw) {
      if (isLookup) {
        doc.setFillColor(...CREAM); doc.setDrawColor(...GOLD); doc.setLineWidth(0.35);
        doc.roundedRect(x, y + hdrH / 2, colW, h - hdrH / 2, 3, 3, 'FD');
      }
      if (!isLookup) {
        doc.setFillColor(...qrTint(col, 0.72));
        doc.roundedRect(x + 0.35, bodyTop, 0.75, y + h - bodyTop, 0.37, 0.37, 'F');
      }
      drawTitle(b.title, b.icon, isLookup ? GOLD_INK : col, x + (isLookup ? 2 : 0), y, colW - (isLookup ? 4 : 0), hdrH, fs);
      ops.forEach(f => f());
    }
    return h;
  }

  // ---- Page furniture ----
  function pageTop(pg, i, draw) {
    let y = M;
    const bannerH = 12.5;
    if (draw) {
      doc.setFillColor(...NAVY);
      doc.roundedRect(M, y, contentW, bannerH, 3, 3, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(255, 255, 255);
      doc.text('PULP ALLEY · QUICK REFERENCE', M + 4.5, y + 6.6);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(205, 210, 225);
      doc.text(pg.sub, M + 4.5, y + 10.4);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(255, 255, 255);
      const sw = doc.getTextWidth('Success = 4+');
      doc.text('Success = 4+', M + contentW - 4.5, y + 6.9, { align: 'right' });
      doc.addImage(ic('die', '#ffffff'), 'PNG', M + contentW - 4.5 - sw - 5.8, y + 2.7, 4.8, 4.8);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6.8); doc.setTextColor(...GOLD);
      doc.text(`on any die  ·  page ${i + 1} of ${QR_PAGES.length}`, M + contentW - 4.5, y + 10.4, { align: 'right' });
    }
    y += bannerH + 2.6;

    // Remember strip: label in the style's own title shape, then four tips.
    const labelW = 25, tipW = (contentW - labelW) / 4, tfs = 7.6;
    let maxLines = 1;
    const tips = pg.remember.map(r => { const w = wrap(r.text, tfs, tipW - 8.2); maxLines = Math.max(maxLines, w.lines.length); return w; });
    const remH = maxLines * tfs * PT * 1.22 + 3.6;
    if (draw) {
      doc.setFillColor(...CREAM);
      doc.roundedRect(M, y, contentW, remH, remH / 2, remH / 2, 'F');
      const lh = 6;
      drawTitle('Remember', null, GOLD_INK, M + 1.4, y + (remH - lh) / 2, labelW - 3, lh, 6.6);
      tips.forEach((w, j) => {
        const tx = M + labelW + j * tipW;
        doc.addImage(ic(pg.remember[j].icon, '#7a5a0a'), 'PNG', tx + 1.4, y + remH / 2 - 2.3, 4.6, 4.6);
        const th = w.lines.length * tfs * PT * 1.22;
        drawLines(w, tx + 7.4, y + (remH - th) / 2, tfs, tfs * PT * 1.22, INK);
      });
    }
    y += remH + 3.6;
    return y;
  }

  function footer(draw) {
    if (!draw) return;
    const fy = pageH - 4.6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(130, 126, 120);
    doc.text('Pulp Alley Workshop · fan-made, from the Core Rules (2019)', M, fy);
    // Colour key on the right.
    doc.setFont('helvetica', 'bold');
    let cx = M + contentW;
    [...QR_CAT_ORDER].reverse().forEach(k => {
      const label = QR_CATS[k].label;
      cx -= doc.getTextWidth(label);
      doc.setTextColor(...qrHexRGB(QR_CATS[k].color));
      doc.text(label, cx, fy);
      cx -= 2.2;
      doc.setFillColor(...qrHexRGB(QR_CATS[k].color));
      doc.circle(cx + 0.9, fy - 0.75, 0.9, 'F');
      cx -= 3.2;
    });
  }

  // ---- Fit: split each page's sections between the two columns so they
  // end level, at the largest text size that fits both pages. ----
  const bottom = pageH - 8.5;
  const tops = QR_PAGES.map((pg, i) => pageTop(pg, i, false));
  const minGap = 3, maxGap = 6;
  function split(pg, fs) {
    const all = pg.columns.flat();
    const hs = all.map(b => box(b, 0, 0, fs, false));
    let best = null;
    for (let k = 1; k < all.length; k++) {
      const L = hs.slice(0, k), R = hs.slice(k);
      const lh = L.reduce((a, b) => a + b, 0) + minGap * (L.length - 1);
      const rh = R.reduce((a, b) => a + b, 0) + minGap * (R.length - 1);
      const worst = Math.max(lh, rh);
      if (!best || worst < best.worst) best = { worst, cols: [all.slice(0, k), all.slice(k)], hs: [L, R] };
    }
    return best;
  }
  let fs = 10;
  const fits = f => QR_PAGES.every((pg, i) => tops[i] + split(pg, f).worst <= bottom);
  while (fs > 6.4 && !fits(fs)) fs = Math.round((fs - 0.05) * 100) / 100;

  QR_PAGES.forEach((pg, i) => {
    if (i) doc.addPage();
    const top = pageTop(pg, i, true);
    const sp = split(pg, fs);
    sp.cols.forEach((col, ci) => {
      const x = M + ci * (colW + colGap);
      const heights = sp.hs[ci];
      const slack = bottom - top - heights.reduce((a, b) => a + b, 0);
      const gap = col.length > 1 ? Math.min(Math.max(minGap, slack / (col.length - 1)), maxGap) : 0;
      let y = top;
      col.forEach((b, bi) => { box(b, x, y, fs, true); y += heights[bi] + gap; });
    });
    footer(true);
  });

  doc.save('pulp-alley-quick-reference.pdf');
}

renderQuickReference();
document.getElementById('btn-qr-save-pdf').addEventListener('click', () => {
  downloadQuickReferencePDF().catch(err => { console.error(err); alert('Could not build the PDF: ' + err.message); });
});
