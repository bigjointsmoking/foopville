// ============================================================
// VILLAGER HOMES + FREELOADERS (v1.70). No drawing. Numbers in data/homes.js.
//   FUP.homes        fix a villager's home (Restoration Board), their new greetings, the daily gift
//   FUP.freeloaders  befriended animals living on your plot, their gifts, Shoo
// A fixed home = fact 'home:<npc id>'.
// ============================================================
window.FUP = window.FUP || {};

FUP.homes = {
  // got: { npc: the day you last got their gift }
  state: { got: {} },
  reset() { this.state = { got: {} }; },
  D() { return FUP.homeFixData; },
  def(npc) { return this.D().homes[npc]; },
  list() { return this.D().order; },
  fixed(npc) { return FUP.facts.has('home:' + npc); },
  fixedList() { return this.list().filter(n => this.fixed(n)); },
  npcName(npc) { return ((FUP.villageData.npcs || {})[npc] || {}).name || npc; },

  // ---------- Fixing ----------
  price(npc) { const c = this.def(npc).cost, cut = FUP.unlocks.perkSum('buildCut'); return { ...c, coins: Math.round((c.coins || 0) * (1 - cut)) }; },
  why(npc) {
    const d = this.def(npc), out = [];
    if (this.fixed(npc)) return ['Fixed'];
    if (FUP.skills.level('building') < d.level) out.push(`Building ${d.level}`);
    if (!out.length && !FUP.req.canPay(this.price(npc), { npc: 'carpenter' })) out.push('Not enough coins or materials');
    return out;
  },
  xpFor(npc) { return Math.round((this.def(npc).cost.coins || 0) * this.D().xpPerCoin); },
  // 'ok' | 'fixed' | 'locked' | 'broke'
  fix(npc, where = null) {
    const d = this.def(npc);
    if (!d) return 'locked';
    if (this.fixed(npc)) return 'fixed';
    if (FUP.skills.level('building') < d.level) return 'locked';
    if (!FUP.req.pay(this.price(npc), { npc: 'carpenter' })) return 'broke';
    FUP.facts.set('home:' + npc, 1);
    FUP.skills.addXp('building', this.xpFor(npc), where);
    return 'ok';
  },

  // ---------- After it's fixed ----------
  greetLines(npc) { return this.fixed(npc) ? this.def(npc).greet : null; },
  giftReady(npc) { return this.fixed(npc) && this.state.got[npc] !== FUP.clock.day(); },
  // Talking to them: once a day, their gift. Returns the gift text or null.
  claimGift(npc) {
    if (!this.giftReady(npc)) return null;
    this.state.got[npc] = FUP.clock.day();
    return this.give(npc, 1);
  },
  // Hand over npc's gift (mult: the Parlor's Good China). Returns what you got, as text.
  give(npc, mult = 1) {
    const d = this.def(npc);
    if (d.gift.line) { const s = d.stories || []; return s.length ? `"${s[FUP.clock.day() % s.length]}"` : null; }
    return this.giveSpec(d.gift, mult);
  },
  // A gift spec (data/homes.js) -> into your bag / pouch / purse. Returns text ('2 Plank', '17 🪙') or 'nothing (no room)'.
  giveSpec(g, mult = 1, rng = Math.random) {
    const run = FUP.run, name = id => (FUP.ingredients[id] || {}).name || id;
    if (g.coins) { const n = (g.coins[0] + Math.floor(rng() * (g.coins[1] - g.coins[0] + 1))) * mult; run.coins += n; return `${n} 🪙`; }
    if (g.mat) { const n = g.n * mult; FUP.mats.add(g.mat, n); return `${n} ${FUP.salvageData.materials[g.mat].name}${n > 1 ? 's' : ''}`; }
    if (g.ammo) { const n = run.addAmmo(g.ammo, g.n * mult); return n ? `${n} ${FUP.rangedData.ammo[g.ammo].name}${n > 1 ? 's' : ''}` : 'nothing (your ammo pouch is full)'; }
    if (g.item) { let n = 0; for (let i = 0; i < g.n * mult; i++) if (run.addToBag(g.item)) n++; return n ? `${n} ${name(g.item)}` : 'nothing (your backpack is full)'; }
    if (g.seeds) {
      const G = FUP.garden, pool = Object.keys(FUP.gardenData.crops).filter(id => FUP.gardenData.crops[id].shop !== false && !FUP.gardenData.crops[id].req && G.canGrow(id));
      const got = [];
      for (let i = 0; i < g.seeds * mult && pool.length; i++) { const id = pool[Math.floor(rng() * pool.length)]; G.state.seeds[id] = G.seedCount(id) + 1; got.push(name(id)); }
      return got.length ? `seeds: ${got.join(', ')}` : 'nothing';
    }
    if (g.forage) { const got = []; for (let i = 0; i < g.forage * mult; i++) { const id = run.rollIngredient(rng); if (id && run.addToBag(id)) got.push(name(id)); } return got.length ? got.join(', ') : 'nothing (your backpack is full)'; }
    return null;
  },
};

FUP.freeloaders = {
  // home: { animal: true } · gift: { animal: true } (a gift waiting) · day: the last day gifts were rolled
  state: { home: {}, gift: {}, day: 0 },
  reset() { this.state = { home: {}, gift: {}, day: 0 }; },
  D() { return FUP.freeloaderData; },
  def(k) { return this.D().animals[k]; },
  list() { return this.D().order.filter(k => this.state.home[k]); },
  // Feed worked on this animal: it moves in (if it's one of the six and not already there). Returns true if it moved in.
  befriended(key) {
    if (!this.def(key) || this.state.home[key]) return false;
    this.state.home[key] = true;
    if (!this.state.day) this.state.day = FUP.clock.day();
    return true;
  },
  shoo(key) { delete this.state.home[key]; delete this.state.gift[key]; },
  // Each new day: a 1 in 3 chance each to leave a gift (one waiting gift each at most)
  update(day = FUP.clock.day(), rng = Math.random) {
    if (!this.state.day) { this.state.day = day; return; }
    if (day <= this.state.day) return;
    for (const k of this.list()) if (!this.state.gift[k] && rng() < this.D().giftChance) this.state.gift[k] = true;
    this.state.day = day;
  },
  hasGift(k) { return !!this.state.gift[k]; },
  takeGift(k) {
    if (!this.hasGift(k)) return null;
    const t = FUP.homes.giveSpec(this.def(k).gift);
    if (t && !/^nothing/.test(t)) delete this.state.gift[k];
    return t;
  },
};
