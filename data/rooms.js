// ============================================================
// ROOMS, COMFORT + RESTED (v1.70, Jesus 2026-12-07: archive/plans-done/BUILDING_PROPOSAL.md, approved in full).
// Doors on your home's back wall lead to rooms you walk around in. Your best house sets how
// many rooms you can have; Building level sets which ones you can build (Planksworth, 🚪 Rooms).
// Every room adds Comfort; Comfort sets how long Rested lasts. Rested heals a trickle outside the village.
// Each room has one Honest / Flashy upgrade (pick one; switching = pay the other side's price).
// Rules: src/systems/rooms.js, src/systems/comfort.js. Windows: src/roomUi.js. Drawing: src/scenes/HouseScene.js.
// PLACEHOLDER wording everywhere (names from Jesus's brief).
// ============================================================
window.FUP = window.FUP || {};

FUP.roomData = {
  slots: [2, 4, 6],          // rooms per house: Cottage, Stone House, Manor (your best house counts)
  floor: { w: 10, h: 6 },    // a room's floor in squares
  comfortEach: 2,            // every room built: +2 Comfort
  upgradeShare: 0.5,         // an Honest / Flashy upgrade costs half the room's price
  flashyComfort: 2,          // a Flashy upgrade: +2 Comfort

  // The 10 rooms, in the order the Carpenter lists them. level = Building level. cost: the shared format.
  // fixtures: what stands in the room (tx, ty on the room's floor; w, h in squares). act = what tapping it does.
  rooms: {
    rest:     { name: 'Rest Room', emoji: '🔥', level: 10, cost: { coins: 6000, items: { plank: 20 } },
                blurb: 'A fireplace and a big chair. Sit by the fire: Rested, without sleeping.',
                fixtures: [{ id: 'fire', tx: 4, ty: 0, w: 2, h: 1, emoji: '🔥', sprite: 'place_fireplace', act: 'fire', label: '🔥 Sit by the fire' },
                           { id: 'chair', tx: 6, ty: 1, w: 1, h: 1, emoji: '💺', sprite: 'place_chair', act: 'fire', label: '💺 Sit' }] },
    kitchen:  { name: 'Proper Kitchen', emoji: '🍳', level: 12, cost: { coins: 8000, items: { plank: 25 } },
                blurb: 'Cooking at home: 5% less burning, and a 10% chance of one extra dish.',
                burnCut: 0.05, extraDish: 0.10,
                fixtures: [{ id: 'range', tx: 3, ty: 0, w: 4, h: 1, emoji: '🍳', act: 'kitchen', label: '🍳 Kitchen' }] },
    trophy:   { name: 'Trophy Hall', emoji: '🏆', level: 15, cost: { coins: 9000, items: { plank: 30 } },
                blurb: 'A trophy for every boss you\'ve beaten, and your keepsakes. Each trophy here: +1 Comfort.',
                fixtures: [{ id: 'shelf', tx: 1, ty: 0, w: 8, h: 1, emoji: '🏆', act: 'trophy', label: '🏆 Trophies' }] },
    drill:    { name: 'Drill Yard', emoji: '🎯', level: 18, cost: { coins: 10000, items: { plank: 30 } },
                blurb: 'Sergeant Bruise lets you fight a practice copy of anything you\'ve beaten. You can\'t die. 10% XP.',
                practiceXp: 0.10, outdoor: true,
                fixtures: [{ id: 'bruise', tx: 4, ty: 1, w: 1, h: 1, emoji: '💂', sprite: 'npc_bruise_map', act: 'drill', label: '💂 Sergeant Bruise' },
                           { id: 'dummy', tx: 6, ty: 1, w: 1, h: 1, emoji: '🎯', sprite: 'deco_scarecrow', act: 'drill', label: '🎯 Practise' }] },
    greenhouse: { name: 'Greenhouse', emoji: '🪴', level: 22, cost: { coins: 14000, items: { plank: 40 } },
                blurb: '4 indoor pots. Anything you could plant outside, at normal speed. They never need water.',
                pots: 4,
                fixtures: [{ id: 'pots', tx: 2, ty: 1, w: 6, h: 1, emoji: '🪴', act: 'greenhouse', label: '🪴 Pots' }] },
    cellar:   { name: 'Root Cellar', emoji: '🧺', level: 26, cost: { coins: 16000, items: { plank: 40 } },
                blurb: 'Holds 6 dishes. 1 real day: +1 star, 3 days: +1 more (each star +20% healing and price). Forget them 7 days: Suspicious Leftovers.',
                holds: 6, starDays: [1, 3], spoilDays: 7, starBoost: 0.2,   // (v1.71, Jesus) each star gained here: +20% healing and sell price (only cellar stars count)
                fixtures: [{ id: 'racks', tx: 2, ty: 0, w: 6, h: 1, emoji: '🧺', act: 'cellar', label: '🧺 Cellar shelves' }] },
    maproom:  { name: 'Map Room', emoji: '🗺️', level: 30, cost: { coins: 20000, items: { plank: 50 } },
                blurb: 'A big table map of every place you\'ve been: scrap piles, traps, what\'s new. No travel.',
                fixtures: [{ id: 'table', tx: 3, ty: 2, w: 4, h: 2, emoji: '🗺️', act: 'maproom', label: '🗺️ The map' }] },
    parlor:   { name: 'Parlor', emoji: '🫖', level: 34, cost: { coins: 24000, items: { plank: 50 } },
                blurb: 'Villagers whose homes you fixed drop by: one a day. A line and a small gift.',
                visitors: 1,
                fixtures: [{ id: 'sofa', tx: 3, ty: 0, w: 3, h: 1, emoji: '🛋️', act: 'parlor', label: '🫖 The Parlor' }] },
    aquarium: { name: 'Aquarium', emoji: '🐠', level: 38, cost: { coins: 28000, items: { plank: 60 } },
                blurb: 'One of each fish kind you\'ve caught, in a tank. Each kind: +1 Comfort. They swim. That\'s it.',
                fixtures: [{ id: 'tank', tx: 2, ty: 0, w: 6, h: 1, emoji: '🐠', act: 'aquarium', label: '🐠 The tank' }] },
    cinema:   { name: 'Cinema Room', emoji: '🎬', level: 42, cost: { coins: 32000, items: { plank: 60 } },
                blurb: 'Seats and a screen. Watch any cutscene you\'ve already seen again. +3 Comfort.',
                comfort: 3,
                fixtures: [{ id: 'screen', tx: 2, ty: 0, w: 6, h: 1, emoji: '🎬', act: 'cinema', label: '🎬 Watch' }] },
  },
  order: ['rest', 'kitchen', 'trophy', 'drill', 'greenhouse', 'cellar', 'maproom', 'parlor', 'aquarium', 'cinema'],

  // Honest (practical) vs Flashy (+2 Comfort, works a little differently). One per room.
  upgrades: {
    rest:       { honest: { name: 'Proper Mattress', blurb: 'Sleeping in your bed gives 15 extra Rested minutes.', bedMinutes: 15 },
                  flashy: { name: 'Velvet Chaise', blurb: '+2 Comfort. Sitting by the fire gives 10 extra Rested minutes.', fireMinutes: 10 } },
    kitchen:    { honest: { name: 'Cast-Iron Hood', blurb: 'Another 5% less burning.', burnCut: 0.05 },
                  flashy: { name: 'Copper Pans', blurb: '+2 Comfort. Extra-dish chance 15%, but burnt food smokes the room.', extraDish: 0.15, smoke: true } },
    trophy:     { honest: { name: 'Sturdy Plinths', blurb: 'Beaten mini-bosses get a trophy too (+1 each).', minis: true },
                  flashy: { name: 'Gilded Frames', blurb: '+2 Comfort. Boss trophies count +2 each instead of +1.', bossComfort: 2 } },
    drill:      { honest: { name: 'Straw Dummies', blurb: 'Practice fights give 15% XP (not 10%).', practiceXp: 0.15 },
                  flashy: { name: 'Painted Targets', blurb: '+2 Comfort. Sergeant Bruise shouts tips about the enemy\'s big move.', tips: true } },
    greenhouse: { honest: { name: 'Rain Pipe', blurb: '6 pots instead of 4.', pots: 6 },
                  flashy: { name: 'Glass Dome', blurb: '+2 Comfort. Pots grow 25% faster, but there are 3.', pots: 3, growMult: 0.75 } },
    cellar:     { honest: { name: 'Cold Stones', blurb: 'Holds 10 dishes, and they spoil after 10 days.', holds: 10, spoilDays: 10 },
                  flashy: { name: 'Fancy Racks', blurb: '+2 Comfort. The second star comes after 2 days. Spoils at 7.', starDays: [1, 2] } },
    maproom:    { honest: { name: 'Pinned Notes', blurb: 'Also shows the bosses you\'ve beaten and your grave.', notes: true },
                  flashy: { name: 'Brass Compass', blurb: '+2 Comfort. The map glows where something\'s ready.', glow: true } },
    parlor:     { honest: { name: 'Spare Chairs', blurb: 'Two visitors a day.', visitors: 2 },
                  flashy: { name: 'Good China', blurb: '+2 Comfort. Gifts are a little better (twice as many).', giftMult: 2 } },
    aquarium:   { honest: { name: 'Second Tank', blurb: 'Rare fish count +2 Comfort.', rareComfort: 2 },
                  flashy: { name: 'Coral Lights', blurb: '+2 Comfort. The tank glows at night.', glow: true } },
    cinema:     { honest: { name: 'Better Seats', blurb: '+2 Comfort.', comfort: 2 },
                  flashy: { name: 'Painted Curtain', blurb: '+2 Comfort, and the narrator comments on each film.', comments: true } },
  },

  // ---------- Comfort (counted at home) ----------
  // Furniture: each kind counts once (40 chairs = 1 chair). Only inside your home and its rooms.
  furniture: { chair: 1, plant: 1, rug: 1, table: 2, fancy_rug: 2, bookshelf: 2, fireplace: 3, fancy_bed: 3 },
  // Story keepsakes you hold (backpack, pantry, home storage, materials): +1 each, Vessa's Staff +3
  keepsakes: [
    { id: 'keepsake_key', name: 'Gran\'s Key', comfort: 1 },
    { id: 'keepsake_letters', name: 'A Bundle of Letters', comfort: 1 },
    { id: 'keepsake_charm', name: 'A Little Wooden Charm', comfort: 1 },
    { id: 'keepsake_doll', name: 'A Singed Rag Doll', comfort: 1 },
    { fact: 'keepsake:spark', name: 'Pip\'s spark', comfort: 1 },
    { id: 'great_shard', name: 'The Great Glass Shard', comfort: 1 },
    { gear: 'vessa_staff', name: 'Vessa\'s Staff', comfort: 3 },
  ],
  bossComfort: 1,            // per boss trophy, only with the Trophy Hall
  rareFish: ['moon_carp', 'old_gnarl', 'golden_minnow', 'gloomfin', 'grudge_tuna'],   // Second Tank: these count +2

  // ---------- Rested ----------
  rested: {
    baseMinutes: 5,          // minutes of play...
    perComfort: 1,           // ...+1 per Comfort point...
    maxMinutes: 60,          // ...at most an hour
    healEvery: 15,           // seconds
    healShare: 0.01,         // 1% of max HP each time
  },

  // Doors on the back wall of your home, per house (x on the floor, counted from the left)
  doors: [[5, 8], [4, 6, 10, 12], [4, 6, 8, 11, 13, 15]],

  // Root Cellar: what a forgotten dish turns into
  leftovers: { name: 'Suspicious Leftovers', emoji: '🤢', sell: 1 },
};

// Each room slot is a placement zone for furniture ('room0' to 'room5'), sized to a room's floor.
// Its map is the room's own (src/systems/home.js builds it when you walk in).
for (let i = 0; i < 6; i++) FUP.placeData.zones['room' + i] = { name: 'A room', where: { region: 'room' + i, tx: 1, ty: 2 }, w: FUP.roomData.floor.w, h: FUP.roomData.floor.h, slots: [], ground: '.' };
