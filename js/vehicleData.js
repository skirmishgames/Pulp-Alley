// vehicleData.js
// Vehicle profiles, modifications, special rules and name lists for the
// Vehicle Cards page. Profiles and points come from Gadgets, Guns & Vehicles
// (Pulp Alley, 2014): Common Vehicles p. 7, Primitive p. 24, Boats and
// Airships p. 23, Airplanes p. 26, Vehicle and Gun Modifications p. 15-16.
// Rules text on the card is a short summary, not the book's wording.

const VEH_STYLES = {
  classical: { label: 'Classical pulp', accent: '#9e2a1e' },
  modern: { label: 'Modern', accent: '#e0601b' },
  scifi: { label: 'Sci-fi', accent: '#1593b8' },
};

// Movement rules every vehicle of a kind carries (GGV p. 23-25).
const VEH_CATEGORIES = {
  ground: { label: 'Ground vehicles', unit: 'Vehicle', driver: 'Driver', rules: [] },
  primitive: { label: 'Primitive vehicles', unit: 'Primitive vehicle', driver: 'Driver', rules: ['Limited Cruise', 'Limited Maneuver'] },
  boat: { label: 'Boats', unit: 'Boat', driver: 'Pilot', rules: ['Limited Cruise', 'Limited Maneuver'] },
  airship: { label: 'Airships and rotorcraft', unit: 'Airship', driver: 'Pilot', rules: ['Altitude', 'Limited Cruise', 'Limited Maneuver'] },
  plane: { label: 'Airplanes', unit: 'Airplane', driver: 'Pilot', rules: ['Flight'] },
};

// types: what the profile is called in each style. family: which name list.
// styles: the styles that offer it (all when missing). Horse-drawn vehicles are
// Classical only; dog sleds and paddle boats are not offered in Sci-fi.
const VEH_PRESETS = [
  { id: 'motorcycle', cat: 'ground', size: 1, pass: 1, rel: 'd6', special: ['Nimble', 'Open'], points: 2, family: 'bike',
    types: { classical: 'Motorcycle', modern: 'Motorbike', scifi: 'Speeder Bike' } },
  { id: 'sidecar', cat: 'ground', size: 1, pass: 2, rel: 'd6', special: ['Open'], points: 2, family: 'bike',
    types: { classical: 'Motorcycle & Sidecar', modern: 'Sidecar Bike', scifi: 'Twin-Pod Speeder' } },
  // Snowmobile: not a Gadgets, Guns & Vehicles profile. It is the Motorcycle with a second seat.
  { id: 'snowmobile', cat: 'ground', size: 1, pass: 2, rel: 'd6', special: ['Nimble', 'Open'], points: 2, family: 'sled',
    types: { classical: 'Snow Machine', modern: 'Snowmobile', scifi: 'Snow Speeder' } },
  { id: 'roadster', cat: 'ground', size: 2, pass: 2, rel: 'd8', special: [], points: 2, family: 'car',
    types: { classical: 'Roadster', modern: 'Sports Car', scifi: 'Sport Landspeeder' } },
  { id: 'coupe', cat: 'ground', size: 2, pass: 4, rel: 'd8', special: [], points: 2, family: 'car',
    types: { classical: 'Coupe', modern: 'Muscle Car', scifi: 'Landspeeder' } },
  { id: 'sedan', cat: 'ground', size: 2, pass: 5, rel: 'd8', special: [], points: 2, family: 'car',
    types: { classical: 'Sedan', modern: 'Sedan', scifi: 'Repulsor Sedan' } },
  { id: 'pickup', cat: 'ground', size: 2, pass: 6, rel: 'd8', special: ['Lumbering'], points: 2, family: 'truck',
    types: { classical: 'Pickup', modern: 'Pickup Truck', scifi: 'Cargo Skiff' } },
  { id: 'van', cat: 'ground', size: 2, pass: 6, rel: 'd8', special: ['Lumbering'], points: 2, family: 'truck',
    types: { classical: 'Delivery Van', modern: 'Panel Van', scifi: 'Hover Van' } },
  { id: 'truck', cat: 'ground', size: 3, pass: 10, rel: 'd10', special: ['Lumbering'], points: 3, family: 'truck',
    types: { classical: 'Cargo Truck', modern: 'Box Truck', scifi: 'Repulsor Hauler' } },

  { id: 'dogsled', cat: 'primitive', styles: ['classical', 'modern'], size: 1, pass: 2, rel: 'd6', special: ['Open'], points: 1, family: 'sled',
    types: { classical: 'Dog Sled', modern: 'Dog Sled', scifi: 'Dog Sled' } },
  { id: 'chariot', cat: 'primitive', styles: ['classical'], size: 1, pass: 2, rel: 'd6', special: ['Open'], points: 1, family: 'primitive',
    types: { classical: 'Chariot', modern: 'Rickshaw', scifi: 'Beast Chariot' } },
  { id: 'buggy', cat: 'primitive', styles: ['classical'], size: 1, pass: 2, rel: 'd6', special: [], points: 1, family: 'primitive',
    types: { classical: 'Buggy', modern: 'Pony Trap', scifi: 'Beast Cart' } },
  { id: 'carriage', cat: 'primitive', styles: ['classical'], size: 1, pass: 4, rel: 'd8', special: [], points: 2, family: 'primitive',
    types: { classical: 'Carriage', modern: 'Horse Carriage', scifi: 'Beast Carriage' } },
  { id: 'wagon', cat: 'primitive', styles: ['classical'], size: 2, pass: 6, rel: 'd8', special: ['Lumbering'], points: 2, family: 'primitive',
    types: { classical: 'Wagon', modern: 'Hay Wagon', scifi: 'Caravan Wagon' } },
  { id: 'coach', cat: 'primitive', styles: ['classical'], size: 3, pass: 8, rel: 'd8', special: ['Lumbering'], points: 3, family: 'primitive',
    types: { classical: 'Stagecoach', modern: 'Horse Coach', scifi: 'Caravan Coach' } },

  { id: 'kayak', cat: 'boat', styles: ['classical', 'modern'], size: 1, pass: 1, rel: 'd6', special: ['Open'], points: 1, family: 'boat',
    types: { classical: 'Kayak', modern: 'Jet Ski', scifi: 'Reed Skimmer' } },
  { id: 'canoe', cat: 'boat', styles: ['classical', 'modern'], size: 1, pass: 3, rel: 'd6', special: ['Open'], points: 2, family: 'boat',
    types: { classical: 'Canoe', modern: 'Inflatable Boat', scifi: 'Marsh Canoe' } },
  { id: 'runabout', cat: 'boat', size: 2, pass: 5, rel: 'd8', special: [], points: 3, family: 'boat',
    types: { classical: 'Runabout', modern: 'Speedboat', scifi: 'Swamp Speeder' } },
  { id: 'launch', cat: 'boat', size: 3, pass: 7, rel: 'd8', special: [], points: 4, family: 'boat',
    types: { classical: 'Launch', modern: 'Patrol Boat', scifi: 'River Hoverbarge' } },
  { id: 'cruiser', cat: 'boat', size: 3, pass: 10, rel: 'd10', special: [], points: 5, family: 'boat',
    types: { classical: 'Cabin Cruiser', modern: 'Motor Yacht', scifi: 'Sail Skimmer' } },
  { id: 'navallaunch', cat: 'boat', size: 4, pass: 14, rel: 'd10', special: [], points: 6, family: 'boat',
    types: { classical: 'Naval Launch', modern: 'Coast Guard Cutter', scifi: 'Patrol Hovercraft' } },

  { id: 'zeppelin', cat: 'airship', size: 1, pass: 2, rel: 'd6', special: [], points: 2, family: 'airship',
    types: { classical: '2-Man Zeppelin', modern: 'Light Blimp', scifi: 'Cloud Hopper' } },
  { id: 'rotorcraft', cat: 'airship', size: 2, pass: 4, rel: 'd6', special: [], points: 3, family: 'airship',
    types: { classical: 'Autogyro', modern: 'Rotorcraft', scifi: 'Airspeeder' } },
  { id: 'skyskiff', cat: 'airship', size: 3, pass: 7, rel: 'd8', special: [], points: 4, family: 'airship',
    types: { classical: 'Sky Skiff', modern: 'Tiltrotor', scifi: 'Repulsor Skiff' } },
  { id: 'cloudcruiser', cat: 'airship', size: 3, pass: 10, rel: 'd10', special: [], points: 5, family: 'airship',
    types: { classical: 'Cloud Cruiser', modern: 'Heavy Rotorcraft', scifi: 'Sky Barge' } },
  { id: 'navalairship', cat: 'airship', size: 4, pass: 14, rel: 'd10', special: [], points: 6, family: 'airship',
    types: { classical: 'Naval Airship', modern: 'Airship', scifi: 'Repulsor Barge' } },

  { id: 'helicopter', cat: 'plane', size: 3, pass: 2, rel: 'd8', special: [], mods: ['helicopter'], points: 3, defense: 1, family: 'airship',
    types: { classical: 'Helicopter', modern: 'Helicopter', scifi: 'VTOL Gunship' } },
  { id: 'gyrocopter', cat: 'plane', size: 2, pass: 1, rel: 'd8', special: [], mods: ['autogyro'], points: 2, defense: 2, family: 'airship',
    types: { classical: 'Autogyro', modern: 'Gyrocopter', scifi: 'Gyro Skimmer' } },
  { id: 'ultralight', cat: 'plane', size: 1, pass: 1, rel: 'd6', special: [], points: 1, defense: 1, family: 'plane',
    types: { classical: 'Ultralight', modern: 'Microlight', scifi: 'Sky Glider' } },
  { id: 'singleseat', cat: 'plane', size: 2, pass: 1, rel: 'd8', special: [], points: 2, defense: 2, family: 'plane',
    types: { classical: 'Single-Seat Fighter', modern: 'Jet Fighter', scifi: 'Starfighter' } },
  { id: 'twoseater', cat: 'plane', size: 3, pass: 2, rel: 'd8', special: [], points: 3, defense: 1, family: 'plane',
    types: { classical: 'Two-Seater', modern: 'Attack Jet', scifi: 'Two-Seat Bomber' } },
  { id: 'twinengine', cat: 'plane', size: 4, pass: 8, rel: 'd10', special: [], points: 4, defense: 0, family: 'plane',
    types: { classical: 'Twin Engine', modern: 'Business Jet', scifi: 'Light Shuttle' } },
  { id: 'trimotor', cat: 'plane', size: 4, pass: 12, rel: 'd10', special: [], points: 5, defense: 0, family: 'plane',
    types: { classical: 'Tri-Motor', modern: 'Airliner', scifi: 'Transport Shuttle' } },
];

// Vehicle Modifications (GGV p. 15). size: [min, max]. max 2 = may be taken twice.
// pass: change to passenger spaces. gun: adds a gun of that size.
const VEH_MODS = [
  { id: 'lightGun', name: 'Light Gun', points: 1, size: [1, 4], max: 2, gun: 'Light' },
  { id: 'mediumGun', name: 'Medium Gun', points: 2, size: [2, 4], max: 2, gun: 'Medium', pass: -2 },
  { id: 'heavyGun', name: 'Heavy Gun', points: 3, size: [3, 4], gun: 'Heavy', pass: -3 },
  { id: 'lightArmor', name: 'Light Armor', points: 1, size: [1, 4], armor: 1 },
  { id: 'mediumArmor', name: 'Medium Armor', points: 2, size: [2, 4], armor: 2 },
  { id: 'heavyArmor', name: 'Heavy Armor', points: 3, size: [3, 4], armor: 3, adds: ['Slow'] },
  { id: 'superHeavyArmor', name: 'Super-Heavy Armor', points: 4, size: [4, 4], armor: 4, adds: ['Slow', 'Lumbering'] },
  { id: 'amphibious', name: 'Amphibious', points: 1, size: [2, 4], cats: ['ground'] },
  { id: 'enclosed', name: 'Enclosed', points: 1, size: [2, 4] },
  { id: 'flyingCar', name: 'Flying Car', points: 1, size: [1, 2], cats: ['ground'] },
  { id: 'glacis', name: 'Glacis Plate', points: 1, size: [2, 4] },
  { id: 'mineDropper', name: 'Mine-Dropper', points: 1, size: [2, 4], pass: -1 },
  { id: 'nimble', name: 'Nimble', points: 1, size: [1, 1] },
  { id: 'racer', name: 'Racer', points: 1, size: [1, 2] },
  { id: 'reinforced', name: 'Reinforced', points: 1, size: [1, 4] },
  { id: 'reliable', name: 'Reliable', points: 2, size: [1, 4] },
  { id: 'smokescreen', name: 'Smokescreen', points: 1, size: [1, 4] },
  { id: 'spikeDropper', name: 'Spike-Dropper', points: 1, size: [2, 4], pass: -1 },
  { id: 'transport', name: 'Transport', points: 1, size: [2, 4], pass: 2 },
];

// Airplane Modifications (GGV p. 26). Planes use only these.
const VEH_PLANE_MODS = [
  { id: 'autogyro', name: 'Autogyro', points: 1, size: [1, 3] },
  // Autogyro with David Phipps' helicopter changes: 8" minimum move and a Hover stunt.
  { id: 'helicopter', name: 'Helicopter', points: 1, size: [1, 3] },
  { id: 'bombs', name: 'Bombs', points: 1, size: [2, 4] },
  { id: 'bombsight', name: 'Bombsight', points: 1, size: [4, 4], needs: 'bombs' },
  { id: 'fixedGun', name: 'Fixed Gun', points: 1, size: [1, 4], planeGun: 'fixed' },
  { id: 'floats', name: 'Floats', points: 1, size: [2, 4] },
  { id: 'rockets', name: 'Rockets', points: 1, size: [2, 4] },
  { id: 'superior', name: 'Superior', points: 1, size: [1, 4] },
  { id: 'swivelGun', name: 'Swivel Gun', points: 1, size: [3, 4], planeGun: 'swivel' },
  { id: 'twinMount', name: 'Twin-Mount', points: 1, size: [2, 4] },
];

// Guns (GGV p. 17).
const VEH_GUNS = {
  Light: { dice: 5, rel: 'd6', crew: 2 },
  Medium: { dice: 7, rel: 'd8', crew: 3 },
  Heavy: { dice: 9, rel: 'd10', crew: 4 },
};

// Gun Modifications (GGV p. 16). sizes: gun sizes allowed. replace: the gun's new name.
// Portable and Shielded are for field guns only, so they are left out.
const VEH_GUN_MODS = [
  { id: 'antiAircraft', name: 'Anti-Aircraft', points: 1, sizes: ['Light', 'Medium', 'Heavy'], text: 'May also fire aerial bursts.' },
  { id: 'advanced', name: 'Advanced', points: 1, sizes: ['Light', 'Medium', 'Heavy'], crew: -1 },
  { id: 'deathRay', name: 'Death Ray', points: 1, sizes: ['Light', 'Medium', 'Heavy'], replace: 'Death Ray', text: 'No bursts. May direct fire at a character, who may Dodge but not counter-attack.' },
  { id: 'fixedForward', name: 'Fixed Forward', points: 1, sizes: ['Light', 'Medium'], driver: true, text: 'Fired by the driver at the end of a maneuver, only when pointing straight at the target.' },
  { id: 'flamethrower', name: 'Flamethrower', points: 0, sizes: ['Light', 'Medium', 'Heavy'], replace: 'Flamethrower', text: 'Place the Long Burst at the vehicle and roll Firepower. Move it 1" forward per success.' },
  { id: 'grappling', name: 'Grappling Gun', points: 0, sizes: ['Medium', 'Heavy'], replace: 'Grappling Gun', text: 'Hooks an enemy vehicle within 12" if hits exceed its Size.' },
  { id: 'hullMount', name: 'Hull Mount', points: 0, sizes: ['Light', 'Medium', 'Heavy'], crew: -1, text: 'Fires only when the vehicle points straight at the target.' },
  { id: 'indirect', name: 'Indirect Fire', points: 1, sizes: ['Light', 'Medium', 'Heavy'], text: 'May fire at a target over 24" away and out of sight. Needs a ready marker.' },
  { id: 'nightVision', name: 'Night-Vision', points: 1, sizes: ['Light', 'Medium', 'Heavy'], text: 'Fires up to 24" in low visibility.' },
  { id: 'piercing', name: 'Piercing', points: 1, sizes: ['Light', 'Medium', 'Heavy'], text: 'Ignores 1 Armor with direct fire.' },
  { id: 'rangefinder', name: 'Rangefinder', points: 1, sizes: ['Medium', 'Heavy'], text: 'Re-roll one deviation die when firing a burst.' },
  { id: 'rapidFire', name: 'Rapid Fire', points: 1, sizes: ['Light', 'Medium', 'Heavy'], d8: true },
  { id: 'turret', name: 'Turret', points: 1, sizes: ['Light', 'Medium', 'Heavy'], text: '360° field of fire.' },
];

// Short rules summaries printed on the card. Keys match special names.
const VEH_RULES = {
  'Nimble': 'The driver may cruise before or after maneuvering.',
  'Open': 'Passengers may engage and be engaged by enemies in contact. Either side may move away on its activation.',
  'Lumbering': 'May only maneuver up to 4" if it changes direction.',
  'Slow': 'May not cruise more than 4".',
  'Limited Cruise': 'May not cruise unless it moved on the previous turn.',
  'Limited Maneuver': 'May not turn more than 90° per activation.',
  'Altitude': 'Flies at Ground, Low or High. Changes altitude once per activation as part of its move. At Ground it may only climb.',
  'Flight': 'Taxi or Take-Off at Ground. Land, Fly, Ground Attack or Air Attack at Low. Fly or Air Attack at High.',
  'Defense': 'Counts as Armor against shooting, guns and bursts, but only at Low or High altitude.',
  'Amphibious': 'Moves on land or water. Boat rules apply on water.',
  'Enclosed': 'Only passengers hanging on can be picked as a random target.',
  'Flying Car': 'Moves on land or through the air, using airship movement.',
  'Glacis Plate': '+1 Armor against attacks from the front.',
  'Mine-Dropper': 'Once per scenario, after moving, place a 3" Mines template behind the vehicle.',
  'Racer': 'After cruising, move a further 1d6" straight forward.',
  'Reinforced': '+1 Size against shooting and collisions.',
  'Smokescreen': 'Once per scenario, after moving, place Smoke. Shooting at or from the vehicle is -1d for the rest of the turn.',
  'Spike-Dropper': 'Once per scenario, after moving, place a 3" Spikes template behind the vehicle.',
  'Autogyro': 'Take off and land by moving 0" to 16" straight forward.',
  'Helicopter': 'Takes off and lands by moving 0" to 16". Must move at least 8" (not 16"). The pilot may use a Stunt to Hover instead of moving.',
  'Bombs': 'After placing a Ground Attack burst, place a second one 1d6" away in a random direction.',
  'Bombsight': 'Ground Attacks use the Heavy Burst and may be made from High altitude.',
  'Floats': 'May take off and land on water.',
  'Rockets': 'Once per scenario, fire 9d8 or a Heavy Burst as part of an Air Attack or low Ground Attack.',
};

// Card sizes at 300 dpi. mm for the PDF.
const VEH_CARD_SIZES = {
  standard: { label: 'Standard (2.5 x 3.5 in)', w: 750, h: 1050, mmW: 63.5, mmH: 88.9, perRow: 3, perCol: 3 },
  tarot: { label: 'Tarot (2.75 x 4.75 in)', w: 825, h: 1425, mmW: 69.85, mmH: 120.65, perRow: 2, perCol: 2 },
  large: { label: 'Large (3.5 x 5 in)', w: 1050, h: 1500, mmW: 88.9, mmH: 127, perRow: 2, perCol: 2 },
};
function vehAutoCardSize(size) {
  return size <= 1 ? 'standard' : size === 2 ? 'tarot' : 'large';
}

// Name lists by family and style. Original names, no real makes or film vehicles.
const VEH_NAMES = {
  classical: {
    bike: ['Thunderbolt Twin', 'Iron Comet', 'Blue Streak', 'Rattler', 'Hellcat Special', 'Night Owl', 'Black Hornet', 'Road Devil', 'Silver Arrow', 'Wildcat', 'Dispatch Rider', 'Flying Ace'],
    car: ['Black Phantom', 'Midnight Monarch', 'Silver Duchess', 'Stratoline Eight', 'Ambassador Royale', 'Gilded Lily', 'Coffin-Nose Special', 'Graveyard Shift', 'Tommy-Gun Taxi', 'Velvet Hammer', 'Speakeasy Express', 'Lucky Seven'],
    truck: ['Big Bertha', "Bootlegger's Bounty", 'Iron Mule', 'Red Ball Hauler', 'Old Faithful', 'Dockside Dray', 'Rumrunner', 'Mountain Goat', 'Brick Wagon', 'Lady Luck', 'Ironclad', 'Salvage King'],
    sled: ['Yukon Runner', 'Klondike Express', 'Northern Star', 'Gold Rush', 'White Wolf', 'Frostbite', 'Midnight Sun', 'Husky Express', 'Ice Queen', 'Snow Ghost', 'Polar Bear', 'Last Mail'],
    primitive: ["Widow's Carriage", 'Gold Rush Stage', 'Prairie Schooner', 'Midnight Hearse', "Pharaoh's Chariot", 'Klondike Express', 'Lantern Coach', 'Iron Wheel', "Tinker's Cart", 'Yukon Runner', 'Desert Rose', 'Old Glory'],
    boat: ['Sea Witch', 'River Queen', "Mermaid's Kiss", 'Harbour Ghost', 'Jade Dragon', 'Lucky Strike', 'Salt Lady', 'Typhoon', 'Delta Belle', 'Moonshine Belle', 'Barracuda', 'Shanghai Lily'],
    airship: ['Cloud Countess', 'Sky Leviathan', 'Iron Albatross', 'Silver Cloud', 'Zenith', 'Aurora', 'High Society', 'Storm Petrel', 'Celestial', 'Dragonfly', 'Sky Duchess', 'Empress of the Air'],
    plane: ['Thunder Hawk', 'Silver Swallow', 'Golden Gull', 'Skyrocket', 'Barnstormer', 'Jungle Clipper', 'Sky Gypsy', 'Storm Raven', 'Desert Falcon', 'Duchess of the Air', 'Spirit of Adventure', 'Wildcat Wing'],
  },
  modern: {
    bike: ['Nightshade', 'Viper', 'Blackout', 'Reaper', 'Switchblade', 'Overdrive', 'Redline', 'Afterburner', 'Venom', 'Nitro', 'Kickback', 'Wraith'],
    car: ['Night Runner', 'Steel Shark', 'Burnout', 'Blacktop', 'Hammerhead', 'Sidewinder', 'Mirage', 'Rogue Unit', 'Lowrider', 'Cold Cash', 'Last Exit', 'Getaway'],
    truck: ['Juggernaut', 'Big Rig', 'Road Hog', 'Workhorse', 'Wrecking Ball', 'Freight Train', 'Bulldozer', 'Overload', 'Long Haul', 'Payload', 'Dead Weight', 'Iron Horse'],
    sled: ['Whiteout', 'Snowblind', 'Frostbite', 'Tundra Runner', 'Ice Road', 'Blizzard', 'Aurora Run', 'Permafrost', 'Cold Front', 'Northern Lights', 'Husky Express', 'Black Ice'],
    boat: ['Riptide', 'Undertow', 'Tsunami', 'Black Marlin', 'Cartel Queen', 'Offshore', 'Wavebreaker', 'Coastline', 'Bluewater', 'Salt Runner', 'Night Tide', 'Smuggler'],
    airship: ['Nightbird', 'Eye in the Sky', 'Talon', 'Dust Devil', 'Hornet', 'Skylark', 'Sky Crane', 'Vulture', 'Chopper One', 'Searchlight', 'Rotor King', 'Skyhook'],
    plane: ['Jet Stream', 'Sky Pirate', 'Tango Delta', 'Red Eye', 'Cloud Nine', 'Bandit', 'Ghost Wing', 'Stratos', 'Contrail', 'Wild Card', 'Charter One', 'Sundowner'],
  },
  scifi: {
    bike: ['XR-7 Dune Wraith', 'Kestrel-9 Swoop', 'Vex-4 Racer', 'Scrapjack Swoop', 'Hollowfang Pursuit', 'Sandviper S-11', 'Talon-3 Scout', 'Redline Swoop', 'Ion Comet', 'Shard-12 Recon', 'Wasp-2 Interceptor', 'Rust Runner'],
    car: ['T-22 Dust Skimmer', 'Mirage V-6', 'Corvalis Courier', 'Sunrider X-4', 'Duneglider', 'Kade-5 Runabout', 'Starburst GT', 'Outrider Skim', 'Vanta Cruiser', 'Nebula LX', 'Rimward Rambler', 'Saltflat Racer'],
    truck: ['Mk II Cargo Skiff', 'Brakka Hauler', 'R-30 Repulsor Mule', 'Gantry-8 Freight Sled', 'Ore Crawler 9', 'Scavenger Crawler', 'Durasteel Ox', 'Krell Lifter', 'Outpost Supply Sled', 'Junkfort Hauler', 'Tharn Transport', 'Blastwall Carrier'],
    boat: ['SS-4 Swamp Speeder', 'Marsh Glider', 'Reef Skimmer', 'Bog Runner', 'H-9 Hydro Skiff', 'Tidecutter', 'Kelp-Lane Patrol', 'Mire Strider', 'Lagoon Courier', 'Deepwater Lancer', 'Saltwake', 'Drift Barge'],
    airship: ['C-12 Cloud Skiff', 'Gale Gunship', 'Stormcrow', 'V-9 Airspeeder', 'Highwind Transport', 'Sail Barge Majesty', 'Cirrus Patrol Skiff', 'Tempest Lifter', 'Updraft Taxi', 'Gilded Drifter', 'Thermal-7 Hopper', 'Opulence'],
    plane: ['Y-7 Hornet', 'Razor Interceptor', 'Firehawk', 'Starviper V-3', 'Nova Lancer', 'Ghost-6 Recon', 'Tri-Wing Raider', 'Halcyon Shuttle', 'Delta-9 Transport', 'Comet Courier', 'Corsair Gunboat', 'Dagger Striker'],
  },
};

const VEH_DIE_ORDER = ['d6', 'd8', 'd10', 'd12'];
const VEH_ARMOR_IDS = ['lightArmor', 'mediumArmor', 'heavyArmor', 'superHeavyArmor'];

function vehPresetInStyle(p, style) { return !p.styles || p.styles.includes(style); }
function vehPreset(id) { return VEH_PRESETS.find(p => p.id === id) || null; }
function vehModList(cat) { return cat === 'plane' ? VEH_PLANE_MODS : VEH_MODS; }
function vehModById(id) { return VEH_MODS.find(m => m.id === id) || VEH_PLANE_MODS.find(m => m.id === id) || null; }
function vehGunModById(id) { return VEH_GUN_MODS.find(m => m.id === id) || null; }
function vehSizeOk(mod, size) { return size >= mod.size[0] && size <= mod.size[1]; }
function vehSizeText(mod) {
  const [a, b] = mod.size;
  return a === b ? `Size ${a}` : b >= 4 ? (a <= 1 ? 'Any size' : `Size ${a}+`) : `Size ${a}-${b}`;
}

// Works out everything printed on the card from the form data.
// data: { cat, size, pass, rel, defense, points, special[], armor, mods{id:count}, guns[{size, mods[]}], notes }
function vehDerive(data) {
  const cat = VEH_CATEGORIES[data.cat] ? data.cat : 'ground';
  const isPlane = cat === 'plane';
  const size = Math.max(1, Math.min(4, +data.size || 1));
  const mods = data.mods || {};
  const warnings = [];
  const out = { cat, isPlane, size, armor: 0, defense: null, guns: [], specials: [], rules: [], modPoints: 0, warnings };

  let pass = Math.max(1, +data.pass || 1);
  let relIdx = Math.max(0, VEH_DIE_ORDER.indexOf(data.rel || 'd8'));
  const adds = [];
  const keywords = [];

  // Armor (ground, boats, airships)
  if (!isPlane && data.armor && data.armor !== 'none') {
    const m = vehModById(data.armor);
    if (m) {
      out.armor = m.armor;
      out.modPoints += m.points;
      keywords.push(m.name);
      (m.adds || []).forEach(a => adds.push(a));
      if (!vehSizeOk(m, size)) warnings.push(`${m.name} needs ${vehSizeText(m)}.`);
    }
  }

  // Other modifications
  vehModList(cat).forEach(m => {
    const n = Math.min(m.max || 1, +mods[m.id] || 0);
    if (!n || m.armor || m.gun) return;
    out.modPoints += m.points * n;
    if (!vehSizeOk(m, size)) warnings.push(`${m.name} needs ${vehSizeText(m)}.`);
    if (m.cats && !m.cats.includes(cat)) warnings.push(`${m.name} is for ground vehicles.`);
    if (m.needs && !mods[m.needs]) warnings.push(`${m.name} needs ${vehModById(m.needs).name}.`);
    if (m.pass) pass += m.pass * n;
    if (m.id === 'reliable') relIdx = Math.min(VEH_DIE_ORDER.length - 1, relIdx + 1);
    if (m.planeGun) return;
    if (m.id === 'transport' || m.id === 'reliable' || m.id === 'superior' || m.id === 'twinMount') return;
    adds.push(m.name);
  });

  // Guns
  if (isPlane) {
    const twin = !!mods.twinMount;
    if (mods.fixedGun) out.guns.push({ label: 'Fixed Gun', size: 'Light', firepower: `5${twin ? 'd8' : 'd6'}`, rel: 'd6', crew: 'Pilot', keywords: [] });
    if (mods.swivelGun) out.guns.push({ label: 'Swivel Gun', size: 'Light', firepower: `5${twin ? 'd8' : 'd6'}`, rel: 'd6', crew: '1', keywords: [] });
    if (twin && !out.guns.length) warnings.push('Twin-Mount upgrades guns, but this plane has none.');
  } else {
    let crewTotal = 0;
    const counts = { Light: 0, Medium: 0, Heavy: 0 };
    (data.guns || []).forEach(g => {
      const base = VEH_GUNS[g.size];
      if (!base) return;
      counts[g.size]++;
      const gm = VEH_MODS.find(m => m.gun === g.size);
      out.modPoints += gm.points;
      if (!vehSizeOk(gm, size)) warnings.push(`A ${g.size} Gun needs ${vehSizeText(gm)}.`);
      if (gm.pass) pass += gm.pass;
      let crew = base.crew, label = `${g.size} Gun`, d8 = false, driver = false;
      const kw = [];
      (g.mods || []).forEach(id => {
        const m = vehGunModById(id);
        if (!m) return;
        if (!m.sizes.includes(g.size)) { warnings.push(`${m.name} does not fit a ${g.size} Gun.`); return; }
        out.modPoints += m.points;
        if (m.crew) crew += m.crew;
        if (m.d8) d8 = true;
        if (m.driver) driver = true;
        if (m.replace) label = `${g.size} ${m.replace}`;
        else kw.push(m.name);
        if (m.text) out.rules.push({ key: m.name, text: m.text, gun: true });
      });
      crew = driver ? 0 : Math.max(1, crew);
      crewTotal += crew;
      out.guns.push({ label, size: g.size, firepower: `${base.dice}${d8 ? 'd8' : 'd6'}`, rel: base.rel, crew: driver ? 'Driver' : String(crew), keywords: kw });
    });
    if (counts.Heavy > 1) warnings.push('Only one Heavy Gun per vehicle.');
    if (counts.Light > 2 || counts.Medium > 2) warnings.push('Light and Medium Guns may be taken twice at most.');
    if (crewTotal > Math.max(0, pass - 1)) warnings.push(`The guns need ${crewTotal} crew besides the driver, but only ${Math.max(0, pass - 1)} seats are left.`);
  }

  if (pass < 1) { warnings.push('Not enough passenger spaces for these modifications.'); pass = 1; }
  out.pass = pass;
  out.rel = VEH_DIE_ORDER[relIdx];
  if (isPlane) out.defense = Math.max(0, (+data.defense || 0) + (mods.superior ? 1 : 0));

  // Specials: movement rules for the kind, then the profile's own, then modifications.
  const seen = new Set();
  const push = (k) => { if (k && !seen.has(k)) { seen.add(k); out.specials.push(k); } };
  VEH_CATEGORIES[cat].rules.forEach(push);
  (data.special || []).forEach(push);
  adds.forEach(push);
  if (seen.has('Open') && mods.enclosed) warnings.push('An Open vehicle may not be Enclosed.');
  if (seen.has('Open') && size > 2) warnings.push('Open is for Size 1-2 vehicles.');

  const rules = [];
  out.specials.forEach(k => { if (VEH_RULES[k]) rules.push({ key: k, text: VEH_RULES[k] }); });
  if (isPlane) rules.push({ key: 'Defense', text: VEH_RULES.Defense });
  const gunSeen = new Set();
  out.rules.forEach(r => { if (!gunSeen.has(r.key)) { gunSeen.add(r.key); rules.push(r); } });
  out.rules = rules;
  out.keywords = keywords;
  out.points = Math.max(0, +data.points || 0) + Math.ceil(out.modPoints / 2);
  return out;
}

function vehTypeLabel(presetId, style) {
  const p = vehPreset(presetId);
  return p ? (p.types[style] || p.types.classical) : '';
}

function vehRandomName(family, style, current) {
  const list = ((VEH_NAMES[style] || VEH_NAMES.classical)[family]) || VEH_NAMES.classical.car;
  const pool = list.filter(n => n !== current);
  return pool[Math.floor(Math.random() * pool.length)] || list[0];
}
