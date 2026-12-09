// ============================================================
// LOOK — every colour and visual number in the game (archive/plans-done/VISUAL_PLAN.md).
// Palette "Old Kingdom" (picked by Jesus 2026-11-09): 32 colours, each
// ramp goes dark → light. Everything on screen should come from here.
// ============================================================
window.FUP = window.FUP || {};

FUP.look = {
  palette: {
    // greys / ink: near-black → cream
    k0: '#0f0e0c', k1: '#24211c', k2: '#3e3a32', k3: '#7a7264', k4: '#e6dcc2',
    // greens
    g1: '#1a2614', g2: '#2f4220', g3: '#4e6630', g4: '#7e9a44', g5: '#bcc878',
    // wood / earth
    w1: '#24180e', w2: '#4a3018', w3: '#74502a', w4: '#a47a44', w5: '#d2b07a',
    // stone
    s1: '#48484c', s2: '#76767a', s3: '#aaa8a2',
    // water / sky
    b1: '#141e30', b2: '#283e5a', b3: '#4a6e8e', b4: '#8eb2c4',
    // reds
    r1: '#4a1414', r2: '#8e2a20', r3: '#c85a34',
    // gold
    y1: '#c8962a', y2: '#f0d06a',
    // purple / pink
    p1: '#4e2e5a', p2: '#a46a8e',
    // skin, teal, rust
    sk: '#e0b08a', t: '#2e4e48', x: '#8a4a22',
  },

  // Snap every Blender sprite to the palette when the game starts.
  // (The hero's custom colours are left alone. Phase 3-5 re-render the art properly.)
  snapSprites: false,   // v0.64: off. The painted sprites keep their own shading (snapping flattened it)

  // ---------- Text ----------
  // Numbers come from a clean bold font (Jesus, 2026-11-18: in the pixel font 5 looked like 0 or 8).
  // "Fup Digits" covers only 0-9 (src/main.js makes it from fonts already on the device); letters stay pixel.
  font: '"Fup Digits", "Pixelify Sans", "Trebuchet MS", sans-serif',
  digitFonts: ['Verdana Bold', 'Verdana-Bold', 'Arial Bold', 'Arial-BoldMT', 'Helvetica Bold', 'Helvetica-Bold', 'Roboto Bold', 'Roboto-Bold', 'DejaVu Sans Bold'],
  text: { ink: 'k4', dim: 's3', accent: 'y2', good: 'g5', bad: 'r3', crit: 'y2', info: 'b4', dark: 'k0' },
  textStroke: 'k0',          // outline colour for big titles and floating numbers

  // ---------- Backgrounds behind screens ----------
  screen: { sky: 'k1', canopy: 'g1', ground: 'g2', groundDark: 'g1', shade: 'k0', shadeAlpha: 0.72 },

  // ---------- UI kit: framed boxes that stretch to any size ----------
  // v1.82 (Jesus 2026-12-08, archive/plans-done/MENUS_MAP.md): "wood and brass outside, night blue inside". Frames are drawn by code (src/ui.js frameKey):
  //   kind 'wood'  = windows: carved wood edge (hi top/left, lo bottom/right), a gold hairline, brass corner caps, a night-blue body
  //                  (fill at the top fading to fill2) with a plum glow (glow) at the edges.   thin: true = slimmer, no caps (the HUD bars)
  //   kind 'well'  = sunken slots, rows and text boxes: dark body, edge colour, plum inner glow. A selected one swaps `edge` (edges.select).
  //   kind 'plate' = buttons: body, a light top line (hi), a dark bottom (lo), a thin trim line.
  //   kind 'tab'   = tabs: body, trim line on top (the open tab is taller, see ui.tabs).   kind 'paper' = parchment to read on.
  //   kind 'plain' = tooltips: dark body, thin edge.   kind 'tag' = a small parchment label (the world map).
  // Sizes are in screen pixels. Each style picks palette colours.
  frame: { wood: 6, outline: 2, cap: 14, notch: true, grain: 0.5 },   // wood: thickness of the carved edge; cap: brass corner size
  frames: {
    panel:    { kind: 'wood',  fill: 'b2', fill2: 'b1', hi: 'w4', lo: 'w2', trim: 'y1', glow: 'p1', cap: 'y1', capHi: 'y2', out: 'k0' },   // windows and menus
    hud:      { kind: 'wood',  fill: 'b1', fill2: 'k1', hi: 'w3', lo: 'w2', trim: 'y1', glow: 'p1', thin: true, out: 'k0' },               // top / bottom bars on the map
    inset:    { kind: 'well',  fill: 'b1', fill2: 'k1', edge: 'w3', glow: 'p1', out: 'k0' },                                              // sunken rows, text boxes
    slot:     { kind: 'well',  fill: 'b1', fill2: 'k1', edge: 'w3', glow: 'p1', out: 'k0' },
    tooltip:  { kind: 'plain', fill: 'k0', edge: 'y1', out: 'k0' },
    tag:      { kind: 'tag',   fill: 'w5', hi: 'k4', lo: 'w4', edge: 'w2', out: 'k0' },                                                  // (v1.84) a small parchment tag: the world map's names
    paper:    { kind: 'paper', fill: 'w5', shade: 'w4', hi: 'k4', edge: 'w3', trim: 'y1', out: 'w1' },                                    // notes to read, the quest board
    btn:      { kind: 'plate', fill: 'p1', hi: 'p2', lo: 'k1', trim: 'y1', out: 'k0' },                                                  // normal button
    btnHover: { kind: 'plate', fill: 'p1', hi: 'p2', lo: 'k1', trim: 'y2', out: 'k0', lift: true },
    btnDown:  { kind: 'plate', fill: 'k1', hi: 'p1', lo: 'k0', trim: 'y1', out: 'k0', down: true },
    hot:      { kind: 'plate', fill: 'y1', hi: 'y2', lo: 'x',  trim: 'y2', out: 'k0' },                                                  // the main choice on a screen
    hotHover: { kind: 'plate', fill: 'y2', hi: 'k4', lo: 'y1', trim: 'k4', out: 'k0' },
    tab:      { kind: 'tab',   fill: 'b1', hi: 'b2', lo: 'k0', trim: 'w3', out: 'k0' },
    tabOn:    { kind: 'tab',   fill: 'b2', hi: 'b3', lo: 'b2', trim: 'y2', out: 'k0', on: true },
  },
  buttonText: { normal: 'k4', hot: 'k0' },
  // The window title ribbon (FUP.ui.title): a swallow-tail ribbon over the top edge, Jacquard 24 letters (the logo's font) in gold
  titleFont: '"Jacquard 24", "Pixelify Sans", serif',
  ribbon: {
    fill: 'r2', fillLo: 'r1', trim: 'y1', text: 'y2', glow: 'y1', ink: 'k0', size: 26, h: 34, lift: 26, pad: 40, tail: 14, small: 20,   // lift: how far the ribbon's top sits above the window's top edge
    // (v1.82, M2) the ribbon in a mood: fight results and the level-up card. Any of fill / fillLo / trim / text / glow / ink
    tones: {
      win:     { fill: 'g3', fillLo: 'g2', trim: 'y1', text: 'y2' },
      lose:    { fill: 'r2', fillLo: 'r1', trim: 'k3', text: 'k4', glow: 'r3' },
      charmed: { fill: 'p2', fillLo: 'p1', trim: 'y1', text: 'k4', glow: 'p2' },
      fled:    { fill: 's2', fillLo: 's1', trim: 's3', text: 'k4', glow: 's3' },
      gold:    { fill: 'y1', fillLo: 'x', trim: 'y2', text: 'k0', glow: 'y2', ink: 'y2' },
    },
  },
  // Small motion (v1.82). Windows already rise + fade in (feel.menuPop*); on top of that:
  menu: {
    flashMs: 520,       // a gold shine runs along a title ribbon when its window opens
    glintMs: 360,       // a shine runs across a button when you hover or press it
    glintAlpha: 0.5,
    pulseMs: 950,       // the selected slot's glow breathes slowly
    pulseDim: 0xc4c4c4, // ...between full colour and this tint
  },
  disabledAlpha: 0.4,
  pressDepth: 2,             // a pressed button's label drops this many pixels

  // Highlight edges (selected slot, "click to remove", hover on a card)
  edges: { select: 'y2', hover: 'y1', danger: 'r3', muted: 'k2' },

  // ---------- Maps (Phase 2) ----------
  map: {
    shadowReach: 0.55,   // squares: how far trees / buildings cast a shadow downward
    lipPixels: 2,        // the dark lip where grass meets the top of a path
    bankPixels: 3,       // the dark bank where land meets the top of water
    ditherStrength: 0.10, // how much grass shades mix at their borders (0 = hard bands)
    cobble: { w: 6, h: 4 },   // stone size in map pixels (1 map pixel = 2 screen pixels)
    // Raised ground (v0.65): tree walls stand on a plateau with a cliff face on its south side.
    // height = squares tall the face is (trees on the edge stand on top of it), lip = grass overhang in map pixels,
    // band = rock layer thickness in map pixels, shade = how far the shadow at the foot reaches (squares)
    cliff: { height: 0.75, lip: 2, band: 4, block: 6, shade: 0.45 },
    bridge: { plank: 'w3', plankLight: 'w4', gap: 'w1', rail: 'k1', nail: 's2', planks: 4 },
  },

  // ---------- Feel ("juice", Phase 3): every effect number ----------
  // The 🗺️ world map panel (src/worldMapUi.js): box size in pixels, colours for each kind of box
  // v1.84 (M3, archive/plans-done/MENUS_MAP.md): the world map is painted like an old map. Sizes in pixels (the game is 900 x 600); colours from the palette.
  //   plate = the painted map; under = the Underground panel beside it (only once you've found the caves); strip = the details line under the map
  //   zones = how each terrain word (data/world.js) tints the land: colour key + strength; glyphs = how many little pictures (trees, peaks...) per place
  worldMap: {
    win: { w: 840, h: 532, y: 34 }, plate: { w: 626, h: 440 }, under: { w: 172, gap: 10 }, strip: { h: 50 },
    label: { h: 30, charW: 6.8, pad: 12, keep: 15 },   // the name ribbons: height, guess of one letter's width, side padding, clear space kept round a marker
    sea: 'b3', waves: 'b4', shallows: 'b4', land: 'w5', coast: 'w2', road: 'w3', roadFog: 's3', cloud: 'k4', cloudShade: 's3', ink: 'w1', here: 'y2', select: 'y2',
    zones: {
      meadow: { c: 'g4', a: 0.32 }, forest: { c: 'g3', a: 0.45 }, marsh: { c: 'g2', a: 0.5 }, ruins: { c: 's2', a: 0.4 }, hills: { c: 'g4', a: 0.3 },
      rock: { c: 's2', a: 0.5 }, castle: { c: 's1', a: 0.4 }, snow: { c: 'k4', a: 0.8 }, sand: { c: 'y2', a: 0.45 },
    },
    glyphs: { forest: 15, marsh: 9, ruins: 6, rock: 6, snow: 8, hills: 5, meadow: 9, castle: 4, sand: 7 },
  },

  // The hero's frame speeds, seconds per frame (src/heroArt.js, A2)
  // A2 part 2 (v1.08): head armour that hides his hair (full helms). Placeholder pick.
  heroArmour: { hideHair: ['lord_helm', 'hood'] },
  heroAnim: { idle: 0.32, attack: 0.07, hurt: 0.12, defend: 0.14, walk: 0.11, battleScale: 1.45 },   // battleScale: how big he's drawn in fights
  feel: {
    transitionMs: 220,          // fade to black between screens (0 = off)
    menuPopMs: 160,             // windows slide up + fade in when they open (0 = off)
    menuPopRise: 14,            // pixels they rise while opening
    hitFlashMs: 70,             // a hit turns the target cream for this long
    hitFlashColor: 'k4',
    squash: 0.14,               // how much a hit target squashes (0 = off)
    knockback: 10,              // pixels a hit target is pushed back
    // Screen shake: [milliseconds, strength]
    shake: { hit: [90, 0.003], crit: [200, 0.009], hurt: [140, 0.005], heavy: [220, 0.01], kill: [120, 0.004], boss: [300, 0.01],
      enraged: [150, 0.004], limit: [300, 0.01], encounter: [200, 0.006], chute: [1800, 0.003], burnt: [200, 0.006], door: [160, 0.006], trap: [150, 0.005], big: [260, 0.012] },
    // Big moments (Refinement Phase 3): a short freeze, a camera punch-in, a big banner across the fight.
    hitStopMs: 90,              // fights freeze this long on crits, heavy hits, counters, guard breaks
    punchZoom: 1.05,            // camera zooms in this much for a moment
    punchMs: 110,
    banner: { size: 40, holdMs: 700, fadeMs: 350 },
    // Damage numbers
    numbers: { size: 28, critSize: 40, popScale: 1.6, popMs: 120, riseMs: 900, rise: 48, spread: 22 },
    // Particle bursts: how many bits, colours, speed. maxLive caps them so phones stay smooth.
    particles: {
      maxLive: 60, size: 4, lifeMs: 420, speed: [40, 110], gravity: 220,
      kinds: {
        hit:    { n: 6,  colors: ['k4', 'y2'] },
        crit:   { n: 12, colors: ['y2', 'y1', 'r3', 'k4'] },
        hurt:   { n: 6,  colors: ['r3', 'r2'] },
        heal:   { n: 8,  colors: ['g5', 'g4', 'k4'], up: true },
        poison: { n: 6,  colors: ['g5', 'p2'], up: true },
        poof:   { n: 14, colors: ['s3', 'k3', 'k4'] },
        coins:  { n: 8,  colors: ['y2', 'y1'] },
        pickup: { n: 8,  colors: ['y2', 'k4'], up: true },
        hoe:    { n: 6,  colors: ['w3', 'w2'] },
        sawdust:{ n: 7,  colors: ['y1', 'w4', 'w3'], up: true },   // (v1.69) flying off the sawhorse
        water:  { n: 6,  colors: ['b4', 'b3'] },
        harvest:{ n: 6,  colors: ['g4', 'g5'] },
        plop:   { n: 5,  colors: ['w3', 'w4'] },
        spark:  { n: 6,  colors: ['y1', 'y2', 'k4'], up: true },   // (v1.80) off a rock or the anvil
      },
    },
  },

  // ---------- Battle backgrounds (layered, back to front) ----------
  // sky = bands top → horizon. far = distant hills. trees = tree pictures in the middle row.
  // ground = bands from the horizon down. front = dark grass tufts along the bottom edge.
  battleBg: {
    edge:      { art: 'bbg_edge', sky: ['b3', 'b4', 'b4', 'k4'], far: 'g3', farTop: 'g4', trees: ['tree_birch', 'tree_round', 'tree_pine'], ground: ['g4', 'g3', 'g3'], front: 'g2', light: null, clouds: true },
    tollroad:  { art: 'bbg_tollroad', sky: ['w4', 'w5', 'w5', 'k4'], far: 'w3', farTop: 'x',  trees: ['tree_autumn', 'tree_autumn_red', 'tree_dead'], ground: ['g3', 'g2', 'w3'], front: 'g1', light: null, clouds: true },
    deepwoods: { art: 'bbg_deepwoods', sky: ['k0', 'b1', 'b1', 'b2'], far: 'g1', farTop: 't',  trees: ['tree_dark', 'tree_spruce_dark', 'tree_dead'], ground: ['g2', 'g1', 'g1'], front: 'k0', light: { color: 'b3', alpha: 0.25 } },
    highsnows: { art: 'bbg_highsnows', sky: ['b2', 'b3', 'b4', 'k4'], far: 's2', farTop: 'k4', trees: ['tree_pine_snow'], ground: ['k4', 'k4', 's3'], front: 's3', light: null, clouds: true },   // (v1.29) the High Snows
    lamprock:  { art: 'bbg_lamprock', sky: ['b3', 'b4', 'b4', 'k4'], far: 'b2', farTop: 'b3', trees: ['hs_rock'], ground: ['y1', 'w4', 'w3'], front: 'w3', light: null, clouds: true },   // (v1.53) Lamp Rock: sea behind, sand. PLACEHOLDER
    landing:   { art: 'bbg_caves', sky: ['k0', 'k1', 'k1', 's1'], far: 'k1', farTop: 's1', trees: ['quarry_wall'], ground: ['s2', 's1', 'k2'], front: 'k1', light: null, clouds: false },   // (v1.80) the Grumble Caves. PLACEHOLDER
    tunnels:   { art: 'bbg_caves', sky: ['k0', 'k1', 'k1', 's1'], far: 'k1', farTop: 's1', trees: ['quarry_wall'], ground: ['s2', 's1', 'k2'], front: 'k1', light: null, clouds: false },
    deep:      { art: 'bbg_caves_deep', sky: ['k0', 'k0', 'k1', 'y1'], far: 'k1', farTop: 'k2', trees: ['quarry_wall'], ground: ['s1', 'k2', 'k1'], front: 'k0', light: { color: 'y2', alpha: 0.08 }, clouds: false },
    bottom:    { art: 'bbg_caves_deep', sky: ['k0', 'k0', 'k0', 'b1'], far: 'k0', farTop: 'b1', trees: ['quarry_wall'], ground: ['k2', 'k1', 'k0'], front: 'k0', light: { color: 'b2', alpha: 0.1 }, clouds: false },
    ficave:    { art: 'bbg_ficave', sky: ['k1', 'k1', 's1', 'w2'], far: 'k1', farTop: 's1', trees: ['hs_rock'], ground: ['y1', 'y2', 's2'], front: 'k1', light: null, clouds: false },   // (v1.59) her cave: dark rock, gold underfoot. PLACEHOLDER
    farisle:   { art: 'bbg_farisle', sky: ['b3', 'b4', 'b4', 'k4'], far: 'b2', farTop: 's2', trees: ['hs_rock', 'quarry_wall'], ground: ['s2', 's1', 'w4'], front: 's1', light: null, clouds: true },   // (v1.58) The Far Isle: sea behind, cliff rock. PLACEHOLDER
    castle:    { art: 'bbg_castle', sky: ['s1', 's2', 's3', 'k4'], far: 's1', farTop: 's2', trees: ['castle_wall'], ground: ['s2', 's1', 'g1'], front: 'k1', light: null, clouds: true },   // (v1.48) Castle Leftover. PLACEHOLDER
    ridge:     { art: 'bbg_ridge', sky: ['b3', 'b4', 'b4', 'k4'], far: 's2', farTop: 's3', trees: ['tree_pine'], ground: ['g3', 's2', 's1'], front: 's1', light: null, clouds: true },   // (v1.46) Windy Ridge. PLACEHOLDER
    // v1.65 (Jesus 2026-12-06): every place has its own painted fight background (art = a Blender picture, art/fupville_art.py bbg_*).
    // The sky, far hills and ground bands still come from the colours here; the painted scene sits on top. PLACEHOLDER.
    west:      { art: 'bbg_west', sky: ['k1', 'w2', 'w3', 'w4'], far: 'k2', farTop: 's1', trees: [], ground: ['k2', 'k1', 'k1'], front: 'k0', light: null, clouds: false },
    hill:      { art: 'bbg_hill', sky: ['b3', 'b4', 'b4', 'k4'], far: 'g3', farTop: 'g4', trees: [], ground: ['g4', 'g3', 'g3'], front: 'g2', light: null, clouds: true },
    quarry:    { art: 'bbg_quarry', sky: ['b3', 'b4', 'k4', 'w5'], far: 's2', farTop: 's3', trees: [], ground: ['w5', 'w4', 'w4'], front: 'w3', light: null, clouds: true },
    docks:     { art: 'bbg_docks', sky: ['b3', 'b4', 'b4', 'k4'], far: 'b2', farTop: 'b3', trees: [], ground: ['w3', 'w3', 'w2'], front: 'w2', light: null, clouds: true },
    isle:      { art: 'bbg_isle', sky: ['b3', 'b4', 'b4', 'k4'], far: 'b2', farTop: 'b3', trees: [], ground: ['w5', 'w4', 'w4'], front: 'w3', light: null, clouds: true },
    marsh:     { art: 'bbg_marsh', sky: ['s1', 's2', 's2', 's3'], far: 'g1', farTop: 'g2', trees: [], ground: ['g2', 'g1', 'k2'], front: 'k1', light: { color: 'g3', alpha: 0.12 }, clouds: true },
    village:   { art: 'bbg_town', sky: ['b3', 'b4', 'b4', 'k4'], far: 'g3', farTop: 'g4', trees: [], ground: ['w4', 'w3', 'w3'], front: 'w2', light: null, clouds: true },
    north:     { art: 'bbg_town', sky: ['b2', 'b3', 'b4', 'k4'], far: 's2', farTop: 'k4', trees: [], ground: ['k4', 's3', 's3'], front: 's2', light: { color: 'b4', alpha: 0.12 }, clouds: true },
    east:      { art: 'bbg_town', sky: ['w4', 'w5', 'w5', 'k4'], far: 'g2', farTop: 'g3', trees: [], ground: ['w4', 'w3', 'w3'], front: 'w2', light: null, clouds: true },
    bossShade: { color: 'k0', alpha: 0.38 }, bossTint: { color: 'p1', alpha: 0.16 },   // (v1.65, Jesus) a boss fight: its own place, darker
    boss:      { sky: ['k0', 'p1', 'p1', 'p2'], far: 'k1', farTop: 'p1', trees: ['tree_dead', 'tree_dark'], ground: ['k2', 'k1', 'k1'], front: 'k0', light: null },
    treeAlpha: 1, cloudCount: 3, cloudColor: 'k4', cloudAlpha: 0.35, cloudDriftMs: 40000,
  },

  // ---------- Animation clips (Phase 4) ----------
  // Frames come from the Blender script (<sprite>_<clip>_<n>). fps = frames per second.
  anim: {
    fps: { idle: 4, walk: 8, attack: 12, hurt: 10 },
    loop: { idle: true, walk: true, attack: false, hurt: false },
    randomStart: true,     // groups of the same enemy don't breathe in sync
  },

  // ---------- Title screen ----------
  title: {
    sky: ['k0', 'b1', 'b1', 'p1', 'p1', 'r1', 'r2', 'x', 'y1'],   // top → horizon (dusk)
    stars: 70, starColors: ['k4', 's3', 'b4'],
    moon: { x: 800, y: 112, r: 52, color: 'k4', shade: 's3' },   // v1.86: bigger
    // v1.86 (plans/TITLE_SCREEN.md): three mountain layers, far to near. haze = the colour the foot of each layer fades into, amt = how much (0 to 1), depth = pixels (half size) it takes
    mountains: { far: { color: 'b2', haze: 'p2', amt: 0.6 }, mid: { color: 'b1', haze: 'b3', amt: 0.45 }, near: { color: 'k1', haze: 'p1', amt: 0.35 }, hazeDepth: 46 },
    // her (the purple dragon, flying): in front of the far mountains, behind the middle ones. Smaller than the early red one was
    dragon: { x: 88, y: 252, scale: 0.85, driftX: 12, driftY: 10, driftMs: 8000 },
    // the Guardian: a dusk silhouette; only his hat and eyes catch the moon's light (hat = where the rim light sits, as fractions of his picture; eyes likewise)
    guardian: { x: 800, y: 470, scale: 3, shade: 'p1', alpha: 1, rim: 'b4', rimAlpha: 0.55, eyeColor: 'y2',
      hat: [[0.43, 0.14, 0.1, 0.05], [0.45, 0.31, 0.2, 0.03]], eyes: [[0.488, 0.612], [0.598, 0.612]], eyeSize: 3 },   // fractions of his picture (x from his left, y from his top; he is drawn mirrored)
    hero: { y: 536 },   // where your hero's feet are on the road (above the small print)
    cards: { y: 224 },  // the top of the first save card
    treeRow: ['tree_dark', 'tree_spruce_dark', 'tree_dead'],
    ground: { grass: ['g1', 'g2'], path: ['k2', 's1', 's2'], pathEdge: 'k1' },
    lampGlow: 'y2', smoke: 's3', fireflies: 18, fireflyColor: 'y2',
    // The logo (v1.86): FOOPVILLE drawn in code in Jacquard 24 with a gold finish. sweep = a slow shine across it every sweepEvery ms.
    // gold = top / middle / bottom of the metal; rim = the bronze edge; line = the dark outline; shine = the sweep's colour
    logo: { y: 94, scale: 2, dropMs: 650, glow: 'y1', width: 540, gold: ['y2', 'y2', 'y1'], rim: 'w3', line: 'k0', hi: 'k4', shine: 'k4', sweepMs: 900, sweepEvery: 6500 },
    quip: { y: 192, everyMs: 5200, fadeMs: 500 },
  },

  // ---------- Bars ----------
  bars: {
    back: 'k0', frame: 'k0', rim: 'w3', empty: 'k1', shine: 0.28, // shine = top strip brightness; rim = the wood edge around the trough (v1.82)
    hp: 'g4', hpLow: 'r3', enemyHp: 'r3', atb: 'b3', atbFull: 'y2', limit: 'y1', xp: 'b4',
  },

  // ---------- Area moods: map ground colours + light (src/forestGround.js paints them) ----------
  // Each list is dark → light. pathStyle: 'cobble' (stones) or 'dirt'.
  // floor = ground under tree walls. foam = edge of water. bank = shadow where land drops into water.
  // detail = chance per grass square of a tuft / flower clump / pebble / fallen leaves.
  moods: {
    village: {
      grass: ['g2', 'g3', 'g3', 'g4'], grassTuft: 'g5', flowers: ['k4', 'y2', 'p2', 'b4'],
      dirt: ['s1', 's2', 's3'], dirtEdge: 'k2', pebble: 's3',            // cobbles
      water: ['b1', 'b2', 'b3'], shore: 'w3', sparkle: 'b4',
      pathStyle: 'cobble', floor: 'g1', foam: 'b4', bank: 'k0', cliff: ['w1', 'w2', 'w3', 's2'],
      detail: { tuft: 0.9, flower: 0.28, pebble: 0.08, leaf: 0 },
    },
    forestEdge: {
      grass: ['g3', 'g3', 'g4', 'g4'], grassTuft: 'g5', flowers: ['k4', 'y2', 'p2', 'b4'],
      dirt: ['w3', 'w4', 'w5'], dirtEdge: 'w2', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 'w3', sparkle: 'b4',
      pathStyle: 'dirt', floor: 'g1', foam: 'b4', bank: 'k0', cliff: ['w1', 'w2', 'w3', 's2'],
      detail: { tuft: 0.95, flower: 0.3, pebble: 0.06, leaf: 0 },
      light: { color: 'y2', alpha: 0.03, blend: 'ADD' },
    },
    docks: {   // the Foopville Docks (v0.54): Forest Edge grass, sand by the sea, no tint
      grass: ['g3', 'g3', 'g4', 'g4'], grassTuft: 'g5', flowers: ['k4', 'y2', 'b4'],
      dirt: ['w3', 'w4', 'w5'], dirtEdge: 'w2', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 'y1', sparkle: 'b4',
      pathStyle: 'dirt', floor: 'g1', foam: 'b4', bank: 'k0', cliff: ['w2', 'w3', 'w4', 's3'],
      detail: { tuft: 0.8, flower: 0.18, pebble: 0.07, leaf: 0 },
      sand: 'y1',
    },
    snow: {   // Three Scales (v1.10): snow on the ground, cleared cobbles, grey stone cliffs
      grass: ['k4', 'k4', 'k4', 'k4'], grassTuft: 'b4', flowers: ['b4'],
      dirt: ['s3', 's3', 'k4'], dirtEdge: 's2', pebble: 's2',
      water: ['b1', 'b2', 'b3'], shore: 's3', sparkle: 'k4',
      pathStyle: 'cobble', floor: 's3', foam: 'k4', bank: 'k1', cliff: ['k2', 's1', 's2', 's3'],
      detail: { tuft: 0.25, flower: 0.03, pebble: 0.04, leaf: 0 },
    },
    tollRoad: {
      grass: ['g2', 'g3', 'g3', 'w4'], grassTuft: 'y1', flowers: ['x', 'y1'],
      dirt: ['w1', 'w2', 'w3'], dirtEdge: 'k1', pebble: 's2',
      water: ['b1', 'b2', 'b3'], shore: 'w2', sparkle: 'b4',
      pathStyle: 'dirt', floor: 'g1', foam: 'b4', bank: 'k0', cliff: ['w1', 'w2', 'x', 's2'],
      detail: { tuft: 0.4, flower: 0.03, pebble: 0.08, leaf: 0.35 },
      light: { color: 'w5', alpha: 0.30, blend: 'MULTIPLY' },
    },
    deepWoods: {
      grass: ['g1', 'g1', 'g2', 'g2'], grassTuft: 't', flowers: ['b4', 'p2'],   // glowy bits
      dirt: ['w1', 'k2', 'w2'], dirtEdge: 'k0', pebble: 'k3',
      water: ['b1', 'b1', 'b2'], shore: 'k2', sparkle: 't',
      pathStyle: 'dirt', floor: 'k0', foam: 't', bank: 'k0', cliff: ['k0', 'k1', 'k2', 's1'],
      detail: { tuft: 0.35, flower: 0.08, pebble: 0.04, leaf: 0.1 },
      light: { color: 'b3', alpha: 0.55, blend: 'MULTIPLY' },
    },
    ruins: {   // the Western Ruins (v1.19): old cobbles, grey-brown rubble, dry grass, a dusky orange light. PLACEHOLDER
      grass: ['g2', 'w3', 'g2', 'w4'], grassTuft: 'y1', flowers: ['y1', 'x'],
      dirt: ['s1', 's2', 's2'], dirtEdge: 'k1', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 's2', sparkle: 'b4',
      pathStyle: 'cobble', floor: 's1', foam: 'b4', bank: 'k0',
      detail: { tuft: 0.5, flower: 0.04, pebble: 0.12, leaf: 0 },
      light: { color: 'x', alpha: 0.12, blend: 'MULTIPLY' },
    },
    castle: {   // Castle Leftover (v1.48, MQ4-A): grey flagstones, weedy grass, old cobbles, a dim grey light. PLACEHOLDER
      grass: ['g2', 'g1', 's1', 'g2'], grassTuft: 'g3', flowers: ['k4', 'p2'],
      dirt: ['s1', 's2', 's2'], dirtEdge: 'k1', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 's2', sparkle: 'b4',
      pathStyle: 'cobble', floor: 's1', foam: 'b4', bank: 'k0',
      detail: { tuft: 0.5, flower: 0.06, pebble: 0.2, leaf: 0 },
      light: { color: 'b1', alpha: 0.1, blend: 'MULTIPLY' },
    },
    ridge: {   // Windy Ridge (v1.46, MQ3-A): grey rock with tough green-brown grass, a cold bright sky. PLACEHOLDER
      grass: ['g2', 's2', 'g3', 's1'], grassTuft: 'g4', flowers: ['k4', 'y2'],
      dirt: ['s1', 's2', 'w3'], dirtEdge: 'k1', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 's2', sparkle: 'b4',
      pathStyle: 'dirt', floor: 's1', foam: 'b4', bank: 'k0',
      detail: { tuft: 0.6, flower: 0.05, pebble: 0.2, leaf: 0 },
      light: { color: 'b3', alpha: 0.06, blend: 'ADD' },
    },
    cave: {   // her cave (v1.59, MQ8-B): dark stone, gold dust, a warm orange glow. PLACEHOLDER
      grass: ['k1', 's1', 'k1', 's1'], grassTuft: 'y1', flowers: ['y2'],
      dirt: ['s1', 'w2', 's2'], dirtEdge: 'k1', pebble: 'y2',
      water: ['b1', 'b2', 'b3'], shore: 's2', sparkle: 'y2',
      pathStyle: 'dirt', floor: 'k1', foam: 'b4', bank: 'k0',
      detail: { tuft: 0, flower: 0, pebble: 0.3, leaf: 0 },
      light: { color: 'y2', alpha: 0.1, blend: 'ADD' },
    },
    quarry: {   // the Old Quarry (v1.27, Glass Q5): bare grey stone, grit, a few dry tufts, cold grey light. PLACEHOLDER
      grass: ['s2', 's1', 's2', 's1'], grassTuft: 's3', flowers: ['s3'],
      dirt: ['s1', 's2', 's2'], dirtEdge: 'k1', pebble: 's3',
      water: ['b1', 'b2', 'b3'], shore: 's2', sparkle: 'b4',
      pathStyle: 'cobble', floor: 's1', foam: 'b4', bank: 'k0',
      detail: { tuft: 0.15, flower: 0, pebble: 0.25, leaf: 0 },
      light: { color: 'b2', alpha: 0.14, blend: 'MULTIPLY' },
    },
    marsh: {   // the Soggy Marsh (W2): murky greens and browns, foggy
      grass: ['g1', 'g2', 'g2', 'g3'], grassTuft: 'g4', flowers: ['b4', 'y1'],
      dirt: ['w1', 'w2', 'w3'], dirtEdge: 'k1', pebble: 'k3',
      water: ['g1', 'b1', 'b2'], shore: 'w2', sparkle: 'g5',
      pathStyle: 'dirt', floor: 'k1', foam: 'g4', bank: 'k0',
      detail: { tuft: 0.6, flower: 0.05, pebble: 0.04, leaf: 0.05 },
      light: { color: 'g1', alpha: 0.25, blend: 'MULTIPLY' },
    },
    raid: {
      floor: 'w2', floorAlt: 'w1', floorLine: 'k1',
      wall: 'k2', wallTop: 's1', wallLine: 'k0',
      clutter: 'w3', clutterEdge: 'w1', washer: 's3',
      crack: 'k0', pit: 'k0',
      door: 'w3', doorLocked: 'r2', doorOpen: 'g3',
      spore: 'g5', pipe: 's2', pipeDark: 's1', steam: 'k4',
      carpet: 'r1', carpetEdge: 'y1', office: 'p1',
    },
    // v1.43 (archive/plans-done/MQ1.md): the elders' store behind the iron door: tended wood floors, stone walls, iron. PLACEHOLDER
    store: {
      floor: 'w3', floorAlt: 'w2', floorLine: 'w1',
      wall: 's1', wallTop: 's2', wallLine: 'k1',
      clutter: 'w4', clutterEdge: 'w2', washer: 's3',
      crack: 'k0', pit: 'k0',
      door: 's2', doorLocked: 'r2', doorOpen: 'g3',
      spore: 'g5', pipe: 'w4', pipeDark: 's1', steam: 'k4',
      carpet: 'g2', carpetEdge: 'y1', office: 'p1',
    },
  },
};

// Colour helpers so data files can say FUP.look.hex('g3') or FUP.look.num('g3').
// v1.10: falling snow (region weather 'snow', drawn by WorldScene.drawLight)
FUP.look.snowfall = { flakes: 46, color: 'k4', alpha: 0.85, size: [1.5, 3], fall: [22, 48], drift: 14 };
FUP.look.hex = k => FUP.look.palette[k] || k;
FUP.look.num = k => parseInt(FUP.look.hex(k).slice(1), 16);
// A mood with every role swapped for its '#rrggbb' colour (lists stay lists).
FUP.look.mood = name => {
  const m = FUP.look.moods[name], out = {};
  for (const k in m) {
    const v = m[k];
    out[k] = Array.isArray(v) ? v.map(FUP.look.hex)
      : (v && typeof v === 'object') ? (v.color ? { ...v, color: FUP.look.num(v.color) } : { ...v })
      : FUP.look.hex(v);
  }
  return out;
};
