// ============================================================
// WORLD — the regions of the world and how they connect (phase F3).
// Walk off a map edge where there's a gap and you arrive in the next region.
//   kind:   hub (village) / cozy (safe, later) / danger (enemies; a trip starts when you enter)
//   scene:  which screen draws it ('Village' or 'World')
//   box:    where it sits on the world map panel (col, row)
//   terrain: how the painted world map (src/worldMapUi.js) dresses the land there: meadow forest marsh ruins hills rock castle snow sand cave (v1.84)
//   under:  true = not on the surface: the map shows it in its Underground panel, not on the land (the Grumble Caves, Her Cave) (v1.84)
//   mapReq: the map shows this place only once this is met (same shape as a link's req). The cave floors wait for the repaired mine shaft (v1.85, Jesus); Her Cave has none: it shows once you've been there.
//   band:   the Melee levels it is meant for (shown on the HUD: "Lv 1-5")
//   links:  { edge: { to: region, edge: the edge you arrive at there, req } }
//           edges: N S E W. The gap = the open squares on that border of the map.
//   features: what the World screen turns on there
// Rules in src/systems/world.js. The Forest maps themselves are in data/forest.js (same ids).
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData = {
  maxSize: 64,               // no region map wider or taller than this (squares)
  // E1a (Jesus 2026-11-19, design/exploration-e0.md): danger regions are built once per life and kept.
  // Each enemy / ingredient spot comes back on its own timer, counted in PLAY seconds (nothing refills
  // while the game is closed). A region can override any of these with its own `respawn: { ... }`.
  respawn: {
    enemies: 300,      // a beaten enemy's spot gets a new enemy after this long (Forest Edge: 5 min)
    items: 600,        // a picked ingredient grows back after this long (10 min)
    rest: 600,         // campfire Rest cooldown (10 min)
    graveRadius: 6,    // squares: nothing respawns this close to your grave while it waits
    sightMargin: 2,    // squares beyond your sight: things only come back where you can't see them
  },
  fadeMs: 250,               // screen fade when you cross into another region
  arriveGraceSeconds: 1.5,   // after walking into a region, enemies leave you alone this long

  regions: {
    village:   { name: 'Foopville', kind: 'hub', scene: 'Village', box: { col: 0, row: 3 }, terrain: 'meadow',
                 links: {
                   N: { to: 'edge', edge: 'W' },   // the gate
                   // lockEmoji is drawn on the gap while it's locked; lockText + what's missing is said when you walk into it.
                   // soonText: said once it's unlocked but the region isn't built yet (built: false below).
                   S: { to: 'docks', edge: 'N', req: { facts: { 'repair:south_road': 1 } }, lockEmoji: '🪨',
                        lockText: 'The road south is washed out. Someone should fix that. Someone with coins.', soonText: 'The Docks: still being imagined.' },
                   E: { to: 'marsh', edge: 'W', req: { facts: { 'repair:east_bridge': 1 } }, lockEmoji: '🌉',
                        lockText: 'The east bridge is mostly a suggestion now.' },
                   // v1.19: the West Road (a repair) opens the Western Ruins (plans/GL3.md)
                   W: { to: 'west', edge: 'E', req: { facts: { 'repair:west_road': 1 } }, lockEmoji: '🪨',
                        lockText: 'Rubble fills the old road west. Nobody\'s been west in years. Nobody\'s wanted to.' },
                 } },
    edge:      { name: 'Forest Edge', kind: 'danger', scene: 'World', box: { col: 0, row: 2 }, terrain: 'forest', band: [1, 5], dropTier: 1,
                 features: ['enemies', 'forage', 'fog', 'campfire', 'fishing', 'objects'], links: { W: { to: 'village', edge: 'N' }, E: { to: 'tollroad', edge: 'W' } } },
    tollroad:  { name: 'Goblin Toll Road', kind: 'danger', scene: 'World', box: { col: 1, row: 2 }, terrain: 'forest', band: [5, 9], dropTier: 2,
                 respawn: { enemies: 420 },   // 7 min
                 features: ['enemies', 'forage', 'fog', 'campfire', 'fishing', 'objects'], links: { W: { to: 'edge', edge: 'E' }, E: { to: 'deepwoods', edge: 'W' } } },
    deepwoods: { name: 'Deep Woods', kind: 'danger', scene: 'World', box: { col: 2, row: 2 }, terrain: 'forest', band: [9, 13], dropTier: 2,
                 respawn: { enemies: 540 },   // 9 min
                 features: ['enemies', 'forage', 'fog', 'campfire', 'fishing', 'objects'], links: { W: { to: 'tollroad', edge: 'E' },
                          // v1.10: the road north to Three Scales opens once you beat the Mushroom Guardian
                          N: { to: 'north', edge: 'S', req: { facts: { 'boss:guardian': 1 } }, lockEmoji: '🏰',
                               lockText: 'The road north climbs to a fortress gate. The guards look at you, then at your bucket. Not today.' } } },
    // v1.19: the Western Ruins, part of the old village never reclaimed (Glass Q3). Map in data/region_west.js
    west:      { name: 'Western Ruins', kind: 'danger', scene: 'World', box: { col: -1, row: 3 }, terrain: 'ruins', band: [12, 16], dropTier: 2,
                 respawn: { enemies: 540 },   // 9 min
                 features: ['enemies', 'fog', 'campfire', 'objects'], links: { E: { to: 'village', edge: 'W' }, N: { to: 'hill', edge: 'S' } } },   // v1.22: N = the Old Hill Road
    // v1.22: the Old Hill Road, from the back of the Western Ruins up to the high clearing (Staff Q4). Map in data/region_hill.js
    hill:      { name: 'Old Hill Road', kind: 'danger', scene: 'World', box: { col: -1, row: 2 }, terrain: 'hills', band: [18, 22], dropTier: 3,
                 respawn: { enemies: 540 },   // 9 min (PLACEHOLDER)
                 features: ['enemies', 'fog', 'objects'], links: { S: { to: 'west', edge: 'N' },
                          // v1.27: the way up to the Old Quarry opens once Glass Q5 is taken (Jesus)
                          N: { to: 'quarry', edge: 'S', req: { quests: ['glass5'] }, lockEmoji: '🪨',
                               lockText: 'Fallen rock and old timber block the track above the clearing. Nobody has been up there in a long, long time. Nobody has had a reason.' } } },
    // v1.27: the Old Quarry, above the clearing (Glass Q5). Only Jarvin the Stone Warden lives there. Map in data/region_quarry.js
    quarry:    { name: 'The Old Quarry', kind: 'danger', scene: 'World', box: { col: -1, row: 1 }, terrain: 'rock', band: [25, 30], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'objects'], links: { S: { to: 'hill', edge: 'N' },
                          // v1.46 (plans/MQ3.md): the Rope Bridge west to Windy Ridge, once it's repaired (data/repairs.js; Jesus: any time with Building 25)
                          W: { to: 'ridge', edge: 'E', req: { facts: { 'repair:rope_bridge': 1 } }, lockEmoji: '🪢',
                               lockText: 'A rope bridge, or what\'s left of one: two frayed ropes and a lot of wind. Somebody could fix it. Somebody with Building 25 and 20 planks.' },
                          // v1.80 (plans/CAVES_SMITHING.md): the old mine shaft at the top of the pit, down into the Grumble Caves (a repair, data/repairs.js)
                          N: { to: 'landing', edge: 'S', req: { facts: { 'repair:mine_shaft': 1 } }, lockEmoji: '⛏️',
                               lockText: 'An old mine shaft at the top of the pit, its ladder rotted and its mouth choked with timber. Somebody could fix it. On the Restoration Board.' } } },
    // v1.80 (plans/CAVES_SMITHING.md): the Grumble Caves, down the mine shaft under the Old Quarry. Maps in data/region_landing.js etc.
    landing:   { name: 'The Landing', kind: 'cozy', scene: 'World', box: { col: -1, row: 0 }, terrain: 'cave', under: true, mapReq: { facts: { 'repair:mine_shaft': 1 } }, features: ['fog', 'objects'],
                 links: { S: { to: 'quarry', edge: 'N' }, N: { to: 'tunnels', edge: 'S' } } },
    tunnels:   { name: 'Upper Tunnels', kind: 'danger', scene: 'World', box: { col: -1, row: -1 }, terrain: 'cave', under: true, mapReq: { facts: { 'repair:mine_shaft': 1 } }, band: [20, 30], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'objects'], links: { S: { to: 'landing', edge: 'N' },
                          N: { to: 'deep', edge: 'S', req: { facts: { 'quest:mainQuest8': 1, 'boss:foremanFlint': 1 } }, lockEmoji: '🪜',
                               lockText: 'A ladder goes further down, into the dark. Not yet: whatever is down there is worse than anything up here. Beat the foreman. Then deal with the dragon. Then come back.' } } },
    deep:      { name: 'Deep Workings', kind: 'danger', scene: 'World', box: { col: -1, row: -2 }, terrain: 'cave', under: true, mapReq: { facts: { 'repair:mine_shaft': 1 } }, band: [40, 52], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'objects'], links: { S: { to: 'tunnels', edge: 'N' }, N: { to: 'bottom', edge: 'S' } } },
    bottom:    { name: 'The Bottom', kind: 'danger', scene: 'World', box: { col: -1, row: -3 }, terrain: 'cave', under: true, mapReq: { facts: { 'repair:mine_shaft': 1 } }, band: [55, 65], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'objects'], links: { S: { to: 'deep', edge: 'N' } } },
    // v1.46 (plans/MQ3.md MQ3-A): Windy Ridge, across the Rope Bridge off the Old Quarry. Map in data/region_ridge.js
    ridge:     { name: 'Windy Ridge', kind: 'danger', scene: 'World', box: { col: -2, row: 1 }, terrain: 'rock', band: [30, 38], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'campfire', 'objects'], links: { E: { to: 'quarry', edge: 'W' },
                          // v1.48 (plans/MQ4.md): the road on from the summit to Castle Leftover, once Main Quest 3 is done (Jesus)
                          N: { to: 'castle', edge: 'S', req: { facts: { 'quest:mainQuest3': 1 } }, lockEmoji: '🏰',
                               lockText: 'A road goes on north from the summit, toward a dark shape on the heights. The wind pushes you back every time. Not yet. You don\'t have a reason to go up there. Yet.' } } },
    // v1.48 (plans/MQ4.md MQ4-A): Castle Leftover, north of Windy Ridge's summit. Map in data/region_castle.js
    castle:    { name: 'Castle Leftover', kind: 'danger', scene: 'World', box: { col: -2, row: 0 }, terrain: 'castle', band: [38, 46], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'npcs', 'fog', 'campfire', 'objects'], links: { S: { to: 'ridge', edge: 'N' } } },   // v1.49: + the family
    // Safe: no trip, no enemies, no fog. Map in data/region_docks.js (v0.54)
    docks:     { name: 'Foopville Docks', kind: 'cozy', scene: 'World', box: { col: 0, row: 4 }, terrain: 'sand', features: ['npcs', 'objects', 'fishing'],
                 links: { N: { to: 'village', edge: 'S' } } },
    // v1.53 (plans/MQ6.md MQ6-B): Lamp Rock, an island off the Docks. No walking links: Gill's boat (objects kind 'boat'). Map in data/region_lamprock.js
    lamprock:  { name: 'Lamp Rock', kind: 'danger', scene: 'World', box: { col: 0, row: 5 }, terrain: 'rock', band: [42, 48], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'npcs', 'fog', 'campfire', 'objects'], links: {} },
    // v1.58 (plans/MQ8.md MQ8-A): The Far Isle, her island across the sea. No walking links: the lighthouse family's boat from Lamp Rock. Map in data/region_farisle.js
    farisle:   { name: 'The Far Isle', kind: 'danger', scene: 'World', box: { col: 0, row: 6 }, terrain: 'rock', band: [48, 55], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'campfire', 'objects'], links: {} },
    // v1.59 (plans/MQ8.md MQ8-B): her cave, inside the cave at the top of The Far Isle. Danger (the trip goes on) but no creatures. Map in data/region_ficave.js
    ficave:    { name: 'Her Cave', kind: 'danger', scene: 'World', box: { col: 0, row: 7 }, terrain: 'cave', under: true, band: [50, 55], dropTier: 3,
                 features: ['enemies', 'fog', 'objects'], links: {} },
    // The tutorial island (v0.62): where a new life wakes up. No links: the ferry (data/tutorial.js) goes to the village, one way.
    isle:      { name: 'Orientation Isle', kind: 'cozy', scene: 'World', box: { col: 1, row: 4 }, terrain: 'sand', features: ['npcs', 'objects', 'fishing', 'campfire', 'tutorial'],
                 links: {} },
    // East of the village over the repaired bridge (W2). Map in data/region_marsh.js
    marsh:     { name: 'Soggy Marsh', kind: 'danger', scene: 'World', box: { col: 1, row: 3 }, terrain: 'marsh', band: [15, 22], dropTier: 3,
                 respawn: { enemies: 600 },   // 10 min
                 features: ['enemies', 'forage', 'fog', 'campfire', 'fishing', 'objects', 'npcs'],
                 links: { W: { to: 'village', edge: 'E' },
                          // v1.39 (OT-B): the road east opens by beating the Causeway Serpent at the old causeway (data/region_marsh.js lair)
                          E: { to: 'east', edge: 'W', req: { facts: { 'road:east': 1 } }, lockEmoji: '📜',
                               lockText: 'The old road east is blocked for now. Something big lives where it crosses the deep water.' } } },
    // v1.10: Three Scales, the market town north of the Deep Woods. Safe, like the Docks. Map in data/region_north.js
    north:     { name: 'Three Scales', kind: 'cozy', scene: 'World', box: { col: 2, row: 1 }, terrain: 'snow', features: ['npcs', 'objects'],
                 links: { S: { to: 'deepwoods', edge: 'N' },
                          // v1.29: the north gate opens once Ash Q4 sends you (Jesus)
                          N: { to: 'highsnows', edge: 'S', req: { quests: ['ash4'] }, lockEmoji: '🏔️',
                               lockText: 'The north gate guards cross their spears. "Highlands. Nobody goes up without a reason, and nobody comes back with one."' } } },
    // v1.29: the High Snows, above Three Scales (Ash Q4). Map in data/region_highsnows.js
    highsnows: { name: 'The High Snows', kind: 'danger', scene: 'World', box: { col: 2, row: 0 }, terrain: 'snow', band: [18, 24], dropTier: 3,
                 respawn: { enemies: 540 },   // PLACEHOLDER
                 features: ['enemies', 'fog', 'campfire', 'objects'], links: { S: { to: 'north', edge: 'N' } } },
    // Phase D (v1.00): the Receiver's town. Safe, like the Docks. Map in data/region_east.js
    east:      { name: 'Ledgerwick', kind: 'cozy', scene: 'World', box: { col: 2, row: 3 }, terrain: 'meadow', features: ['npcs', 'objects', 'fishing', 'campfire'],
                 links: { W: { to: 'marsh', edge: 'E' } } },
  },

  // Maps for regions that aren't Forest areas: each data/region_<id>.js file adds its own. Forest regions use data/forest.js.
  areas: {},
};
