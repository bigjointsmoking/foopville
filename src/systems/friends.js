// ============================================================
// FRIENDS RULES — villager friendships (v1.77, plans/FRIENDS_1.md). No drawing. Numbers and people: data/friends.js.
//   can(npc)              can you befriend them
//   points(npc) / hearts(npc) / toNext(npc)
//   talk(npc)             opening their window: +talk once per game day → { pts, news, rizzXp } or null (v1.78: + Rizz XP)
//   give(npc, gift)       gift = { kind: 'ing', id } | { kind: 'dish', idx } → { result, pts, news, line } ('already' / 'disliked' keep it)
//   questDone(npc)        a quest or errand of theirs handed in
//   pending(npc) / collect(npc, heart)   presents waiting (heart 2, 3, 4) → 'ok' | 'full'
//   favour(npc) / favourBlock(npc)   (v1.81) Rizz 12: one favour a game day in total → { result, line, text }
//   perk(key, npc?)       a heart-5 perk's value (0 if you don't have it) · shopCut(npc) · catchUp() (old saves)
// Saved (src/systems/save.js 'friends'). Hardcore: wiped with everything. Normal: kept.
// ============================================================
window.FUP = window.FUP || {};

FUP.friends = {
  state: { pts: {}, talked: {}, gifted: {}, known: {}, claimed: {}, favourDay: 0 },
  news: [],   // new hearts from a quest hand-in, shown on the map (takeNews)
  reset() { this.state = { pts: {}, talked: {}, gifted: {}, known: {}, claimed: {}, favourDay: 0 }; this.news = []; },
  takeNews() { const n = this.news; this.news = []; return n; },
  D() { return FUP.friendData; },
  P(npc) { return this.D().people[npc] || null; },
  can(npc) { return !!this.P(npc); },
  list() { return Object.keys(this.D().people); },
  name(npc) { const n = FUP.villageData.npcs[npc]; return n ? n.name : npc; },
  today() { return FUP.clock ? FUP.clock.day() : 1; },

  // ---------- Points and hearts ----------
  points(npc) { return this.state.pts[npc] || 0; },
  hearts(npc) { const p = this.points(npc); return this.D().hearts.filter(h => p >= h).length; },
  toNext(npc) { const h = this.D().hearts[this.hearts(npc)]; return h === undefined ? 0 : h - this.points(npc); },
  rizzMult() { const D = this.D(); return 1 + Math.min(D.rizzMax, D.rizzPer * FUP.skills.level('rizz')); },
  marks(npc) { const n = this.hearts(npc), M = this.D().heartMarks; return M.full.repeat(n) + M.empty.repeat(5 - n); },
  // Adds points (Rizz bonus included). Returns the news lines (new hearts).
  add(npc, base) {
    if (!this.can(npc) || base <= 0) return { pts: 0, news: [] };
    const before = this.hearts(npc), pts = Math.round(base * this.rizzMult());
    this.state.pts[npc] = this.points(npc) + pts;
    const news = [], L = this.D().lines;
    for (let h = before + 1; h <= this.hearts(npc); h++) {
      news.push(L.heart.replace('{name}', this.name(npc)).replace('{n}', h));
      if (h === 1) { const it = this.revealLoved(npc); if (it) news.push(`${this.name(npc)}: ${L.reveal.replace('{item}', it)}`); }
      if (this.giftAt(npc, h)) news.push(L.collect);
    }
    if (FUP.facts) FUP.facts.set('friend:' + npc, this.hearts(npc));
    return { pts, news };
  },

  // ---------- Talking: once per game day ----------
  talk(npc) {
    if (!this.can(npc) || this.state.talked[npc] === this.today()) return null;
    this.state.talked[npc] = this.today();
    const r = this.add(npc, this.D().points.talk);
    r.rizzXp = this.rizzXp('talk');   // (v1.78) friendship trains Rizz
    return r;
  },
  talkedToday(npc) { return this.state.talked[npc] === this.today(); },
  greeting(npc, rng = Math.random) {
    const P = this.P(npc);
    if (!P || this.hearts(npc) < 1 || rng() >= this.D().greetChance) return null;
    return P.greet[Math.floor(rng() * P.greet.length)];
  },

  // ---------- Gifts: one per person per game day, from the backpack ----------
  giftedToday(npc) { return this.state.gifted[npc] === this.today(); },
  // The gift key of a backpack thing: an ingredient id, or 'dish:<Recipe Name>' (the recipe behind a dish's name)
  dishKey(dish) {
    const C = FUP.cooking, r = FUP.recipeData.list.find(x => x.name === dish.name || (C && C.title && C.title(x.name) === dish.name));
    return r ? 'dish:' + r.name : 'dish:' + dish.name;
  },
  keyName(key) {
    if (key.startsWith('dish:')) { const n = key.slice(5); return FUP.cooking && FUP.cooking.title ? FUP.cooking.title(n) : n; }
    return (FUP.ingredients[key] || {}).name || key;
  },
  likes(npc, key) { const P = this.P(npc); return P.loved.includes(key) ? 'loved' : P.liked.includes(key) ? 'liked' : P.disliked.includes(key) ? 'disliked' : 'other'; },
  learn(npc, key, kind) {
    const k = this.state.known[npc] = this.state.known[npc] || [];
    if (kind !== 'other' && !k.includes(key)) k.push(key);
  },
  knows(npc, key) { return (this.state.known[npc] || []).includes(key); },
  revealLoved(npc) {
    const P = this.P(npc), key = P.loved.find(k => !this.knows(npc, k)) || P.loved[0];
    this.learn(npc, key, 'loved');
    return this.keyName(key);
  },
  // Things in the backpack you could give: [{ kind, id | idx, key, name, n }]
  giftable() {
    const run = FUP.run, out = [];
    for (const [id, n] of Object.entries(run.bag)) if (n > 0 && FUP.ingredients[id] && FUP.ingredients[id].source !== 'Quest') out.push({ kind: 'ing', id, key: id, name: FUP.ingredients[id].name, n });
    const seen = {};
    run.satchel.forEach((d, idx) => {
      if (d.burnt || d.inedible) return;
      const key = this.dishKey(d), tag = key + '|' + d.tier;
      if (seen[tag]) { seen[tag].n++; return; }
      out.push(seen[tag] = { kind: 'dish', idx, key, name: `${d.name} (${d.tier})`, n: 1 });
    });
    return out;
  },
  give(npc, gift) {
    const L = this.D().lines;
    if (!this.can(npc)) return { result: 'no' };
    if (this.giftedToday(npc)) return { result: 'already', line: L.already };
    const key = gift.kind === 'dish' ? this.dishKey(FUP.run.satchel[gift.idx]) : gift.id;
    const kind = this.likes(npc, key);
    this.learn(npc, key, kind);
    if (kind === 'disliked') return { result: 'disliked', line: L.disliked, key };   // (Jesus: handed back, today's gift not used)
    if (gift.kind === 'dish') FUP.run.satchel.splice(gift.idx, 1); else FUP.run.takeFromBag([gift.id]);
    this.state.gifted[npc] = this.today();
    const r = this.add(npc, this.D().points[kind]);
    return { result: kind, pts: r.pts, news: r.news, line: L[kind], key, rizzXp: this.rizzXp(kind) };
  },

  // (v1.78) Rizz XP for a talk or a gift (data/friends.js rizzXp). Returns how much.
  rizzXp(kind) {
    const n = (this.D().rizzXp || {})[kind] || 0;
    if (n && FUP.skills && FUP.skills.addXp) FUP.skills.addXp('rizz', n);
    return n;
  },

  // ---------- Quests ----------
  questDone(npc) { if (!this.can(npc)) return null; const r = this.add(npc, this.D().points.quest); this.news.push(...r.news); return r; },
  // (Jesus: old quests count) An old save without friendships: 40 points per quest already done for each person.
  catchUp() {
    const Q = FUP.questData.quests;
    for (const id of Object.keys(Q)) if (Q[id].from && this.can(Q[id].from) && FUP.facts.has('quest:' + id))
      this.state.pts[Q[id].from] = this.points(Q[id].from) + this.D().points.quest;   // no Rizz bonus, no news: quiet
    for (const npc of this.list()) { if (this.hearts(npc) >= 1) this.revealLoved(npc); FUP.facts.set('friend:' + npc, this.hearts(npc)); }
  },

  // ---------- Heart rewards ----------
  giftAt(npc, h) { const r = (this.P(npc).hearts || {})[h]; return r && !r.shop ? r : null; },
  pending(npc) { return [2, 3, 4].filter(h => h <= this.hearts(npc) && this.giftAt(npc, h) && !(this.state.claimed[npc] || []).includes(h)); },
  rewardText(r) {
    if (!r) return '';
    const bits = [];
    if (r.shop) bits.push(`${Math.round(this.D().shopCut * 100)}% off at their shop`);
    if (r.coins) bits.push(`${r.coins} coins`);
    for (const [id, n] of Object.entries(r.items || {})) bits.push(`${n} ${(FUP.ingredients[id] || {}).name || id}`);
    for (const [id, n] of Object.entries(r.ammo || {})) bits.push(`${n} ${FUP.rangedData.ammo[id].name}s`);
    if (r.planks) bits.push(`${r.planks} Planks`);
    if (r.dish) bits.push(`${r.dish.n} ${r.dish.recipe} (${r.dish.stars}★)`);
    if (r.special) bits.push(`1 plate of Today's Special (${FUP.villageData.special.stars}★)`);
    if (r.seeds) bits.push(`${r.seeds} seeds of a crop you can grow`);
    for (const [id, n] of Object.entries(r.bait || {})) bits.push(`${n} ${FUP.fishData.bait[id].name} bait`);
    if (r.paperwork) bits.push(`${r.paperwork} Paperwork points`);
    if (r.place) { const it = FUP.placeData.items[r.place]; bits.push(`${it.emoji} ${it.name} (plot)`); }
    return bits.join(', ');
  },
  // Hands over a heart's present. All or nothing: no room for any of it = 'full', nothing taken.
  collect(npc, h, rng = Math.random) {
    const r = this.giftAt(npc, h);
    if (!r || !this.pending(npc).includes(h)) return 'none';
    const res = this.hand(r, rng);
    if (res === 'ok') (this.state.claimed[npc] = this.state.claimed[npc] || []).push(h);
    return res;
  },
  // Gives a reward (a heart present or a favour). All or nothing → 'ok' | 'full' | 'none' (Chef has no special today)
  hand(r, rng = Math.random) {
    const run = FUP.run, added = [];
    const undo = () => { if (added.length) run.takeFromBag(added); };
    const C = FUP.cooking, before = run.satchel.length;
    const dishOf = (rec, stars) => ({ name: C.title(rec.name), emoji: FUP.cookingData.methods[rec.method].emoji, tier: C.tierForStars(stars), ids: rec.ids, method: rec.method,
      burnt: false, effects: C.effects(rec, stars), sellPrice: C.sellFor(rec, stars) });
    let special = null;
    if (r.special) { special = FUP.village && FUP.village.specialRecipe(); if (!special) return 'none'; }
    for (const [id, n] of Object.entries(r.ammo || {})) if (run.ammoMax() - run.ammoCount(id) < n) return 'full';
    for (const [id, n] of Object.entries(r.items || {})) for (let i = 0; i < n; i++) { if (!run.addToBag(id)) { undo(); return 'full'; } added.push(id); }
    if (r.dish) {
      const rec = FUP.recipeData.list.find(x => x.name === r.dish.recipe);
      for (let i = 0; i < r.dish.n; i++) if (!run.addDish(dishOf(rec, r.dish.stars))) { run.satchel.length = before; undo(); return 'full'; }
    }
    if (special && !run.addDish(dishOf(special, FUP.villageData.special.stars))) { run.satchel.length = before; undo(); return 'full'; }   // (v1.81) Chef's favour: his stock stays
    for (const [id, n] of Object.entries(r.ammo || {})) run.addAmmo(id, n);
    if (r.coins) run.coins += r.coins;
    if (r.planks) FUP.mats.add('plank', r.planks);
    if (r.seeds) {
      const crops = Object.keys(FUP.gardenData.crops).filter(id => FUP.garden.canGrow(id) && FUP.gardenData.crops[id].seedPrice);
      const id = crops[Math.floor(rng() * crops.length)] || 'grumpleberry';
      FUP.garden.state.seeds[id] = FUP.garden.seedCount(id) + r.seeds;
      this.lastSeed = id;
    }
    for (const [id, n] of Object.entries(r.bait || {})) FUP.fishing.state.bait[id] = FUP.fishing.baitCount(id) + n;
    if (r.paperwork && FUP.paperwork) FUP.paperwork.state.points += r.paperwork;
    if (r.place) FUP.place.state.owned[r.place] = FUP.place.ownedCount(r.place) + 1;
    return 'ok';
  },

  // ---------- (v1.81, plans/RIZZ_R2.md) Favours: Rizz 12, a friend at 1+ heart, one a game day in total ----------
  favourOf(npc) { const P = this.P(npc); return P && P.favour ? P.favour : null; },
  favourUsed() { return this.state.favourDay === this.today(); },
  // Why you can't ask right now: null (you can) | 'none' | 'rizz' | 'heart' | 'used'
  favourBlock(npc) {
    const F = FUP.unlockData.favours;
    if (!this.favourOf(npc)) return 'none';
    if (FUP.skills.level('rizz') < F.level) return 'rizz';
    if (this.hearts(npc) < F.hearts) return 'heart';
    if (this.favourUsed()) return 'used';
    return null;
  },
  // Ask. → { result: 'ok' | 'full' | 'none' | 'rizz' | 'heart' | 'used', line, text }
  favour(npc, rng = Math.random) {
    const L = this.D().lines, f = this.favourOf(npc), block = this.favourBlock(npc);
    if (block) return { result: block, line: block === 'used' ? L.favourUsed : '' };
    const res = this.hand(f, rng);
    if (res === 'full') return { result: 'full', line: L.favourFull };   // (Jesus) not used up
    if (res === 'none') return { result: 'none', line: L.favourNone };
    this.state.favourDay = this.today();
    return { result: 'ok', line: f.line, text: this.rewardText(f) + (f.seeds && this.lastSeed ? ` (${(FUP.ingredients[this.lastSeed] || {}).name || this.lastSeed})` : '') };
  },

  // ---------- Heart 3 discount and heart 5 perks ----------
  shopCut(npc) { const P = this.P(npc); return P && P.hearts[3] && P.hearts[3].shop && this.hearts(npc) >= 3 ? this.D().shopCut : 0; },
  // The perk with this key, from whoever has it at 5 hearts (npc = only that person). 0 if you don't have it.
  perk(key, npc = null) {
    for (const id of npc ? [npc] : this.list()) { const P = this.P(id); if (P && P.perk && P.perk.key === key && this.hearts(id) >= 5) return P.perk.value; }
    return 0;
  },
};
