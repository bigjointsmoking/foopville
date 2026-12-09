// ============================================================
// START SCREEN — the title (v1.87, archive/plans-done/TITLE_ART.md, rebuilt from the v1.86 collage of sprites).
// Back to front: a dusk sky painted here (gradient, a few clouds, stars, the moon); "the village at dusk", ONE lit
// Blender scene (assets/title_art.js `title_plate`, art/title_plate.py) with the sky left transparent; the sign hanging
// over it (`title_sign`, art/title_sign.py: FOOPVILLE in gold, HER draped over the beam, a blank scroll) which sways a little
// and carries the narrator's lines on its scroll. Over the picture: the three save cards (Play a saved life, or start a new one,
// which opens the character creator). Small live touches: the lamps, windows and the forge fire flicker where the picture
// has them (FUP.titleLights), smoke from two chimneys, fireflies. Numbers: data/look.js (title).
// ============================================================
class StartScene extends Phaser.Scene {
  constructor() { super('Start'); }

  create() {
    FUP.audio.music('title');
    FUP.audio.ambience(null);
    const ui = FUP.ui, c = ui.colors, L = FUP.look, TT = L.title, SG = TT.sign;
    const W = this.scale.width, H = this.scale.height;
    this.retired = FUP.save.retireOld();   // a save from before version 2: gone, the narrator says so once
    this.saved = FUP.save.summary();

    // ---------- Back to front: sky, the village, the sign ----------
    this.add.image(0, 0, this.paintSky(W, H)).setOrigin(0).setDepth(-50);
    this.twinkle(W);
    if (this.textures.exists('title_plate')) {
      this.textures.get('title_plate').setFilter(Phaser.Textures.FilterMode.LINEAR);   // a smooth picture, not pixel art
      this.add.image(0, 0, 'title_plate').setOrigin(0).setDisplaySize(W, H).setDepth(-30);
    }
    this.liveLights();
    this.chimneys();
    this.fireflies(W);

    // The sign hangs from its beam: picture and scroll text sway together. It drops in with a thump.
    const sign = this.add.container(W / 2, SG.y).setDepth(10);
    let signH = 0;
    if (this.textures.exists('title_sign')) {
      this.textures.get('title_sign').setFilter(Phaser.Textures.FilterMode.LINEAR);
      const img = this.add.image(0, 0, 'title_sign').setOrigin(0.5, 0);
      const k = SG.w / img.width; img.setScale(k); signH = img.height * k;
      sign.add(img);
    } else {
      sign.add(ui.text(this, 0, 60, 'FOOPVILLE', 80, c.accent, { fontStyle: '700', stroke: c.stroke, strokeThickness: 8 }).setOrigin(0.5));   // (picture missing: plain words)
      signH = 240;
    }
    this.startQuips(sign, SG.scrollU * SG.w - SG.w / 2, SG.scrollV * signH, SG.scrollW * SG.w);
    sign.setAlpha(0).setY(SG.y - 40);
    this.tweens.add({ targets: sign, alpha: 1, y: SG.y, duration: SG.dropMs, ease: 'Back.easeOut', delay: 250,
      onComplete: () => { FUP.fx.shake(this, 'kill');
        sign.setAngle(-SG.swayDeg);
        this.tweens.add({ targets: sign, angle: SG.swayDeg, duration: SG.swayMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); } });
    ui.text(this, W / 2, TT.mode.y, 'HARDCORE OR NORMAL MODE · v1.87', 11, c.dim, { letterSpacing: 3, stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5).setDepth(10);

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

  // ---------- The sky: a smooth dusk gradient, a few soft clouds, the moon (painted once, kept) ----------
  paintSky(W, H) {
    const key = 'title_sky_' + W + 'x' + H;
    if (this.textures.exists(key)) return key;
    const L = FUP.look, TT = L.title, S = TT.sky, P = FUP.ui.paint, hex = L.hex;
    const tex = this.textures.createCanvas(key, W, H), ctx = tex.getContext();
    const g = ctx.createLinearGradient(0, 0, 0, S.horizon);
    for (const [at, col] of S.stops) g.addColorStop(at, hex(col));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft clouds, lit warm from below (the sun has just gone)
    let seed = 87; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) {
      const cx = rnd() * W, cy = 40 + rnd() * (S.horizon - 150), w = 90 + rnd() * 160, h = 14 + rnd() * 14, warm = cy > S.horizon * 0.45;
      for (let k = 0; k < 7; k++) {
        const x = cx + (k - 3) * w / 7 * (0.7 + rnd() * 0.5), y = cy + (rnd() - 0.5) * h * 0.8, rx = w / 5 * (0.7 + rnd() * 0.6), ry = h * (0.7 + rnd() * 0.5);
        ctx.fillStyle = P.rgba(warm ? 'p2' : 'p1', warm ? 0.20 : 0.28); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
        ctx.fillStyle = P.rgba(warm ? 'y1' : 'p2', warm ? 0.16 : 0.10); ctx.beginPath(); ctx.ellipse(x, y + ry * 0.45, rx * 0.85, ry * 0.5, 0, 0, 7); ctx.fill();
      }
    }
    // the moon, with a few craters
    const M = TT.moon;
    ctx.fillStyle = hex(M.color); ctx.beginPath(); ctx.arc(M.x, M.y, M.r, 0, 7); ctx.fill();
    ctx.fillStyle = P.rgba(M.shade, 0.55);
    for (const [dx, dy, r] of [[-0.3, -0.2, 0.28], [0.34, 0.25, 0.2], [-0.05, 0.4, 0.14], [0.2, -0.42, 0.12]]) { ctx.beginPath(); ctx.arc(M.x + dx * M.r, M.y + dy * M.r, r * M.r, 0, 7); ctx.fill(); }
    tex.refresh();
    return key;
  }

  // ---------- Living things ----------
  twinkle(W) {
    const TT = FUP.look.title;
    for (let i = 0; i < TT.stars; i++) {
      const s = this.add.rectangle(Math.random() * W, Math.random() * TT.starsBelow, 2, 2, FUP.look.num(TT.starColors[i % TT.starColors.length])).setDepth(-49);
      this.tweens.add({ targets: s, alpha: 0.15, duration: 600 + Math.random() * 1600, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
    }
  }

  // The glowing things in the village picture flicker: a warm halo over each (positions measured from the picture by art/title_plate.py)
  liveLights() {
    const TT = FUP.look.title, LT = TT.lights, W = this.scale.width, H = this.scale.height, col = FUP.look.num(LT.color);
    for (const [u, v, depth, size] of (FUP.titleLights || [])) {
      if (depth > LT.maxDepth || size < LT.minSize) continue;
      const r = Math.max(5, size / depth * LT.focal * LT.halo);
      const g = this.add.circle(u * W, v * H, r, col, LT.alpha[0]).setDepth(-29).setBlendMode(Phaser.BlendModes.ADD);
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
      const f = this.add.rectangle(Math.random() * W, 340 + Math.random() * 180, 3, 3, FUP.look.num(TT.fireflyColor)).setDepth(-27).setBlendMode(Phaser.BlendModes.ADD);
      const wander = () => this.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-60, 60), y: Phaser.Math.Clamp(f.y + Phaser.Math.Between(-40, 40), 330, 540),
        alpha: Math.random(), duration: 1500 + Math.random() * 2000, ease: 'Sine.easeInOut', onComplete: wander });
      wander();
    }
  }

  // The narrator's line on the sign's scroll, in ink, swapped every few seconds. (x, y) = the scroll's middle inside the sign container.
  startQuips(sign, x, y, w) {
    const Q = FUP.look.title.quip, L = FUP.look;
    let lines = (FUP.narrator.titleQuips || []).slice();
    if (!lines.includes('Grab a frying pan. The prophecy was vague.')) lines.push('Grab a frying pan. The prophecy was vague.');
    let i = Math.floor(Math.random() * lines.length);
    if (this.retired) { lines = [...(FUP.narrator.oldSaveRetired || []), ...lines]; i = 0; }   // first line shown
    const t = FUP.ui.text(this, x, y, '', Q.size, L.hex(Q.ink), { fontStyle: 'italic', align: 'center', wordWrap: { width: w * 0.86 }, lineSpacing: 1 }).setOrigin(0.5).setAlpha(0);
    sign.add(t);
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
        g.add(ui.text(this, X + CH + 6, y + 27, `${M.emoji} ${M.name} · Day ${s.day} · Melee ${s.melee} · 🪙 ${s.coins}`, 12, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setDepth(20));
        btn(X + CW - 206, y + 6, 112, CH - 12, '▶ Play', () => this.continueLife(n), { hot: last, size: 16 });
        btn(X + CW - 88, y + 6, 80, CH - 12, 'New life', () => this.confirmNew(n), { size: 12 });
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
