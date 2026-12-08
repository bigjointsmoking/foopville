// ============================================================
// PAPERWORK RULES — the Quest Board Keeper's endless tasks (v1.76, plans/PAPERWORK_1.md). No drawing.
// Numbers and lines: data/paperwork.js.
//   begin()            the first task (opening the Paperwork tab the first time)
//   note(type, data)   something happened (kill / charm / pickup / fish / cook): counts for the task
//   skip()             'paid' | 'free' | 'broke'
//   buy(id)            'ok' | 'owned' | 'broke' | 'full' | 'none'
//   text() / progress() / takeNews()
// Saved (src/systems/save.js 'paperwork'). Hardcore: wiped with everything. Normal: kept.
// ============================================================
window.FUP = window.FUP || {};

FUP.paperwork = {
  state: { started: false, task: null, points: 0, streak: 0, done: 0, freeSkipDay: -1, bought: {} },
  news: [],
  reset() { this.state = { started: false, task: null, points: 0, streak: 0, done: 0, freeSkipDay: -1, bought: {} }; this.news = []; },
  takeNews() { const n = this.news; this.news = []; return n; },
  D() { return FUP.paperworkData; },

  // ---------- What a task can ask for (only places you've been) ----------
  seenRegions() { return Object.keys(FUP.world.state.seen || {}).filter(id => FUP.world.state.seen[id] && FUP.worldData.regions[id]); },
  areaOf(id) { return FUP.forest.area(id) || null; },
  beatTargets() {
    const out = new Set(), cap = FUP.skills.level('melee') + this.D().beatLevelOver;
    for (const id of this.seenRegions()) {
      const a = this.areaOf(id);
      if (!a || !FUP.world.has(id, 'enemies') || (a.level || 0) > cap) continue;
      const keys = Object.keys(a.enemyTypes || {}).filter(k => a.enemyTypes[k] > 0).concat(Object.values(a.fixedFoes || {}));
      for (const k of keys) { const e = FUP.enemies[k]; if (e && !e.boss && !e.miniBoss) out.add(k); }
    }
    return [...out];
  },
  gatherTargets() {
    const out = new Set(), R = this.D().gatherRarities, I = FUP.ingredients;
    const forest = Object.keys(I).filter(k => I[k].source === 'Forest' && I[k].enabled !== false);
    for (const id of this.seenRegions()) {
      const a = this.areaOf(id);
      if (!a || !FUP.world.has(id, 'forage') || !a.ingredientsPerRun) continue;
      const pool = Array.isArray(a.forage) ? a.forage : forest;
      for (const k of pool) if (I[k] && R.includes(I[k].rarity)) out.add(k);
    }
    return [...out];
  },
  catchTargets() {
    const F = FUP.fishData, out = new Set(), seen = FUP.world.state.seen || {}, lv = FUP.skills.level('fishing');
    for (const [spot, region] of Object.entries(this.D().spotRegion)) {
      const s = F.spots[spot];
      if (!s || !seen[region] || (s.req && !FUP.req.met(s.req))) continue;
      for (const k of Object.keys(s.fish)) { const f = F.fish[k]; if (f && !f.quest && f.level <= lv) out.add(k); }
    }
    return [...out];
  },
  cookTargets() {
    const lv = FUP.skills.level('cooking');
    return FUP.recipeData.list.filter(r => !r.secret && r.level <= lv).map(r => FUP.cooking.recipeId(r));
  },
  targets(kind) { return { beat: () => this.beatTargets(), gather: () => this.gatherTargets(), catch: () => this.catchTargets(), cook: () => this.cookTargets() }[kind](); },

  // ---------- Picking a task ----------
  pick(rng = Math.random) {
    const last = this.state.task;
    const kinds = Object.keys(this.D().kinds).filter(k => this.targets(k).length);
    if (!kinds.length) return null;
    const kind = kinds[Math.floor(rng() * kinds.length)];
    let list = this.targets(kind);
    if (last && list.length > 1) list = list.filter(t => t !== last.target);   // not the same thing twice in a row
    const target = list[Math.floor(rng() * list.length)], [lo, hi] = this.D().kinds[kind].count;
    return { kind, target, count: lo + Math.floor(rng() * (hi - lo + 1)), n: 0 };
  },
  begin(rng = Math.random) {
    if (this.state.started) return false;
    this.state.started = true;
    this.state.task = this.pick(rng);
    return true;
  },

  // ---------- Names ----------
  plural(s) { return /(s|sh|ch|x)$/i.test(s) ? s + 'es' : /[^aeiou]y$/i.test(s) ? s.slice(0, -1) + 'ies' : s + 's'; },
  targetName(t) {
    if (t.kind === 'beat') return (FUP.enemies[t.target] || {}).name || t.target;
    if (t.kind === 'cook') { const r = FUP.recipeData.list.find(x => FUP.cooking.recipeId(x) === t.target); return r ? r.name : t.target; }
    return (FUP.ingredients[t.target] || {}).name || t.target;
  },
  text(t = this.state.task) { return t ? `${this.D().kinds[t.kind].verb} ${t.count} ${t.count === 1 ? this.targetName(t) : this.plural(this.targetName(t))}` : ''; },
  progress(t = this.state.task) { return t ? `${this.text(t)}: ${Math.min(t.n, t.count)}/${t.count}` : ''; },
  xpFor(kind) { const X = this.D().xp; return X.base + X.perLevel * FUP.skills.level(this.D().kinds[kind].skill); },
  pointsFor(t, streak) {
    const D = this.D(), base = D.points + (t.count >= D.kinds[t.kind].bigAt ? D.bonusPoints : 0);
    const s = D.streaks.find(x => streak % x.every === 0);
    return base * (s ? s.mult : 1);
  },

  // ---------- Counting ----------
  note(type, data = {}, rng = Math.random) {
    const t = this.state.task;
    if (!t || (FUP.tutorial && FUP.tutorial.active && FUP.tutorial.active())) return false;
    const hit = (t.kind === 'beat' && (type === 'kill' || type === 'charm') && data.enemy === t.target)
      || (t.kind === 'gather' && type === 'pickup' && data.id === t.target)
      || (t.kind === 'catch' && type === 'fish' && data.id === t.target)
      || (t.kind === 'cook' && type === 'cook' && data.recipe === t.target);
    if (!hit) return false;
    if (++t.n >= t.count) this.finish(rng);
    return true;
  },
  finish(rng = Math.random) {
    const t = this.state.task, D = this.D(), S = this.state;
    S.streak++; S.done++;
    const pts = this.pointsFor(t, S.streak), sk = D.kinds[t.kind].skill, xp = this.xpFor(t.kind);
    S.points += pts;
    FUP.skills.addXp(sk, xp);
    if (FUP.facts) FUP.facts.add('paperwork');
    const skName = (FUP.skillData.skills[sk] || {}).name || sk;
    S.task = this.pick(rng);
    // One line (the narrator bar shows one at a time): what you filed, the pay, the Keeper's word, the next task
    this.news.push(`📎 Filed: ${this.text(t)}. +${pts} points, +${xp} ${skName} XP, streak ${S.streak}. "${S.streak === 10 ? D.lines.streak10 : D.lines.done}"${S.task ? ` Next: ${this.text(S.task)}.` : ''}`);
  },

  // ---------- Skipping ----------
  canFreeSkip() { return this.state.points < this.D().skipCost && this.state.freeSkipDay !== FUP.clock.day(); },
  skip(rng = Math.random) {
    const S = this.state, cost = this.D().skipCost;
    let how;
    if (S.points >= cost) { S.points -= cost; how = 'paid'; }
    else if (this.canFreeSkip()) { S.freeSkipDay = FUP.clock.day(); how = 'free'; }
    else return 'broke';
    S.streak = 0;
    S.task = this.pick(rng);
    return how;
  },

  // ---------- Requisitions (the points shop) ----------
  item(id) { return this.D().shop.find(x => x.id === id); },
  owned(id) {
    const it = this.item(id);
    if (!it) return false;
    if (it.kind === 'hat') return FUP.cosmetics.has(id);
    if (it.kind === 'title') return FUP.facts.has('paper:title');
    if (it.kind === 'place') return FUP.place.total(id) > 0;
    if (it.kind === 'pack' || it.kind === 'ammoPouch') return !!this.state.bought[id];
    return false;   // supplies can be bought again and again
  },
  rarePool() {
    const I = FUP.ingredients, out = new Set();
    const forest = Object.keys(I).filter(k => I[k].source === 'Forest' && I[k].enabled !== false);
    for (const id of this.seenRegions()) {
      const a = this.areaOf(id);
      if (!a || !FUP.world.has(id, 'forage') || !a.ingredientsPerRun) continue;
      for (const k of (Array.isArray(a.forage) ? a.forage : forest)) if (I[k] && I[k].rarity === 'Rare') out.add(k);
    }
    return [...out];
  },
  buy(id, rng = Math.random) {
    const it = this.item(id), S = this.state;
    if (!it || this.owned(id)) return 'owned';
    if (S.points < it.price) return 'broke';
    if (it.kind === 'rare') {
      const pool = this.rarePool();
      if (!pool.length) return 'none';
      const got = pool[Math.floor(rng() * pool.length)];
      if (!FUP.run.addToBag(got)) return 'full';
      this.lastRare = got;
    } else if (it.kind === 'ammo') {
      if (FUP.run.ammoMax() - FUP.run.ammoCount(it.ammo) < it.n) return 'full';
      FUP.run.addAmmo(it.ammo, it.n);
    } else if (it.kind === 'hat') FUP.cosmetics.own(id);
    else if (it.kind === 'title') FUP.facts.add('paper:title');
    else if (it.kind === 'place') FUP.place.state.owned[id] = FUP.place.ownedCount(id) + 1;
    else S.bought[id] = true;
    S.points -= it.price;
    return 'ok';
  },
  packBonus() { const it = this.item('pack2'); return this.state.bought.pack2 && it ? it.slots : 0; },
  ammoBonus() { const it = this.item('ammoPouch'); return this.state.bought.ammoPouch && it ? it.extra : 0; },
};
