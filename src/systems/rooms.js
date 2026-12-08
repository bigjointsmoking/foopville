// ============================================================
// ROOM RULES (v1.70) — building rooms, tearing them down, the Honest / Flashy upgrades,
// and what each room does (greenhouse pots, the root cellar, the tank, the parlor, trophies, films).
// No drawing. Numbers in data/rooms.js. Comfort and Rested: src/systems/comfort.js.
// Rooms sit in fixed slots (0-5): slot i's furniture lives in placement zone 'room<i>'.
// ============================================================
window.FUP = window.FUP || {};

FUP.rooms = {
  // built: [ { id, up: null | 'honest' | 'flashy' } | null ] (one per slot)
  // pots: { slot index: { crop, at (ms), need (s), yield, left } } · cellar: [{ dish, at (ms) }] · tank: [fish id]
  // parlor: { got: { npc: day } } (parlor gifts claimed)
  state: { built: [], pots: {}, cellar: [], tank: [], parlor: { got: {} } },
  reset() { this.state = { built: [], pots: {}, cellar: [], tank: [], parlor: { got: {} } }; },
  now() { return Date.now(); },
  D() { return FUP.roomData; },
  def(id) { return this.D().rooms[id]; },

  // ---------- Slots ----------
  houseIndex() { return Math.min(FUP.house.state.houses || 0, this.D().slots.length - 1); },
  slots() { return this.D().slots[this.houseIndex()]; },
  slotOf(id) { return this.state.built.findIndex(r => r && r.id === id); },
  has(id) { return this.slotOf(id) >= 0; },
  at(slot) { return this.state.built[slot] || null; },
  // Every built room: [{ slot, id, up }]
  list() { return this.state.built.map((r, slot) => r && { slot, id: r.id, up: r.up }).filter(Boolean); },
  freeSlot() { for (let i = 0; i < this.slots(); i++) if (!this.state.built[i]) return i; return -1; },

  // ---------- Building ----------
  cut() { return FUP.unlocks.perkSum('buildCut'); },   // the hammer
  price(id) { const c = this.def(id).cost; return { ...c, coins: Math.round((c.coins || 0) * (1 - this.cut())) }; },
  // Why you can't build it, as text (empty = you can)
  why(id) {
    const d = this.def(id), out = [];
    if (this.has(id)) return ['Built'];
    if (FUP.skills.level(d.skill || 'building') < d.level) out.push(`${FUP.req.skillName(d.skill || 'building')} ${d.level}`);   // (v1.80) the Home Forge needs Smithing
    if (this.freeSlot() < 0) out.push(`No free room slot (your house has ${this.slots()})`);
    if (!out.length && !FUP.req.canPay(this.price(id), { npc: 'carpenter' })) out.push('Not enough coins or planks');
    return out;
  },
  // 'ok' | 'built' | 'locked' | 'full' | 'broke'
  build(id) {
    const d = this.def(id);
    if (!d) return 'locked';
    if (this.has(id)) return 'built';
    if (FUP.skills.level(d.skill || 'building') < d.level) return 'locked';
    const slot = this.freeSlot();
    if (slot < 0) return 'full';
    if (!FUP.req.pay(this.price(id), { npc: 'carpenter' })) return 'broke';
    this.state.built[slot] = { id, up: null };
    FUP.skills.addXp('building', Math.round((d.cost.coins || 0) * FUP.placeData.xp.perCoin));
    FUP.facts.set('room:' + id, 1);
    return 'ok';
  },
  // Tear it down (no refund). What's in it comes back first: dishes and fish to the backpack,
  // a grown crop to the backpack, a growing one gives its seed back, furniture to your pocket.
  // Anything that doesn't fit stays, and so does the room. Returns true when it's gone.
  tearDown(id) {
    const slot = this.slotOf(id);
    if (slot < 0) return true;
    const run = FUP.run;
    if (id === 'cellar') this.state.cellar = this.state.cellar.filter(c => { const d = this.cellarDish(c); if (!run.canAddDish(d.name, d.tier)) return true; run.satchel.push(d); return false; });
    if (id === 'aquarium') this.state.tank = this.state.tank.filter(f => !run.addToBag(f));
    if (id === 'greenhouse') for (const k of Object.keys(this.state.pots)) {
      const p = this.state.pots[k];
      if (this.potReady(+k)) { while (p.left > 0 && run.addToBag(p.give || p.crop)) p.left--; if (p.left <= 0) delete this.state.pots[k]; }
      else { FUP.garden.state.seeds[p.crop] = FUP.garden.seedCount(p.crop) + 1; delete this.state.pots[k]; }
    }
    const left = (id === 'cellar' && this.state.cellar.length) || (id === 'aquarium' && this.state.tank.length) || (id === 'greenhouse' && Object.keys(this.state.pots).length);
    if (left) return false;
    for (const p of FUP.place.list('room' + slot).slice()) FUP.place.take(p.uid);
    this.state.built[slot] = null;
    return true;
  },

  // ---------- Honest / Flashy ----------
  up(id) { const s = this.slotOf(id); return s >= 0 ? this.state.built[s].up : null; },
  upDef(id) { const u = this.up(id); return u && this.D().upgrades[id] ? this.D().upgrades[id][u] : null; },   // (v1.80) the Home Forge has no upgrade
  // A value from the chosen upgrade (key), else the room's own, else dflt. Only if the room is built.
  val(id, key, dflt) {
    if (!this.has(id)) return dflt;
    const u = this.upDef(id);
    if (u && u[key] !== undefined) return u[key];
    const d = this.def(id);
    return d[key] !== undefined ? d[key] : dflt;
  },
  upgradeCost(id) { const c = this.def(id).cost, k = this.D().upgradeShare; return { coins: Math.round((c.coins || 0) * k * (1 - this.cut())), items: { plank: Math.round(((c.items || {}).plank || 0) * k) } }; },
  // 'ok' | 'none' | 'same' | 'broke'. Switching later = pay the other side's price again.
  buyUpgrade(id, side) {
    const s = this.slotOf(id);
    if (s < 0 || !this.D().upgrades[id] || !this.D().upgrades[id][side]) return 'none';
    if (this.state.built[s].up === side) return 'same';
    if (!FUP.req.pay(this.upgradeCost(id), { npc: 'carpenter' })) return 'broke';
    this.state.built[s].up = side;
    FUP.skills.addXp('building', Math.round((this.upgradeCost(id).coins || 0) * FUP.placeData.xp.perCoin));
    return 'ok';
  },

  // ---------- What the rooms do (0 / defaults when not built) ----------
  burnCut() { return this.has('kitchen') ? this.def('kitchen').burnCut + (this.up('kitchen') === 'honest' ? this.D().upgrades.kitchen.honest.burnCut : 0) : 0; },
  extraDish() { return this.val('kitchen', 'extraDish', 0); },
  smoke() { return !!this.val('kitchen', 'smoke', false) && this.up('kitchen') === 'flashy'; },
  practiceXp() { return this.val('drill', 'practiceXp', 0.1); },
  drillTips() { return this.up('drill') === 'flashy'; },
  bedMinutes() { return this.up('rest') === 'honest' ? this.D().upgrades.rest.honest.bedMinutes : 0; },
  fireMinutes() { return this.up('rest') === 'flashy' ? this.D().upgrades.rest.flashy.fireMinutes : 0; },

  // ---------- Greenhouse pots (real time, like the farm; never need water) ----------
  potCount() { return this.val('greenhouse', 'pots', 0); },
  growMult() { return this.up('greenhouse') === 'flashy' ? this.D().upgrades.greenhouse.flashy.growMult : 1; },
  pot(i) { return this.state.pots[i] || null; },
  potReady(i) { const p = this.pot(i); return !!p && this.now() >= p.at + p.need * 1000; },
  potLeft(i) { const p = this.pot(i); return p ? Math.max(0, Math.ceil(p.at / 1000 + p.need - this.now() / 1000)) : 0; },
  // Plant a seed from your pouch. Returns true if it worked.
  plant(i, crop, rng = Math.random) {
    const G = FUP.garden, GD = FUP.gardenData, c = GD.crops[crop];
    if (i >= this.potCount() || this.pot(i) || !c || !G.canGrow(crop) || G.seedCount(crop) <= 0) return false;
    G.state.seeds[crop]--; if (!G.state.seeds[crop]) delete G.state.seeds[crop];
    const min = c.yieldMin || GD.yieldMin, max = c.yieldMax || G.maxYield(), y = min + Math.floor(rng() * (max - min + 1));
    this.state.pots[i] = { crop, give: c.gives || crop, at: this.now(), need: Math.round(G.growTime(crop) * this.growMult()), yield: y, left: y };
    G.xp(c.plantXp);
    return true;
  },
  // Harvest into the backpack. Returns how many (what doesn't fit stays in the pot).
  harvest(i) {
    const p = this.pot(i);
    if (!p || !this.potReady(i)) return 0;
    let got = 0;
    while (p.left > 0 && FUP.run.addToBag(p.give || p.crop)) { p.left--; got++; }
    if (got && !p.paid) { p.paid = true; FUP.garden.xp(FUP.gardenData.crops[p.crop].harvestXp); }
    if (p.left <= 0) delete this.state.pots[i];
    return got;
  },

  // ---------- Root Cellar (real time) ----------
  cellarHolds() { return this.val('cellar', 'holds', 0); },
  spoilDays() { return this.val('cellar', 'spoilDays', 7); },
  starDays() { return this.val('cellar', 'starDays', [1, 3]); },
  days(c) { return (this.now() - c.at) / 86400000; },
  spoiled(c) { return this.days(c) >= this.spoilDays(); },
  starsAdded(c) { return this.starDays().filter(d => this.days(c) >= d).length; },
  accepts(dish) { return !!dish && !dish.burnt && !dish.inedible; },
  // Backpack -> cellar
  store(dish) {
    const i = FUP.run.satchel.indexOf(dish);
    if (i < 0 || !this.accepts(dish) || this.state.cellar.length >= this.cellarHolds()) return false;
    this.state.cellar.push({ dish: FUP.run.satchel.splice(i, 1)[0], at: this.now() });
    return true;
  },
  // The dish as it is now: aged a star or two, or spoiled
  cellarDish(c) {
    if (this.spoiled(c)) {
      const L = this.D().leftovers, t0 = FUP.cookingData.tiers[0];
      return { name: L.name, emoji: L.emoji, tier: t0.name, tierColor: t0.color, sprite: 'dish_burnt', ids: (c.dish.ids || []).slice(), method: c.dish.method,
        burnt: true, inedible: true, heal: 0, buffs: [], resists: [], throwDamage: 1, element: 'Blunt', elementFrom: null, sell: L.sell };
    }
    // (v1.71, Jesus: "make stars count") each star gained here: +20% healing and sell price, from the dish's
    // first price (so taking it out and putting it back never stacks past the cellar's 2 stars). 5 stars at most.
    const d = { ...c.dish }, prev = d.aged || 0, now = FUP.cooking.stars(d.tier);
    const add = Math.max(0, Math.min(this.starsAdded(c), this.starDays().length - prev, 5 - now));
    if (!add) return d;
    const t = FUP.cooking.tierForStars(now + add), boost = this.def('cellar').starBoost;
    if (d.baseHeal === undefined) { d.baseHeal = d.heal || 0; d.baseSell = d.sell; }
    d.aged = prev + add;
    d.tier = t.name; d.tierColor = t.color;
    d.heal = Math.round(d.baseHeal * (1 + boost * d.aged));
    if (d.baseSell !== undefined) d.sell = Math.round(d.baseSell * (1 + boost * d.aged));
    return d;
  },
  // Cellar -> backpack (needs room)
  takeOut(i) {
    const c = this.state.cellar[i];
    if (!c) return false;
    const d = this.cellarDish(c);
    if (!FUP.run.canAddDish(d.name, d.tier)) return false;
    FUP.run.satchel.push(d);
    this.state.cellar.splice(i, 1);
    return true;
  },

  // ---------- Aquarium ----------
  fishIds() { return Object.keys((FUP.fishData || {}).fish || {}); },
  // Fish in your backpack that could go in the tank (a kind not in it yet)
  tankable() { return this.fishIds().filter(f => FUP.run.bagCount(f) > 0 && !this.state.tank.includes(f)); },
  addFish(f) {
    if (!this.has('aquarium') || this.state.tank.includes(f) || FUP.run.bagCount(f) <= 0) return false;
    FUP.run.takeFromBag([f]);
    this.state.tank.push(f);
    return true;
  },
  takeFish(f) {
    const i = this.state.tank.indexOf(f);
    if (i < 0 || !FUP.run.addToBag(f)) return false;
    this.state.tank.splice(i, 1);
    return true;
  },

  // ---------- Trophy Hall ----------
  // Beaten bosses (and mini-bosses with Sturdy Plinths): [{ key, name, emoji, sprite, mini }]
  trophies() {
    if (!this.has('trophy')) return [];
    const minis = this.up('trophy') === 'honest';
    return Object.entries(FUP.enemies).filter(([k, e]) => (e.boss || (minis && e.miniBoss)) && FUP.facts.has('boss:' + k))
      .map(([k, e]) => ({ key: k, name: e.name, emoji: e.emoji, sprite: e.sprite, mini: !e.boss }));
  },

  // ---------- Parlor ----------
  visitorCount() { return this.val('parlor', 'visitors', 0); },
  giftMult() { return this.up('parlor') === 'flashy' ? this.D().upgrades.parlor.flashy.giftMult : 1; },
  // Today's visitors: villagers whose homes you fixed, picked by the day (same all day)
  visitors(day = FUP.clock.day()) {
    if (!this.has('parlor') || !FUP.homes) return [];
    const pool = FUP.homes.fixedList().slice();
    const out = [];
    let seed = day * 7919;
    while (pool.length && out.length < this.visitorCount()) { seed = (seed * 48271) % 2147483647; out.push(pool.splice(seed % pool.length, 1)[0]); }
    return out;
  },
  parlorClaimed(npc) { return this.state.parlor.got[npc] === FUP.clock.day(); },
  // The visitor's gift (once a day each). Returns the gift text or null.
  parlorGift(npc) {
    if (!this.visitors().includes(npc) || this.parlorClaimed(npc)) return null;
    this.state.parlor.got[npc] = FUP.clock.day();
    return FUP.homes.give(npc, this.giftMult());
  },

  // ---------- Cinema ----------
  // Cutscenes you've seen: played since v1.70 (fact cs:<id>), or part of a quest you've finished
  seen(id) {
    if (FUP.facts.has('cs:' + id)) return true;
    for (const [qid, q] of Object.entries((FUP.questData && FUP.questData.quests) || {})) {
      if ((q.steps || []).some(s => s.cutscene === id) && FUP.quests.done(qid)) return true;
    }
    return false;
  },
  films() {
    const S = (FUP.cutsceneData && FUP.cutsceneData.scenes) || {};
    return Object.keys(S).filter(id => this.seen(id)).map(id => ({ id, title: ((S[id].steps || []).find(s => s.caption) || {}).caption || id }));
  },
};
