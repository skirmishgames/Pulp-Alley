# Pulp Alley Workshop

A free, fan-made workshop for **Pulp Alley 2nd Edition**: character cards,
Adventure cards, league rosters, a quick reference and a rules index, with
A4 print sheets ready to cut. Static site, no installs, no accounts and no
build step. Live at https://pulpalley.skirmishgames.app/.

Contact: skirmishgames.app@gmail.com

## Features

- **Home**: the landing page, with what the site is for, a tile for every page (Cards, League, Scenarios, Rules, Get the game), the latest fan scenarios and a count of what is saved in this browser. The logo in the top bar always comes back here.
- **Glossary** (`js/glossary.js`, under Rules): Dave's common Pulp Alley terms with Core Rules page references and a search box.
- **Official scenarios** (`js/officialScenarios.js`, under Scenarios): a spoiler-free guide to the published scenarios, with filters by book or series, genre, players and mode, and links to get them. Teasers describe story only.
- **Learn To Play** (`js/learn.js`, `css/learn.css`): an interactive walk through the free Quickstart rules for new players, in eight sections with three reading paths. `#learn/fight` opens a section directly. The text is our own wording, and the practice challenges are made up (not Fortune cards).
- **Character Cards** (the designer) — enter Name, Level, the six stats (Brawl, Shoot, Dodge,
  Might, Finesse, Cunning as dice pools), any number of Abilities, an optional
  flavor quote, and a starting Health die. The Portrait Image control sits
  right under the live card preview (next to Save/Download/New) rather than
  buried at the bottom of the form, so it's always in view. Upload your own
  character artwork with the file picker, or just drop an image file
  anywhere on the card preview — then zoom/drag it directly on the preview
  to frame it. Zoom runs from 0.3x up to 3x: 1x (the default) crops the
  image just enough to fill the portrait box edge-to-edge, same as before;
  below 1x shrinks the image so more of it fits — handy for a miniature
  photo with a lot of surrounding space — and the card's own background
  fills in as padding around it instead of forcing a crop.
- **Portraits are cropped to size on save** — hitting Save crops the
  stored portrait down to exactly what's framed at your current zoom/pan,
  instead of keeping the full uploaded photo around. This keeps your
  backup file small as you build up more cards, at the cost of the crop
  being permanent: re-zooming or re-panning further than what was saved
  needs the photo re-uploaded.
- **Duplicate** — "⧉ Duplicate" next to "New Card" makes a variation of
  the character you're currently editing: every field (Stats, Abilities,
  Quote, Theme, Card Background, the portrait art and its pan/zoom framing)
  carries over as-is, the name gets " (copy)" appended, and it's staged as
  a new, unsaved card — hit Save to keep both the original and the
  variation as separate cards in My Cards. Handy for a squad of similar
  Gang members, or a Leader's alternate-Level/alternate-loadout version.
- **Level, Health & Stats auto-fill by Card Type** — Leader, Sidekick, Ally,
  Follower, and Gang each have a rules-fixed Level, starting Health die, and
  starting stat-dice budget (Core Rules p. 8-9: Leader = Level 4/d10 with 4
  skills at 3d10 + 2 at 2d8, Sidekick = Level 3/d8, Ally = Level 2/d6,
  Follower = Level 1/d6*, Gang = Level 2 with its own model-based stats).
  Picking one of these as Card Type fills in Level, Health, and Stats
  immediately — all stay normal, editable fields afterward, so you can still
  hand-edit which specific skills got the higher tier, or make a homebrew
  exception. Villain/Creature/Custom aren't part of that table, so picking
  them never overrides values you already set. The d6* asterisk means no
  Down state — a Follower is knocked straight to Out on a failed Health
  check, and the card's Health bar reflects that (just D6* → OUT, no DOWN
  pill). Level itself is a dropdown limited to 0-4 — 4 is the rulebook
  maximum, so there's no reason to allow anything higher. A card saved
  before this change with a higher level (Level used to be a free-typed
  number) clamps to 4 the next time it's opened for editing.
- **Accent Color by Card Type (Gamegenic Prime Sleeves palette)** — each
  Card Type also defaults Accent Color to the matching Gamegenic Prime
  Sleeves color, so a card's look corresponds to the sleeve color you'd
  actually use for that role: Leader = Orange, Sidekick = Green, Ally =
  Blue, Follower = Black, Gang = Dark Gray, Villain = Red, Creature =
  Purple, Custom = Lime. Leader's orange is tuned toward yellow rather than
  red — a more red-leaning orange reads coral/pink once it's tinted light
  for the Stats/Card Type/Health backgrounds, and this stays unmistakably
  orange even at low opacity. It's a normal, editable color picker afterward —
  picking a Card Type or Card Background re-applies the default (same as
  Level/Health/Stats above), and a manual color choice sticks until the
  next time either of those changes. If Card Background is set to either
  Classical (parchment) variant, every Card Type defaults to plain black
  instead — a bright accent clashes with the aged-parchment look — until
  you pick your own color.
- **Stats and Abilities share one typeface, and one Ability Text Size
  dropdown, but size independently** — the Stats label ("Brawl", "Finesse",
  etc.) and dice-pool value (e.g. "3d10") render in Inter, the same family
  used for Abilities text, instead of the Rajdhani display face used for
  headline elements (Level, Card Type tag, Health pills). Changing the
  Ability Text Size dropdown (Small/Medium/Large/Extra Large) resizes both
  Stats and Abilities together, but only Abilities auto-shrinks below the
  picked size when its text is too long to fit — Stats has its own
  generous fixed row height that comfortably holds any of the four
  presets, so it always renders at exactly the size you picked, plain and
  predictable, regardless of how long the abilities run. Abilities' own
  auto-shrink lands as close to the picked size as its text allows: a
  whole-pixel search finds a size that fits, then a fine pass checks
  fractional sizes in the gap right above it, since line-wrapping only
  reflows text at specific pixel widths — dropping a single pixel can drop
  an entire wrapped line, so without this a card's Abilities text could
  land noticeably smaller than it needed to, with visible empty space
  above the health bar even though it didn't need to shrink nearly that
  far. This only ever recovers space inside a shrink that's already
  happening — it never grows the Abilities text past the picked size.
- **Reset Stats to Card Type** — a "↺ Reset to Card Type" button above
  Stats re-applies the current Card Type's p. 9 dice budget on demand — for
  snapping a hand-edited stat back to spec without having to reselect Card
  Type (which would also re-trigger the Level/Health/Accent Color auto-fill).
  Hidden for Gang (has its own model-based auto-fill) and Villain/Creature/
  Custom (no rulebook default).
- **No specific skill in a stat** — each stat's dice-type dropdown now
  offers 0 alongside the normal 6/8/10/12. Set a skill to 0 dice of 0 faces
  ("0" and "0") for a character who has no rating in it at all, and the
  card prints "–d–" in that row instead of the literal "0d0" — a clear,
  deliberate "nothing here" mark rather than something that reads as a
  data-entry mistake.
- **Ability autocomplete** — start typing an ability name and pick from all
  153 official abilities (Level 1–4 + Epic, transcribed from the Core Rules,
  plus the "New Special Burst Abilities" and "Non-Player Characters: Advanced
  Abilities" supplements) to fill in its exact rules text automatically. That
  text is a starting point, not locked in — edit it freely afterward to tweak
  wording or write a homebrew variant, same as the name. You can still type
  any custom/homebrew ability name from scratch — it just won't autocomplete.
- **Perk Library** — "Browse Perk Library" on the League Roster lists all 41
  perks by slot cost, as in the rulebook. Filter by slots, narrow by category
  (Resource points, Extra abilities, Roster and leadership, Combat and
  shooting, Dice and re-rolls, Fortune and recovery, Dominion), or
  search. The filters combine, the number on each chip follows the slot filter
  and search, and every perk shows its categories as small tags you can click
  to filter. The categories are this tool's own grouping, kept in
  `js/perkTags.js`, and a perk can sit in more than one.
- **Ability Library** — "Browse Ability Library" opens a searchable, filterable
  catalog of all 153 abilities sorted by level exactly as in the rulebook
  (Level 1 → 2 → 3 → 4 → Epic). Filter to one level, narrow by category
  (Melee, Ranged, Bursts and areas, Defence and recovery, Movement, Stealth
  and spotting, Skill dice and bonuses, Fortune and perils, Team and
  resources, Control and horror, Creatures and NPCs), or search by
  name/text. The three filters combine, and the number on each category chip
  follows the level and search you have set. Every ability shows its categories
  as small tags you can click to filter. The categories are this tool's own
  grouping, kept in `js/abilityTags.js` (the rulebook only sorts by level), and
  an ability can sit in more than one. Associate Abilities have no category row.
  Then hit + on any ability to add it straight to the character card you're
  building — the library stays open so you can add several in a row. It also
  won't let you add the same ability to a card twice, matching the rulebook's
  "No Duplicates" rule. Abilities above the current Card Type's level cap are
  shown dimmed and tagged "Above [Type] cap" — you can still add them for a
  homebrew exception, it's just flagged. The 6 abilities from the
  Non-Player-Characters supplement (Crush, Evasive, Occult, Torment, Toxin,
  Vicious) are tagged "NPC only" the same informational way — nothing stops
  adding one to a Villain/Creature card for a homebrew NPC.
- **Non-Player Characters (advanced rules)** — picking Villain or Creature as
  Card Type shows a reference note summarizing the NPC supplement: NPCs are
  Passive (resting, patrolling, or wandering) until an enemy comes within 12"
  or a nearby character attacks or is attacked, then Alert (Brawler, Shooter,
  or Scout) for the rest of the scenario, and normally can't perform actions
  except via an ability that includes one, while driving a vehicle, or when a
  scenario allows it. This is reference text for the tabletop, not a card
  field — the "NPC only" abilities above are the part that actually prints.
- **Ability rules warnings** — picking a Card Type shows the Core Rules p. 9
  skill-dice guideline for it (e.g. "Leader: pick 4 skills to start at 3d10,
  the other 2 at 2d8") above the Stats section, and the Abilities section
  checks your card against the p. 9 "Abilities Rules and Restrictions": too
  many abilities for the Card Type, an ability above the Level Restriction,
  the same ability twice (No Duplicates), two abilities reducing the same
  skill to no-dice (No-Dice), or two abilities that both prevent actions
  (No-Action). Like the League Roster warnings, these are informational only
  — nothing is blocked, since homebrew exceptions are common.
- **Starting-profile check** — under Stats, a warning appears when the card's
  Stats, Level or Health don't fit its Card Type's starting profile (Core
  Rules p. 9-10: Leader 4 skills at 3d10 and 2 at 2d8, Sidekick 3 at 3d8 and
  3 at 2d6, Ally 2 at 2d6 and 4 at 1d6, Follower all 1d6, Health d10/d8/d6/d6*;
  Gangs follow the p. 22 model-count formula). Abilities that add dice or
  shift dice-types are counted, so the rulebook's own Raven (4d10 Shoot via
  Marksman) passes. The check asks whether any legal starting allocation plus
  the card's abilities gives the stats shown, and flags the skills that are
  furthest off. Warning only, never a block, in line with the other rule
  checks. Villain, Creature, Custom, Backup and Associates aren't checked.
  Custom abilities can't be read, so the warning says they weren't counted.
  `js/statRules.js` holds the rules and the ability effects table.
- **Buying guide** — a top-level menu page (`#buying-guide`) that explains
  what to buy for Pulp Alley 2nd Edition: three starting lists, the books, the
  2nd Edition decks, how David Phipps builds his own Fortune deck, the 1st
  Edition decks (still usable), the new Solo and Horror cards, and the other
  card products. Every product links to its Pulp Alley store page. It carries
  no prices and no stock claims on purpose, because the store changes; the
  Pulp Alley store has both. A "Jump to" index at the top and a "Contents" link on each section keep scrolling short, and
  `#buying-guide/<section>` links (for example `#buying-guide/books`) open at that section.
  It is static HTML in `index.html`.
- **Rename an ability** — after picking an ability from autocomplete or the
  library, you can freely edit its displayed name (e.g. call Animal
  "Unarmed" to fit your character's genre) without touching what it actually
  does. The card keeps track of the ability's real rules-text identity
  underneath, shown as "Originally: Animal · reset" under the renamed field
  — rules checks (duplicates, no-dice, no-action, level cap) still key off
  the original ability, not the display name. Its description text is
  locked read-only once picked, so the rules stay exactly as printed —
  only the name is yours to customize. A freeform/homebrew ability (typed
  by hand, never picked from the catalog) keeps a fully editable text box.
- Cards render at true **Standard Playing Card size** — 2.5″ × 3.5″ at
  300dpi (750×1050px) — so exported PNGs are print-ready. The Card Type
  tag (top right) and the Health track pills (bottom) are sized for
  legibility at that print size, not just on screen.
- **Sci-Fi card background** — a Star Wars flavoured layout, not just a
  recolour: ice-blue header with a diamond Level badge, the portrait running
  to the card's left edge beside one merged Stats panel, steel-blue and navy
  lines, and slanted Health pills. Red is the card's Accent Color (the diamond,
  the dice values and the Health dice), and picking Sci-Fi sets it to red;
  it stays editable. The portrait box is 463×390 here instead of 440×430. The
  Star Wars fan set uses it.
- **Pulp background by default** — the Card Background dropdown defaults to
  Pulp, the aged-parchment look (saved as `classicalNoSkull`). The
  skull-watermark variant ("Classic") is no longer offered; a card saved with
  it still renders, and opens in the form as Pulp.
- **Modern and Case File** are separate layouts for modern settings. Modern is
  low ink: white header with a teal Level block, portrait level with the six
  Stats, die icons, outlined Health boxes. Case File is a typed dossier on
  cream paper, with a "FILE:" tab taken from the card's Theme, a tilted photo
  and a red Card Type stamp. Both apply to character cards; Associate and
  Asset cards keep their own layouts and take the theme's accent colour.
  Ivory and Light are there for anyone who wants a lighter-ink version of the
  original layout. A Dark theme used to round out the
  dropdown but has been removed — it wasn't practical to print — though any
  card saved with it before this change still renders correctly. Under
  Pulp, the DOWN and OUT health pills render in an opaque grey
  (matching the Might/Finesse/Cunning stat row) instead of a faint dark
  overlay — the Classical health bar itself is a solid olive-khaki color,
  so the old faint fill barely showed up against it and made DOWN/OUT hard
  to read. Ivory (warm off-white, easy on home inkjet/laser ink) and Light
  (pure white, lightest on ink) are both still one dropdown pick away; all
  four options keep clean corners with no accent lines.
- **Level badge** (top-left circle) — the level number is sized to fill the
  badge with much less surrounding empty space, while still staying clear
  of the ring even for an old saved card with a two-digit level from
  before Level became a 0-4 dropdown (see below). Under Classical, the
  badge itself is a bronze/brown medallion (dark ink ring, cream number)
  instead of a near-white cream circle — the white fill drew the eye away
  from the rest of the aged-parchment card.
- **Portrait aligned with Abilities, Stats tightened up to make room** —
  the portrait's left edge lines up with the Abilities text's left margin
  (rather than sitting flush against the card's literal edge) so the two
  columns of content read as aligned, and its right edge stays flush to
  the Stats table with no gap. Stats itself starts further right than it
  used to: its label-to-dice-value spacing is tighter, and its row
  backgrounds now extend all the way to the card's right edge instead of
  stopping short of it — the width that frees up goes to the portrait,
  which is meaningfully wider as a result.
- **Image Frame (off by default)** — a checkbox next to the Portrait Image
  picker controls the bordered look around the portrait. Off (the default)
  drops the accent-colored border entirely, giving the portrait the full
  box, and fills any transparent area of an uploaded PNG with the card's
  own background instead of a tinted box — so a transparent-background
  cutout blends directly into the card rather than sitting in a visible
  frame. On reproduces the original look: an accent-tinted fill behind
  transparent areas plus the bordered box. It's a per-card setting that
  saves and reloads with the card, like every other field.
- **Transparent portrait blending** — upload a character image with a
  transparent background (PNG/WebP/GIF) and, with Image Frame on, the
  portrait box's fill behind it uses the card's own accent tint instead of
  a mismatched neutral gray, so only the character stands out against the
  card's color scheme (with Image Frame off, see above — it blends with
  the card's plain background instead). Previously transparent areas
  flattened to solid black; images are now re-encoded to preserve alpha
  instead of forcing JPEG.
- **Character Cards** has a "← My Cards" button at the top of the form, so you can get back to your saved cards in one click. Anything not yet saved stays in the form.
- **Header menu**: **Cards Design** holds Character Cards, Adventure Cards, Vehicle Cards and Binder Dividers. **My Cards** is its own button next to it. The **Fan Made** menu holds the shared library: Cards, Vehicles and Gadgets. The **Scenarios** menu holds One-shots (`#scenarios`), Campaigns (`#campaigns`), Official scenarios and, under Create, the authoring tools. The Print page is opened from My Cards ("Print selected →"), keeps My Cards lit in the header, and has "← My Cards" to go back; `#print` still opens it directly.
- **My Cards** has two sections. **Characters** holds Leaders, Sidekicks, Allies, Followers, Villains, Creatures, Gangs, Custom, Associates and Backup. **Assets** holds the one-scenario resource cards from Core Rules p. 93-100: Contacts, Gear (with a Gadgets filter for Gear whose text starts "Gadget."), Minions, Cult and Gifts. Each section has its own Card Type filter and a count, the open section is remembered, and "← My Cards" in the designer opens the section of the card being edited. In Characters the cards are grouped under a heading per Card Type (Leaders, Sidekicks, Allies, Followers, Gangs, with a count), and the Sort setting orders the cards inside each group. The headings hide when a Card Type filter is set.
- **My Cards** — save cards locally in your browser (IndexedDB), edit or
  delete them later, no server required. Saving requires no confirmation
  unless the Name field is blank, in which case a quick "save it anyway as
  'Unnamed Character'?" prompt catches an accidental empty save before it
  becomes a nameless card buried in the list. Click cards to select as many
  as you want for the Print Sheet — selection isn't capped at 9 — or use
  "Select All" next to the counter to grab all of them in one click instead
  of one at a time — it's a toggle, so pressing it again clears the
  selection back to zero. Once anything is selected, a "Delete selected (N)" button
  appears next to Print selected. It asks once, names the cards, and moves
  them all to Recently Deleted. A search box finds a card by (partial,
  case-insensitive) name, and Select All only grabs whatever's currently
  shown — handy once you've got more cards than fit on one screen. A
  "Card Type" filter dropdown next to the search box narrows My Cards down
  to a single type (Leader, Sidekick, Ally, Follower, Villain, Creature,
  Gang, Custom) and combines with the Theme filter below, so e.g. "Leaders
  only from the Star Wars Theme" is one dropdown pick each. A "Sort"
  dropdown controls the display order: "Name" (the default) sorts
  alphabetically, and "Latest" sorts by most-recently saved or edited
  first — pick "Latest" to find the card you were just working on.
- **Recently Deleted (undo)** — deleting a card or roster no longer erases
  it on the spot. It moves to "Recently Deleted" (top bar, next to Export/
  Import Backup, with a "(N)" badge while anything's in there), where you
  can Restore it back to My Cards/your roster list or Delete Forever it for
  real. Anything left untouched for 30 days is purged automatically the
  next time the app loads — long enough to catch a mistake, not a permanent
  second copy of everything you delete.
- **Themes — organize cards into your own collections** — the Card
  Designer has an optional "Theme" field where you can type any category
  you like ("Die Hard", "Star Wars", "Cyberpunk" — anything) to group
  related cards. Once you've used a Theme on one card, it shows up in the
  field's autocomplete so you can reuse it on the next one instead of
  retyping it, and a "Filter by Theme" dropdown appears in both My Cards
  and the League Roster's "Add from My Cards" picker, so you can narrow
  either list down to just one Theme's cards. Leave it blank on any card
  that doesn't need one — Theme is entirely optional and has no effect on
  how the card itself renders. My Cards' Theme filter also offers a "No
  Theme" option (right after "All Themes") that shows only the cards you
  haven't assigned a Theme to yet — handy for catching stragglers before
  you tidy everything into Themes. To fix a typo or reorganize without
  opening every card, pick a Theme in the filter and hit "Rename Theme"
  (it's disabled until a real Theme is selected): every card currently in
  that Theme is bulk-updated to the new name in one go. Renaming to an
  existing Theme's name merges the two.
- **Affiliation — an optional sub-group within a Theme** — a second,
  independent grouping field for when a Theme has natural sub-groups (e.g.
  "Rebel", "Empire", "Mercenaries" within a "Star Wars" Theme, or
  "Protagonist"/"Antagonist" within "Die Hard"), instead of baking the
  sub-group into the Theme name itself (which would turn "Star Wars" into
  several unrelated Theme entries and break filtering/renaming "every Star
  Wars card" as one group). Works like Theme — same free-text field with
  autocomplete in the Character Cards tab, its own "Filter by Affiliation"
  dropdown (with a "No Affiliation" option) in My Cards and the League
  Roster's "Add from My Cards" picker, and its own "Rename Affiliation"
  button that bulk-renames every card carrying it. The two filters combine
  (e.g. Theme "Star Wars" + Affiliation "Rebel" together). Unlike Theme,
  Affiliation suggestions/options are always scoped to a Theme, since the
  same Affiliation name can be reused across unrelated Themes (e.g.
  "Protagonist"/"Antagonist" under both "Die Hard" and some other movie):
  the Designer's autocomplete only offers Affiliations already used with
  whatever Theme is currently typed there, and each filter dropdown only
  offers Affiliations already used within whatever Theme its own paired
  Theme filter is set to — so picking "Die Hard" never suggests/offers
  "Rebel", "Empire", or "Mercenaries". No Theme selected yet (a blank
  Designer Theme field, or "All Themes" in a filter) falls back to every
  Affiliation in use, since there's no Theme yet to scope by. Like Theme,
  Affiliation is purely for organizing and filtering on this site — it's
  optional, has no effect on how the card renders, and never appears on the
  printed card.
- **League Roster** — build a league following the Core Rules' roster math
  (p. 8): 10 base slots, Leader = 0 slots (1 per league), Sidekick = 3 slots
  (normally 1), Ally = 2, Follower = 1, Gang = 2. Add colleagues straight
  from your saved cards — every Card Type except Gang is one-copy-only in
  the picker (add it once and it drops off the list, same as a unique named
  character), but since a Gang (p. 21) represents a generic group of
  similar mooks rather than one unique character, the same saved Gang card
  can be added more than once — the picker keeps offering it (showing a
  running "N already on this roster" count) and each copy costs its own 2
  slots. Any other Card Type can opt into the same behaviour with the
  Character Cards "Non-Unique" checkbox — check it for a card that
  represents a type rather than a single named individual (e.g. a generic
  Rebel Commando or Scout Trooper Ally/Follower, as opposed to a named
  hero or villain), and it's then added and re-offered by the picker the
  same way a Gang is, still costing its own slots each time. Leave it
  unchecked (the default) for the usual one-copy-only unique character.
  The checkbox is hidden for Gang cards since they're already repeatable
  without it, and — like Theme and Affiliation — it's purely a roster-
  building convenience with no effect on how the card renders or prints.
  Colleagues are kept sorted automatically, highest Level first (Leader 4,
  Sidekick 3, Ally 2, Follower 1, per p. 8-9) — add them in any order and
  the list re-sorts itself, so you don't have to manually shuffle a Leader
  back to the top after adding an Ally first. Colleagues that share a
  Level keep whatever order you added them in. Browse and add any of the 41 official Background
  Perks (p. 22-26, plus later additions like Crewmates) — which permanently
  cost slots too — and watch the slot meter and rule warnings (too many
  Leaders/Sidekicks, over budget) update live. Save multiple named rosters
  and switch between them. Known perk errata is flagged too: Dominion is
  incompatible with Network of Supporters, Bastion of Science, and Call to
  Arms — the Perk Library shows this on Dominion's own entry, and picking it
  alongside any of the three triggers a roster warning.
- **Associates** (p. 27-28) — non-character support cast (a butler, a
  bartender, a mentor, and so on) that cost 1 roster slot each. Build one as
  its own Card Type in the Character Cards tab (see "Associate Card Type" below),
  then add it to a roster with "+ Add from My Cards" — the same picker
  pattern Colleagues already use, listing only your saved Associate cards
  and snapshotting its name, portrait, and abilities onto the roster.
  Warnings (informational only, same philosophy as everywhere else in the
  app) flag more than the normal 2-Associate starting cap, and the same
  Associate Ability reused across different Associates in the league. A
  roster saved under the old inline mechanic (type a name, pick 2 abilities
  from dropdowns directly on the roster) still loads correctly — it's
  migrated to the new card-based shape automatically the first time you
  open it, and Save Roster then persists the upgraded version.
- **Print Roster / Copy Roster / Download PDF** — the on-screen roster
  columns only show names and slot costs, which isn't enough at the table.
  These three buttons (top of the League Roster tab) all generate the same
  plain, ink-friendly reference sheet instead: league name and slot
  summary, every colleague with type and slot cost, and — the actual point
  of this — the *full rules text* of every perk and every Associate's
  chosen abilities, not just their names. Print Roster opens the browser's
  print dialog (from which you can also "Save as PDF"); Download PDF
  generates a ready-to-save file directly via the bundled PDF library, with
  real wrapped/paginated text rather than a fixed-size image, so it holds
  up whether the roster has 2 colleagues or 12; Copy Roster puts the same
  sheet on the clipboard (as rich formatted text where the browser
  supports it, so headings and bold survive) for pasting straight into
  Apple Notes, Google Docs, or anywhere else — no printer needed.
- **Gangs** — pick "Gang" as the Card Type and the Stats section becomes a
  "Current Models" field (default 5) that auto-fills Brawl/Shoot/Might as
  1d6 per 2 models and Dodge/Cunning/Finesse as a flat 1d6, matching the
  Gang rules (p. 21) — the auto-filled numbers stay normal, editable fields
  in case a perk or homebrew rule changes the math. The Health section
  switches to a model-count track (e.g. 5 → 4 → 3 → Out) instead of a
  die-based track, since gangs never roll Health checks. The Ability
  Library and autocomplete automatically filter to the 6 Gang-only
  abilities (Armed, Dangerous, Disciplined, Loyal, Mob, Sixth-Man) plus the
  specific Level 1-2 abilities Gangs are allowed to take (p. 22). The Health
  section also notes the Gangs & Horror errata: Gangs roll 1d6 for Horror
  checks, and may roll 1d6 to Recover from Horror cards/effects.
- **Associate Card Type** (p. 27-28) — a horizontal card for non-character
  support cast (a butler, a bartender, a mentor, and so on), a completely
  different layout and canvas shape from every other (portrait) Card Type:
  "Associate:" top-left with the character's name across the top on a
  dotted underline, a portrait centre-right with a margin from the card's
  edge, and the rest of the card given over to up to 2 Abilities. Picking
  Associate as Card Type hides Stats, Health, Level, and Quote entirely —
  none of them apply, per the rulebook — and the Ability Library/
  autocomplete switch to the 15 official Associate Abilities (p. 28)
  instead of the normal character catalog, though a custom/homebrew ability
  name and description still works too, same as ever (some official
  Associate cards use one-off abilities not in that list of 15). Associate
  cards save, load, duplicate, and filter in My Cards exactly like any
  other Card Type; see "Associates" (League Roster, below) for how a saved
  Associate card gets added to a roster. Not yet supported: fitting a
  landscape Associate card into the A4 Print Sheet's 3x3 grid (planned
  follow-up — see Print Sheet below).
- **Print Sheet (A4)** — pick any number of saved cards and lay them out on
  A4 page(s) at true size with crop marks, 9 per page (3x3 grid). More than
  9 selected spills onto as many pages as needed — each one labeled "Page N
  of M" and the heading summarizing the card/page counts — instead of being
  capped. Download as PDF (one file, all pages) or print directly from the
  browser either way; Download PNG stays available for a single page but is
  disabled once a sheet spans more than one, since a PNG can only hold one
  page's worth of image (Download PDF is the multi-page path). Associate
  cards (landscape) are skipped here rather than stretched into a portrait
  slot — the heading notes how many were left out. Fitting landscape cards
  into (or alongside) this grid is a planned follow-up.
- **Export / Import Backup** — every saved card and roster lives only in
  this browser's IndexedDB (see Data & privacy below), so "Export Backup" in
  the top bar bundles all of it — including portrait images and rendered
  card art, already embedded as data URLs on each record — into one JSON
  file, named `pulp-alley-backup-YYYY-MM-DD.json` using your computer's own
  local date (not UTC) — so it always matches whatever date it actually is
  where you are, even late in the evening when UTC has already rolled over
  to the next day. A Theme dropdown next to the button defaults to "All
  Themes" (everything, as above); picking a specific Theme instead exports
  only that Theme's cards, named e.g. `pulp-alley-backup-star-wars-YYYY-MM-DD.json`
  — handy for keeping exports small and self-contained once you've got a lot
  of cards across several Themes. A Theme-filtered export leaves rosters out
  entirely, since a roster can mix colleagues from more than one Theme, so
  there's no single Theme a roster itself belongs to. "Import Backup" reads
  any backup file back in — full or Theme-filtered — on this browser, a
  different browser, or a different device. Import merges by ID: anything
  in the backup overwrites a local card/roster with the same ID, but
  nothing already saved locally is deleted. Since everything lives only in
  this browser with no server copy, a dismissible reminder banner appears
  once 5 or more cards/rosters have changed since your last full (non-Theme-
  filtered) export — a nudge to back up before a cleared profile or a
  browser reinstall silently takes everything with it. It resets the clock
  on its own "Export Backup" button, or on the header one; dismissing it
  (✕) clears it for the rest of the session, and it reappears next time you
  reload if 5 more changes have piled up since.
- **Quick Reference** — a two-page cheat sheet distilled from the Core
  Rules, Terms & Flow v1.2, and the official Action Sequence reference.
  Every section title sits on a torn brush stroke in the colour of one of
  five categories (Turn & Activation, Fighting, Moving & Evading, Dice,
  Modifiers & Saves, Actions, Perils & Scenario), with its own icon and a
  faint rail of that colour beside the text instead of a box. There is a
  colour key at the foot of each sheet, a health ladder,
  +1/-1 modifier badges, numbered steps and die faces in place of prose
  where they fit. The content lives once in `js/quickRef.js` (QR_PAGES),
  which builds both the on-screen sheets and the "Save as PDF" file, so the
  two never drift apart. The PDF is drawn directly with jsPDF (not a
  screenshot) and picks the largest text size that keeps it to exactly two
  US Letter pages (it prints on A4 too, with "Fit to page").
- Fully offline-capable: fonts and the PDF library are bundled in the repo,
  no third-party CDN calls at runtime.
- **About** - what the tool is, where to buy the official game, how to send
  feedback through GitHub Issues, and notes on storage and printing. A "Support the project" block links to the Buy Me a Coffee page, and the footer on every page has a "Buy Ivan a coffee" link to the same place (https://buymeacoffee.com/skirmishgames). Both open in a new tab and neither is on cards or PDFs.

## Scenarios

- **Scenario Design** writes a scenario in the shape of the official ones: title and pulp quote, background, why your league is here, at a glance (players, type, table, deployment, turn limit, rewards), set-up, plot points, special rules, wrap-up and designer's notes. A map editor places plot points, terrain, areas and markers on a 2' to 4' table and warns when plot points are under 6" from a side or from each other. NPC cards from My Cards and Reward or Spoiler cards from the Adventure Deck can be attached. It saves as you type, prints as an A4 PDF (cards 9 to a page with crop marks, Adventure backs mirrored), and exports or imports a `.pulp-scenario.json` file to share with friends.
- **Fan Made Cards** (`#fan-cards`) lists ready-made card sets from `fancards/index.json`; each set is one file in `fancards/` in the same format as an Export Backup (cards only). "Add to My Cards" adds every card of the set that is not in My Cards yet and never changes or removes anything already there: cards keep fixed ids, so a set card the user already added (and maybe edited) is left alone, and running it again only adds what is missing. Because nothing is overwritten, no backup is needed first. Sets ship without portraits or card images; each card is drawn in the browser as it is added. The tile shows how many of the set's cards are already in My Cards, "Show in My Cards" opens My Cards filtered to the set's Theme, and "Preview cards" opens a preview page with every card drawn as it will look, grouped by Affiliation then Card Type (click a card to enlarge it). The preview saves nothing; the page has its own "Add to My Cards" button and marks cards already in My Cards. First set: Star Wars Cards (129 cards, Rebel, Empire and Mercenaries). To add a set, put its file in `fancards/` and an entry in `fancards/index.json` with `id`, `title`, `file`, `author`, `theme` (the cards' Theme) and `summary`.
- **Printable decks** (`js/clueDeck.js`) are Fan Made Cards entries with `"kind": "deck"`. They are not character cards: they print from their own page as one double-sided sheet (backs mirrored for a long-edge flip) and never go to My Cards. The set file has `header`, `backs` (`clue` and any others) and `cards` (`name`, `label`, `group`, `icon` from `js/dividerIcons.js`, `text`, `foot`, or `notes` and `lines` for a record card). Every set has its own address, `#fan-cards/<id>`.
- **Campaign guides** live at `#scenarios/guide/<movie>`. Give the movie a `"guide"` path in `scenarios/themes.json`; the file holds `sections` of `p`, `steps`, `list` and `table` blocks, with `**bold**` and `[links](#address)`. A campaign entry in `scenarios/index.json` may add `"label"` to replace "Part 2 of 4" on its badge, for parts played in any order.
- **Fan Made Vehicles** (`#fan-vehicles`) and **Fan Made Gadgets** (`#fan-gadgets`) work like Fan Made Cards and use the same index: give the entry `"kind": "vehicles"` or `"kind": "gadgets"`. A vehicle set file has a `vehicles` array (`id`, `group`, `formData`) and adds to My Vehicles. A gadget set is a card set of Gear cards.
- **Binder Dividers** (`#dividers`, in the Cards Design menu) makes divider cards for every card type the workshop makes: the ten character types, Contacts, Gear, Gadgets, Backup, Minions, Cult, Gifts, Assets, the four Adventure card kinds and Vehicles. Pick a theme (Pulp, Modern, Retro sci-fi or Space opera) and one of its two styles, tick the dividers you want (by group or one at a time) and download an A4 PDF: nine standard cards to a page with crop marks, print at 100%. Each theme has its own icons so the symbol fits the setting. The theme, style and selection are remembered in the browser. Data is in `js/dividerData.js`, drawing in `js/dividerRenderer.js` (canvas at 750 x 1050, 300 dpi) and the page in `js/dividers.js`. Icons in `js/dividerIcons.js` are from game-icons.net by Lorc, Delapouite, Skoll, sbed, Darkzaitzev and Willdabeast, under CC BY 3.0.
- **Resources** (`#resources`) holds free files to print for the table: 3D-printable status tokens (Ready/Activated, Fought, Hidden, Mounted/Unmounted, Can't shoot, Peril passed, Perilous area and two Horror skulls) 20 mm plot point markers (one major, minors 1 to 5), 20 mm hexagon weapon tokens (the John Wick Weapons set), and the 3", Short and Long burst templates at rulebook size, each as a Bambu Studio 3MF and an STL zip, plus a link to Binder Dividers. The token and template pictures in `assets/resources/` are drawn from the same geometry as the print files. Files live in `assets/print/3d/`. Jump links scroll to a section without changing the address.
- **Fan scenarios** shows one card per movie (`theme` in `scenarios/index.json`, `Original` for the rest), described in `scenarios/themes.json` (with an optional `art` cover picture, a path relative to `scenarios/`). A card opens that movie's page (`#scenarios/theme/<slug>`). An entry with `campaign` (`name`, `part`, `of`, optional `note`) is labelled and listed in play order. Searching or filtering (genre, number of players, type, Playtested) lists matching scenarios from every movie. The Players and Type choices only list what a fan scenario offers ("2 to 4" counts as 2, 3 and 4 players), and the Type filter stays hidden until at least two types are in use, so there is no Co-op or Solo option yet. Each one opens as a page (`#scenarios/<id>`), prints as a PDF, copies into Scenario Design, and has a Send playtest feedback email. A scenario built for a particular terrain set names it in `terrainSet` (in `scenario.json` and its `index.json` entry), which shows as a tag on the list and the scenario page and as a row in the PDF. A scenario counts as Playtested after 3 reports.
- **Vehicle Cards** (Cards menu) makes cards for cars, primitive vehicles, boats, airships and airplanes from Gadgets, Guns & Vehicles (2014). Pick one of the book's 30 profiles and it fills Size, Passengers, Reliability, Defense, Special and Points. Add armor, guns (each with its own gun modifications) and vehicle or airplane modifications, and the card works out Passengers, Armor, Reliability, the extra Special rules and the total points (two modification points per Gear point, GGV p. 15). Warnings flag a modification that is too big for the vehicle, guns without enough crew seats, and Open with Enclosed. Three styles: Classical pulp, Modern and Sci-fi. Each style offers the vehicles of its era: Classical has all 30, Modern drops the horse-drawn vehicles, and Sci-fi also drops the dog sled, kayak and canoe. Switching style on a vehicle the new style does not offer moves it to the nearest profile it does (same kind, closest Size, then closest seats). Each style renames the vehicle types (a Coupe is a Muscle Car in Modern and a Landspeeder in Sci-fi) and has its own list of 12 names per vehicle family, with a dice button to roll one. Card size follows Size: Standard (2.5 x 3.5 in) for Size 1, Tarot (2.75 x 4.75 in) for Size 2, Large (3.5 x 5 in) for Size 3 and 4, or pick one. Upload image sits right under the card preview (or drop an image on the card), with zoom, pan, sepia and remove controls once an image is in. With no image uploaded, the card shows a drawing of the vehicle in the card's style (1930s for Classical, today's for Modern, wheel-less repulsor craft for Sci-fi; `js/vehicleIcons.js`). The card has a Reliability track to mark damage (d12 to Wreck) and a seat for every passenger, driver first. Vehicles save to My Vehicles (own IndexedDB store, in backups and Recently Deleted) and print as an A4 PDF with crop marks, 9 Standard or 4 Tarot or Large cards to a page. Profiles, modifications, rules summaries and names live in `js/vehicleData.js`, drawing in `js/vehicleRenderer.js`.
- **Adventure Cards** image upload sits right under the card preview, like Vehicle Cards: an "Upload image" button (it becomes "Change image"), drop an image on the card, then zoom, pan, sepia and remove. The art prints on the front only, so uploading from the Back view flips to the Front.
- **Scenario Generator** rolls a whole scenario in one click: a genre and place, a shape (the six Core Rules scenarios plus Extraction and Hold the Centre), five plot points where each minor does a different job, 1 to 3 special rules, a timed twist, an optional spoiler card, a victory condition and a call to action. Options pick the type (Versus, Co-op, Solo), players, genre, size, non-player characters and the plot point cards. By default the plot point challenges and rewards come from the Adventure Deck (2024): the generator picks one of its 47 Scenario cards per plot point to suit its kind (an object, a person, a clue, a lock in the way), shows each card in full, and puts the spoiler card in with them. Switch to Core rules for Fortune and Reward cards instead. Every part can be locked or re-rolled on its own. The whole scenario is in the address (`#scenario-gen/<code>`), so a link opens the exact same one. It copies as text, and **Open in Scenario Design** sends it to the editor to adjust, map and print. The tables live in `js/scenarioGenData.js`: the Adventure Deck Scenario cards (PA SC 001 to 047, `SG_DECK`), plot point names from the Core Rules d10 tables (p. 78), 14 genres, 8 shapes, 15 plot point jobs, 25 special rules, 12 twists and 3 spoiler cards. Parts that conflict (two rules that both limit line-of-sight, say) are never combined. To add content, add an entry to the right table; no other code changes.
- **Adventure Deck option**: a scenario can offer Scenario cards from the Adventure Deck (2024) in place of the Reward cards. Set `card` (1 to 47, a PA SC number) on each plot point and `adventureDeck` (`stack`: `named` or `shuffled`, `note`, and `spoiler`: 48 to shuffle in the Red Herring). The page and the PDF then list each card with its challenge and the steps (`scDeckOption` in `js/scenarios.js`). Rewards and Fail effects are only on the printed cards. Avoid Horror cards (006, 012, 036, 037) unless the scenario uses Horror, NPC cards (045, 046) unless it says which NPC, and cards that move the marker (008, 016, 020, 025, 034, 042) on fixed objects.
- **Design guide** covers the parts of a scenario, plot points, deployment, twists, NPCs, common special rules (with book pages) and playtesting, plus a spark generator.
- **Submit** packs a scenario into a submission file and opens a pre-filled email to skirmishgames.app@gmail.com.

### Publishing a fan scenario

Submissions arrive by email as a `.pulp-scenario.json` file. To publish one:

```
node tools/add-submission.js submission-the-title.pulp-scenario.json [--playtested] [--summary "One line for the list"] [--theme "Movie name"]
```

The script strips anything that looks like HTML, keeps only the fields the site uses, saves card pictures as PNG files in `scenarios/<id>/cards/`, writes `scenarios/<id>/scenario.json` and adds the entry to `scenarios/index.json`. Commit and push to put it live.

- `node tools/add-submission.js --list` shows the entries.
- `node tools/add-submission.js --feedback <id> <count>` records playtest reports; 3 or more marks it Playtested.
- `node tools/add-submission.js --remove <id>` takes one off the list.

## Using it locally

No build step, and no `type="module"` scripts — every script is a plain
`<script src="...">`, loaded in dependency order, specifically so the app
works the same whether it's served or opened directly. Any static file
server works:

```bash
npm run start        # python3 -m http.server 8000
# then open http://localhost:8000
```

or just open `index.html` directly in a browser by double-clicking it —
file uploads, canvas rendering, IndexedDB, and the PDF download button
(`window.jspdf`, bundled at `js/vendor/jspdf.umd.min.js`) all work fine
from `file://`.

## Deploying to GitHub Pages

1. Create a new GitHub repo and push this folder's contents to it.
2. In the repo, go to **Settings → Pages**, set **Source** to the `main`
   branch (root), and save.
3. Your app will be live at `https://<your-username>.github.io/<repo-name>/`.

## Printing tips

- When printing the A4 sheet, set your print dialog to **100% / Actual
  size**. Do **not** use "Fit to page" — that will scale the cards away from
  their true 2.5″×3.5″ size.
- The crop marks sit just outside each card edge so you can trim with a
  straight edge or guillotine cutter.
- For the crispest results, use "Download PDF" and print that file rather
  than printing straight from the browser tab.
- Quick Reference's "Save as PDF" produces exactly 2 pages — the whole
  cheat sheet across two sheets of US Letter, no double-siding needed.

## Rules Index and the Quickstart

The Rules Index lists about 600 keywords with the book and printed page where
the rule lives. For the 82 Core Rules keywords that the free Pulp Alley
Quickstart Rules also explain (dice, moving, perils, challenges, Health,
fighting, plot points, recovery, set-up, wrap-up, ten abilities and three
perks), a "Quickstart text" button opens the rule as the Quickstart words it,
with the Quickstart page and the Core Rules page for the full version. A
"Quickstart text only" checkbox lists just those. An A to Z bar above the
table shows one letter's keywords at a time (numbers sit under #), so there is
less scrolling. Picking a letter clears the search, starting a search goes back
to all letters, and the bar follows the book, type and Quickstart filters. Everything the Quickstart
leaves out (bursts, stealth, horror, vehicles, most abilities and perks, the
other books) stays a page reference.

The text lives in `js/rulesIndexQuickstart.js`, keyed by the keyword in
`js/rulesIndexData.js`. The wording is the Quickstart's. The only changes are
punctuation (long dashes become colons or commas), two typo fixes and a table
written out as list items. Where the Quickstart's wording is shorter than the
Core Rules (the sample-league abilities, for example), the Core Rules page is
the final word, and the page says so.

## Tests

```
npm install
npx playwright install chromium   # once per computer
npm test
```

`test/smoke.js` checks that every scenario and fan card set listed in the index files exists and parses, then opens every page in the top menu and every fan scenario in Chromium. It fails on any script error or on a page that stays empty. Run it before pushing.

## Project structure

```
index.html          Single-page app (Character Cards / Adventure Cards / Vehicle Cards / My Cards / League Roster / Print Sheet / Quick Reference / Rules Index / About)
css/styles.css       App UI styling
css/fonts.css         Self-hosted Inter + Rajdhani font faces
js/cardRenderer.js    Canvas renderer for a single card (750x1050px portrait; 1050x750px landscape for the Associate Card Type)
js/roster.js          A4 sheet layout (3x3 grid + crop marks)
js/db.js               IndexedDB wrapper for saved cards + rosters, backup export/import
js/app.js               Form wiring, portrait drag/zoom, gallery, exports, roster logic
js/quickRef.js          Quick Reference content, icons, on-screen sheets and the two-page PDF
js/abilitiesData.js     Full 153-ability catalog (Level 1-4 + Epic, incl. Special Burst and NPC-only abilities) + 6 Gang-only abilities
js/abilityTags.js       Ability Library categories (Melee, Ranged, Bursts and areas, ...) for every ability
js/perkTags.js          Perk Library categories (Resource points, Extra abilities, Dominion, ...) for every perk
js/rulesIndexData.js    Rules Index keywords -> book + printed page (Core Rules, Gadgets Guns & Vehicles, Vice Alley)
js/rulesIndexQuickstart.js  Rule text from the free Quickstart for the Core Rules keywords it explains
js/scenarioGenData.js   Tables for the Scenario Generator (genres, shapes, plot point jobs, rules, twists)
js/scenarioGen.js       Scenario Generator: rolling, locking, share code, copy, hand-over to Scenario Design
js/perksData.js         Full 41-perk catalog (Background Perks, p. 22-26 + later additions)
js/associatesData.js    Full 15-ability catalog (Associate Abilities, p. 27-28)
js/rosterRules.js       League roster slot math (p. 8), incl. Gang + Associate cost
js/vendor/jspdf.umd.min.js   Bundled PDF export library
assets/fonts/           Self-hosted woff2 font files
test/smoke.js        Smoke test (dev-only): checks the scenario and fan card data, then opens every page and fan scenario in Chromium
```

## Data & privacy

Everything happens in your browser. Saved cards and uploaded portraits are
stored in your browser's IndexedDB and never leave your machine — there's no
backend, no accounts, and nothing is uploaded anywhere. That also means
storage is local to one browser on one device: it won't follow you to a
different browser or a new computer, and clearing that browser's site data
wipes it. Use Export Backup periodically, or before switching browsers/
devices, to avoid losing your work.

## Rules reference

Card fields follow the *Pulp Alley 2nd Edition Core Rules* character profile
(Brawl, Shoot, Dodge, Might, Finesse, Cunning, Abilities, Health) and the
Health track (starting die → ... → d6 → Down → Out).

## After changing js/ or css/

Run `npm run stamp` before committing. It updates the version on each script and stylesheet link in `index.html`, so browsers don't mix old and new files. `npm test` fails if you forget.
