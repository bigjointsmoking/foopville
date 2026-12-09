// ============================================================
// START SCREEN — the title. Foopville at dusk in front of the dark
// Forest, the Mushroom Guardian a dark silhouette behind the trees and her
// (the purple dragon) flying between the far and middle mountains (v1.86). Pick a player slot (v1.20: 3 slots, one card each): Play a saved life,
// or start a new one (which opens the character creator).
// Colours and positions: data/look.js (title).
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

    // ---------- Back to front: sky, far mountains, HER, middle mountains, near mountains, Guardian, Forest, village ----------
    // (v1.86) three mountain layers with haze between them; she flies in front of the far ones and behind the middle ones
    this.add.image(0, 0, this.paintSky(W, H)).setOrigin(0).setScale(2).setDepth(-50);
    this.twinkle(W);
    this.add.image(0, 0, this.paintMountains(W, H, 'far')).setOrigin(0).setScale(2).setDepth(-42);

    const D = TT.dragon;
    const dragon = FUP.anim.sprite(this, D.x, D.y, 'title_dragon', 'idle', '🐉', 120, D.scale).setDepth(-41);
    this.tweens.add({ targets: dragon, x: D.x + D.driftX, y: D.y - D.driftY, duration: D.driftMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.image(0, 0, this.paintMountains(W, H, 'mid')).setOrigin(0).setScale(2).setDepth(-40);
    this.add.image(0, 0, this.paintMountains(W, H, 'near')).setOrigin(0).setScale(2).setDepth(-39);
    this.drawGuardian();

    // The dark Forest: two rows of trees along the horizon
    const keys = TT.treeRow.filter(k => this.textures.exists(k));
    for (let row = 0; row < 2; row++) {
      for (let i = 0, x = row * 40 - 20; x < W + 60; i++, x += 62 + (i % 3) * 10) {
        if (!keys.length) break;
        const t = this.add.image(x, 448 + row * 14, keys[(i + row) % keys.length]).setOrigin(0.5, 1).setScale(FUP.ui.artScale(2 + row * 0.5)).setDepth(-30 + row);
        if (i % 2) t.setFlipX(true);
      }
    }
    this.add.image(0, 0, this.paintGround(W, H)).setOrigin(0).setScale(2).setDepth(-20);
    this.drawVillage(W, H);
    this.fireflies(W);

    // Your hero (in your colours) on the path, facing the Forest
    if (this.saved) FUP.looks.apply(this, this.saved.look);
    FUP.heroArt.make(this, W / 2, TT.hero.y, 'battle', { look: this.saved ? this.saved.look : null, weapon: false }).setOrigin(0.5, 1).setDepth(5);

    // ---------- The title ----------
    // (v1.86) FOOPVILLE drawn in code (Jacquard 24, a gold finish, a slow shine); the old Blender picture is the fallback if the font is missing
    const LG = TT.logo;
    const glow = this.add.ellipse(W / 2, LG.y + 6, 640, 120, L.num(LG.glow), 0.16).setDepth(9);
    this.tweens.add({ targets: glow, alpha: 0.3, scaleX: 1.05, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const gold = (document.fonts && document.fonts.check('24px "Jacquard 24"')) ? this.paintLogo() : null;
    const logo = this.add.container(W / 2, LG.y).setDepth(10);
    if (gold) {
      logo.add(this.add.image(0, 0, gold.key));
      const shine = this.add.image(0, 0, gold.maskKey).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      logo.add(shine);
      const sweep = () => {   // a slim band of light runs across the letters
        const run = { v: 0 };
        this.tweens.add({ targets: run, v: 1, duration: LG.sweepMs, ease: 'Sine.easeInOut',
          onUpdate: () => { const x = Math.round(-60 + run.v * (gold.w + 120)); shine.setCrop(x, 0, 46, gold.h).setAlpha(0.65 * Math.sin(Math.PI * run.v)); },
          onComplete: () => shine.setAlpha(0) });
      };
      this.time.delayedCall(LG.dropMs + 1400, () => { sweep(); this.time.addEvent({ delay: LG.sweepEvery, loop: true, callback: sweep }); });
    } else if (this.textures.exists('title_logo')) logo.add(this.add.image(0, 0, 'title_logo').setScale(FUP.ui.artScale(LG.scale)));
    else logo.add(ui.text(this, 0, 0, 'FOOPVILLE', 80, c.accent, { fontStyle: '700', stroke: c.stroke, strokeThickness: 8 }).setOrigin(0.5));
    logo.setAlpha(0).setScale(1.6);
    this.tweens.add({ targets: logo, alpha: 1, scale: 1, duration: LG.dropMs, ease: 'Back.easeOut', delay: 250,
      onComplete: () => { FUP.fx.shake(this, 'kill'); FUP.fx.burst(this, W / 2 - 200, LG.y + 30, 'coins', 11); FUP.fx.burst(this, W / 2 + 200, LG.y + 30, 'coins', 11);
        this.tweens.add({ targets: logo, y: LG.y - 4, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); } });
    ui.text(this, W / 2, LG.y + 66, 'HARDCORE OR NORMAL MODE · v1.86', 13, c.dim, { letterSpacing: 3, stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5).setDepth(10);
    this.startQuips(W);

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

  // ---------- Painted layers (palette colours only, half size, shown at 2x) ----------
  paintSky(W, H) {
    const key = 'title_sky';
    if (this.textures.exists(key)) return key;
    const L = FUP.look, TT = L.title, w = W / 2, h = H / 2, G = FUP.forestGround;
    const sky = TT.sky.map(k => G.rgb(L.hex(k))), horizon = 225;
    const tex = this.textures.createCanvas(key, w, h), ctx = tex.getContext(), img = ctx.createImageData(w, h), d = img.data;
    const M = TT.moon, mc = G.rgb(L.hex(M.color)), ms = G.rgb(L.hex(M.shade));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dz = G.bayer[(y & 3) * 4 + (x & 3)] / 16;
      let c = sky[Math.max(0, Math.min(sky.length - 1, Math.floor((y / horizon) * sky.length + dz - 0.5)))];
      const dx = x - M.x / 2, dy = y - M.y / 2, r = M.r / 2;
      if (dx * dx + dy * dy < r * r) c = ((dx + 4) ** 2 + (dy - 3) ** 2 < (r * 0.35) ** 2 || (dx - 5) ** 2 + (dy + 5) ** 2 < (r * 0.25) ** 2) ? ms : mc;   // moon + craters
      const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  }

  // (v1.86) Three layers, far / mid / near, each its own picture (so she can fly between them). The foot of each layer fades into haze,
  // dithered like everything else here: aerial depth without leaving the palette.
  paintMountains(W, H, layer) {
    const key = 'title_mtn_' + layer;
    if (this.textures.exists(key)) return key;
    const L = FUP.look, TT = L.title, M = TT.mountains[layer], w = W / 2, h = H / 2, G = FUP.forestGround;
    const base = G.rgb(L.hex(M.color)), haze = G.rgb(L.hex(M.haze));
    const peak = {
      far: x => 134 - Math.abs(((x * 0.9) % 70) - 35) * 0.9 - Math.sin(x * 0.05) * 12,
      mid: x => 166 - Math.abs(((x * 0.6 + 17) % 90) - 45) * 0.45 - Math.sin(x * 0.035 + 2) * 10,
      near: x => 190 - Math.sin(x * 0.03 + 1) * 14 - Math.sin(x * 0.11) * 4,
    }[layer];
    const tex = this.textures.createCanvas(key, w, h), ctx = tex.getContext(), img = ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = peak(x); if (y < p) continue;
      const f = M.amt * Math.min(1, (y - p) / TT.mountains.hazeDepth), dz = G.bayer[(y & 3) * 4 + (x & 3)] / 16;
      const c = f > dz ? haze : base, i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  }

  // (v1.86) The logo: "Foopville" in Jacquard 24 (the same gothic pixel letters), a dark outline, a bronze rim, a gold fill (light on top, deep at the foot),
  // a bright edge along the top and a soft glow baked in. Also a white copy of the letters (for the shine). Sizes in multiples of the font's 24-pixel grid.
  paintLogo() {
    const L = FUP.look, LG = L.title.logo, hex = L.hex, P = FUP.ui.paint, key = 'title_logo_gold', maskKey = 'title_logo_mask';
    const probe = document.createElement('canvas').getContext('2d'), fam = L.titleFont, text = 'Foopville';
    probe.font = `24px ${fam}`;
    const unit = probe.measureText(text).width, k = Math.max(1, Math.round(LG.width / unit)), size = 24 * k;   // k = pixels per font pixel
    const w = Math.ceil(unit * k + 90), h = Math.ceil(size * 1.4 + 60), cx = w / 2, cy = h / 2 + size * 0.06;
    if (this.textures.exists(key)) return { key, maskKey, w, h };
    const make = fn => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.font = `${size}px ${fam}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; fn(x); return c; };
    const top = cy - size * 0.55, bottom = cy + size * 0.55;
    // the letters themselves: gold with a bright top edge and a darker foot
    const letters = make(x => {
      const g = x.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, hex(LG.gold[0])); g.addColorStop(0.5, hex(LG.gold[1])); g.addColorStop(1, hex(LG.gold[2]));
      x.fillStyle = g; x.fillText(text, cx, cy);
      x.globalCompositeOperation = 'source-atop';
      P.vgrad(x, 0, top, w, (bottom - top) * 0.4, P.rgba(LG.hi, 0.5), P.rgba(LG.hi, 0));
      P.vgrad(x, 0, top + (bottom - top) * 0.7, w, (bottom - top) * 0.3, P.rgba(LG.line, 0), P.rgba(LG.line, 0.3));
    });
    const out = this.textures.createCanvas(key, w, h), ctx = out.getContext();
    ctx.font = `${size}px ${fam}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = P.rgba(LG.glow, 0.95); ctx.shadowBlur = 26; ctx.fillStyle = hex(LG.glow); ctx.fillText(text, cx, cy); ctx.shadowBlur = 0;   // the glow
    ctx.fillStyle = P.rgba(LG.line, 0.55); ctx.fillText(text, cx, cy + Math.max(4, k * 2));                                                          // a drop shadow
    ctx.strokeStyle = hex(LG.line); ctx.lineWidth = Math.max(6, k * 2.4); ctx.strokeText(text, cx, cy);                                                  // the dark outline
    ctx.strokeStyle = hex(LG.rim); ctx.lineWidth = Math.max(3, k * 1.1); ctx.strokeText(text, cx, cy);                                                   // the bronze rim
    ctx.drawImage(letters, 0, 0);
    out.refresh(); out.setFilter(Phaser.Textures.FilterMode.NEAREST);
    const mask = this.textures.createCanvas(maskKey, w, h), mctx = mask.getContext();
    mctx.drawImage(make(x => { x.fillStyle = hex(LG.shine); x.fillText(text, cx, cy); }), 0, 0);
    mask.refresh(); mask.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return { key, maskKey, w, h };
  }

  // Village ground: dark dusk grass and a cobbled road running up to the Forest
  paintGround(W, H) {
    const key = 'title_ground';
    if (this.textures.exists(key)) return key;
    const L = FUP.look, Gd = L.title.ground, w = W / 2, h = H / 2, G = FUP.forestGround;
    const grass = Gd.grass.map(k => G.rgb(L.hex(k))), path = Gd.path.map(k => G.rgb(L.hex(k))), edge = G.rgb(L.hex(Gd.pathEdge));
    const top = 222;
    const tex = this.textures.createCanvas(key, w, h), ctx = tex.getContext(), img = ctx.createImageData(w, h), d = img.data;
    for (let y = top; y < h; y++) for (let x = 0; x < w; x++) {
      const t = (y - top) / (h - top), half = 14 + t * 70, cx = w / 2;
      const dz = G.bayer[(y & 3) * 4 + (x & 3)] / 16;
      let c = grass[G.noise(x * 0.08, y * 0.12) + dz * 0.3 > 0.62 ? 1 : 0];
      const off = Math.abs(x - cx);
      if (off < half) {
        const row = Math.floor((y - top) / (2 + t * 3)), sw = 4 + t * 6;
        const cxp = (x - cx + (row % 2 ? sw / 2 : 0) + 200) % sw;
        c = (cxp < 1 || (y - top) % Math.max(2, Math.round(2 + t * 3)) === 0) ? path[0] : path[G.hash(Math.floor((x - cx + 200) / sw), row) > 0.5 ? 1 : 2];
        if (off > half - 1.2) c = edge;
      }
      const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  }

  // ---------- Living things ----------
  twinkle(W) {
    const TT = FUP.look.title;
    for (let i = 0; i < TT.stars; i++) {
      const s = this.add.rectangle(Math.random() * W, Math.random() * 230, 2, 2, FUP.look.num(TT.starColors[i % TT.starColors.length])).setDepth(-49);
      this.tweens.add({ targets: s, alpha: 0.15, duration: 600 + Math.random() * 1600, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
    }
  }

  // The Guardian, huge and dark behind the trees, slowly breathing. (v1.86) A dusk silhouette: only his hat catches the moon (a pale rim on the side facing it)
  // and his eyes glow. Picture, rim light and eyes are one container, so they breathe together.
  drawGuardian() {
    const L = FUP.look, LL = L.title.guardian;
    if (!this.textures.exists('guardian')) return;
    const box = this.add.container(LL.x, LL.y).setDepth(-35);
    const sc = FUP.ui.artScale(LL.scale);
    const s = this.add.image(0, 0, 'guardian').setOrigin(0.5, 1).setScale(sc).setFlipX(true).setAlpha(LL.alpha).setTint(L.num(LL.shade));
    box.add(s);
    const dw = s.width * sc, dh = s.height * sc, X = fx => ((1 - fx) - 0.5) * dw, Y = fy => -(1 - fy) * dh;   // his picture's fractions -> screen (he is mirrored)
    for (const [fx, fy, fw, fh] of LL.hat) box.add(this.add.ellipse(X(fx), Y(fy), fw * dw, fh * dh, L.num(LL.rim), LL.rimAlpha).setBlendMode(Phaser.BlendModes.ADD));
    for (const [fx, fy] of LL.eyes) {
      box.add(this.add.circle(X(fx), Y(fy), LL.eyeSize * 3, L.num(LL.eyeColor), 0.22).setBlendMode(Phaser.BlendModes.ADD));
      box.add(this.add.circle(X(fx), Y(fy), LL.eyeSize, L.num(LL.eyeColor), 1).setBlendMode(Phaser.BlendModes.ADD));
    }
    this.tweens.add({ targets: box, scaleY: 1.02, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  drawVillage(W, H) {
    const TT = FUP.look.title, ui = FUP.ui;
    // Houses either side of the road, nearest at the bottom
    const put = (key, x, y, sc = 2) => this.textures.exists(key) ? this.add.image(x, y, key).setOrigin(0.5, 1).setScale(FUP.ui.artScale(sc)).setDepth(y / 100) : null;
    put('vil_forge', 150, 520); put('vil_house', 70, 610);
    put('vil_kitchen', 760, 520); put('vil_shop', 840, 615);
    put('vil_fence', 300, 560, 2); put('vil_fence', 600, 560, 2); put('vil_barrel', 250, 585, 2); put('vil_well', 660, 595, 2);
    // Lamps with soft glowing light
    for (const [x, y] of [[340, 540], [560, 540]]) {
      const g = this.add.circle(x, y - 40, 34, FUP.look.num(TT.lampGlow), 0.14).setDepth(y / 100 - 0.1);
      this.tweens.add({ targets: g, alpha: 0.26, scale: 1.1, duration: 900 + Math.random() * 500, yoyo: true, repeat: -1 });
      put('vil_lamp', x, y, 2);
    }
    // Chimney smoke from the nearest house
    this.time.addEvent({ delay: 700, loop: true, callback: () => {
      const p = this.add.circle(52, 470, 5, FUP.look.num(TT.smoke), 0.5).setDepth(7);
      this.tweens.add({ targets: p, y: 380, x: 52 + 30, scale: 2.4, alpha: 0, duration: 3200, onComplete: () => p.destroy() });
    } });
  }

  fireflies(W) {
    const TT = FUP.look.title;
    for (let i = 0; i < TT.fireflies; i++) {
      const f = this.add.rectangle(Math.random() * W, 380 + Math.random() * 140, 3, 3, FUP.look.num(TT.fireflyColor)).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      const wander = () => this.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-60, 60), y: Phaser.Math.Clamp(f.y + Phaser.Math.Between(-40, 40), 360, 540),
        alpha: Math.random(), duration: 1500 + Math.random() * 2000, ease: 'Sine.easeInOut', onComplete: wander });
      wander();
    }
  }

  // A narrator line under the logo that swaps every few seconds
  startQuips(W) {
    const Q = FUP.look.title.quip, c = FUP.ui.colors;
    let lines = FUP.narrator.titleQuips || [];
    if (!lines.length) return;
    let i = Math.floor(Math.random() * lines.length);
    if (this.retired) { lines = [...(FUP.narrator.oldSaveRetired || []), ...lines]; i = 0; }   // first line shown
    const t = FUP.ui.text(this, W / 2, Q.y, '', 17, c.ink, { fontStyle: 'italic', stroke: c.stroke, strokeThickness: 4, align: 'center', wordWrap: { width: W - 120 } })
      .setOrigin(0.5).setDepth(10).setAlpha(0);
    const show = () => {
      t.setText(lines[i % lines.length]); i++;
      this.tweens.add({ targets: t, alpha: 1, duration: Q.fadeMs });
      this.tweens.add({ targets: t, alpha: 0, duration: Q.fadeMs, delay: Q.everyMs - Q.fadeMs });
    };
    this.time.delayedCall(900, () => { show(); this.time.addEvent({ delay: Q.everyMs, loop: true, callback: show }); });
  }

  // ---------- Buttons: one card per player slot (v1.20, Jesus: separate characters on one iPad) ----------
  drawButtons() {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, S = FUP.save;
    if (this.group) this.group.destroy(true);
    const g = this.group = this.add.group();
    const btn = (x, y, w, h, label, fn, opts) => { const b = ui.button(this, x, y, w, h, label, fn, opts); [b.rect, b.txt].forEach(o => o.setDepth(20)); g.addMultiple([b.rect, b.txt]); return b; };
    const CW = 560, CH = 54, X = W / 2 - CW / 2, Y0 = FUP.look.title.cards.y;
    for (let n = 0; n < S.SLOTS; n++) {
      const s = S.summary(n), y = Y0 + n * (CH + 10), last = n === S.slot;
      g.add(ui.panel(this, X, y, CW, CH, 'hud', last ? c.select : undefined).setDepth(19).setAlpha(0.95));   // v1.82: thin wood cards, the last one played has a bright gold edge
      if (s) {
        const M = FUP.runData.modes[s.mode] || FUP.runData.modes.hardcore;
        g.add(ui.text(this, X + 16, y + 9, `${s.name}${s.title ? ' ' + s.title : ''}`, 17, c.accent, { fontStyle: '700', stroke: c.stroke, strokeThickness: 3 }).setDepth(20));
        g.add(ui.text(this, X + 16, y + 31, `${M.emoji} ${M.name} · Day ${s.day} · Melee ${s.melee} · 🪙 ${s.coins}`, 13, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setDepth(20));
        btn(X + CW - 236, y + 10, 120, 34, '▶ Play', () => this.continueLife(n), { hot: last, size: 17 });
        btn(X + CW - 108, y + 10, 96, 34, 'New life', () => this.confirmNew(n), { size: 13 });
      } else {
        g.add(ui.text(this, X + 16, y + CH / 2, `Player ${n + 1}: empty`, 15, c.dim, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0, 0.5).setDepth(20));
        btn(X + CW - 216, y + 10, 204, 34, '✨ New character', () => { S.use(n); this.scene.start('Create'); }, { hot: !S.summary(S.slot) && last, size: 16 });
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
