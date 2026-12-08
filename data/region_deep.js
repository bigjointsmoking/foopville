// ============================================================
// THE DEEP WORKINGS — the Grumble Caves' third floor (v1.80, Melee 40-52, after the dragon).
// Old workings far below: Gold and Grumblite. Gold Gremlins, Lamp Moths, Coal Golems.
// Opens after the dragon (Main Quest 8) and Foreman Flint. A ladder on north goes down to the Bottom.
// MAP KEY:  #  rock   .  floor   =  the main tunnel   e  an enemy spot. 48 x 30. Gaps: S cols 23-24, N cols 23-24.
// Map, numbers: PLACEHOLDERS (Jesus: "you set them, I tune later"). Rocks: data/mining.js spots. Check with: tests/world_maps.js
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.deep = {
  id: 'deep', name: 'Deep Workings',
  tileSize: 40,
  map: [
    '#######################==#######################',
    '#######################==#######################',
    '##############...#....#=.....#..################',
    '##############......e.............##############',
    '##############.........==.........##############',
    '##############.........==........e##############',
    '##############.........==.........##############',
    '################e..#..#==#..#e..#.##############',
    '#######################==#######################',
    '#######################==#######################',
    '#######################==##########......#..####',
    '###.#..####..##########==##########..........###',
    '###......e...#######...==##....####..e.......###',
    '###..........####......==......####..........###',
    '###..e.................==....................###',
    '###.............e......==....................###',
    '###..........####......==......#####.....#.#####',
    '#####.#..#...#####.####==#..e.#########..#######',
    '#######..##############==##############..#######',
    '#######..##############==##############..#######',
    '#######..##############==#########....#....#.###',
    '###...#..#.############==#########...........###',
    '###..e........####.##.#==...##e###.......e...###',
    '###.......e...####.....==......###...........###',
    '###....................==e.....###...........###',
    '###.....................=......###...........###',
    '###...........####.............###...........###',
    '###...#.#.##..####..#.#.=.##.#.###...#..#.######',
    '#######################==#######################',
    '#######################==#######################',
  ],
  level: 46, mult: 2.7, xpMult: 3.2, coinMult: 4.6,
  enemiesPerRun: 10, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { goldGremlin: 3, lampMoth: 3, coalGolem: 2 },
  groups: {
    goldGremlin: [{ w: 2, foes: ['goldGremlin'] }, { w: 1, foes: ['goldGremlin', 'goldGremlin'] }],
    lampMoth:    [{ w: 2, foes: ['lampMoth', 'lampMoth'] }, { w: 1, foes: ['lampMoth', 'goldGremlin'] }],
    coalGolem:   [{ w: 2, foes: ['coalGolem'] }, { w: 1, foes: ['coalGolem', 'lampMoth'] }],
  },
  objects: [],
  trees: { quarry_wall: 4, quarry_wall_tall: 2, quarry_wall_cut: 2 },   // the cave walls (stone, like the Quarry's)
  decorations: { deco_rubble: 0.04 },
  ground: { ...FUP.look.mood('cave'), pathStyle: 'dirt', pathChars: '=' },
  light: FUP.look.mood('cave').light, weather: null,
  fog: { sight: 3, memory: 0.5, campfire: 7 },   // deeper is darker (the Lantern adds to it)
};
