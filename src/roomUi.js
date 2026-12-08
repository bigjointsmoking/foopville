// ============================================================
// ROOM WINDOWS (v1.70): what opens when you use something in a room, the Honest / Flashy sign,
// and the Comfort window.   FUP.roomUi.use(scene, act, slot)  ·  FUP.roomUi.comfortWindow(scene)
// Each window counts as the scene's panel (walking stops, ESC closes). Rules: src/systems/rooms.js,
// src/systems/comfort.js. Numbers: data/rooms.js.
// ============================================================
window.FUP = window.FUP || {};

FUP.roomUi = {
  // A short line for HUDs: '💤 Rested 23 min' (or '')
  restedText() { return FUP.comfort && FUP.comfort.active() ? `💤 Rested ${FUP.comfort.minutesLeft()} min` : ''; },

  // ---------- A window: title, a body you draw, Close. api: text, btn, rows (paged), note, redraw, close ----------
  window(scene, title, body, opts = {}) {
    const ui = FUP.ui, c = ui.colors, W = scene.scale.width, H = scene.scale.height, DEPTH = 20000;
    const g = { open: true, page: 0, note: '', noteBad: false };
    let parts = [];
    const fix = (o, d = 1) => { o.setScrollFactor(0).setDepth(DEPTH + d); parts.push(o); return o; };
    const api = {
      W, H, c, g,
      text: (x, y, s, size = 13, color = c.ink, o = {}) => fix(ui.text(scene, x, y, s, size, color, o), 2),
      btn: (x, y, w, h, label, fn, o = {}) => {
        const b = ui.button(scene, x, y, w, h, label, () => { fn(); if (g.open) draw(); }, { size: 13, ...o });
        fix(b.rect, 2); fix(b.txt, 3); if (b.icon) fix(b.icon, 3);
        if (o.disabled) b.setEnabled(false);
        return b;
      },
      // rows: [{ label, sub?, fn?, btn?, disabled?, hot? }] in a column, paged
      rows: (rows, x, y, w, per = 8, rowH = 38) => {
        const pages = Math.max(1, Math.ceil(rows.length / per));
        g.page = Math.min(g.page, pages - 1);
        rows.slice(g.page * per, g.page * per + per).forEach((r, i) => {
          const ry = y + i * rowH;
          if (r.fn) api.btn(x, ry, w, rowH - 6, r.label, r.fn, { disabled: r.disabled, hot: r.hot, size: 12 });
          else api.text(x + 4, ry + 4, r.label, 13, r.color || c.ink, { fontStyle: '700' });
          if (r.sub) api.text(x + w + 10, ry + 6, r.sub, 11, r.subColor || c.dim, { wordWrap: { width: W - x - w - 60 } });
        });
        if (pages > 1) {
          api.btn(x, y + per * rowH + 4, 90, 26, '◀ Back', () => { g.page = Math.max(0, g.page - 1); }, { disabled: g.page === 0, size: 12 });
          api.text(x + 100, y + per * rowH + 9, `Page ${g.page + 1} / ${pages}`, 12, c.dim);
          api.btn(x + 190, y + per * rowH + 4, 90, 26, 'Next ▶', () => { g.page = Math.min(pages - 1, g.page + 1); }, { disabled: g.page >= pages - 1, size: 12 });
        }
      },
      note: (s, bad = false) => { g.note = s; g.noteBad = bad; },
      redraw: () => { if (g.open) draw(); },
      close: () => g.destroy(),
      say: k => { if (scene.say) scene.say(k); },
    };
    const draw = () => {
      parts.forEach(o => o.destroy()); parts = [];
      fix(ui.shade(scene, 0.72), 0);
      fix(ui.panel(scene, 20, 20, W - 40, H - 40, 'panel'));
      fix(ui.text(scene, 40, 34, title, 20, c.accent, { fontStyle: '700' }), 2);
      api.btn(W - 136, 32, 96, 34, 'Close', () => g.destroy(), { hot: true, size: 15 });
      body(api);
      if (g.note) api.text(40, H - 70, g.note, 13, g.noteBad ? c.bad : c.good);
    };
    g.destroy = () => {
      if (!g.open) return;
      g.open = false;
      parts.forEach(o => o.destroy());
      if (scene.panel === g) scene.panel = null;
      if (opts.onClose) opts.onClose();
      if (scene.refreshHud) scene.refreshHud();
      FUP.save.write();
    };
    scene.events.once('shutdown', () => { g.open = false; });
    scene.panel = g;
    draw();
    FUP.audio.sfx('select');
    return g;
  },

  // ---------- Using something in a room ----------
  use(scene, act, slot) {
    const R = FUP.rooms, say = k => scene.say && scene.say(k);
    switch (act) {
      case 'fire': {   // the Rest Room: Rested without sleeping
        const m = FUP.comfort.rest(R.fireMinutes());
        FUP.audio.sfx('sleep');
        if (scene.sayLine) scene.sayLine(`${Phaser.Utils.Array.GetRandom(FUP.narrator.roomFire)} (💤 Rested: ${m} min)`);
        if (scene.refreshHud) scene.refreshHud();
        FUP.save.write();
        return;
      }
      case 'kitchen': {
        const burn = Math.round(R.burnCut() * 100), extra = Math.round(R.extraDish() * 100);
        if (scene.sayLine) scene.sayLine(`${Phaser.Utils.Array.GetRandom(FUP.narrator.roomKitchen)} (Cooking at home: -${burn}% burning, ${extra}% chance of an extra dish)`);
        return;
      }
      case 'trophy': return this.trophies(scene);
      case 'drill': return this.drill(scene, slot);
      case 'greenhouse': return this.greenhouse(scene);
      case 'cellar': return this.cellar(scene);
      case 'maproom': return this.mapRoom(scene);
      case 'parlor': return this.parlor(scene);
      case 'aquarium': return this.aquarium(scene);
      case 'cinema': return this.cinema(scene);
      case 'upgrade': return this.upgrade(scene, slot);
      case 'forge': return FUP.smithingUi.open(scene);   // (v1.80) the Home Forge
    }
    say('roomEmpty');
  },

  // ---------- Trophy Hall ----------
  trophies(scene) {
    const R = FUP.rooms, C = FUP.comfort, D = FUP.roomData;
    this.window(scene, '🏆 TROPHY HALL', a => {
      const t = R.trophies(), each = R.up('trophy') === 'flashy' ? D.upgrades.trophy.flashy.bossComfort : D.bossComfort;
      a.text(40, 66, `${t.length} trophies (+${each} Comfort each${R.up('trophy') === 'honest' ? ', mini-bosses +1' : ''}). Beat more bosses to fill the shelves.`, 12, a.c.dim);
      a.rows(t.map(x => ({ label: `${x.emoji} ${x.name}${x.mini ? ' (mini-boss)' : ''}` })), 40, 92, 300, 10, 30);
      a.text(a.W / 2 + 20, 92, 'KEEPSAKES', 14, a.c.accent, { fontStyle: '700' });
      D.keepsakes.forEach((k, i) => a.text(a.W / 2 + 20, 118 + i * 24, `${C.holds(k) ? '✓' : '·'} ${k.name}${C.holds(k) ? `  (+${k.comfort})` : ''}`, 13, C.holds(k) ? a.c.good : a.c.dim));
    });
  },

  // ---------- Drill Yard: pick something you've beaten, fight a practice copy ----------
  drill(scene, slot) {
    const R = FUP.rooms;
    const beaten = Object.entries(FUP.enemies).filter(([k, e]) => FUP.facts.has('kill:' + k) && !e.fake && k !== 'trainingDummy').map(([k, e]) => ({ key: k, e }));
    this.window(scene, '💂 THE DRILL YARD', a => {
      a.text(40, 64, Phaser.Utils.Array.GetRandom(FUP.narrator.bruiseHello), 13, a.c.ink, { fontStyle: 'italic', wordWrap: { width: a.W - 200 } });
      a.text(40, 100, `A practice copy of anything you've beaten. You can't die (it ends when you drop), no loot, ${Math.round(R.practiceXp() * 100)}% of the XP, your HP is put back after.`, 12, a.c.dim, { wordWrap: { width: a.W - 80 } });
      if (!beaten.length) { a.text(40, 140, 'You haven\'t beaten anything yet. Sergeant Bruise looks at you for a long time.', 13, a.c.bad); return; }
      a.rows(beaten.map(b => ({ label: `${b.e.emoji} ${b.e.name}`, sub: b.e.boss ? 'boss' : b.e.miniBoss ? 'mini-boss' : '', fn: () => this.practice(scene, b.key, slot) })), 40, 134, 300, 9, 36);
    });
  },
  practice(scene, key, slot) {
    const run = FUP.run, R = FUP.rooms;
    if (scene.panel && scene.panel.destroy) scene.panel.destroy();
    run.battle = { practice: true, practiceXp: R.practiceXp(), room: slot, hp: run.hp, limit: run.limit, tips: R.drillTips() };
    scene.leaving = true;
    FUP.save.write();
    scene.cameras.main.fadeOut(250, 0, 0, 0);
    scene.time.delayedCall(270, () => scene.scene.start('Battle', { enemies: [key] }));
  },

  // ---------- Greenhouse ----------
  greenhouse(scene) {
    const R = FUP.rooms, G = FUP.garden, GD = FUP.gardenData, name = id => (FUP.ingredients[id] || {}).name || id;
    let picking = null;
    this.window(scene, '🪴 GREENHOUSE', a => {
      a.text(40, 64, `${R.potCount()} pots. They never need water. Real time, like the farm${R.growMult() < 1 ? ', 25% faster' : ''}.`, 12, a.c.dim);
      if (picking !== null) {
        const seeds = G.seedIds().filter(id => G.canGrow(id));
        a.text(40, 92, `Pot ${picking + 1}: pick a seed`, 15, a.c.accent, { fontStyle: '700' });
        if (!seeds.length) a.text(40, 122, 'No seeds you can grow. Pip sells them.', 13, a.c.bad);
        a.rows(seeds.map(id => ({ label: `${name(id)} x${G.seedCount(id)}`, sub: `${Math.round(G.growTime(id) * R.growMult() / 60)} min`, fn: () => { if (R.plant(picking, id)) { FUP.audio.sfx('plop'); a.note(`Planted ${name(id)}.`); } picking = null; } })), 40, 122, 260, 8, 36);
        a.btn(a.W - 250, 32, 100, 34, 'Cancel', () => { picking = null; }, { size: 14 });
        return;
      }
      const rows = [];
      for (let i = 0; i < R.potCount(); i++) {
        const p = R.pot(i);
        if (!p) rows.push({ label: `Pot ${i + 1}: empty  ·  Plant`, fn: () => { picking = i; } });
        else if (R.potReady(i)) rows.push({ label: `Pot ${i + 1}: ${name(p.give)} x${p.left}  ·  Harvest`, hot: true, fn: () => { const n = R.harvest(i); if (n) { FUP.audio.sfx('pickup'); a.note(`+${n} ${name(p.give)}`); } else a.note('Your backpack is full.', true); } });
        else rows.push({ label: `Pot ${i + 1}: ${name(p.crop)} growing`, sub: `${Math.ceil(R.potLeft(i) / 60)} min left` });
      }
      a.rows(rows, 40, 96, 320, 8, 40);
    });
  },

  // ---------- Root Cellar ----------
  cellar(scene) {
    const R = FUP.rooms, run = FUP.run;
    this.window(scene, '🧺 ROOT CELLAR', a => {
      a.text(40, 64, `Holds ${R.cellarHolds()}. +1 star after ${R.starDays()[0]} real day, another after ${R.starDays()[1]}: each star +${Math.round(FUP.roomData.rooms.cellar.starBoost * 100)}% healing and price. Forgotten ${R.spoilDays()} days: Suspicious Leftovers.`, 12, a.c.dim, { wordWrap: { width: a.W - 200 } });
      const LX = 40, RX = a.W / 2 + 10, CW = a.W / 2 - 60;
      a.text(LX, 96, `ON THE SHELVES  ${R.state.cellar.length}/${R.cellarHolds()}`, 14, a.c.accent, { fontStyle: '700' });
      R.state.cellar.forEach((cd, i) => {
        const d = R.cellarDish(cd), age = R.days(cd);
        a.btn(LX, 120 + i * 30, CW, 26, `${d.name} (${d.tier})${d.aged ? ` +${Math.round(d.aged * FUP.roomData.rooms.cellar.starBoost * 100)}%` : ''}  ·  ${age < 1 ? Math.floor(age * 24) + ' h' : Math.floor(age) + ' d'}`, () => { if (!R.takeOut(i)) a.note('No room in your backpack.', true); else a.note(''); }, { size: 12 });
      });
      a.text(RX, 96, 'YOUR BACKPACK', 14, a.c.accent, { fontStyle: '700' });
      const full = R.state.cellar.length >= R.cellarHolds();
      run.dishStacks().slice(0, 12).forEach((st, i) => {
        const ok = R.accepts(st.dish);
        a.btn(RX, 120 + i * 30, CW, 26, `${st.dish.name} (${st.dish.tier}) x${st.n}${ok ? '' : '  ·  no'}`, () => { if (R.store(run.satchel[st.idx[0]])) FUP.audio.sfx('click'); }, { size: 12, disabled: !ok || full });
      });
    });
  },

  // ---------- Map Room ----------
  mapRoom(scene) {
    const R = FUP.rooms, notes = R.up('maproom') === 'honest', glow = R.up('maproom') === 'flashy';
    this.window(scene, '🗺️ MAP ROOM', a => {
      const seen = Object.keys(FUP.world.state.seen || {}).filter(id => id !== 'village' && FUP.worldData.regions[id]);
      const rows = [];
      const vSal = FUP.salvage.spots('village');
      for (const id of ['village', ...seen]) {
        const reg = id === 'village' ? { name: 'Foopville' } : FUP.worldData.regions[id];
        const sal = FUP.salvage.spots(id), ready = sal.filter((s, i) => FUP.salvage.ready(id, i)).length;
        const traps = (FUP.fishing.state.traps || []).filter(t => t.region === id), fish = traps.reduce((t, x) => t + (x.fish || []).length, 0);
        const bits = [];
        if (sal.length) bits.push(`scrap ${ready}/${sal.length} full${ready < sal.length ? ' (the rest tomorrow)' : ''}`);
        if (traps.length) bits.push(`traps: ${fish} fish`);
        const any = ready > 0 || fish > 0;
        rows.push({ label: `${glow && any ? '✨ ' : ''}${reg.name}`, sub: bits.join(' · ') || 'nothing to report', subColor: any ? a.c.good : a.c.dim, color: glow && any ? a.c.accent : a.c.ink });
      }
      a.rows(rows, 40, 70, 220, 10, 30);
      const extra = [];
      if (FUP.quests.available) { const n = FUP.quests.available().length; if (n) extra.push(`📜 ${n} new quest${n > 1 ? 's' : ''} on the board`); }
      if (FUP.events && FUP.events.activeLine) { const l = FUP.events.activeLine(); if (l) extra.push(`❗ ${l}`); }
      if (notes) {
        const bosses = Object.entries(FUP.enemies).filter(([k, e]) => e.boss && FUP.facts.has('boss:' + k)).map(([, e]) => e.name);
        extra.push(`📌 Bosses beaten: ${bosses.length ? bosses.join(', ') : 'none'}`);
        if (FUP.grave.active && FUP.grave.active()) extra.push(`📌 ${FUP.grave.hudText()}`);
      }
      a.text(40, 400, extra.join('\n') || 'Nothing new since your last look.', 12, a.c.info, { wordWrap: { width: a.W - 80 } });
    });
  },

  // ---------- Parlor ----------
  parlor(scene) {
    const R = FUP.rooms, H = FUP.homes;
    this.window(scene, '🫖 PARLOR', a => {
      const v = R.visitors();
      if (!v.length) { a.text(40, 70, H.fixedList().length ? 'Nobody today. They\'ll drop by.' : 'Nobody visits yet. Fix a villager\'s home first (Restoration Board, 🏠 Villager homes).', 13, a.c.dim, { wordWrap: { width: a.W - 80 } }); return; }
      v.forEach((npc, i) => {
        const y = 76 + i * 120, lines = H.greetLines(npc) || [];
        a.text(40, y, H.npcName(npc), 16, a.c.accent, { fontStyle: '700' });
        a.text(40, y + 26, `"${lines[(FUP.clock.day() + i) % Math.max(1, lines.length)] || '...'}"`, 13, a.c.ink, { fontStyle: 'italic', wordWrap: { width: a.W - 300 } });
        const done = R.parlorClaimed(npc);
        a.btn(a.W - 240, y + 20, 180, 32, done ? 'Gift taken today' : '🎁 Take the gift', () => { const t = R.parlorGift(npc); if (t) { FUP.audio.sfx('pickup'); a.note(`${H.npcName(npc)} gave you ${t}.`); } }, { disabled: done, hot: !done, size: 13 });
      });
    });
  },

  // ---------- Aquarium ----------
  aquarium(scene) {
    const R = FUP.rooms, name = id => (FUP.ingredients[id] || {}).name || id;
    this.window(scene, '🐠 AQUARIUM', a => {
      a.text(40, 64, `One of each fish kind. Each kind: +1 Comfort${R.up('aquarium') === 'honest' ? ' (rare ones +2)' : ''}. Tap to take one back.`, 12, a.c.dim);
      const LX = 40, RX = a.W / 2 + 10, CW = a.W / 2 - 60;
      a.text(LX, 92, `IN THE TANK  ${R.state.tank.length}`, 14, a.c.accent, { fontStyle: '700' });
      R.state.tank.slice(0, 12).forEach((f, i) => a.btn(LX, 116 + i * 28, CW, 24, name(f), () => { if (!R.takeFish(f)) a.note('No room in your backpack.', true); }, { size: 12 }));
      if (R.state.tank.length > 12) a.text(LX, 116 + 12 * 28, `...and ${R.state.tank.length - 12} more`, 12, a.c.dim);
      a.text(RX, 92, 'FISH IN YOUR BACKPACK', 14, a.c.accent, { fontStyle: '700' });
      const t = R.tankable();
      if (!t.length) a.text(RX, 118, 'No new kinds on you.', 13, a.c.dim);
      t.slice(0, 12).forEach((f, i) => a.btn(RX, 116 + i * 28, CW, 24, `${name(f)}  ·  into the tank`, () => { if (R.addFish(f)) FUP.audio.sfx('plop'); }, { size: 12 }));
    });
  },

  // ---------- Cinema Room ----------
  cinema(scene) {
    const R = FUP.rooms;
    this.window(scene, '🎬 CINEMA ROOM', a => {
      const f = R.films();
      if (!f.length) { a.text(40, 70, 'Nothing to show yet. Live a little. Then watch it again.', 13, a.c.dim); return; }
      a.rows(f.map(x => ({ label: `▶ ${x.title.length > 40 ? x.title.slice(0, 38) + '…' : x.title}`, fn: () => {
        const g = scene.panel; if (g && g.destroy) g.destroy();
        FUP.audio.sfx('select');
        FUP.cutscene.play(scene, x.id, () => {
          if (R.up('cinema') === 'flashy' && scene.say) scene.say('cinemaComment');
          if (FUP.audio.music) FUP.audio.music('home');
        });
      } })), 40, 70, 460, 10, 36);
    });
  },

  // ---------- Honest / Flashy ----------
  upgrade(scene, slot) {
    const R = FUP.rooms, r = R.at(slot);
    if (!r) return;
    const U = FUP.roomData.upgrades[r.id], d = R.def(r.id);
    if (!U) return;   // (v1.80) the Home Forge has no Honest / Flashy upgrade
    this.window(scene, `🔧 ${d.name.toUpperCase()}: HONEST OR FLASHY`, a => {
      const cost = R.upgradeCost(r.id), price = FUP.req.coinPrice(cost, { npc: 'carpenter' });
      a.text(40, 64, `Pick one. Switching later costs the other side's price. Each: ${FUP.req.costText({ ...cost, coins: price })}.`, 12, a.c.dim, { wordWrap: { width: a.W - 200 } });
      ['honest', 'flashy'].forEach((side, i) => {
        const x = 40 + i * (a.W / 2 - 20), u = U[side], mine = R.up(r.id) === side;
        a.text(x, 104, side === 'honest' ? '🪵 HONEST' : '✨ FLASHY', 16, a.c.accent, { fontStyle: '700' });
        a.text(x, 132, u.name, 15, a.c.ink, { fontStyle: '700' });
        a.text(x, 158, u.blurb, 13, a.c.info, { wordWrap: { width: a.W / 2 - 80 } });
        a.btn(x, 230, 200, 36, mine ? 'Yours ✓' : 'Build this', () => {
          const res = R.buyUpgrade(r.id, side);
          if (res === 'ok') { FUP.audio.sfx('fanfare'); a.note(`${u.name}: done.`); if (scene.say) scene.say(side === 'honest' ? 'upgradeHonest' : 'upgradeFlashy'); }
          else if (res === 'broke') { FUP.audio.sfx('error'); a.note("You can't afford that yet.", true); }
        }, { disabled: mine || !FUP.req.canPay(cost, { npc: 'carpenter' }), hot: !mine, size: 14 });
      });
    }, { onClose: () => { if (scene.redrawRoom) scene.redrawRoom(); } });
  },

  // ---------- Comfort: where it comes from, and Rested ----------
  comfortWindow(scene) {
    const C = FUP.comfort;
    this.window(scene, '😌 COMFORT', a => {
      const parts = C.parts();
      a.text(40, 64, `Comfort ${C.total()}: sleeping in your bed makes you Rested for ${C.minutes()} min of play. While Rested, out in the world, you heal 1% of your HP every 15 s.`, 12, a.c.dim, { wordWrap: { width: a.W - 200 } });
      a.text(40, 98, this.restedText() || 'Not Rested right now.', 14, C.active() ? a.c.good : a.c.dim, { fontStyle: '700' });
      a.rows(parts.map(p => ({ label: `+${p.n}  ${p.label}` })), 40, 126, 400, 11, 26);
      if (!parts.length) a.text(40, 130, 'Nothing yet. Furniture, rooms, keepsakes and trophies all count.', 13, a.c.dim);
    });
  },
};
