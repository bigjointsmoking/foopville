// ============================================================
// HER CAVE — inside the cave at the top of The Far Isle (v1.59, plans/MQ8.md MQ8-B; Main Quest 8 "The Last of It").
// Jesus's picks (2026-12-06): a small cave you walk into: piles of gold, warm light, and her lying on the gold at the back.
// Walk up to her (with the staff in your staff slot) and the meeting plays, then the fight. No creatures in here.
// The way in: the cave mouth on The Far Isle (18,5), open once the cave's guardian is down; the way out: the bottom (12,16; the opening at row 17 doesn't lead anywhere: no walking links).
//
// MAP KEY:  #  cave rock (can't walk)   X  a heap of her gold (can't walk; a gold picture stands on it)   .  cave floor   =  the worn path
// Squares: 26 x 18. Her spot: (13-14, 4); the meeting spot (13,5); the fight (13,6). Check with: tests/world_maps.js. Map: PLACEHOLDER.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.ficave = {
  id: 'ficave', name: 'Her Cave',
  tileSize: 40,
  map: [
    '##########################',
    '#######XXX.......XXX######',
    '#####XX.............XX####',
    '####X.................X###',
    '###X...................X##',
    '###X...................X##',
    '###X..X.............X..X##',
    '####...................###',
    '####..X.....=.....X....###',
    '#####.......=.........####',
    '#####..X....=.....X...####',
    '######......=.......######',
    '#######.....=......#######',
    '########....=.....########',
    '#########...=....#########',
    '##########..=...##########',
    '###########.==.###########',
    '############==############',
  ],
  level: 42, mult: 1,   /* v1.75: was 52 */ coinMult: 1,
  enemiesPerRun: 0, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: {}, groups: {},
  landmarks: [['fi_gold', 7, 1], ['fi_gold', 8, 1], ['fi_gold', 9, 1], ['fi_gold', 17, 1], ['fi_gold', 18, 1], ['fi_gold', 19, 1], ['fi_gold', 5, 2], ['fi_gold', 6, 2], ['fi_gold', 20, 2], ['fi_gold', 21, 2], ['fi_gold', 4, 3], ['fi_gold', 22, 3], ['fi_gold', 3, 4], ['fi_gold', 23, 4], ['fi_gold', 3, 5], ['fi_gold', 23, 5], ['fi_gold', 3, 6], ['fi_gold', 6, 6], ['fi_gold', 20, 6], ['fi_gold', 23, 6], ['fi_gold', 6, 8], ['fi_gold', 18, 8], ['fi_gold', 7, 10], ['fi_gold', 18, 10]],   // her gold
  objects: [
    { kind: 'door', tx: 12, ty: 16, to: 'farisle', at: { tx: 19, ty: 6 }, label: '🌄 Back out of the cave' },
    // her, lying on the gold, until you walk up to her (then she's the fight; after it, the cave is quiet)
    { kind: 'pic', sprite: 'herrest_map', emoji: '🐉', tx: 14, ty: 4, size: 230, hideFact: 'ficave:met' },
  ],
  trees: { hs_rock: 2, quarry_wall: 2, quarry_wall_tall: 1 },   // the cave walls
  decorations: { deco_rubble: 0.03 },
  ground: { ...FUP.look.mood('cave'), pathStyle: 'dirt', pathChars: '=' },
  light: FUP.look.mood('cave').light, weather: null,
  fog: { sight: 6, memory: 0.7, campfire: 7 },
};
