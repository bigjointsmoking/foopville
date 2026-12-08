// ============================================================
// MINING RULES (v1.80, plans/CAVES_SMITHING.md). No drawing. Numbers in data/mining.js.
//   FUP.mining.spots(region) / rock(oreId) / ready(region, i) / why(oreId)
//   FUP.mining.seconds(oreId)   how long a swing takes with your pick and perks
//   FUP.mining.mine(region, i, rng, where)  -> { ore, n, gem, xp, full } or null
// A broken rock comes back after regrowSeconds of PLAY (FUP.clock.now()). Saved (src/systems/save.js 'mining').
// ============================================================
window.FUP = window.FUP || {};

FUP.mining = {
  // broken: { 'region:index': play second it broke }
  state: { broken: {} },
  reset() { this.state = { broken: {} }; },
  D() { return FUP.mineData; },

  spots(region) { return this.D().spots[region] || []; },
  rock(oreId) { return this.D().rocks[oreId]; },
  key(region, i) { return region + ':' + i; },
  regrow() { return this.D().regrowSeconds * (1 - FUP.unlocks.perkBest('regrowCut', 0)); },
  // Seconds of play until this rock is back (0 = ready)
  wait(region, i, now = FUP.clock.now()) {
    const t = this.state.broken[this.key(region, i)];
    return t == null ? 0 : Math.max(0, t + this.regrow() - now);
  },
  ready(region, i, now) { return this.wait(region, i, now) <= 0; },
  // null = you can mine it, otherwise why not ('Mining 15')
  why(oreId) {
    const r = this.rock(oreId), have = FUP.skills.level('mining');
    return have >= r.level ? null : `Mining ${r.level} (you: ${have})`;
  },
  // Pick + Swing perks (they multiply), never quicker than minSeconds
  seconds(oreId) {
    const base = this.rock(oreId).seconds, pick = FUP.tools.current('pick').pickSpeed || 0, perks = Math.min(0.8, FUP.unlocks.perkSum('swingCut'));
    return Math.max(this.D().minSeconds, Math.round(base * (1 - pick) * (1 - perks) * 100) / 100);
  },
  gemChance() { return this.D().gemChance * FUP.unlocks.perkBest('gemMult', 1); },

  // Break rock i: ore (and maybe a second one, and a gem) into the backpack, Mining XP.
  // full = no room for the ore (the rock stays: nothing taken, no XP).
  mine(region, i, rng = Math.random, where = null) {
    const s = this.spots(region)[i];
    if (!s || !this.ready(region, i) || this.why(s.ore)) return null;
    const run = FUP.run;
    if (!run.canAddIng(s.ore)) return { full: true, ore: s.ore };
    let n = 0;
    if (run.addToBag(s.ore)) n++;
    if (rng() < FUP.unlocks.perkBest('doubleOre', 0) && run.addToBag(s.ore)) n++;   // Double Strike perks
    const gem = rng() < this.gemChance() && run.addToBag('rough_gem');
    const xp = this.rock(s.ore).xp * n;
    this.state.broken[this.key(region, i)] = FUP.clock.now();
    FUP.skills.addXp('mining', xp, where);
    FUP.facts.add('ore:' + s.ore, n);
    if (gem) FUP.facts.add('ore:rough_gem');
    return { ore: s.ore, n, gem: !!gem, xp };
  },
  gotText(r) {
    const I = FUP.ingredients;
    return `+${r.n} ${I[r.ore].emoji} ${I[r.ore].name}` + (r.gem ? `  +1 ${I.rough_gem.emoji} Rough Gem!` : '');
  },
};
