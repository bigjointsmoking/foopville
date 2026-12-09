// ============================================================
// START SCREEN — the title (v1.87, archive/plans-done/TITLE_ART.md). ONE picture fills the screen (assets/title_art.js `title_art`: a carved
// sign with the gold FOOPVILLE and her draped over it, a blank scroll, the village at dusk, the road, the forest, the castle; Jesus made it
// with an image generator from archive/title-art-brief.md). Over it: the narrator's lines in ink on the blank scroll, the three save
// cards (Play a saved life, or start a new one, which opens the character creator) and the small print. Small live touches:
// the forge fire, windows and lantern flicker, two chimneys smoke, fireflies drift. Where things are on the picture: data/look.js (title).
// ============================================================
class StartScene extends Phaser.Scene {
  constructor() { super('Start'); }

  create() {
    FUP.audio.music('title');
    FUP.audio.ambience(null);
    const ui = FUP.ui, c = ui.colors, L = FUP.look, TT = L.title;
    const W = this.scale.width, H = this.scale.height;
    this.retired = FUP.save.retireOld();   // a save from before version 2: gone, the narrator says so once
    this.saved = FUP.save.summary();

    // ---------- The picture, then the live touches over it ----------
    if (this.textures.exists('title_art')) {
      this.textures.get('title_art').setFilter(Phaser.Textures.FilterMode.LINEAR);   // a smooth picture, not pixel art
      this.add.image(0, 0, 'title_art').setOrigin(0).setDisplaySize(W, H).setDepth(-30);
    } else {
      this.add.rectangle(0, 0, W, H, L.num('p1')).setOrigin(0).setDepth(-30);        // (picture missing: a plain dusk, and the name)
      ui.text(this, W / 2, 110, 'FOOPVILLE', 80, c.accent, { fontStyle: '700', stroke: c.stroke, strokeThickness: 8 }).setOrigin(0.5).setDepth(-29);
    }
    this.liveLights();
    this.chimneys();
    this.fireflies(W);
    this.startQuips(TT.scroll.x, TT.scroll.y, TT.scroll.w);
    ui.text(this, W / 2, TT.mode.y, 'HARDCORE OR NORMAL MODE · v1.88', 11, c.dim, { letterSpacing: 3, stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5).setDepth(10);

    ui.muteButton(this, W - 30, 30);
    this.drawButtons();
    // Music licence (CC BY 4.0) needs this credit on screen. Full list: CREDITS.md
    ui.text(this, W / 2, H - 30, 'Music: Kevin MacLeod (incompetech.com), CC BY 4.0 · Sounds: Kenney, rubberduck (CC0)', 10, c.dim, { stroke: c.stroke, strokeThickness: 2 }).setOrigin(0.5, 1).setDepth(10);
    ui.text(this, W / 2, H - 10, 'Time doesn\'t stop while you choose an action. In Hardcore, dying wipes everything.', 13, c.dim,
      { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(10);
    // (v1.57) Offline play: one line above the credits (src/offlineStatus.js; empty on play.html and the claude.ai link)
    const OS = FUP.offlineStatus, offLine = ui.text(this, W / 2, H - 46, '', 12, c.dim, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(10);
    const showOffline = () => { if (!offLine.active) return; offLine.setText(OS.text).setColor(OS.kind === 'ready' ? c.good : OS.kind === 'update' ? c.info : c.dim); };
    showOffline();
    const stopOffline = OS.on(showOffline);
    this.events.once('shutdown', stopOffline);
  }

  // ---------- Living things ----------
  // The glowing things in the picture flicker: a warm halo over each (positions in data/look.js, measured from the picture)
  liveLights() {
    const LT = FUP.look.title.lights, col = FUP.look.num(LT.color);
    for (const [x, y, r] of LT.list) {
      const g = this.add.circle(x, y, r, col, LT.alpha[0]).setDepth(-29).setBlendMode(Phaser.BlendModes.ADD);
      const flick = () => this.tweens.add({ targets: g, alpha: Phaser.Math.FloatBetween(LT.alpha[0], LT.alpha[1]), scale: Phaser.Math.FloatBetween(0.9, 1.12),
        duration: Phaser.Math.Between(LT.flickerMs[0], LT.flickerMs[1]), ease: 'Sine.easeInOut', onComplete: flick });
      this.time.delayedCall(Math.random() * 600, flick);
    }
  }

  // Chimney smoke from the village's chimneys
  chimneys() {
    const TT = FUP.look.title;
    for (const [x, y] of TT.smoke) {
      this.time.addEvent({ delay: 900, loop: true, startAt: Math.random() * 900, callback: () => {
        const p = this.add.circle(x, y, 4, FUP.look.num(TT.smokeColor), 0.45).setDepth(-28);
        this.tweens.add({ targets: p, y: y - 70, x: x + 26, scale: 2.6, alpha: 0, duration: 3600, onComplete: () => p.destroy() });
      } });
    }
  }

  fireflies(W) {
    const TT = FUP.look.title;
    for (let i = 0; i < TT.fireflies; i++) {
      const f = this.add.rectangle(Math.random() * W, TT.firefliesY[0] + Math.random() * (TT.firefliesY[1] - TT.firefliesY[0]), 3, 3, FUP.look.num(TT.fireflyColor)).setDepth(-27).setBlendMode(Phaser.BlendModes.ADD);
      const wander = () => this.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-60, 60), y: Phaser.Math.Clamp(f.y + Phaser.Math.Between(-40, 40), TT.firefliesY[0], TT.firefliesY[1]),
        alpha: Math.random(), duration: 1500 + Math.random() * 2000, ease: 'Sine.easeInOut', onComplete: wander });
      wander();
    }
  }

  // The narrator's line on the picture's blank scroll, in ink, swapped every few seconds. (x, y) = the scroll's middle.
  startQuips(x, y, w) {
    const Q = FUP.look.title.quip, L = FUP.look;
    let lines = (FUP.narrator.titleQuips || []).slice();
    if (!lines.includes('Grab a frying pan. The prophecy was vague.')) lines.push('Grab a frying pan. The prophecy was vague.');
    let i = Math.floor(Math.random() * lines.length);
    if (this.retired) { lines = [...(FUP.narrator.oldSaveRetired || []), ...lines]; i = 0; }   // first line shown
    const t = FUP.ui.text(this, x, y, '', Q.size, L.hex(Q.ink), { fontStyle: 'italic', align: 'center', wordWrap: { width: w * 0.94 }, lineSpacing: 0 }).setOrigin(0.5).setDepth(10).setAlpha(0);
    const show = () => {
      if (!t.active) return;
      t.setText(lines[i % lines.length]); i++;
      this.tweens.add({ targets: t, alpha: 1, duration: Q.fadeMs });
      this.tweens.add({ targets: t, alpha: 0, duration: Q.fadeMs, delay: Q.everyMs - Q.fadeMs });
    };
    this.time.delayedCall(900, () => { show(); this.time.addEvent({ delay: Q.everyMs, loop: true, callback: show }); });
  }

  // ---------- Buttons: one card per player slot (v1.20, Jesus: separate characters on one iPad) ----------
  // v1.87: each saved card shows a small hero in that player's colours; an empty slot shows a dark shape.
  drawButtons() {
    const ui = FUP.ui, c = ui.colors, L = FUP.look, W = this.scale.width, S = FUP.save, CD = L.title.cards;
    if (this.group) this.group.destroy(true);
    const g = this.group = this.add.group();
    const btn = (x, y, w, h, label, fn, opts) => { const b = ui.button(this, x, y, w, h, label, fn, opts); [b.rect, b.txt].forEach(o => o.setDepth(20)); g.addMultiple([b.rect, b.txt]); return b; };
    const CW = CD.w, CH = CD.h, X = W / 2 - CW / 2;
    for (let n = 0; n < S.SLOTS; n++) {
      const s = S.summary(n), y = CD.y + n * (CH + CD.gap), last = n === S.slot;
      g.add(ui.panel(this, X, y, CW, CH, 'hud', last ? c.select : undefined).setDepth(19).setAlpha(0.96));
      const well = g.add(ui.panel(this, X + 8, y + 5, CH - 10, CH - 10, 'slot').setDepth(19.5));   // the portrait frame
      if (s) {
        const M = FUP.runData.modes[s.mode] || FUP.runData.modes.hardcore;
        try {
          FUP.looks.apply(this, s.look);
          const hero = FUP.heroArt.make(this, X + 8 + (CH - 10) / 2, y + CH / 2 + 3, 'battle', { look: s.look, scale: 0.46, weapon: false });
          hero.setDepth(20.5); g.add(hero);
        } catch (e) { /* no hero art yet: just the frame */ }
        g.add(ui.text(this, X + CH + 6, y + 6, `${s.name}${s.title ? ' ' + s.title : ''}`, 16, c.accent, { fontStyle: '700', stroke: c.stroke, strokeThickness: 3 }).setDepth(20));
        g.add(ui.text(this, X + CH + 6, y + 27, `${M.emoji} ${M.name} · Day ${s.day} · Melee ${s.melee} · 🪙 ${s.coins}`, 11, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setDepth(20));
        btn(X + CW - 188, y + 6, 100, CH - 12, '▶ Play', () => this.continueLife(n), { hot: last, size: 16 });
        btn(X + CW - 80, y + 6, 72, CH - 12, 'New life', () => this.confirmNew(n), { size: 12 });
      } else {
        const cx = X + 8 + (CH - 10) / 2, cy = y + 5 + (CH - 10) / 2, dark = FUP.look.num('k0');   // a dark head-and-shoulders shape
        g.add(this.add.ellipse(cx, cy - 4, 12, 13, dark, 0.8).setDepth(20.5)); g.add(this.add.ellipse(cx, cy + 12, 24, 15, dark, 0.8).setDepth(20.5));
        g.add(ui.text(this, X + CH + 6, y + CH / 2, `Player ${n + 1}: empty`, 14, c.dim, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0, 0.5).setDepth(20));
        btn(X + CW - 188, y + 6, 180, CH - 12, '✨ New character', () => { S.use(n); this.scene.start('Create'); }, { hot: !S.summary(S.slot) && last, size: 14 });
      }
    }
  }

  continueLife(n = FUP.save.slot) {
    FUP.audio.sfx('select');
    FUP.save.use(n);   // (v1.20) this player's slot
    const res = FUP.save.load();
    if (!res) { this.saved = null; this.drawButtons(); return; }
    // Saved mid-trip (v0.73): back exactly where you stood, in the Forest or the basement
    if (res.trip) { this.scene.start(FUP.run.forest.raid ? 'Raid' : 'World', { from: 'load' }); return; }
    // Saved while standing somewhere safe out in the world (the Docks): wake up there
    if (!res.lostRun && FUP.world.resumeVisit()) { this.scene.start('World', { from: 'load' }); return; }
    this.scene.start('Village', { lostRun: res.lostRun });
  }

  // Starting over deletes the saved hero, so ask first.
  confirmNew(n = FUP.save.slot) {
    const who = FUP.save.summary(n);
    if (!who) return;
    const ui = FUP.ui, c = ui.colors, W = this.scale.width;
    const g = this.add.group();
    const add = o => { g.add(o); return o.setDepth(100); };
    add(FUP.ui.shade(this, 0.7));
    add(FUP.ui.panel(this, W / 2 - 230, 200, 460, 200, 'panel'));
    add(ui.text(this, W / 2, 230, `Abandon ${who.name}?`, 24, c.bad, { fontStyle: '700' }).setOrigin(0.5, 0));
    add(ui.text(this, W / 2, 272, 'Their levels, coins, gear and cookbook are deleted.\nThere is no undo. That\'s the whole point.', 15, c.ink, { align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0));
    const yes = ui.button(this, W / 2 - 200, 340, 190, 40, 'Yes, start over', () => { FUP.save.use(n); FUP.save.wipe(); this.scene.start('Create'); }, { size: 16 });
    const no = ui.button(this, W / 2 + 10, 340, 190, 40, 'Keep playing', () => g.destroy(true), { hot: true, size: 16 });
    for (const b of [yes, no]) { b.rect.setDepth(101); b.txt.setDepth(102); g.addMultiple([b.rect, b.txt]); }
  }
}
