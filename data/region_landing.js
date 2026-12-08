// ============================================================
// THE LANDING — the top floor of the Grumble Caves (v1.80, plans/CAVES_SMITHING.md). SAFE: no enemies.
// Down the mine shaft under the Old Quarry (repaired on the Restoration Board, data/repairs.js mine_shaft).
// A wide, dim cavern with Copper and Tin rocks; a ladder at the north end goes down to the Upper Tunnels.
// MAP KEY:  #  cave rock   .  cave floor   =  the worn path. 30 x 20. South gap = cols 14-15 (up to the Quarry),
// north gap = cols 14-15 (the ladder down to the Upper Tunnels).
// Map, numbers: PLACEHOLDERS (Jesus: "you set them, I tune later"). Rocks: data/mining.js spots. Check with: tests/world_maps.js
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.landing = {
  id: 'landing', name: 'The Landing',
  tileSize: 40,
  map: [
    '##############==##############',
    '##############==##############',
    '##############==##############',
    '####...#.#.#.#==#.#######..###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '###........................###',
    '####...........=.##......#.###',
    '##############==##############',
    '##############==##############',
    '##############==##############',
    '##############==##############',
  ],
  level: 0, mult: 1, coinMult: 1,
  enemiesPerRun: 0, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: {}, groups: {},
  objects: [],
  trees: { quarry_wall: 4, quarry_wall_tall: 2, quarry_wall_cut: 2 },   // the cave walls (stone, like the Quarry's)
  decorations: { deco_rubble: 0.04 },
  ground: { ...FUP.look.mood('cave'), pathStyle: 'dirt', pathChars: '=' },
  light: FUP.look.mood('cave').light, weather: null,
  fog: { sight: 5, memory: 0.6, campfire: 7 },   // dark (the Lantern adds to it)
};
