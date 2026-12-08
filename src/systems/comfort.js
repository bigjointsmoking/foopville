// ============================================================
// COMFORT + RESTED (v1.70). No drawing. Numbers in data/rooms.js.
//   Comfort: furniture at home (each kind once), rooms, story keepsakes, boss trophies, fish in the tank.
//   Rested: starts when you sleep in your bed (or sit by the Rest Room's fire). It lasts
//   5 min of play + 1 min per Comfort (60 at most). While Rested, outside the village and out of
//   fights, you heal 1% of your max HP every 15 seconds. It never gets stronger, only longer.
// ============================================================
window.FUP = window.FUP || {};

FUP.comfort = {
  // left = seconds of Rested left (play time) · t = seconds towards the next heal
  state: { left: 0, t: 0 },
  reset() { this.state = { left: 0, t: 0 }; },
  D() { return FUP.roomData; },

  // ---------- Comfort ----------
  // [{ label, n }] where each point comes from
  parts() {
    const D = this.D(), R = FUP.rooms, out = [];
    // Furniture inside your home and its rooms: each kind counts once
    const kinds = new Set(FUP.place.state.placed.filter(p => p.zone === 'home' || /^room\d$/.test(p.zone)).map(p => p.item));
    for (const k of kinds) if (D.furniture[k]) out.push({ label: FUP.place.item(k).name, n: D.furniture[k] });
    // Rooms
    for (const r of R.list()) {
      const d = R.def(r.id);
      out.push({ label: d.name, n: D.comfortEach + (d.comfort || 0) });
      if (r.up === 'flashy') out.push({ label: `${D.upgrades[r.id].flashy.name} (Flashy)`, n: D.flashyComfort });
      if (r.up === 'honest' && D.upgrades[r.id].honest.comfort) out.push({ label: D.upgrades[r.id].honest.name, n: D.upgrades[r.id].honest.comfort });
    }
    // Story keepsakes you hold
    for (const k of D.keepsakes) if (this.holds(k)) out.push({ label: k.name, n: k.comfort });
    // Boss trophies (Trophy Hall)
    const each = R.up('trophy') === 'flashy' ? D.upgrades.trophy.flashy.bossComfort : D.bossComfort;
    for (const t of R.trophies()) out.push({ label: `Trophy: ${t.name}`, n: t.mini ? D.bossComfort : each });
    // (v1.77) a friend's perk: the Old-timer at 5 hearts
    if (FUP.friends && FUP.friends.perk('comfort')) out.push({ label: 'Friend: the Old-timer', n: FUP.friends.perk('comfort') });
    // Fish in the tank (Aquarium)
    if (R.has('aquarium')) for (const f of R.state.tank) {
      const rare = R.up('aquarium') === 'honest' && D.rareFish.includes(f);
      out.push({ label: `Fish: ${(FUP.ingredients[f] || {}).name || f}`, n: rare ? D.upgrades.aquarium.honest.rareComfort : 1 });
    }
    return out;
  },
  total() { return this.parts().reduce((t, p) => t + p.n, 0); },
  // A keepsake you hold: an item (backpack, pantry, pouch), a fact, or a piece of gear (worn, carried, stored)
  holds(k) {
    if (k.fact) return FUP.facts.has(k.fact);
    if (k.id) return FUP.req.itemCount(k.id) > 0;
    if (k.gear) {
      const run = FUP.run, all = [...Object.values(run.equipped || {}), ...(run.stash || []), ...((FUP.house.state || {}).gear || [])];
      return all.some(g => g && g.key === k.gear);
    }
    return false;
  },

  // ---------- Rested ----------
  minutes() { const R = this.D().rested; return Math.min(R.maxMinutes, R.baseMinutes + R.perComfort * this.total()); },
  // Start (or refresh) Rested. extra = bonus minutes (the Proper Mattress, the Velvet Chaise). Never shortens it.
  rest(extra = 0) {
    const secs = (this.minutes() + extra) * 60;
    this.state.left = Math.max(this.state.left, secs);
    this.state.t = 0;
    return Math.round(this.state.left / 60);
  },
  active() { return this.state.left > 0; },
  minutesLeft() { return Math.ceil(this.state.left / 60); },
  // Where the trickle works: out in a region or the raid, not in a fight, not in the village
  outThere() {
    const S = FUP.game && FUP.game.scene;
    if (!S) return false;
    return (S.isActive('World') || S.isActive('Raid')) && !S.isActive('Battle');
  },
  // Once a second of play (FUP.clock.every, below)
  tick(dt = 1, out = this.outThere()) {
    if (this.state.left <= 0) return 0;
    this.state.left = Math.max(0, this.state.left - dt);
    if (!out) return 0;
    this.state.t += dt;
    const R = this.D().rested;
    if (this.state.t < R.healEvery) return 0;
    this.state.t = 0;
    const run = FUP.run, max = run.maxHp(), hp = run.currentHp();
    if (run.hp === null || hp >= max) return 0;
    const n = Math.max(1, Math.round(max * R.healShare));
    run.hp = Math.min(max, hp + n);
    return n;
  },
};

if (FUP.clock) FUP.clock.every(1, 'rested', () => FUP.comfort.tick(1));
