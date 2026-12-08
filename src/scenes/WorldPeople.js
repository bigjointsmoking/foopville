// ============================================================
// WORLD PEOPLE — villagers, signs, traps and fishing water out in the world
// (extra functions for WorldScene; phase W1, the Docks).
// What a region has comes from its map data (data/region_<id>.js: npcs, objects, fish)
// and is switched on by its `features` in data/world.js.
// Walk up to something and press E / Space / the round button.
// Villagers open the same windows as in the village (VillagePanels.js).
// ============================================================
Object.assign(WorldScene.prototype, {

  // A readable thing on the map (v0.82: emoji + label for other readable things, like the frog's strongbox)
  // (E4 lore: hidden = nothing drawn, the thing is already on the map; scale = a smaller big picture; solid = walk around it)
  drawSign(o) {
    const ui = FUP.ui, c0 = this.tiles.center(o.tx, o.ty);
    if (o.hidden) { /* no picture */ }
    else if (o.sprite) { const p = ui.sprite(this, c0.x, c0.y, o.sprite, o.emoji || '🪧', 24).setDepth(c0.y + 10); if (o.scale && this.textures.exists(o.sprite)) p.setScale(p.scaleX * o.scale); }   // (v0.84: its own picture)
    else this.add.text(c0.x, c0.y, o.emoji || '🪧', { fontSize: '24px' }).setOrigin(0.5).setDepth(c0.y + 10);
    if (o.solid) this.solid.push({ tx: o.tx, ty: o.ty });
    this.spots.push({ kind: 'sign', x: c0.x, y: c0.y, label: o.label || 'Read', text: o.text, o });
  },
  // (v1.50) The stair down into the practice hall (Main Quest 5)
  drawStair(o) {
    const c0 = this.tiles.center(o.tx, o.ty);
    FUP.ui.sprite(this, c0.x, c0.y, o.sprite || 'hall_stair', '🪜', 28).setDepth(c0.y - 20);   // (v1.54) the tower's hatch has its own picture
    this.spots.push({ kind: 'stair', o, x: c0.x, y: c0.y, label: o.label || 'Go down' });
  },
  // (v1.59) A picture whose hideFact just came true while you're here goes (her resting picture, once the meeting plays)
  hidePics() {
    this._pics = (this._pics || []).filter(p => { if (p.o.hideFact && FUP.facts.has(p.o.hideFact)) { p.im.destroy(); return false; } return true; });
  },
  // (v1.42) Signs whose fact just came true while you're here (the Shrine Keeper kneels after its fight): draw them now
  showNewSigns() {
    if (!this.feature('objects')) return;
    for (const o of this.info.objects || []) if (o.kind === 'sign' && o.needFact && FUP.facts.has(o.needFact) && !this._shownObjects.has(o)) { this._shownObjects.add(o); this.drawSign(o); }
    for (const o of this.info.objects || []) if (o.kind === 'stair' && o.needFact && FUP.facts.has(o.needFact) && !this._shownObjects.has(o)) { this._shownObjects.add(o); this.drawStair(o); }   // (v1.50) the hall's stair
    for (const o of this.info.objects || []) if (o.kind === 'door' && o.needFact && FUP.facts.has(o.needFact) && !this._shownObjects.has(o)) {   // (v1.59) the way into her cave, once its guardian is down
      this._shownObjects.add(o); const c0 = this.tiles.center(o.tx, o.ty);
      this.spots.push({ kind: 'boat', o, x: c0.x, y: c0.y, label: o.label || 'Go in' });
    }
  },

  // ---------- Drawing (every visit: this screen is reused) ----------
  drawPeople() {
    const ui = FUP.ui, c = ui.colors, F = this.tiles, info = this.info;
    this.spots = []; this.solid = [];
    const at = (tx, ty) => F.center(tx, ty);
    if (this.feature('npcs')) for (const p of info.npcs || []) {
      const n = FUP.villageData.npcs[p.id], c0 = at(p.tx, p.ty);
      const s = FUP.anim.sprite(this, c0.x, c0.y, n.sprite, 'idle', n.emoji, 30).setOrigin(0.5, 0.8).setDepth(c0.y + 14);
      if (n.tint && s.setTint) s.setTint(n.tint);   // placeholder looks (Ledgerwick's townsfolk, Phase D)
      this.tweens.add({ targets: s, scaleY: s.scaleY * 1.04, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const tag = ui.text(this, c0.x, c0.y - s.displayHeight * 0.8 - 2, n.name.replace('The ', ''), 11, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
      this.spots.push({ kind: 'npc', id: p.id, x: c0.x, y: c0.y, sprite: s, tag, label: 'Talk', hide: p.hideStep || null });
      FUP.friendsUi.heartTag(this, p.id, tag);   // (v1.77) Gill on the Docks
      this.solid.push({ tx: p.tx, ty: p.ty });
    }
    this._shownObjects = new Set();
    this._pics = [];   // (v1.59) pictures that go once a fact is set (hidePics)
    if (this.feature('objects')) for (const o of info.objects || []) {
      if (o.needFact && !FUP.facts.has(o.needFact)) continue;   // (v1.42) things that appear later (the kneeling Shrine Keeper)
      this._shownObjects.add(o);
      const c0 = at(o.tx, o.ty);
      if (o.kind === 'sign') this.drawSign(o);
      if (o.kind === 'stair') this.drawStair(o);
      if (o.kind === 'door') this.spots.push({ kind: 'boat', o, x: c0.x, y: c0.y, label: o.label || 'Go in' });   // (v1.59) a way into another map (her cave): works like a boat, no picture
      if (o.kind === 'pic' && !(o.hideFact && FUP.facts.has(o.hideFact))) {   // (v1.59) a picture that goes once a fact is set (her, lying on the gold)
        const im = ui.sprite(this, c0.x, c0.y, o.sprite, o.emoji || '', 60).setOrigin(0.5, 0.8).setDepth(c0.y);
        if (im.width && this.textures.exists(o.sprite)) im.setScale((o.size || 80) / im.width);   // like the map's buildings: `size` = width on the map
        (this._pics = this._pics || []).push({ o, im });
      }
      if (o.kind === 'boat') {   // (v1.53) Gill's boat: to Lamp Rock and back
        ui.sprite(this, c0.x, c0.y, o.sprite || 'lr_boat', '🛶', o.sprite ? 36 : 28).setDepth(c0.y - 20);   // (v1.58) the lighthouse family's boat has its own picture
        this.spots.push({ kind: 'boat', o, x: c0.x, y: c0.y, label: o.label || 'Row' });
      }   // (v1.50) the stair under the melted square: down into the elders' practice hall
      if (o.kind === 'office') {   // a boss's office (v0.93: the Senior Partner): book a fight for a fee
        this.add.text(c0.x, c0.y, o.emoji || '🚪', { fontSize: '26px' }).setOrigin(0.5).setDepth(c0.y + 10);
        ui.text(this, c0.x, c0.y - 22, 'OFFICE', 10, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
        this.spots.push({ kind: 'office', o, x: c0.x, y: c0.y, label: o.label || 'Office' });
        this.solid.push({ tx: o.tx, ty: o.ty });
      }
      if (o.kind === 'lair') {   // (v1.39) a boss in the open (the Causeway Serpent): fight it there, free; it rests after each win
        const boss = FUP.enemies[o.boss];
        const pic = ui.sprite(this, c0.x, c0.y, boss.mapSprite, boss.emoji, 30).setDepth(c0.y + 10);
        this.tweens.add({ targets: pic, y: c0.y - 3, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        ui.text(this, c0.x, c0.y - 24, o.tag || 'DEEP WATER', 10, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
        this.spots.push({ kind: 'lair', o, x: c0.x, y: c0.y, label: o.label || 'Look' });
        this.solid.push({ tx: o.tx, ty: o.ty });
      }
    }
    this.drawWorldRepairs();
    // The old shrine (v0.82): after your first Guardian win (v1.38), feed the Guardian a dish here (src/systems/shrine.js)
    const SH = FUP.raidData.shrine;
    if (SH && SH.region === this.f.area) {
      const c0 = at(SH.tx, SH.ty);
      ui.sprite(this, c0.x, c0.y, 'prop_shrine', '🕯️', 24).setDepth(c0.y + 10);
      ui.text(this, c0.x, c0.y - 22, 'SHRINE', 10, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
      this.spots.push({ kind: 'shrine', x: c0.x, y: c0.y, label: 'Shrine' });
      this.solid.push({ tx: SH.tx, ty: SH.ty });
    }
    // Quests (v0.79): 🔍 search spots and ❗ / 📜 over villagers out here (redrawn by refreshQuestMarks)
    this._qSig = null; this._qMarks = []; this._guests = [];
    this.refreshQuestMarks(true);
    // Special fishing spots (v0.78): a glint on the water
    for (const sp of (FUP.fishData.specials || []).filter(s => s.region === this.f.area)) {
      const c0 = at(sp.tx, sp.ty);
      const g = this.add.text(c0.x, c0.y, '✨', { fontSize: '20px' }).setOrigin(0.5).setDepth(c0.y + 5);
      this.tweens.add({ targets: g, alpha: { from: 0.35, to: 1 }, scale: { from: 0.8, to: 1.1 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // Fish traps (src/trapUi.js): rings on the trap squares, your traps, and their action spots
    this._trapViews = null; this.trapSig = null;
    if (this.feature('fishing')) {
      FUP.trapUi.draw(this, this.f.area, F);
      this.spots.push(...FUP.trapUi.spots(this.f.area, F));
    }
    // Scrap piles (v0.70, src/salvageUi.js): every region that has some
    FUP.salvageUi.draw(this, this.f.area, F);
    this.spots.push(...FUP.salvageUi.spots(this, this.f.area, F));
    // Rocks (v1.80, src/miningUi.js): the Grumble Caves' floors
    FUP.miningUi.draw(this, this.f.area, F);
    this.spots.push(...FUP.miningUi.spots(this, this.f.area, F));
    this._rockSig = undefined;   // reset each visit (this screen is reused)
    // The round action button (bottom right) and the "E: Talk" prompt, like in the village
    const W = this.scale.width, H = this.scale.height;
    this.actBtn = this.add.circle(W - 70, H - 120, 42, c.btnHot, 0.95).setStrokeStyle(3, c.btnHotEdge).setScrollFactor(0).setDepth(16000).setVisible(false)
      .setInteractive({ useHandCursor: true });
    this.actBtn.on('pointerdown', () => { FUP.audio.sfx('click'); this.time.delayedCall(1, () => this.interact()); });
    this.actText = ui.text(this, W - 70, H - 120, '', 15, c.ink, { fontStyle: '700', align: 'center', wordWrap: { width: 76 } }).setOrigin(0.5).setScrollFactor(0).setDepth(16001).setVisible(false);
    this.prompt = ui.text(this, 0, 0, '', 13, c.accent, { fontStyle: '700', backgroundColor: FUP.look.hex('k0'), padding: { x: 6, y: 3 } }).setOrigin(0.5, 1).setDepth(6000).setVisible(false);
  },

  // (v1.80) A broken rock came back: redraw the rocks (cheap: only when one changed)
  refreshRocks() {
    if (!this.f || this.panel) return;
    const M = FUP.mining, sig = M.spots(this.f.area).map((r, i) => (M.ready(this.f.area, i) ? 1 : 0)).join('');
    if (this._rockSig === undefined) { this._rockSig = sig; return; }
    if (sig === this._rockSig) return;
    this._rockSig = sig;
    FUP.miningUi.draw(this, this.f.area, this.tiles);
    this.spots = this.spots.filter(q => q.kind !== 'rock').concat(FUP.miningUi.spots(this, this.f.area, this.tiles));
  },

  // Quest markers and 🔍 spots on this map; cheap to call every second
  refreshQuestMarks(force = false) {
    const sig = FUP.questUi.signature(this.f.area);
    if (!force && sig === this._qSig) return;
    this._qSig = sig;
    const center = (tx, ty) => this.tiles.center(tx, ty);
    this.drawGuests();
    this.showNewSigns();   // (v1.50) e.g. the hall's stair, the moment the pages open it
    // (v1.49) A villager who steps away while a quest is on a step (the Leftover King, while his duel's ❗ stands there)
    for (const s of this.spots || []) if (s.kind === 'npc' && s.hide) {
      const a = FUP.quests.state.active[s.hide.quest], off = !!a && (a.step || 0) === s.hide.step;
      s.off = off; s.sprite.setVisible(!off); if (s.tag) s.tag.setVisible(!off);
    }
    if (this.placeQuestFoes) this.placeQuestFoes();
    FUP.questUi.marks(this, this.f.area, center, (this.spots || []).filter(s => s.kind === 'npc').map(s => ({ id: s.id, sprite: s.sprite })));
    this.spots = (this.spots || []).filter(s => s.kind !== 'qsearch').concat(FUP.questUi.spots(this.f.area, center));
  },

  // The shrine window (v0.82): pick a dish to leave, and the Guardian comes up to fight
  openShrine() {
    const S = FUP.shrine, L = S.data().lines, o = S.open();
    if (!o.ok) { this.sayLine(o.why); FUP.audio.sfx('click'); return; }
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, Z = 26000, list = S.dishes();
    const g = [], add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
    const close = () => { g.forEach(x => x.destroy()); this.panel = null; };
    this.panel = { destroy: close };   // walking stops while it's open
    const h = 150 + (list.length + 1) * 46;
    add(ui.shade(this, 0.6));
    add(ui.panel(this, W / 2 - 260, H / 2 - h / 2, 520, h, 'panel'), 1);
    add(ui.text(this, W / 2, H / 2 - h / 2 + 16, '🕯️ The Old Shrine', 18, c.accent, { fontStyle: '700' }).setOrigin(0.5, 0), 2);
    add(ui.text(this, W / 2, H / 2 - h / 2 + 46, L.ask + '\nMore stars, better loot. Once every 20 minutes. It\'s the full Guardian.', 13, c.ink, { fontStyle: 'italic', align: 'center', wordWrap: { width: 470 } }).setOrigin(0.5, 0), 2);
    const btn = (k, label, fn, hot) => { const b = ui.button(this, W / 2 - 230, H / 2 - h / 2 + 110 + k * 46, 460, 38, label, fn, { size: 14, hot }); [b.rect, b.txt].forEach(x => add(x, 3)); b.txt.setDepth(Z + 4); };
    list.forEach((e, k) => btn(k, `${e.dish.emoji} ${e.dish.name}  ${'★'.repeat(e.stars)}${'☆'.repeat(5 - e.stars)}${e.n > 1 ? '  ×' + e.n : ''}`, () => {
      const stars = S.feed(k);
      close();
      this.sayLine(L.summon);
      this.saveHere();
      this.leaving = true;
      FUP.run.battle = { index: -1, type: 'guardian', result: null, shrine: true, stars, dropTier: FUP.raidData.dropTier };
      FUP.audio.sfx('shrine');
      FUP.fx.shake(this, 'boss');
      this.cameras.main.fadeOut(900, 30, 0, 40);
      this.time.delayedCall(930, () => this.scene.start('Battle', { enemies: ['guardian'] }));
    }, k === 0));
    btn(list.length, 'Not now', close, false);
  },

  // (v1.39) Seconds of play until a lair boss is back (0 = ready). Fact 'lair:<boss>' = play second of the last win (+1).
  lairWait(o) { const at = FUP.facts.get('lair:' + o.boss); return at ? Math.max(0, (o.restSeconds || 0) - (FUP.clock.now() - (at - 1))) : 0; },
  // (v1.39) A boss in the open (the Causeway Serpent): free fight; after a win it rests `restSeconds` of play
  openLair(o) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, Z = 26000;
    const boss = FUP.enemies[o.boss], wait = this.lairWait(o);
    if (wait > 0) { this.sayLine(Phaser.Utils.Array.GetRandom(FUP.narrator[o.lines.rest]).replace('{min}', Math.max(1, Math.ceil(wait / 60)))); FUP.audio.sfx('error'); return; }
    const g = [], add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
    const close = () => { g.forEach(x => x.destroy()); this.panel = null; };
    this.panel = { destroy: close };   // walking stops while it's open
    add(ui.shade(this, 0.6));
    add(ui.panel(this, W / 2 - 260, H / 2 - 120, 520, 240, 'panel'), 1);
    add(ui.text(this, W / 2, H / 2 - 104, `${boss.emoji} ${boss.name}`, 18, c.accent, { fontStyle: '700' }).setOrigin(0.5, 0), 2);
    add(ui.text(this, W / 2, H / 2 - 74, Phaser.Utils.Array.GetRandom(FUP.narrator[o.lines.look]) + '\n\nA boss fight: no running away.', 13, c.ink, { fontStyle: 'italic', align: 'center', wordWrap: { width: 470 } }).setOrigin(0.5, 0), 2);
    const btn = (x, label, fn, hot) => { const b = ui.button(this, x, H / 2 + 60, 220, 42, label, fn, { size: 14, hot }); [b.rect, b.txt].forEach(q => add(q, 3)); b.txt.setDepth(Z + 4); };
    btn(W / 2 - 235, '⚔️ Fight it', () => {
      close();
      this.saveHere();
      this.leaving = true;
      const reg = FUP.world.region(this.f.area);
      FUP.run.battle = { index: -1, type: o.boss, result: null, worldOffice: true, lair: { boss: o.boss, opens: o.opens }, dropTier: (reg && reg.dropTier) || 1 };
      FUP.audio.sfx('encounter');
      FUP.fx.shake(this, 'boss');
      this.cameras.main.fadeOut(700, 0, 20, 30);
      this.time.delayedCall(730, () => this.scene.start('Battle', { enemies: [o.boss] }));
    }, true);
    btn(W / 2 + 15, 'Leave', close, false);
  },

  // (v1.46) Repairs paid out in the world, at the ruin itself (data/repairs.js `world`; the Rope Bridge at the Quarry).
  // The picture (`pic`) shows broken or fixed; the spot to pay goes away once it's done.
  drawWorldRepairs() {
    const ui = FUP.ui, R = FUP.repairs, F = this.tiles;
    (this.worldRepairBits || []).forEach(o => { if (o.active) o.destroy(); });
    this.worldRepairBits = [];
    this.spots = this.spots.filter(s => s.kind !== 'worldRepair');
    for (const r of R.list()) {
      const w = r.world;
      if (!w || w.region !== this.f.area) continue;
      const done = R.done(r.id);
      if (w.pic) { const p = F.center(w.pic.tx, w.pic.ty); this.worldRepairBits.push(ui.sprite(this, p.x, p.y, done ? w.pic.fixed : w.pic.broken, done ? '🌉' : r.emoji, 30).setDepth(p.y - 10)); }
      if (done) continue;
      const c0 = F.center(w.tx, w.ty);
      this.spots.push({ kind: 'worldRepair', id: r.id, x: c0.x, y: c0.y, label: w.label || r.name });
    }
  },
  openWorldRepair(id) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, Z = 26000, R = FUP.repairs, r = R.get(id);
    const why = R.why(id), ok = !why.length;
    const g = [], add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
    const close = () => { g.forEach(x => x.destroy()); this.panel = null; };
    this.panel = { destroy: close };   // walking stops while it's open
    add(ui.shade(this, 0.6));
    add(ui.panel(this, W / 2 - 240, H / 2 - 110, 480, 220, 'panel'), 1);
    add(ui.text(this, W / 2 - 220, H / 2 - 96, `${r.emoji} ${r.name.toUpperCase()} (RUINED)`, 18, c.accent, { fontStyle: '700' }), 2);
    add(ui.text(this, W / 2 - 220, H / 2 - 66, 'Costs: ' + FUP.req.costText(R.price(id)), 14, c.ink, { fontStyle: '700' }), 2);
    add(ui.text(this, W / 2 - 220, H / 2 - 42, 'Unlocks: ' + r.unlocks, 12, c.info, { wordWrap: { width: 440 } }), 2);
    add(ui.text(this, W / 2 - 220, H / 2 - 4, ok ? (R.xpFor(id) ? `+${R.xpFor(id)} Building XP` : 'Ready.') : why.join('\n'), 12, ok ? c.good : c.bad, { wordWrap: { width: 440 } }), 2);
    const btn = (x, label, fn, hot) => { const b = ui.button(this, x, H / 2 + 50, 200, 40, label, fn, { size: 14, hot }); [b.rect, b.txt].forEach(q => add(q, 3)); b.txt.setDepth(Z + 4); return b; };
    btn(W / 2 - 215, '🔨 Repair', () => {
      if (!R.can(id)) { FUP.audio.sfx('error'); this.say(FUP.req.missing(r.req).length ? 'repairLocked' : 'repairBroke'); return; }
      close();
      if (R.start(id)) this.worldHammer(r);
    }, ok);
    btn(W / 2 + 15, 'Leave', close, false);
  },
  // Stand still and swing: 3 hits, dust, then it's fixed (like the village's hammering)
  worldHammer(r) {
    const secs = FUP.repairData.workSeconds, swings = 3, c0 = this.tiles.center(r.world.tx, r.world.ty);
    this.panel = { destroy: () => {} };   // no walking off mid-swing
    for (let i = 0; i < swings; i++) this.time.delayedCall((secs * 1000 / swings) * (i + 0.5), () => { FUP.audio.sfx('chop'); FUP.fx.burst(this, c0.x, c0.y, 'poof', c0.y + 40); });
    this.time.delayedCall(secs * 1000 + 30, () => {
      this.panel = null;
      FUP.repairs.finish(r.id);
      FUP.fx.burst(this, c0.x, c0.y, 'crit', c0.y + 40);
      FUP.fx.shake(this, 'big');
      FUP.audio.sfx('catch');
      this.drawWorldRepairs();
      const done = (FUP.narrator.repairDone || {})[r.id];
      if (done && done.length) this.sayLine(Phaser.Utils.Array.GetRandom(done));
      if (this.refreshHud) this.refreshHud();
      this.saveHere();
    });
  },

  // A boss's office (v0.93, the Senior Partner): the receptionist books you in for o.cost, every visit
  openOffice(o) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, Z = 26000, R = FUP.req, Q = FUP.quests;
    // Phase D (the Bog Notary): `free` = no fee while that quest is on that step; `freeFirst` = no fee until you've beaten that boss once (v1.38);
    // `openAfter` = shut until that quest is done
    const free = (o.free && Q.state.active[o.free.quest] && (Q.state.active[o.free.quest].step || 0) === o.free.step) || (o.freeFirst && !FUP.facts.has('boss:' + o.boss));
    if (o.openAfter && !free && !Q.done(o.openAfter)) { this.say('officeClosed', { item: o.closedText || 'Closed.' }); FUP.audio.sfx('error'); return; }
    if (free) o = { ...o, cost: {}, text: o.freeText || o.text };
    const boss = FUP.enemies[o.boss], cost = { items: o.cost }, ok = R.canPay(cost);
    const have = Object.entries(o.cost).map(([id, n]) => `${R.itemCount(id)}/${n} ${FUP.ingredients[id].name}s`).join(', ');
    const g = [], add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
    const close = () => { g.forEach(x => x.destroy()); this.panel = null; };
    this.panel = { destroy: close };   // walking stops while it's open
    add(ui.shade(this, 0.6));
    add(ui.panel(this, W / 2 - 260, H / 2 - 120, 520, 240, 'panel'), 1);
    add(ui.text(this, W / 2, H / 2 - 104, `🚪 ${boss.name}`, 18, c.accent, { fontStyle: '700' }).setOrigin(0.5, 0), 2);
    add(ui.text(this, W / 2, H / 2 - 74, o.text + `\n\n${free ? 'No fee this time.' : `You have ${have}.`} A boss fight: no running away.`, 13, c.ink, { fontStyle: 'italic', align: 'center', wordWrap: { width: 470 } }).setOrigin(0.5, 0), 2);
    const btn = (x, label, fn, hot, off) => { const b = ui.button(this, x, H / 2 + 60, 220, 42, label, fn, { size: 14, hot }); if (off) b.setEnabled(false); [b.rect, b.txt].forEach(q => add(q, 3)); b.txt.setDepth(Z + 4); };
    btn(W / 2 - 235, free ? '🚪 Go in' : ok ? '📄 Book the meeting' : 'Not enough forms', () => {
      if (!R.pay(cost)) return;
      close();
      this.say('officeBooked');
      this.saveHere();
      this.leaving = true;
      const reg = FUP.world.region(this.f.area);
      FUP.run.battle = { index: -1, type: o.boss, result: null, worldOffice: true, dropTier: (reg && reg.dropTier) || 1 };   // (v1.00: was `office`, which the raid's Guardian also set)
      FUP.audio.sfx('doorOpen');
      FUP.fx.shake(this, 'boss');
      this.cameras.main.fadeOut(700, 20, 10, 0);
      this.time.delayedCall(730, () => this.scene.start('Battle', { enemies: [o.boss] }));
    }, ok, !ok);
    btn(W / 2 + 15, 'Leave', close, false);
  },

  // Villagers out here for a quest step (FUP.quests.guestsIn): Pip at the pier, the Keeper in the Forest Edge
  drawGuests() {
    const ui = FUP.ui, c = ui.colors, home = (this.info.npcs || []).map(p => p.id);
    (this._guests || []).forEach(o => o.destroy()); this._guests = [];
    this.spots = (this.spots || []).filter(s => !s.guest);
    for (const g of FUP.quests.guestsIn(this.f.area)) {
      const n = FUP.villageData.npcs[g.npc];
      if (!n || home.includes(g.npc) || this.spots.some(s => s.guest && s.id === g.npc)) continue;
      const c0 = this.tiles.center(g.tx, g.ty);
      const s = FUP.anim.sprite(this, c0.x, c0.y, n.sprite, 'idle', n.emoji, 30).setOrigin(0.5, 0.8).setDepth(c0.y + 14);
      if (n.tint && s.setTint) s.setTint(n.tint);
      const tag = ui.text(this, c0.x, c0.y - s.displayHeight * 0.8 - 2, n.name.replace('The ', ''), 11, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
      this._guests.push(s, tag);
      this.spots.push({ kind: 'npc', id: g.npc, guest: true, x: c0.x, y: c0.y, sprite: s, label: 'Talk' });
    }
  },

  // Villagers stand on their square: you walk around them
  solidAt(x, y, half) {
    const T = this.tiles.size();
    return (this.solid || []).some(q => x + half > q.tx * T && x - half < (q.tx + 1) * T && y + half > q.ty * T && y - half < (q.ty + 1) * T);
  },

  // ---------- What's in reach ----------
  nearestThing() {
    let best = null, bestD = FUP.villageData.interactDistance;
    for (const s of this.spots || []) {
      if (s.off) continue;   // (v1.49) stepped away
      const d = Math.hypot(s.x - this.player.x, s.y - this.player.y);
      if (d < bestD && (!s.reach || d < s.reach)) { best = s; bestD = d; }   // reach: trap squares only count when you're on them
    }
    if (!best && this.slingTarget) best = this.slingTarget();   // (v1.73) a sleeper or the fleeing Debt Runner in slingshot range
    if (!best && this.talkTarget) best = this.talkTarget();     // (v1.78) Talk Past: a normal enemy you can talk away
    if (best || !this.feature('fishing')) return best;
    const T = this.tiles.size(), w = FUP.fishing.spotNearRegion(this.f.area, Math.floor(this.player.x / T), Math.floor(this.player.y / T));
    if (!w) return null;
    const c0 = this.tiles.center(w.tx, w.ty);
    return { kind: 'fish', label: w.special ? '✨ Fish' : '🎣 Fish', spot: w.spot, x: c0.x, y: c0.y };
  },

  updateAction() {
    if (!this.actBtn) return;
    if (this.feature('fishing')) {   // a trap caught something: redraw its count
      const ts = JSON.stringify(FUP.fishing.state.traps.map(t => [t.region, t.tx, t.ty, t.fish.length]));
      if (ts !== this.trapSig) { this.trapSig = ts; FUP.trapUi.draw(this, this.f.area, this.tiles); }
    }
    const s = this.nearestThing();
    this.actBtn.setVisible(!!s); this.actText.setVisible(!!s); this.prompt.setVisible(!!s);
    if (!s) return;
    this.actText.setText(s.label);
    this.prompt.setText(FUP.ui.isTouch(this) ? s.label : `E: ${s.label}`).setPosition(s.x, s.y - (s.sprite ? s.sprite.displayHeight * 0.8 + 16 : 30));
  },

  interact() {
    if (this.tutDialog) { this.tutDialog.next(); return; }   // Orientation Isle: E / Space turns the tutor's page
    if (this.leaving || this.panel || this.pack) return;
    const s = this.nearestThing();
    if (!s) return;
    this.actBtn.setVisible(false); this.actText.setVisible(false); this.prompt.setVisible(false);
    if (s.tut) { this.tutorUse(s); return; }   // tutors, the farm patch, sawhorse, dummy (WorldTutorial.js)
    if (s.kind === 'npc') { this.openPanel(s.id); return; }
    if (s.kind === 'talkPast') { this.talkPast(s.index); return; }   // (v1.78) Talk Past (WorldScene.js)
    if (s.kind === 'sling') { this.slingShot(s.index); return; }   // (v1.73) the map slingshot (WorldScene.js)
    if (s.kind === 'sign') { this.sayLine(s.o && s.o.openFact && FUP.facts.has(s.o.openFact) ? s.o.openText : s.text); FUP.audio.sfx('click'); return; }   // (v1.47) the lookout hut reads differently once it's open
    if (s.kind === 'shrine') { this.openShrine(); return; }
    if (s.kind === 'office') { this.openOffice(s.o); return; }
    if (s.kind === 'lair') { this.openLair(s.o); return; }
    if (s.kind === 'worldRepair') { this.openWorldRepair(s.id); return; }
    if (s.kind === 'boat') {   // (v1.53) Gill rows you over (src/systems/world.js sail)
      if (s.o.req && !FUP.req.met(s.o.req)) {   // (v1.58) notYetIf: a different line once you've got further (first fact you have wins)
        const f = Object.keys(s.o.notYetIf || {}).find(k => FUP.facts.has(k));
        this.sayLine(f ? s.o.notYetIf[f] : s.o.notYet || 'Not yet.'); FUP.audio.sfx('error'); return;
      }
      this.saveHere(); this.leaving = true; FUP.audio.sfx('step');
      const r = FUP.world.sail(s.o.to, s.o.at);
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(520, () => this.scene.start(r.scene, {}));
      return;
    }
    if (s.kind === 'stair') {   // (v1.50) down into the practice hall: a raid of its own rooms (src/systems/raid.js startHall)
      this.saveHere(); this.leaving = true; FUP.audio.sfx('step');
      if (s.o.run === 'tower') FUP.raid.startTower();   // (v1.54) down the hatch under Ledgerwick's tower (starts a trip: Ledgerwick is safe)
      else FUP.raid.startHall(this.f);
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(420, () => this.scene.start('Raid', {}));
      return;
    }   // (v1.46) the Rope Bridge
    if (s.kind === 'stash') { this.digStash(s.room); return; }   // side rooms (E3, WorldSideRooms.js)
    if (s.kind === 'hank') { this.openHank(s.room); return; }
    if (s.kind === 'qsearch') { FUP.questUi.search(this, s, () => this.refreshQuestMarks(true)); return; }
    if (s.kind === 'trap') { FUP.trapUi.use(this, this.f.area, s, this.tiles); return; }
    if (s.kind === 'salvage') {
      FUP.salvageUi.use(this, s, () => {
        FUP.salvageUi.draw(this, this.f.area, this.tiles);
        this.spots = this.spots.filter(q => q.kind !== 'salvage').concat(FUP.salvageUi.spots(this, this.f.area, this.tiles));
      });
      return;
    }
    if (s.kind === 'rock') {   // (v1.80) swing at a rock
      FUP.miningUi.use(this, s, () => {
        FUP.miningUi.draw(this, this.f.area, this.tiles);
        this.spots = this.spots.filter(q => q.kind !== 'rock').concat(FUP.miningUi.spots(this, this.f.area, this.tiles));
      });
      return;
    }
    if (s.kind === 'fish') this.goFish(s);
  },

  // Cast a line from the pier (src/fishingUi.js). Counts as a panel: walking stops.
  goFish(s) {
    const locked = FUP.fishing.spotMissing(s.spot);   // the deep water: Fishing 26; special spots (v0.78)
    if (locked.length) {
      const line = Phaser.Utils.Array.GetRandom(FUP.narrator[FUP.fishData.spots[s.spot].special ? 'specialLocked' : 'deepLocked']);
      this.sayLine(`${line} (${locked.join(', ')})`);
      FUP.audio.sfx('error');
      return;
    }
    if (!FUP.fishing.canCast(s.spot)) {
      const fish = Object.keys(FUP.fishData.spots[s.spot].fish), low = Math.min(...fish.map(id => FUP.fishData.fish[id].level));
      if (FUP.fishing.level() < low) this.say('fishTooLow', { item: low });
      else this.say('fishFull');
      FUP.audio.sfx('error');
      return;
    }
    if (!FUP.facts.has('flag:rodFound')) { FUP.facts.set('flag:rodFound', 1); this.say('rodFound'); }
    const g = FUP.fishingUi.open(this, s.spot, { x: s.x, y: s.y }, () => {
      if (this.panel === g) { this.panel = null; this.panelId = null; }
      this.drawSatchel(); this.refreshHud(); this.saveHere();
    });
    this.panel = g; this.panelId = 'fish';
  },

  // ---------- Safe regions: greetings and saving ----------
  // A line when you arrive: the region's own first-visit line once, then its "back again" line (if it has one)
  greetSafe() {
    const id = this.f.area, flag = 'flag:greeted_' + id;
    if (!FUP.facts.has(flag)) { FUP.facts.set(flag, 1); this.say(id + 'Arrive'); }
    else this.say(id + 'Back');
  },
  // Safe regions save where you stand, so a reload wakes you here (not on a trip: nothing to lose)
  // On a trip (v0.73): save the whole trip (where you stand is in this area's state), marked onRun
  saveHere() {
    if (!this.player) return;
    if (!this.safe) { if (this.A && this.A.player) { this.A.player.x = this.player.x; this.A.player.y = this.player.y; } FUP.save.write(true); return; }
    FUP.world.remember(this.player.x, this.player.y);
    FUP.save.write(false);
  },
  keepSaving() {
    this.saveHere();
    this.time.addEvent({ delay: 5000, loop: true, callback: () => { if (!this.leaving) this.saveHere(); } });
  },

  // The narrator bar with a line that isn't from data/narrator.js (signs, villagers' news)
  sayLine(line) {
    this.narratorText.setFontSize(17).setText(line);
    if (this.narratorText.height > 44) this.narratorText.setFontSize(14);
    if (this.showBar) this.showBar();
  },
});
