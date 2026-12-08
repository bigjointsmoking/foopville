// ============================================================
// SAWMILL (v1.69, Jesus 2026-12-07, plans/BUILDING_1.md).
// A building on your plot. Put Bark in; it saws Planks WHILE YOU PLAY
// (not while the game is closed, not while you sleep), using the same
// Bark per Plank as the sawhorse (3, or 2 with the Tidy Saw perk).
// No Building XP for its Planks. Planks wait in it until you Collect.
// ============================================================
window.FUP = window.FUP || {};

FUP.sawmillData = {
  seconds: 30,      // one Plank every 30 seconds of play
  waitMax: 40,      // it stops sawing when 40 Planks are waiting
  // Upgrades, bought at the sawmill in order. hold = Bark it holds. PLACEHOLDER wording.
  tiers: [
    { hold: 60 },
    { hold: 120, req: { skills: { building: 18 } }, cost: { coins: 8000, items: { plank: 20 } }, blurb: 'Holds 120 Bark.' },
    { hold: 180, seconds: 20, req: { skills: { building: 30 } }, cost: { coins: 20000, items: { plank: 35 } }, blurb: 'Holds 180 Bark and saws a Plank every 20 seconds.' },
  ],
};
