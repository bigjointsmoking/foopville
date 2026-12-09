// ============================================================
// FRIENDS — villager friendships (v1.77, plans/FRIENDS_1.md, Jesus 2026-12-08). Build 1: the 10 village regulars.
// Rules: src/systems/friends.js. Windows: src/scenes/VillagePanels.js (💛 Friends), src/friendsUi.js (the Friends page).
// Gifts: an ingredient / fish / crop id, or 'dish:<Recipe Name>' (any stars count).
// Rewards (`hearts`): coins, items {id: n}, ammo {id: n}, planks, dish {recipe, stars, n}, seeds (n of a crop you can grow),
//   bait {id: n}, paperwork (points), place (a plot decoration, data/place.js). shop: true = 5% off at their shop (heart 3).
// Favours (v1.81, plans/RIZZ_R2.md): `favour` = one reward (same kinds as `hearts`, plus special: Chef's Today's Special) + a thank-you line.
//   Rizz 12 (data/unlocks.js favours), friends at 1+ heart, one favour a game day in total.
// Perks (heart 5) are read where each thing already happens (src/systems/friends.js perk()).
// Every number, item, name and line here is a PLACEHOLDER (GAME_DESIGN.md 21) unless Jesus changed it.
// ============================================================
window.FUP = window.FUP || {};

FUP.friendData = {
  points: { talk: 10, loved: 60, liked: 30, other: 10, disliked: 0, quest: 40 },
  rizzXp: { talk: 5, other: 5, liked: 10, loved: 20, disliked: 0 },   // (v1.78) friendship trains Rizz (talk: once a day each)
  hearts: [150, 400, 800, 1400, 2200],     // points for hearts 1-5
  rizzPer: 0.01, rizzMax: 0.50,            // +1% points per Rizz level, up to +50%
  shopCut: 0.05,                           // heart 3 at a villager with a shop
  discountCap: 0.40,                       // Rizz + Rizz secrets + friendship together, at most
  greetChance: 0.5,                        // with 1+ hearts: how often their window opens with a friend greeting
  heartMarks: { full: '♥', empty: '♡' },

  people: {
    smith: {
      loved: ['dish:Ember Roast', 'dish:Inferno Fry-Up'],
      liked: ['dish:Roasted Chili', 'dish:Dragon Fritters', 'dish:Spicy Jerky', 'ember_pepper'],
      disliked: ['dish:Warm Milk', 'sea_kale'],
      hearts: { 2: { ammo: { pebble: 30 } }, 3: { shop: true }, 4: { place: 'fr_anvil' } },
      favour: { ammo: { pebble: 15 }, line: 'Pebbles. For the slingshot. Don\'t aim them at the forge.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'weaponCut', value: 0.10, text: 'Weapons 10% cheaper at the Blacksmith' },
      greet: ['You again. The anvil\'s starting to recognise your footsteps. So am I.',
        'Swing it like you mean it. You never do, but try.',
        'Sit if you like. Don\'t touch anything hot. Everything\'s hot.'],
    },
    shop: {
      loved: ['pearl', 'rusty_can'],
      liked: ['old_boot', 'sugar_lump', 'golden_minnow', 'dish:Honey Cake'],
      disliked: ['stale_bread', 'tear_jerk_onion'],
      hearts: { 2: { items: { pearl: 1 } }, 3: { shop: true }, 4: { place: 'fr_junkpile' } },
      favour: { items: { rock_salt: 3 }, line: 'Salt. Free. It\'s expired. Salt doesn\'t expire. Stop thinking about it.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'haggleExtra', value: 1, text: 'One more Haggle try after a failed one, every visit' },
      greet: ['My favourite customer. Don\'t tell the others. There are no others.',
        'I kept a box of your old receipts. I keep everything. Don\'t look in the back.',
        'Browse as long as you like. Buying is also allowed.'],
    },
    chef: {
      loved: ['dish:Royal Heartroot Roast', 'bog_truffle'],
      liked: ['heartroot', 'marsh_mint', 'dish:Grumpleberry Pie', 'dish:Farmhouse Cheese'],
      disliked: ['stale_bread', 'squirrel_jerky'],
      hearts: { 2: { dish: { recipe: 'Grumpleberry Pie', stars: 3, n: 2 } }, 3: { shop: true }, 4: { place: 'fr_pot' } },
      favour: { special: true, line: 'Today\'s special. On the house. Eat it somewhere I can\'t watch.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'burnCut', value: 0.05, text: '5% less burning, wherever you cook' },
      greet: ['You\'ve stopped burning water. I noticed. I\'m not proud. I\'m near proud.',
        'Taste this. No, don\'t tell me. Your face already did.',
        'A cook who listens. Rare. Like your steaks never are.'],
    },
    carpenter: {
      loved: ['dish:Hillwood Sap Cake', 'dish:Bark-Crust Pie'],
      liked: ['bark', 'plank', 'dish:Bark Stew', 'sap_of_regret'],
      disliked: ['spore_b_gone_moss', 'glowcap_mushroom'],
      hearts: { 2: { planks: 10 }, 3: { shop: true }, 4: { place: 'fr_birdhouse' } },
      favour: { planks: 5, line: 'Five planks. Measured. Cut. Don\'t build anything embarrassing.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'plankCut', value: 0.20, text: 'Planks 20% cheaper' },
      greet: ['Ah, my best customer. Mind the sawdust. Mind the planks. Mind, generally.',
        'Measure twice, cut once. You measure never. Still, you\'re improving.',
        'Built anything that stayed up lately? Me neither. Kidding. Mostly.'],
    },
    farmhand: {
      loved: ['dish:Farmhouse Cheese', 'dish:Sourapple Crumble'],
      liked: ['grumblegrain', 'meadow_hay', 'egg', 'milk'],
      disliked: ['squirrel_jerky', 'rusty_can'],
      hearts: { 2: { items: { egg: 5 } }, 3: { shop: true }, 4: { place: 'fr_scarecrow' } },
      favour: { items: { egg: 3 }, line: 'Eggs. The hens were grumpy about it. They\'re grumpy about everything.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'gardenXp', value: 0.10, text: '+10% Gardening XP' },
      greet: ['Morning. The crops asked after you. I told them to mind their own roots.',
        'You water like you mean it now. Took long enough.',
        'Pull up a bucket. That\'s the only seat out here.'],
    },
    seeds: {
      loved: ['dish:Honey Cake', 'dish:Grumbleplum Jam'],
      liked: ['grumpleberry', 'sugar_lump', 'sourapple', 'dish:Berry Skewer'],
      disliked: ['tear_jerk_onion', 'dragons_sneeze_chili'],
      hearts: { 2: { seeds: 5 }, 3: { shop: true }, 4: { place: 'fr_sunflower' } },
      favour: { seeds: 3, line: 'Seeds! Plant them. Talk to them. Don\'t tell them I gave them away.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'seedBack', value: 0.10, text: 'A seed back 10% more often' },
      greet: ['You came back! Most people only come back for seeds. You also want seeds, but still.',
        'Every seed\'s a little promise. Yours mostly promise weeds, but they\'re trying.',
        'Got your hands dirty yet today? Good. Seed sellers judge clean hands.'],
    },
    fishmonger: {
      loved: ['moon_carp', 'grudge_tuna'],
      liked: ['regret_snapper', 'gloomfin', 'dish:Grand Fish Pie', 'dish:Salted Sardines'],
      disliked: ['old_boot', 'rusty_can'],
      hearts: { 2: { bait: { cheese: 10 } }, 3: { shop: true }, 4: { place: 'fr_weathervane' } },
      favour: { bait: { cheese: 5 }, line: 'Cheese. For the fish. Don\'t eat it. I\'ve seen you look at it.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'fishBonus', value: 0.10, text: 'Gill pays 10% more for fish' },
      greet: ['Smell that? That\'s the sea. And me. Mostly me.',
        'The fish talk about you. Not nicely, but they talk.',
        'Pull up a crate. Not that one, that one\'s breathing.'],
    },
    quest: {
      loved: ['stamped_form', 'letter_opener'],
      liked: ['dish:Sour Lemon Tart', 'dish:Herring Tart', 'dish:Flatbread', 'dish:Glowcap Soup'],
      disliked: ['mudroot', 'mud_skipper'],
      hearts: { 2: { items: { stamped_form: 5 } }, 3: { paperwork: 25 }, 4: { place: 'fr_inbox' } },
      favour: { paperwork: 5, line: 'FIVE points! On the house! Don\'t tell the board!' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'boardPlus', value: 1, text: '+1 errand on the board' },
      greet: ['Ah! A FAMILIAR face! Finally someone who fills in the boxes.',
        'I\'ve started a file on you. It\'s thick. Mostly complaints from squirrels.',
        'The board missed you. I didn\'t. I\'m busy. But the board did.'],
    },
    oldtimer: {
      loved: ['dish:Heartroot Stew', 'dish:Warm Milk'],
      liked: ['dish:Egg Drop Soup', 'dish:Carp Stew', 'honey', 'grumbleplum'],
      disliked: ['dish:Inferno Fry-Up', 'dragons_sneeze_chili'],
      hearts: { 2: { items: { honey: 3 } }, 3: { items: { heartroot: 2 } }, 4: { place: 'fr_rocker' } },
      favour: { dish: { recipe: 'Warm Milk', stars: 1, n: 1 }, line: 'Kettle was on anyway. It\'s always on. Drink it while it\'s warm.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'comfort', value: 1, text: '+1 Comfort at home' },
      greet: ['There you are. Sit a while. My knees and I have stories, and only one of us complains.',
        'You remind me of someone. Can\'t think who. Someone who visited, I expect.',
        'Kettle\'s on. It\'s always on. I forget to take it off.'],
    },
    banker: {
      loved: ['golden_minnow', 'pearl'],
      liked: ['dish:Flatbread', 'dish:Boiled Eggs', 'dish:Salted Sardines', 'sugar_lump'],
      disliked: ['old_boot', 'rusty_can'],
      hearts: { 2: { coins: 150 }, 3: { coins: 400 }, 4: { place: 'fr_abacus' } },
      favour: { coins: 40, line: 'Forty coins. Logged as a loan. Column four. I\'ll forget it by Tuesday.' },   // (v1.81) Rizz 12 favour (PLACEHOLDER)
      perk: { key: 'fightCoins', value: 0.05, text: '+5% coins from fights' },
      greet: ['Ah. You. Your visits are now a regular entry. Column three. Under "pleasant".',
        'I counted the village\'s money twice today. Then I counted you. One. Correct.',
        'Friendship is like interest. Small, slow, and I keep an eye on it.'],
    },
  },

  // What each heart gives, for the Friends tab (filled in per person by the rules)
  ladder: { 1: 'New greetings, and they tell you a gift they love', 2: 'A present', 3: '5% off at their shop', 4: 'Their own plot decoration', 5: 'A perk' },

  lines: {
    loved: 'They light up. Nobody\'s looked at you like that before. Enjoy it.',
    liked: 'A real "oh, that\'s nice". Actual thanks. Write it down.',
    other: 'They take it politely. It\'ll be on a shelf by tonight.',
    disliked: 'They hand it straight back, the way you\'d return a wet sock. Noted.',
    already: 'One gift a day. Even generosity has paperwork.',
    reveal: '"{item}? I\'d never say no to that."',
    heart: '💛 {name}: {n} hearts!',
    collect: 'A present waits in the 💛 Friends tab.',
    full: 'No room for it. Empty your pockets and come back.',
    favourFull: 'No room for it. Make space and ask again. The favour keeps.',   // (v1.81) not used up
    favourUsed: 'One favour a day. You\'ve had yours. Greed is unattractive, even on you.',
    favourNone: 'Nothing to give today. Ask again tomorrow.',
  },
};
