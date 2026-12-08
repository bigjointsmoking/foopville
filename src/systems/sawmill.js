// ============================================================
// SAWMILL RULES (v1.69) — Bark in, Planks out over play time, upgrades.
// No drawing. Numbers in data/sawmill.js. One entry per placed sawmill,
// keyed by the placed thing's uid (src/systems/place.js).
// ============================================================
window.FUP = window.FUP || {};

FUP.sawmill = {
  // byUid: { uid: { tier, bark, planks, t } }   (t = play seconds sawn towards the next Plank)
  state: { byUid: {} },
  reset() { this.state = { byUid: {} }; },

  placed() { return FUP.place.state.placed.filter(p => (FUP.place.item(p.item) || {}).sawmill); },
  get(uid) {
    if (!this.state.byUid[uid]) this.state.byUid[uid] = { tier: 0, bark: 0, planks: 0, t: 0 };
    return this.state.byUid[uid];
  },
  tier(uid) { return FUP.sawmillData.tiers[this.get(uid).tier]; },
  nextTier(uid) { return FUP.sawmillData.tiers[this.get(uid).tier + 1] || null; },
  hold(uid) { return this.tier(uid).hold; },
  seconds(uid) { return this.tier(uid).seconds || FUP.sawmillData.seconds; },
  barkPer() { return FUP.place.plankBark(); },   // same as the sawhorse (Tidy Saw: 2)

  // Why it isn't sawing: 'full' (40 Planks waiting) | 'noBark' | null (it's sawing)
  paused(uid) {
    const s = this.get(uid);
    if (s.planks >= FUP.sawmillData.waitMax) return 'full';
    if (s.bark < this.barkPer()) return 'noBark';
    return null;
  },

  // Bark you have that could go in (backpack + pantry)
  barkYouHave() { return FUP.req.itemCount('bark'); },
  // Put as much Bark in as fits: backpack first, then the pantry. Returns how much went in.
  addBark(uid) {
    const s = this.get(uid), n = Math.min(this.hold(uid) - s.bark, this.barkYouHave());
    if (n <= 0 || !FUP.req.pay({ items: { bark: n } })) return 0;
    s.bark += n;
    return n;
  },

  // Called once per second of play (FUP.clock.every, below)
  tick(dt = 1) {
    for (const p of this.placed()) {
      const s = this.get(p.uid);
      if (this.paused(p.uid)) { s.t = 0; continue; }   // no saved-up time: a refill starts from zero
      s.t += dt;
      if (s.t < this.seconds(p.uid)) continue;
      s.t = 0;
      s.bark -= this.barkPer();
      s.planks++;
    }
  },

  // Planks -> your materials pouch (where every Plank lives; it never fills up). Returns how many.
  collect(uid) {
    const s = this.get(uid), n = s.planks;
    if (n) FUP.mats.add('plank', n);
    s.planks = 0;
    return n;
  },

  // The next upgrade's cost after the hammer's discount (data/tools.js buildCut)
  upgradeCost(uid) {
    const n = this.nextTier(uid);
    return n ? { ...n.cost, coins: Math.round((n.cost.coins || 0) * (1 - FUP.unlocks.perkSum('buildCut'))) } : null;
  },
  // 'ok' | 'max' | 'locked' | 'broke'
  upgrade(uid) {
    const n = this.nextTier(uid);
    if (!n) return 'max';
    if (!FUP.req.met(n.req)) return 'locked';
    if (!FUP.req.pay(this.upgradeCost(uid), { npc: 'carpenter' })) return 'broke';
    this.get(uid).tier++;
    FUP.skills.addXp('building', Math.round((n.cost.coins || 0) * FUP.placeData.xp.perCoin));
    return 'ok';
  },

  // Taken back into your pocket (same rule as the stall): Planks go to the pouch, Bark to the backpack.
  // Bark that doesn't fit stays in the mill, and the mill stays put. Returns true when it's empty and closed.
  closeDown(uid) {
    const s = this.state.byUid[uid];
    if (!s) return true;
    this.collect(uid);
    while (s.bark > 0 && FUP.run.addToBag('bark')) s.bark--;
    if (s.bark > 0) return false;
    delete this.state.byUid[uid];
    return true;
  },
};

// Saws on play time: once a second while the clock runs (not on the title, not while the game is closed)
if (FUP.clock) FUP.clock.every(1, 'sawmill', () => FUP.sawmill.tick(1));
