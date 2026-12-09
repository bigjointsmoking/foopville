// ============================================================
// QUEST RULES — taking quests, counting progress, handing them in.
// No drawing. The rest of the game calls FUP.quests.event('kill', {...})
// when something happens; this works out which quests it counts for.
// Quest list and rewards: data/quests.js.
// Two kinds (v0.78, Jesus): 'challenge' = do something (goal), hand it in at the board;
// 'side' = a little story in steps (talk to someone, bring them things, do something),
// paid by the villager at the last step. 'story' (the dragon thread) comes later.
// ============================================================
window.FUP = window.FUP || {};

FUP.quests = {
  // active: { questId: { n: progress, done: true once finished } }
  // board:  quest ids on offer right now (the board refills, Refinement Phase 5)
  // rest:   { questId: hand-ins left before it can come back }
  // day:   the game day the board was last shuffled (V2); fresh: the keeper hasn't said "new day" yet
  state: { active: {}, board: [], rest: {}, day: 0, fresh: false },
  runKills: 0,  // enemies defeated on this trip to the Forest
  news: [],     // lines a quest wants shown after a fight (v0.82: the Guardian's last words, the bowl): takeNews()
  takeNews() { const n = this.news; this.news = []; return n; },
  // v1.38: an old save loses quests and things that were cut (data/questlines.js FUP.questData.retired). Safe to run every load.
  retireOld() {
    const R = FUP.questData.retired;
    if (!R) return;
    for (const id of R.quests) { delete this.state.active[id]; this.state.board = this.state.board.filter(b => b !== id); FUP.facts.set('quest:' + id, 0); }
    for (const k of R.facts) FUP.facts.set(k, 0);
    const bags = [FUP.run.bag, FUP.house.state && FUP.house.state.pantry, FUP.grave.state && FUP.grave.state.bag];
    for (const bag of bags) if (bag) for (const it of R.items) delete bag[it];
  },

  reset() { this.state = { active: {}, board: [], rest: {}, day: 0, fresh: false }; this.runKills = 0; this.news = []; },

  def(id) { return FUP.questData.quests[id]; },
  kind(id) { const q = this.def(id); return (q && q.kind) || 'challenge'; },
  // Side stories (errands) and Quests both work in steps
  isSide(id) { const k = this.kind(id); return k === 'side' || k === 'quest' || k === 'story'; },
  // Quests and the Story (v0.82) are done once, RuneScape-style. (v1.18) Story quests sit in the board's Quests tab and start there or from the villager's ❗, like any quest.
  isQuest(id) { const k = this.kind(id); return k === 'quest' || k === 'story'; },
  isStory(id) { return this.kind(id) === 'story'; },
  done(id) { return FUP.facts.has('quest:' + id); },
  coins(id) { const r = this.def(id).reward; return typeof r === 'number' ? r : (r && r.coins) || 0; },
  // 'Easy' / 'Medium' / 'Hard' for the board
  label(id) { const q = this.def(id); return (q && FUP.questData.difficulties[q.difficulty]) || ''; },
  // Do you have the skill levels this quest needs?
  fits(id) {
    return FUP.req.met(this.def(id).req);
  },
  // Top the board up to boardSize with quests that fit you (not taken, not resting).
  // Each kind keeps its own board (boardSize per kind in data/quests.js).
  // avoid = yesterday's offers (V2): picked only when nothing else fits.
  refill(rng = Math.random, avoid = []) {
    const s = this.state, D = FUP.questData;
    s.board = s.board.filter(id => this.def(id) && !s.active[id]);
    for (const kind of Object.keys(D.boardSize)) {   // (Quests aren't random: they're all listed, see available)
      const all = Object.keys(D.quests).filter(id => this.kind(id) === kind && this.fits(id) && !s.active[id] && !s.board.includes(id) && !s.rest[id]);
      const pool = all.filter(id => !avoid.includes(id)), spare = all.filter(id => avoid.includes(id));
      while (s.board.filter(id => this.kind(id) === kind).length < this.boardSize(kind) && (pool.length || spare.length)) {
        const from = pool.length ? pool : spare;
        s.board.push(from.splice(Math.floor(rng() * from.length), 1)[0]);
      }
    }
  },
  // V2 (Jesus 2026-11-20): on a new game day every offer you haven't taken is re-rolled.
  // Taken quests and their progress stay. Checked whenever the board is looked at.
  dayCheck(rng = Math.random) {
    const s = this.state, day = FUP.clock && FUP.clock.day ? FUP.clock.day() : 1;
    if (s.day === day) return false;
    const first = !s.day; s.day = day;
    if (first) return false;   // a brand-new board (or an old save): nothing to shuffle yet
    const old = s.board.slice(); s.board = [];
    this.refill(rng, old);
    s.fresh = true;
    return true;
  },
  // How many of a kind the board shows (His First Quest can add one: data/quests.js boardPerk)
  boardSize(kind) {
    const D = FUP.questData, p = D.boardPerk;
    const fountain = FUP.facts.has('repair:fountain') && FUP.repairData && FUP.repairData.fountain ? FUP.repairData.fountain.boardPlus : 0;   // R3: the Fountain
    const friend = kind === 'side' && FUP.friends ? FUP.friends.perk('boardPlus') : 0;   // (v1.77) the Keeper at 5 hearts
    return D.boardSize[kind] + (p && p.kind === kind && FUP.facts.has(p.fact) ? p.extra : 0) + fountain + friend;
  },
  // On the board right now (kind = only that kind).
  available(kind = null) {
    // Quests (v0.79): every one you haven't done or taken, Requirements met or not (the board shows what's missing)
    if (kind === 'quest' || kind === 'story') return Object.keys(FUP.questData.quests).filter(id => this.kind(id) === kind && !this.state.active[id] && !this.done(id));
    this.dayCheck(); this.refill(); return this.state.board.filter(id => !kind || this.kind(id) === kind);
  },
  // Quests you could start right now with this villager (the ❗ over their head)
  // (v1.18, Jesus) story quests too: every quest starts from the board or from the villager's ❗
  startsAt(npc) { return this.available('quest').concat(this.available('story')).filter(id => this.def(id).from === npc && this.fits(id)); },
  activeIds(kind = null) { return Object.keys(this.state.active).filter(id => this.def(id) && (!kind || this.kind(id) === kind)); },
  // maxActive is per kind: side stories don't crowd out challenges
  canTake(kind = 'challenge') { return kind === 'quest' || kind === 'story' || this.activeIds(kind).length < FUP.questData.maxActive; },

  take(id) {
    if (!this.canTake(this.kind(id)) || this.state.active[id]) return false;
    if (this.isQuest(id) ? (this.done(id) || !this.fits(id)) : !this.state.board.includes(id)) return false;
    this.state.active[id] = { n: 0, done: false, step: 0, flags: {}, talked: {}, log: [] };
    if (this.def(id).ver) this.state.active[id].ver = this.def(id).ver;
    this.prepStep(id);
    if (FUP.facts) FUP.facts.add('did:quest');   // first-day goals (data/goals.js)
    this.state.board = this.state.board.filter(b => b !== id);
    this.refill();
    return true;
  },
  // Drop a taken quest: it goes back on the board if there's room.
  drop(id) {
    delete this.state.active[id];
    if (this.isQuest(id)) return;   // quests go back to the list by themselves
    if (this.available(this.kind(id)).length < this.boardSize(this.kind(id))) this.state.board.push(id);
  },

  // Is it ready to hand in?
  complete(id) {
    const q = this.def(id), s = this.state.active[id];
    if (!q || !s || this.isSide(id)) return false;   // side stories finish at their last step, not at the board
    if (q.goal.fetch) return FUP.run.bagCount(q.goal.fetch) >= q.goal.count;
    return s.done;
  },

  // "2/5", "Done!" etc. for the board.
  progressText(id) {
    const q = this.def(id), s = this.state.active[id];
    if (!s) return '';
    if (this.isSide(id)) return this.stepText(id);
    if (this.complete(id)) return 'Done! Hand it in.';
    if (q.goal.fetch) return `In your bag: ${Math.min(FUP.run.bagCount(q.goal.fetch), q.goal.count)}/${q.goal.count}`;
    if (q.goal.count > 1) return `${this.todayN(id)}/${q.goal.count}` + (q.goal.perDay ? ' today' : '');
    return 'Not yet';
  },

  // Hand in a finished quest. Returns the coins earned (0 if not ready).
  handIn(id) {
    if (!this.complete(id)) return 0;
    const q = this.def(id);
    if (q.goal.fetch) FUP.run.takeFromBag(Array(q.goal.count).fill(q.goal.fetch));
    return this.finish(id);
  },
  // Done: pay, count it, let it rest. Returns the coins.
  finish(id) {
    const q = this.def(id), s = this.state.active[id] || {};
    delete this.state.active[id];
    if (q.from && FUP.friends) FUP.friends.questDone(q.from);   // (v1.77) friendship: +40 with whoever asked
    if (this.isQuest(id)) return this.payQuest(id, q, s);
    // It rests for a while; every other quest's rest gets shorter
    for (const r of Object.keys(this.state.rest)) if (--this.state.rest[r] <= 0) delete this.state.rest[r];
    this.state.rest[id] = FUP.questData.restAfter;
    FUP.run.coins += q.reward;
    FUP.facts.add(`quest:${id}`);
    this.refill();
    return q.reward;
  },

  // You left Foopville for somewhere dangerous: "since you left Foopville" counts start again.
  startRun() { this.runKills = 0; },
  // A "perDay" quest's count only holds for the day it was made (E1b; a new day starts it again)
  todayN(id) {
    const q = this.def(id), s = this.state.active[id];
    if (!s || !q.goal.perDay || s.done || !FUP.clock) return s ? s.n : 0;
    if (s.day !== FUP.clock.day()) { s.n = 0; s.day = FUP.clock.day(); }
    return s.n;
  },

  // A Quest is done for good: coins, XP in the skills it used, and a bonus for the choices you made
  payQuest(id, q, s) {
    const r = q.reward || {}, got = [];
    let coins = (r.coins || 0) + (r.cut ? Math.round((s.earned || 0) * r.cut) : 0);   // Clearing Out: her cut of what you got
    for (const b of r.bonus || []) if ((s.flags || {})[b.flag] && b.coins) coins += b.coins;
    FUP.run.coins += coins;
    for (const [sk, x] of Object.entries(r.xp || {})) if (FUP.skills.addXp) { FUP.skills.addXp(sk, x); got.push(`+${x} ${FUP.skillData && FUP.skillData.skills[sk] ? FUP.skillData.skills[sk].name : sk} XP`); }
    const give = b => {
      if (b.gear && FUP.gear) { const it = FUP.gear.fromShop(b.gear); if (FUP.run.addGear(it)) got.push(`${it.emoji} ${it.name} (in your backpack)`); else { FUP.house.state.gear = FUP.house.state.gear || []; FUP.house.state.gear.push(it); got.push(`${it.emoji} ${it.name} (sent home: backpack full)`); } }
      if (b.hat && FUP.cosmetics) { FUP.cosmetics.own(b.hat); const h = FUP.cosmeticData.hats[b.hat]; got.push(`${h.emoji} ${h.name} (a hat: Wardrobe)`); }
      if (b.recipe && FUP.cooking) { FUP.cooking.cookbook.discovered[b.recipe] = true; got.push(`📖 Recipe: ${b.recipe}`); }
      if (b.tool && FUP.tools) { FUP.tools.giveQuestTool(b.tool); got.push(`🎣 ${FUP.toolData.questTools[b.tool].name}`); }
      this.grant(b, got, id);
      if (b.place && FUP.place) { FUP.place.state.owned[b.place] = (FUP.place.state.owned[b.place] || 0) + 1; const P = FUP.placeData.items[b.place]; got.push(`${P.emoji} ${P.name} (place it with 🔨 Build)`); }
    };
    give(r);
    const lines = [];
    for (const b of r.bonus || []) if ((s.flags || {})[b.flag]) { give(b); if (b.line) lines.push(b.line); }
    if (this.spellLine) { lines.push(this.spellLine); this.spellLine = null; }
    FUP.facts.add(`quest:${id}`);
    this.lastReward = { id, coins, got, lines };
    return coins;
  },
  // Rewards that a step can hand over too: seeds for the seed pouch, a fact (perks, titles)
  grant(b, got = [], id = null) {
    for (const [k, n] of Object.entries(b.items || {})) {   // quest items go in your bag (lost at the grave like anything else)
      let put = 0; for (let i = 0; i < n; i++) if (FUP.run.addToBag(k)) put++;
      got.push(put ? `${FUP.ingredients[k].emoji} ${FUP.ingredients[k].name}${put > 1 ? ' ×' + put : ''} (in your bag)` : `${FUP.ingredients[k].emoji} ${FUP.ingredients[k].name}: no room in your bag! (it turns up again: see the quest)`);
    }
    if (b.fragment && FUP.spell) { const r = FUP.spell.add(id || b.fragment); got.push(`✨ A piece of lost magic (${r.count}/${FUP.spell.size()}): see ✨ Spell in your 🎒 backpack`); this.spellLine = r.line; }
    if (b.primer && FUP.spell) { FUP.spell.add(b.primer); const P = (FUP.spellData.primer || []).find(p => p.id === b.primer); got.push(`📜 ${P ? P.name : 'A primer page'}: see ✨ Spell in your 🎒 backpack`); }   // (v1.45) an elders' primer page, kept like spell pieces
    if (b.staffBecomes && FUP.gear) {   // (v1.60) the elders' staff becomes Vessa's Staff wherever it is (worn, backpack, home, grave)
      const swap = it => it && it.key === 'elder_staff' ? FUP.gear.fromShop(b.staffBecomes) : it;
      let found = false; const mark = it => { const n = swap(it); if (n !== it) found = true; return n; };
      const eq = FUP.run.equipped || {}; for (const k of Object.keys(eq)) eq[k] = mark(eq[k]);
      if (FUP.run.stash) FUP.run.stash = FUP.run.stash.map(mark);
      if (FUP.house && FUP.house.state && FUP.house.state.gear) FUP.house.state.gear = FUP.house.state.gear.map(mark);
      if (FUP.grave && FUP.grave.state && FUP.grave.state.gear) FUP.grave.state.gear = FUP.grave.state.gear.map(mark);
      if (!found && FUP.house && FUP.house.state) { FUP.house.state.gear = FUP.house.state.gear || []; FUP.house.state.gear.push(FUP.gear.fromShop(b.staffBecomes)); }
      FUP.facts.set('staff:vessa', 1);
      got.push(`🪄 ${FUP.gearData.items[b.staffBecomes].name}`);
    }
    if (b.stepGear && FUP.gear) { const it = FUP.gear.fromShop(b.stepGear); if (FUP.run.addGear(it)) got.push(`${it.emoji} ${it.name} (in your backpack)`); else { FUP.house.state.gear = FUP.house.state.gear || []; FUP.house.state.gear.push(it); got.push(`${it.emoji} ${it.name} (sent home: backpack full)`); } }   // (v1.51) the staff
    if (b.gearDrop && FUP.gear) {   // a random piece of gear (The Bowl: early gear)
      const it = FUP.gear.rollDrop(true, Math.random, b.gearDrop.rarity || null, 1 / FUP.gearData.dropChance.boss, b.gearDrop.tier || 1);
      if (it) { if (FUP.run.addGear(it)) got.push(`${it.emoji} ${it.name} (in your backpack)`); else { FUP.house.state.gear = FUP.house.state.gear || []; FUP.house.state.gear.push(it); got.push(`${it.emoji} ${it.name} (sent home: backpack full)`); } }
    }
    for (const [k, line] of Object.entries(b.keyRing || {})) { FUP.facts.add('key:' + k); got.push(`🗝️ ${line} (on your key ring)`); }
    for (const [k, n] of Object.entries(b.seeds || {})) { FUP.garden.state.seeds[k] = FUP.garden.seedCount(k) + n; got.push(`🌱 ${n} ${FUP.ingredients[k].name} seed${n === 1 ? '' : 's'} (seed pouch)`); }
    if (b.fact) FUP.facts.add(b.fact);
    if (b.title && FUP.cosmeticData.titles[b.title]) got.push(`🏷️ Title: "${FUP.cosmeticData.titles[b.title].text}" (Wardrobe)`);
    if (b.perk) got.push(b.perk);
    if (b.renameRecipe && FUP.cooking) { const nm = b.renameRecipe.to.replace('{hero}', (FUP.run.hero && FUP.run.hero.name) || 'Your'); FUP.cooking.cookbook.names = FUP.cooking.cookbook.names || {}; FUP.cooking.cookbook.names[b.renameRecipe.from] = nm; got.push(`📖 It's called "${nm}" in your recipe book`); }
    return got;
  },

  // ---------- Side stories: steps ----------
  // step(id) = the step you're on: { talk: npc } | { bring: { item: n }, to: npc } | { event, count, match }
  step(id) { const q = this.def(id), s = this.state.active[id]; return q && s && q.steps ? q.steps[s.step || 0] || null : null; },
  regionName(r) { return r === 'village' ? 'the village' : FUP.world && FUP.world.region(r) ? FUP.world.region(r).name : r; },
  npcName(npc) { const n = FUP.villageData.npcs[npc]; return n ? n.name.replace(/^The /, 'the ') : npc; },
  have(item) { return FUP.run.bagCount(item); },
  // What the tracker and the board say about where you are
  stepText(id) {
    const st = this.step(id), s = this.state.active[id];
    if (!st) return '';
    if (st.taste) return st.goal || `Bring ${this.npcName(st.taste)} a bowl to taste`;
    if (st.guest && st.talk && st.goal) return st.goal;   // (v1.12: The Inspector's last step)
    if (st.guest && st.talk) return `Meet ${this.npcName(st.talk)} (${this.regionName(st.guest.region)})`;
    if (st.escort && !s.with) return `Fetch ${this.npcName(st.escort.npc)} from ${this.regionName(st.escort.home)}`;
    if (st.dig && st.dig.all) return `${st.goal || 'Dig on ' + st.dig.name}  (${((s.dig || {}).dug || []).length}/${st.dig.spots.length})`;
    if (st.dig) return st.goal || `Dig on ${st.dig.name}`;
    if (st.search && st.search.work) return st.goal || `Clear ${st.search.name}`;
    if (st.search && st.goal) return st.goal;   // (v1.13)
    if (st.search) return `Search ${st.search.name} (${this.regionName(st.search.region)})` + (st.when === 'night' ? ' at night 🌙' : '');
    if (st.fight && !st.goal) return `Find ${st.fight.name} (${this.regionName(st.fight.region)})`;
    if (st.talkAll) { const left = Object.keys(st.talkAll).filter(k => !s.talked[k]).map(k => this.npcName(k)); return `${st.goal}  (left: ${left.join(', ')})`; }
    if (st.goal) return st.goal + (st.bring ? '  (' + Object.entries(st.bring).map(([k, n]) => `${Math.min(this.have(k), n)}/${n}`).join(', ') + ')' : st.count > 1 ? `  (${s.n}/${st.count})` : '');
    if (st.show) return `Show ${Object.entries(st.show).map(([k, n]) => FUP.ingredients[k].name).join(' and ')} to ${this.npcName(st.to)}`;
    if (st.talk) return `Talk to ${this.npcName(st.talk)}`;
    if (st.bring) return `Bring ${Object.entries(st.bring).map(([k, n]) => `${n} ${FUP.ingredients[k].name}`).join(' and ')} to ${this.npcName(st.to)}`;
    return '';
  },
  // Side-story steps waiting at this villager: [{ id, name, label }]
  // region (optional): a step where they meet you somewhere else (step.guest) only counts there
  stepsAt(npc, region = null) {
    return this.activeIds().filter(id => this.isSide(id)).filter(id => {
      const st = this.step(id), s = this.state.active[id];
      if (st && st.guest && region && st.guest.region !== region) return false;
      if (this.spareFor(id, npc)) return true;
      if (st && st.escort && !s.with) return st.escort.npc === npc;
      return st && (st.talk === npc || st.taste === npc || ((st.bring || st.show) && st.to === npc) || (st.talkAll && st.talkAll[npc] && !s.talked[npc]));
    }).map(id => ({ id, name: this.def(id).name }));
  },
  // Villagers out of the village for a quest step (step.guest = { region, tx, ty }): [{ id, npc, tx, ty }]
  guestsIn(region) {
    return this.activeIds().map(id => ({ id, st: this.step(id) })).filter(o => o.st && o.st.guest && o.st.guest.region === region)
      .map(o => ({ id: o.id, npc: o.st.talk || o.st.taste || o.st.guest.npc, tx: o.st.guest.tx, ty: o.st.guest.ty }));
  },
  // Is this villager away from home right now (so the village doesn't draw them)?
  away(npc) { return this.activeIds().some(id => { const st = this.step(id); return st && st.guest && (st.talk || st.taste || st.guest.npc) === npc; }); },   // (v1.12: a village guest stands somewhere else in the village)
  // (v1.12) Escorts: someone following you right now (step.escort, and they're with you): [{ id, npc }]
  escorting() { return this.activeIds().filter(id => { const st = this.step(id); return st && st.escort && this.state.active[id].with; }).map(id => ({ id, npc: this.step(id).escort.npc })); },
  isEscorting(npc) { return this.escorting().some(e => e.npc === npc); },
  // You died: anyone walking with you goes back home (talk to them there to set off again)
  lostEscort() { for (const id of this.activeIds()) { const st = this.step(id); if (st && st.escort) this.state.active[id].with = false; } },
  // (v1.12) A quest's spare item (Pip's second jar): offered while you don't have one, before step untilStep
  // (v1.14) and from step fromStep on (the staff: only once the Blacksmith has handed it to you)
  // (v1.21) spare can be a list (the staff's Q3: the clay print and the letter); returns the one to hand over, or null
  spareFor(id, npc) {
    const q = this.def(id), s = this.state.active[id];
    if (!q || !q.spare || !s) return null;
    return [].concat(q.spare).find(sp => sp.npc === npc && (s.step || 0) < sp.untilStep && (s.step || 0) >= (sp.fromStep || 0) && this.have(sp.item) === 0) || null;
  },
  // A step waiting at this villager, but they're somewhere else today (a guest step)
  elsewhere(npc, region) { return this.activeIds().some(id => { const st = this.step(id); return st && st.guest && (st.talk || st.guest.npc) === npc && st.guest.region !== region; }); },

  // 🔍 spots on this map for your quests: [{ id, tx, ty, name }]
  // (v1.10) a dig step: one spot per square not dug yet, k = which one
  searchesIn(region) {
    const out = [];
    for (const id of this.activeIds()) {
      const st = this.step(id);
      if (st && st.search && st.search.region === region) out.push({ id, ...st.search });
      if (st && st.dig && st.dig.region === region) {
        const d = this.prepStep(id);
        // (v1.14) a square may carry its own { label, icon, say } as a third entry (the Blacksmith's three jobs)
        st.dig.spots.forEach(([tx, ty, o], k) => { if (!d.dug.includes(k)) out.push({ id, k, tx, ty, name: st.dig.name, dig: true, work: st.dig.work, pry: st.dig.pry, ...(o ? { label: o.label, icon: o.icon } : {}) }); });   // (v1.19) pry: seconds of prying first
      }
    }
    return out;
  },
  // (v1.10) A dig step picks its right square once, when it starts (kept in the save)
  prepStep(id, rng = Math.random) {
    const st = this.step(id), s = this.state.active[id];
    if (st && st.escort && s.with === undefined) s.with = true;   // (v1.12) they set off with you as the walk starts
    if (!st || !st.dig) return null;
    if (!s.dig) s.dig = { right: Math.floor(rng() * st.dig.spots.length), dug: [] };
    return s.dig;
  },
  // (v1.10) A save made before a quest's steps changed: move it to the matching new step (quest ver + oldSteps)
  upgrade(id, s) {
    const q = this.def(id);
    if (!q || !q.ver || (s.ver || 1) === q.ver) return s;
    const m = (q.oldSteps || {})[s.step || 0];
    if (m !== undefined) s.step = m;
    s.ver = q.ver;
    return s;
  },
  // Quest enemies waiting on this map: [{ id, tx, ty, enemy, group, name }]
  foesIn(region) {
    return this.activeIds().filter(id => { const st = this.step(id); return st && st.fight && st.fight.region === region && (!st.escort || this.state.active[id].with); })
      .map(id => ({ id, ...this.step(id).fight }));
  },
  // Fish a quest wants from this spot right now (step: { event: 'fish', catchAt: spot, match: { id }, when })
  questFish(spot) {
    const out = {};
    for (const id of this.activeIds()) {
      const st = this.step(id);
      if (st && st.event === 'fish' && st.catchAt === spot && (!st.when || !FUP.clock || FUP.clock.phase().id === st.when)) out[st.match.id] = st.weight || 4;
    }
    return out;
  },
  // Is a quest step waiting for this event right now? (v0.82: the hole shows its tracks while The Bowl wants it)
  waitingFor(type) { return this.activeIds().some(id => { const st = this.step(id); return st && st.event === type; }); },
  // You beat (or charmed) a quest enemy
  foeBeaten(id) { const st = this.step(id); return st && st.fight ? this.advance(id, st.say || '') : null; },   // (v1.24) a fight step can end with a line (Dunn)
  // (v1.23) The skill levels a step still wants: [[skill, level], ...] (empty = good to go)
  lowSkills(st) { return Object.entries((st && st.skills) || {}).filter(([sk, lv]) => FUP.skills.level(sk) < lv); },
  // Search a 🔍 spot. Returns like doStep (maybe with choices).
  doSearch(id, k = null, rng = Math.random) {
    const st = this.step(id);
    // (v1.23) a step can need skill levels to do it (Staff Q4: tending the trees needs Gardening 10, checked at the trees)
    { const low = this.lowSkills(st); if (low.length) return { ok: false, line: st.lowSkill || `You need ${low.map(([sk, lv]) => `${FUP.skillData.skills[sk].name} ${lv}`).join(' and ')} for this.` }; }
    if (st && st.dig) {   // (v1.10) dig one square: the right one moves the quest on, the rest are just dirt
      const d = this.prepStep(id);
      if (k === null || d.dug.includes(k) || !st.dig.spots[k]) return { ok: false, line: '' };
      if (st.dig.all) {   // (v1.12) every square counts: each gives st.dig.item, the last one moves the quest on
        d.dug.push(k);
        if (st.dig.item) this.news.push(...this.grant({ items: { [st.dig.item]: 1 } }, [], id));
        if (d.dug.length >= st.dig.spots.length) return this.advance(id, st.say || '');
        const it = st.dig.item ? FUP.ingredients[st.dig.item].name : 'Something', o = st.dig.spots[k][2];
        if (o && o.say) return { ok: true, line: `${o.say} (${d.dug.length}/${st.dig.spots.length})` };
        return { ok: true, line: `${it}! (${d.dug.length}/${st.dig.spots.length})` };
      }
      if (k === d.right) return this.advance(id, st.say || '');
      d.dug.push(k);
      const lines = st.dig.wrong || ['Just dirt.'];
      return { ok: false, line: lines[Math.floor(rng() * lines.length)], dirt: true };
    }
    if (!st || !st.search) return { ok: false, line: '' };
    if (st.when && FUP.clock && FUP.clock.phase().id !== st.when) return { ok: false, line: st.notYet || 'Nothing here. Not now, anyway.' };
    if (st.needStaff && FUP.magic && FUP.magic.bare()) return { ok: false, line: st.notYet || 'You\'ll need the staff for this.' };   // (v1.59) her: the staff in your staff slot
    if (st.need) {   // (v1.13) things you must carry here; `take` uses them up (the Glass line's lump at the forge)
      const short = Object.entries(st.need).filter(([k, n]) => this.have(k) < n);
      if (short.length) return { ok: false, line: st.notYet || `Bring the ${short.map(([k]) => FUP.ingredients[k].name).join(' and ')}.` };
    }
    for (const [k, n] of Object.entries(st.take || {})) FUP.run.takeFromBag(Array(n).fill(k));
    if (st.choices) return { ok: true, line: st.say || '', choices: this.choiceList(id) };
    return this.advance(id, st.say || '');
  },
  // The choices on this step, with whether you can pick each (Rizz)
  choiceList(id) {
    const st = this.step(id), s = this.state.active[id];
    if (st.taste && !s.tasted) return this.bowls().map((g, i) => ({ i, label: `${g.dish.emoji} ${g.dish.name} (${(g.dish.ids || []).map(k => FUP.ingredients[k].short || FUP.ingredients[k].name).join(', ')})${g.n > 1 ? ' ×' + g.n : ''}`, ok: true }));
    return (st.choices || []).map((c, i) => ({ i, label: c.label + (c.rizz ? ` (Rizz ${c.rizz})` : ''), ok: !c.rizz || FUP.skills.level('rizz') >= c.rizz }));
  },
  // Pick choice i on the current step
  choose(id, i) {
    const st = this.step(id), s = this.state.active[id];
    if (st && st.taste && !s.tasted) return this.taste(id, i);
    const c = st && st.choices && st.choices[i];
    if (!c || (c.rizz && FUP.skills.level('rizz') < c.rizz)) return { ok: false, line: '' };
    if (c.retry) return { ok: false, line: c.say || '', retry: true };
    if (c.flag) s.flags[c.flag] = true;
    if (c.earn) s.earned = (s.earned || 0) + c.earn;   // Clearing Out: what this buyer paid
    if (c.skip) s.skip = c.skip;   // (v1.81, plans/RIZZ_R2.md) a 😎 choice can skip the next steps
    return this.advance(id, c.say || '');
  },
  // Grandmother's Soup: they taste dish stack i from your satchel (it's eaten). The step's `rules`, in order:
  //   { burnt } { notMethod } { has: [ids] } { missing: id } { extra: [allowed ids] } {} = always; first that fits says its line.
  //   pass: true = right: the step goes on (or shows the step's choices, if it has any)
  // Your dishes for tasting, grouped by what's in them (experiments all share one name): [{ dish, idx, n }]
  bowls() {
    const groups = {};
    FUP.run.satchel.forEach((d, k) => { const key = [d.name, d.tier, d.method, (d.ids || []).slice().sort().join('+')].join('|'); (groups[key] = groups[key] || { dish: d, idx: [], n: 0 }).idx.push(k); groups[key].n++; });
    return Object.values(groups).slice(0, 8);   // the card fits 8
  },
  taste(id, i) {
    const st = this.step(id), s = this.state.active[id], g = this.bowls()[i];
    if (!g) return { ok: false, line: '' };
    const d = g.dish, ids = d.ids || [];
    const rule = (st.rules || []).find(r =>
      (r.burnt === undefined || !!d.burnt === r.burnt) &&
      (!r.notMethod || d.method !== r.notMethod) &&
      (!r.has || r.has.some(k => ids.includes(k))) &&
      (!r.missing || !ids.includes(r.missing)) &&
      (!r.extra || ids.some(k => !r.extra.includes(k)))) || { say: '' };
    FUP.run.satchel.splice(g.idx[0], 1);   // a spoonful. Then the whole bowl.
    if (!rule.pass) return { ok: false, line: rule.say, retry: true };
    if (st.choices) { s.tasted = true; return { ok: true, line: st.say || rule.say, choices: this.choiceList(id) }; }
    return this.advance(id, rule.say);
  },
  // The journal: what's happened so far, then where you are now
  journal(id) {
    const s = this.state.active[id], st = this.step(id);
    if (!s) return [];
    return [...(s.log || []), st && st.log ? st.log : null].filter(Boolean);
  },
  // Do the step at a villager. Returns { line, coins (when the story ends), ok }.
  doStep(id, npc = null) {
    const st = this.step(id), s = this.state.active[id];
    if (!st) return { line: '', ok: false };
    { const sp = this.spareFor(id, npc); if (sp) { this.news.push(...this.grant({ items: { [sp.item]: sp.n || 1 } }, [], id));   // (v1.25) n: several at once (Glass Q4's 3 shards)
 return { ok: true, line: sp.say || '' }; } }
    if (st.escort && !s.with) {   // (v1.12) they went home: talk to them there to set off again
      if (npc !== st.escort.npc) return { ok: false, line: '' };
      s.with = true;
      return { ok: true, line: st.rejoin || 'Back on the road.' };
    }
    if (st.talkAll) {   // talk to each of them, any order
      if (!npc || !st.talkAll[npc] || s.talked[npc]) return { ok: false, line: '' };
      const short = Object.entries(st.need || {}).filter(([k, n]) => this.have(k) < n);   // v1.10: things you must carry (shown, not taken)
      if (short.length) return { ok: false, line: st.notYet || `Bring the ${short.map(([k]) => FUP.ingredients[k].name).join(' and ')}.` };
      s.talked[npc] = true;
      if (Object.keys(st.talkAll).every(k => s.talked[k])) { const r = this.advance(id, st.talkAll[npc]); return r; }
      return { ok: true, line: st.talkAll[npc] };
    }
    if (st.taste) {
      if (s.tasted) return { ok: true, line: st.say || '', choices: this.choiceList(id) };
      if (!FUP.run.satchel.length) return { ok: false, line: st.empty || 'Bring me a bowl of something. Cook first.' };
      return { ok: true, line: st.ask || 'Which bowl?', choices: this.choiceList(id) };
    }
    if (st.choices) {   // (v1.81) a choice step can also have sayIf (The Bridge after a 😎 skip)
      let line = st.say || '';
      for (const [flag, l] of Object.entries(st.sayIf || {})) if ((s.flags || {})[flag]) line = l;
      return { ok: true, line, choices: this.choiceList(id) };
    }
    if (st.sayIf) for (const [flag, line] of Object.entries(st.sayIf)) if ((s.flags || {})[flag]) { st._say = line; }
    if (st.need && !st.talkAll) {   // (v1.12) things you must carry for this step (shown, not taken)
      const short = Object.entries(st.need).filter(([k, n]) => this.have(k) < n);
      if (short.length) return { ok: false, line: st.notYet || `Bring the ${short.map(([k]) => FUP.ingredients[k].name).join(' and ')}.` };
    }
    if (st.show) {   // like bring, but you keep it (or they hand it back)
      const short = Object.entries(st.show).filter(([k, n]) => this.have(k) < n);
      if (short.length) return { ok: false, line: st.notYet || `Where's the ${short.map(([k]) => FUP.ingredients[k].name).join(' and ')}? Bring it here.` };
    }
    if (st.bring) {
      const short = Object.entries(st.bring).filter(([k, n]) => this.have(k) < n);
      if (short.length) return { ok: false, line: st.notYet || `Bring me ${short.map(([k, n]) => `${n} ${FUP.ingredients[k].name}`).join(' and ')}. You have ${short.map(([k, n]) => this.have(k)).join(' and ')}.` };
      for (const [k, n] of Object.entries(st.bring)) FUP.run.takeFromBag(Array(n).fill(k));
    }
    const line = st._say || st.say || ''; delete st._say;
    return this.advance(id, line);
  },
  // Next step (or the end of the story: paid by the villager)
  advance(id, line) {
    const q = this.def(id), s = this.state.active[id], st = this.step(id), paper = st && st.paper;   // (v1.45) paper: a long text shown on its own reading card
    if (st && st.log) (s.log = s.log || []).push(st.log);
    if (st && st.give) { const got = this.grant(st.give, [], id); if (got.length) this.news.push(...got); }   // a step can hand you something (Pip's root seeds, the bowl)
    const jump = 1 + (s.skip || 0); delete s.skip;   // (v1.81) skipped steps: gone, but the reward stays the same
    s.step = (s.step || 0) + jump; s.n = 0; s.talked = {}; s.tasted = false; delete s.dig;
    if (!(this.step(id) || {}).escort) delete s.with;   // (v1.12) the walk is over
    this.prepStep(id);
    if (s.step < q.steps.length) return { ok: true, line, paper };
    const coins = this.finish(id);
    return { ok: true, line, paper, coins, done: q.name, reward: this.isQuest(id) ? this.lastReward : null };
  },

  // Something happened. Returns the names of quests it just finished (so the screen can cheer).
  event(type, data = {}) {
    if (FUP.tutorial) FUP.tutorial.note(type);   // Orientation Isle listens too (fish, cook...)
    if (type === 'kill') this.runKills++;
    if (type === 'campfire') data = { ...data, kills: this.runKills };
    if (type === 'boss') data = { rested: !!(FUP.run.forest && FUP.run.forest.rested), ...data };   // No Naps (E1b)
    if (type === 'boss' || type === 'kill' || type === 'charm') data = { weapon: FUP.run.weapon, ...data };
    if (FUP.paperwork) FUP.paperwork.note(type, data);   // (v1.76) the Keeper's Paperwork task counts kills, Charms, catches, cooking
    const finished = [];
    for (const id of this.activeIds().filter(x => this.isSide(x))) {   // lost a quest item? the same thing hands it over again (The Bowl: beat the Guardian again)
      const st = this.step(id), a = st && st.again;
      if (!a || a.event !== type || !this.matches(a.match, data)) continue;
      const missing = {}; for (const [k, n] of Object.entries(a.items)) if (this.have(k) < n) missing[k] = n - this.have(k);
      if (Object.keys(missing).length) this.news.push(...(a.say ? [a.say] : []), ...this.grant({ items: missing }, [], id));
    }
    for (const id of this.activeIds().filter(x => this.isSide(x))) {   // side-story / quest steps like "defeat 5 squirrels"
      const st = this.step(id), s = this.state.active[id];
      if (!st || st.event !== type || !this.matches(st.match, data)) continue;
      if (++s.n >= (st.count || 1)) { if (st.say) this.news.push(st.say); const r = this.advance(id, ''); if (r.done) finished.push(r.done); }
    }
    for (const id of this.activeIds('challenge')) {
      const q = this.def(id), s = this.state.active[id];
      if (s.done || q.goal.event !== type || !this.matches(q.goal.match, data)) continue;
      this.todayN(id);   // a new day? a "perDay" count starts again first
      s.n++;
      if (s.n >= q.goal.count) { s.done = true; finished.push(q.name); }
    }
    return finished;
  },

  matches(m, data) {
    if (!m) return true;
    const tiers = FUP.cookingData.tiers.map(t => t.id);
    if (m.enemy && data.enemy !== m.enemy) return false;
    if (m.id && data.id !== m.id) return false;   // a particular fish (v0.80)
    if (m.element && data.element !== m.element) return false;
    if (m.weapon && data.weapon !== m.weapon) return false;
    if (m.minTier && tiers.indexOf(data.tier) < tiers.indexOf(m.minTier)) return false;
    if (m.maxTime !== undefined && !(data.time <= m.maxTime)) return false;
    if (m.noRest && data.rested) return false;
    if (m.maxKills !== undefined && !(data.kills <= m.maxKills)) return false;
    if (m.area !== undefined && data.area !== m.area) return false;
    if (m.method && data.method !== m.method) return false;
    return true;
  },
};
