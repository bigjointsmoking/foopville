// ============================================================
// FARMING — the patches around the village (GAME_DESIGN.md section 18.7).
// Each patch is one square of soil on the village map (p = public, 1/2/3 = a house's plot,
// A-J = a plot in the big farm south of the village, bought from Hollis the Farmhand).
// You plant SEEDS (bought from Pip the Seed Seller), not ingredients. Seeds live in your
// seed pouch, which doesn't use bag space. A harvest sometimes gives a seed back.
// The life of a patch:
//   weeds --Hoe--> soil --Plant--> 3 growth stages --> ready --Harvest--> soil
// Every growth stage needs one watering. Watered = it grows; when a stage finishes
// the soil dries out again. Left dry too long, a crop wilts, then dies.
// Everything runs in REAL TIME: watered crops keep growing while the game is closed
// (but thirsty ones only wilt while you're playing).
// ALL NUMBERS ARE PLACEHOLDERS for Jesus to tweak.
// ============================================================
window.FUP = window.FUP || {};

FUP.gardenData = {
  // Growth: 3 stages. Each stage takes a third of the crop's growSeconds and needs water.
  stages: 3,

  // Gardening level makes crops faster: every level = fasterPerLevel quicker,
  // but never below minGrowShare of the full time.
  fasterPerLevel: 0.02,   // 2% faster per level...
  minGrowShare: 0.4,      // ...down to 40% of the time at most

  // Thirst (seconds a growing crop has been dry):
  wiltAfter: 20 * 60,     // dry 20 minutes = wilting (water it to save it, but it gives 1 less)
  dieAfter: 60 * 60,      // dry 60 minutes = dead (hoe it away)
  weedsAfter: 15 * 60,    // bare soil left empty 15 minutes grows weeds again
  // Jesus (2026-11-09): no dying overnight. While the game is closed (or the tab is hidden),
  // watered crops keep growing but thirsty crops don't dry out any further.
  dryWhileAway: false,
  awayGap: 10,            // a jump of more than 10 seconds between clock checks = you were away

  // Watering can: how much water it holds. Fill it at the well or a pond.
  canMax: 10,

  // How long each job takes (seconds, you stand still) and its Gardening XP.
  // (v0.38: all Gardening XP halved so it levels at the same speed as the other skills.)
  jobs: {
    hoe:     { seconds: 0.7, xp: 4 },
    plant:   { seconds: 0.5 },          // XP is per crop, below
    water:   { seconds: 0.5, xp: 2 },
    harvest: { seconds: 0.6 },          // XP is per crop, below
    clear:   { seconds: 0.7, xp: 1 },   // hoeing away a dead crop
    fill:    { seconds: 0.8 },
    till:    { seconds: 1.2 },          // dig new soil on your land (v0.87). No XP: tilling and flattening back can't be farmed
  },

  // What a harvest gives back: a random number from yieldMin to yieldMax,
  // and yieldMax goes up by 1 every `bonusYieldEvery` Gardening levels.
  yieldMin: 1,   // v0.86 balance pass (Jesus): was 2-4, farming out-earned fighting
  yieldMax: 3,
  bonusYieldEvery: 10,
  bonusYieldTop: 50,   // (v1.75) the +1s stop here (the cap went up to 69; nothing new above 50 yet)

  // Crops: which ingredients you can grow, from which Gardening level,
  // how long they take in real time (all 3 stages, at Gardening 1), the XP,
  // and what one seed costs at Pip's seed stall (before Rizz discounts).
  // Onion, Lemon and Ember Pepper only come from the farm (not found in the Forest).
  crops: {   // (v0.86 balance pass: plantXp + harvestXp halved, Jesus: Gardening levelled 3-4x faster than other skills)
    grumpleberry:         { level: 1,  growSeconds: 6 * 60,  plantXp: 4, harvestXp: 11,  seedPrice: 3 },
    glowcap_mushroom:     { level: 1,  growSeconds: 6 * 60,  plantXp: 4, harvestXp: 11,  seedPrice: 3 },
    tear_jerk_onion:      { level: 3,  growSeconds: 8 * 60,  plantXp: 5, harvestXp: 15,  seedPrice: 4 },
    dragons_sneeze_chili: { level: 5,  growSeconds: 12 * 60, plantXp: 6, harvestXp: 20,  seedPrice: 6 },
    grumpy_lemon:         { level: 8,  growSeconds: 15 * 60, plantXp: 9, harvestXp: 28, seedPrice: 8 },
    spore_b_gone_moss:    { level: 10, growSeconds: 20 * 60, plantXp: 10, harvestXp: 32, seedPrice: 10 },
    ember_pepper:         { level: 15, growSeconds: 25 * 60, plantXp: 15, harvestXp: 50, seedPrice: 15 },
    heartroot:            { level: 20, growSeconds: 40 * 60, plantXp: 20, harvestXp: 75, seedPrice: 25 },
    // F-E (v0.99.4): animal feed. Cheap and quick: you'll need a lot of it.
    grumblegrain:         { level: 4,  growSeconds: 8 * 60,  plantXp: 4, harvestXp: 10, seedPrice: 2 },
    meadow_hay:           { level: 12, growSeconds: 15 * 60, plantXp: 6, harvestXp: 16, seedPrice: 4 },
    // v0.81 quest crops: shop false = Pip never sells it (Grandmother's Soup gives the seeds); req = sold once it's met
    bitterroot:           { level: 1,  growSeconds: 10 * 60, plantXp: 5, harvestXp: 15,  seedPrice: 5, shop: false },
    sea_kale:             { level: 6,  growSeconds: 12 * 60, plantXp: 7, harvestXp: 22,  seedPrice: 7, req: { facts: { 'quest:neverSeenSea': 1 } } },
    // v1.23 Staff Q4 reward (plans/ST4.md): a harvest gives `gives` (Straight Poles, always yieldMin-yieldMax, no level bonus) instead of
    // the crop, with a small chance of `extra` (Hillwood Sap). Pip sells it once The Tended Wood is done. Numbers are PLACEHOLDERS.
    hillwood:             { level: 20, growSeconds: 45 * 60, plantXp: 20, harvestXp: 80, seedPrice: 30, req: { facts: { 'quest:staff4': 1 } },
                            gives: 'straight_pole', yieldMin: 1, yieldMax: 3, extra: { id: 'hillwood_sap', chance: 0.15 } },
  },

  // ---------- Companion crops (Farming 2.0 F-B, v0.87): plant these side by side (touching edges) ----------
  // bonus 'yield' = +amount crops for both · 'speed' = both grow this share faster. One companion bonus per patch.
  // Pairs and numbers are PLACEHOLDERS (design/farming.md drafts).
  companions: [
    { a: 'tear_jerk_onion',      b: 'grumpleberry',      bonus: 'yield', amount: 1,    why: 'onions keep the pests off the berries' },
    { a: 'dragons_sneeze_chili', b: 'ember_pepper',      bonus: 'speed', amount: 0.15, why: 'two kinds of heat warm the soil' },
    { a: 'glowcap_mushroom',     b: 'spore_b_gone_moss', bonus: 'yield', amount: 1,    why: 'shade-lovers, happier together' },
    { a: 'grumpy_lemon',         b: 'heartroot',         bonus: 'speed', amount: 0.15, why: 'sweet and sour, growing out of spite' },
    { a: 'bitterroot',           b: 'sea_kale',          bonus: 'yield', amount: 1,    why: 'both bitter, both stubborn' },
  ],

  // ---------- Your land (Farming 2.0 F-A, v0.87; design/farming.md) ----------
  // Every place you farm is land you lay out yourself: walk onto grass on your land and Till it into a patch,
  // or turn an empty patch back into grass from the planting window. The patches you already had stay.
  // box = the land (squares), from the plot's top-left. pad = the land is the plot's patches plus this many
  // squares around them (house plots). The Allotment's patches are scattered single squares: pad 0.
  // Sizes are PLACEHOLDERS (Jesus: about 24 squares per farm plot).
  land: {
    A: { tx: 6, ty: 43, w: 6, h: 4 },  B: { tx: 13, ty: 43, w: 6, h: 4 },  C: { tx: 26, ty: 43, w: 6, h: 4 },  D: { tx: 39, ty: 43, w: 6, h: 4 },
    E: { tx: 6, ty: 50, w: 6, h: 4 },  F: { tx: 13, ty: 50, w: 6, h: 4 },  H: { tx: 26, ty: 50, w: 6, h: 4 },  J: { tx: 39, ty: 50, w: 6, h: 4 },
    '1': { pad: 1 }, '2': { pad: 1 }, '3': { pad: 1 }, p: { pad: 0 },
  },

  // ---------- Seeds ----------
  startSeeds: { grumpleberry: 3, glowcap_mushroom: 3 },   // a new life starts with these in the seed pouch
  seedBackChance: 0.3,    // 30% chance a harvest also gives 1 seed back

  // ---------- Compost Bin (v0.41, Jesus: burnt food shouldn't be useless) ----------
  // Next to your Cottage. Put in burnt food or any ingredient. Every `perBatch` items start a batch
  // that turns into 1 Compost after `minutes` (real time, like crops). Use Compost when planting:
  // that crop grows `growFaster` faster and gives `bonusYield` more.
  // ---------- Fruit trees (Farming 2.0 F-D, v0.92, Jesus: 2 days to grow, fruit every 4 hours, never dies) ----------
  // A tree is a 2x2 thing you place (data/place.js *_tree, sapling bought from Pip). REAL TIME, like crops.
  // It needs one watering per growth stage, then one per batch of fruit. Dry = it just waits (never wilts or dies).
  // A new batch only starts once you've picked the last one. Levels, XP and fruit counts are PLACEHOLDERS (sapling prices: data/place.js).
  treeStages: 3,
  treeSizes: [0.45, 0.7, 1, 1],   // picture width per tree_<id>_<n> (sapling, young, grown, with fruit) as a share of its 2 squares
  trees: {
    grumbleplum: { fruit: 'grumbleplum', level: 12, growSeconds: 2 * 24 * 3600, fruitSeconds: 4 * 3600, fruitMin: 3, fruitMax: 5, waterXp: 4, pickXp: 30 },
    sourapple:   { fruit: 'sourapple',   level: 22, growSeconds: 2 * 24 * 3600, fruitSeconds: 4 * 3600, fruitMin: 3, fruitMax: 5, waterXp: 6, pickXp: 55 },
  },

  // ---------- Giant crops (Farming 2.0 F-D, v0.92, Jesus: big veg, 5%) ----------
  // 9 of the same crop in a 3x3 square, all ready at once: one roll per square (when the last one ripens).
  // A hit merges them into one giant worth `worth` crops (instead of the 9 patches' own yields).
  giant: { crops: ['tear_jerk_onion', 'dragons_sneeze_chili', 'grumpy_lemon', 'ember_pepper', 'heartroot'], chance: 0.05, worth: 15, xpTimes: 9 },

  compost: { spot: { tx: 2, ty: 16 }, perBatch: 3, minutes: 10, growFaster: 0.25, bonusYield: 1 },

  // ---------- The big farm (south of the village) ----------
  // 8 plots of 12 patches (4 x 3), bought in any order from Hollis the Farmhand.
  // The letter is the plot's square on the map in data/village.js.
  farmPlots: {   // prices doubled in v0.41, then x4 in v0.43
    // v0.41 (Jesus): only your house plot is free. The 9 patches around the village are a plot you buy.
    p: { name: 'Village Allotment (9 patches around the village)', price: 320, noSign: true },
    A: { name: 'Plot 1', price: 480 },
    B: { name: 'Plot 2', price: 960 },
    C: { name: 'Plot 3', price: 1600 },
    D: { name: 'Plot 4', price: 2400 },
    E: { name: 'Plot 5', price: 3600 },
    F: { name: 'Plot 6', price: 5200 },
    H: { name: 'Plot 7', price: 7200 },
    J: { name: 'Plot 8', price: 9600 },
  },
};
