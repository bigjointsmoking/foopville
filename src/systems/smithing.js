// ============================================================
// SMITHING RULES (v1.80, plans/CAVES_SMITHING.md). No drawing. Numbers in data/smithing.js.
//   FUP.forge.has()                 the annex is fixed or you have a Home Forge (where you can smith)
//   Smelting (one furnace queue, shared by the annex and the Home Forge):
//     canSmelt(bar) / maxSmelt(bar) / smelt(bar, n) -> 'ok' | 'locked' | 'broke' | 'full' | 'busy'
//     tick(dt) (once a second of play) · collect() -> bars moved to the pouch
//   Hammering: recipe(id) / why(id) -> [] or reasons / make(id) -> { ok, text } (pays, gives the thing, XP)
// Saved (src/systems/save.js 'forge'). Hardcore: wiped with everything. Normal: kept.
// ============================================================
window.FUP = window.FUP || {};

FUP.forge = {
  // furnace: { bar, left (bars still to smelt), done (bars waiting), t (seconds towards the next) }
  state: { furnace: null },
  reset() { this.state = { furnace: null }; },
  D() { return FUP.smithData; },
  lvl() { return FUP.skills.level('smithing'); },
  has() { return FUP.facts.has('repair:forge_annex') || (FUP.rooms && FUP.rooms.has && FUP.rooms.has('forge')); },

  // ---------- Smelting ----------
  bar(id) { return this.D().bars[id]; },
  barName(id) { return FUP.mats.info(id).name; },
  // How many of this bar the ore you carry (backpack + pantry) can make
  maxSmelt(id) {
    const b = this.bar(id);
    return Math.min(...Object.entries(b.ore).map(([o, n]) => Math.floor(FUP.req.itemCount(o) / n)));
  },
  busy() { const f = this.state.furnace; return !!(f && (f.left > 0 || f.done > 0)); },
  // Put n bars' worth of ore in. One kind at a time; the furnace must be empty (collect first).
  smelt(id, n) {
    const b = this.bar(id);
    if (!b || this.lvl() < b.level) return 'locked';
    if (this.busy()) return 'busy';
    n = Math.min(n, this.D().furnaceHold);
    if (n < 1 || this.maxSmelt(id) < n) return 'broke';
    const items = {};
    for (const [o, k] of Object.entries(b.ore)) items[o] = k * n;
    if (!FUP.req.pay({ items })) return 'broke';
    this.state.furnace = { bar: id, left: n, done: 0, t: 0 };
    return 'ok';
  },
  // Called once per second of play: a bar drops every `seconds`; each bar gives its Smithing XP as it drops
  tick(dt = 1) {
    const f = this.state.furnace;
    if (!f || f.left <= 0) return;
    f.t += dt;
    const b = this.bar(f.bar);
    while (f.left > 0 && f.t >= b.seconds) {
      f.t -= b.seconds; f.left--; f.done++;
      FUP.skills.addXp('smithing', b.xp);
    }
    if (f.left <= 0) f.t = 0;
  },
  secondsLeft() { const f = this.state.furnace; return f && f.left > 0 ? Math.ceil((f.left - 1) * this.bar(f.bar).seconds + this.bar(f.bar).seconds - f.t) : 0; },
  // Bars waiting -> the pouch. Returns { bar, n } (n = 0: nothing waiting)
  collect() {
    const f = this.state.furnace;
    if (!f || !f.done) return { bar: f ? f.bar : null, n: 0 };
    const n = f.done;
    FUP.mats.add(f.bar, n);
    f.done = 0;
    if (f.left <= 0) this.state.furnace = null;
    return { bar: f.bar, n };
  },

  // ---------- Hammering ----------
  recipes(tab) { return this.D().recipes.filter(r => !tab || r.tab === tab); },
  recipe(id) { return this.D().recipes.find(r => r.id === id); },
  // The thing a recipe makes, for the list: { name, emoji, sub }
  label(r) {
    if (r.kind === 'mats') { const m = FUP.mats.info(r.mat); return { name: `${m.name} x${r.n}`, emoji: m.emoji, sub: 'For Building' }; }
    if (r.kind === 'ammo') { const a = FUP.rangedData.ammo[r.ammo]; return { name: `${a.name} x${r.n}`, emoji: a.emoji, sub: `Slingshot ammo (x${a.power} power)` }; }
    if (r.kind === 'place') { const p = FUP.placeData.items[r.place]; return { name: p.name, emoji: p.emoji, sub: `Decoration: place it with 🔨 Build · ${p.blurb}` }; }
    if (r.kind === 'tool') { const t = FUP.toolData.lines[r.line].tiers[r.tier]; return { name: t.name, emoji: FUP.toolData.lines[r.line].emoji || '🛠️', sub: `${FUP.toolData.lines[r.line].name} · ${t.blurb}` }; }
    const g = FUP.gearData.items[r.gear], name = g.names ? g.names[FUP.run.weapon] : g.name;
    return { name: name + (g.cut ? ` (${FUP.gearData.cutNames[g.cut]})` : ''), emoji: g.emoji, sub: `${FUP.gearData.slotNames[g.slot]} · ${FUP.gear.statText(g.stats)}` + (FUP.unlocks.wearText(r.gear) ? ` · wear: ${FUP.unlocks.wearText(r.gear)}` : '') };
  },
  // Why you can't make it right now (empty = you can)
  why(id) {
    const r = this.recipe(id), out = [];
    if (!r) return ['Unknown'];
    if (this.lvl() < r.level) out.push(`Smithing ${r.level} (you: ${this.lvl()})`);
    if (r.kind === 'tool' && FUP.tools.tier(r.line) >= r.tier) out.push('You already have it (or better)');
    if (r.kind === 'tool') { const t = FUP.toolData.lines[r.line].tiers[r.tier]; if (t.req && !FUP.req.met(t.req)) out.push(...FUP.req.missing(t.req)); }
    if (r.kind === 'ammo' && FUP.run.ammoCount(r.ammo) >= FUP.run.ammoMax()) out.push('Your ammo pouch is full');
    if (r.kind === 'gear' && !FUP.run.canAddGear() && !this.wearsFree(r.gear)) out.push('No room in your backpack');
    if (!out.length && !FUP.req.canPay(r.cost)) out.push('Not enough bars, materials or coins yet');
    return out;
  },
  wearsFree(key) { const g = FUP.gearData.items[key]; return !FUP.run.equipped[g.slot] && FUP.unlocks.canWear(key); },
  // Pay, then give the thing. Returns { ok: true, text } or { ok: false, why }
  make(id, where = null) {
    const r = this.recipe(id), why = this.why(id);
    if (why.length) return { ok: false, why };
    if (!FUP.req.pay(r.cost)) return { ok: false, why: ['Not enough'] };
    let text = this.label(r).name;
    if (r.kind === 'mats') FUP.mats.add(r.mat, r.n);
    else if (r.kind === 'ammo') FUP.run.addAmmo(r.ammo, r.n);
    else if (r.kind === 'place') FUP.place.state.owned[r.place] = FUP.place.ownedCount(r.place) + 1;
    else if (r.kind === 'tool') FUP.tools.state[r.line] = r.tier;
    else if (r.kind === 'gear' && !FUP.run.buy(r.gear, 0)) { FUP.req.refund && FUP.req.refund(r.cost); return { ok: false, why: ['No room in your backpack'] }; }
    FUP.skills.addXp('smithing', r.xp, where);
    FUP.facts.add('smith:' + id);
    return { ok: true, text, xp: r.xp };
  },
};

// Smelts on play time: once a second while the clock runs (like the sawmill)
if (FUP.clock) FUP.clock.every(1, 'forge', () => FUP.forge.tick(1));
