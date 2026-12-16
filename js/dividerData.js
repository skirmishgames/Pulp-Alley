// dividerData.js: the binder divider cards, the themes they come in, and the
// two styles each theme can be drawn in. Icons are keys of DIVIDER_ICONS
// (dividerIcons.js), chosen per theme so the symbol fits both the card type
// and the setting.

const DIVIDER_GROUPS = [
  { id: 'char', label: 'Characters' },
  { id: 'res', label: 'Resources and assets' },
  { id: 'adv', label: 'Adventure cards' },
  { id: 'veh', label: 'Vehicles' },
];

const DIVIDER_THEMES = [
  { id: 'pulp', label: 'Pulp', styles: [{ id: 'pulpParchment', label: 'Parchment' }, { id: 'pulpMagazine', label: 'Pulp magazine' }] },
  { id: 'modern', label: 'Modern', styles: [{ id: 'modernSplit', label: 'Diagonal split' }, { id: 'modernTactical', label: 'Tactical' }] },
  { id: 'retro', label: 'Retro sci-fi', styles: [{ id: 'retroPanel', label: 'Light panel' }, { id: 'retroHud', label: 'HUD', heavyInk: true }] },
  { id: 'space', label: 'Space opera', styles: [{ id: 'spaceBriefing', label: 'Briefing panel' }, { id: 'spaceStarfield', label: 'Starfield', heavyInk: true }] },
];

const DIVIDERS = [
  {
   "id": "leader",
   "title": "Leader",
   "subtitle": "Level 4",
   "group": "char",
   "color": "#B8651E",
   "icon": {
    "pulp": "laurel-crown",
    "modern": "star-medal",
    "retro": "astronaut-helmet",
    "space": "light-sabers"
   }
  },
  {
   "id": "sidekick",
   "title": "Sidekick",
   "subtitle": "Level 3",
   "group": "char",
   "color": "#2E6B3A",
   "icon": {
    "pulp": "rank-2",
    "modern": "rank-2",
    "retro": "vintage-robot",
    "space": "android-mask"
   }
  },
  {
   "id": "ally",
   "title": "Ally",
   "subtitle": "Level 2",
   "group": "char",
   "color": "#2D5A8C",
   "icon": {
    "pulp": "checked-shield",
    "modern": "checked-shield",
    "retro": "space-suit",
    "space": "energy-shield"
   }
  },
  {
   "id": "follower",
   "title": "Follower",
   "subtitle": "Level 1",
   "group": "char",
   "color": "#2B2B2B",
   "icon": {
    "pulp": "footsteps",
    "modern": "footsteps",
    "retro": "jetpack",
    "space": "bolter-gun"
   }
  },
  {
   "id": "villain",
   "title": "Villain",
   "subtitle": "Adversary",
   "group": "char",
   "color": "#8E2A24",
   "icon": {
    "pulp": "death-skull",
    "modern": "robber-mask",
    "retro": "alien-stare",
    "space": "mecha-mask"
   }
  },
  {
   "id": "creature",
   "title": "Creature",
   "subtitle": "Beasts and monsters",
   "group": "char",
   "color": "#5A3478",
   "icon": {
    "pulp": "claw-slashes",
    "modern": "wolf-head",
    "retro": "alien-bug",
    "space": "fish-monster"
   }
  },
  {
   "id": "gang",
   "title": "Gang",
   "subtitle": "Level 2 group",
   "group": "char",
   "color": "#4F5358",
   "icon": {
    "pulp": "meeple-group",
    "modern": "dark-squad",
    "retro": "mono-wheel-robot",
    "space": "dark-squad"
   }
  },
  {
   "id": "fireteam",
   "title": "Fireteam",
   "subtitle": "Level 2 group",
   "group": "char",
   "color": "#1F6466",
   "icon": {
    "pulp": "crosshair",
    "modern": "human-target",
    "retro": "laser-precision",
    "space": "target-laser"
   }
  },
  {
   "id": "custom",
   "title": "Custom",
   "subtitle": "Non-player characters",
   "group": "char",
   "color": "#6A7330",
   "icon": {
    "pulp": "eyeball",
    "modern": "eye-target",
    "retro": "beast-eye",
    "space": "cyber-eye"
   }
  },
  {
   "id": "associate",
   "title": "Associate",
   "subtitle": "Support cast",
   "group": "char",
   "color": "#7A4E2D",
   "icon": {
    "pulp": "id-card",
    "modern": "id-card",
    "retro": "id-card",
    "space": "id-card"
   }
  },
  {
   "id": "contacts",
   "title": "Contacts",
   "subtitle": "Resources",
   "group": "res",
   "color": "#8A5A2B",
   "icon": {
    "pulp": "candlestick-phone",
    "modern": "smartphone",
    "retro": "radar-dish",
    "space": "beam-satellite"
   }
  },
  {
   "id": "gear",
   "title": "Gear",
   "subtitle": "Resources",
   "group": "res",
   "color": "#5B6B3A",
   "icon": {
    "pulp": "backpack",
    "modern": "gym-bag",
    "retro": "energy-tank",
    "space": "belt-armor"
   }
  },
  {
   "id": "gadgets",
   "title": "Gadgets",
   "subtitle": "Resources",
   "group": "res",
   "color": "#2F6F8F",
   "icon": {
    "pulp": "ray-gun",
    "modern": "delivery-drone",
    "retro": "tesla-turret",
    "space": "robot-grab"
   }
  },
  {
   "id": "backup",
   "title": "Backup",
   "subtitle": "Resources",
   "group": "res",
   "color": "#4A5A6A",
   "icon": {
    "pulp": "walkie-talkie",
    "modern": "helicopter",
    "retro": "rocket",
    "space": "interceptor-ship"
   }
  },
  {
   "id": "minions",
   "title": "Minions",
   "subtitle": "Resources",
   "group": "res",
   "color": "#6B4A3A",
   "icon": {
    "pulp": "bully-minion",
    "modern": "spy",
    "retro": "robot-golem",
    "space": "battle-mech"
   }
  },
  {
   "id": "cult",
   "title": "Cult",
   "subtitle": "Resources",
   "group": "res",
   "color": "#5A2A4A",
   "icon": {
    "pulp": "cultist",
    "modern": "hooded-figure",
    "retro": "tentacles-skull",
    "space": "hooded-assassin"
   }
  },
  {
   "id": "gifts",
   "title": "Gifts",
   "subtitle": "Resources",
   "group": "res",
   "color": "#3F3A7A",
   "icon": {
    "pulp": "crystal-ball",
    "modern": "psychic-waves",
    "retro": "power-lightning",
    "space": "meditation"
   }
  },
  {
   "id": "assets",
   "title": "Assets",
   "subtitle": "Resources",
   "group": "res",
   "color": "#6A5A2A",
   "icon": {
    "pulp": "briefcase",
    "modern": "cash",
    "retro": "power-generator",
    "space": "cargo-crate"
   }
  },
  {
   "id": "challenge",
   "title": "Challenge",
   "subtitle": "Adventure cards",
   "group": "adv",
   "color": "#8A6A1A",
   "icon": {
    "pulp": "padlock",
    "modern": "key-card",
    "retro": "dial-padlock",
    "space": "processor"
   }
  },
  {
   "id": "peril",
   "title": "Peril",
   "subtitle": "Adventure cards",
   "group": "adv",
   "color": "#A03A1A",
   "icon": {
    "pulp": "dynamite",
    "modern": "hazard-sign",
    "retro": "radioactive",
    "space": "laser-warning"
   }
  },
  {
   "id": "reward",
   "title": "Reward",
   "subtitle": "Adventure cards",
   "group": "adv",
   "color": "#2F7A4A",
   "icon": {
    "pulp": "open-treasure-chest",
    "modern": "money-stack",
    "retro": "gold-bar",
    "space": "crystal-bars"
   }
  },
  {
   "id": "spoiler",
   "title": "Spoiler",
   "subtitle": "Adventure cards",
   "group": "adv",
   "color": "#3A3A3A",
   "icon": {
    "pulp": "drama-masks",
    "modern": "backstab",
    "retro": "double-face-mask",
    "space": "backstab"
   }
  },
  {
   "id": "vehicles",
   "title": "Vehicles",
   "subtitle": "Cars, boats and planes",
   "group": "veh",
   "color": "#8A2F2F",
   "icon": {
    "pulp": "jeep",
    "modern": "city-car",
    "retro": "ufo",
    "space": "starfighter"
   }
  }
];
