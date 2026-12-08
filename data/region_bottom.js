// ============================================================
// THE BOTTOM — the lowest floor of the Grumble Caves (v1.80, Melee 55-65).
// Where the digging stopped: Deepstone. Deepstone Sentinels and Grumblite Slugs. The Old Sleeper sleeps in the top chamber (a lair).
// MAP KEY:  #  rock   .  floor   =  the main tunnel   e  an enemy spot. 40 x 26. South gap = cols 19-20 (up to the Deep Workings).
// Map, numbers: PLACEHOLDERS (Jesus: "you set them, I tune later"). Rocks: data/mining.js spots. Check with: tests/world_maps.js
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.bottom = {
  id: 'bottom', name: 'The Bottom',
  tileSize: 40,
  map: [
    '########################################',
    '########################################',
    '############.#.#.#...#.#.###.###########',
    '############.................###########',
    '############........==.......###########',
    '############.e......==.....e.###########',
    '############.#.....#==.#....############',
    '####################==##################',
    '####.#.#.##..#######==#####....###...###',
    '####..e......###...#==#..##..........###',
    '####................==....#.....e....###',
    '####...........e....==...............###',
    '####.........##.....==..............e###',
    '####e.#....####.....==....#..#....#..###',
    '########..########..==....#####..#######',
    '########e.##########==#########..#######',
    '########..##########==######.......#.###',
    '#####..#..#...######==######.........###',
    '###...........#..###==.#..##.........###',
    '###...........#.....==e...##....e....###',
    '###...........#.....==....##.........###',
    '###...........#...........##.........###',
    '###...........#...........####.##.#..###',
    '#####.#....#..#.##.=..#..###############',
    '###################==###################',
    '###################==###################',
  ],
  level: 60, mult: 3.3, xpMult: 3.9, coinMult: 5.6,
  enemiesPerRun: 8, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { deepstoneSentinel: 3, grumbliteSlug: 3 },
  groups: {
    deepstoneSentinel: [{ w: 2, foes: ['deepstoneSentinel'] }, { w: 1, foes: ['deepstoneSentinel', 'grumbliteSlug'] }],
    grumbliteSlug:     [{ w: 2, foes: ['grumbliteSlug'] }, { w: 1, foes: ['grumbliteSlug', 'grumbliteSlug'] }],
  },
  objects: [
    { kind: 'lair', tx: 14, ty: 4, boss: 'oldSleeper', restSeconds: 1800, label: 'The Old Sleeper', tag: 'SLEEPING',
      lines: { look: 'sleeperLook', rest: 'sleeperRest' } },
  ],
  trees: { quarry_wall: 4, quarry_wall_tall: 2, quarry_wall_cut: 2 },   // the cave walls (stone, like the Quarry's)
  decorations: { deco_rubble: 0.04 },
  ground: { ...FUP.look.mood('cave'), pathStyle: 'dirt', pathChars: '=' },
  light: FUP.look.mood('cave').light, weather: null,
  fog: { sight: 2, memory: 0.5, campfire: 7 },   // deeper is darker (the Lantern adds to it)
};
