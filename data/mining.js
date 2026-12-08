// ============================================================
// MINING — the Grumble Caves' rocks, ore, picks and perks (v1.80, plans/CAVES_SMITHING.md + plans/CAVES_DRAFTS.md,
// approved by Jesus 2026-12-08). Mining plays like the saw: walk up to a rock, press the button, the hero swings
// until it breaks. Better picks and perks swing faster. A broken rock comes back after a while of play.
// Ore goes in the backpack like fish (source 'Mining': forage, recipes and gifts never pick it). It sells for a
// little at the Blacksmith (⛏️ Mining tab) or the Shopkeeper; Smithing is its real use (data/smithing.js).
// Rules: src/systems/mining.js. Rocks on the map: src/miningUi.js. Every number here is a PLACEHOLDER (Jesus tunes later).
// ============================================================
window.FUP = window.FUP || {};

// ---------- The ore, the gems and the two boss materials (backpack items) ----------
Object.assign(FUP.ingredients, {
  copper_ore:    { name: 'Copper Ore',    short: 'Copper',    emoji: '🟤', color: '#c87a48', rarity: 'Common',   sell: 2,  source: 'Mining', throw: 4 },
  tin_ore:       { name: 'Tin Ore',       short: 'Tin',       emoji: '⚪', color: '#c8c8c0', rarity: 'Common',   sell: 3,  source: 'Mining', throw: 4 },
  iron_ore:      { name: 'Iron Ore',      short: 'Iron',      emoji: '⬛', color: '#7a6a62', rarity: 'Common',   sell: 5,  source: 'Mining', throw: 5 },
  coal:          { name: 'Coal',          short: 'Coal',      emoji: '⚫', color: '#2a2a2e', rarity: 'Common',   sell: 6,  source: 'Mining', throw: 4 },
  silver_ore:    { name: 'Silver Ore',    short: 'Silver',    emoji: '🥈', color: '#d8dce4', rarity: 'Uncommon', sell: 9,  source: 'Mining', throw: 5 },
  gold_ore:      { name: 'Gold Ore',      short: 'Gold',      emoji: '🥇', color: '#f2c84b', rarity: 'Uncommon', sell: 14, source: 'Mining', throw: 6 },
  grumblite_ore: { name: 'Grumblite Ore', short: 'Grumblite', emoji: '🟢', color: '#6ab48a', rarity: 'Rare',     sell: 20, source: 'Mining', throw: 6 },
  deepstone_ore: { name: 'Deepstone Ore', short: 'Deepstone', emoji: '🔷', color: '#4a5a8a', rarity: 'Rare',     sell: 28, source: 'Mining', throw: 7 },
  rough_gem:     { name: 'Rough Gem',     short: 'Gem',       emoji: '💎', color: '#9ad0f0', rarity: 'Rare',     sell: 60, source: 'Mining', throw: 5 },
  // Boss materials (every kill: data/run.js drops). Smithing needs them for the best gear.
  foremans_chip:       { name: "Foreman's Chip",      short: 'Chip',       emoji: '🪨', color: '#8a7a6a', rarity: 'Rare', sell: 25, source: 'Drop', throw: 6 },
  sleepers_heartstone: { name: "Sleeper's Heartstone", short: 'Heartstone', emoji: '💠', color: '#6a8ae0', rarity: 'Rare', sell: 60, source: 'Drop', throw: 8 },
});
FUP.runData.drops.foremanFlint = [['foremans_chip', 1]];
FUP.runData.drops.oldSleeper = [['sleepers_heartstone', 1]];

FUP.mineData = {
  // Each ore's rock: Mining level, swing seconds with the Bent Pick, Mining XP per ore, its picture.
  rocks: {
    copper_ore:    { name: 'Copper Rock',    level: 1,  seconds: 2.5, xp: 12, sprite: 'rock_copper' },
    tin_ore:       { name: 'Tin Rock',       level: 8,  seconds: 2.8, xp: 16, sprite: 'rock_tin' },
    iron_ore:      { name: 'Iron Rock',      level: 15, seconds: 3.2, xp: 24, sprite: 'rock_iron' },
    coal:          { name: 'Coal Seam',      level: 22, seconds: 3.4, xp: 30, sprite: 'rock_coal' },
    silver_ore:    { name: 'Silver Rock',    level: 30, seconds: 3.8, xp: 38, sprite: 'rock_silver' },
    gold_ore:      { name: 'Gold Rock',      level: 40, seconds: 4.2, xp: 50, sprite: 'rock_gold' },
    grumblite_ore: { name: 'Grumblite Rock', level: 50, seconds: 4.6, xp: 65, sprite: 'rock_grumblite' },
    deepstone_ore: { name: 'Deepstone Rock', level: 60, seconds: 5.0, xp: 85, sprite: 'rock_deepstone' },
  },
  regrowSeconds: 180,     // play seconds before a broken rock is back (Quick Regrow perks: sooner)
  minSeconds: 0.8,        // no swing is quicker than this
  gemChance: 0.015,       // a Rough Gem from any rock (Prospector / Gem Eye perks multiply it)
  swingEvery: 0.4,        // seconds between the swing sounds and shakes

  // Where the rocks are, per floor (map squares; maps in data/region_landing.js etc.)
  spots: {
    landing: [
      { ore: 'copper_ore', tx: 24, ty: 4 }, { ore: 'copper_ore', tx: 3, ty: 9 }, { ore: 'copper_ore', tx: 4, ty: 15 }, { ore: 'copper_ore', tx: 26, ty: 3 },
      { ore: 'copper_ore', tx: 10, ty: 15 }, { ore: 'tin_ore', tx: 26, ty: 6 }, { ore: 'tin_ore', tx: 13, ty: 4 }, { ore: 'tin_ore', tx: 20, ty: 4 },
    ],
    tunnels: [
      { ore: 'iron_ore', tx: 34, ty: 23 }, { ore: 'iron_ore', tx: 4, ty: 12 }, { ore: 'iron_ore', tx: 21, ty: 11 }, { ore: 'iron_ore', tx: 21, ty: 7 },
      { ore: 'iron_ore', tx: 44, ty: 14 }, { ore: 'iron_ore', tx: 8, ty: 11 }, { ore: 'coal', tx: 18, ty: 22 }, { ore: 'coal', tx: 29, ty: 26 },
      { ore: 'coal', tx: 44, ty: 24 }, { ore: 'coal', tx: 12, ty: 26 }, { ore: 'coal', tx: 27, ty: 12 }, { ore: 'silver_ore', tx: 37, ty: 10 },
      { ore: 'silver_ore', tx: 8, ty: 20 }, { ore: 'silver_ore', tx: 7, ty: 26 }, { ore: 'silver_ore', tx: 22, ty: 16 },
    ],
    deep: [
      { ore: 'gold_ore', tx: 34, ty: 23 }, { ore: 'gold_ore', tx: 43, ty: 10 }, { ore: 'gold_ore', tx: 7, ty: 12 }, { ore: 'gold_ore', tx: 32, ty: 6 },
      { ore: 'gold_ore', tx: 12, ty: 16 }, { ore: 'gold_ore', tx: 38, ty: 27 }, { ore: 'gold_ore', tx: 14, ty: 24 }, { ore: 'grumblite_ore', tx: 30, ty: 24 },
      { ore: 'grumblite_ore', tx: 20, ty: 26 }, { ore: 'grumblite_ore', tx: 19, ty: 23 }, { ore: 'grumblite_ore', tx: 30, ty: 12 }, { ore: 'grumblite_ore', tx: 37, ty: 10 },
    ],
    bottom: [
      { ore: 'deepstone_ore', tx: 16, ty: 6 }, { ore: 'deepstone_ore', tx: 36, ty: 9 }, { ore: 'deepstone_ore', tx: 27, ty: 6 }, { ore: 'deepstone_ore', tx: 24, ty: 6 },
      { ore: 'deepstone_ore', tx: 11, ty: 17 }, { ore: 'deepstone_ore', tx: 29, ty: 21 }, { ore: 'deepstone_ore', tx: 25, ty: 10 }, { ore: 'deepstone_ore', tx: 17, ty: 13 },
    ],
  },
};

// ---------- Picks (the Blacksmith sells tiers 0-3; Silver and Deepstone are smithed, data/smithing.js) ----------
// pickSpeed = how much faster you swing (0.15 = 15% quicker). smithed tiers never show in a shop.
FUP.toolData.lines.pick = { name: 'Pick', npc: 'smith', skill: 'mining', emoji: '⛏️', tiers: [
  { name: 'Bent Pick',      price: 0,    blurb: 'Bent. Still pointy at one end.' },
  { name: 'Decent Pick',    price: 300,  req: { skills: { mining: 5 } },  pickSpeed: 0.15, blurb: 'Swings 15% faster.' },
  { name: 'Good Pick',      price: 1200, req: { skills: { mining: 15 } }, pickSpeed: 0.30, blurb: 'Swings 30% faster.' },
  { name: 'Pick of Renown', price: 3600, req: { skills: { mining: 25 } }, pickSpeed: 0.45, blurb: 'Swings 45% faster. Rocks have heard of it.' },
  { name: 'Silver Pick',    price: 0, smithed: true, req: { skills: { mining: 30 } }, pickSpeed: 0.55, blurb: 'Smithed. Swings 55% faster.' },
  { name: 'Deepstone Pick', price: 0, smithed: true, req: { skills: { mining: 50 } }, pickSpeed: 0.65, blurb: 'Smithed. Swings 65% faster. The rock gives up early.' },
] };

// ---------- Mining perks (approved list; never more than 5 levels apart) ----------
// swingCut: 10% faster each (they add up) · gemMult: best one counts · doubleOre: best one counts · regrowCut: best one counts
FUP.unlockData.perks.mining = [
  { level: 3,  name: 'Steady Swing',      text: 'Swing 10% faster', swingCut: 0.10 },
  { level: 7,  name: 'Prospector',        text: 'Rough Gems 1.5x as often', gemMult: 1.5 },
  { level: 12, name: 'Double Strike',     text: '10% chance of a second ore', doubleOre: 0.10 },
  { level: 17, name: 'Strong Arms',       text: 'Swing 10% faster', swingCut: 0.10 },
  { level: 22, name: 'Gem Eye',           text: 'Rough Gems 2x as often', gemMult: 2 },
  { level: 27, name: 'Double Strike II',  text: '20% chance of a second ore', doubleOre: 0.20 },
  { level: 32, name: 'Quick Regrow',      text: 'Rocks come back 30% sooner', regrowCut: 0.30 },
  { level: 37, name: 'Strong Arms II',    text: 'Swing 10% faster', swingCut: 0.10 },
  { level: 42, name: 'Tireless',          text: 'Swing 10% faster', swingCut: 0.10 },
  { level: 47, name: 'Double Strike III', text: '30% chance of a second ore', doubleOre: 0.30 },
  { level: 52, name: 'Quick Regrow II',   text: 'Rocks come back 50% sooner', regrowCut: 0.50 },
  { level: 57, name: 'Gem Eye II',        text: 'Rough Gems 3x as often', gemMult: 3 },
  { level: 62, name: 'Strong Arms III',   text: 'Swing 10% faster', swingCut: 0.10 },
  { level: 69, name: 'Mastery',           text: 'Every rock gives a second ore', doubleOre: 1 },
];
