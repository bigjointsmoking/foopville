// ============================================================
// VILLAGER HOMES + FREELOADERS (v1.70, Jesus 2026-12-07: archive/plans-done/BUILDING_PROPOSAL.md sections 5 and 6).
// HOMES: each villager has one problem at home. Fix it from the Restoration Board (🏠 Villager homes):
//   coins + planks + materials, a Building level, Building XP. Afterwards: new greetings, they visit
//   your Parlor, and once a day talking to them gives a small gift. No price changes.
// FREELOADERS: an animal kind you've befriended with Feed moves onto your plot. One of each kind.
//   Each day, each one has a 1 in 3 chance to leave a gift. Tap it: a line and a Shoo button.
// gift: { item } (backpack) | { mat } (materials pouch) | { ammo } | { seeds: n } (random seeds you can grow) |
//       { coins: [min, max] } | { forage: n } (random cheap Forest ingredients) | { line: true } (a story line, no item)
// Rules: src/systems/homes.js. PLACEHOLDER wording (greetings, stories and lines: for Jesus to approve; nothing here is lore).
// ============================================================
window.FUP = window.FUP || {};

FUP.homeFixData = {
  xpPerCoin: 0.25,   // Building XP = the coin cost x this (same as village repairs)
  homes: {
    carpenter: { name: 'Planksworth\'s roof', emoji: '🏚️', level: 6, cost: { coins: 2000, items: { plank: 10, nails: 2 } },
      problem: 'His own roof leaks. A carpenter\'s house is always the worst on the street: tradition.',
      gift: { mat: 'plank', n: 2 }, giftText: '2 planks',
      greet: ['Dry. Inside. My own house. I keep checking the ceiling like it owes me money.', 'Don\'t tell anyone you fixed it. I have a reputation for leaking.', 'Take some planks. Offcuts. I measured them twice and cut them wrong once.'] },
    seeds: { name: 'Pip\'s shutters', emoji: '🪟', level: 8, cost: { coins: 3000, items: { plank: 12, nails: 3 } },
      problem: 'The shutters don\'t shut. The wind sorts his seeds for him. Badly.',
      gift: { seeds: 2 }, giftText: '2 random seeds',
      greet: ['The seeds stay where I put them now. Unsettling. I liked the surprise.', 'Here. Two seeds. The wind used to give them away for free. Now I have to.', 'Shutters that shut. Next you\'ll want a door that locks.'] },
    farmhand: { name: 'Hollis\'s porch', emoji: '🪑', level: 10, cost: { coins: 4000, items: { plank: 15, nails: 3 } },
      problem: 'No porch. Hollis sits on a rock and calls it a porch.',
      gift: { item: 'meadow_hay', n: 3 }, giftText: '3 Meadow Hay',
      greet: ['A real porch. The rock is jealous. I visit it on Sundays.', 'I sit here so the scarecrows can see I\'ve gone up in the world.', 'Hay. For your animals. Or for sitting on. I\'m not your boss.'] },
    oldtimer: { name: 'The Old-timer\'s roof and window', emoji: '🏠', level: 12, cost: { coins: 5000, items: { plank: 18, nails: 4, glass: 1 } },
      problem: 'The roof lets in more weather than the window, and the window is a hole.',
      gift: { line: true }, giftText: 'a story',
      greet: ['A window with glass in it. I can see the statue AND stay dry. Luxury.', 'Sit, sit. The bench is free, and now so is the roof. Well. You paid.', 'I\'ve stopped sleeping under the table. My back thanks you. My back has never thanked anyone.'],
      stories: ['One winter the well froze solid. Everyone ate snow for a week. Nobody complained. Nobody had the energy.', 'There was a goat here once that could open gates. We never found out who taught it.', 'I used to win the pie contest. There was one entrant. Still counts.'] },
    chef: { name: 'Chef Marrowbone\'s door', emoji: '🚪', level: 14, cost: { coins: 6000, items: { plank: 20, nails: 4 } },
      problem: 'The kitchen door sticks. The Chef has climbed in through the window for years.',
      gift: { item: 'marsh_mint', n: 1 }, giftText: '1 Marsh Mint',
      greet: ['I walked in through a door today. Like a civilised person. I nearly wept into the stock.', 'Here. Mint. For your food. It needs all the help it can get.', 'The window misses me. I don\'t miss it.'] },
    smith: { name: 'The Blacksmith\'s chimney', emoji: '🏭', level: 16, cost: { coins: 7000, items: { plank: 24, nails: 4, stone: 6 } },
      problem: 'The chimney\'s blocked. The house fills with smoke. He calls it character.',
      gift: { ammo: 'pebble', n: 10 }, giftText: '10 Pebbles',
      greet: ['I can see my own hands now. They\'re uglier than I remembered.', 'Smoke goes UP. Who knew. You, apparently.', 'Pebbles. For the sling. Don\'t say thank you, it\'s weird.'] },
    shop: { name: 'The Shopkeeper\'s shelves', emoji: '🗄️', level: 18, cost: { coins: 8000, items: { plank: 28, nails: 5 } },
      problem: 'The stockroom shelves fell down. Everything\'s for sale, on the floor.',
      gift: { forage: 1 }, giftText: '1 random cheap ingredient',
      greet: ['Shelves! Everything off the floor and on display! Prices are up, obviously. Kidding. Mostly.', 'A free sample. Don\'t get used to it. I won\'t.', 'Now I can find things. I found three things I forgot I sold.'] },
    banker: { name: 'Mr. Tally\'s floorboards', emoji: '🪵', level: 20, cost: { coins: 9500, items: { plank: 32, nails: 6 } },
      problem: 'The floor creaks so loudly Tally loses count. Started over 41 times so far.',
      gift: { coins: [10, 30] }, giftText: '10-30 coins',
      greet: ['Silence. Glorious silence. Forty-one coins in the fund. I counted once. ONCE.', 'A little something. From the fund. Don\'t tell the fund.', 'I can hear myself think now. Mostly it\'s numbers.'] },
    quest: { name: 'The Quest Board Keeper\'s front door', emoji: '🚪', level: 22, cost: { coins: 11000, items: { plank: 36, nails: 6 } },
      problem: 'No front door. Anyone could walk in with a quest. Nobody does.',
      gift: { coins: [20, 20] }, giftText: '20 coins',
      greet: ['A DOOR! Now nobody can walk in! Not that anybody did! But now they CAN\'T!', 'Your reward, hero! Twenty coins! For heroics! Door-related heroics!', 'I knocked on my own door this morning. Nobody answered. I was thrilled.'] },
    fishmonger: { name: 'Gill\'s raised floor', emoji: '🛖', level: 24, cost: { coins: 12000, items: { plank: 40, nails: 6, brass: 1 } },
      problem: 'The Docks hut floods at high tide. Gill sleeps in a barrel.',
      gift: { item: 'dock_herring', n: 1 }, giftText: '1 Dock Herring',
      greet: ['Dry feet. I don\'t know what to do with them. I keep them in my boots.', 'A herring. Fresh. Ish. It\'s a thank-you herring.', 'I miss the barrel. I don\'t. I do. Leave me alone.'] },
  },
  order: ['carpenter', 'seeds', 'farmhand', 'oldtimer', 'chef', 'smith', 'shop', 'banker', 'quest', 'fishmonger'],
};

FUP.freeloaderData = {
  giftChance: 1 / 3,   // each day, each Freeloader
  animals: {
    squirrel:  { name: 'Squirrel', emoji: '🐿️', gift: { ammo: 'acorn', n: 3 }, giftText: '3 Acorns',
                 about: 'Hoards everything, trusts nothing, especially you.',
                 lines: ['The squirrel counts its acorns. Then counts you. You come up short.', 'It has buried something under your bench. It won\'t say what.'] },
    pigeon:    { name: 'Pigeon', emoji: '🐦', gift: { coins: [5, 5] }, giftText: '5 coins it "found"',
                 about: 'Judges your farming from the fence. Loudly.',
                 lines: ['The pigeon watches you plant. It coos once. It was not a compliment.', 'It sits on the fence like it owns the fence. It has never owned anything.'] },
    hedgehog:  { name: 'Hedgehog', emoji: '🦔', gift: { item: 'egg', n: 1 }, giftText: '1 Grumpy Egg (it won\'t say where from)',
                 about: 'Sleeps all day under the bench. Snores.',
                 lines: ['A small snore from under the bench. You lower your voice. You don\'t know why.', 'It opens one eye, judges you, closes it again.'] },
    ridgeGoat: { name: 'Ridge Goat', emoji: '🐐', gift: { item: 'meadow_hay', n: 1 }, giftText: '1 Meadow Hay (it was yours)',
                 about: 'Stares at your fence like it owes it money.',
                 lines: ['The goat stares at your fence. The fence stares back. Neither blinks.', 'It has eaten the corner off your signpost. It regrets nothing.'] },
    rockCrab:  { name: 'Rock Crab', emoji: '🦀', gift: { item: 'sea_kale', n: 1 }, giftText: '1 Sea Kale',
                 about: 'Walks sideways round your plot, guarding nothing.',
                 lines: ['The crab patrols. Sideways. Thoroughly. There is nothing to guard.', 'It raises one claw at you. A salute, or a threat. Possibly both.'] },
    mossBear:  { name: 'Moss Bear', emoji: '🐻', gift: { item: 'honey', n: 1 }, giftText: '1 Unionised Honey',
                 about: 'Too big for the plot. Sits in it anyway. Smells of honey.',
                 lines: ['The bear takes up most of your plot. You walk round it. It does not walk round you.', 'It is asleep sitting up. Somehow, that\'s worse.'] },
  },
  order: ['squirrel', 'pigeon', 'hedgehog', 'ridgeGoat', 'rockCrab', 'mossBear'],
};
