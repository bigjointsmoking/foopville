// ============================================================
// CASTLE LEFTOVER — a danger region north of Windy Ridge's summit (v1.48, plans/MQ4.md MQ4-A, Lv ~38-46).
// A half-ruined castle on the heights. A road climbs from the south to the gatehouse between two towers; inside, a
// courtyard; to the west, the ruined halls (roofless, rubble); to the east, the one wing still standing, where a
// fallen noble family lives (they and the Leftover King come in MQ4-B). Open once Main Quest 3 is done (data/world.js).
// Cellar Rats, Tower Crows and Hollow Armour (Jesus picked the names, 2026-12-01).
//
// MAP KEY (like the Forest, data/forest.js):
//   #  wall, rubble or rock (can't walk)   =  the road / paths   .  grass and old flagstones
//   C  the campfire   e  a spot where an enemy MIGHT appear   W  a building picture stands on it (the wing, the towers)
// Squares: tx = column, ty = row, from 0 at the top-left. Map is 50 x 40. South gap = cols 24-25 (to Windy Ridge).
// The gatehouse: rows 24-26 (the road at cols 24-25 between the towers). The standing wing: the W block cols 33-42, rows 3-6;
// its door at about (37, 7). The ruined halls: cols 3-18, rows 3-11. Check with: tests/world_maps.js
// Map, numbers: PLACEHOLDERS.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldData.areas.castle = {
  id: 'castle', name: 'Castle Leftover',
  tileSize: 40,
  map: [
    '##################################################',
    '##################################################',
    '##################################################',
    '###................##########....WWWWWWWWWW....###',
    '###.........e....#.##########....WWWWWWWWWW....###',
    '###...##...........##########....WWWWWWWWWW....###',
    '###................##########....WWWWWWWWWW....###',
    '###...e.......##...##########........==........###',
    '###............#...##########........==........###',
    '###......#.........##########..e.....==.....e..###',
    '###.#...........e..##########........==........###',
    '###.......==.......##########........==........###',
    '########..==............==................########',
    '########................==................########',
    '########................==......e.....#...########',
    '########............##..==................########',
    '########..e.............==..e.............########',
    '########................==................########',
    '########....==========================....########',
    '########................==................########',
    '########................==....##..........########',
    '########..........e.....==............e...########',
    '########....#...........==................########',
    '########................==................########',
    '#####WWW################==################WWW#####',
    '#####WWW################==################WWW#####',
    '#####WWW################==################WWW#####',
    '######..................==..................######',
    '######..................==.......#..........######',
    '######..................==..................######',
    '######..##..e...........==..................######',
    '######..................==..........e.......######',
    '######..................==..................######',
    '######..............e...==..C...........##..######',
    '######..........#.......==..................######',
    '######...e..............==....e.............######',
    '######..................==..................######',
    '######..................==..................######',
    '########################==########################',
    '########################==########################',
  ],
  level: 32, mult: 2.1, xpMult: 2.5,   /* v1.75 (plans/LEVELS_1.md): was level 42, mult 2.5; xpMult keeps the old XP */ coinMult: 3.6,   // PLACEHOLDER numbers (past Windy Ridge)
  enemiesPerRun: 10, ingredientsPerRun: 0,
  forageOdds: { Common: 1, Uncommon: 0, Rare: 0 }, forage: [],
  enemyTypes: { cellarRat: 4, towerCrow: 3, hollowArmour: 3 },
  // Who you fight when you touch each one (w = weight)
  groups: {
    cellarRat:    [{ w: 1, foes: ['cellarRat', 'cellarRat'] }, { w: 1, foes: ['cellarRat', 'cellarRat', 'cellarRat'] }],
    towerCrow:    [{ w: 2, foes: ['towerCrow'] }, { w: 1, foes: ['towerCrow', 'cellarRat', 'cellarRat'] }],
    hollowArmour: [{ w: 2, foes: ['hollowArmour'] }, { w: 1, foes: ['hollowArmour', 'towerCrow'] }],
  },
  buildings: [
    { sprite: 'castle_wing', tx: 37.5, ty: 6, size: 300 },                 // the standing wing (the family's rooms)
    { sprite: 'castle_tower', tx: 6, ty: 26, size: 130 }, { sprite: 'castle_tower', tx: 43, ty: 26, size: 130 },
    { sprite: 'castle_gate', tx: 24.5, ty: 26, size: 120, over: true },   // the gatehouse arch over the road
  ],
  // v1.49 (MQ4-B): the family in front of their wing. The King steps away while you duel him (hideStep: his ❗ stands there instead)
  npcs: [{ id: 'castle_king', tx: 37, ty: 9, hideStep: { quest: 'mainQuest4', step: 3 } }, { id: 'castle_aunt', tx: 33, ty: 9 }, { id: 'castle_cousin', tx: 42, ty: 9 }],
  objects: [
    { kind: 'sign', tx: 26, ty: 36, text: 'A carved stone by the road, the letters worn soft: CASTLE ... Somebody has scratched LEFTOVER underneath. Somebody else has crossed it out. Then put it back.' },   // PLACEHOLDER
  ],
  trees: { castle_wall: 4, quarry_wall_cut: 1 },   // what stands on the # squares
  decorations: { deco_rubble: 0.04 },
  ground: { ...FUP.look.mood('castle'), pathStyle: 'cobble', treeShade: 0.5, pathChars: '=' },
  light: FUP.look.mood('castle').light, weather: 'leaves',
  fog: { sight: 5, memory: 0.6, campfire: 7 },
};
