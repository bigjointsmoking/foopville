// ============================================================
// VILLAGE — Foopville: the map, the villagers, and their shops.
// legend = the villager's version of the Sir Foop story ("Ask about Sir Foop" in their window, story Phase B).
// legendRizz / legendQuest = guarded: only at that Rizz or while that quest is taken, else a brushOff line.
//
// MAP KEY (each character is one square):
//   #  tree (can't walk through)     .  grass       =  path
//   ~  pond (can't walk through)     b  inside a building (can't walk through)
//   w  the well (can't walk)         l  lamp post (can't walk)
//   k  barrel or crate (can't walk)  f  fence (can't walk)
//   G  the gate: walk through it into the Forest Edge (data/world.js)
//   Gaps in the border (G at the top, = at the bottom and right edge) lead to other regions;
//   the south and east ones are locked until repaired (data/world.js links).
//   P  where you appear (in front of your house)
//   p  a public farm patch (anyone can farm it)
//   1 2 3  farm patches that belong to house 1 (Cottage), 2 (Stone House), 3 (Manor)
//          (data/house.js). Patches are walkable soil: see data/garden.js.
//   A B C D E F H J  the 8 plots in the big farm (south), bought from the Farmhand
//          (data/garden.js farmPlots). G and P are taken, so no G or I plot.
//   h  hay bale (can't walk)         y  scarecrow (can't walk)
// Buildings and villagers are placed by square below (tx = column, ty = row,
// counting from 0 at the top-left). If you move a building on the map,
// move its entry too. PLACEHOLDER layout: Jesus can redraw it.
// ============================================================
window.FUP = window.FUP || {};

FUP.villageData = {
  tileSize: 40,

  map: [
    '##############GG##############################################',
    '###.........#.==.#.........###################################',
    '#...........#.==.#..ppp......#.........fffff.................#',
    '#..bbbb.....l.==.l....bbbb......bbbb...f222f.................#',
    '#..bbbb.......==......bbbb......bbbb...f222f.................#',
    '#....=........==........=.kk......=....f...f.................#',
    '#....=================================......==============...#',
    '#.............==..........pp...=.....=...................=...#',
    '#..bbbb.......==.....bb........=...k.=.....k.............=...#',
    '#k.bbbb....========..=...............=...................=...#',
    '#....=.....===ww===..=.........=.....=...~...............=...#',
    '#....=================.........=.....=..~~~..............=...#',
    '#..........l..==..l....~~......=.....=..~~~..............=...#',
    '#.k...........==......~~~~~....===...=...~...............=...#',
    '#..bbbb.fff...==.......~~............=...................=...#',
    '#..bbbb.11f...==.......pp......=.....=...................=...#',
    '#....=P.11f...==..fff..pp......=.....=...................=...#',
    '#....=================================...................=...#',
    '#.............=......................=...................=...#',
    '#.............=......................=...................=...#',
    '#.......~~~~..=...k..................=...................=...#',
    '#.....##~~~~..=......................=...................=...#',
    '#....###.~~...=...............l......=.fffff.............=...#',
    '=======================..............=.f333f.............=...#',
    '=.....................=........bbbbbb=.f333f....~~~......=...#',
    '#....=................=........bbbbbb=.f333f...~~~~~.....=...#',
    '#....=................=.......========.f...f....~~~......=...#',
    '#....=...........=....=.....k............................=...#',
    '#....=......#.....===.=..................................=...#',
    '#................=....=...##......................k......=...#',
    '#.....................=..............................k...=...#',
    '#....#....#....#....#.=..#...............................=...#',
    '#......#......#......#=.....#......#......#..............=...#',
    '######################=######################................#',
    '#.....................=..................................=...#',
    '#####################.=.#################################=####',
    '#................bbb..=..................................=...#',
    '#.......bbbbbb...bbb..=....h.............................=...#',
    '#.......bbbbbb..hh....=.h................................=...#',
    '#...==========================================================',
    '#............................................................=',
    '#...fffffffffffffffff.=.ffffffffffffffffffffffffffffffffff...#',
    '#...f.................=..................................f...#',
    '#...f.................=..................................f...#',
    '#...f..AAAA...BBBB....=....CCCC.........DDDD.............f...#',
    '#...f..AAAA...BBBB....=....CCCC.........DDDD.............f...#',
    '#...f..AAAA...BBBB....=....CCCC.........DDDD.............f...#',
    '#...f.......y.........=............y.....................f...#',
    '#...f====================================================f...#',
    '#...f.................=..................................f...#',
    '#...f.................=..................................f...#',
    '#...f..EEEE...FFFF....=....HHHH.........JJJJ.............f...#',
    '#...f..EEEE...FFFF....=....HHHH.........JJJJ.............f...#',
    '#...f..EEEE...FFFF....=....HHHH.........JJJJ.............f...#',
    '#...f.................=.y.......................y........f...#',
    '#...f.................=..................................f...#',
    '#...f.................=..................................f...#',
    '#...ffffffffffffffffffffffffffffffffffffffffffffffffffffff...#',
    '#......#......#......#......#......#......#......#......#....#',
    '######################=#######################################',
  ],

  // Pictures for buildings. tx = the column whose LEFT edge is the building's middle,
  // ty = the building's front row (its bottom row of 'b'). dx/dy nudge the picture in pixels.
  buildings: [
    { sprite: 'vil_forge',   tx: 5,  ty: 4, dx: 0,   dy: 6,  label: 'FORGE' },
    { sprite: 'vil_shop',    tx: 24, ty: 4, dx: 0,   dy: 6,  label: 'SHOP' },
    { sprite: 'vil_kitchen', tx: 5,  ty: 9, dx: 0,   dy: 6,  label: "MARROWBONE'S" },
    { sprite: 'vil_house',   tx: 5,  ty: 15, dx: 0,  dy: 6,  label: 'COTTAGE', house: 0 },   // house: which house in data/house.js
    { sprite: 'vil_house_2', tx: 34, ty: 4,  dx: 0,  dy: 6,  label: 'STONE HOUSE', house: 1 },
    { sprite: 'vil_house_3', tx: 34, ty: 25, dx: 0,  dy: 6,  label: 'MANOR', house: 2 },
    { sprite: 'vil_board',   tx: 22, ty: 8, dx: 0, dy: 4,  label: 'QUESTS' },
    { sprite: 'vil_well',    tx: 15, ty: 10, dx: 0, dy: 6, repair: 'well' },   // ruined until repaired (data/repairs.js)
    { sprite: 'vil_gate',    tx: 15, ty: 1, dx: 0, dy: 18, label: 'TO THE FOREST' },
    // The farm district (south of the village)
    { sprite: 'vil_barn',      tx: 11, ty: 38, dx: 0,  dy: 6, label: 'BARN' },
    { sprite: 'vil_seedstall', tx: 18, ty: 37, dx: 20, dy: 6, label: 'SEEDS' },
  ],

  // Mrs. Pennywise's Repossessed Goods in Ledgerwick (Phase D): buy only, fixed prices, no haggling. PLACEHOLDER stock + prices.
  townShop: [
    { id: 'croakberry', price: 15 }, { id: 'mudroot', price: 15 }, { id: 'marsh_mint', price: 36 },
    { id: 'egg', price: 12 }, { id: 'milk', price: 24 }, { id: 'honey', price: 30 },
    { id: 'salty_sardine', price: 12 }, { id: 'bog_truffle', price: 90 },
  ],
  // (v1.81, plans/RIZZ_R2.md, Jesus 2026-12-08) Town deals: 2 more rows, marked 😎, from Rizz 18 (data/unlocks.js townDealsRizz). PLACEHOLDER prices.
  townShopRizz: [{ id: 'heartroot', price: 60 }, { id: 'pearl', price: 150 }],

  // The villagers. `spot` = where they stand. `sprite` = map picture, `portrait` = big picture.
  npcs: {
    // New in story Phase B (2026-11-17). Name, look and lines are PLACEHOLDERS (tinted villager picture, like the island tutors).
    oldtimer: {
      restored: ['Fountain\'s running again. Haven\'t seen that since I had knees. Don\'t let it go to your head.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'The Old-timer', spot: { tx: 15, ty: 28 }, sprite: 'npc_oldtimer_map', portrait: 'npc_oldtimer', emoji: '👴',   // own art since v0.84
      greet: [
        'Sit, sit. The bench is free. Everything else costs.',
        'Lovely statue. I come up here to look at it. It never looks back.',
        'You\'re new. Everyone\'s new, to me.',
      ],
      legend: "My grandmother used to say that when the dragon flew off, she wasn't roaring. She was sobbing. Like a little one who'd had her toy taken. Nobody believed her. Said it was the wind in the pass. But Grandmother was there on the hill that day, or her mother was, and she never changed her story.",
      noRizzSecrets: true,   // no Rizz 10/20/30 secrets: his Rizz reward is the legend (Jesus, 2026-11-18: leave it that way)
      legendRizz: 10, legendQuest: 'grandmaSoup',   // guarded: tells it only at Rizz 10 or while his soup quest is taken (v1.38: was The Bowl, cut)
      brushOff: ['Foop? He\'s the one on the plinth. That\'s all I know.', 'Old stories are for people I know. I don\'t know you yet.'],
      reacts: [   // PLACEHOLDER lines (see the Quest Board Keeper)
        { fact: 'clue:ledgerPage', line: "Another name, eh? Grandmother never said one. She'd have liked to know." },
      ],
    },
    // Story Phase C (v0.82, Jesus: "a banker or a money guy"). Name, spot, look and lines are PLACEHOLDERS.
    banker: {
      restored: ['Property values are up four percent since the fountain. Your contribution has been noted. Briefly.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'Mr. Tally the Moneylender', spot: { tx: 28, ty: 7 }, sprite: 'npc_banker_map', portrait: 'npc_banker', emoji: '💰',
      noRizzSecrets: true,   // no Rizz 10/20/30 secrets yet (PLACEHOLDER: ask Jesus if they should have some)
      greet: [
        'Forty-one coins in the village fund. I counted. Twice. Out loud.',
        'Money comes in. Money goes out. Mostly out. Nobody knows where to.',
        'Don\'t lean on the counter. It\'s holding up the counting.',
      ],
    },
    // The Bog Notary (v0.82): lives in the Soggy Marsh (data/region_marsh.js npcs), outside his office. No fight yet:
    // his boss quest comes later, with the town to the east (Jesus, 2026-11-18). Own picture since v0.84.
    notary: {
      name: 'The Bog Notary', sprite: 'npc_notary_map', portrait: 'npc_notary', emoji: '🐸',
      noRizzSecrets: true,   // no Rizz 10/20/30 secrets yet (PLACEHOLDER: ask Jesus if they should have some)
      greet: [
        'Form?',
        'Next. There is no next. Form?',
        'Stamped in triplicate or not at all. Mostly not at all.',
      ],
    },
    // ---------- Ledgerwick, the town east of the Marsh (Phase D, v1.00, data/region_east.js) ----------
    // They live there (no village spot). Names, looks and lines are PLACEHOLDERS (tinted villager pictures).
    // "R": the Resident Receiver. Polite. Collects the "dues" from every village and sends it up the mountain.
    // Honestly thinks it's all fair. His story chapter comes later (just talk for now).
    receiver: {
      name: 'The Resident Receiver', sprite: 'npc_receiver_map', portrait: 'npc_receiver', emoji: '🧾',   // painted in A1 (v1.06)
      noRizzSecrets: true,
      greet: [
        'Ah, a visitor from Foopville! Your village is a valued account. Slightly behind, but valued.',
        'Everything that comes in goes up the mountain. Neatly. On time. That\'s the whole job, really. It\'s a lovely job.',
        'Dues? Oh, it\'s not dues. It\'s a contribution. A compulsory, annual, compounding contribution.',
        'Mr. Tally! Lovely man. Couldn\'t count past forty-one without starting again. We had to let him go.',
      ],
    },
    clerk: {
      name: 'The Town Clerk', sprite: 'npc_clerk_map', portrait: 'npc_clerk', emoji: '🗂️',
      noRizzSecrets: true,
      greet: [
        'The board here and the board in Foopville share jobs. We share everything. Mostly your village\'s money.',
        'Quests? We call them "voluntary tasks". You volunteer. We assign.',
        'Sign here, here, and here. No, that\'s fine, you don\'t have to read it. Nobody does.',
      ],
      taken: ['Logged. Filed. Good luck. Not legally binding.', 'Your task has been received. Please do it.'],
      shuffled: ['New day, new postings. Yesterday\'s have been archived. Forever.', 'Fresh notices. The old ones were filed under "missed".'],   // V2 (PLACEHOLDER lines)
      done: ['Completed and countersigned. Here\'s your fee, minus nothing. This time.', 'Done? Splendid. I\'ll file it under "done".'],
      tooMany: ['That\'s the limit. Even here we have a limit. It\'s three.'],
      empty: ['Nothing on the board. A quiet day. We don\'t like quiet days.'],
    },
    // v1.41 (archive/plans-done/OT.md OT-D, Jesus): a plain stand-in for Rowan's family (Gwendy's brother's descendants) until the
    // Ledgerwick session designs them. Name, look and greetings PLACEHOLDERS; their quest lines are approved (archive/plans-done/OT3-5_lines_draft.md).
    rowanfamily: {
      name: 'Rowan\'s family', sprite: 'npc_farmhand_map', portrait: 'npc_farmhand', emoji: '🏡', tint: 0xd8c8ff,
      noRizzSecrets: true,
      greet: ['We\'re from the old village. Further back than anyone here. Nobody here asks.', 'Our side kept letters too. Somebody had to.'],
    },
    pennywise: {
      name: 'Mrs. Pennywise', sprite: 'npc_pennywise_map', portrait: 'npc_pennywise', emoji: '🏷️',
      noRizzSecrets: true,
      greet: [
        'Repossessed goods! Every one of them came from somewhere nice. Now it comes from here.',
        'That mudroot was taken off a farmer for late fees. Very fresh. The farmer, less so.',
        'No haggling. The prices were set by the Receiver. He was very fair to himself.',
      ],
      bought: ['Sold! It\'s yours now. Until someone repossesses it.', 'Lovely. No returns. No refunds. No questions.'],
      broke: ['Not enough coins. Happens to everyone here, eventually.'],
      full: ['Your bag is full. We can repossess some of it, if you like. That was a joke. Mostly.'],
    },
    // v1.10: Three Scales' townsfolk (data/region_north.js). Unnamed; stand-in pictures with new colours. Lines are PLACEHOLDERS.
    ts_guard: { name: 'Gate Guard', sprite: 'npc_clerk_map', portrait: 'npc_clerk', emoji: '🛡️', tint: 0xaab4c8, noRizzSecrets: true,
      greet: ['Welcome to Three Scales. Wipe your boots. The houses don\'t like mud on their snow.'] },
    ts_grain: { name: 'Grain House Steward', sprite: 'npc_receiver_map', portrait: 'npc_receiver', emoji: '🌾', tint: 0xe8d090, noRizzSecrets: true,
      greet: ['The Grain House feeds this town. The other two would tell you otherwise. They\'re wrong.'] },
    ts_road: { name: 'Road House Steward', sprite: 'npc_pennywise_map', portrait: 'npc_pennywise', emoji: '🐴', tint: 0xc8a888, noRizzSecrets: true,
      greet: ['Nothing comes up this mountain without us. Not even you.'] },
    // v1.49 (plans/MQ4.md MQ4-B): Castle Leftover's family (no family name, Jesus). Stand-in looks and lines (GAME_DESIGN 21 'v1.49')
    // v1.53 (plans/MQ6.md MQ6-B): Lamp Rock's lighthouse family (no names yet). Stand-in looks and lines (GAME_DESIGN 21 'v1.53')
    lr_keeper: { name: 'The Lighthouse Keeper', sprite: 'npc_receiver_map', portrait: 'npc_receiver', emoji: '🏮', tint: 0xc8d0e0, noRizzSecrets: true,
      greet: ['We keep the light. My mother kept it, and hers. Nobody\'s ever asked us to stop, so we don\'t.'] },
    lr_keeper_son: { name: 'The Keeper\'s Son', sprite: 'npc_clerk_map', portrait: 'npc_clerk', emoji: '🧶', tint: 0xb0c0a0, noRizzSecrets: true,
      greet: ['Visitors! We had one of those once. He fell in.'] },
    castle_king: { name: 'The Leftover King', sprite: 'leftoverking_map', portrait: 'leftoverking', emoji: '👑', noRizzSecrets: true,
      greet: ['You stand in the presence of the Leftover King. Mind the hole in the floor. And the other hole.', 'We are not poor. We are between fortunes. It has been a long between.'] },
    castle_aunt: { name: 'The King\'s Aunt', sprite: 'npc_pennywise_map', portrait: 'npc_pennywise', emoji: '🥄', tint: 0xb8a0c8, noRizzSecrets: true,
      greet: ['Don\'t mind him. He was a king once. Well. He said he was. Nobody argued.'] },
    castle_cousin: { name: 'The King\'s Cousin', sprite: 'npc_clerk_map', portrait: 'npc_clerk', emoji: '🎻', tint: 0xa8b8a0, noRizzSecrets: true,
      greet: ['We used to have a ballroom. Now we have a room with a ball in it. One ball. It\'s mine.'] },
    ts_iron: { name: 'Iron House Steward', sprite: 'npc_banker_map', portrait: 'npc_banker', emoji: '⚒️', tint: 0x9aa0a8, noRizzSecrets: true,
      greet: ['Three houses, one council, zero agreement. Good for business, though.'] },
    ts_assayer: { name: 'The Iron House Assayer', sprite: 'npc_banker_map', portrait: 'npc_banker', emoji: '⚖️', tint: 0xb8c0d0, noRizzSecrets: true,   // v1.12: The Inspector's contact
      greet: ['Metals, ores, odd materials. If it can be weighed, I\'ve weighed it.', 'The Iron House pays me to say what things are. Mostly they\'re what they look like.'],
      fight: { hp: 60, def: 4 } },   // standing with you in the wolf fight (PLACEHOLDER numbers)
    // v1.30 (plans/AL4.md): Lord Ormsby of the Road House, vain, rich, owns the "heirloom back scratcher" (the tool). Lines PLACEHOLDER
    ts_ormsby: { name: 'Lord Ormsby', sprite: 'npc_ormsby_map', portrait: 'npc_ormsby', emoji: '🎩', noRizzSecrets: true,
      greet: ['Lord Ormsby. Of the Road House. You may bow. Most people do, eventually.', 'If you\'re selling something, the answer is no. If you\'re admiring something, carry on.'] },
    ts_crier: { name: 'Market Crier', sprite: 'npc_shop_map', portrait: 'npc_shop', emoji: '📣', tint: 0xd8b8e0, noRizzSecrets: true,
      greet: ['Fresh from the low country! Mostly fresh! Some of it!'] },
    smith: {
      restored: ['Village looks decent now. Shame about you, but you can\'t fix everything.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'The Blacksmith', spot: { tx: 3, ty: 5 }, sprite: 'npc_smith_map', portrait: 'npc_smith', emoji: '🔨',
      legend: "My family's told it for generations. Foop carried the great blade out to meet her. Heavy as a boulder, it was, and nobody else could lift it. Forged right here in this village, they say, though the records got lost. He dragged it all the way up that hill himself. One swing and the dragon was done. Best steel this village ever made.",
      greet: [
        'You again. Still alive? Huh. Must be the armor.',
        'Weapons and armor. No refunds. No hugs.',
        'That weapon looks like it lost a fight with a squirrel. Because it did.',
      ],
      bought: ['Wear it in good health. Or at least in health.', 'Fine choice. For someone with your budget.'],
      broke: ['Come back with coins. Or a time machine.'],
      tooWeak: ['You can\'t even lift that. I watched you try. Come back at {item}.', 'That needs {item}. You need a nap. I\'ll keep it in your stuff.'],
      rizz: [
        { level: 10, line: 'Between us: armor wins fights, not swords. Don\'t tell the swords.' },
        { level: 20, line: 'You\'re tolerable. Five percent off, forever. Tell nobody. Especially you.', gift: { discount: 0.05 } },
        { level: 30, line: 'Found these in a squirrel. Don\'t ask which end. Take them.', gift: { coins: 50 } },
      ],
    },
    fishmonger: {
      name: 'Gill the Fishmonger', emoji: '🐟',   // stands on the Docks since v0.54 (data/region_docks.js npcs), not in the village sprite: 'npc_fishmonger_map', portrait: 'npc_fishmonger',   // emoji until the art exists
      greet: [
        'Fish. I buy them. I sell things that catch them. It is a simple life and I resent it.',
        'Salt air, wet planks, no pond. I have moved up in the world. Down, technically. South.',
        'You found the Docks. Someone fixed the road. I assume it was not you. It was? Huh.',
      ],
      sold: ['Fresh enough.', 'It\'s looking at me. I\'ll take it.'],
      nothing: ['No fish? Then we are just two people standing near the sea.'],
      rizz: [
        { level: 10, line: 'The carp sulk because they know things. Fish at the deep end.' },
        { level: 20, line: 'For you, an extra coin a fish. Tell the fish nothing.', gift: { fishBonus: 0.1 } },
        { level: 30, line: 'Found this in a catfish. The catfish found it in a boot.', gift: { coins: 60 } },
      ],
    },
    shop: {
      restored: ['Customers keep stopping at the fountain to admire it. Then they leave. Thanks for that.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'The Shopkeeper', spot: { tx: 24, ty: 5 }, sprite: 'npc_shop_map', portrait: 'npc_shop', emoji: '🪙',
      reacts: [   // PLACEHOLDER lines: said after the legend once you've found the clue (facts 'clue:*', added by the story quests)
        { fact: 'clue:ledgerPage', line: "An older name under ours? Paperwork gets messy. Don't let it keep you up." },
        { fact: 'clue:paymentLedger', line: "No names. Just 'the Resident'. The old shopkeepers kept odd books." },
        { fact: 'clue:ash', line: "Ash that glows? Wipe your boots before you come in." },
      ],
      legend: "Oh, everyone knows the story. The dragon came down, great and terrible, and Sir Foop walked out to meet her. Alone. Not a tremble. They fought, the two of them, and when the dust settled he was the one standing. That's how the old shopkeepers always told it. Never a flinch, they said. Good man.",
      greet: [
        'Welcome, welcome! Everything is for sale. Including me, at the right price. Kidding. Mostly.',
        'Ah, my favorite customer! Don\'t tell the others. There are no others.',
        'Buying? Selling? Crying? All three are welcome here.',
      ],
      bought: ['Pleasure doing business! Mostly mine.', 'Sold! No take-backs, that\'s the law. I made the law.'],
      sold: ['I\'ll give you a fair price. Fair for me.', 'Ooh, still warm. Or is that sweat?'],
      broke: ['Your coin purse is making a sad little noise.'],
      haggleWin: ['Ugh. Fine. You\'re charming. I hate it. Cheaper prices today.'],
      haggleFail: ['Was that haggling? I\'m raising prices out of pure confusion.'],
      rizz: [
        { level: 10, line: 'Free salt! It\'s expired. Salt doesn\'t expire. Stop thinking about it.', gift: { ingredient: 'rock_salt', count: 2 } },
        { level: 20, line: 'Secret: haggle BEFORE you sell. Charmed me pays more. Ugh. I said it.' },
        { level: 30, line: 'Five percent off, always. You\'re bad for business. I like it.', gift: { discount: 0.05 } },
      ],
    },
    chef: {
      restored: ['The fountain is the second most tasteful thing in this village. My soup is first. You aren\'t on the list.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'Chef Marrowbone', spot: { tx: 4, ty: 10 }, sprite: 'npc_chef_map', portrait: 'npc_chef', emoji: '👨‍🍳',
      greet: [
        'You call that cooking? I call it a cry for help.',
        'I have tasted your food. I have not recovered.',
        'There are recipes nobody writes down. I know them. I sell riddles about them. Pay up.',
      ],
      hint: [
        'Fine. Here is the riddle. Try not to ruin it.',
        'Write it down. You won\'t, but you should.',
        'There. Solve it in the kitchen, not in my doorway.',
      ],
      allKnown: ['You\'ve heard every riddle I have. Now go cook them. Badly, I assume.'],
      special: ['Today\'s special. Made by someone who can cook. Eat it and pretend.', 'Two plates. Not to learn from. To eat.', 'Fresh from my kitchen. Don\'t tell people you made it. They\'ll know.'],   // V2 (PLACEHOLDER lines)
      specialSold: ['Gone. Like your chances.', 'Sold out. Come back tomorrow. Bring talent.'],
      broke: ['Knowledge costs money. Ignorance is free, as you\'ve proven.'],
      rizz: [
        { level: 10, line: 'Fire hurts mushrooms. The Guardian is a mushroom. Do the maths. I\'ll wait.' },
        { level: 20, line: 'Half price lessons. Watching you cook is payment enough. Painful payment.' },
        { level: 30, line: 'Take this Heartroot. Cook something worthy of it. You won\'t. Try anyway.', gift: { ingredient: 'heartroot', count: 1 } },
      ],
    },
    carpenter: {
      restored: ['Every repair finished. I\'d say I taught you everything, but I\'d be lying, and you\'d be flattered.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'Planksworth the Carpenter', spot: { tx: 12, ty: 15 }, sprite: 'npc_carpenter_map', portrait: 'npc_carpenter', emoji: '🪚',
      legend: "Fighting? Please. Foop was clever. Everyone forgets that. The story goes he had the carpenters raise a great trap overnight, a pit under a false floor, perfectly level. When the dragon stomped in, down she went. Best timber work this village ever did, and nobody even knows who built it. Typical.",
      greet: [
        'Your house? I\'ve seen sheds with more ambition.',
        'I build houses. Land, stoves, shelves. Not friendships. Those cost extra.',
        'Measure twice, cut once, charge three times. Family motto.',
      ],
      bought: ['Done. Don\'t lean on it for a day. Or ever.', 'Built to last. Longer than you, statistically.'],
      broke: ['That\'s not enough coins. That\'s barely enough splinters.'],
      maxed: ['That\'s everything I build. Go away and enjoy it.'],
      rizz: [
        { level: 10, line: 'Found coins in your walls. Your walls, my coins? Fine. Yours.', gift: { coins: 25 } },
        { level: 20, line: 'Tip: a pantry before a mansion. Big houses don\'t feed anybody.' },
        { level: 30, line: 'Ten percent off everything I build. Don\'t make it weird.', gift: { discount: 0.10 } },
      ],
    },
    farmhand: {
      restored: ['Village looks proper again. Crops don\'t care. I don\'t either. Well. A bit.'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'Hollis the Farmhand', spot: { tx: 25, ty: 38 }, sprite: 'npc_farmhand_map', portrait: 'npc_farmhand', emoji: '🧑‍🌾',
      greet: [
        'Land for sale. Good dirt. Mostly dirt. Some of it is rocks pretending.',
        'You want a plot? Everybody wants a plot. Nobody wants to weed it.',
        'I sit here so the scarecrows have someone to talk to.',
      ],
      bought: ['It\'s yours. Weeds included, free of charge.', 'Sold. That dirt has been waiting for someone just like you. Desperate.'],
      broke: ['Dirt costs money. That\'s just economics.'],
      maxed: ['You own the whole farm. I work for you now, apparently. I\'m still sitting.'],
      rizz: [
        { level: 10, line: 'Water first, worry later. Thirsty crops sulk. Like you.' },
        { level: 20, line: 'Here, Moss seeds. Fell off a cart. A cart I was pushing. Into you.', gift: { seed: 'spore_b_gone_moss', count: 2 } },
        { level: 30, line: 'Ten percent off land. You talk nicer than the scarecrows.', gift: { discount: 0.10 } },
      ],
    },
    seeds: {
      restored: ['You fixed EVERYTHING! Even the fountain! You\'re still really bad at small talk, though!'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'Pip the Seed Seller', spot: { tx: 18, ty: 38 }, sprite: 'npc_seeds_map', portrait: 'npc_seeds', emoji: '🌰',
      reacts: [   // PLACEHOLDER lines: said after the legend once you've found the clue (facts 'clue:*', added by the story quests)
        { fact: 'clue:ash', line: "That's no house fire. I don't know what that is. Put the lid back on." },
        { fact: 'clue:ledgerPage', line: "Someone painted over a name. Told you. Nobody here likes the bits that don't fit." },
      ],
      legend: "Everyone's got a story about Foop. Funny, nobody's got a dragon. No body, no bones, no scorch marks that couldn't be a house fire. A man walks back alone from the worst day this village ever had and says he did it all himself? I'd say he made it up. Just my opinion. Plants don't grow either, most years.",
      legendRizz: 20, legendQuest: 'deadPlot',   // guarded: tells it only at Rizz 20 or while his quest is taken (the quest comes in story Phase C)
      brushOff: ['Sir Foop? Lovely statue. Want some seeds?', 'Old stories don\'t grow anything. Seeds do. Buying?'],   // PLACEHOLDER lines
      greet: [
        'Seeds! Tiny, cheap, full of potential. Like you, minus the potential.',
        'Every great farm starts with one seed. And then about four hundred more.',
        'Plant them pointy end down. Or up. Honestly, they figure it out.',
      ],
      bought: ['Good choice. Water it. Talk to it. Lie to it about how big it\'s getting.', 'Seeds sold! No refunds once they sprout.'],
      broke: ['Even seeds cost something. Not much. More than you have.'],
      rizz: [
        { level: 10, line: 'Free seeds! They fell out of my pocket. Into your hand. Destiny!', gift: { seed: 'grumpleberry', count: 3 } },
        { level: 20, line: 'Chili seeds, on the house. Plant them far from your face.', gift: { seed: 'dragons_sneeze_chili', count: 2 } },
        { level: 30, line: 'Ten percent off seeds. For my favorite customer. You\'re my only customer.', gift: { discount: 0.10 } },
      ],
    },
    quest: {
      restored: ['A RESTORED VILLAGE! At LAST! Now it\'s worth defending! Mostly from you!'],   // R3: sometimes said once the Fountain is fixed (PLACEHOLDER)
      name: 'The Quest Board Keeper', spot: { tx: 20, ty: 9 }, sprite: 'npc_quest_map', portrait: 'npc_quest', emoji: '📜',
      reacts: [   // PLACEHOLDER lines: said after the legend once you've found the clue (facts 'clue:*', added by the story quests)
        { fact: 'clue:ledgerPage', line: "A scratched-out NAME? On an OFFICIAL page? Somebody should complain. Not me." },
        { fact: 'clue:paymentLedger', line: "Gold paid for QUIET? This board has never been quiet. Not once." },
      ],
      legend: "Folk always argue over the details, but the old board records agree on one thing: the roar. Foop let out a war cry so loud the whole valley shook. The dragon flinched. The sky went dark and she breathed fire, and he roared again and cut straight through it. Nobody's ever matched that shout since, though plenty have tried.",
      greet: [
        'A HERO! At LAST! The village is in GRAVE danger! Well. Mild inconvenience.',
        'Destiny calls! It wants some mushrooms picked up.',
        'Every job on this board is a matter of LIFE and DEATH. Mostly paperwork.',
      ],
      taken: ['The fate of Foopville rests on you! Again! Somehow!', 'Go, brave soul! Try not to die! It\'s bad for paperwork!'],
      done: ['You DID it! I shall write a SONG! It will be short.', 'Legendary! Here\'s your reward. Don\'t spend it all on bad food.'],
      tooMany: ['Three quests at once is the LIMIT! I\'m worried about you! A normal amount!'],
      shuffled: ['NEW DAY! NEW JOBS! The old ones got bored and left!', 'I took down yesterday\'s jobs. They were holding the board together, but still.'],   // V2 (PLACEHOLDER lines)
      empty: ['Nothing on the board right now. Go level something and come back.'],
      rizz: [
        { level: 10, line: 'A hero with CHARM! Here, a TIP! A coin tip! Fifteen of them!', gift: { coins: 15 } },
        { level: 20, line: 'SECRET! The Pigeon Godfather comes after FIVE dead pigeons! COUNT your CRIMES!' },
        { level: 30, line: 'The village FUND! For YOU! It\'s mostly buttons. Some coins.', gift: { coins: 60 } },
      ],
    },
  },

  // Things you can use that aren't people (opened like a villager's panel). v0.41
  objects: {
    // The sawhorse beside the Carpenter: saw Bark into planks (data/place.js)
    sawhorse: { name: 'Sawhorse', emoji: '🪚', label: '🪚 Saw', spot: { tx: 13, ty: 16 },
      greet: ['A sawhorse. It has never once been ridden.', 'Bark goes in. Planks come out. Fingers stay on, ideally.', 'The Carpenter watches you saw. He is not impressed.'] },
    // Hollis's farm order board (F-F, data/orders.js): 3 villager orders a day
    orders: { name: 'Farm Order Board', portrait: 'vil_board', emoji: '📋', label: '📋 Orders',
      greet: ['Orders from the village. Everyone wants something. Nobody wants to grow it.', 'Hollis pinned these up. He did it sitting down.', 'Fresh orders every morning. Old ones go in the compost.'] },
    compost: { name: 'Compost Bin', portrait: 'vil_barrel', emoji: '🪣', label: 'Compost',
      greet: ['It smells like ambition. And rot. Mostly rot.', 'A bin of regret. Feed it your failures.', 'Your burnt food finally has a purpose.'] },
  },

  // Front doors (walk up to one you own to go inside and cook). Same order as data/house.js.
  doors: [{ tx: 5, ty: 16 }, { tx: 34, ty: 5 }, { tx: 34, ty: 26 }],

  interactDistance: 52,   // pixels: this close to a villager or door = you can talk / go in
  playerSpeed: 190,

  // ---------- Who sells what ----------
  // Blacksmith: weapon upgrades and armor. Shopkeeper: trinkets and ingredients,
  // and buys anything you own. Keys are ids from data/gear.js and data/ingredients.js.
  // Grouped by slot, then tier (G1). Each tier has a Sturdy / Light / Dapper piece. weapon_5 left the shop (boss drop later).
  smithStock: ['weapon_2', 'weapon_3', 'weapon_4', 'sling_1', 'sling_2', 'sling_3', 'sling_4',
    'bucket', 'leather_cap', 'headband', 'flat_cap', 'shroom_helm', 'goggles', 'top_hat', 'lord_helm', 'hood', 'monocle',
    'burlap_sack', 'padded_vest', 'tunic', 'waistcoat', 'bark_armor', 'duelist_coat', 'velvet_jacket', 'plate_armor', 'harness', 'suit',
    'trousers', 'kneepads', 'shorts', 'slacks', 'shin_guards', 'tights', 'dance_shoes', 'greaves', 'leggings', 'breeches'],
  shopTrinkets: ['lucky_acorn', 'mood_ring', 'lunchbox'],
  // Ready-to-eat food (v0.78, Jesus: easier healing). Goes in your food like a dish. Name, heal and price are PLACEHOLDERS.
  shopSnacks: { travel_bread: { name: 'Travel Bread', emoji: '🥖', heal: 14, price: 15, sell: 2, throwDamage: 3 } },
  // Ingredients for sale: id -> price in coins (PLACEHOLDER prices; doubled in v0.43).
  shopIngredients: { rock_salt: 8, grumpleberry: 10, glowcap_mushroom: 12, bark: 8, dragons_sneeze_chili: 20, spore_b_gone_moss: 24 },
  ingredientSellPrice: { Common: 2, Uncommon: 5, Rare: 12 },  // fallback only: each ingredient has its own `sell` price in data/ingredients.js (v0.40)

  // ---------- Haggling (blueprint 10) ----------
  // Always on: every Rizz level = 1% off what you buy and 1% more for what you sell, up to 30%.
  fishBonus: 1.2,   // Gill pays this much more for raw fish than the Shopkeeper (+0.1 from his Rizz 20 secret)
  sellMult: 1.5,   // v0.78 (Jesus: selling paid too little): every sell price x this...
  sellBoostSkip: { crops: true, sources: ['Fishing'] },   // ...except farm crops and fish (v0.86 balance pass, Jesus: they out-earned fighting). Eggs / milk / honey / tree fruit KEEP the boost on purpose (v0.99.6 check, Jesus: they're small)
  resaleCap: 0.9,  // ...but never more than this share of what the shop sells the same thing for
  rizzDiscountPerLevel: 0.01,
  rizzDiscountMax: 0.30,
  // PLACEHOLDER: the Haggle button at the Shopkeeper. One try per visit to the village.
  haggle: {
    baseChance: 0.35,         // + Rizz chance from gear and level (same as in fights)
    perLevel: 0.03,
    winDiscount: 0.15,        // extra 15% off (and 15% more when selling) for this visit
    failMarkup: 0.10,         // prices 10% higher for this visit
    xp: 15,                   // Rizz XP for trying (win or lose). v0.78: 45 -> 15 (Jesus: Rizz too fast).
  },

  // ---------- Chef Marrowbone's secret-recipe riddles (Refinement Phase 2) ----------
  // Pay for a riddle that hints at one secret recipe (data/recipes.js). Price = base + perLevel x the recipe's level.
  riddlePrice: { base: 20, perLevel: 4 },   // doubled in v0.43
  riddleHalfPriceRizz: 20,  // at this Rizz level Marrowbone charges half (blueprint 18.8)
  riddleRizzMult: 0.5,
  // Marrowbone's Special (V2, Jesus 2026-11-20): every new day, `stock` ready-made dishes of one random recipe up to
  // `levelAbove` levels over your Cooking, at `stars`, for priceMult x their sell price (Rizz discount applies, not the riddle half price). PLACEHOLDER numbers.
  special: { stars: 2, stock: 2, priceMult: 2.5, levelAbove: 5 },

  // ---------- Map look ----------
  ground: {
    pixelsPerSquare: 20,
    ...FUP.look.mood('village'),   // colours: data/look.js (dirt = cobbles)
    treeShade: 0.75,
    edgeWobble: 0.08,   // low = straight village streets
  },
  decorations: { deco_flowers: 0.10, bush: 0.01 },   // (v0.66: deco_tuft dropped, too small to read; data/ambience.js tall grass does that job)
  // Hills you can climb (v0.66, src/systems/hills.js): tx, ty = top-left square, w x h squares.
  // The border is cliff (front row = the face you see); stairs are the way up. A hill inside
  // another hill's top is one level higher (the lookout). Placed so nothing gets cut off (tests/hills.js).
  hills: [
    { tx: 27, ty: 9, w: 9, h: 6, stairs: [[31, 14], [31, 9]] },     // Lookout Hill: benches, a flag, the lookout on top
    { tx: 32, ty: 10, w: 3, h: 3, stairs: [[33, 12]] },             // the lookout itself (the telescope)
    { tx: 1, ty: 24, w: 9, h: 6, stairs: [[5, 29], [5, 24]] },      // Orchard Hill: Hollis's apple trees and beehives
    { tx: 13, ty: 26, w: 9, h: 5, stairs: [[17, 30], [17, 26], [21, 28]] },   // Founder's Hill: the statue, steps up from the farm road
  ],
  // Things that give the hills and the farm a purpose (v0.67). sprite, square, solid = blocks walking,
  // text = walk up and read it (narrator bar). Pictures: art/fupville_art.py (prop_*, deco_*).
  props: [
    // The village sign by the north gate (story, 2026-11-17): repainted, an older word scratched underneath that nobody can read.
    // Spot and wording are PLACEHOLDERS. Picture: the plain signpost until it gets its own art.
    { sprite: 'deco_signpost', tx: 13, ty: 2, text: 'FOOPVILLE, in thick, proud paint. Under it, faint scratches of some other word. You can\'t make it out.' },
    // Pip's old plot (story Phase C, v0.82): burned black, nothing grows. Stays dead (a later quest fixes it).
    // (v1.52, Main Quest 6) cleaned with Draw; afterwards Pip plants it again (Jesus): his crops show there from then on
    { sprite: 'deco_scorch', tx: 53, ty: 55, after: { fact: 'quest:mainQuest6', sprite: 'prop_pip_crops', text: 'Pip\'s field. Green, in rows, a bit crooked. He\'s out here every morning. He says he isn\'t.' } },
    { sprite: 'deco_scorch', tx: 54, ty: 55, after: { fact: 'quest:mainQuest6', sprite: 'prop_pip_crops' } },
    { sprite: 'deco_scorch', tx: 53, ty: 56, after: { fact: 'quest:mainQuest6', sprite: 'prop_pip_crops' } },
    { sprite: 'deco_scorch', tx: 54, ty: 56, after: { fact: 'quest:mainQuest6', sprite: 'prop_pip_crops' } },
    // v1.14: the Blacksmith's find from the old ruins, on a bench beside the forge (staff thread; clear of Sparky's kennel site at 8, 4). The bench shows empty while you carry it.
    { sprite: 'prop_staff_bench', empty: 'prop_staff_bench_empty', staff: true, tx: 10, ty: 4, solid: true },
    { sprite: 'prop_telescope', tx: 33, ty: 11, text: "You look through the telescope. Far off, a light flickers in the Deep Woods. Something down there is still awake." },
    { sprite: 'prop_flag', tx: 32, ty: 10 },
    { sprite: 'prop_bench', tx: 29, ty: 11, solid: true },
    { sprite: 'prop_flowerbed', tx: 29, ty: 13 },
    { sprite: 'prop_flowerbed', tx: 34, ty: 13 },
    { sprite: 'prop_fruit_tree', tx: 3, ty: 25, solid: true },
    { sprite: 'prop_fruit_tree', tx: 7, ty: 25, solid: true },
    { sprite: 'prop_fruit_tree', tx: 3, ty: 27, solid: true },
    { sprite: 'prop_fruit_tree', tx: 7, ty: 27, solid: true },
    { sprite: 'prop_beehive', tx: 2, ty: 28, solid: true },
    { sprite: 'prop_beehive', tx: 8, ty: 28, solid: true },
    { sprite: 'deco_signpost', tx: 6, ty: 28, text: "Hollis's Orchard. The apples are for looking at. Hollis counts them every night. Twice." },
    // Plaque wording: the draft from the story chats (2026-11-17). PLACEHOLDER: the final wording is still open.
    // (v1.32) Ash Q5: one plain brown patch on Pip's black plot, and the elders' tool hanging by Pip's stall (only after the quest)
    { sprite: null, tx: 53, ty: 55, after: { fact: 'quest:ash5', unless: 'quest:mainQuest6', sprite: 'prop_brown_patch', text: 'One square of plain brown dirt in the middle of the black. Pip waters it every morning. Nothing grows. He waters it anyway.' } },
    { sprite: null, tx: 20, ty: 38, after: { fact: 'quest:ash5', sprite: 'prop_tool_hook', text: 'The elders\' tool hangs on a hook by Pip\'s stall, glowing faintly. A sign under it: NOT FOR SALE. NOT A BACK SCRATCHER.' } },
    { sprite: 'prop_statue', tx: 17, ty: 28, solid: true, text: 'The plaque reads: "IN HONOR OF SIR REGINALD FOOP, WHO ENDED THE DRAGON. WE ARE FOREVER GRATEFUL."',
      // (v1.28) after Glass Q5 it goes back up, bigger (Jesus). PLACEHOLDER text
      after: { fact: 'quest:glass5', sprite: 'prop_statue_big', text: 'The plaque reads: "IN HONOR OF SIR REGINALD FOOP, WHO ENDED THE DRAGON. WE ARE FOREVER GRATEFUL." Same words. Bigger letters. You know what\'s under it.' } },
    { sprite: 'prop_bench', tx: 15, ty: 27, solid: true },
    { sprite: 'prop_bench', tx: 19, ty: 27, solid: true },
    { sprite: 'prop_flowerbed', tx: 15, ty: 29 },
    { sprite: 'prop_flowerbed', tx: 19, ty: 29 },
    // The farm
    { sprite: 'prop_coop', tx: 20, ty: 43, solid: true },
    { sprite: 'prop_haystack', tx: 6, ty: 43, solid: true },
    { sprite: 'prop_haystack', tx: 6, ty: 50, solid: true },
    { sprite: 'prop_haystack', tx: 21, ty: 55, solid: true },
    { sprite: 'prop_wheelbarrow', tx: 25, ty: 43, solid: true },
    { sprite: 'prop_trough', tx: 24, ty: 50, solid: true },
  ],
  // Hollis's fields (v0.67): rows of crops in the farm's empty land. You can't walk through them.
  fields: [
    { crop: 'field_wheat',   tx: 32, ty: 43, w: 7,  h: 4 },
    { crop: 'field_corn',    tx: 45, ty: 42, w: 11, h: 5 },
    { crop: 'field_cabbage', tx: 32, ty: 50, w: 7,  h: 4 },
    { crop: 'field_pumpkin', tx: 45, ty: 50, w: 11, h: 4 },
    { crop: 'field_wheat',   tx: 6,  ty: 55, w: 15, h: 2 },
  ],
  lilyPadChance: 0.3,
};
