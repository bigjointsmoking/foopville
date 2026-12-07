// ============================================================
// THE SPELL PAGE (story Phase C, v0.82): pieces of lost magic from the story quests.
// They fill the slots on a page (✨ Spell in the 🎒 backpack). They do nothing until
// the whole spell is done (Jesus, 2026-11-18); the finished spell will help you speak to
// the dragon and protect you in that fight (not built yet).
// Pieces are KEPT EVEN IF YOU DIE, in both modes (handoff Phase C): they live in their own
// browser storage, not in your life's save. Rules: src/systems/spell.js.
// All names and lines are PLACEHOLDERS for Jesus.
// ============================================================
window.FUP = window.FUP || {};

FUP.spellData = {
  // (v1.32) Keepsakes: magic you've found that isn't a piece of the page. Shown under the page while you have the fact.
  // Facts survive a Normal-mode death; Hardcore (a new life) wipes them (Jesus, Ash Q5). PLACEHOLDER text.
  keepsakes: [
    { fact: 'keepsake:spark', emoji: '✨', name: 'The First Spark', text: 'A little of her fire, drawn out of Pip\'s field. Warm. It does nothing yet.' },
  ],
  size: 7,                      // slots on the page (Jesus: 7; Phase C fills 3)
  storageKey: 'fupville_spell', // browser storage (survives death and a new life)
  title: 'An Old Spell',
  blurb: 'A page in a language nobody speaks any more. Some of the words have come back.',
  // Which quest gives which piece (in page order). Unknown ones show as "?".
  // v1.38 (Jesus 2026-11-26, story/MAIN_QUEST_LINE.md 2c): the 7 pieces come only from the main quest (Quests 1-7, not built yet).
  pieces: [
    { quest: 'mainQuest1', word: 'SEALED' },
    { quest: 'mainQuest2', word: 'SEALED' },   // v1.45: the second piece, from the Iron House box (Main Quest 2). Sealed like piece 1 (approved)   // v1.44: the Sealed Page, from the quiet room (Main Quest 1). It can't be read yet. Word PLACEHOLDER
    { quest: 'mainQuest3', word: 'SEALED' },
    { quest: 'mainQuest4', word: 'SEALED' },
    { quest: 'mainQuest5', word: 'SEALED' },
    { quest: 'mainQuest6', word: 'SEALED' },
    { quest: 'mainQuest7', word: 'SEALED' },   // v1.55: the seventh and last piece, under Ledgerwick's old stone tower (Main Quest 7)
    // (piece 6, older notes:) v1.53: the sixth piece, the lighthouse's "spare part" on Lamp Rock (Main Quest 6)   // v1.51: the fifth piece, behind the Teacher in the elders' practice hall (Main Quest 5)   // v1.49: the fourth piece, from behind the portrait in Castle Leftover (Main Quest 4)   // v1.47: the third piece, from the lookout hut on Windy Ridge (Main Quest 3). Sealed like 1 and 2
  ],
  // v1.44: the elders' primer, one page per hiding place (Jesus: on the ✨ Spell page, kept like spell pieces). Approved wording.
  primer: [
    { id: 'primer:1', name: 'The First Lesson', text: 'Before anything is made, it must be felt. Put your hand near something warm with it and wait. Do not reach for it. Let it come to you. (The rest of the lesson is on pages you don\'t have.)' },
    { id: 'primer:2', name: 'The Second Lesson', text: 'What you feel, you can hold. Close your hand around it slowly, the way you would hold something small and alive. If it pulls away, let it go. It will come back. (The rest of the lesson is on pages you don\'t have.)' },   // v1.45, approved
    { id: 'primer:3', name: 'The Third Lesson', text: 'What you hold, you can move. Not far. Not fast. Ask it, don\'t push it. If you push, it will push back, and it is stronger than you. (The rest of the lesson is on pages you don\'t have.)' },   // v1.47, approved
    { id: 'primer:4', name: 'The Fourth Lesson', text: 'What you move, you can shape. Slowly. Give it a form it already wants: a flame wants to rise, water wants to fall. Don\'t argue with it. (The rest of the lesson is on pages you don\'t have.)' },   // v1.49, approved
    { id: 'primer:5', name: 'The Fifth Lesson', text: 'Now do it all at once. Feel it. Hold it. Move it. Shape it. And when it\'s done, let it go, and thank it. It was never yours. That\'s the whole of the first lesson. Now practise.' },   // v1.51, approved
  ],
  // Pieces the old story quests used to give (cut or changed in v1.38): cleared from old saves on load.
  retired: ['tollRecords', 'theBowl', 'oldAccounts', 'archivist', 'rightForm'],
  // What the narrator says when a piece lands (by how many you have)
  lines: [
    'One page, sealed. It hums. It won\'t open. Not for you, not yet.',   // v1.44: piece 1 is the Sealed Page (PLACEHOLDER)
    'Another word. The page hums. You put it down. It keeps humming.',
    'Three words. Not a sentence yet. More of a strong opinion.',
    'Four. The page is warm now. Probably fine.',
    'Five. The words have started arguing with each other.',
    'Six. One gap left. The page is holding its breath.',
    'Seven pieces. One spell. Still sealed, still humming, still not telling you what it\'s for. Typical.',   // v1.55: Main Quest 7's approved line (archive/plans-done/MQ7_wording_draft.md)
  ],
};
