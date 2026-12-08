// ============================================================
// AUDIO — every sound effect and song (src/audio.js plays them).
// v0.58: real recordings. Sound effects come from Kenney + rubberduck (CC0),
// packed into assets/sfx.js by art/fupville_audio.py. Music is Kevin MacLeod
// (incompetech.com, CC BY 4.0) in assets/music/. Credits: CREDITS.md.
//
// SAMPLES (sound effect name → recordings)
//   keys:  recordings in art/sounds (one picked at random each time, so repeats don't sound robotic)
//   vol:   loudness (0-1)    pitch: random pitch wobble (0.05 = ±5%)
//   layer: more recordings played on top (a swish under a punch), layerVol = their loudness
//   A name with no entry here falls back to the synthesizer sounds further down.
//
// PLAYLISTS (song name → music files in assets/music, played in order, then looped)
// regionSongs: which song each region of the world plays (data/world.js ids).
//
// SYNTH (the old sounds, still used for anything without a recording)
// SOUND EFFECTS
//   wave:  'square' (buzzy), 'triangle' (soft), 'sine' (pure), 'sawtooth' (harsh), or noise: true (hiss/crunch)
//   from / to: pitch at the start and end, in Hz (higher = squeakier)
//   dur:   how long, in seconds        vol: how loud (0-1)
//   notes: play a little melody instead: semitones above `from`, one every `step` seconds
//
// SONGS
//   bpm = speed. Each song is 8th notes. Notes look like C4, F#5, Bb3.
//   '.' = silence, '-' = keep holding the note before it.
//   Tracks: lead, harmony (optional), bass, drums.
//   drums: k = kick, s = snare, h = hi-hat, '.' = nothing.
// ============================================================
window.FUP = window.FUP || {};

FUP.audioData = {
  masterVolume: 0.6,
  musicVolume: 0.45,
  sfxVolume: 0.8,
  musicFade: 1.2,          // seconds to fade between songs
  musicPath: 'assets/music/', musicExt: '.mp4',

  samples: {
    click:     { keys: ['ui_click', 'ui_click2'], vol: 0.45, pitch: 0.04 },
    select:    { keys: ['ui_select'], vol: 0.55 },
    error:     { keys: ['ui_error'], vol: 0.5 },
    ready:     { keys: ['ui_ready'], vol: 0.3 },
    chop:      { keys: ['chop', 'chop_2'], vol: 0.7, pitch: 0.08 },
    cast:      { keys: ['swish_1', 'swish_3'], vol: 0.45, pitch: 0.1 },
    bite:      { keys: ['ui_pluck'], vol: 0.8, layer: ['ui_drop2'], layerVol: 0.5 },
    reelTick:  { keys: ['ui_tick'], vol: 0.25, pitch: 0.06 },
    catch:     { keys: ['jingle_catch'], vol: 0.6 },
    step:      { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.16, pitch: 0.08 },
    // v1.63 (placeholders): footsteps for each kind of ground, made from the same recordings (rate = deeper / higher)
    step_grass: { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.11, pitch: 0.1, rate: 0.8 },
    step_stone: { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.17, pitch: 0.06, rate: 1.25 },
    step_snow:  { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.1, pitch: 0.1, rate: 0.7, layer: ['cloth', 'cloth_2'], layerVol: 0.14, layerRate: 1.3 },
    step_sand:  { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.09, pitch: 0.1, rate: 0.85, layer: ['cloth', 'cloth_2'], layerVol: 0.08, layerRate: 0.9 },
    step_mud:   { keys: ['step_0', 'step_1', 'step_2', 'step_3', 'step_4'], vol: 0.1, pitch: 0.1, rate: 0.7, layer: ['slime_3'], layerVol: 0.06, layerRate: 1.4 },
    step_wood:  { keys: ['wood_0', 'wood_1', 'wood_2'], vol: 0.09, pitch: 0.08, rate: 1.5 },
    // v1.63 (OpenGameArt CC0, placeholders): a whoosh when a hit misses; the village, farm and forest
    miss:       { keys: ['miss_1', 'miss_2', 'miss_3'], vol: 0.5, pitch: 0.1 },
    anvil:      { keys: ['anvil'], vol: 0.55, pitch: 0.06 },
    crowd:      { keys: ['crowd'], vol: 0.35 },
    dog:        { keys: ['dog'], vol: 0.45, pitch: 0.08 },
    moo:        { keys: ['moo'], vol: 0.55, pitch: 0.06 },
    rustle:     { keys: ['rustle_1', 'rustle_2', 'rustle_3'], vol: 0.45, pitch: 0.1 },
    farCall:    { keys: ['call_howl', 'call_crow'], vol: 0.35, pitch: 0.1, rate: 0.9 },
    roar:       { keys: ['roar_2'], vol: 0.95, rate: 0.72, layer: ['monster_1'], layerVol: 0.4, layerRate: 0.6 },   // (v1.63) her roar as her fight starts
    pickup:    { keys: ['bag', 'bag_2'], vol: 0.6, pitch: 0.05, layer: ['gem_1'], layerVol: 0.25 },
    encounter: { keys: ['stinger'], vol: 0.6 },
    campfire:  { keys: ['fire_1'], vol: 0.6 },
    plop:      { keys: ['ui_drop', 'ui_drop2'], vol: 0.6, pitch: 0.06 },
    hoe:       { keys: ['hoe_0', 'hoe_1', 'hoe_2'], vol: 0.45, pitch: 0.06 },
    sizzle:    { keys: ['fire_3'], vol: 0.45 },
    fail:      { keys: ['jingle_fail'], vol: 0.55 },
    levelup:   { keys: ['jingle_up'], vol: 0.7 },
    fanfare:   { keys: ['jingle_fanfare'], vol: 0.65 },
    heal:      { keys: ['magic_1'], vol: 0.5 },
    hit:       { keys: ['hit_0', 'hit_1', 'hit_2', 'hit_3', 'hit_4'], vol: 0.7, pitch: 0.07, layer: ['swish_1', 'swish_2', 'swish_3'], layerVol: 0.3 },
    crit:      { keys: ['crit_0', 'crit_1', 'crit_2'], vol: 0.85, pitch: 0.05, layer: ['swish_2'], layerVol: 0.4 },
    hurt:      { keys: ['hurt_0', 'hurt_1', 'hurt_2'], vol: 0.7, pitch: 0.06 },
    guard:     { keys: ['guard_0', 'guard_1', 'guard_2'], vol: 0.6, pitch: 0.05 },
    throw:     { keys: ['swish_1', 'swish_2', 'swish_3'], vol: 0.5, pitch: 0.1 },
    splat:     { keys: ['slime_1'], vol: 0.6, pitch: 0.08 },
    poison:    { keys: ['slime_3'], vol: 0.55 },
    limit:     { keys: ['fire_5'], vol: 0.7, layer: ['jingle_hit'], layerVol: 0.45 },
    charm:     { keys: ['gem_1', 'gem_2'], vol: 0.6, layer: ['magic_2'], layerVol: 0.3 },
    boo:       { keys: ['ui_boo'], vol: 0.5 },
    flee:      { keys: ['cloth', 'cloth_2'], vol: 0.6 },
    phase:     { keys: ['roar_2'], vol: 0.7 },
    fever:     { keys: ['magic_2'], vol: 0.6, pitch: 0.2 },
    summon:    { keys: ['monster_1'], vol: 0.6, pitch: 0.1 },
    coins:     { keys: ['coins_1', 'coins_2', 'coins_3', 'coins_4'], vol: 0.55, pitch: 0.04 },
    win:       { keys: ['jingle_win'], vol: 0.65 },
    lose:      { keys: ['jingle_down'], vol: 0.65 },
    // v0.89 (Kenney CC0: RPG Audio, Impact Sounds, Interface Sounds, Music Jingles)
    shrine:    { keys: ['bell_0', 'bell_1'], vol: 0.7, layer: ['roar_2'], layerVol: 0.3 },   // the shrine summons the Guardian
    spell:     { keys: ['chime_0'], vol: 0.6, layer: ['magic_2'], layerVol: 0.25 },          // a piece of lost magic
    questStep: { keys: ['page_0', 'page_1'], vol: 0.6, pitch: 0.05 },                         // a quest step done
    questDone: { keys: ['jingle_quest'], vol: 0.7 },                                           // QUEST COMPLETE
    place:     { keys: ['wood_0', 'wood_1', 'wood_2'], vol: 0.6, pitch: 0.06 },               // placing / moving furniture
    doorOpen:  { keys: ['door_open'], vol: 0.55 },
    doorClose: { keys: ['door_close_0', 'door_close_1'], vol: 0.55, pitch: 0.04 },
    sleep:     { keys: ['jingle_sleep'], vol: 0.6 },                                           // going to bed
    // v0.90 (OpenGameArt CC0: '7 Eating Crunches' by StarNinjas, '40 CC0 water / splash / slime SFX' by rubberduck)
    eat:       { keys: ['eat_0', 'eat_1', 'eat_2', 'eat_3'], vol: 0.6, pitch: 0.06 },   // a crunchy bite
    taste:     { keys: ['gulp_0', 'gulp_1'], vol: 0.6, pitch: 0.05 },                  // tasting a bowl (quests)
    water:     { keys: ['pour'], vol: 0.5, pitch: 0.05 },                              // watering a patch
    // v0.95: how fights start on the map (mixes of the recordings above; placeholders until better ones)
    alert:     { keys: ['ui_pluck'], vol: 0.6, pitch: 0.05, layer: ['monster_1'], layerVol: 0.2 },   // ❗ an enemy starts chasing / wakes up
    sneak:     { keys: ['swish_2'], vol: 0.6, layer: ['cloth'], layerVol: 0.4 },                     // you sneak up on a napper
    ambush:    { keys: ['slime_1'], vol: 0.7, layer: ['roar_2'], layerVol: 0.35 },                   // something jumps out at you
    runner:    { keys: ['coins_2', 'coins_3'], vol: 0.55, layer: ['cloth_2'], layerVol: 0.5 },       // the coin goblin bolts
    runnerGone: { keys: ['cloth'], vol: 0.5, layer: ['ui_boo'], layerVol: 0.3 },                     // ...and gets away
  },

  playlists: {
    title: ['title'], village: ['village', 'village2'], home: ['home'], campfire: ['campfire'], docks: ['docks'],
    edge: ['edge'], tollroad: ['tollroad'], deepwoods: ['deepwoods'], marsh: ['marsh'], north: ['village2'], west: ['deepwoods'], hill: ['tollroad'],   // west = the Western Ruins (v1.19), hill = the Old Hill Road (v1.22): placeholder songs
      // north = Three Scales (v1.10, placeholder song)
    battle: ['battle', 'battle2'], boss: ['boss'], raid: ['raid'],
    // v1.63 (Jesus 2026-12-06): a placeholder song for every place, her fight and the ending (Kevin MacLeod, CC BY 4.0;
    // art/fupville_audio.py MUSIC). Jesus may make his own songs later: swap the file, keep the name.
    quarry: ['quarry'], ridge: ['ridge'], castle: ['castle'], lamprock: ['lamprock'], farisle: ['farisle'], ficave: ['ficave'],
    highsnows: ['highsnows'], east: ['ledgerwick'], ruins: ['ruins'], hillroad: ['hillroad'], threescales: ['threescales'],
    dragon: ['dragon'], ending: ['ending'],
  },
  // v1.63 (Jesus 2026-12-06, placeholders): BACKGROUND SOUND for each place, made by the synthesizer (src/audio.js ambience).
  //   beds (always on, swelling slowly): wind, waves, rumble  ·  bits (now and then): birds, drips, frogs, crackle
  //   places: which layers play where (a region id from data/world.js, or village / raid / campfire). Not listed = quiet.
  ambience: {
    volume: 0.55, fade: 1.5,   // the whole layer (under the sound-effect volume); seconds to fade in or out
    beds: {
      wind:   { filter: 'bandpass', freq: 520, q: 0.7, vol: 0.10, swell: 0.07, swellHz: 0.06, sweep: 260 },
      gusts:  { filter: 'bandpass', freq: 700, q: 0.9, vol: 0.16, swell: 0.12, swellHz: 0.11, sweep: 420 },   // strong wind (Windy Ridge, the High Snows)
      waves:  { filter: 'lowpass', freq: 600, q: 0.5, vol: 0.14, swell: 0.13, swellHz: 0.13, sweep: 220 },
      rumble: { filter: 'lowpass', freq: 140, q: 0.6, vol: 0.16, swell: 0.05, swellHz: 0.04, sweep: 30 },
    },
    bits: {   // chance per quarter second
      birds:   { chance: 0.07 }, drips: { chance: 0.09 }, frogs: { chance: 0.08 }, crackle: { chance: 0.35 },
      // v1.63: recordings, played quietly now and then (sound = a sound effect above, vol = how loud)
      rustle:  { chance: 0.025, sound: 'rustle', vol: 0.35 }, calls: { chance: 0.008, sound: 'farCall', vol: 0.3 }, dog: { chance: 0.006, sound: 'dog', vol: 0.4 },
    },
    places: {
      village: ['birds', 'dog'], edge: ['birds', 'rustle', 'calls'], tollroad: ['birds', 'rustle', 'calls'], deepwoods: ['birds', 'wind', 'rustle', 'calls'], west: ['wind', 'calls'], hill: ['wind', 'birds', 'rustle'],
      quarry: ['wind'], ridge: ['gusts'], castle: ['wind', 'drips'], highsnows: ['gusts'], north: ['wind'], east: ['birds'],
      marsh: ['frogs'], docks: ['waves'], isle: ['waves', 'birds'], lamprock: ['waves', 'wind'], farisle: ['waves', 'crackle'],
      ficave: ['rumble', 'drips', 'crackle'], raid: ['drips'], campfire: ['crackle'],
      landing: ['drips'], tunnels: ['rumble', 'drips'], deep: ['rumble', 'drips'], bottom: ['rumble'],   // (v1.80) the Grumble Caves
    },
  },
  // v1.63 (placeholders): ENEMY VOICES. Each enemy kind belongs to a group; a group has sounds for its attack (a),
  // being hit (h) and going down (d). rate < 1 = deeper (big ones). Recordings: OpenGameArt CC0 (CREDITS.md).
  voices: {
    critter:   { a: ['vc_critter_a1', 'vc_critter_a2'], h: ['vc_critter_h1'], d: ['vc_critter_d1'], vol: 0.45, rate: 1.1 },
    bird:      { a: ['vc_bird_a1'], h: ['vc_bird_a1'], d: ['vc_bird_a1'], vol: 0.4, rate: 1.1, hRate: 1.4, dRate: 0.8 },
    bug:       { a: ['vc_bug_a1', 'vc_bug_a2'], h: ['vc_bug_h1'], d: ['vc_bug_d1'], vol: 0.4 },
    goblin:    { a: ['vc_goblin_a1', 'vc_goblin_a2', 'vc_goblin_a3'], h: ['vc_goblin_h1', 'vc_goblin_h2'], d: ['vc_goblin_d1'], vol: 0.5 },
    human:     { a: ['vc_human_a1', 'vc_human_a2'], h: ['vc_human_h1', 'vc_human_h2'], d: ['vc_human_d1'], vol: 0.5 },
    beast:     { a: ['vc_beast_a1', 'vc_beast_a2', 'vc_beast_a3'], h: ['vc_beast_h1', 'vc_beast_h2'], d: ['vc_beast_d1'], vol: 0.5 },
    slime:     { a: ['vc_slime_a1', 'vc_slime_a2'], h: ['vc_slime_h1', 'vc_slime_h2'], d: ['vc_slime_d1'], vol: 0.5 },
    reptile:   { a: ['vc_reptile_a1', 'vc_reptile_a2'], h: ['vc_reptile_h1'], d: ['vc_reptile_d1'], vol: 0.45 },
    crab:      { a: ['vc_crab_a1', 'vc_crab_a2'], h: ['vc_crab_h1'], d: ['vc_crab_d1'], vol: 0.45, rate: 0.85 },
    bat:       { a: ['vc_bat_a1', 'vc_bat_a2'], h: ['vc_bat_h1'], d: ['vc_bat_h1'], vol: 0.4, dRate: 0.8 },
    construct: { a: ['vc_construct_a1'], h: ['guard_0', 'guard_1', 'guard_2'], d: ['vc_construct_a1'], vol: 0.5, rate: 0.85, dRate: 0.6 },
    troll:     { a: ['vc_troll_a1', 'vc_troll_a2'], h: ['vc_troll_h1'], d: ['vc_troll_d1'], vol: 0.55, rate: 0.9 },
    monster:   { a: ['vc_monster_a1', 'vc_monster_a2'], h: ['vc_monster_h1', 'vc_monster_h2'], d: ['vc_monster_d1', 'vc_monster_d2'], vol: 0.5 },
    dragon:    { a: ['vc_dragon_a1', 'vc_dragon_a2'], h: ['vc_dragon_h1'], d: ['vc_dragon_d1'], vol: 0.7, rate: 0.75 },
    plant:     { a: ['vc_plant_a1'], h: ['vc_plant_h1'], d: ['vc_plant_a1'], vol: 0.5 },
  },
  enemyVoices: {
    squirrel: 'critter', nutsy: 'critter', hedgehog: 'critter', ruinRat: 'critter', cellarRat: 'critter',
    pigeon: 'bird', godfather: 'bird', highlandEagle: 'bird', cliffShrike: 'bird', towerCrow: 'bird', cliffGull: 'bird', goldMagpie: 'bird',
    mosquitoIntern: 'bug',
    goblin: 'goblin', debtRunner: 'goblin', scrapGoblin: 'goblin',
    carrow: 'human', dunn: 'human', brask: 'human', houseBruiser: 'human', leftoverKing: 'human', leftoverCousin: 'human', teacher: 'human',
    whitepaw: 'beast', ridgeGoat: 'beast', frostWolverine: 'beast', ashWolf: 'beast', mossBear: 'beast', cinderback: 'beast', mossback: 'beast',
    strayShroom: 'slime', sporeBouncer: 'slime', guardian: 'slime', moldAccountant: 'slime', leechLawyer: 'slime', redTapeEel: 'slime', poolLurker: 'slime',
    cragLizard: 'reptile', scorchLizard: 'reptile', paralegalNewt: 'reptile', filingFrog: 'reptile', causewaySerpent: 'reptile',
    rubbleCrab: 'crab', rockCrab: 'crab', lampCrab: 'crab',
    caveBat: 'bat',
    jarvin: 'construct', hollowArmour: 'construct', ridgeKeeper: 'construct', shrineKeeper: 'construct', storeSentry: 'construct', storeSpear: 'construct',
    storeWarden: 'construct', towerWarder: 'construct', towerHeavy: 'construct', towerGuardian: 'construct', caveGuardian: 'construct',
    gurrow: 'troll', gurrowQuest: 'troll', brannock: 'troll',
    seniorPartner: 'monster', bogNotary: 'monster',
    herDragon: 'dragon',
    tumbleburr: 'plant',
    // (v1.80) the Grumble Caves
    pebbleImp: 'goblin', goldGremlin: 'goblin', shiftMole: 'critter', rockslideCrab: 'crab', lampMoth: 'bug', grumbliteSlug: 'slime',
    coalGolem: 'construct', deepstoneSentinel: 'construct', foremanFlint: 'construct', oldSleeper: 'troll',
  },
  voiceDeeper: { foremanFlint: 0.75, oldSleeper: 0.6, guardian: 0.7, godfather: 0.75, mossBear: 0.85, whitepaw: 0.85, lampCrab: 0.7, causewaySerpent: 0.7, jarvin: 0.75, towerGuardian: 0.75, caveGuardian: 0.75, ridgeKeeper: 0.8 },   // bosses: deeper still
  bigMovePower: 1.5,   // a planned move this strong (or more) sounds a warning as its tell goes up
  // v1.63 (placeholders): SOUNDS NEAR THINGS in the village: louder the closer you are. every = seconds between, at random.
  //   spots: fixed places (village squares)  ·  animals: your coops / barns / hives wherever they're placed (data/place.js animal)
  spots: [
    { tx: 3, ty: 5, r: 9, sound: 'anvil', every: [2.5, 5] },       // the Blacksmith's forge
    { tx: 24, ty: 6, r: 8, sound: 'crowd', every: [6, 11] },       // around the shop and the market
    { tx: 4, ty: 10, r: 6, sound: 'crowd', every: [9, 15] },       // by Marrowbone's kitchen
    { tx: 2, ty: 28, r: 6, sound: 'buzz', every: [3, 7] },         // Hollis's beehives
    { tx: 8, ty: 28, r: 6, sound: 'buzz', every: [3, 7] },
  ],
  animals: { coop: { sound: 'cluck', r: 7, every: [3, 8] }, barn: { sound: 'moo', r: 8, every: [7, 14] }, hive: { sound: 'buzz', r: 6, every: [3, 7] } },
  // v1.63: the ground in each place, for footsteps (step_<ground> above). Not listed = the plain step.
  grounds: { edge: 'grass', tollroad: 'grass', deepwoods: 'grass', west: 'grass', hill: 'grass', east: 'grass', quarry: 'stone', ridge: 'stone',
    castle: 'stone', ficave: 'stone', raid: 'stone', highsnows: 'snow', north: 'snow', docks: 'wood', house: 'wood', isle: 'sand', lamprock: 'sand',
    farisle: 'sand', marsh: 'mud', landing: 'stone', tunnels: 'stone', deep: 'stone', bottom: 'stone' },
  regionSongs: { village: 'village', docks: 'docks', isle: 'docks', edge: 'edge', tollroad: 'tollroad', deepwoods: 'deepwoods', marsh: 'marsh',
    north: 'threescales', west: 'ruins', hill: 'hillroad',   // (v1.63) their own songs now (were borrowed)
    quarry: 'quarry', ridge: 'ridge', castle: 'castle', lamprock: 'lamprock', farisle: 'farisle', ficave: 'ficave', highsnows: 'highsnows', east: 'east',
    landing: 'quarry', tunnels: 'quarry', deep: 'ficave', bottom: 'ficave' },   // (v1.80) borrowed songs (PLACEHOLDER)

  sfx: {
    // v1.63 (placeholders, synthesized): chickens, bees, and the warning when an enemy winds up a big move
    cluck:     { wave: 'square',   from: 880,  to: 560,  dur: 0.06, vol: 0.09, notes: [0, 1, -2], step: 0.11 },
    buzz:      { wave: 'sawtooth', from: 196,  to: 204,  dur: 0.7,  vol: 0.05 },
    windup:    { wave: 'sawtooth', from: 160,  to: 640,  dur: 0.42, vol: 0.13 },
    // Menus
    click:     { wave: 'square',   from: 660,  to: 520,  dur: 0.05, vol: 0.18 },
    select:    { wave: 'square',   from: 523,  dur: 0.07, vol: 0.25, notes: [0, 4, 7, 12], step: 0.06 },
    error:     { wave: 'square',   from: 180,  to: 140,  dur: 0.16, vol: 0.25 },
    ready:     { wave: 'sine',     from: 1320, to: 1320, dur: 0.12, vol: 0.22 },   // your turn bar is full

    chop:      { noise: true,      from: 900,  to: 200,  dur: 0.09, vol: 0.3 },   // sawing a plank
    sawPush:   { noise: true,      from: 1300, to: 2600, dur: 0.16, vol: 0.22 },   // (v1.69) the saw going forward: a rising rasp. PLACEHOLDER
    sawPull:   { noise: true,      from: 2400, to: 1100, dur: 0.16, vol: 0.18 },   // (v1.69) and back: a falling rasp. PLACEHOLDER
    sawThunk:  { wave: 'triangle', from: 150,  to: 60,   dur: 0.12, vol: 0.3 },    // (v1.69) a plank drops off. PLACEHOLDER
    // Fishing
    cast:      { wave: 'sine',     from: 700,  to: 300,  dur: 0.18, vol: 0.2 },
    bite:      { wave: 'square',   from: 880,  dur: 0.06, vol: 0.28, notes: [0, 12], step: 0.07 },
    reelTick:  { wave: 'triangle', from: 990,  to: 990,  dur: 0.03, vol: 0.1 },
    catch:     { wave: 'square',   from: 523,  dur: 0.08, vol: 0.25, notes: [0, 4, 7, 12, 16], step: 0.06 },

    // Forest
    step:      { noise: true,      from: 500,  to: 300,  dur: 0.04, vol: 0.06 },
    pickup:    { wave: 'square',   from: 880,  dur: 0.06, vol: 0.22, notes: [0, 7, 12], step: 0.05 },
    encounter: { wave: 'sawtooth', from: 220,  dur: 0.09, vol: 0.25, notes: [0, 6, 0, 6], step: 0.07 },
    campfire:  { wave: 'triangle', from: 392,  dur: 0.18, vol: 0.3,  notes: [0, 4, 7, 11, 12], step: 0.1 },

    // Cooking
    plop:      { wave: 'sine',     from: 300,  to: 620,  dur: 0.09, vol: 0.3 },
    hoe:       { noise: true,      from: 700,  to: 120,  dur: 0.14, vol: 0.35 },   // farm: chop the soil
    water:     { noise: true,      from: 3200, to: 1200, dur: 0.35, vol: 0.14 },   // farm: watering / filling the can
    sizzle:    { noise: true,      from: 6000, to: 2500, dur: 0.45, vol: 0.18 },
    fail:      { wave: 'sawtooth', from: 330,  dur: 0.16, vol: 0.22, notes: [0, -2, -5, -10], step: 0.12 },
    levelup:   { wave: 'square',   from: 523,  dur: 0.12, vol: 0.25, notes: [0, 4, 7, 12, 16, 19, 24], step: 0.07 },
    fanfare:   { wave: 'square',   from: 523,  dur: 0.22, vol: 0.28, notes: [0, 0, 0, 4, 7, 7, 12], step: 0.11 },
    eat:       { noise: true,      from: 900,  to: 400,  dur: 0.07, vol: 0.25, notes: [0, 0, 0], step: 0.11 },
    heal:      { wave: 'triangle', from: 523,  dur: 0.14, vol: 0.3,  notes: [0, 4, 7, 12], step: 0.08 },

    // Fighting
    hit:       { noise: true,      from: 1800, to: 300,  dur: 0.12, vol: 0.4 },
    crit:      { wave: 'square',   from: 1200, to: 200,  dur: 0.22, vol: 0.35 },
    hurt:      { wave: 'sawtooth', from: 300,  to: 90,   dur: 0.2,  vol: 0.35 },
    guard:     { wave: 'triangle', from: 220,  to: 440,  dur: 0.15, vol: 0.3 },
    throw:     { noise: true,      from: 800,  to: 3000, dur: 0.2,  vol: 0.18 },
    splat:     { noise: true,      from: 1200, to: 150,  dur: 0.18, vol: 0.4 },
    poison:    { wave: 'sine',     from: 180,  to: 120,  dur: 0.25, vol: 0.3 },
    limit:     { wave: 'sawtooth', from: 110,  to: 880,  dur: 0.4,  vol: 0.35 },
    charm:     { wave: 'sine',     from: 784,  dur: 0.12, vol: 0.3,  notes: [0, 4, 7, 4, 12], step: 0.08 },
    boo:       { wave: 'sawtooth', from: 200,  to: 120,  dur: 0.35, vol: 0.28 },
    flee:      { noise: true,      from: 400,  to: 2500, dur: 0.3,  vol: 0.2 },
    phase:     { wave: 'sawtooth', from: 110,  dur: 0.25, vol: 0.32, notes: [0, 1, 0, 1, 6], step: 0.12 },
    fever:     { wave: 'sine',     from: 440,  dur: 0.16, vol: 0.3,  notes: [0, 5, 2, 9, -3, 7, 1], step: 0.09 },
    summon:    { wave: 'triangle', from: 196,  dur: 0.12, vol: 0.3,  notes: [0, 12, 7], step: 0.08 },
    coins:     { wave: 'square',   from: 1568, dur: 0.06, vol: 0.2,  notes: [0, 5, 0, 5], step: 0.06 },
    win:       { wave: 'square',   from: 523,  dur: 0.16, vol: 0.28, notes: [0, 4, 7, 12, 7, 12], step: 0.1 },
    lose:      { wave: 'triangle', from: 392,  dur: 0.4,  vol: 0.32, notes: [0, -1, -2, -5], step: 0.35 },

    // v0.89 moments (the recordings above play first; these are the fallback)
    shrine:    { wave: 'triangle', from: 98,   dur: 0.5,  vol: 0.35, notes: [0, 12, 0], step: 0.3 },
    spell:     { wave: 'sine',     from: 1047, dur: 0.18, vol: 0.25, notes: [0, 7, 12, 19], step: 0.09 },
    staffHum:  { wave: 'sawtooth', from: 70,   to: 150,  dur: 1.1,  vol: 0.18 },   // (v1.14) the broken staff flares: a low hum climbing. PLACEHOLDER
    questStep: { noise: true,      from: 2500, to: 900,  dur: 0.12, vol: 0.15 },
    questDone: { wave: 'square',   from: 523,  dur: 0.18, vol: 0.28, notes: [0, 4, 7, 12, 7, 12, 16], step: 0.1 },
    place:     { noise: true,      from: 600,  to: 150,  dur: 0.1,  vol: 0.35 },
    doorOpen:  { wave: 'sawtooth', from: 140,  to: 220,  dur: 0.3,  vol: 0.12 },
    doorClose: { noise: true,      from: 500,  to: 100,  dur: 0.12, vol: 0.35 },
    sleep:     { wave: 'sine',     from: 523,  dur: 0.3,  vol: 0.25, notes: [7, 4, 0, -5], step: 0.25 },
    taste:     { wave: 'sine',     from: 300,  to: 180,  dur: 0.2,  vol: 0.25 },
    alert:     { wave: 'square',   from: 880,  dur: 0.06, vol: 0.25, notes: [0, 12], step: 0.05 },
    sneak:     { noise: true,      from: 3000, to: 600,  dur: 0.2,  vol: 0.2 },
    ambush:    { wave: 'sawtooth', from: 160,  dur: 0.12, vol: 0.3,  notes: [0, 6, 12], step: 0.06 },
    runner:    { wave: 'square',   from: 1568, dur: 0.05, vol: 0.2,  notes: [0, 5, 0, 5, 0], step: 0.05 },
    runnerGone: { wave: 'triangle', from: 392, dur: 0.2,  vol: 0.25, notes: [0, -5], step: 0.18 },
  },

  songs: {

    // Title screen: heroic march. Dm - Bb - F - C - Dm - Bb - C - A, then Gm - Dm - Bb - F - Gm - A - Dm
    title: {
      bpm: 96,
      lead: { wave: 'square', vol: 0.2, notes:
        'D5 - - A4 D5 - F5 - | F5 - E5 D5 C5 - D5 - | A4 - - F4 A4 - C5 - | C5 - D5 E5 G5 - - - | A5 - - G5 F5 - E5 F5 | D5 - - C5 Bb4 - D5 - | E5 - - D5 C5 - E5 G5 | A5 - - - C#5 - E5 - |' +
        'G5 - - F5 D5 - Bb4 - | A4 - D5 - F5 - A5 - | Bb5 - A5 - G5 - F5 - | A5 - G5 F5 C5 - - - | Bb4 - D5 - G5 - Bb5 - | A5 - G5 - E5 - C#5 - | D5 - - - A5 - - - | D6 - - - - . . .' },
      harmony: { wave: 'triangle', vol: 0.32, notes:
        'F4 - - - A4 - - - | F4 - - - D4 - - - | A4 - - - C5 - - - | G4 - - - E4 - - - | F4 - - - A4 - - - | D4 - - - F4 - - - | E4 - - - G4 - - - | E4 - - - C#4 - - - |' +
        'D4 - - - Bb3 - - - | F4 - - - D4 - - - | D4 - - - F4 - - - | C4 - - - A3 - - - | Bb3 - - - D4 - - - | C#4 - - - E4 - - - | F4 - - - A4 - - - | D4 - - - - . . .' },
      bass: { wave: 'triangle', vol: 0.62, notes:
        'D2 . D2 D3 D2 . D3 D2 | Bb1 . Bb1 Bb2 Bb1 . Bb2 Bb1 | F2 . F2 F3 F2 . F3 F2 | C2 . C2 C3 C2 . C3 C2 | D2 . D2 D3 D2 . D3 D2 | Bb1 . Bb1 Bb2 Bb1 . Bb2 Bb1 | C2 . C2 C3 C2 . C3 C2 | A1 . A1 A2 A1 . A2 A1 |' +
        'G1 . G1 G2 G1 . G2 G1 | D2 . D2 D3 D2 . D3 D2 | Bb1 . Bb1 Bb2 Bb1 . Bb2 Bb1 | F2 . F2 F3 F2 . F3 F2 | G1 . G1 G2 G1 . G2 G1 | A1 . A1 A2 A1 . A2 A1 | D2 . D2 D3 D2 . D3 D2 | D2 - - - - . . .' },
      drums: { vol: 0.4, notes: 'k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k k s s k s s s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . k s k . k s | k . . . . . . .' },
    },
    // Camp: slow and cosy. C - Am - F - G
    camp: {
      bpm: 84,
      lead: { wave: 'triangle', vol: 0.5, notes:
        'E5 - - . G5 - E5 . | C5 - - . E5 - C5 . | A4 - - . C5 - A4 . | B4 - - . D5 - - . |' +
        'E5 - D5 . C5 - E5 . | A4 - C5 . E5 - D5 . | C5 - A4 . F4 - A4 . | G4 - - - - . . .' },
      bass: { wave: 'triangle', vol: 0.55, notes:
        'C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | F2 . C3 . F2 . C3 . | G2 . D3 . G2 . D3 . |' +
        'C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | F2 . C3 . F2 . C3 . | G2 . D3 . G2 . B2 .' },
      drums: { vol: 0.25, notes: '. . h . . . h . | . . h . . . h . | . . h . . . h . | . . h . . . h .' },
    },

    // Forest: wandering, a bit mysterious. Am - F - C - G
    forest: {
      bpm: 100,
      lead: { wave: 'square', vol: 0.22, notes:
        'A4 . C5 . E5 . D5 C5 | A4 - - . F4 . A4 . | G4 . C5 . E5 . G5 E5 | D5 - - . B4 . G4 . |' +
        'E5 . D5 . C5 . B4 A4 | C5 - - . A4 . F4 . | E4 . G4 . C5 . E5 D5 | B4 - - - - . . .' },
      bass: { wave: 'triangle', vol: 0.6, notes:
        'A2 . A3 . A2 . A3 . | F2 . F3 . F2 . F3 . | C3 . C4 . C3 . C4 . | G2 . G3 . G2 . G3 . |' +
        'A2 . A3 . A2 . A3 . | F2 . F3 . F2 . F3 . | C3 . C4 . C3 . C4 . | G2 . G3 . G2 . B2 .' },
      drums: { vol: 0.35, notes: 'k . h . . . h . | k . h . . . h h | k . h . . . h . | k . h . s . h .' },
    },

    // Regular fights: driving. Em - C - D - B
    battle: {
      bpm: 140,
      lead: { wave: 'square', vol: 0.24, notes:
        'E5 . E5 G5 . E5 B4 . | C5 . C5 E5 . G5 E5 . | D5 . D5 F#5 . A5 F#5 . | D#5 . F#5 . B5 - A5 F#5 |' +
        'G5 . F#5 E5 . B4 . E5 | E5 . D5 C5 . G4 . C5 | D5 . E5 F#5 . A5 . D5 | B4 - - - D#5 - F#5 -' },
      bass: { wave: 'triangle', vol: 0.7, notes:
        'E2 E2 E3 E2 E2 E3 E2 E3 | C2 C2 C3 C2 C2 C3 C2 C3 | D2 D2 D3 D2 D2 D3 D2 D3 | B1 B1 B2 B1 B1 B2 B1 B2 |' +
        'E2 E2 E3 E2 E2 E3 E2 E3 | C2 C2 C3 C2 C2 C3 C2 C3 | D2 D2 D3 D2 D2 D3 D2 D3 | B1 B1 B2 B1 B1 B2 B1 B2' },
      drums: { vol: 0.45, notes: 'k h s h k k s h | k h s h k k s h | k h s h k k s h | k h s h k s s s' },
    },

    // The Mushroom Guardian: ominous and fast. Dm - Bb - Gm - A
    boss: {
      bpm: 150,
      lead: { wave: 'sawtooth', vol: 0.15, notes:
        'D5 . F5 . A5 . G#5 A5 | Bb4 . D5 . F5 . E5 D5 | G4 . Bb4 . D5 . C#5 D5 | A4 . C#5 . E5 . A5 G5 |' +
        'F5 . E5 . D5 . A4 . | F5 . G5 . A5 . Bb5 . | G5 . F5 . E5 . D5 . | C#5 - E5 - A5 - - .' },
      bass: { wave: 'square', vol: 0.35, notes:
        'D2 D3 D2 D3 D2 D3 D2 D3 | Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 | G1 G2 G1 G2 G1 G2 G1 G2 | A1 A2 A1 A2 A1 A2 A1 A2 |' +
        'D2 D3 D2 D3 D2 D3 D2 D3 | Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 | G1 G2 G1 G2 G1 G2 G1 G2 | A1 A2 A1 A2 A1 A2 A1 A2' },
      drums: { vol: 0.5, notes: 'k h k s k h k s | k h k s k h k s | k h k s k h k s | k s k s k s s s' },
    },
  },
};
