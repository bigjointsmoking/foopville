// ============================================================
// THE FAR ISLE — her island across the sea (v1.58, plans/MQ8.md MQ8-A; Main Quest 8 "The Last of It"; Lv ~48-55).
// Jesus's picks (2026-12-06): a rocky island with cliffs and a big cave at the top where she keeps all the gold she was
// given over the years. The lighthouse family sails you over from Lamp Rock's east shore once the Blacksmith has joined
// the 7 pieces into the staff (Main Quest 8). Scorch Lizards, Gold Magpies, Cave Bats (names Jesus's).
// v1.59 (MQ8-B): the cave's guardian at the mouth; behind it, her cave (data/region_ficave.js).
//
// MAP KEY (like the Forest, data/forest.js):
//   ~  sea / pools (can't walk)   #  cliff rock (can't walk)   =  the climbing path   .  rock and tough grass   b  the jetty
//   C  the campfire   e  a spot where an enemy MIGHT appear   W  the cave picture stands on it
// Squares: tx = column, ty = row, from 0 at the top-left. Map is 40 x 42. The jetty: cols 19-20, rows 39-41 (no walking off).
// The cave: the W block cols 16-21, rows 2-4; its mouth at (18-19, 5). Check with: tests/world_maps.js. Map, numbers: PLACEHOLDERS.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.farisle = {
  id: 'farisle', name: 'The Far Isle',
  tileSize: 40,
  map: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~##########~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~#####WWWWWW#####~~~~~~~~~~~~~',
    '~~~~~~~~~~##....WWWWWW....##~~~~~~~~~~~~',
    '~~~~~~~~~~#.....WWWWWW.....#~~~~~~~~~~~~',
    '~~~~~~~~~##....#..==..#.e..##~~~~~~~~~~~',
    '~~~~~~~~~#..e..##.==.##.....#~~~~~~~~~~~',
    '~~~~~~~~~#......#.==.#......##~~~~~~~~~~',
    '~~~~~~~~##..##..#.==.#..##...#~~~~~~~~~~',
    '~~~~~~~~#..........==.........##~~~~~~~~',
    '~~~~~~~##..#####...==..####....#~~~~~~~~',
    '~~~~~~~#...#~~~#...==..#~~#..e.##~~~~~~~',
    '~~~~~~##.e.#####.=====.####.....#~~~~~~~',
    '~~~~~~#........==.....==........#~~~~~~~',
    '~~~~~~#..##..===.......===..##..##~~~~~~',
    '~~~~~##..##.==....#.......==.....#~~~~~~',
    '~~~~~#.....==....###....e..==....#~~~~~~',
    '~~~~~#....==......#.........==...##~~~~~',
    '~~~~##...==....e.............==...#~~~~~',
    '~~~~#...==.......####.........==..#~~~~~',
    '~~~~#..==........#~~#..........==.#~~~~~',
    '~~~~#..=.....e...####...........=.##~~~~',
    '~~~~#..=.........................=..#~~~',
    '~~~~##.==.......##.......##.....==..#~~~',
    '~~~~~#..==......##.......##....==..e#~~~',
    '~~~~~#...==...................==....#~~~',
    '~~~~~##...==........C........==....##~~~',
    '~~~~~~#.e..===.............===.....#~~~~',
    '~~~~~~#......=====.....=====..##...#~~~~',
    '~~~~~~##..##.....=======......##..##~~~~',
    '~~~~~~~#..##.......==.....e.......#~~~~~',
    '~~~~~~~#...........==.............#~~~~~',
    '~~~~~~~##....##....==....##.....##~~~~~~',
    '~~~~~~~~#....##....==....##..e..#~~~~~~~',
    '~~~~~~~~##.........==..........##~~~~~~~',
    '~~~~~~~~~#..e......==.........##~~~~~~~~',
    '~~~~~~~~~##........==........##~~~~~~~~~',
    '~~~~~~~~~~##.......==.......##~~~~~~~~~~',
    '~~~~~~~~~~~##......==......##~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~',
  ],
  level: 40, mult: 2.4, xpMult: 2.9,   /* v1.75 (plans/LEVELS_1.md): was level 50, mult 2.9; xpMult keeps the old XP */ coinMult: 4.2,   // PLACEHOLDER numbers
  enemiesPerRun: 10, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { scorchLizard: 3, goldMagpie: 3, caveBat: 2 },
  // Who you fight when you touch each one (w = weight). Cave Bats always come 2-3 at a time (Jesus).
  groups: {
    scorchLizard: [{ w: 2, foes: ['scorchLizard'] }, { w: 1, foes: ['scorchLizard', 'goldMagpie'] }],
    goldMagpie:   [{ w: 2, foes: ['goldMagpie'] }, { w: 1, foes: ['goldMagpie', 'goldMagpie'] }],
    caveBat:      [{ w: 2, foes: ['caveBat', 'caveBat'] }, { w: 1, foes: ['caveBat', 'caveBat', 'caveBat'] }],
  },
  buildings: [{ sprite: 'fi_cave', tx: 18.5, ty: 4.6, size: 280 }],   // her cave at the top
  objects: [
    { kind: 'boat', sprite: 'fi_boat', tx: 20, ty: 37, to: 'lamprock', at: { tx: 32, ty: 10 }, label: '⛵ Sail back to Lamp Rock' },
    { kind: 'sign', tx: 19, ty: 36, text: 'Rocks, cliffs, and a smell like a hearth nobody\'s lit in years.' },   // approved (archive/plans-done/MQ8_wording_draft.md)
    // v1.59 (MQ8-B): the cave's guardian stands at the mouth (a quest fight, 18,5); once it's down, the way in
    { kind: 'sign', tx: 19, ty: 6, text: 'Wood and iron. The elders were here. They didn\'t want anyone going in.',   // approved (archive/plans-done/MQ8_wording_draft.md)
      openFact: 'farisle:guardianDown', openText: 'The cave mouth. Warm air drifts out of the dark, and far inside, something glints.' },   // STAND-IN
    { kind: 'door', tx: 18, ty: 5, needFact: 'farisle:guardianDown', to: 'ficave', at: { tx: 12, ty: 15 }, label: '🕳️ Go into the cave' },
  ],
  trees: { hs_rock: 2, quarry_wall: 2, quarry_wall_tall: 1 },   // what stands on the # squares (cliff rock)
  decorations: { deco_rubble: 0.03 },
  ground: { ...FUP.look.mood('docks'), treeShade: 0.6, pathStyle: 'dirt', pathChars: '=', waterChars: '~' },
  light: null, weather: null,
  fog: { sight: 5, memory: 0.6, campfire: 7 },
};
