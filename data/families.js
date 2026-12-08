// ============================================================
// FAMILIES — Combat feel pass part 1 (v1.68, archive/plans-done/COMBAT_FEEL_1.md + COMBAT_FEEL_1_lines.md,
// all approved by Jesus 2026-12-07): feints, enemy families (a line at the start of a fight and at
// low health, plus one low-health change), and Feed to befriend (each animal's favourite dish).
// Rules: src/scenes/BattleScene.js (search "v1.68"). Loaded after data/narrator.js (it adds lines there).
// ============================================================
window.FUP = window.FUP || {};

FUP.families = {
  lowHpAt: 0.25,        // low health = this share of max HP or less
  wildChance: 0.33,     // GOES WILD: a move that isn't its big move becomes one this often (about twice as many big moves)
  helpOnce: true,       // CALLS FOR HELP: once per fight, one more of the same enemy joins
  feintChance: 0.25,    // 1 in 4 big moves is a feint (the full wind-up, then no swing)
  angryTurns: 3,        // Feed, wrong dish: it hits harder (balance.enrageAtkBonus) for this many of its turns

  // Feints: the 12 bosses + four big animals (Jesus). They only feint big moves (the Frost Wolverine has none yet).
  feinters: ['godfather', 'guardian', 'seniorPartner', 'bogNotary', 'causewaySerpent', 'storeWarden', 'brask', 'ridgeKeeper',
    'leftoverKing', 'teacher', 'lampCrab', 'towerGuardian', 'mossBear', 'ashWolf', 'frostWolverine', 'highlandEagle'],
  feintLines: ['The {enemy} was faking. You flinched anyway.',
    'The {enemy} pretends to swing. You believed it. Of course you did.',
    'Nothing happens. The {enemy} just wanted to see you jump.'],

  // lowHp: 'help' (calls for help) | 'wild' (goes wild) | 'beg' (skips its next attack; Charm chance x2 for the rest of the fight)
  groups: {
    small: { members: ['squirrel', 'pigeon', 'hedgehog', 'ruinRat', 'cellarRat', 'cliffShrike', 'cragLizard', 'towerCrow', 'cliffGull', 'goldMagpie', 'caveBat', 'ridgeGoat', 'scorchLizard'],
      lowHp: 'help',
      start: ['The {enemy} looks at you like you owe it something.', 'The {enemy} puffs itself up. Still smaller than your ego.'],
      low: ['The {enemy} lets out a shriek. Somewhere nearby, a relative answers.'] },
    beasts: { members: ['frostWolverine', 'highlandEagle', 'mossBear', 'ashWolf'],
      lowHp: 'wild',
      start: ['The {enemy} sizes you up and finds you edible.', 'The {enemy} doesn\'t growl. It doesn\'t need to.'],
      low: ['The {enemy} stops pacing and starts meaning it.'] },
    sea: { members: ['rubbleCrab', 'rockCrab', 'poolLurker'],
      lowHp: 'wild',
      start: ['The {enemy} clicks at you. It isn\'t a compliment.', 'The {enemy} smells of low tide and bad intentions.'],
      low: ['The {enemy} snaps at everything, including the air.'] },
    office: { members: ['moldAccountant', 'mosquitoIntern', 'leechLawyer', 'filingFrog', 'paralegalNewt', 'redTapeEel'],
      lowHp: 'beg',
      start: ['{enemy}: "This meeting could have been a beating."', '{enemy}: "I\'ll need that in writing. Preferably your will."'],
      low: ['{enemy}: "Can we circle back on the hitting? I have a family. Allegedly."'] },
    fungi: { members: ['strayShroom', 'sporeBouncer', 'tumbleburr'],
      lowHp: 'wild',
      start: ['The {enemy} wobbles in a way that feels personal.', 'The {enemy} gives off a smell. Possibly on purpose.'],
      low: ['The {enemy} starts flailing. Gardening was never this personal.'] },
    goblins: { members: ['goblin', 'debtRunner', 'scrapGoblin'],
      lowHp: 'help',
      start: ['{enemy}: "You owe us. We don\'t know what yet, but you owe us."', '{enemy}: "Empty your pockets. Slowly. Then faster."'],
      low: ['{enemy}: "LADS! Bring the other lads!"'] },
    guards: { members: ['storeSentry', 'storeSpear', 'towerWarder', 'towerHeavy', 'hollowArmour'],
      lowHp: 'wild',
      start: ['The {enemy} turns to you with the patience of something that has stood still for years.', 'The {enemy} creaks. That was the warning.'],
      low: ['The {enemy} stops guarding and starts swinging.'] },
    people: { members: ['houseBruiser', 'leftoverCousin'],
      lowHp: 'beg',
      start: ['{enemy}: "Nothing personal. Actually, a bit personal."', '{enemy}: "You don\'t look like much." Fair.'],
      low: ['{enemy}: "Alright, alright! Truce? Truce. Please say truce."'] },
  },

  // (v1.72, plans/RIZZ_1.md, approved 2026-12-07) TEMPERAMENTS: one per family. odds = added to your Charm chance.
  // win / fail = the narrator's line for a Charm that works / fails. Names, odds and lines PLACEHOLDER (Jesus may change them).
  tempers: {
    small:  { name: 'Skittish',    odds: 0,     win: 'The {enemy} decides you\'re harmless. Correct.',          fail: 'The {enemy} flinches at your smile. Fair.' },
    beasts: { name: 'Proud',       odds: -0.10, win: 'The {enemy} lets you live. As a favour.',                  fail: 'The {enemy} looks straight through you.' },
    sea:    { name: 'Grumpy',      odds: -0.05, win: 'The {enemy} clicks off, slightly less annoyed.',           fail: 'The {enemy} wasn\'t in the mood. It never is.' },
    office: { name: 'Vain',        odds: 0.10,  win: 'Flattery works. The {enemy} leaves to tell everyone.',     fail: 'The {enemy} expected a better compliment.' },
    fungi:  { name: 'Shy',         odds: -0.05, win: 'The {enemy} blushes, somehow, and shuffles off.',          fail: 'The {enemy} hides under its own cap.' },
    goblins:{ name: 'Greedy',      odds: 0.05,  win: 'The {enemy} takes your compliment as payment.',            fail: 'The {enemy} wanted coins, not words.' },
    guards: { name: 'Stubborn',    odds: -0.10, win: 'The {enemy} stands down. Just this once.',                 fail: 'The {enemy} has heard better from a wall.' },
    people: { name: 'Sentimental', odds: 0.05,  win: 'The {enemy} gets misty and wanders off.',                  fail: 'The {enemy} sniffs. Not today.' },
  },

  // Feed to befriend (plain animals only): the dish (recipe name) that makes it leave like a successful Charm.
  feed: {
    squirrel: 'Roasted Grumpleberry', pigeon: 'Flatbread', hedgehog: 'Boiled Eggs', ruinRat: 'Farmhouse Cheese',
    cellarRat: 'Grumpleberry Pie', rubbleCrab: 'Salted Sardines', rockCrab: 'Sea Kale Broth', ridgeGoat: 'Sourapple Slaw',
    frostWolverine: 'Tuna Steak', highlandEagle: 'Grilled Trout', cliffShrike: 'Grilled Mudminnow', goldMagpie: 'Golden Minnow Fry',
    towerCrow: 'Egg Drop Soup', cliffGull: 'Herring Tart', cragLizard: 'Fried Glowcaps', scorchLizard: 'Dragon Fritters',
    caveBat: 'Grumbleplum Jam', poolLurker: 'Mackerel Skewer', mossBear: 'Honey-Glazed Carp',
  },

  // Which family an enemy key is in (or null)
  of(key) {
    for (const [id, g] of Object.entries(this.groups)) if (g.members.includes(key)) return Object.assign({ id }, g);
    return null;
  },
  canFeed(key) { return !!this.feed[key]; },
  isFavourite(key, dish) { return !!dish && !dish.burnt && !dish.practice && dish.name === this.feed[key]; },
};

// The lines go to the narrator (fam_<id>_start, fam_<id>_low, feint)
if (FUP.narrator) {
  for (const [id, g] of Object.entries(FUP.families.groups)) { FUP.narrator['fam_' + id + '_start'] = g.start; FUP.narrator['fam_' + id + '_low'] = g.low; }
  FUP.narrator.feint = FUP.families.feintLines;
  for (const [id, t] of Object.entries(FUP.families.tempers)) { FUP.narrator['temper_' + id + '_win'] = [t.win]; FUP.narrator['temper_' + id + '_fail'] = [t.fail]; }   // (v1.72)
}
