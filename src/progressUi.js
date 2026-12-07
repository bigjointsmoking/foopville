// ============================================================
// PROGRESS UI — the "leveling feel" for every skill:
//   - a "+12 Cooking XP" pop-up every time you earn XP
//   - a LEVEL UP screen that stays until you tap it (and what you unlocked; v1.62)
//   - the Skill Guide: each skill's levels and what they unlock
// Works for any skill in data/skills.js, so new skills get all of this for free.
//
// A screen turns it on with FUP.progressUi.attach(this) in create().
// ============================================================
window.FUP = window.FUP || {};

FUP.progressUi = {
  // Start showing pop-ups and banners on this screen. Stops when the screen closes.
  attach(scene) {
    scene._xpPops = [];
    scene._banners = [];
    scene._bannerOn = null;
    scene._holdLevels = false; scene._held = []; scene._afterBanners = null;   // (v1.62) reset every visit
    const stop = FUP.skills.onXp(res => {
      if (!scene.sys.isActive()) return;
      this.pop(scene, res);
      if (res.to > res.from) this.queueBanner(scene, res);
    });
    scene.events.once('shutdown', stop);
  },

  // ---------- "+12 XP" pop-up ----------
  pop(scene, res) {
    const ui = FUP.ui, sk = FUP.skillData.skills[res.id], W = scene.scale.width;
    const p = FUP.skills.progress(res.id);
    const where = res.where || { x: W / 2, y: 92 };
    // Several pop-ups at once stack instead of overlapping
    const now = scene.time.now;
    scene._xpPops = scene._xpPops.filter(t => now - t < 700);
    const y = where.y - scene._xpPops.length * 34;
    scene._xpPops.push(now);

    const hex = '#' + sk.color.toString(16).padStart(6, '0');
    const fix = o => o.setScrollFactor(0).setDepth(24000);
    const txt = fix(ui.text(scene, where.x, y, `+${res.gained} ${sk.emoji} ${sk.name} XP`, 20, hex, {
      fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 5,
    }).setOrigin(0.5));
    const bar = ui.bar(scene, where.x - 50, y + 14, 100, 8, sk.color);
    fix(bar.bg); fix(bar.fill);
    bar.set(p.ratio);
    const parts = [txt, bar.bg, bar.fill];
    scene.tweens.add({
      targets: parts, y: '-=36', alpha: 0, delay: 350,
      duration: FUP.skillData.display.popSeconds * 1000, ease: 'Cubic.easeIn',
      onComplete: () => parts.forEach(o => o.destroy()),
    });
  },

  // ---------- LEVEL UP screen (v1.62, Jesus 2026-12-06) ----------
  // A full celebration that stays until you tap / click it (or press Enter, Space or Esc). One screen per skill:
  // several level-ups of the same skill waiting together become one screen ("Level 23 → 25").
  // In a fight (Jesus: "after the fight") the screen hides its level-ups until the fight is over:
  // FUP.progressUi.hold(scene) at the start, release(scene, then) at the end shows them, then runs `then` (the results page).
  queueBanner(scene, res) {
    const list = scene._holdLevels ? scene._held : scene._banners;
    const same = list.find(r => r.id === res.id);
    if (same) same.to = Math.max(same.to, res.to);
    else list.push({ id: res.id, from: res.from, to: res.to });
    if (!scene._holdLevels && !scene._bannerOn) this.nextBanner(scene);
  },
  hold(scene) { scene._holdLevels = true; scene._held = []; },
  release(scene, then) {
    scene._holdLevels = false;
    (scene._held || []).forEach(r => this.queueBanner(scene, r));
    scene._held = [];
    if (scene._bannerOn || scene._banners.length) { scene._afterBanners = then; if (!scene._bannerOn) this.nextBanner(scene); }
    else if (then) then();
  },

  nextBanner(scene) {
    const res = scene._banners.shift();
    if (!res) {
      scene._bannerOn = null;
      const then = scene._afterBanners; scene._afterBanners = null;
      if (then) then();
      return;
    }
    const ui = FUP.ui, c = ui.colors, sk = FUP.skillData.skills[res.id], D = FUP.skillData.display;
    const W = scene.scale.width, H = scene.scale.height, cx = W / 2;
    const unlocks = FUP.skills.unlocksBetween(res.id, res.from, res.to);
    const hex = '#' + sk.color.toString(16).padStart(6, '0');
    const parts = [], fix = (o, d = 0) => { o.setScrollFactor(0).setDepth(25000 + d); parts.push(o); return o; };
    scene._bannerOn = res;
    // Map screens (village, world, house) stand still behind it, like any other window
    const pauses = 'panel' in scene && !scene.panel;
    const handle = { destroy: () => close() };
    if (pauses) scene.panel = handle;

    // Dark backdrop over everything (catches the tap that closes it)
    const shade = fix(scene.add.rectangle(0, 0, W, H, 0x000000, 0.78).setOrigin(0).setAlpha(0).setInteractive({ useHandCursor: true }));
    scene.tweens.add({ targets: shade, alpha: 1, duration: 260 });

    // The window: its height fits what you unlocked
    const lines = unlocks.length ? unlocks : [sk.everyLevel ? sk.everyLevel() : ''];
    const PW = Math.min(620, W - 40), PH = 290 + (unlocks.length ? 30 : 0) + lines.length * 28;
    const cy = H / 2, top = cy - PH / 2;

    // Slow-turning light rays in the skill's colour, behind the window
    const rays = fix(scene.add.graphics({ x: cx, y: top + 92 }), 1).setBlendMode(Phaser.BlendModes.ADD);
    rays.fillStyle(sk.color, 0.16);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = a + 0.12; rays.fillTriangle(0, 0, Math.cos(a) * 520, Math.sin(a) * 520, Math.cos(b) * 520, Math.sin(b) * 520); }
    rays.setScale(0.2).setAlpha(0);
    scene.tweens.add({ targets: rays, scale: 1, alpha: 1, duration: 600, ease: 'Cubic.easeOut' });
    scene.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });

    const win = [];   // everything in the window (it pops in together)
    const add = (o, d) => { fix(o, d); win.push(o); return o; };
    add(ui.panel(scene, 0, 0, PW, PH, 'panel', sk.color).setOrigin(0.5).setPosition(cx, cy), 2);
    const title = add(ui.text(scene, cx, top + 46, 'LEVEL UP!', 50, c.crit, { fontStyle: '700', stroke: c.stroke, strokeThickness: 8 }).setOrigin(0.5), 4);
    add(ui.text(scene, cx, top + 98, `${sk.emoji} ${sk.name}`, 26, hex, { fontStyle: '700', stroke: c.stroke, strokeThickness: 5 }).setOrigin(0.5), 4);
    // The level number counts up from your old level to the new one
    const num = add(ui.text(scene, cx, top + 158, `Level ${res.from}`, 52, c.ink, { fontStyle: '700', stroke: c.stroke, strokeThickness: 7 }).setOrigin(0.5), 4);
    // What you unlocked, one line at a time (or what every level gives, if nothing new)
    let y = top + 206;
    const reveal = [];
    if (unlocks.length) { reveal.push(add(ui.text(scene, cx, y, 'You unlocked:', 17, c.accent, { fontStyle: '700' }).setOrigin(0.5, 0), 4)); y += 30; }
    for (const l of lines) {
      reveal.push(add(ui.text(scene, cx, y, unlocks.length ? '🔓 ' + l : l, unlocks.length ? 17 : 15, unlocks.length ? c.good : c.ink, { align: 'center', wordWrap: { width: PW - 60 } }).setOrigin(0.5, 0), 4));
      y += 28;
    }
    reveal.forEach(o => o.setAlpha(0));
    const quips = FUP.narrator.levelUp || [];
    if (quips.length) {
      const q = Phaser.Utils.Array.GetRandom(quips).replace(/\{skill\}/g, sk.name).replace(/\{level\}/g, res.to);
      add(ui.text(scene, cx, top + PH - 52, q, 14, c.dim, { fontStyle: 'italic', align: 'center', wordWrap: { width: PW - 60 } }).setOrigin(0.5), 4);
    }
    const hint = add(ui.text(scene, cx, top + PH - 20, 'Tap to continue', 14, c.accent, { fontStyle: '700' }).setOrigin(0.5).setAlpha(0), 4);

    // The window pops in with a bounce; the title punches in after it
    win.filter(o => o !== title).forEach(o => { o.setScale(0.6); scene.tweens.add({ targets: o, scale: 1, duration: 340, ease: 'Back.easeOut' }); });
    title.setScale(0.1);
    scene.tweens.add({ targets: title, scale: 1, duration: 520, delay: 120, ease: 'Back.easeOut' });
    FUP.audio.sfx('levelup');

    // Sparkles: one big burst, then a gentle stream rising while it's open
    const sparkle = (x, y0, big) => {
      const s = fix(ui.text(scene, x, y0, '✦', Phaser.Math.Between(big ? 16 : 10, big ? 30 : 18), Math.random() < 0.5 ? hex : c.crit).setOrigin(0.5), 3);
      return s;
    };
    for (let i = 0; i < 26; i++) {
      const s = sparkle(cx, top + 92, true), a = (i / 26) * Math.PI * 2, r = Phaser.Math.Between(200, 440);
      scene.tweens.add({ targets: s, x: cx + Math.cos(a) * r, y: top + 92 + Math.sin(a) * r * 0.55, alpha: 0, angle: 180, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
    }
    const stream = scene.time.addEvent({ delay: 170, loop: true, callback: () => {
      const s = sparkle(cx + Phaser.Math.Between(-PW / 2, PW / 2), cy + PH / 2 + 10, false);
      scene.tweens.add({ targets: s, y: s.y - Phaser.Math.Between(160, 320), alpha: 0, duration: Phaser.Math.Between(1400, 2400), onComplete: () => s.destroy() });
    } });

    // Count the level up (a tick per level), then the landing: flash, shake, the unlocks appear
    const steps = res.to - res.from, tick = Math.min(320, 900 / Math.max(1, steps));
    const timers = [stream];
    for (let k = 1; k <= steps; k++) timers.push(scene.time.delayedCall(560 + k * tick, () => {
      num.setText(`Level ${res.from + k}`);
      if (k < steps) { FUP.audio.sfx('click'); scene.tweens.add({ targets: num, scale: { from: 1.15, to: 1 }, duration: 160 }); return; }
      num.setColor(hex);
      scene.tweens.add({ targets: num, scale: { from: 1.5, to: 1 }, duration: 420, ease: 'Back.easeOut' });
      const flash = fix(scene.add.circle(cx, top + 158, 60, 0xffffff, 0.8).setBlendMode(Phaser.BlendModes.ADD), 3);
      scene.tweens.add({ targets: flash, scale: 3.2, alpha: 0, duration: 500, onComplete: () => flash.destroy() });
      if (FUP.fx && FUP.fx.shake) FUP.fx.shake(scene, 'crit');
      FUP.audio.sfx('fanfare');
      reveal.forEach((o, i) => {
        o.y += 10;
        scene.tweens.add({ targets: o, alpha: 1, y: o.y - 10, duration: 260, delay: 200 + i * 240, onStart: () => { if (i && unlocks.length) FUP.audio.sfx('select'); } });
      });
    }));

    // It stays until you close it (a short wait first, so a tap meant for the fight doesn't skip it)
    let ready = false, done = false;
    const readyAt = 560 + steps * tick + D.levelUpTapAfter * 1000;
    timers.push(scene.time.delayedCall(readyAt, () => {
      ready = true;
      scene.tweens.add({ targets: hint, alpha: { from: 0.35, to: 1 }, duration: 700, yoyo: true, repeat: -1 });
    }));
    const keys = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) close(); };
    function close() {
      if (done || !ready) return;
      done = true;
      timers.forEach(t => t.remove(false));
      if (scene.input.keyboard) scene.input.keyboard.off('keydown', keys);
      if (pauses && scene.panel === handle) scene.panel = null;
      FUP.audio.sfx('select');
      scene.tweens.add({ targets: parts, alpha: 0, duration: 220, onComplete: () => { parts.forEach(o => o.destroy()); FUP.progressUi.nextBanner(scene); } });
    }
    shade.on('pointerdown', close);
    if (scene.input.keyboard) scene.input.keyboard.on('keydown', keys);
    scene.events.once('shutdown', () => { done = true; if (scene.input.keyboard) scene.input.keyboard.off('keydown', keys); });
  },

  // ---------- Skill Guide ----------
  // A small button that opens the guide. canOpen() = false blocks it (another window is open).
  // onOpen / onClose let the screen pause walking while it's open.
  guideButton(scene, x, y, w, h, opts = {}) {
    const b = FUP.ui.button(scene, x, y, w, h, '📊 Skills', () => {
      if (opts.canOpen && !opts.canOpen()) return;
      const g = this.openGuide(scene, opts.skill || 'cooking', opts.onClose);
      if (opts.onOpen) opts.onOpen(g);
    }, { size: opts.size || 15 });
    if (opts.fixed) { b.rect.setScrollFactor(0).setDepth(10001); b.txt.setScrollFactor(0).setDepth(10002); }
    return b;
  },

  // Opens the guide window. Returns { destroy() }.
  openGuide(scene, skillId, onClose) {
    const ui = FUP.ui, c = ui.colors, W = scene.scale.width, H = scene.scale.height;
    const D = 22000, all = [];
    let page = [];
    const fix = (o, d = 0, list = page) => { o.setScrollFactor(0).setDepth(D + d); list.push(o); return o; };
    const fixBtn = (b, list = page) => { fix(b.rect, 2, list); fix(b.txt, 3, list); if (b.icon) fix(b.icon, 3, list); return b; };

    // Dark backdrop (blocks clicks on the game behind it) and the window
    fix(FUP.ui.shade(scene, 0.7), 0, all);
    const PW = 680, PH = 500, px = (W - PW) / 2, py = (H - PH) / 2;
    fix(FUP.ui.panel(scene, px, py, PW, PH, 'panel'), 1, all);
    fix(ui.text(scene, px + 20, py + 16, 'SKILL GUIDE', 22, c.accent, { fontStyle: '700' }), 2, all);
    // Character card: your name and game mode (locked for life)
    const M = FUP.run.modeInfo();
    fix(ui.text(scene, px + 190, py + 22, `${FUP.run.hero.name} · ${M.emoji} ${M.name} mode`, 15, FUP.run.isHardcore() ? c.bad : c.ink, { fontStyle: '700' }), 2, all);

    const g = { open: true };
    const esc = () => g.destroy();
    g.destroy = () => {
      if (!g.open) return;
      g.open = false;
      scene.input.keyboard.off('keydown-ESC', esc);
      [...page, ...all].forEach(o => o.destroy());
      if (onClose) onClose();
    };
    scene.input.keyboard.on('keydown-ESC', esc);
    scene.events.once('shutdown', () => { g.open = false; scene.input.keyboard.off('keydown-ESC', esc); });
    fixBtn(ui.button(scene, px + PW - 110, py + 12, 94, 32, 'Close', () => g.destroy(), { hot: true, size: 15 }), all);

    const ids = FUP.skills.list();   // all 10, in order (data/skills.js)
    const pageOf = {};   // which page of each skill's list you're looking at
    const draw = (id) => {
      page.forEach(o => o.destroy());
      page = [];
      const sk = FUP.skillData.skills[id], p = FUP.skills.progress(id);
      const hex = '#' + sk.color.toString(16).padStart(6, '0');

      // One tab per skill, in rows of 5. Skills that aren't in the game yet are dim with no level.
      const perRow = 5, tabW = (PW - 40 - (perRow - 1) * 4) / perRow, built = FUP.skills.built(id);
      for (let r = 0; r * perRow < ids.length; r++) {
        const row = ids.slice(r * perRow, (r + 1) * perRow);
        const labels = row.map(sid => { const s = FUP.skillData.skills[sid]; return `${s.emoji} ${s.name} ${FUP.skills.built(sid) ? FUP.skills.level(sid) : '—'}`; });
        const parts = ui.tabs(scene, px + 20, py + 54 + r * 36, labels, row.indexOf(id), i => draw(row[i]), { w: tabW, h: 32, size: 13 });
        parts.forEach((o, i) => { fix(o, 2); if (!FUP.skills.built(row[Math.floor(i / 2)])) o.setAlpha(0.55); });
      }

      // Level + XP bar
      const y0 = py + 54 + Math.ceil(ids.length / perRow) * 36 + 14;
      if (!built) {
        fix(ui.text(scene, px + 24, y0, `${sk.emoji} ${sk.name}`, 24, c.dim, { fontStyle: '700' }), 2);
        fix(ui.text(scene, px + 24, y0 + 40, FUP.skillData.notBuiltText, 16, c.ink), 2);
        return;
      }
      fix(ui.text(scene, px + 24, y0, `${sk.emoji} ${sk.name}  Level ${p.level}`, 24, hex, { fontStyle: '700' }), 2);
      const bar = ui.bar(scene, px + 24, y0 + 36, PW - 48, 16, sk.color);
      fix(bar.bg, 2); fix(bar.fill, 3);
      bar.set(p.ratio);
      fix(ui.text(scene, px + 24, y0 + 58, p.maxed ? 'Max level. There is nothing left to prove. Mostly.' : `${p.xp} / ${p.need} XP  ·  ${p.need - p.xp} more to level ${p.level + 1}`, 14, c.dim), 2);
      if (sk.everyLevel) fix(ui.text(scene, px + 24, y0 + 80, sk.everyLevel(), 14, c.ink, { wordWrap: { width: PW - 48 } }), 2);

      // Every unlock, greyed out until you reach it
      const all = FUP.skills.guide(id);
      const ry = y0 + 126, rowH = 27, perPage = Math.floor((py + PH - 50 - ry) / rowH);
      const pages = Math.max(1, Math.ceil(all.length / perPage));
      // Open on the page with your next unlock
      if (pageOf[id] === undefined) { const next = all.findIndex(u => u.level > p.level); pageOf[id] = next < 0 ? pages - 1 : Math.floor(next / perPage); }
      const pg = Math.min(pageOf[id], pages - 1);
      const rows = all.slice(pg * perPage, (pg + 1) * perPage);
      if (!all.length) fix(ui.text(scene, px + 24, ry, 'Nothing special to unlock yet. More is coming.', 15, c.dim), 2);
      if (pages > 1) {
        const by = py + PH - 44;
        fixBtn(ui.button(scene, px + PW - 250, by, 70, 30, '◀', () => { pageOf[id] = Math.max(0, pg - 1); draw(id); }, { size: 15 })).setEnabled(pg > 0);
        fix(ui.text(scene, px + PW - 135, by + 15, `${pg + 1} / ${pages}`, 14, c.dim).setOrigin(0.5), 2);
        fixBtn(ui.button(scene, px + PW - 90, by, 70, 30, '▶', () => { pageOf[id] = Math.min(pages - 1, pg + 1); draw(id); }, { size: 15 })).setEnabled(pg < pages - 1);
      }
      rows.forEach((u, i) => {
        const got = p.level >= u.level, y = ry + i * rowH;
        if (i % 2 === 0) fix(scene.add.rectangle(px + 16, y - 4, PW - 32, rowH, 0xffffff, 0.04).setOrigin(0), 1);
        fix(ui.text(scene, px + 28, y, got ? '✅' : '🔒', 15).setAlpha(got ? 1 : 0.5), 2);
        fix(ui.text(scene, px + 60, y, `Lv ${u.level}`, 16, got ? hex : c.dim, { fontStyle: '700' }).setAlpha(got ? 1 : 0.6), 2);
        fix(ui.text(scene, px + 130, y, u.text, 16, got ? c.ink : c.dim, { wordWrap: { width: PW - 160 } }).setAlpha(got ? 1 : 0.6), 2);
      });
    };
    draw(ids.includes(skillId) ? skillId : ids[0]);
    FUP.audio.sfx('select');
    return g;
  },
};
