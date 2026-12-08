// ============================================================
// THE UPPER TUNNELS — the Grumble Caves' second floor (v1.80, Melee 20-30).
// Below the Landing: winding tunnels and chambers with Iron, Coal and Silver. Pebble Imps, Shift Moles, Rockslide Crabs.
// Foreman Flint (the mid boss) waits in the top chamber (a lair). The ladder on north goes down to the Deep Workings
// (opens after the dragon and Foreman Flint).
// MAP KEY:  #  rock   .  floor   =  the main tunnel   e  a spot where an enemy MIGHT appear. 48 x 30. Gaps: S cols 23-24, N cols 23-24.
// Map, numbers: PLACEHOLDERS (Jesus: "you set them, I tune later"). Rocks: data/mining.js spots. Check with: tests/world_maps.js
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.tunnels = {
  id: 'tunnels', name: 'Upper Tunnels',
  tileSize: 40,
  map: [
    '#######################==#######################',
    '#######################==#######################',
    '#################..#......#.#.##################',
    '################................################',
    '################.......==.......################',
    '################......e==.......################',
    '################.......==..e....################',
    '################.##....==##.#...################',
    '#######################==#######################',
    '#######################==##############.##...###',
    '#####..###.e.##########==##########..........###',
    '####..........#####.#.#==#.#.######..........###',
    '####..e.......#####....==....e#####........e.###',
    '####............e......===.........e.........###',
    '####....................==...................###',
    '####..........#####.....==....#####..........###',
    '####.......#.#######....==e...#########..#######',
    '########..##############==#############..#######',
    '########..##############==#############..#######',
    '########..##############==########.......#...###',
    '####...#....#..#########==########........e..###',
    '###.....e......####..#.#==#....###...........###',
    '###............###......==.....###...........###',
    '###............###......==.....###...........###',
    '###............###e.....==....e###......e....###',
    '###............###.............###...........###',
    '###.##...#.#..####.............###..#..#.#.#####',
    '##################..#..=.#...###################',
    '#######################==#######################',
    '#######################==#######################',
  ],
  level: 26, mult: 1.9, xpMult: 2.3, coinMult: 3.2,
  enemiesPerRun: 10, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { pebbleImp: 3, shiftMole: 2, rockslideCrab: 2 },
  groups: {
    pebbleImp:     [{ w: 2, foes: ['pebbleImp', 'pebbleImp'] }, { w: 1, foes: ['pebbleImp', 'pebbleImp', 'pebbleImp'] }],
    shiftMole:     [{ w: 2, foes: ['shiftMole'] }, { w: 1, foes: ['shiftMole', 'pebbleImp'] }],
    rockslideCrab: [{ w: 2, foes: ['rockslideCrab'] }, { w: 1, foes: ['rockslideCrab', 'pebbleImp'] }],
  },
  objects: [
    { kind: 'lair', tx: 18, ty: 4, boss: 'foremanFlint', restSeconds: 1200, label: 'Foreman Flint', tag: 'FOREMAN',
      lines: { look: 'flintLook', rest: 'flintRest' } },
  ],
  trees: { quarry_wall: 4, quarry_wall_tall: 2, quarry_wall_cut: 2 },   // the cave walls (stone, like the Quarry's)
  decorations: { deco_rubble: 0.04 },
  ground: { ...FUP.look.mood('cave'), pathStyle: 'dirt', pathChars: '=' },
  light: FUP.look.mood('cave').light, weather: null,
  fog: { sight: 4, memory: 0.5, campfire: 7 },   // deeper is darker (the Lantern adds to it)
};
