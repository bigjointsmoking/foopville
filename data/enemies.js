// ============================================================
// ENEMIES — stats and move lists.
// weight  = how often a move gets picked (higher = more often).
// tell    = the icon shown above the enemy BEFORE it uses that move.
// resolve = how hard it is to Rizz (0.10 = -10% to your Rizz chance).
// weak / resists = elements: 'fire', 'frost', 'poison', 'acid'.
//   Weak = takes x1.5 from thrown dishes of that element. Resist = x0.5.
// noCharm = Charm doesn't work (Roast still does).
// coins   = coins you get for beating it. size = how big the emoji is drawn.
// sprite / mapSprite = Blender pictures for fights / the Forest (art/fupville_art.py).
// signature = its one special trick (Refinement Phase 3, approved by Jesus 2026-11-09):
//   a tell icon warns you, and there's a way to beat it. Rules: src/scenes/BattleSkills.js.
// spd     = only matters for SPD buffs now. Every fighter gets a turn every
//           balance.turnSeconds, so enemies are never faster than you.
// Balance (v0.39, approved by Jesus 2026-11-10): each area is tuned for the Melee level you'll have there
// on a first trip: Forest Edge 1-5, Toll Road 5-9, Deep Woods 9-13, raid 13-15, Guardian ~15.
// Pressing only Attack (no food, no blocks) you should lose about: squirrel 15%, pigeon flock 25%,
// goblin 30%, raid enemies 5-40%, the Godfather ~100% and the Guardian ~110% (those two need food and skills).
// ============================================================
window.FUP = window.FUP || {};

FUP.enemies = {
  squirrel: {
    name: 'Disgruntled Squirrel', emoji: '🐿️', size: 104, sprite: 'squirrel', mapSprite: 'squirrel_map',
    maxHp: 18, atk: 6, def: 1, spd: 14, resolve: 0.10,   // v0.41: ATK 5 -> 6   // v0.39: was 28 HP / 7 ATK (Jesus: way too strong; easy early enemy)
    xp: 35, coins: 6, boss: false, weak: 'fire', resists: [], // v0.40: coins 10 -> 6, weak to fire (nothing in the game was frost)
    moves: [
      { name: 'Aggressive Nibble', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Acorn Barrage', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Snack Heist', type: 'steal', power: 0.5, tell: '🎒', tellText: 'Eyeing your snacks', weight: 2 },
      { name: 'Furious Chittering', type: 'buff', stat: 'atk', mult: 1.25, turns: 2, label: 'Fired up',
        tell: '📈', tellText: 'Powering up', weight: 1 },
    ],
    // Hoarder: after stealing a dish it eats it on its next turn (heals + gets the dish's buffs).
    // Hit it before then and it drops your snack.
    signature: { id: 'hoarder',
      eatMove: { name: 'Snack Time', type: 'eatStolen', tell: '🍽️', tellText: 'Eating YOUR snack (hit it!)' } },
  },

  // Orientation Isle's practice target (v0.62, data/tutorial.js). Hits softly and slowly so you can
  // learn Defend / Perfect Block. In a tutorial fight you can't drop below 1 HP (BattleScene.hurtPlayer).
  trainingDummy: {
    name: 'Training Dummy', emoji: '🎯', size: 96, sprite: 'deco_scarecrow', mapSprite: 'deco_scarecrow', artScale: 3.5,
    maxHp: 22, atk: 3, def: 0, spd: 18, resolve: 0.05,
    xp: 20, coins: 0, boss: false, weak: 'fire', resists: [], noGear: true,
    moves: [
      { name: 'Wobble Slap', type: 'attack', power: 0.8, tell: '⚔️', tellText: 'Attack (try Defend!)', weight: 3 },
      { name: 'Ominous Creak', type: 'attack', power: 1.2, tell: '💥', tellText: 'Heavy hit (Defend!)', weight: 1 },
    ],
  },

  // Summoned by the Guardian in Phase 1. Blueprint 18.2.
  strayShroom: {
    name: 'Stray Shroom', emoji: '🍄', size: 64, sprite: 'stray', mapSprite: 'stray_map',
    maxHp: 18, atk: 6, def: 2, spd: 9, resolve: 0, noCharm: true,
    xp: 0, coins: 0, boss: false, minion: true, weak: 'fire', resists: ['poison'],
    moves: [
      { name: 'Spore Puff', type: 'attack', power: 0.8, poison: 1, tell: '☠️', tellText: 'Spore Puff', weight: 1 },
    ],
    // Sharing Spores: every living Stray Shroom heals the Guardian healPct of its max HP on each of its turns.
    signature: { id: 'share', healPct: 0.03 },
  },

  // THE BOSS. Blueprint section 12 + 18.2.
  // maxHp: the blueprint says 300. PLACEHOLDER 180 until gear exists,
  // because at Melee level 1 with no gear your hits only do ~3-4 damage.
  guardian: {
    name: 'The Mushroom Guardian', emoji: '🍄', hat: '🎩', size: 150, sprite: 'guardian', mapSprite: 'guardian_map',
    maxHp: 180, atk: 11, def: 6, spd: 11, resolve: 0.50, noCharm: true, level: 15,   // level: for enemy scaling (v0.41)   // v0.39: ATK was 12
    xp: 300, coins: 150, boss: true, weak: 'fire', resists: ['poison'],
    // His everyday moves. PLACEHOLDER names and numbers (the blueprint only names his phase moves).
    moves: [
      { name: 'Cap Slam', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Heavy Stomp', type: 'attack', power: 1.7, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Hold the Door', type: 'buff', stat: 'def', mult: 1.3, turns: 2, label: 'Bracing',
        tell: '🛡️', tellText: 'Raising DEF', weight: 1 },
    ],
    bossRules: {
      // He moves to the next phase when his HP drops below `below` (0.66 = 66%).
      phases: [
        { name: 'Call the Strays', below: 1.00 },
        { name: 'Spore Season', below: 0.66 },
        { name: 'Feeding Time', below: 0.33 },
      ],
      // Phase 1: summon a Stray Shroom every 3 of his turns (max 3 on the field).
      summonEvery: 3, maxMinions: 3, minion: 'strayShroom',
      // Phase 2: you gain 1 Poison stack every one of his turns.
      poisonPerTurn: 1,
      // Phase 3: every 3 of its turns it takes 10% of your coins (and hits you).
      feedEvery: 3, feedTake: 0.10,
      // Fever Dream: once per phase, on his 2nd turn in that phase. Lasts 3 of YOUR turns.
      feverOnTurn: 2, feverTurns: 3, fakes: 2,
      // Last Warning (Refinement Phase 3): once per phase, on its `onTurn`-th turn it gives it.
      // After `countdown` of its moves: DOOR SLAM, a x3 hit. Deal `contestPct` of its max HP
      // before then to break it (cancelled, and his turn bar drops to `contestGauge`).
      // Or Defend as it lands (Perfect Block).
      notice: { onTurn: 4, countdown: 3, contestPct: 0.15, contestGauge: -50,
        serve: { name: 'Last Warning', type: 'notice', tell: '📜', tellText: 'Giving a Last Warning' },
        slam: { name: 'DOOR SLAM', type: 'attack', power: 3.0, slam: true, tell: '💥', tellText: 'DOOR SLAM! (Defend!)' } },
      special: {
        summon: { name: 'Call the Strays', type: 'summon', tell: '🍄', tellText: 'Calling strays' },
        feed:   { name: 'Feeding Time', type: 'feed', power: 0.8, tell: '💰', tellText: 'Wants feeding' },
        fever:  { name: 'Fever Dream', type: 'fever', tell: '🌀', tellText: 'Something is wrong' },
      },
    },
  },
  // ---------- Moss Goblin Tax Collector (blueprint 18.2) ----------
  // Touch him on the map and he asks for a toll first (data/forest.js `toll`).
  // Pay = no fight. Rizz = haggle it down (fail = fight him Enraged). Refuse = fight him Enraged.
  // lateFee: hits for `power` and takes `steal` of the coins you carry.
  goblin: {
    name: 'Moss Goblin Tax Collector', emoji: '🧌', size: 104, sprite: 'goblin', mapSprite: 'goblin_map',
    maxHp: 40, atk: 6.5, def: 3, spd: 10, resolve: -0.15,   // negative resolve = easy to Rizz. v0.39: was 55 / 8 / 4
    xp: 45, coins: 15, boss: false, weak: 'acid', resists: ['frost'],
    moves: [
      { name: 'Ledger Smack', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Surprise Audit', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Late Fee', type: 'lateFee', power: 0.6, steal: 0.05, tell: '🪙', tellText: 'Eyeing your coins', weight: 2 },
      { name: 'Ledger Shield', type: 'ledger', tell: '📒', tellText: 'Raising his ledger', weight: 2 },
    ],
    // Ledger Shield: blocks your next plain Attack (0 damage). A Skill or a Throw rips it and stuns him.
    signature: { id: 'ledger' },
  },

  // ---------- Pigeon With a Grudge (blueprint 18.2) ----------
  // Always in flocks (data/forest.js `flock`). pigeon: true = counts as a pigeon for
  // Coo Menacingly, the revenge rule and Pigeon Diplomacy.
  // rally: every pigeon in the fight gets the buff (Godfather included).
  // Quest enemy (v0.79, The Jerky Bandit): a big squirrel full of the Chef's jerky. Placed on the map by the quest only.
  nutsy: {
    name: 'Nutsy, the Jerky Bandit', emoji: '🐿️', size: 130, sprite: 'squirrel', mapSprite: 'squirrel_map',
    maxHp: 40, atk: 6.5, def: 2, spd: 15, resolve: 0.25,
    xp: 70, coins: 15, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Jerky-Fuelled Nibble', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Acorn Barrage', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Snack Heist', type: 'steal', power: 0.5, tell: '🎒', tellText: 'Eyeing your snacks', weight: 2 },
    ],
    signature: { id: 'hoarder',
      eatMove: { name: 'Snack Time', type: 'eatStolen', tell: '🍽️', tellText: 'Eating YOUR snack (hit it!)' } },
  },

  pigeon: {
    name: 'Pigeon With a Grudge', emoji: '🐦', size: 72, sprite: 'pigeon', mapSprite: 'pigeon_map',
    maxHp: 15, atk: 2.6, def: 1, spd: 16, resolve: 0.20, pigeon: true,   // v0.78: ATK 3.5 -> 2.6 (Jesus: pigeons hurt, not enough healing)   // v0.41: HP 10 -> 15 (Jesus: too easy)   // v0.39: was 14 HP / 5 ATK
    xp: 15, coins: 3, boss: false, weak: 'fire', resists: [],   // v0.40: coins 2 -> 3
    moves: [
      { name: 'Peck', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Dive Bomb', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Coo Menacingly', type: 'rally', stat: 'atk', mult: 1.2, turns: 2, label: 'Cooing',
        tell: '📈', tellText: 'Rallying the flock', weight: 1 },
    ],
    // Formation!: with 2+ pigeons, one may signal (chance per move). On its turn every pigeon dives (divePower each).
    // Kill the signaller first: the formation breaks and the rest of the flock loses its turn.
    signature: { id: 'formation', chance: 0.3, divePower: 1.2,
      move: { name: 'Formation!', type: 'formation', tell: '📣', tellText: 'Formation! (take me out)' } },
  },

  // ---------- Raid enemies: the Old Storehouse (blueprint 18.6) ----------
  // Stats before the raid multiplier (data/raid.js `mult`).
  sporeBouncer: {
    name: 'Spore Bouncer', emoji: '🍄', size: 120, sprite: 'bouncer', mapSprite: 'bouncer_map',
    maxHp: 55, atk: 7.5, def: 5, spd: 8, resolve: 0.30,   // v0.39: was 70 / 10 / 6
    xp: 70, coins: 15, boss: false, weak: 'fire', resists: ['poison'],
    moves: [
      { name: 'Shove', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: "You're Not On The List", type: 'attack', power: 1.7, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Velvet Rope', type: 'buff', stat: 'def', mult: 1.4, turns: 2, label: 'Velvet Rope',
        tell: '🛡️', tellText: 'Raising DEF', weight: 1 },
      { name: 'Arms Crossed', type: 'stance', tell: '🚧', tellText: "Arms crossed next (don't hit!)", weight: 2 },
    ],
    // Arms Crossed: until his next move, your hits bounce back (you take bounceShare of the damage).
    // Wait it out (Defend, eat, throw), or a guardBreak skill does x2 and stuns him.
    signature: { id: 'stance', bounceShare: 0.5, breakMult: 2 },
  },
  // debuff = lowers YOUR stat (mult 0.8 = -20%) for `turns` of your turns
  moldAccountant: {
    name: 'Mold Accountant', emoji: '🧾', size: 96, sprite: 'accountant', mapSprite: 'accountant_map',
    maxHp: 30, atk: 9, def: 2, spd: 13, resolve: 0.20,   // v0.39: was 35 HP
    xp: 50, coins: 20, boss: false, weak: 'fire', resists: ['poison'],
    moves: [
      { name: 'Paper Cut', type: 'attack', power: 0.8, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Itemized Deduction', type: 'debuff', stat: 'atk', mult: 0.8, turns: 3, label: 'Deducted',
        tell: '📉', tellText: 'Lowering your ATK', weight: 2 },
      { name: 'Mold Spores', type: 'attack', power: 0.5, poison: 1, tell: '☠️', tellText: 'Mold Spores', weight: 2 },
      { name: 'Audit Trail', type: 'audit', tell: '📝', tellText: 'About to audit your last move', weight: 2 },
    ],
    // Audit Trail: notes the kind of action you did last (Attack, Skill, Throw, Eat, Rizz, Defend).
    // Until his next move, doing that kind again is DEDUCTED (deductMult effect). Change it up.
    signature: { id: 'audit', deductMult: 0.5 },
  },

  // ---------- Pigeon Godfather (mini-boss, blueprint 18.2) ----------
  // Shows up after you kill `revengeKills` pigeons in one trip (data/forest.js).
  // miniBoss: his family flies off when he goes down. noFlee: you can't run.
  // summon: every `every` of his moves he calls `minion` (at most `max` on the field).
  // gearMin: he always drops gear of this rarity or better.
  // noDiplomacy: Pigeon Diplomacy gear doesn't calm him down (Jesus, 2026-11-09).
  godfather: {
    name: 'Pigeon Godfather', emoji: '🐦‍⬛', size: 130, sprite: 'godfather', mapSprite: 'godfather_map',
    maxHp: 90, atk: 8, def: 3, spd: 12, resolve: 0.40, pigeon: true, noDiplomacy: true,   // v0.39: was 120 / 11 / 4
    xp: 150, coins: 40, boss: false, miniBoss: true, noFlee: true, gearMin: 'Rare',
    weak: 'fire', resists: ['poison'],
    summon: { every: 3, max: 2, minion: 'pigeon',
      move: { name: 'Call the Family', type: 'summon', tell: '🐦', tellText: 'Calling the family' } },
    // Bodyguard: he assigns a family pigeon to guard him. While it lives he takes takenMult damage.
    // Kill it: he's Exposed (exposedMult damage taken) for exposedTurns of his moves.
    signature: { id: 'bodyguard', takenMult: 0.5, exposedMult: 1.5, exposedTurns: 2,
      move: { name: 'Bodyguard', type: 'bodyguard', tell: '🛡️', tellText: 'Assigning a bodyguard' } },
    moves: [
      { name: 'Wing Slap', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'The Statue Treatment', type: 'attack', power: 1.8, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },

  // ---------- The Soggy Marsh (W2, Lv 15-22). Emoji pictures for now (Blender art later). ----------
  // Fights: 2-3 interns, or 1 lawyer (+1 intern half the time), or 1 frog + 1 lawyer / 2 interns (src/systems/forest.js marshGroup).
  mosquitoIntern: {
    name: 'Mosquito Intern', emoji: '🦟', size: 70, row: 'front', sprite: 'mosquito', mapSprite: 'mosquito_map',   // art v0.84
    maxHp: 22, atk: 7, def: 1, spd: 14, resolve: 0.0,
    xp: 30, coins: 8, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Paper Cut', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Whine', type: 'debuff', stat: 'atk', mult: 0.9, turns: 2, label: 'Whined at', tell: '📉', tellText: 'About to whine', weight: 1 },
    ],
    // Overtime: the last one standing gets +30% ATK
    signature: { id: 'overtime', atkMult: 1.3 },
  },
  leechLawyer: {
    name: 'Leech Lawyer', emoji: '🪱', size: 110, row: 'front', sprite: 'leech', mapSprite: 'leech_map',
    maxHp: 75, atk: 10, def: 4, spd: 9, resolve: 0.25,
    xp: 85, coins: 22, boss: false, weak: 'acid', resists: ['poison'],
    moves: [
      { name: 'Retainer', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 4 },
      { name: 'Objection!', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    // Billable Hours: heals half of the damage it deals. Defend and it can't bill you.
    signature: { id: 'billable', healShare: 0.5 },
  },
  filingFrog: {
    name: 'Filing Frog', emoji: '🐸', size: 96, row: 'back', sprite: 'frog', mapSprite: 'frog_map',
    maxHp: 50, atk: 9, def: 3, spd: 11, resolve: 0.1,
    xp: 70, coins: 18, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Tongue Lash', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 3 },
      { name: 'Approved', type: 'stamp', tell: '📄', tellText: 'Reaching for a stamp', weight: 3 },
    ],
    // Approved: stamps one ally (its next hit taken is blocked). Guard-break skills tear the stamp off.
    signature: { id: 'approved' },
  },

  // ---------- v0.93 new enemies (Jesus approved the drafts 2026-11-18). Numbers are PLACEHOLDERS. ----------
  // Same number of fights per trip: they take a share of each area's spawns (enemyTypes weights).
  // Forest Edge (Lv 1-5). Spikes: hitting it with an Attack or Skill hurts you `share` of the damage,
  // unless your last action was Defend. Thrown dishes are safe.
  hedgehog: {
    name: 'Grumpy Hedgehog', emoji: '🦔', size: 90, sprite: 'hedgehog', mapSprite: 'hedgehog_map',
    maxHp: 22, atk: 5, def: 2, spd: 12, resolve: 0.15,
    xp: 40, coins: 7, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Prickle Poke', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Rolling Huff', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Curl Up', type: 'buff', stat: 'def', mult: 1.4, turns: 2, label: 'Curled up', tell: '🛡️', tellText: 'Raising DEF', weight: 1 },
    ],
    signature: { id: 'spikes', share: 0.3 },
  },
  // Goblin Toll Road (Lv 5-9). Grab and Go: a light hit and he pockets `steal` of your coins. On his next turn
  // he runs off with them, unless you beat him first (then you get them back).
  debtRunner: {
    name: 'Goblin Debt Runner', emoji: '👺', size: 96, sprite: 'debtrunner', mapSprite: 'debtrunner_map',
    maxHp: 34, atk: 6, def: 2, spd: 14, resolve: -0.05,
    xp: 45, coins: 14, boss: false, weak: 'acid', resists: [],
    moves: [
      { name: 'Shoulder Barge', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 4 },
      { name: 'Pocket Check', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Grab and Go', type: 'grab', power: 0.5, steal: 0.08, tell: '🪙', tellText: 'Eyeing your coins', weight: 3 },
    ],
    signature: { id: 'runner',
      move: { name: 'Run For It', type: 'runAway', tell: '🏃', tellText: 'Running off with your coins (stop him!)' } },
  },
  // ---------- The Western Ruins (v1.19, plans/GL3.md, Lv 12-16; the area multiplies these by 1.4). Numbers PLACEHOLDER ----------
  // Ruin Rat: always a pack of 3. Pack Bite: each other rat still standing makes its hits 10% harder.
  ruinRat: {
    name: 'Ruin Rat', emoji: '🐀', size: 72, row: 'front', sprite: 'ruinrat', mapSprite: 'ruinrat_map',
    maxHp: 14, atk: 4.5, def: 1, spd: 13, resolve: 0.05,
    xp: 22, coins: 5, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Nibble', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Scurry Bite', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'pack', per: 0.10 },
  },
  // Scrap Goblin: strips the ruins for anything it can sell. Every 3rd move it hides behind a sheet of scrap
  // (your hits do takenMult), then throws it at you next move (a heavy hit: Defend for a Perfect Block).
  scrapGoblin: {
    name: 'Scrap Goblin', emoji: '👺', size: 100, sprite: 'scrapgoblin', mapSprite: 'scrapgoblin_map',
    maxHp: 34, atk: 6, def: 3, spd: 11, resolve: 0.10,
    xp: 50, coins: 14, boss: false, weak: 'acid', resists: [],
    moves: [
      { name: 'Pipe Whack', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Rusty Jab', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'scrapShield', every: 3, takenMult: 0.5,
      shieldMove: { name: 'Scrap Shield', type: 'scrapShield', tell: '🛡️', tellText: 'Hiding behind scrap (half damage)' },
      throwMove: { name: 'Scrap Toss', type: 'attack', power: 2.0, tell: '🥏', tellText: 'Throwing the scrap (Defend!)' } },
  },
  // Rubble Crab: wears broken bricks as a shell. Brick Shell: takes takenMult damage until a Skill
  // or a critical hit cracks the shell; then it takes normal damage for the rest of the fight.
  rubbleCrab: {
    name: 'Rubble Crab', emoji: '🦀', size: 110, sprite: 'rubblecrab', mapSprite: 'rubblecrab_map',
    maxHp: 42, atk: 5, def: 4, spd: 8, resolve: 0.15,
    xp: 60, coins: 16, boss: false, weak: 'acid', resists: [],
    moves: [
      { name: 'Pinch', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Brick Slam', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'shell', takenMult: 0.3 },
  },
  // ---------- The Old Hill Road (v1.22, plans/ST4.md, Lv ~20; the area multiplies these). One of each lives on the road,
  // standing still at its own spot (data/region_hill.js fixedFoes). Old-folklore figures, sincere, not jokes. Numbers PLACEHOLDER ----------
  // Gurrow, the Gate-Troll: told to hold a gate and let nobody through without the password. The gate's gone. So's the password.
  // Gate: every other move he shuts his slab of gate (blocks EVERY hit until his next move); then it swings open and he attacks.
  gurrow: {
    name: 'Gurrow, the Gate-Troll', emoji: '🧌', size: 130, sprite: 'gurrow', mapSprite: 'gurrow_map',
    maxHp: 85, atk: 8, def: 6, spd: 9, resolve: 0.25,
    xp: 140, coins: 30, boss: false, weak: 'fire', resists: [],
    say: { start: 'gurrowStart' },
    moves: [
      { name: 'Gatepost Swing', type: 'attack', power: 1.1, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Slab Slam', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'gate',
      shutMove: { name: 'Gate Shut', type: 'gateShut', tell: '🚪', tellText: 'Shutting his gate (blocks everything)' } },
  },
  // (v1.25) Glass Q4 "A Meeting" (plans/GL4.md): Gurrow decides you're the password problem and won't move. Quest-only, tougher,
  // his own level (not the road's x1.6). Same gate trick. While the quest wants him, the everyday Gurrow steps aside (fight.replaces).
  gurrowQuest: {
    name: 'Gurrow, the Gate-Troll', emoji: '🧌', size: 140, sprite: 'gurrow', mapSprite: 'gurrow_map',
    maxHp: 192, atk: 15, def: 7.5, spd: 9, resolve: 0.40, noCharm: true, questOnly: true, ownLevel: true, level: 17,   // ATK 17: half his moves are spent behind the gate   // v1.75 (plans/LEVELS_1.md): was level 22, HP 230 / ATK 17 / DEF 9
    xp: 300, coins: 60, boss: false, weak: 'fire', resists: [],
    say: { start: 'gurrowQuestStart' },
    moves: [
      { name: 'Gatepost Swing', type: 'attack', power: 1.1, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Slab Slam', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'gate',
      shutMove: { name: 'Gate Shut', type: 'gateShut', tell: '🚪', tellText: 'Shutting his gate (blocks everything)' } },
  },
  // Brannock, the Penitent Ogre: swore long ago to carry his stone to the top. Forgot why. Polite, until you're in the way.
  // Stone: plain Attacks bounce off it (attackMult). Every `every` moves he lifts it (one move of warning: you hit for liftedMult),
  // then throws it. Defend the throw: the stone rolls downhill and he walks after it for rollMoves moves (no stone: normal damage).
  brannock: {
    name: 'Brannock, the Penitent Ogre', emoji: '🪨', size: 150, sprite: 'brannock', mapSprite: 'brannock_map',
    maxHp: 130, atk: 9, def: 5, spd: 6, resolve: 0.35,
    xp: 180, coins: 36, boss: false, weak: 'acid', resists: [],
    say: { start: 'brannockStart' },
    moves: [
      { name: 'Shoulder Shove', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Stone Bump', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'boulder', every: 3, attackMult: 0.15, liftedMult: 2, rollMoves: 2,
      liftMove: { name: 'Lift the Stone', type: 'liftStone', tell: '🪨', tellText: 'Lifting the stone overhead (hit him now!)' },
      throwMove: { name: 'Stone Throw', type: 'stoneThrow', power: 2.2, tell: '💥', tellText: 'Throwing the stone (Defend!)' },
      chaseMove: { name: 'After the Stone', type: 'chaseStone', tell: '🏃', tellText: 'Walking down after his stone' } },
  },
  // Old Carrow, the Huntsman: still hunting something that died generations ago. Now he's tracking you.
  // Mark: every `every` moves (if you're not marked) he marks you; while marked, each of his hits is perStep harder than the last.
  // Defending clears the mark.
  carrow: {
    name: 'Old Carrow, the Huntsman', emoji: '🏹', size: 130, sprite: 'carrow', mapSprite: 'carrow_map',
    maxHp: 75, atk: 9, def: 3, spd: 15, resolve: 0.20,
    xp: 150, coins: 32, boss: false, weak: 'frost', resists: [],
    say: { start: 'carrowStart' },
    moves: [
      { name: 'Loosed Arrow', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Heavy Draw', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'mark', every: 3, perStep: 0.25,
      markMove: { name: "Hunter's Mark", type: 'mark', tell: '🎯', tellText: 'Marking you (Defend clears it)' } },
  },
  // ---------- Staff Q5 "The Last Stand" (v1.24, plans/ST5.md, boss ~Melee 25-30). Quest-only, in the Western Ruins ----------
  // Gravel-Hand Dunn: a digger hired by a house in Three Scales. He has the staff's head cap; orders say never hand it over.
  // ownLevel: ignores the ruins' strength and scales from his own `level`, like a boss (src/scenes/BattleScene.js).
  // The staff's warning: every `every` moves the staff you carry hums (his next move is the big swing). Defend the swing and he's
  // off balance until his next move: your hits do staggerMult. Not charmable (orders). Numbers PLACEHOLDER.
  dunn: {
    name: 'Gravel-Hand Dunn', emoji: '⛏️', size: 140, sprite: 'dunn', mapSprite: 'dunn_map',
    maxHp: 286, atk: 13.5, def: 7, spd: 10, resolve: 0.45, noCharm: true, questOnly: true, ownLevel: true, level: 19,   // a step past the Bog Notary (Lv 22: 340 / 13 / 8)   // v1.75 (plans/LEVELS_1.md): was level 28, HP 380 / ATK 17 / DEF 9
    xp: 420, coins: 120, boss: false, weak: 'frost', resists: [],
    say: { start: 'dunnStart' },
    moves: [
      { name: 'Shovel Jab', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Clod of Earth', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'hum', every: 3, staggerMult: 2,
      humMove: { name: 'The Staff Hums', type: 'staffHum', tell: '🎶', tellText: 'The staff is humming (Defend his next swing!)' },
      swingMove: { name: 'Big Shovel Swing', type: 'shovelSwing', power: 2.4, tell: '💥', tellText: 'BIG SWING (Defend!)' } },
  },
  // v1.27 (plans/GL5.md, Glass Q5): Jarvin the Stone Warden, the Old Quarry's last guard. Set to guard it long ago; the quarry
  // closed, nobody came back to relieve him, and he never left. He grew into the stone plates he wears. Anyone cutting stone is a thief.
  // Stone Plates: he takes takenMult damage until a Skill or a critical hit cracks them; then he's exposed for openMoves of his moves,
  // then spends a move packing them back on (resetMove). Every slamEvery moves: the Quarry Slam (Defend it: a counter).
  // Quest-only, one time (Jesus: gone for good). Numbers PLACEHOLDER, a step past Dunn (Lv 28: 380 / 17 / 9).
  jarvin: {
    name: 'Jarvin the Stone Warden', emoji: '🗿', size: 220, sprite: 'jarvin', mapSprite: 'jarvin_map',
    maxHp: 371, atk: 14.5, def: 8, spd: 8, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 19,   // v1.75 (plans/LEVELS_1.md): was level 30, HP 520 / ATK 19 / DEF 11
    xp: 600, coins: 160, boss: false, weak: 'acid', resists: [],
    say: { start: 'jarvinStart' },
    moves: [
      { name: 'Stone Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shoulder Charge', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'plates', takenMult: 0.3, openMoves: 3, slamEvery: 4,
      resetMove: { name: 'Re-set the Stone', type: 'platesReset', tell: '🪨', tellText: 'Packing his plates back on (hit him now!)' },
      slamMove: { name: 'Quarry Slam', type: 'attack', power: 2.6, counterMult: 2, tell: '💥', tellText: 'QUARRY SLAM (Defend!)' } },
  },
  // v1.31 (plans/AL5.md, Ash Q5): Old Whitepaw, the giant snow cat of the High Snows. Rival houses' hunters have failed for years.
  // Vanish: every `every` moves (everyLow below lowBelow HP) it melts into the snow: nothing can hit it. Its next move is the Pounce
  // (a huge hit). Defend the Pounce and it's stunned and wide open: it takes openMult damage until its next move.
  // Quest-only, one time (Jesus: gone for good). Serious, no jokes about the cat. Numbers PLACEHOLDER, a step past Jarvin (Lv 30: 520 / 19 / 11).
  whitepaw: {
    name: 'Old Whitepaw', emoji: '🐆', size: 220, sprite: 'whitepaw', mapSprite: 'whitepaw_map',
    maxHp: 421, atk: 16, def: 7, spd: 14, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 20,   // v1.75 (plans/LEVELS_1.md): was level 32, HP 600 / ATK 21 / DEF 10
    xp: 700, coins: 0, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'whitepawStart' },
    moves: [
      { name: 'Claw Swipe', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Heavy Bite', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'vanish', every: 3, everyLow: 2, lowBelow: 0.4, openMult: 1.6,
      vanishMove: { name: 'Melts into the Snow', type: 'vanish', tell: '❄️', tellText: 'Something is circling... (Defend!)' },
      pounceMove: { name: 'Pounce', type: 'pounce', power: 2.8, tell: '💥', tellText: 'POUNCE (Defend!)' } },
  },
  // ---------- The High Snows (v1.29, plans/AL4.md, Lv ~21; the area multiplies these). Mountain animals (Jesus picked the set). Numbers PLACEHOLDER ----------
  // Ridge Goat: every `every` moves it lowers its horns and headbutts. Not Defended: you're dazed (your turn bar drops back).
  ridgeGoat: {
    name: 'Ridge Goat', emoji: '🐐', size: 110, sprite: 'ridgegoat', mapSprite: 'ridgegoat_map',
    maxHp: 70, atk: 8, def: 5, spd: 10, resolve: 0.25,
    xp: 95, coins: 18, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Hoof Kick', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shove', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'headbutt', every: 3,
      move: { name: 'Headbutt', type: 'headbutt', power: 1.7, stunGauge: -60, tell: '🐐', tellText: 'Lowering its horns (Defend!)' } },
  },
  // Frost Wolverine: every `every` moves it bites and hangs on. While it's latched, you lose perTurn of your max HP at the start of
  // each of your turns, until you hit it (or it goes down).
  frostWolverine: {
    name: 'Frost Wolverine', emoji: '🦡', size: 90, sprite: 'frostwolverine', mapSprite: 'frostwolverine_map',
    maxHp: 55, atk: 9, def: 4, spd: 14, resolve: 0.3,
    xp: 90, coins: 16, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Claw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Snarl and Slash', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'latch', every: 3, perTurn: 0.05,
      move: { name: 'Locking Bite', type: 'latch', power: 1.1, tell: '🦡', tellText: 'Going for a grip (hit it to shake it off)' } },
  },
  // Highland Eagle: back row. Every `every` moves it dives (a big hit; Defend it). After the dive it's on the ground until its
  // next move: easy to reach and it takes landedMult damage.
  highlandEagle: {
    name: 'Highland Eagle', emoji: '🦅', size: 100, row: 'back', sprite: 'highlandeagle', mapSprite: 'highlandeagle_map',
    maxHp: 45, atk: 9, def: 3, spd: 15, resolve: 0.2,
    xp: 85, coins: 15, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Talon Rake', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Wing Buffet', type: 'attack', power: 1.2, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'swoop', every: 3, landedMult: 1.5,
      move: { name: 'Dive', type: 'swoop', power: 2.0, tell: '🦅', tellText: 'DIVING (Defend!)' } },
  },
  // ---------- v1.46 (plans/MQ3.md MQ3-A): Windy Ridge (Lv 30-38). Names Jesus's (2026-11-28); numbers PLACEHOLDER ----------
  // Cliff Shrike: back row. Every `every` moves it dives (a big hit: Defend it); then it's on the ground, open, until its next move.
  cliffShrike: {
    name: 'Cliff Shrike', emoji: '🐦', size: 95, row: 'back', sprite: 'cliffshrike', mapSprite: 'cliffshrike_map',
    maxHp: 50, atk: 10, def: 3, spd: 15, resolve: 0.2,
    xp: 115, coins: 20, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Hooked Beak', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Wing Clip', type: 'attack', power: 1.2, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'swoop', every: 3, landedMult: 1.5,
      move: { name: 'Stoop', type: 'swoop', power: 2.0, tell: '🐦', tellText: 'DIVING (Defend!)' } },
  },
  // Crag Lizard: every `every` moves it clings flat to the rock (hits do x`takenMult`), then lets go with a lunge (Defend it: counter).
  cragLizard: {
    name: 'Crag Lizard', emoji: '🦎', size: 100, sprite: 'craglizard', mapSprite: 'craglizard_map',
    maxHp: 75, atk: 10, def: 6, spd: 11, resolve: 0.3,
    xp: 120, coins: 22, boss: false, weak: 'frost', resists: ['fire'],
    moves: [
      { name: 'Bite', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Tail Whip', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'tuck', every: 4, takenMult: 0.15, popup: '🦎 CLINGING', flag: '🦎 clinging to the rock', lines: { tuck: 'lizardCling', snap: 'lizardLunge' },
      tuckMove: { name: 'Clings to the Rock', type: 'tuck', tell: '🦎', tellText: 'Clinging flat to the rock' },
      snapMove: { name: 'Lunge', type: 'snap', power: 2.2, counterMult: 2, tell: '💥', tellText: 'LUNGING (Defend!)' } },
  },
  // Tumbleburr: every `every` moves the wind rolls it at you (a huge hit: Defend it for a Perfect Block counter).
  tumbleburr: {
    name: 'Tumbleburr', emoji: '🌰', size: 105, sprite: 'tumbleburr', mapSprite: 'tumbleburr_map',
    maxHp: 85, atk: 10, def: 5, spd: 9, resolve: 0.25,
    xp: 125, coins: 22, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Prickle', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Bounce', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'windup', every: 3,
      move: { name: 'Rolled by the Wind', type: 'attack', power: 2.4, counterMult: 2, tell: '🌬️', tellText: 'ROLLING IN (Defend!)' } },
  },
  // ---------- v1.48 (plans/MQ4.md MQ4-A): Castle Leftover (Lv 38-46). Names Jesus's (2026-12-01); numbers PLACEHOLDER ----------
  // Cellar Rat: comes in packs; each other Cellar Rat in the fight makes it hit `per` harder.
  cellarRat: {
    name: 'Cellar Rat', emoji: '🐀', size: 85, row: 'front', sprite: 'cellarrat', mapSprite: 'cellarrat_map',
    maxHp: 40, atk: 9, def: 3, spd: 13, resolve: 0.1,
    xp: 80, coins: 14, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Gnaw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Leaping Bite', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'pack', per: 0.12 },
  },
  // Tower Crow: back row. Snatches a dish from your snacks; on its next move it eats it (heals, gets its buffs). Hit it first and it drops it.
  towerCrow: {
    name: 'Tower Crow', emoji: '🐦‍⬛', size: 90, row: 'back', sprite: 'towercrow', mapSprite: 'towercrow_map',
    maxHp: 55, atk: 10, def: 3, spd: 16, resolve: 0.2,
    xp: 120, coins: 22, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Peck', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Raking Talons', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Snatch', type: 'steal', power: 0.5, tell: '🎒', tellText: 'Eyeing your snacks', weight: 2 },
    ],
    signature: { id: 'hoarder',
      eatMove: { name: 'Gulp', type: 'eatStolen', tell: '🍽️', tellText: 'Eating YOUR snack (hit it!)' } },
  },
  // Hollow Armour: an empty suit with something small wearing it from the inside. Takes x`takenMult` until a Skill or a
  // critical hit knocks a plate loose; then it takes normal damage for the rest of the fight.
  hollowArmour: {
    name: 'Hollow Armour', emoji: '🛡️', size: 115, sprite: 'hollowarmour', mapSprite: 'hollowarmour_map',
    maxHp: 90, atk: 11, def: 7, spd: 8, resolve: 0.3, noCharm: true,
    xp: 140, coins: 26, boss: false, weak: 'acid', resists: ['frost'],
    moves: [
      { name: 'Rusty Sword', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Clanking Charge', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'shell', takenMult: 0.3, banner: 'PLATE KNOCKED LOOSE!', lines: { tough: 'armourTough', cracked: 'armourCracked' } },
  },
  // ---------- v1.53 (plans/MQ6.md MQ6-B): Lamp Rock (Lv 42-48). Names Jesus's (2026-12-02); numbers PLACEHOLDER ----------
  // Cliff Gull: back row; dives (Defend it; then it's on the rocks, open) and steals snacks.
  cliffGull: {
    name: 'Cliff Gull', emoji: '🕊️', size: 90, row: 'back', sprite: 'cliffgull', mapSprite: 'cliffgull_map',
    maxHp: 55, atk: 11, def: 3, spd: 16, resolve: 0.2,
    xp: 130, coins: 22, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Peck', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Snatch', type: 'steal', power: 0.5, tell: '🎒', tellText: 'Eyeing your snacks', weight: 2 },
    ],
    signature: { id: 'swoop', every: 3, landedMult: 1.5,
      move: { name: 'Dive', type: 'swoop', power: 2.0, tell: '🕊️', tellText: 'DIVING (Defend!)' } },
  },
  // Rock Crab: one huge claw. Every 3rd move a big claw swipe: Defend it for a Perfect Block counter.
  rockCrab: {
    name: 'Rock Crab', emoji: '🦀', size: 110, sprite: 'rockcrab', mapSprite: 'rockcrab_map',
    maxHp: 95, atk: 11, def: 8, spd: 8, resolve: 0.3,
    xp: 140, coins: 24, boss: false, weak: 'acid', resists: [],
    moves: [
      { name: 'Small Claw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shell Bash', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'windup', every: 3,
      move: { name: 'The Big Claw', type: 'attack', power: 2.4, counterMult: 2, tell: '🦀', tellText: 'BIG CLAW (Defend!)' } },
  },
  // Pool Lurker: waits in a rock pool and grabs. While it has hold of you, you lose some HP each turn until you hit it.
  poolLurker: {
    name: 'Pool Lurker', emoji: '🐙', size: 100, sprite: 'poollurker', mapSprite: 'poollurker_map',
    maxHp: 80, atk: 11, def: 5, spd: 12, resolve: 0.3,
    xp: 135, coins: 24, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Slap', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Slimy Squeeze', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'latch', every: 3, perTurn: 0.05,
      move: { name: 'Grab', type: 'latch', power: 1.1, tell: '🐙', tellText: 'Reaching for you (hit it to get loose)' } },
  },
  // ---------- v1.58 (plans/MQ8.md MQ8-A): The Far Isle (Lv 48-55). Names + tricks Jesus's (2026-12-06); numbers PLACEHOLDER ----------
  // Scorch Lizard: heats up. Each of its moves adds a level of heat (hits `per` harder each); at `max` heat its next move is
  // the Hot Bite, then it's cool again. A frost hit or Draw cools it right down.
  scorchLizard: {
    name: 'Scorch Lizard', emoji: '🦎', size: 110, sprite: 'scorchlizard', mapSprite: 'scorchlizard_map',
    maxHp: 90, atk: 12, def: 6, spd: 11, resolve: 0.3,
    xp: 150, coins: 26, boss: false, weak: 'frost', resists: ['fire'],
    moves: [
      { name: 'Bite', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Tail Lash', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'heat', per: 0.15, max: 3,
      move: { name: 'Hot Bite', type: 'attack', power: 2.2, tell: '🔥', tellText: 'HOT BITE (Defend! Frost or Draw cools it)' } },
  },
  // Gold Magpie: back row. Snatches some of your coins; on its next move it flies off with them, unless you beat it first.
  goldMagpie: {
    name: 'Gold Magpie', emoji: '🐦', size: 90, row: 'back', sprite: 'goldmagpie', mapSprite: 'goldmagpie_map',
    maxHp: 60, atk: 11, def: 3, spd: 17, resolve: 0.2,
    xp: 140, coins: 30, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Peck', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 4 },
      { name: 'Wing Buffet', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Shiny!', type: 'grab', power: 0.5, steal: 0.05, line: 'magpieGrab', tell: '🪙', tellText: 'Eyeing your coins', weight: 3 },
    ],
    signature: { id: 'runner',
      move: { name: 'Off With It', type: 'runAway', line: 'magpieGone', tell: '🪶', tellText: 'Flying off with your coins (stop it!)' } },
  },
  // Cave Bat: weak alone, always 2-3 at a time; each other bat still flying makes this one's hits `per` harder.
  caveBat: {
    name: 'Cave Bat', emoji: '🦇', size: 76, row: 'back', sprite: 'cavebat', mapSprite: 'cavebat_map',
    maxHp: 34, atk: 9, def: 2, spd: 18, resolve: 0.1,
    xp: 70, coins: 12, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Nip', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Screech Dive', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'pack', per: 0.15 },
  },
  // Deep Woods (Lv 9-13). Every 3rd move is a huge swipe; Defend it (Perfect Block) for a counter x counterMult.
  // v1.12: quest-only (The Inspector). A lone Deep Woods wolf changed by leftover dragon magic, drawn to the ash.
  // Tuned for Melee ~15 (PLACEHOLDER numbers). 'lungeAlly' goes for the Iron House Assayer; Defend that turn and you take it.
  // v1.40 (archive/plans-done/OT.md OT-C): Old Cinderback, the Old-timer's Q3. An ordinary badger that crawled out of Dragonsafe's ashes;
  // her fire soaked into it and it grew huge over generations. Quest-only, boss-strength (Melee ~12-16). It dies when beaten.
  // Glows hotter as it's hurt: each time it glows up (below 66% and 33% HP) its next move is the white-hot swipe (Defend it:
  // Perfect Block counter); at its brightest the swipe comes every 3rd move. Name Jesus's; numbers and lines PLACEHOLDERS.
  cinderback: {
    name: 'Old Cinderback', emoji: '🦡', size: 150, sprite: 'cinderback', mapSprite: 'cinderback_map',
    maxHp: 268, atk: 11.5, def: 5.5, spd: 10, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 14,   // v1.75 (plans/LEVELS_1.md): was level 15, HP 280 / ATK 12 / DEF 6
    xp: 300, coins: 0, boss: false, weak: 'frost', resists: ['fire'],
    say: { start: 'cinderStart', win: 'cinderWin', counter: 'bigCounter' },
    moves: [
      { name: 'Scorched Claws', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Burrowing Bite', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'glow', stages: [0.66, 0.33], hotEvery: 3, tints: ['#ffb060', '#fff0c0'],
      move: { name: 'White-Hot Swipe', type: 'attack', power: 2.4, counterMult: 2, tell: '🔥', tellText: 'WHITE-HOT (Defend!)' } },
  },
  // v1.41 (archive/plans-done/OT.md OT-D): Old Mossback, the Old-timer's Q4. A giant old snapping turtle in the flooded stone shelter on the
  // old road east through the Marsh. A plain animal, no dragon magic. Quest-only, Hard (~Melee 20). Beaten, it retreats into the water.
  // Every `every` moves it pulls into its shell (you do x`takenMult` damage), then comes out with a big snap: Defend it (counter x2).
  // Name Jesus's; numbers and lines PLACEHOLDERS.
  mossback: {
    name: 'Old Mossback', emoji: '🐢', size: 170, sprite: 'mossback', mapSprite: 'mossback_map',
    maxHp: 348, atk: 13, def: 7.5, spd: 7, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 16,   // v1.75 (plans/LEVELS_1.md): was level 21, HP 420 / ATK 15 / DEF 9
    xp: 500, coins: 0, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'mossbackStart', win: 'mossbackWin', counter: 'bigCounter' },
    moves: [
      { name: 'Snapping Lunge', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shell Shove', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'tuck', every: 4, takenMult: 0.1,
      tuckMove: { name: 'Into the Shell', type: 'tuck', tell: '🐢', tellText: 'Pulling into its shell' },
      snapMove: { name: 'The Big Snap', type: 'snap', power: 2.6, counterMult: 2, tell: '💥', tellText: 'BIG SNAP (Defend!)' } },
  },
  // v1.42 (archive/plans-done/OT.md OT-E): the Shrine Keeper, the Old-timer's Q5. An elder-built wood-and-iron guardian behind Gran's shrine
  // that rises to test whoever holds the key. Quest-only, boss-strength (~Melee 25-30). Beaten, it kneels facing the Deep Woods and
  // stays as a landmark (no rematch). Its test: every `every` moves it announces a big blow; next move it lands it. Defend it in time
  // (Perfect Block) and it nods and gets weaker (takes +`weakTaken` damage per guarded blow, ATK x`weakAtk`); don't, and it hits very hard.
  // Name Jesus's; numbers and lines PLACEHOLDERS (its three test lines are from the approved draft).
  shrineKeeper: {
    name: 'The Shrine Keeper', emoji: '🪵', size: 190, sprite: 'keeper', mapSprite: 'keeper_map',
    maxHp: 391, atk: 14.5, def: 7.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 19,   // v1.75 (plans/LEVELS_1.md): was level 28, HP 520 / ATK 18 / DEF 10
    xp: 700, coins: 0, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'keeperStart', win: 'keeperWin' },
    moves: [
      { name: 'Ironbound Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Root Sweep', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'test', every: 3, weakTaken: 0.25, weakAtk: 0.85,
      warnMove: { name: 'Raises Its Arm', type: 'warn', tell: '✋', tellText: 'Raising its arm (Defend next turn!)' },
      blowMove: { name: 'The Test', type: 'testBlow', power: 3.0, tell: '💥', tellText: 'THE BLOW (Defend!)' } },
  },
  ashWolf: {
    name: 'Ash-Grey Wolf', emoji: '🐺', size: 120, sprite: 'wolf', mapSprite: 'wolf_map',
    maxHp: 170, atk: 11, def: 5, spd: 14, resolve: 0.30,
    xp: 160, coins: 30, boss: false, weak: 'frost', resists: ['fire'], questOnly: true,
    say: { start: 'wolfStart' },
    moves: [
      { name: 'Bite', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 4 },
      { name: 'Savage Bite', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Lunge at the Assayer', type: 'lungeAlly', power: 1.3, tell: '🐺', tellText: 'Going for the Assayer (Defend!)', weight: 3 },
    ],
  },
  mossBear: {
    name: 'Moss Bear', emoji: '🐻', size: 130, sprite: 'mossbear', mapSprite: 'mossbear_map',
    maxHp: 70, atk: 8, def: 4, spd: 8, resolve: 0.30,
    xp: 80, coins: 18, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Heavy Paw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Moss Hug', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'windup', every: 3,
      move: { name: 'Mossy Mauling', type: 'attack', power: 2.4, counterMult: 2, tell: '🐾', tellText: 'BIG SWIPE (Defend!)' } },
  },
  // Soggy Marsh (Lv 15-22). Back row. Sustained!: every other enemy gets DEF x mult for `turns`. Take it out first.
  paralegalNewt: {
    name: 'Paralegal Newt', emoji: '🦎', size: 80, row: 'back', sprite: 'newt', mapSprite: 'newt_map',
    maxHp: 40, atk: 7, def: 2, spd: 13, resolve: 0.10,
    xp: 60, coins: 16, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Clipboard Swat', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 3 },
      { name: 'Sustained!', type: 'allyBuff', stat: 'def', mult: 1.4, turns: 2, label: 'Sustained', tell: '🛡️', tellText: 'Raising its allies\' DEF', weight: 3 },
    ],
    signature: { id: 'sustain' },
  },
  // Soggy Marsh. Wrap in Red Tape: your turn bar fills slower (SPD x mult) for `turns` of your turns.
  redTapeEel: {
    name: 'Red Tape Eel', emoji: '🐍', size: 110, row: 'front', sprite: 'eel', mapSprite: 'eel_map',
    maxHp: 65, atk: 9, def: 3, spd: 10, resolve: 0.20,
    xp: 75, coins: 20, boss: false, weak: 'acid', resists: ['poison'],
    moves: [
      { name: 'Slippery Bite', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 4 },
      { name: 'Coil Crush', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Wrap in Red Tape', type: 'debuff', stat: 'spd', mult: 0.6, turns: 2, label: 'Tangled', tell: '🎀', tellText: 'About to tie you up', weight: 2 },
    ],
    signature: { id: 'redtape' },
  },

  // ---------- The Senior Partner (v0.93, the Soggy Marsh's boss, Melee ~20) ----------
  // In his office in the Marsh's south-east corner; his receptionist books you in for 3 Stamped Forms a visit.
  // Phase 1 Billable Hours: each of his turns his hits get `perTurn` stronger (up to `max`), and it stays.
  // Phase 2 The Associates: he calls in two Leech Lawyers (no XP, no coins).
  // Phase 3 Settlement Offer: on his `onTurn`-th turn, then every `every` turns, he offers to stop hitting
  // you for `turns` of his turns for `share` of your coins (at least `min`). Take it or refuse.
  seniorPartner: {
    name: 'The Senior Partner', emoji: '🪱', hat: '🎩', size: 150, sprite: 'partner', mapSprite: 'partner_map',
    maxHp: 260, atk: 12, def: 7, spd: 11, resolve: 0.50, noCharm: true, level: 20,
    xp: 450, coins: 220, boss: true, weak: 'acid', resists: ['poison'],
    winTitle: 'PARTNER DEFEATED', say: { start: 'partnerStart', win: 'partnerWin', lose: 'partnerLose', phase: 'partnerPhase', flee: 'partnerFlee' },
    moves: [
      { name: 'Retainer Slam', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Cross-Examination', type: 'attack', power: 1.7, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Fine Print', type: 'debuff', stat: 'atk', mult: 0.85, turns: 3, label: 'Fine print', tell: '📉', tellText: 'Lowering your ATK', weight: 1 },
    ],
    bossRules: {
      phases: [
        { name: 'Billable Hours', below: 1.00 },
        { name: 'The Associates', below: 0.66 },
        { name: 'Settlement Offer', below: 0.33 },
      ],
      billable: { phase: 0, perTurn: 0.06, max: 0.6 },
      associates: { phase: 1, foes: ['leechLawyer', 'leechLawyer'] },
      settlement: { phase: 2, onTurn: 2, every: 6, share: 0.2, min: 10, turns: 3 },
      special: {
        offer:  { name: 'Settlement Offer', type: 'offer', tell: '🤝', tellText: 'Making you an offer' },
        review: { name: 'Reviewing the Settlement', type: 'review', tell: '📑', tellText: 'Busy with paperwork' },
      },
    },
  },
  // ============================================================
  // PHASE D (v1.00): the Bog Notary's fight. Melee ~22. (v1.38: the Vault's creatures and the Archivist are gone.) PLACEHOLDERS.
  // ============================================================
  // ---------- v1.43 (archive/plans-done/MQ1.md MQ1-A): the elders' store behind the iron door. Guards the elders built of wood and iron ----------
  // Melee ~30. Stand-in names (Jesus: placeholders for now); numbers and lines PLACEHOLDERS.
  // Store Sentry (shieldwall): while one sentry has its iron shield up, the OTHER sentries take x`takenMult` damage.
  // When no sentry is shielding, the next one to move raises its shield (and keeps it up until it's beaten): break the shield-holder first.
  storeSentry: {
    name: 'Store Sentry', emoji: '🛡️', size: 110, sprite: 'sentry', mapSprite: 'sentry_map',
    maxHp: 120, atk: 15, def: 9, spd: 10, resolve: 0.5, noCharm: true,
    xp: 110, coins: 30, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Ironbound Jab', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shield Bash', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'shieldwall', takenMult: 0.35,
      move: { name: 'Raises Its Shield', type: 'raiseShield', tell: '🛡️', tellText: 'Raising its iron shield' } },
  },
  // Store Spearguard (the line-hitter): every 3rd move a sweeping hit; Defend it for a Perfect Block counter (like the Moss Bear)
  storeSpear: {
    name: 'Store Spearguard', emoji: '🔱', size: 125, sprite: 'spearguard', mapSprite: 'spearguard_map',
    maxHp: 160, atk: 17, def: 8, spd: 9, resolve: 0.5, noCharm: true,
    xp: 150, coins: 40, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Iron-Tipped Thrust', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Haft Swing', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    say: { counter: 'bigCounter' },
    signature: { id: 'windup', every: 3,
      move: { name: 'The Long Sweep', type: 'attack', power: 2.4, counterMult: 2, tell: '🔱', tellText: 'SWEEPING THE LINE (Defend!)' } },
  },

  // ---------- v1.44 (archive/plans-done/MQ1.md MQ1-B): the store's guardian, the boss before the quiet room (stand-in name) ----------
  // A large guardian of wood and iron carrying the elders' repelling spell. One-time fight (it stays beaten for that life),
  // no rare drop. Builds up over 3 stages: plain heavy hits; below 66% it adds the PUSH-BACK every 3rd move (your next hit
  // does half); below 33% it adds the SCARE (you lose a turn unless you Defend). Numbers and lines PLACEHOLDERS.
  storeWarden: {
    name: 'The Store\'s Guardian', emoji: '🗿', size: 200, sprite: 'warden', mapSprite: 'warden_map',
    maxHp: 489, atk: 15, def: 8.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, ownLevel: true, level: 22,   // v1.75 (plans/LEVELS_1.md): was level 32, HP 650 / ATK 19 / DEF 11
    xp: 900, coins: 250, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'wardenStart', win: 'wardenWin', counter: 'bigCounter' },
    moves: [
      { name: 'Iron Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Hammering Blow', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'buildup', stages: [0.66, 0.33], every: 3, pushMult: 0.5,
      pushMove: { name: 'Push Back', type: 'pushBack', power: 1.1, tell: '🌀', tellText: 'Pushing you back (your next hit is weaker)' },
      scareMove: { name: 'The Repelling Spell', type: 'scare', power: 0.8, stunGauge: -100, tell: '😨', tellText: 'Something terrible is coming (Defend!)' } },
  },

  // ---------- v1.45 (plans/MQ2.md, Main Quest 2): Iron-Jaw Brask and his two House Bruisers, in the High Snows ----------
  // Hired by a rival house (left unnamed) to carry off the Iron House's old box. Quest-only, one time.
  // Escorted: while any House Bruiser stands, Brask takes x`takenMult` damage. Beat them first, then he's open.
  // Names Jesus's; numbers (for Melee ~33, a step past the store's guardian) and lines PLACEHOLDERS.
  brask: {
    name: 'Iron-Jaw Brask', emoji: '🦾', size: 150, sprite: 'brask', mapSprite: 'brask_map',
    maxHp: 394, atk: 15, def: 7.5, spd: 10, resolve: 0.5, noCharm: true, questOnly: true, ownLevel: true, level: 23,   // v1.75 (plans/LEVELS_1.md): was level 33, HP 520 / ATK 19 / DEF 10
    xp: 750, coins: 220, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'braskStart' },
    moves: [
      { name: 'Iron Jaw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Headbutt', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'escorted', guards: 'houseBruiser', takenMult: 0.3 },
  },
  houseBruiser: {
    name: 'House Bruiser', emoji: '👊', size: 120, sprite: 'bruiser', mapSprite: 'bruiser_map',
    maxHp: 127, atk: 12.5, def: 6, spd: 11, resolve: 0.5, noCharm: true, questOnly: true, ownLevel: true, level: 21,   // v1.75 (plans/LEVELS_1.md): was level 31, HP 170 / ATK 16 / DEF 8
    xp: 140, coins: 40, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Knuckles', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shoulder Charge', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },

  // ---------- v1.47 (plans/MQ3.md MQ3-B, Main Quest 3): The Ridge Keeper, in front of the lookout hut on Windy Ridge ----------
  // Elder-built, wood and iron (like the Shrine Keeper and the store's guardian). Quest-only, one time: gone for that life once beaten.
  // Rebuilds itself: every `every` of its moves it pulls loose wood back on and heals `healPct` of its max HP, unless something
  // with fire hit it since its last rebuild (a fire Skill, fire ammo or a fire dish): then the charred wood won't take. Weak to fire.
  // Name and trick Jesus's (2026-11-28); numbers (for Melee ~36, a step past Brask) and lines PLACEHOLDERS.
  ridgeKeeper: {
    name: 'The Ridge Keeper', emoji: '🪵', size: 200, sprite: 'ridgekeeper', mapSprite: 'ridgekeeper_map',
    maxHp: 431, atk: 16, def: 8.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 25,   // v1.75 (plans/LEVELS_1.md): was level 35, HP 560 / ATK 20 / DEF 11
    xp: 800, coins: 240, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'ridgeKeeperStart', win: 'ridgeKeeperWin' },
    moves: [
      { name: 'Ironbound Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Beam Swing', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'rebuild', every: 4, healPct: 0.18,
      rebuildMove: { name: 'Pulls Its Wood Back On', type: 'rebuild', tell: '🪵', tellText: 'About to rebuild itself (hit it with fire first!)' } },
  },

  // ---------- v1.49 (plans/MQ4.md MQ4-B): the Leftover King, the castle family's proud old head. He duels you for the portrait. ----------
  // Calls the family: every `summon.every` of his moves a relative joins (at most `summon.max`). While any relative stands, he
  // catches his breath: heals `healPct` of his max HP at the start of each of his turns. Quest-only, one time (gone for that life:
  // the quest moves on). Name Jesus's; numbers (a step past the Ridge Keeper, Lv 35: 560 / 20 / 11) and lines PLACEHOLDERS.
  leftoverKing: {
    name: 'The Leftover King', emoji: '👑', size: 160, sprite: 'leftoverking', mapSprite: 'leftoverking_map',
    maxHp: 471, atk: 17, def: 8.5, spd: 10, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 28,   // v1.75 (plans/LEVELS_1.md): was level 38, HP 600 / ATK 21 / DEF 11
    xp: 900, coins: 0, boss: false, weak: 'frost', resists: [],
    say: { start: 'kingStart', win: 'kingWin' },
    moves: [
      { name: 'Old Sword', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'A Royal Swipe', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    summon: { every: 3, max: 2, minion: 'leftoverCousin', line: 'kingCalls',
      move: { name: 'Calls the Family', type: 'summon', tell: '👪', tellText: 'Calling the family' } },
    signature: { id: 'familyRest', healPct: 0.04 },
  },
  // A relative the King calls in (stand-in name). Weak; clear them fast or the King keeps healing.
  leftoverCousin: {
    name: 'A Cousin', emoji: '🧑', size: 95, sprite: 'leftovercousin', mapSprite: 'leftovercousin_map',
    maxHp: 53, atk: 9.5, def: 3, spd: 11, resolve: 0.2, noCharm: true, questOnly: true, ownLevel: true, level: 24, minion: true,   // v1.75 (plans/LEVELS_1.md): was level 34, HP 70 / ATK 12 / DEF 4
    xp: 60, coins: 0, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Ladle', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Family Grudge', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },

  // ---------- v1.50 (plans/MQ5.md MQ5-A): the Teacher, the elders' practice-hall guardian (wood and iron). ----------
  // Lesson: you can beat it down with anything, but below `below` (its last 10%) of its HP only magic hurts it (data kind 'magic', MQ5-B:
  // Ember). One time (gone for that life: bossOnce in data/raid.js). Name Jesus's; numbers (a step past the Leftover King,
  // Lv 38: 600 / 21 / 11) and lines PLACEHOLDERS.
  teacher: {
    name: 'The Teacher', emoji: '🪵', size: 200, sprite: 'teacher', mapSprite: 'teacher_map',
    maxHp: 510, atk: 18, def: 9.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, ownLevel: true, level: 31,   // v1.75 (plans/LEVELS_1.md): was level 41, HP 640 / ATK 22 / DEF 12
    xp: 1000, coins: 0, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'teacherStart', win: 'teacherWin' },
    moves: [
      { name: 'Ruler Rap', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'A Stern Correction', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'lesson', below: 0.1 },
  },

  // ---------- v1.53 (plans/MQ6.md MQ6-B): the Lamp Crab, nested in Lamp Rock's lamp room, on the piece ----------
  // Hoards the light: every `every` of its moves it soaks up the lamp's glare and glows; while it glows, hits do x`takenMult`.
  // Draw (Main Quest 6's spell) pulls the glow off; then Ember or a big hit. Quest-only, one time (the quest moves on).
  // Name Jesus's; numbers (a step past the Teacher, Lv 41: 640 / 22 / 12) and lines PLACEHOLDERS.
  lampCrab: {
    name: 'The Lamp Crab', emoji: '🦀', size: 190, sprite: 'lampcrab', mapSprite: 'lampcrab_map',
    maxHp: 550, atk: 19, def: 10.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 34,   // v1.75 (plans/LEVELS_1.md): was level 44, HP 680 / ATK 23 / DEF 13
    xp: 1100, coins: 0, boss: false, weak: 'acid', resists: ['fire'],
    say: { start: 'lampCrabStart', win: 'lampCrabWin' },
    moves: [
      { name: 'Pincer', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shell Slam', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'glare', every: 3, takenMult: 0.25,
      move: { name: 'Soaks Up the Light', type: 'glare', tell: '💡', tellText: 'Glowing with the lamp\'s light (Draw it off!)' } },
  },

  // ---------- v1.54-v1.55 (plans/MQ7.md): the elders' guards under Ledgerwick's stone tower (Main Quest 7). Stand-in names ----------
  // Tower Warder: in groups of 2-3. Every `every` of its moves it casts Ward on ANOTHER warder (one that isn't warded yet):
  // that one takes x`takenMult` damage for `turns` of its own moves, or until Draw pulls the ward off. Alone, it can't ward.
  // Numbers (a step past the Store Sentry, Lv 30: 120 / 15 / 9, sized for Melee ~48) and lines PLACEHOLDERS.
  towerWarder: {
    name: 'Tower Warder', emoji: '🪄', size: 112, sprite: 'towerwarder', mapSprite: 'towerwarder_map',
    maxHp: 190, atk: 23, def: 13, spd: 10, resolve: 0.5, noCharm: true,
    xp: 220, coins: 50, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Rod Jab', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Ironbound Bash', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'wardOthers', every: 3, takenMult: 0.3, turns: 3,
      move: { name: 'Casts Ward', type: 'wardAlly', tell: '✨', tellText: 'Casting Ward on another guard (Draw it off!)' } },
  },
  // Tower Heavy: spends 2 moves winding up (shown), then a huge hit. Push delays it (its turn bar drops back);
  // Defend it for a Perfect Block counter. Numbers PLACEHOLDERS.
  towerHeavy: {
    name: 'Tower Heavy', emoji: '🔨', size: 140, sprite: 'towerheavy', mapSprite: 'towerheavy_map',
    maxHp: 280, atk: 25, def: 12, spd: 8, resolve: 0.5, noCharm: true,
    xp: 300, coins: 70, boss: false, weak: 'fire', resists: ['frost'],
    moves: [
      { name: 'Maul Swing', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shoulder Charge', type: 'attack', power: 1.3, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    say: { counter: 'bigCounter' },
    signature: { id: 'charge', every: 4, windUps: 2,
      windMove: { name: 'Winds Up', type: 'windUp', tell: '🔨', tellText: 'Winding up a huge hit (Push delays it, Defend blocks it)' },
      hitMove: { name: 'The Big Maul', type: 'chargeHit', power: 3.0, counterMult: 2, tell: '🔨', tellText: 'THE BIG MAUL (Defend!)' } },
  },
  // The tower's guardian: a final exam, one trick from each earlier guardian, one phase at a time.
  // Phase 1 (from the start): the PUSH-BACK every `every` moves (your next hit does half, like the store's guardian).
  // Phase 2 (below stages[0]): REBUILDS itself every `every` moves unless fire hit it since its last rebuild (like the Ridge Keeper).
  // Phase 3 (below stages[1]): ONLY MAGIC hurts it (like the Teacher). Phases never go back, even after a rebuild.
  // One-time fight (stays beaten for that life), no rare drop, no rematch. Numbers (a step past the Lamp Crab, Lv 44) and lines PLACEHOLDERS.
  towerGuardian: {
    name: 'The Tower\'s Guardian', emoji: '🗿', size: 210, sprite: 'towerguardian', mapSprite: 'towerguardian_map',
    maxHp: 625, atk: 21, def: 11.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, ownLevel: true, level: 38,   // v1.75 (plans/LEVELS_1.md): was level 48, HP 760 / ATK 25 / DEF 14
    xp: 1300, coins: 300, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'towerGuardianStart', win: 'towerGuardianWin', counter: 'bigCounter' },
    moves: [
      { name: 'Iron Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Beam Swing', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'exam', stages: [0.6, 0.15], every: 3, healPct: 0.15,
      pushMove: { name: 'Push Back', type: 'pushBack', power: 1.1, tell: '🌀', tellText: 'Pushing you back (your next hit is weaker)' },
      rebuildMove: { name: 'Pulls Its Wood Back On', type: 'rebuild', tell: '🪵', tellText: 'About to rebuild itself (hit it with fire first!)' } },
  },

  // ---------- v1.59 (plans/MQ8.md MQ8-B): The Far Isle's cave (Main Quest 8). Stand-in name for the guardian; numbers PLACEHOLDER ----------
  // The cave's guardian: elder-built, at the cave mouth, left to warn people off. Every `every` of its moves it casts Ward on
  // ITSELF (takes x`takenMult` for `turns` of its moves); Draw pulls it off, then hit hard. One-time fight (gone for that life).
  caveGuardian: {
    name: 'The Cave\'s Guardian', emoji: '🛡️', size: 200, sprite: 'caveguardian', mapSprite: 'caveguardian_map',
    maxHp: 679, atk: 22, def: 11.5, spd: 9, resolve: 0.5, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 40,   // v1.75 (plans/LEVELS_1.md): was level 50, HP 820 / ATK 26 / DEF 14
    xp: 1400, coins: 320, boss: false, weak: 'fire', resists: ['frost'],
    say: { start: 'caveGuardianStart', win: 'caveGuardianWin', counter: 'bigCounter' },
    moves: [
      { name: 'Iron Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Beam Sweep', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'selfWard', every: 3, takenMult: 0.2, turns: 3,
      move: { name: 'Wards Itself', type: 'wardSelf', tell: '✨', tellText: 'Casting Ward on itself (Draw it off!)' } },
  },
  // Her (the dragon; nobody knows her name yet, so the fight calls her "The Dragon"). Jesus's picks (2026-12-06):
  // 3 phases: 1 big swipes and tail swings (playing rough, not trying to kill); 2 below stages[0] she gets excited and the
  // fire comes (Fire Breath every `fireEvery`); 3 below stages[1] a full fit (Fire Burst every `burstEvery`, Defend!).
  // Her last fit: at `floor` of her HP your hits stop mattering; her next move is one huge burst (Defend!); survive it and
  // she collapses into her own fire: the fight ends (you don't land the last blow). Her look: Jesus's sheet. Numbers PLACEHOLDER.
  herDragon: {
    name: 'The Dragon', emoji: '🐉', size: 260, sprite: 'herfight', mapSprite: 'herfight_map',
    maxHp: 1251, atk: 23, def: 12.5, spd: 10, resolve: 0.6, noCharm: true, noFlee: true, miniBoss: true, questOnly: true, ownLevel: true, level: 42,   // v1.75 (plans/LEVELS_1.md): was level 52, HP 1500 / ATK 27 / DEF 15
    xp: 2000, coins: 0, boss: false, weak: null, resists: ['fire'],
    winTitle: 'SHE FALLS', say: { start: 'herStart', win: 'herWin', counter: 'bigCounter' }, music: 'dragon', startSfx: 'roar',   // (v1.63) her own song and a roar as it starts (placeholders)
    moves: [
      { name: 'Big Swipe', type: 'attack', power: 1.1, tell: '⚔️', tellText: 'Swiping', weight: 5 },
      { name: 'Tail Swing', type: 'attack', power: 1.6, tell: '💥', tellText: 'Tail swing (heavy)', weight: 2 },
    ],
    signature: { id: 'fit', stages: [0.66, 0.33], floor: 0.1, fireEvery: 3, burstEvery: 2,
      fireMove: { name: 'Fire Breath', type: 'attack', power: 2.0, counterMult: 1.5, tell: '🔥', tellText: 'FIRE (Defend!)' },
      burstMove: { name: 'Fire Burst', type: 'attack', power: 2.5, counterMult: 1.5, tell: '🔥', tellText: 'FIRE BURST (Defend!)' },
      lastMove: { name: 'Her Last Fit', type: 'lastFit', power: 3.4, tell: '🔥', tellText: 'HER LAST FIT (Defend!)' } },
  },

  // ---------- The Causeway Serpent (v1.39, archive/plans-done/OT.md OT-B; Jesus 2026-11-26/27) ----------
  // A plain swamp monster (no paperwork jokes) in the deep channel where the old causeway crosses at the Marsh's east edge.
  // Beat it once and the road east opens for that life. About the Senior Partner's strength (Melee ~18).
  // Sinks and strikes: every few moves it sinks (can't be hit), then bursts up with a big strike: Defend it (Perfect Block,
  // and it's stunned and wide open). A thrown dish while it's under forces it up early (no strike). Sinks more often each phase.
  // Rematch free, 20 minutes of play after each win (data/region_marsh.js lair). Name Jesus's; numbers and lines PLACEHOLDERS.
  causewaySerpent: {
    name: 'The Causeway Serpent', emoji: '🐍', size: 170, sprite: 'serpent', mapSprite: 'serpent_map',
    maxHp: 300, atk: 13, def: 7, spd: 12, resolve: 0.5, noCharm: true, level: 18,
    xp: 450, coins: 200, boss: true, weak: 'frost', resists: ['poison'],
    winTitle: 'SERPENT DEFEATED', say: { start: 'serpentStart', win: 'serpentWin', lose: 'serpentLose', phase: 'serpentPhase', flee: 'serpentFlee' },
    moves: [
      { name: 'Snapping Bite', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Tail Lash', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    bossRules: {
      phases: [
        { name: 'The Causeway', below: 1.00 },
        { name: 'Deep Water', below: 0.66 },
        { name: 'Thrashing', below: 0.33 },
      ],
    },
    signature: { id: 'vanish', everyByPhase: [4, 3, 2], openMult: 1.6, surfaceOnDish: true, icon: '🌊',
      lines: { vanish: 'serpentSink', gone: 'serpentGone', stunned: 'serpentStunned', surface: 'serpentSurface' },
      vanishMove: { name: 'Sinks', type: 'vanish', tell: '🌊', tellText: 'Under the water... (Defend!)' },
      pounceMove: { name: 'Bursts Up', type: 'pounce', power: 2.6, tell: '💥', tellText: 'BURSTS UP (Defend!)' } },
  },

  // ---------- The Bog Notary (Melee ~22; v1.38: his office is open, first fight free) ----------
  // A giant toad in his office in the Soggy Marsh's east end (the old W3 plan).
  // Phase 1 Intake: every `every` of his turns STAMP: a hit that stuns you (your turn bar drops to `stunGauge`).
  // Phase 2 Motions: every `every` turns a hit that bans the action you used last, for `turns` of your turns.
  // Phase 3 Final Judgement: every `every` turns a huge croak. Defend it (Perfect Block) to counter x`counterMult`.
  bogNotary: {
    name: 'The Bog Notary', emoji: '🐸', hat: '🎩', size: 160, sprite: 'npc_notary', mapSprite: 'npc_notary_map',
    maxHp: 340, atk: 13, def: 8, spd: 10, resolve: 0.50, noCharm: true, level: 22,
    xp: 600, coins: 300, boss: true, weak: 'frost', resists: ['poison'],
    winTitle: 'NOTARY DEFEATED', say: { start: 'notaryStart', win: 'notaryWin', lose: 'notaryLose', phase: 'notaryPhase', flee: 'notaryFlee' },
    moves: [
      { name: 'Tongue Lash', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Belly Flop', type: 'attack', power: 1.7, tell: '💥', tellText: 'Heavy hit', weight: 2 },
      { name: 'Puff Up', type: 'buff', stat: 'def', mult: 1.4, turns: 2, label: 'Puffed up', tell: '🛡️', tellText: 'Raising DEF', weight: 1 },
    ],
    bossRules: {
      phases: [
        { name: 'Intake', below: 1.00 },
        { name: 'Motions', below: 0.66 },
        { name: 'Final Judgement', below: 0.33 },
      ],
      phaseMoves: [
        { phase: 0, every: 4, move: { name: 'STAMP', type: 'stampYou', power: 0.9, stunGauge: -100, tell: '🔨', tellText: 'About to STAMP you' } },
        { phase: 1, every: 3, move: { name: 'Motion to Dismiss', type: 'ban', pick: 'last', power: 0.6, turns: 2, tell: '📜', tellText: 'Filing a motion against your last move' } },
        { phase: 2, every: 3, move: { name: 'FINAL JUDGEMENT', type: 'attack', power: 2.6, counterMult: 2, tell: '⚖️', tellText: 'FINAL JUDGEMENT (Defend!)' } },
      ],
    },
  },

  // ---------- The Grumble Caves (v1.80, plans/CAVES_SMITHING.md + plans/CAVES_DRAFTS.md, Jesus 2026-12-08). Numbers PLACEHOLDER ----------
  // The floors multiply these (data/region_tunnels.js etc.). No move hints in fights: tells stay in the data but never show (v1.79).
  // Upper Tunnels (Melee 20-30). Pebble Imps come in 2-3; each one still standing makes the others hit harder.
  pebbleImp: {
    name: 'Pebble Imp', emoji: '🪨', size: 70, row: 'front', sprite: 'pebbleimp', mapSprite: 'pebbleimp_map',
    maxHp: 30, atk: 9, def: 3, spd: 14, resolve: 0.1,
    xp: 55, coins: 12, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Pebble Toss', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Rock Headbutt', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'pack', per: 0.12 },
  },
  // Shift Mole: digs in for a turn (can't be hit), then pops up hard. Defend the pop-up: it's stunned and open.
  shiftMole: {
    name: 'Shift Mole', emoji: '🦫', size: 96, row: 'back', sprite: 'shiftmole', mapSprite: 'shiftmole_map',
    maxHp: 70, atk: 11, def: 5, spd: 10, resolve: 0.2,
    xp: 110, coins: 24, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Claw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Pickaxe Swing', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'vanish', every: 3, everyLow: 2, lowBelow: 0.5, openMult: 1.6, icon: '🕳️',
      lines: { vanish: 'moleDig', stunned: 'moleStunned' },
      vanishMove: { name: 'Digs In', type: 'vanish', tell: '🕳️', tellText: 'Digging in' },
      pounceMove: { name: 'Pops Up', type: 'pounce', power: 1.9, tell: '💥', tellText: 'Pops up' } },
  },
  // Rockslide Crab: its shell takes half damage until a guard-break or a Perfect Block cracks it.
  rockslideCrab: {
    name: 'Rockslide Crab', emoji: '🦀', size: 120, row: 'front', sprite: 'rockslidecrab', mapSprite: 'rockslidecrab_map',
    maxHp: 100, atk: 12, def: 8, spd: 8, resolve: 0.3,
    xp: 140, coins: 30, boss: false, weak: 'acid', resists: ['fire'],
    moves: [
      { name: 'Pinch', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Rockslide', type: 'attack', power: 1.6, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'shell', takenMult: 0.5, crackOn: 'guard' },
  },
  // Foreman Flint (mid boss, the top chamber of the Upper Tunnels; a lair). A rock golem in a hard hat.
  // Phase 1: cave-in slams (a big move with a wind-up: Defend in time). Phase 2: calls 2 Shift Moles; while one is dug in,
  // he heals a little each turn. Phase 3: hardens (DEF up) every turn unless you guard-break him (strips it back to nothing).
  foremanFlint: {
    name: 'Foreman Flint', emoji: '🗿', hat: '⛑️', size: 180, sprite: 'flint', mapSprite: 'flint_map',
    maxHp: 560, atk: 18, def: 10, spd: 10, resolve: 0.5, noCharm: true, level: 30,
    xp: 900, coins: 400, boss: true, weak: 'acid', resists: ['poison'],
    winTitle: 'FOREMAN DOWN', say: { start: 'flintStart', win: 'flintWin', lose: 'flintLose', phase: 'flintPhase', flee: 'flintFlee' },
    moves: [
      { name: 'Hammer Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Shoulder Charge', type: 'attack', power: 1.4, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    bossRules: {
      phases: [
        { name: 'Cave-In', below: 1.00 },
        { name: 'Overtime', below: 0.66 },
        { name: 'Hard Hat', below: 0.33 },
      ],
      associates: { phase: 1, foes: ['shiftMole', 'shiftMole'] },
      phaseMoves: [
        { phase: 0, every: 3, move: { name: 'Cave-In', type: 'attack', power: 2.0, slam: true, tell: '💥', tellText: 'Cave-in' } },
        { phase: 2, every: 4, move: { name: 'Cave-In', type: 'attack', power: 2.0, slam: true, tell: '💥', tellText: 'Cave-in' } },
      ],
    },
    signature: { id: 'foreman', moleHeal: 0.03, hardenFrom: 2, hardenPer: 0.12, hardenMax: 6 },
  },
  // Deep Workings (Melee 40-52, after the dragon).
  // Gold Gremlin: snatches coins when it hits you; beat it to get them back.
  goldGremlin: {
    name: 'Gold Gremlin', emoji: '👺', size: 84, row: 'front', sprite: 'goldgremlin', mapSprite: 'goldgremlin_map',
    maxHp: 60, atk: 12, def: 4, spd: 16, resolve: 0.1,
    xp: 170, coins: 40, boss: false, weak: 'frost', resists: [],
    moves: [
      { name: 'Scratch', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 3 },
      { name: 'Snatch', type: 'grab', power: 0.8, steal: 0.06, line: 'gremlinGrab', tell: '🪙', tellText: 'Eyeing your coins', weight: 3 },
      { name: 'Gold Rush', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },
  // Lamp Moth: its hits dim you: your ATK drops a little each time (a few turns).
  lampMoth: {
    name: 'Lamp Moth', emoji: '🦋', size: 80, row: 'back', sprite: 'lampmoth', mapSprite: 'lampmoth_map',
    maxHp: 50, atk: 12, def: 3, spd: 17, resolve: 0.1,
    xp: 160, coins: 34, boss: false, weak: 'fire', resists: [],
    moves: [
      { name: 'Dust Wing', type: 'attack', power: 1.0, dim: true, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Blinding Flutter', type: 'attack', power: 1.4, dim: true, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },
  // Coal Golem: its hits burn (you lose a little HP each of your turns for a few turns).
  coalGolem: {
    name: 'Coal Golem', emoji: '🪨', size: 130, row: 'front', sprite: 'coalgolem', mapSprite: 'coalgolem_map',
    maxHp: 100, atk: 13, def: 7, spd: 9, resolve: 0.3,
    xp: 210, coins: 44, boss: false, weak: 'frost', resists: ['fire'],
    moves: [
      { name: 'Hot Fist', type: 'attack', power: 1.0, burnYou: true, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Ember Slam', type: 'attack', power: 1.6, burnYou: true, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },
  // The Bottom (Melee 55-65).
  // Deepstone Sentinel: shell takes half damage until a guard-break or Perfect Block (tougher than the crab).
  deepstoneSentinel: {
    name: 'Deepstone Sentinel', emoji: '🗿', size: 140, row: 'front', sprite: 'sentinel', mapSprite: 'sentinel_map',
    maxHp: 120, atk: 14, def: 10, spd: 8, resolve: 0.4,
    xp: 260, coins: 52, boss: false, weak: 'acid', resists: ['fire', 'frost'],
    moves: [
      { name: 'Stone Fist', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Crushing Blow', type: 'attack', power: 1.7, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    signature: { id: 'shell', takenMult: 0.4, crackOn: 'guard', lines: { cracked: 'sentinelCracked', tough: 'sentinelTough' } },
  },
  // Grumblite Slug: slow; its slime poisons.
  grumbliteSlug: {
    name: 'Grumblite Slug', emoji: '🐌', size: 110, row: 'front', sprite: 'grumbslug', mapSprite: 'grumbslug_map',
    maxHp: 95, atk: 13, def: 6, spd: 6, resolve: 0.3,
    xp: 240, coins: 48, boss: false, weak: 'fire', resists: ['poison'],
    moves: [
      { name: 'Slime', type: 'attack', power: 0.9, poison: 2, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Grumbling Crush', type: 'attack', power: 1.5, poison: 1, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
  },
  // The Old Sleeper (last boss, the Bottom; a lair). A huge rock beast made of the deep ore itself, woken by the digging.
  // Phase 1 drowsy: slow, very heavy hits with long wind-ups. Phase 2 awake: faster, shakes rocks loose from the ceiling (Defend in time).
  // Phase 3 cracked open: its ore core shows: it takes extra damage, but hits harder.
  oldSleeper: {
    name: 'The Old Sleeper', emoji: '🗻', size: 230, sprite: 'sleeper', mapSprite: 'sleeper_map',
    maxHp: 1400, atk: 26, def: 14, spd: 7, resolve: 0.6, noCharm: true, level: 60,
    xp: 2500, coins: 1200, boss: true, weak: 'acid', resists: ['poison', 'frost'],
    winTitle: 'BACK TO SLEEP', say: { start: 'sleeperStart', win: 'sleeperWin', lose: 'sleeperLose', phase: 'sleeperPhase', flee: 'sleeperFlee' },
    moves: [
      { name: 'Heavy Paw', type: 'attack', power: 1.0, tell: '⚔️', tellText: 'Attack', weight: 5 },
      { name: 'Rolling Crush', type: 'attack', power: 1.5, tell: '💥', tellText: 'Heavy hit', weight: 2 },
    ],
    bossRules: {
      phases: [
        { name: 'Drowsy', below: 1.00 },
        { name: 'Awake', below: 0.66 },
        { name: 'Cracked Open', below: 0.33 },
      ],
      phaseMoves: [
        { phase: 0, every: 3, move: { name: 'Big Yawn Slam', type: 'attack', power: 2.4, slam: true, tell: '💥', tellText: 'Slam' } },
        { phase: 1, every: 3, move: { name: 'Rockfall', type: 'attack', power: 2.0, slam: true, tell: '💥', tellText: 'Rockfall' } },
        { phase: 2, every: 2, move: { name: 'Core Burst', type: 'attack', power: 2.2, slam: true, tell: '💥', tellText: 'Core burst' } },
      ],
    },
    signature: { id: 'sleeper', awakeSpd: 1.5, crackedTaken: 1.5, crackedAtk: 1.3 },
  },
};
