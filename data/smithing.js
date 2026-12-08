// ============================================================
// SMITHING — bars, the furnace and the anvil (v1.80, plans/CAVES_SMITHING.md + plans/CAVES_DRAFTS.md, Jesus 2026-12-08).
// Plays like the saw: SMELT (ore in the furnace, bars come out while you play) and HAMMER (pick what to make, the hero
// hammers, done). At the Blacksmith's annex (a repair, data/repairs.js forge_annex) and later your own Home Forge room.
// Bars live in the materials pouch (no backpack slots, they don't sell: no profit over raw ore).
// Smithed gear is named by its metal: Silver (Melee 40), Grumblite (Melee 50), Deepstone (Melee 60).
// Rules: src/systems/smithing.js. Window: src/smithingUi.js. Every number is a PLACEHOLDER (Jesus tunes later).
// ============================================================
window.FUP = window.FUP || {};

// ---------- Bars (materials pouch) ----------
Object.assign(FUP.salvageData.materials, {
  copper_bar:    { name: 'Copper Bar',    emoji: '🟫', blurb: 'Two lumps of copper, persuaded into one.' },
  bronze_bar:    { name: 'Bronze Bar',    emoji: '🟧', blurb: 'Copper and tin. A partnership that works.' },
  iron_bar:      { name: 'Iron Bar',      emoji: '⬛', blurb: 'Heavy, grey, dependable. Unlike you.' },
  silver_bar:    { name: 'Silver Bar',    emoji: '⬜', blurb: 'Shiny enough to see your mistakes in.' },
  gold_bar:      { name: 'Gold Bar',      emoji: '🟨', blurb: 'Too soft to fight with. Lovely to look at.' },
  grumblite_bar: { name: 'Grumblite Bar', emoji: '🟩', blurb: 'Warm to the touch. Mutters when struck.' },
  deepstone_bar: { name: 'Deepstone Bar', emoji: '🟦', blurb: 'Cold, dark and very, very heavy.' },
});
FUP.salvageData.order.push('copper_bar', 'bronze_bar', 'iron_bar', 'silver_bar', 'gold_bar', 'grumblite_bar', 'deepstone_bar');

FUP.smithData = {
  // ---------- SMELT: ore in, one bar out every `seconds` of play ----------
  bars: {
    copper_bar:    { level: 1,  ore: { copper_ore: 2 },                xp: 8,  seconds: 6 },
    bronze_bar:    { level: 6,  ore: { copper_ore: 1, tin_ore: 1 },    xp: 12, seconds: 6 },
    iron_bar:      { level: 18, ore: { iron_ore: 2, coal: 1 },         xp: 20, seconds: 8 },
    silver_bar:    { level: 30, ore: { silver_ore: 2, coal: 1 },       xp: 30, seconds: 8 },
    gold_bar:      { level: 45, ore: { gold_ore: 2, coal: 1 },         xp: 40, seconds: 10 },
    grumblite_bar: { level: 50, ore: { grumblite_ore: 2, coal: 1 },    xp: 55, seconds: 10 },
    deepstone_bar: { level: 60, ore: { deepstone_ore: 2, coal: 2 },    xp: 70, seconds: 12 },
  },
  furnaceHold: 20,        // bars waiting in one furnace queue at most
  hammerSeconds: 2.4,     // how long the hero hammers one thing
  hammerEvery: 0.4,       // seconds between hammer blows (sound + sparks)

  // ---------- HAMMER: everything the anvil makes ----------
  // kind: 'mats' (to the pouch) · 'ammo' · 'place' (a decoration: data/place.js) · 'tool' (sets that tool's tier) · 'gear'
  // cost: the shared format (items = bars in the pouch, ore / gems / boss materials in the backpack, coins).
  // tab: which list it shows in. Order = the list order.
  recipes: [
    { id: 'nails',          tab: 'basics', kind: 'mats', mat: 'nails', n: 4, level: 1,  xp: 10, cost: { items: { copper_bar: 1 } } },
    { id: 'bronze_shot',    tab: 'basics', kind: 'ammo', ammo: 'bronze_shot', n: 15, level: 6, xp: 15, cost: { items: { bronze_bar: 1 } } },
    { id: 'iron_shot',      tab: 'basics', kind: 'ammo', ammo: 'iron_shot', n: 15, level: 25, xp: 30, cost: { items: { iron_bar: 1 } } },
    { id: 'grumblite_shot', tab: 'basics', kind: 'ammo', ammo: 'grumblite_shot', n: 15, level: 55, xp: 80, cost: { items: { grumblite_bar: 1 } } },
    // Decorations (Smithing 12). The Iron Fence needs an Iron Bar (Smithing 18 to smelt).
    { id: 'iron_fence',  tab: 'decor', kind: 'place', place: 'smith_iron_fence', level: 12, xp: 25, cost: { items: { iron_bar: 1 } } },
    { id: 'lamp_post',   tab: 'decor', kind: 'place', place: 'smith_lamp_post',  level: 12, xp: 30, cost: { items: { bronze_bar: 2 } } },
    { id: 'weathervane', tab: 'decor', kind: 'place', place: 'smith_weathervane', level: 12, xp: 35, cost: { items: { copper_bar: 3, bronze_bar: 1 } } },
    { id: 'gem_lamp',    tab: 'decor', kind: 'place', place: 'smith_gem_lamp',   level: 12, xp: 45, cost: { items: { bronze_bar: 2, rough_gem: 1 } } },
    // Tier-3 tools, cheaper than the shop (Smithing 18): only if you don't own that tier yet
    { id: 'pick_3',   tab: 'tools', kind: 'tool', line: 'pick',   tier: 3, level: 18, xp: 60, cost: { coins: 1400, items: { iron_bar: 3 } } },
    { id: 'hoe_3',    tab: 'tools', kind: 'tool', line: 'hoe',    tier: 3, level: 18, xp: 60, cost: { coins: 1400, items: { iron_bar: 3 } } },
    { id: 'can_3',    tab: 'tools', kind: 'tool', line: 'can',    tier: 3, level: 18, xp: 60, cost: { coins: 1200, items: { iron_bar: 3 } } },
    { id: 'rod_3',    tab: 'tools', kind: 'tool', line: 'rod',    tier: 3, level: 18, xp: 60, cost: { coins: 1400, items: { iron_bar: 3 } } },
    { id: 'hammer_3', tab: 'tools', kind: 'tool', line: 'hammer', tier: 3, level: 18, xp: 60, cost: { coins: 4300, items: { iron_bar: 3 } } },
    // Tools above the shop's best (Smithing 35); the Deepstone Pick at 60
    { id: 'pick_4',   tab: 'tools', kind: 'tool', line: 'pick',   tier: 4, level: 35, xp: 150, cost: { coins: 3000, items: { silver_bar: 5 } } },
    { id: 'hoe_5',    tab: 'tools', kind: 'tool', line: 'hoe',    tier: 5, level: 35, xp: 150, cost: { coins: 3000, items: { silver_bar: 5 } } },
    { id: 'can_5',    tab: 'tools', kind: 'tool', line: 'can',    tier: 5, level: 35, xp: 150, cost: { coins: 3000, items: { silver_bar: 5 } } },
    { id: 'rod_5',    tab: 'tools', kind: 'tool', line: 'rod',    tier: 5, level: 35, xp: 150, cost: { coins: 3000, items: { silver_bar: 5 } } },
    { id: 'hammer_5', tab: 'tools', kind: 'tool', line: 'hammer', tier: 5, level: 35, xp: 150, cost: { coins: 6000, items: { silver_bar: 5 } } },
    { id: 'pick_5',   tab: 'tools', kind: 'tool', line: 'pick',   tier: 5, level: 60, xp: 400, cost: { coins: 6000, items: { deepstone_bar: 5 } } },
    // Gem trinkets (Smithing 30)
    { id: 'gem_ring',   tab: 'gear', kind: 'gear', gear: 'smith_gem_ring',   level: 30, xp: 120, cost: { coins: 500, items: { silver_bar: 1, rough_gem: 1 } } },
    { id: 'gem_brooch', tab: 'gear', kind: 'gear', gear: 'smith_gem_brooch', level: 30, xp: 120, cost: { coins: 500, items: { silver_bar: 1, rough_gem: 1 } } },
    // Gear for Melee 40 / 50 / 60 is added below from `gearTiers`
  ],

  // ---------- Smithed gear: three metal tiers, built from the shop's Combat 30 pieces ----------
  // statMult scales the Combat 30 piece of the same slot and style. Costs per piece: bars + boss material + coins.
  // sell = what the Shopkeeper pays (kept under the bars' worth: no profit loop).
  gearTiers: [
    { metal: 'Silver',    key: 'silver',    level: 40, wear: 40, statMult: 1.35, weaponAtk: 15, slingAtk: 15, tier: 6, bar: 'silver_bar',    bars: 4, boss: 'foremans_chip', bossN: 1, coins: 2000, xp: 300, sell: 40 },
    { metal: 'Grumblite', key: 'grumblite', level: 50, wear: 50, statMult: 1.70, weaponAtk: 20, slingAtk: 20, tier: 7, bar: 'grumblite_bar', bars: 4, boss: 'foremans_chip', bossN: 2, coins: 4000, xp: 600, sell: 80 },
    { metal: 'Deepstone', key: 'deepstone', level: 60, wear: 60, statMult: 2.10, weaponAtk: 26, slingAtk: 26, tier: 8, bar: 'deepstone_bar', bars: 4, boss: 'sleepers_heartstone', bossN: 1, coins: 7000, xp: 900, sell: 120 },
  ],
  // Which Combat 30 shop piece each slot + style copies, and the plain word for the piece
  gearBase: {
    head: { sturdy: ['lord_helm', 'Helm'], light: ['hood', 'Hood'], dapper: ['monocle', 'Monocle'] },
    body: { sturdy: ['plate_armor', 'Plate'], light: ['harness', 'Harness'], dapper: ['suit', 'Suit'] },
    legs: { sturdy: ['greaves', 'Greaves'], light: ['leggings', 'Leggings'], dapper: ['breeches', 'Breeches'] },
  },
  weaponBars: 6, slingBars: 5,    // a weapon / slingshot costs this many bars (armour: gearTiers.bars)
  // The weapon's plain name per beginner weapon
  weaponWords: { sword: 'Sword', pan: 'Frying Pan', chicken: 'Rubber Chicken' },
};

// ---------- Ammo (data/ranged.js) ----------
Object.assign(FUP.rangedData.ammo, {
  bronze_shot:    { name: 'Bronze Shot',    emoji: '🟠', power: 1.1 },
  iron_shot:      { name: 'Iron Shot',      emoji: '⚫', power: 1.2 },
  grumblite_shot: { name: 'Grumblite Shot', emoji: '🟢', power: 1.35 },
});

// ---------- Smithed tools above each shop's best (data/tools.js; never sold) ----------
FUP.toolData.lines.rod.tiers.push({ name: 'Silver Rod', price: 0, smithed: true, req: { skills: { fishing: 35 } }, rodZone: 50, biteCut: 0.25, blurb: 'Smithed. The biggest catch zone, the quickest bites.' });
FUP.toolData.lines.hammer.tiers.push({ name: 'Silver Hammer', price: 0, smithed: true, req: { skills: { building: 35 } }, buildCut: 0.25, blurb: 'Smithed. Placeables and repairs cost 25% fewer coins.' });
FUP.toolData.lines.hoe.tiers.push({ name: 'Silver Hoe', price: 0, smithed: true, req: { skills: { gardening: 35 } }, bonusYieldChance: 0.25, blurb: 'Smithed. +25% chance of +1 on every harvest.' });
FUP.toolData.lines.can.tiers.push({ name: 'Silver Watering Can', price: 0, smithed: true, req: { skills: { gardening: 30 } }, canBonus: 25, blurb: 'Smithed. Holds 25 more waterings.' });

// ---------- Decorations (data/place.js; noShop: only from the anvil) ----------
Object.assign(FUP.placeData.items, {
  smith_iron_fence:  { name: 'Iron Fence',  emoji: '🚧', kind: 'ground', w: 1, h: 1, solid: true, zones: ['plot', 'farm'], noShop: true, source: 'smith', blurb: 'Keeps things out. Mostly you.' },
  smith_lamp_post:   { name: 'Lamp Post',   emoji: '🏮', kind: 'ground', w: 1, h: 1, solid: true, zones: ['plot', 'farm'], noShop: true, source: 'smith', blurb: 'A light to trip over things by.' },
  smith_weathervane: { name: 'Weathervane', emoji: '🐓', kind: 'ground', w: 1, h: 1, solid: true, zones: ['plot', 'farm'], noShop: true, source: 'smith', blurb: 'Points wherever the wind is going. Unlike you.' },
  smith_gem_lamp:    { name: 'Gem Lamp',    emoji: '💡', kind: 'furniture', w: 1, h: 1, solid: true, zones: ['home', 'room0', 'room1', 'room2', 'room3', 'room4', 'room5'], noShop: true, source: 'smith', blurb: 'A rough gem in a bronze cage. It glows, smugly.' },
});

// ---------- Smithed gear: the gem trinkets and three metal tiers (data/gear.js) ----------
(() => {
  const G = FUP.gearData.items, S = FUP.smithData;
  G.smith_gem_ring   = { slot: 'trinket', name: 'Gem Ring',   emoji: '💍', stats: { crit: 0.05 }, smithed: true, sell: 30, blurb: 'A rough gem on a silver band.' };
  G.smith_gem_brooch = { slot: 'trinket', name: 'Gem Brooch', emoji: '📍', stats: { rizz: 0.10 }, smithed: true, sell: 30, blurb: 'People look at the brooch, not at you. Good.' };
  const round = (k, v) => (['crit', 'spd', 'rizz', 'stealLess', 'resistPoison'].includes(k) ? Math.round(v * 100) / 100 : Math.round(v));
  for (const T of S.gearTiers) {
    for (const [slot, styles] of Object.entries(S.gearBase)) for (const [cut, [baseKey, word]] of Object.entries(styles)) {
      const base = G[baseKey], key = `smith_${T.key}_${slot}_${cut}`, stats = {};
      for (const [k, v] of Object.entries(base.stats)) stats[k] = v < 0 ? v : round(k, v * T.statMult);   // slowness stays as it was
      G[key] = { slot, tier: T.tier, cut, name: `${T.metal} ${word}`, emoji: base.emoji, stats, req: { combat: T.wear }, smithed: true, sell: T.sell };
      S.recipes.push({ id: key, tab: 'gear', kind: 'gear', gear: key, level: T.level, xp: T.xp,
        cost: { coins: T.coins, items: { [T.bar]: T.bars, [T.boss]: T.bossN } } });
    }
    const wk = `smith_${T.key}_weapon`, names = {};
    for (const [w, word] of Object.entries(S.weaponWords)) names[w] = `${T.metal} ${word}`;
    G[wk] = { slot: 'weapon', tier: T.tier, names, emoji: '⚔️', stats: { atk: T.weaponAtk }, req: { skills: { melee: T.wear } }, smithed: true, sell: T.sell };
    S.recipes.push({ id: wk, tab: 'gear', kind: 'gear', gear: wk, level: T.level, xp: Math.round(T.xp * 1.5), cost: { coins: Math.round(T.coins * 1.5), items: { [T.bar]: S.weaponBars, [T.boss]: T.bossN } } });
    const sk = `smith_${T.key}_sling`;
    G[sk] = { slot: 'ranged', tier: T.tier, name: `${T.metal} Slingshot`, emoji: '🎯', stats: { ratk: T.slingAtk }, req: { skills: { ranged: T.wear } }, smithed: true, sell: T.sell };
    S.recipes.push({ id: sk, tab: 'gear', kind: 'gear', gear: sk, level: T.level, xp: T.xp, cost: { coins: T.coins, items: { [T.bar]: S.slingBars, [T.boss]: T.bossN } } });
  }
})();

// ---------- The Home Forge room (data/rooms.js): needs Smithing 20 (skill), built at Planksworth's like the others ----------
FUP.roomData.rooms.forge = { name: 'Home Forge', emoji: '⚒️', level: 20, skill: 'smithing', cost: { coins: 15000, items: { plank: 30, iron_bar: 4 } },
  blurb: 'A furnace and an anvil at home: smelt and hammer here, same as the Blacksmith\'s annex.',
  fixtures: [{ id: 'furnace', tx: 2, ty: 0, w: 2, h: 1, emoji: '🔥', sprite: 'forge_furnace', act: 'forge', label: '⚒️ Forge' },
             { id: 'anvil', tx: 6, ty: 1, w: 1, h: 1, emoji: '⚒️', sprite: 'forge_anvil', act: 'forge', label: '⚒️ Anvil' }] };
FUP.roomData.order.push('forge');
