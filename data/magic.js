// ============================================================
// MAGIC — the 10th skill (v1.51, plans/MQ5.md MQ5-B; Jesus 2026-12-02). It unlocks in Main Quest 5, when the fifth
// primer page completes the elders' first lesson (fact magic:learned). Before that the skill shows as "not yet".
//   The staff goes in the ranged slot (data/gear.js elder_staff): each outfit is slingshot OR staff.
//   Spells cost Focus only and show under ✨ Cast in fights. Spell hits use Magic ATK and give Magic XP
//   (each enemy's XP is split by who hurt it, like Ranged). Early levels come fast (xpBoost).
//   Without the staff: only Ember, weak, and only in the elders' practice hall (the Teacher fight).
// Rules: src/systems/magic.js, src/scenes/BattleScene.js (Cast). Names Jesus's; numbers and lines PLACEHOLDERS.
// ============================================================
window.FUP = window.FUP || {};

FUP.magicData = {
  fact: 'magic:learned',     // set when Magic unlocks (Main Quest 5)
  atkBase: 4,                // Magic ATK = atkBase + atkPerLvl x Magic level + combatShare x your combat level + the staff's Magic ATK
  atkPerLvl: 0.5,
  combatShare: 0.4,          // a new caster with a high combat level isn't hopeless (armour blocks a flat amount)
  // Fast early (Jesus): Magic XP is multiplied while your Magic level is below `below`
  xpBoost: [{ below: 15, mult: 4 }, { below: 30, mult: 2 }],
  bareHanded: { spell: 'ember', mult: 0.7 },   // no staff: Ember only, at half strength (the practice hall only)
  // First spells (from the lessons: shape a flame, hold a shield, move something). level = Magic level to cast.
  spells: [
    { id: 'ember', level: 1, name: 'Ember', emoji: '🔥', focus: 30, power: 1.1, element: 'fire', target: true, desc: 'A small fire hit on one enemy' },
    { id: 'ward',  level: 1, name: 'Ward',  emoji: '🛡️', focus: 35, ward: { mult: 0.6, turns: 2 }, desc: 'Take less damage for 2 turns' },
    { id: 'push',  level: 1, name: 'Push',  emoji: '💨', focus: 25, power: 0.5, push: 60, target: true, desc: 'Shove an enemy: its next move comes later' },
    // v1.52 (plans/MQ6.md, Main Quest 6): learned from Pip's tool (fact magic:draw), not by level. Wording approved.
    { id: 'draw',  level: 1, fact: 'magic:draw', name: 'Draw', emoji: '🌀', focus: 25, strip: true, target: true, desc: 'Pull her fire out of something. In a fight: takes a buff or a burn off an enemy.' },
  ],
};
