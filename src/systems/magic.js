// ============================================================
// MAGIC RULES (v1.51, data/magic.js). No drawing.
//   learned() · hasStaff() · bareHere() · spells() → what you can cast right now · xp(n) → boosted Magic XP
//   restoreStaff() → a line if the Blacksmith had to hand the staff back (lost at the grave)
// ============================================================
window.FUP = window.FUP || {};

FUP.magic = {
  learned() { return !!(FUP.facts && FUP.facts.has(FUP.magicData.fact)); },
  hasStaff() { const eq = FUP.run && FUP.run.equipped; return !!(eq && eq.staff && eq.staff.staff); },   // (v1.74) its own slot
  // In the elders' practice hall (Main Quest 5): Ember works bare-handed there
  bareHere() { const f = FUP.run && FUP.run.forest; return !!(f && f.raid && f.raid.hall); },
  spells() {
    const D = FUP.magicData;
    if (!this.learned()) return [];
    if (this.hasStaff()) return D.spells.filter(s => s.level <= FUP.skills.level('magic') && (!s.fact || FUP.facts.has(s.fact)));   // (v1.52) Draw: learned in Main Quest 6
    if (this.bareHere()) return D.spells.filter(s => s.id === D.bareHanded.spell);
    return [];
  },
  bare() { return !this.hasStaff(); },
  xp(n) {
    const lv = FUP.skills.level('magic'), b = FUP.magicData.xpBoost.find(x => lv < x.below);
    return Math.round(n * (b ? b.mult : 1));
  },
  // (v1.60, plans/MQ8.md MQ8-C) Her now-and-then lines: once each per life, only with Vessa's Staff in your ranged slot
  // (otherwise the line waits, Jesus). Returns the narrator key to say (data/narrator.js vessa_<id>), or null.
  vessaLine(id) {
    const eq = FUP.run && FUP.run.equipped, f = 'vessa:said:' + id;
    if (!FUP.facts.has('staff:vessa') || !(eq && eq.staff && eq.staff.key === 'vessa_staff') || FUP.facts.has(f)) return null;
    FUP.facts.set(f, 1);
    return 'vessa_' + id;
  },
  // Do you own the staff anywhere (worn, in the backpack, at home)?
  ownsStaff() {
    const isStaff = it => it && it.staff;
    const eq = (FUP.run && FUP.run.equipped) || {};
    if (Object.values(eq).some(isStaff)) return true;
    if (((FUP.run && FUP.run.stash) || []).some(isStaff)) return true;
    return ((FUP.house && FUP.house.state && FUP.house.state.gear) || []).some(isStaff);
  },
  // (Plan: the staff is gear, lost at the grave like other carried gear; the Blacksmith hands it back, like the staff thread.)
  // Called when you get home: if you were given the staff and it's gone (and not waiting in a grave), it's in your storage again.
  restoreStaff() {
    if (!FUP.facts.has('magic:staff') || this.ownsStaff()) return null;
    if (FUP.grave && FUP.grave.state && (FUP.grave.state.gear || []).some(it => it && it.staff)) return null;   // still lying in your grave: go and get it
    FUP.house.state.gear = FUP.house.state.gear || [];
    FUP.house.state.gear.push(FUP.gear.fromShop(FUP.facts.has('staff:vessa') ? 'vessa_staff' : 'elder_staff'));   // (v1.60) after the ending it's Vessa's Staff
    return FUP.narrator.staffBack ? FUP.narrator.staffBack[0] : 'The Blacksmith has the staff back. It\'s in your storage.';
  },
  // (v1.73) The reaction a spell sets off on this mark ('fire' | 'acid' | 'poison'), or null
  reaction(mark, spellId) { return (FUP.magicData.reactions || []).find(r => r.mark === mark && r.spell === spellId) || null; },
  found(id) { return FUP.facts.has('reaction:' + id); },
};
