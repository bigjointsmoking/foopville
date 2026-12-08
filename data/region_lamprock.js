// ============================================================
// LAMP ROCK — a small island off the Docks (v1.53, plans/MQ6.md MQ6-B; Main Quest 6 "The Far Light"; Lv ~42-48).
// A rocky island with an old lighthouse at the top and the lighthouse family's cottage beside it. A jetty at the
// south end; Gill the Fishmonger rows you over from the end of the Docks pier once the quest is on (and after).
// Cliff Gulls, Rock Crabs and Pool Lurkers in the rock pools (Jesus picked the names, 2026-12-02).
//
// MAP KEY (like the Forest, data/forest.js):
//   ~  sea / rock pools (can't walk)   #  rocks (can't walk)   =  the path   .  rock and grass   b  the jetty
//   C  the campfire   e  a spot where an enemy MIGHT appear   W  a building picture stands on it (the lighthouse, the cottage)
// Squares: tx = column, ty = row, from 0 at the top-left. Map is 36 x 28. South gap = cols 17-18 (the jetty; no walking off).
// The lighthouse: the W block cols 16-19, rows 3-6; its door at (17-18, 7). The cottage: cols 23-26, rows 8-10.
// Check with: tests/world_maps.js. Map, numbers: PLACEHOLDERS.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.lamprock = {
  id: 'lamprock', name: 'Lamp Rock',
  tileSize: 40,
  map: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~........WWWW........~~~~~~~~',
    '~~~~~~~~.##.....WWWW..#.....~~~~~~~~',
    '~~~~~~~~........WWWW........~~~~~~~~',
    '~~~~~~~~........WWWW......#.....~~~~',
    '~~~~.......e.....==.............~~~~',
    '~~...............==....WWWW.e...~~~~',
    '~~.....e.........==##..WWWW.......~~',
    '~~...............==....WWWW.......~~',
    '~~...............======.......e...~~',
    '~~...##..........==...........#...~~',
    '~~..........C....==...............~~',
    '~~...............==.......~~......~~',
    '~~......~~~...e..==...e...~~......~~',
    '~~......~~~......==.............~~~~',
    '~~~~....~~~......==..........e..~~~~',
    '~~~~..e..........==.....##......~~~~',
    '~~~~........##...==.............~~~~',
    '~~~~~~~~~........==........~~~~~~~~~',
    '~~~~~~~~~.e......==.....e..~~~~~~~~~',
    '~~~~~~~~~........==........~~~~~~~~~',
    '~~~~~~~~~........==........~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~',
  ],
  level: 35, mult: 2.25, xpMult: 2.6,   /* v1.75 (plans/LEVELS_1.md): was level 45, mult 2.6; xpMult keeps the old XP */ coinMult: 3.8,   // PLACEHOLDER numbers
  enemiesPerRun: 8, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { cliffGull: 3, rockCrab: 3, poolLurker: 2 },
  groups: {
    cliffGull:  [{ w: 2, foes: ['cliffGull'] }, { w: 1, foes: ['cliffGull', 'cliffGull'] }],
    rockCrab:   [{ w: 2, foes: ['rockCrab'] }, { w: 1, foes: ['rockCrab', 'cliffGull'] }],
    poolLurker: [{ w: 2, foes: ['poolLurker'] }, { w: 1, foes: ['poolLurker', 'rockCrab'] }],
  },
  buildings: [
    { sprite: 'lr_lighthouse', tx: 17.5, ty: 6, size: 260 },
    { sprite: 'lr_cottage', tx: 24.5, ty: 10, size: 170 },
  ],
  npcs: [{ id: 'lr_keeper', tx: 21, ty: 10 }, { id: 'lr_keeper_son', tx: 21, ty: 13 }],   // the lighthouse family (stand-ins)
  objects: [
    { kind: 'boat', tx: 18, ty: 23, to: 'docks', at: { tx: 20, ty: 19 }, label: '⛵ Row back to the Docks' },
    // v1.58 (plans/MQ8.md MQ8-A): the family's boat on the east shore, to The Far Isle once they've agreed (Main Quest 8)
    { kind: 'boat', sprite: 'fi_boat', tx: 33, ty: 10, to: 'farisle', at: { tx: 19, ty: 36 }, req: { facts: { 'farisle:way': 1 } }, label: '⛵ Sail to The Far Isle',
      notYet: 'The family\'s boat. Bigger than Gill\'s, one patched sail. Nobody takes it out without a reason.',   // STAND-IN
      notYetIf: { 'staff:joined': 'The Keeper looks at the boat, then at you. "Ask me properly first. Up at the cottage."',   // STAND-IN
                  'quest:mainQuest7': 'The Keeper shakes their head at the boat. "Not without the rest of the pages. That\'s what we were told, and we\'ve been told it a long time."' } },   // approved line
  ],
  trees: { hs_rock: 1, quarry_wall_cut: 1 },   // what stands on the # squares (rocks)
  decorations: { deco_rubble: 0.02 },
  ground: { ...FUP.look.mood('docks'), treeShade: 0.7, pathStyle: 'dirt', pathChars: '=', waterChars: '~' },
  light: null, weather: null,
  fog: { sight: 5, memory: 0.6, campfire: 7 },
};
