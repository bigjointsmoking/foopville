// ============================================================
// REPAIRS — the run-down village and the Restoration Board (phase R1).
// Each repair: what it costs, what it needs first, what it unlocks,
// and where it sits on the village map (tx = column, ty = row).
//   site:        the squares of the ruin; talk = the square you stand on to repair it
//   ruinTint:    palette colour the building picture is tinted while ruined
//   ruinEmoji:   drawn on each site square while ruined
//   clutter:     weeds and rocks around the ruin (gone once repaired)
//   ruinPicture: a painted ruin drawn over the site while ruined (story: the village was crushed AND burned), instead of ruinEmoji
//   scorch:      burn marks on the ground around the ruin (gone once repaired)
//   blockWhenRuined: the site squares can't be walked on until repaired
//   mapWhenDone: map squares that change once repaired ('=' = path)
//   block:       the site squares can't be walked on, ruined or repaired (a building)
//   doneEmoji:   the picture drawn on the site once repaired (doneSprite: its painted picture, A1 v1.06; the emoji is the fallback)
//   soon:        shown on the board, can't be started yet (later phases)
// Rules in src/systems/repairs.js. Done = fact 'repair:<id>'.
// ============================================================
window.FUP = window.FUP || {};

FUP.repairData = {
  workSeconds: 2.5,   // hammering time once you've paid
  xpPerCoin: 0.25,    // Building XP = the base coin cost x this
  boardSpot: { tx: 19, ty: 12 },
  list: [
    { id: 'well', name: 'The Well', emoji: '⛲', cost: { coins: 400, items: { plank: 4 } },
      unlocks: 'Fill your watering can here again. And make a wish.', site: { tx: 14, ty: 10, w: 2, h: 1, talk: { tx: 14, ty: 11 } },
      ruinTint: 'k3', ruinEmoji: '🕸️', clutter: [{ tx: 13, ty: 10, emoji: '🌿' }, { tx: 16, ty: 10, emoji: '🪨' }, { tx: 15, ty: 9, emoji: '🌿' }] },
    { id: 'south_road', name: 'The South Road', emoji: '🛤️', req: { facts: { 'repair:well': 1 } }, cost: { coins: 1500, items: { plank: 12 } },
      unlocks: 'The road to the Docks: sea fishing, the Fishmonger\'s shop, fish traps.', site: { tx: 22, ty: 57, w: 1, h: 2, talk: { tx: 22, ty: 56 } },
      ruinEmoji: '🪨', blockWhenRuined: true, mapWhenDone: [{ tx: 22, ty: 57, ch: '=' }, { tx: 22, ty: 58, ch: '=' }, { tx: 22, ty: 59, ch: '=' }],
      clutter: [{ tx: 21, ty: 56, emoji: '🌿' }, { tx: 23, ty: 56, emoji: '🪨' }, { tx: 23, ty: 55, emoji: '🌿' }] },
    // R2 / R3 remove `soon` and add a `site`
    { id: 'east_bridge', name: 'The East Bridge', emoji: '🌉', req: { facts: { 'repair:south_road': 1 }, skills: { building: 5 } }, cost: { coins: 3500, items: { plank: 24 } }, unlocks: 'The Soggy Marsh.',
      site: { tx: 60, ty: 39, w: 1, h: 2, talk: { tx: 59, ty: 39 } }, ruinEmoji: '🚧', blockWhenRuined: true, mapWhenDone: [{ tx: 61, ty: 39, ch: '=' }, { tx: 61, ty: 40, ch: '=' }],
      clutter: [{ tx: 58, ty: 38, emoji: '🪨' }, { tx: 59, ty: 41, emoji: '🌿' }, { tx: 60, ty: 41, emoji: '🪵' }] },
    { id: 'cart_stop', name: 'The Cart Stop', emoji: '🛒', req: { facts: { 'repair:south_road': 1 }, skills: { building: 8 } }, cost: { coins: 2000, items: { plank: 10 } }, unlocks: 'Paid rides to places you\'ve been.',
      site: { tx: 9, ty: 7, w: 2, h: 1, talk: { tx: 10, ty: 8 } }, ruinEmoji: '🛒', doneEmoji: '🐴', doneSprite: 'build_cart_stop', block: true,   // (R3: spot is a PLACEHOLDER)
      clutter: [{ tx: 8, ty: 7, emoji: '🪵' }, { tx: 11, ty: 7, emoji: '🌿' }, { tx: 9, ty: 6, emoji: '🪨' }] },
    { id: 'market', name: 'The Market', emoji: '🏬', req: { facts: { 'repair:east_bridge': 1 }, skills: { building: 10 } }, cost: { coins: 6000, items: { plank: 30 } }, unlocks: 'New offers every day. Your stall sells faster.',
      site: { tx: 40, ty: 28, w: 6, h: 2, talk: { tx: 42, ty: 30 } }, ruinEmoji: '🏚️', ruinPicture: 'ruin_crushed', doneEmoji: '🏬', doneSprite: 'build_market', block: true,
      scorch: [{ tx: 39, ty: 27 }, { tx: 47, ty: 29 }],
      clutter: [{ tx: 39, ty: 29, emoji: '🪨' }, { tx: 46, ty: 28, emoji: '🌿' }, { tx: 44, ty: 30, emoji: '🪵' }] },
    { id: 'windmill', name: 'The Windmill', emoji: '🌬️', req: { facts: { 'repair:market': 1 }, skills: { building: 14 } }, cost: { coins: 9000, items: { plank: 40 } }, unlocks: 'Flour, and what you can bake with it.',
      site: { tx: 48, ty: 2, w: 3, h: 2, talk: { tx: 49, ty: 4 } }, ruinEmoji: '🏚️', ruinPicture: 'ruin_burned', doneEmoji: '🌬️', doneSprite: 'build_windmill', block: true,
      scorch: [{ tx: 47, ty: 4 }, { tx: 51, ty: 4 }, { tx: 46, ty: 2 }],
      clutter: [{ tx: 47, ty: 3, emoji: '🌿' }, { tx: 51, ty: 3, emoji: '🪨' }, { tx: 50, ty: 4, emoji: '🌿' }] },
    // v1.19 (plans/GL3.md): clear the rubble from the old road west: opens the Western Ruins (Glass Q3 goes there). Cost PLACEHOLDER
    { id: 'west_road', name: 'The West Road', emoji: '🧱', req: { facts: { 'boss:guardian': 1 }, skills: { building: 8 } }, cost: { coins: 1200, items: { plank: 10 } },
      unlocks: 'The Western Ruins: the part of the old village nobody reclaimed.',
      site: { tx: 1, ty: 23, w: 1, h: 2, talk: { tx: 2, ty: 23 } }, ruinEmoji: '🪨', blockWhenRuined: true,
      clutter: [{ tx: 2, ty: 22, emoji: '🪨' }, { tx: 2, ty: 25, emoji: '🌿' }, { tx: 3, ty: 24, emoji: '🪨' }] },
    // v1.46 (plans/MQ3.md MQ3-A): the Rope Bridge off the west side of the Old Quarry, to Windy Ridge. Paid at the bridge itself
    // (`world`: a spot out in a region, src/scenes/WorldPeople.js), not in the village. Jesus: any time with Building 25. Cost from the old plan.
    { id: 'rope_bridge', name: 'The Rope Bridge', emoji: '🪢', req: { skills: { building: 25 } }, cost: { coins: 0, items: { plank: 20 } },
      unlocks: 'Windy Ridge, west across the Old Quarry.', where: 'At the Old Quarry (west side)',
      world: { region: 'quarry', tx: 2, ty: 4, label: '🪢 The Rope Bridge', pic: { tx: 0.5, ty: 4.5, broken: 'rope_bridge_broken', fixed: 'rope_bridge' } } },
    // v1.80 (plans/CAVES_SMITHING.md, Jesus: repaired on the Restoration Board once you can reach the Quarry). Paid at the shaft. PLACEHOLDER cost.
    { id: 'mine_shaft', name: 'The Old Mine Shaft', emoji: '⛏️', req: { skills: { building: 15 } }, cost: { coins: 8000, items: { plank: 30, nails: 10 } },
      unlocks: 'The Grumble Caves: the Landing (Copper, Tin), then the Upper Tunnels. Mining.', where: 'At the Old Quarry (top of the pit)',
      world: { region: 'quarry', tx: 15, ty: 1, label: '⛏️ The Old Mine Shaft' } },
    // v1.80: the Blacksmith's annex (a furnace and an anvil) beside the forge: Smithing. PLACEHOLDER cost.
    { id: 'forge_annex', name: "The Blacksmith's Annex", emoji: '⚒️', req: { facts: { 'repair:mine_shaft': 1 }, skills: { building: 12 } }, cost: { coins: 6000, items: { plank: 15, copper_ore: 20 } },
      unlocks: 'Smithing: smelt ore into bars, hammer bars into tools, gear, ammo and more.',
      site: { tx: 8, ty: 1, w: 3, h: 2, talk: { tx: 9, ty: 3 } }, ruinEmoji: '🏚️', ruinPicture: 'ruin_burned', doneEmoji: '⚒️', doneSprite: 'build_forge_annex', block: true },
    { id: 'fountain', name: 'The Fountain', emoji: '⛲', req: { facts: { 'repair:well': 1, 'repair:south_road': 1, 'repair:east_bridge': 1, 'repair:cart_stop': 1, 'repair:market': 1, 'repair:windmill': 1 }, skills: { building: 20 } },
      cost: { coins: 9000, items: { plank: 30 } }, unlocks: 'A title, a bigger quest board, and respect. Possibly.',
      site: { tx: 29, ty: 19, w: 2, h: 2, talk: { tx: 30, ty: 21 } }, ruinEmoji: '🕳️', doneEmoji: '⛲', doneSprite: 'build_fountain', block: true,   // (R3: spot is a PLACEHOLDER)
      clutter: [{ tx: 28, ty: 19, emoji: '🌿' }, { tx: 31, ty: 20, emoji: '🪨' }, { tx: 28, ty: 21, emoji: '🌿' }] },
  ],
  // The repaired Market: 3 offers a day (src/systems/repairs.js rollMarket). Mult = x the item's price; stock = per day.
  market: { stallSpeed: 0.8, greenMult: 3, greenStock: 3, seedMult: 1.5, seedStock: 5, baitMult: 0.8, baitStock: 10,
            curios: ['gnome', 'weathervane', 'fancy_rug', 'pigeon_statue'] },
  // The repaired Cart Stop (R3): one-way rides to places you've been. from = the region you'd walk in from
  // (you arrive at that edge, like walking in). fare in coins (Rizz discount). Not listed = no cart goes there.
  cart: { rides: { docks: { fare: 10, from: 'village' }, edge: { fare: 10, from: 'village' }, tollroad: { fare: 20, from: 'edge' },
                   deepwoods: { fare: 30, from: 'tollroad' }, marsh: { fare: 20, from: 'village' }, east: { fare: 40, from: 'marsh' } } },   // (Ledgerwick added by Jesus)
  // The repaired Fountain (R3): a title, +1 offer on each quest board tab (Jesus: 5 each)
  fountain: { title: 'restorer', boardPlus: 1 },
  // The repaired Windmill sells flour
  miller: { flourPrice: 3 },
  // Wishing at the repaired well: once a day. w = weight (out of 100).
  wish: { cost: 10, table: [{ w: 50, nothing: true }, { w: 25, ingredient: 'Common' }, { w: 12, coins: 30 }, { w: 8, seed: true }, { w: 4, ingredient: 'Uncommon' }, { w: 1, coins: 150 }] },
};
