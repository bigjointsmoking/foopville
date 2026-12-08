// ============================================================
// RIZZ — temperaments, knowing an enemy, failed Charms (v1.72, plans/RIZZ_1.md).
// Numbers: data/balance.js (charmFail, knowCharm*). Temperaments: data/families.js tempers.
// Knowledge lives in facts ('know:<enemy>' = fights finished, 'temper:<enemy>' = revealed early),
// so it is saved per slot, wiped by a new life (Hardcore), kept by a Normal death.
// ============================================================
window.FUP = window.FUP || {};

FUP.rizz = {
  // The enemy's temperament ({ id, name, odds, win, fail }), or null (no family)
  temper(key) {
    const fam = FUP.families.of(key);
    const t = fam && FUP.families.tempers[fam.id];
    return t ? Object.assign({ id: fam.id }, t) : null;
  },
  known(key) { return FUP.facts.get('know:' + key); },
  // Extra Charm chance from knowing this kind of enemy
  knowBonus(key) { const b = FUP.balance; return Math.min(b.knowCharmCap, this.known(key) * b.knowCharmPer); },
  // Everything a Charm adds on this enemy (knowledge + temperament)
  charmExtra(key) { const t = this.temper(key); return this.knowBonus(key) + (t ? t.odds : 0); },
  revealed(key) { return FUP.facts.has('temper:' + key) || this.known(key) >= FUP.balance.knowReveal; },
  // What shows next to its name in a fight: '' (no family), '???' or the temperament's name
  tag(key) { const t = this.temper(key); return !t ? '' : this.revealed(key) ? t.name : '???'; },

  // A failed Charm: 'fluster' | 'learn' | 'focus' | 'angry'. calm = Silver Tongue.
  failRoll(calm, r = Math.random()) {
    const f = FUP.balance.charmFail;
    const angry = calm ? f.angrySilver : f.angry;
    const rest = f.fluster + f.learn + f.focus, scale = (1 - angry) / rest;   // the other three share what's left
    if ((r -= f.fluster * scale) < 0) return 'fluster';
    if ((r -= f.learn * scale) < 0) return 'learn';
    if ((r -= f.focus * scale) < 0) return 'focus';
    return 'angry';
  },
  // "You learn something": shows the temperament; already shown = one more fight known
  learn(key) {
    if (this.temper(key) && !this.revealed(key)) FUP.facts.add('temper:' + key);
    else FUP.facts.add('know:' + key);
  },
  // A fight you finished: each kind you beat, charmed or fed counts once
  finishedFight(keys) { for (const k of new Set(keys)) FUP.facts.add('know:' + k); },
};
