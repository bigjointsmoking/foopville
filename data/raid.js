// ============================================================
// THE OLD STOREHOUSE — the raid under the Deep Woods (blueprint 18.6).
// You climb down the hidden hole and walk 4 rooms, always in this order:
// fight → hazard → fight → hazard, picked each trip from the 6 below.
// Then the Guardian's Hall (the boss), then the Exit Chute home.
// One-way: no campfire, no heading home, no going back up.
//
// MAP KEY (each room is 20 squares wide and 14 rows tall):
//   #  wall (can't walk through)       .  floor
//   <  the door you came in (it slams shut behind you)
//   >  the door to the next room (fight rooms: locked until every enemy is beaten or charmed)
//   k  clutter: crates, boxes, washing machines (can't walk through)
//   t  a Stray Shroom    s  a Spore Bouncer    m  a Mold Accountant
//   A  a hidden ambush: step on it and a group jumps you (see `ambush`). The door waits for it.
//   1 2 3  spore vents. Each number is a group; the groups puff one after another.
//   x  cracked floor: breaks a moment after you step on it
//   d  the Guardian's desk (can't walk through)    L  the Guardian himself
// Steam pipes (the Steam Hall) are listed under `pipes`: which row they swing across.
// Keep every letter reachable from "<". Check with: tests/raid_maps.js
// DRAFT rooms (blueprint 18.6 step 6): Jesus walks them, then sketches revisions.
// ============================================================
window.FUP = window.FUP || {};

FUP.raidData = {
  tileSize: 40,
  dropTier: 3,             // random gear drops use shop items up to tier 3 (G1)

  // ---------- The shrine (story Phase C, v0.82; Jesus 2026-11-18) ----------
  // After you've beaten the Guardian once (v1.38: was after The Bowl, cut), leave a cooked dish at the old shrine in the Forest Edge and the Guardian comes up
  // to fight you there: the full boss, no raid. Once per day. More stars on the dish = better extra loot.
  // Rules: src/systems/shrine.js. All numbers PLACEHOLDERS.
  shrine: {
    region: 'edge', tx: 4, ty: 13,
    needFact: 'boss:guardian',               // v1.38 (Jesus): unlocks after your first Guardian win
    cooldownSeconds: 1200,                  // once every 20 minutes of PLAY (v0.86: was once per in-game day, and Sleep skipped days)
    coinsPerStar: 30,                       // extra coins: 30 per star
    matsPerStar: 1, mats: ['plank', 'nails', 'stone'],   // building materials: 1 per star, random
    gearAtStars: 4,                         // 4-5 stars: one extra gear roll (Rare or better)
    lines: {   // v1.38: no bowl, no "Quiet One" (cut). PLACEHOLDER wording
      locked: 'A mossy little shrine in the trees. Something big lives under these woods. You haven\'t met it yet.',
      fed: 'Your last dish is gone. Something down there is still chewing. Come back in {min} min.',
      noFood: 'The shrine wants a cooked dish. Your pockets disagree. Cook something first.',
      ask: 'You kneel at the shrine. Something far below goes very quiet. Which dish?',
      summon: 'The ground shudders. The dish is snatched down a crack. Then the crack gets bigger.',
    },
  },
  mult: 1.4,               // raid enemies: HP / ATK / DEF and their XP + coins x1.4 (not the Guardian)
  level: 14,               // Melee level the raid is meant for (enemy scaling, v0.41); the Guardian uses his own (15)
  order: ['fight', 'hazard', 'fight', 'hazard'],
  // Rule (Jesus, 2026-11-09): vents, falls and pipes never take you below 1 HP. Only fights can kill you.
  fog: { sight: 4.5, memory: 0.5 },   // hazard rooms only (fight rooms and the Office are lit)
  arriveGraceSeconds: 1.5, // enemies leave you alone this long after you walk in

  // Which letter is which enemy
  enemyLetters: { t: 'strayShroom', s: 'sporeBouncer', m: 'moldAccountant', q: 'storeSentry', j: 'storeSpear', v: 'towerWarder', y: 'towerHeavy' },   // q j: the elders' store (v1.43); v y: under Ledgerwick's tower (v1.54)
  // Stray Shroom you meet in the raid are worth something (the Guardian's summoned ones aren't)
  raidEnemy: { strayShroom: { xp: 10, coins: 2 } },

  // Hidden ambush (the Laundry Room): like a Forest ambush side room
  ambush: {
    min: 2, max: 3,
    pool: { strayShroom: 2, moldAccountant: 2, sporeBouncer: 1 },  // weights
    gearChanceMult: 2,     // gear drop chance x2 for that fight
    noFleeTurns: 1,        // can't run on your first turn
    touch: 24,             // pixels from the spot
  },

  // Spore vents (the Boiler Room)
  vents: {
    every: 3,          // each group puffs every 3 seconds...
    groups: 3,         // ...one group after another (group 1, then 2, then 3, 1 second apart)
    hiss: 0.6,         // seconds of warning hiss before a puff
    puff: 0.5,         // seconds a puff hangs in the air
    reach: 1,          // squares around the vent the puff covers (1 = the vent + the 8 around it)
    damage: 0.05,      // -5% max HP (Poison resist from gear or a dish eaten in this room cuts it)
    sporedMax: 3,      // each puff = +1 Spored; you start the next fight with that many Poison stacks
  },

  // Crumbling floor (the Rotten Stairwell)
  floor: {
    delay: 0.6,        // seconds after you step on a cracked tile before it breaks
    damage: 0.10,      // fall = -10% max HP, back to the entrance, the floor fixes itself
  },

  // Swinging steam pipes (the Steam Hall). Jesus, 2026-11-09: coin boxes are out, pipes are in.
  // (v1.54) Dropping iron gates (under Ledgerwick's tower): each gate hangs over one row; it shakes for `warn` seconds,
  // drops and stays down `down` seconds. Under it when it drops: a share of max HP (never below 1) and knocked back a square.
  gates: { warn: 0.6, down: 0.5, damage: 0.08, knockback: 1 },   // PLACEHOLDERS

  pipes: {
    damage: 0.08,      // PLACEHOLDER: -8% max HP per hit
    knockback: 1,      // squares back toward the door you came in (1 = onto the safe row between pipes)
    safeSeconds: 1,    // after a hit, pipes can't hit you again for this long
    hit: 26,           // pixels: this close to the swinging end = hit
  },

  guardianTouch: 44,   // pixels: this close to the Guardian = the boss fight

  // Colours for the basement (drawn in code). They come from the raid mood in data/look.js.
  colors: Object.fromEntries(Object.entries(FUP.look.moods.raid).map(([k, v]) => [k, FUP.look.num(v)])),
  get baseColors() { return Object.fromEntries(Object.entries(FUP.look.moods.raid).map(([k, v]) => [k, FUP.look.num(v)])); },   // (v1.43) the raid's own, when you leave the store

  // ---------- The 6 rooms (3 fight, 3 hazard) ----------
  rooms: {
    entry: {
      name: 'The Entry Hall', kind: 'fight',
      map: [
        '#########>##########',
        '#..................#',
        '#..k...........k...#',
        '#........s.........#',
        '#..................#',
        '#...t.........t....#',
        '#......kk..........#',
        '#......kk.....t....#',
        '#..................#',
        '#..k...........k...#',
        '#..................#',
        '#..................#',
        '#..................#',
        '#########<##########',
      ],
    },
    storeroom: {
      name: 'The Store Room', kind: 'fight',
      map: [
        '##########>#########',
        '#........#.........#',
        '#.m......#......m..#',
        '#........#.........#',
        '####.#########.#####',
        '#..................#',
        '#...m..............#',
        '#####.######.#######',
        '#..................#',
        '#.........m........#',
        '#.......####.......#',
        '#..................#',
        '#..................#',
        '#########<##########',
      ],
    },
    laundry: {
      name: 'The Laundry Room', kind: 'fight',
      map: [
        '#########>##########',
        '#..................#',
        '#.kk..t....s...kk..#',
        '#..................#',
        '#..................#',
        '#.kk.....A.....kk..#',
        '#..................#',
        '#..m...........t...#',
        '#.kk...........kk..#',
        '#..................#',
        '#.kk...........kk..#',
        '#..................#',
        '#..................#',
        '#########<##########',
      ],
    },
    boiler: {
      name: 'The Boiler Room', kind: 'hazard', hazard: 'vents',
      map: [
        '#########>##########',
        '#.......#..#.......#',
        '#..3....#..#....3..#',
        '#.......#..#.......#',
        '#..................#',
        '#.2....2....2....2.#',
        '#..................#',
        '##.###########.#####',
        '#..................#',
        '#..1....1....1...1.#',
        '#..................#',
        '#..................#',
        '#..................#',
        '#########<##########',
      ],
    },
    stairwell: {
      name: 'The Rotten Stairwell', kind: 'hazard', hazard: 'floor',
      map: [
        '##########>#########',
        '#....xxxxx.xxxxx...#',
        '#....xxxxxxxxxxx...#',
        '#xxxxxxx....xxxxxxx#',
        '#xxxxxxx....xxxxxxx#',
        '#...xxxxxxxxxxxx...#',
        '#...xxxxxxxxxxxx...#',
        '#xxxxxx..xxxx..xxxx#',
        '#xxxxxx..xxxx..xxxx#',
        '#..xxxxxxxxxxxxxx..#',
        '#..xxxxxxxxxxxxxx..#',
        '#xxxxxxxx...xxxxxxx#',
        '#..................#',
        '#########<##########',
      ],
    },
    steamhall: {
      name: 'The Steam Hall', kind: 'hazard', hazard: 'pipes',
      // Each pipe swings across one row. seconds = one full swing there and back; offset = head start.
      pipes: [
        { row: 2, seconds: 2.4, offset: 0.0 },
        { row: 4, seconds: 2.0, offset: 0.9 },
        { row: 6, seconds: 2.8, offset: 0.4 },
        { row: 8, seconds: 2.2, offset: 1.5 },
        { row: 10, seconds: 2.6, offset: 0.7 },
      ],
      map: [
        '#########>##########',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#####..........#####',
        '#########<##########',
      ],
    },
  },

  // ============================================================
  // THE ELDERS' STORE (v1.43, archive/plans-done/MQ1.md MQ1-A; story/MAIN_QUEST_LINE.md 2c): behind the iron door in the Guardian's Hall.
  // Main Quest 1 "The Quiet Room": beat the Guardian while the quest is on (or after it's done: the door stays open for that life)
  // and the results screen offers the iron door beside the Exit Chute. Three rooms in this order (fight, hazard, fight),
  // one-way, tuned for Melee ~30, own colours (data/look.js store). MQ1-B adds the boss and the quiet room after them;
  // until then the far door is shut and a chute takes you home. Maps, numbers and lines PLACEHOLDERS.
  // Map letters as in the raid; q = Store Sentry group, j = Store Spearguard group.
  // ============================================================
  store: {
    mult: 0.76, xpMult: 1.0, level: 20, dropTier: 4,      // the guards are built for Melee ~30 (data/enemies.js); v1.75 (plans/LEVELS_1.md): level 30 -> 20, x0.76 to match, same XP
    doorButton: '🗝️ The iron door',
    order: ['storeGuards', 'storeBeams', 'storeLine', 'storeHall', 'storeQuiet'],   // v1.44 (MQ1-B): + the guardian's hall and the quiet room
    rooms: {
      storeGuards: {
        name: 'The Guard Room', kind: 'fight', enterLine: 'storeEnter',
        groups: {
          storeSentry: [{ w: 1, foes: ['storeSentry', 'storeSentry'] }, { w: 1, foes: ['storeSentry', 'storeSentry', 'storeSentry'] }],
        },
        map: [
          '#########>##########',
          '#..................#',
          '#..k...........k...#',
          '#........q.........#',
          '#..................#',
          '#..................#',
          '#....kk......kk....#',
          '#....kk......kk....#',
          '#..................#',
          '#...q..........q...#',
          '#..................#',
          '#..k...........k...#',
          '#..................#',
          '#########<##########',
        ],
      },
      storeBeams: {
        name: 'The Beam Corridor', kind: 'hazard', hazard: 'pipes', beams: true, hit: 34, hazardLine: 'raidHazard_beams', hitLine: 'raidBeam',
        // Each beam swings across one row: slower and wider than the Steam Hall's pipes.
        pipes: [
          { row: 2, seconds: 3.4, offset: 0.0 },
          { row: 5, seconds: 3.8, offset: 1.3 },
          { row: 8, seconds: 3.2, offset: 0.6 },
          { row: 11, seconds: 4.0, offset: 2.0 },
        ],
        map: [
          '#########>##########',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '#########<##########',
        ],
      },
      storeLine: {
        name: 'The Spear Room', kind: 'fight',
        groups: {
          storeSentry: [{ w: 1, foes: ['storeSpear', 'storeSentry', 'storeSentry'] }],
          storeSpear: [{ w: 1, foes: ['storeSpear', 'storeSentry'] }],
        },
        map: [
          '#########>##########',
          '#..................#',
          '#..kk..........kk..#',
          '#..kk....j.....kk..#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#.....q......q.....#',
          '#..................#',
          '#..................#',
          '#..k............k..#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      // v1.44 (MQ1-B): the boss hall. The store's guardian ("L") stays beaten for that life once you've won (bossOnce).
      storeHall: {
        name: 'The Guardian\'s Gallery', kind: 'office', boss: 'storeWarden', bossOnce: true, enterLine: 'wardenStart',
        map: [
          '#########>##########',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#........L.........#',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      // v1.44 (MQ1-B): the quiet room. No fights. Walk up to each paper and the narrator reads it (wording approved:
      // archive/plans-done/MQ1_documents_draft.md). The box under the reading stand holds the Sealed Page (spell piece 1) and the
      // first primer page (both kept like spell pieces). Its far side: a chute home. Spots PLACEHOLDERS.
      storeQuiet: {
        name: 'The Quiet Room', kind: 'quiet', enterLine: 'quietEnter',
        lore: [
          { tx: 3, ty: 2, text: 'To the people of the village. For a long time now you have slept safe, and you have not known why. We have spoken with her. She is not what you fear. There is an agreement, and it has held. We will tell you everything when the work is done. Not before. Forgive us the wait. (Unsigned. The bottom corner has been folded and unfolded until it tore.)', after: 'quietNotice' },
          { tx: 9, ty: 5, text: 'Again we agree to wait. Again I say they should hear it from us, and not guess it. If they learn of her by fire, they will never learn anything else. Nobody listens.' },
          { tx: 15, ty: 5, text: 'It is not finished, and it is not safe while it is unfinished. Kept together, one mistake undoes all of it. Kept apart, a mistake costs only a piece. We part it, then. Each piece to its own keeping. Some to people we trust, some behind things we build. The first stays here, with these papers, where the door can be locked.' },
          { tx: 16, ty: 10, text: 'The second piece: with the iron-workers in the north. (Then the page is torn. Something chewed it, a long time ago.)' },
          { tx: 9, ty: 9, text: 'The first lesson. Before anything is made, it must be felt. Put your hand near something warm with it and wait. Do not reach for it. Let it come to you. (The rest of the lesson is on pages you don\'t have.)' },
          { tx: 10, ty: 10, box: true, text: 'A small box under the reading stand. Inside: a page of tight, careful writing under a wax seal that will not lift. It hums, very faintly, like the staff.', emptyText: 'The box under the reading stand. Empty: the Sealed Page is with you.' },
        ],
        props: [{ tx: 3, ty: 1, sprite: 'prop_notice' }, { tx: 8, ty: 4, sprite: 'prop_desk' }, { tx: 15, ty: 4, sprite: 'prop_desk_small' }, { tx: 16, ty: 11, sprite: 'prop_torn_list' }, { tx: 9, ty: 8, sprite: 'prop_reading_stand' }],
        map: [
          '#########>##########',
          '#..................#',
          '#..................#',
          '#..................#',
          '#.......kk.....k...#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#........k.........#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      // ============================================================
      // THE PRACTICE HALL (v1.50, plans/MQ5.md MQ5-A; Main Quest 5): the elders' practice hall under the melted square in the
      // Western Ruins. Its own way in (the stair, data/region_west.js) and its own order (hallOrder); same elders' look and guards.
      // Two practice rooms (Quest 1's guards still on duty), the lesson room (paper 3 + primer page 5: Magic unlocks, MQ5-B),
      // the Teacher (only magic finishes it), the alcove with piece 5, then a chute home. Papers: archive/plans-done/MQ5_wording_draft.md
      // (approved). Maps, numbers and other lines PLACEHOLDERS.
      // ============================================================
      hallTargets: {
        name: 'The Practice Room', kind: 'fight', enterLine: 'hallEnter',
        groups: { storeSentry: [{ w: 1, foes: ['storeSentry', 'storeSentry'] }] },
        lore: [{ tx: 4, ty: 3, text: 'Pinned to a scorched target:\n\nWeek one. Nothing.\nWeek two. Nothing.\nWeek three. A warm feeling in the hand. Possibly indigestion.\nWeek four. The target is on fire. So is the bench. So, briefly, was I.' }],
        props: [{ tx: 4, ty: 2, sprite: 'prop_target' }, { tx: 15, ty: 2, sprite: 'prop_target' }, { tx: 9, ty: 6, sprite: 'prop_target' }],
        map: [
          '#########>##########',
          '#..................#',
          '#...k..........k...#',
          '#..................#',
          '#.......q..........#',
          '#..................#',
          '#........k.........#',
          '#..................#',
          '#..k...........q...#',
          '#..................#',
          '#..................#',
          '#....k........k....#',
          '#..................#',
          '#########<##########',
        ],
      },
      hallRules: {
        name: 'The Hall of Rules', kind: 'fight',
        groups: { storeSentry: [{ w: 1, foes: ['storeSentry', 'storeSentry'] }], storeSpear: [{ w: 1, foes: ['storeSpear', 'storeSentry'] }] },
        lore: [{ tx: 9, ty: 2, text: 'A list on the wall, in many hands:\n\nRules of the hall:\nSlowly. Always slowly.\nAsk it. Don\'t push it.\nIf it pushes back, let go and sit down.\nWhoever burned the stair rail: we know it was you.' }],
        props: [{ tx: 9, ty: 1, sprite: 'prop_notice' }],
        map: [
          '#########>##########',
          '#..................#',
          '#..................#',
          '#..kk..........kk..#',
          '#..................#',
          '#.....j............#',
          '#..................#',
          '#..............q...#',
          '#..................#',
          '#..kk..........kk..#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      hallLesson: {
        name: 'The Lesson Room', kind: 'quiet', enterLine: 'hallLessonEnter',
        lore: [
          { tx: 4, ty: 4, text: 'A note, before the far door:\n\nWe built the Teacher to do what we did for each other: be patient, and be very hard to impress.\nIt won\'t fall to a sword. Not at the end. Nothing worth learning ever does.' },
          // (v1.51, MQ5-B) primer page 5: while Main Quest 5 waits for it, Magic unlocks here (quest event 'hallPage')
          { tx: 10, ty: 8, page: true, primer: 'primer:5', event: 'hallPage', got: '📜 The fifth primer page: see ✨ Spell in your 🎒 backpack.',
            text: 'On the reading stand, the last page of the lesson:\n\nThe fifth lesson. Now do it all at once. Feel it. Hold it. Move it. Shape it. And when it\'s done, let it go, and thank it. It was never yours. That\'s the whole of the first lesson. Now practise.',
            emptyText: 'The reading stand. The fifth page is with you now.' },
        ],
        props: [{ tx: 4, ty: 3, sprite: 'prop_desk_small' }, { tx: 10, ty: 7, sprite: 'prop_reading_stand' }],
        map: [
          '#########>##########',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#.........k........#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      hallTeacher: {
        name: 'The Teacher\'s Room', kind: 'office', boss: 'teacher', bossOnce: true, enterLine: 'teacherStart',
        map: [
          '#########>##########',
          '#..................#',
          '#..k............k..#',
          '#..................#',
          '#........L.........#',
          '#..................#',
          '#..................#',
          '#..k............k..#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      hallAlcove: {
        name: 'The Alcove', kind: 'quiet', enterLine: 'hallAlcoveEnter',
        lore: [
          { tx: 9, ty: 5, box: true, piece: 'mainQuest5', primer: null, event: 'hallPiece', got: '✨ The fifth piece: see ✨ Spell in your 🎒 backpack.', after: 'hallPieceTake',
            text: 'In a niche in the wall, behind where the Teacher stood: a page under a wax seal that won\'t lift. It hums, like the others.',
            emptyText: 'The niche in the wall. Empty: the fifth piece is with you.' },
        ],
        props: [{ tx: 9, ty: 4, sprite: 'prop_desk_small' }],
        map: [
          '#########>##########',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },

      // ============================================================
      // UNDER LEDGERWICK'S TOWER (v1.54-v1.55, plans/MQ7.md; Main Quest 7 "What Rowan Kept"): the elders' last hiding place.
      // Its own way in (the iron hatch in the tower, data/region_east.js) and its own order (towerOrder); the elders' look.
      // The ward room (Tower Warders ward each other: Draw it off), the gate corridor (dropping iron gates), the heavy room
      // (warders + a Tower Heavy that winds up: Push delays it), the tower's guardian (a final exam), the quiet room
      // (the treaty's papers + piece 7), then a chute home. Papers: archive/plans-done/MQ7_wording_draft.md (approved).
      // Map letters: v = a Tower Warder group, y = a Tower Heavy group. Maps, numbers and other lines PLACEHOLDERS.
      // ============================================================
      towerWard: {
        name: 'The Ward Room', kind: 'fight', enterLine: 'towerEnter',
        groups: { towerWarder: [{ w: 1, foes: ['towerWarder', 'towerWarder'] }, { w: 1, foes: ['towerWarder', 'towerWarder', 'towerWarder'] }] },
        map: [
          '#########>##########',
          '#..................#',
          '#..k............k..#',
          '#.......v..........#',
          '#..................#',
          '#....k........k....#',
          '#..................#',
          '#..................#',
          '#..v...........v...#',
          '#..................#',
          '#....k........k....#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      towerGates: {
        name: 'The Gate Corridor', kind: 'hazard', hazard: 'gates', hazardLine: 'towerGatesEnter', hitLine: 'towerGateHit',
        // Each gate drops across one row every `every` seconds (faster than Quest 1's beams); the rows between are safe.
        gates: [
          { row: 2, every: 2.6, offset: 0.0 },
          { row: 5, every: 2.2, offset: 0.9 },
          { row: 8, every: 2.8, offset: 1.6 },
          { row: 11, every: 2.4, offset: 0.4 },
        ],
        map: [
          '#########>##########',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '####............####',
          '#########<##########',
        ],
      },
      towerHeavy: {
        name: 'The Heavy Room', kind: 'fight',
        groups: {
          towerWarder: [{ w: 1, foes: ['towerWarder', 'towerWarder'] }],
          towerHeavy: [{ w: 1, foes: ['towerHeavy', 'towerWarder', 'towerWarder'] }],
        },
        map: [
          '#########>##########',
          '#..................#',
          '#..kk..........kk..#',
          '#..kk....y.....kk..#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#.....v......v.....#',
          '#..................#',
          '#..................#',
          '#..k............k..#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
      towerHall: {
        name: 'The Guardian\'s Floor', kind: 'office', boss: 'towerGuardian', bossOnce: true, enterLine: 'towerGuardianEnter',
        map: [
          '#########>##########',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#........L.........#',
          '#..................#',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#.kk............kk.#',
          '#..................#',
          '#########<##########',
        ],
      },
      // The quiet room: the treaty's terms on the wall, the note under them on the desk, piece 7 with the last paper
      // (approved wording). Taking the piece moves Main Quest 7 on (event 'towerPiece'). Its far side: a chute home.
      towerQuiet: {
        name: 'The Quiet Room', kind: 'quiet', enterLine: 'towerQuietEnter',
        lore: [
          { tx: 9, ty: 2, text: 'On the wall: the terms.\n\nWhat we give: gold, set out at the meeting place, whenever it is due. Never late.\nWhat she gives: she stays outside the village. She does not come past the fields.\nAgreed between the elders of Dragonsafe and her, by the translation spell.' },
          { tx: 5, ty: 6, text: 'On the desk, under a copy of the terms, in another hand:\n\nNot written above, because she wouldn\'t want it written: we stay. After the gold, we sit with her a while and answer her questions. She asks a great many. About bread. About why we sleep at night. About the children.\nThe gold keeps the treaty. I think the staying is what she comes for.', after: 'towerPapers' },
          { tx: 14, ty: 7, box: true, piece: 'mainQuest7', primer: null, event: 'towerPiece', got: '✨ The seventh piece: see ✨ Spell in your 🎒 backpack.', after: 'towerPieceTake',
            text: 'With the last piece, a note:\n\nThis is the last of it. The farthest from the rest, and the best guarded, because if the treaty holds no one should ever need it. If you are reading this, you have the others. We hope you never have to use what they make.',
            emptyText: 'The stand by the far wall. Empty: the seventh piece is with you.' },
        ],
        props: [{ tx: 9, ty: 1, sprite: 'prop_notice' }, { tx: 5, ty: 5, sprite: 'prop_desk' }, { tx: 14, ty: 6, sprite: 'prop_reading_stand' }],
        map: [
          '#########>##########',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#....kk............#',
          '#.............k....#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#..................#',
          '#########<##########',
        ],
      },
    },
    hallOrder: ['hallTargets', 'hallRules', 'hallLesson', 'hallTeacher', 'hallAlcove'],   // (v1.50) the practice hall's rooms, in order (its own way in)
    towerOrder: ['towerWard', 'towerGates', 'towerHeavy', 'towerHall', 'towerQuiet'],    // (v1.54) under Ledgerwick's tower, in order (its own way in)
    towerEndLine: 'towerEnd',
    towerZone: { level: 38, mult: 0.83, xpMult: 1.0, dropTier: 4 },   // (v1.54) the tower's guards are built for Melee ~48 (data/enemies.js); v1.75: level 48 -> 38, x0.83 to match, same XP
    towerGrave: { region: 'east', tx: 23, ty: 20 },   // (v1.54) die down there in Normal mode: your grave waits outside the tower
    hallEndLine: 'hallEnd',
    endLine: 'storeEnd',
    piece: 'mainQuest1', primer: 'primer:1',   // (v1.44) what the quiet room's box gives (data/spell.js)
    colors: Object.fromEntries(Object.entries(FUP.look.moods.store).map(([k, v]) => [k, FUP.look.num(v)])),
  },

  // ---------- The boss room ----------
  office: {
    name: "The Guardian's Hall", kind: 'office',
    // v1.38 (Jesus 2026-11-26): the Vault is gone; the iron door stays shut until Main Quest 1 ("The Quiet Room"). Line PLACEHOLDER.
    lore: [{ tx: 3, ty: 4, text: 'An iron door behind the Guardian\'s desk. It doesn\'t open. Not yet.', openText: 'The iron door behind the Guardian\'s desk. Gran\'s key fits it. Beat the Guardian and it\'s yours.' }],   // (v1.44) openText while Main Quest 1 is on / done. PLACEHOLDER
    map: [
      '####################',
      '#..................#',
      '#.kk...ddddd....kk.#',
      '#..................#',
      '#........L.........#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#########<##########',
    ],
  },
};
