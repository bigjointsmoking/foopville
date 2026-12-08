// ============================================================
// PAPERWORK — the Quest Board Keeper's endless task board (v1.76, plans/PAPERWORK_1.md, Jesus 2026-12-08).
// One task at a time, forever. Finish it: paid on the spot, the next one arrives at once.
// Rules: src/systems/paperwork.js. Every number, name and line here is a PLACEHOLDER (GAME_DESIGN.md 21).
// ============================================================
window.FUP = window.FUP || {};

FUP.paperworkData = {
  // Task kinds. count = [fewest, most]; bigAt = this many or more pays bonusPoints extra; skill = XP goes here.
  kinds: {
    beat:   { verb: 'Beat',     count: [8, 15], bigAt: 12, skill: 'melee' },      // normal enemies, knocked out or Charmed (Jesus: Charms count)
    gather: { verb: 'Bring in', count: [5, 8],  bigAt: 7,  skill: 'gardening' },  // ground ingredients you pick up (Jesus: Common + Uncommon only)
    catch:  { verb: 'Catch',    count: [4, 8],  bigAt: 6,  skill: 'fishing' },    // any fish at or below your Fishing level (Jesus), from a visited place
    cook:   { verb: 'Cook',     count: [3, 5],  bigAt: 4,  skill: 'cooking' },    // recipes at or below your Cooking level, any stars (not secrets, not burnt)
  },
  beatLevelOver: 3,            // enemies from places whose level is at most your Melee + this
  gatherRarities: ['Common', 'Uncommon'],
  // Which place each fishing spot is in (only visited places count). The tutorial pond is left out.
  spotRegion: { pond: 'village', pier: 'docks', deep: 'docks', marsh: 'marsh', edgePond: 'edge', tollRiver: 'tollroad', darkPool: 'deepwoods',
    sunnyShallows: 'edge', oldWeir: 'tollroad', stillPool: 'deepwoods' },

  // Pay
  points: 10, bonusPoints: 5,
  xp: { base: 30, perLevel: 6 },          // 30 + 6 x your level in that skill
  streaks: [{ every: 50, mult: 10 }, { every: 10, mult: 3 }],   // checked in this order: the 50th pays x10, every other 10th x3
  skipCost: 15,                            // resets the streak; fewer points than this = one free skip per game day

  // The points shop ("Requisitions"). kind: hat / title / place / pack / ammoPouch / rare / ammo
  shop: [
    { id: 'clerk_visor', kind: 'hat',   price: 150, name: "Clerk's Visor",               emoji: '🧢', blurb: 'A hat. It does nothing. Like most clerks.' },
    { id: 'form_filler', kind: 'title', price: 100, name: 'Title: "Professional Form-Filler"', emoji: '🏷️', blurb: 'Shown after your name.' },
    { id: 'stamp_trophy', kind: 'place', price: 300, name: 'The Rubber Stamp of Approval', emoji: '📮', blurb: 'A trophy for your plot. Place it with 🔨 Build.' },
    { id: 'pack2',      kind: 'pack',      price: 400, slots: 2,  name: '+2 backpack slots',  emoji: '🎒', blurb: 'Once only.' },
    { id: 'ammoPouch',  kind: 'ammoPouch', price: 250, extra: 50, name: 'Bigger ammo pouch', emoji: '🪨', blurb: '+50 of each ammo you can carry. Once only.' },
    { id: 'rare',       kind: 'rare',      price: 40,  name: 'A Rare ingredient',  emoji: '✨', blurb: 'Random, from a place you have been.' },
    { id: 'ember20',    kind: 'ammo', ammo: 'ember_seed', n: 20, price: 25, name: '20 Ember Seeds', emoji: '🔥', blurb: 'Slingshot ammo.' },
    { id: 'lemon20',    kind: 'ammo', ammo: 'lemon_pip',  n: 20, price: 25, name: '20 Lemon Pips',  emoji: '🍋', blurb: 'Slingshot ammo.' },
  ],

  lines: {
    first: "Oh good, another volunteer. The paperwork never ends. That's the point.",
    done: "Filed. Don't get comfortable, there's more.",
    skip: 'Fine. Someone else can lose their weekend to it.',
    streak10: 'Ten in a row. Somebody frame that. Not me, I\'m busy.',
    // Requisitions (PLACEHOLDER wording, not in the plan's lines)
    bought: 'Requisition approved. Try not to lose it.',
    rare: "Here. One {item}. Don't ask where it came from.",
    full: 'No room for it. Empty your pockets first.',
    noRare: 'Nothing rare anywhere you have been. Go further.',
    broke: 'Not enough points.',
  },
};
