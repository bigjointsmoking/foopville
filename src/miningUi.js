// ============================================================
// ROCKS ON THE MAP (v1.80, plans/CAVES_SMITHING.md) — like the scrap piles (src/salvageUi.js).
//   FUP.miningUi.draw(scene, region, tiles)   (re)draws this floor's rocks (broken ones: rubble)
//   FUP.miningUi.spots(scene, region, tiles)  action spots for the rocks that are back
//   FUP.miningUi.use(scene, spot, onDone)     swing until it breaks: you stand still (no mini-game)
// Rules in src/systems/mining.js, numbers in data/mining.js.
// ============================================================
window.FUP = window.FUP || {};

FUP.miningUi = {
  draw(scene, region, tiles) {
    (scene._rockViews || []).forEach(o => o.destroy());
    scene._rockViews = [];
    const M = FUP.mining, T = tiles.size ? tiles.size() : FUP.forestData.tileSize;
    M.spots(region).forEach((s, i) => {
      const r = M.rock(s.ore), c = tiles.center(s.tx, s.ty), up = M.ready(region, i);
      const shadow = scene.add.ellipse(c.x, c.y + T * 0.3, T * 0.9, T * 0.3, 0x000000, up ? 0.3 : 0.12).setDepth(c.y - 2);
      let pic;
      if (up) {
        pic = FUP.ui.sprite(scene, c.x, c.y + T * 0.42, r.sprite, FUP.ingredients[s.ore].emoji, 24).setOrigin(0.5, 1);
        if (pic.texture && scene.textures.exists(r.sprite)) pic.setScale(T * 1.2 / pic.width);
      } else {
        pic = scene.add.text(c.x, c.y + 6, '·∴·', { fontSize: '14px', color: FUP.look.hex('s3') }).setOrigin(0.5).setAlpha(0.6);   // rubble
      }
      pic.setDepth(c.y + T * 0.42);
      if (up && M.why(s.ore)) pic.setAlpha(0.65);   // too hard for you yet
      scene._rockViews.push(shadow, pic);
      s._pic = pic;
    });
  },

  spots(scene, region, tiles) {
    const M = FUP.mining;
    return M.spots(region).map((s, i) => {
      if (!M.ready(region, i)) return null;
      const c = tiles.center(s.tx, s.ty), r = M.rock(s.ore);
      return { kind: 'rock', region, i, x: c.x, y: c.y, sprite: s._pic, label: M.why(s.ore) ? `🔒 ${r.name}` : '⛏️ Mine' };
    }).filter(Boolean);
  },

  // Swing at rock i until it breaks. The scene counts it as a panel (walking stops) until it's done.
  use(scene, spot, onDone) {
    const M = FUP.mining, D = FUP.mineData, s = M.spots(spot.region)[spot.i], r = M.rock(s.ore);
    const why = M.why(s.ore);
    if (why) { scene.sayLine(`${r.name}: too hard for you yet. Needs ${why}.`); FUP.audio.sfx('error'); return; }
    if (!M.ready(spot.region, spot.i)) return;
    if (!FUP.run.canAddIng(s.ore)) { scene.sayLine(Phaser.Utils.Array.GetRandom(FUP.narrator.mineFull)); FUP.audio.sfx('error'); return; }
    const job = { destroy() {} };
    scene.panel = job;
    if (scene.player && spot.x !== scene.player.x) scene.player.setFlipX(spot.x < scene.player.x);
    const pic = s._pic, secs = M.seconds(s.ore), reps = Math.max(2, Math.round(secs / D.swingEvery));
    let n = 0;
    const tick = scene.time.addEvent({ delay: Math.round(secs * 1000 / reps), repeat: reps - 1, callback: () => {
      n++;
      FUP.audio.sfx(n % 2 ? 'hit' : 'chop');
      if (scene.player && scene.player.heroPlay) scene.player.heroPlay('attack');
      if (pic && pic.active) scene.tweens.add({ targets: pic, x: pic.x + (n % 2 ? 3 : -3), duration: 60, yoyo: true });
      if (FUP.fx && FUP.fx.burst && n % 2) FUP.fx.burst(scene, spot.x, spot.y - 6, 'spark', 9000);   // sparks off the rock
      if (n < reps) return;
      const cam = scene.cameras.main, res = M.mine(spot.region, spot.i, Math.random, { x: spot.x - cam.scrollX, y: Math.max(110, spot.y - cam.scrollY - 50) });
      if (scene.panel === job) scene.panel = null;
      if (res && res.full) { scene.sayLine(Phaser.Utils.Array.GetRandom(FUP.narrator.mineFull)); FUP.audio.sfx('error'); }
      else if (res) {
        const t = FUP.ui.text(scene, spot.x, spot.y - 30, M.gotText(res), 15, FUP.ui.colors.accent, { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 4 }).setOrigin(0.5).setDepth(9000);
        scene.tweens.add({ targets: t, y: t.y - 30, alpha: 0, duration: 1600, delay: 500, onComplete: () => t.destroy() });
        FUP.audio.sfx(res.gem ? 'fanfare' : 'pickup');
        const lines = res.gem ? FUP.narrator.mineGem : FUP.narrator.mine;
        scene.sayLine(Phaser.Utils.Array.GetRandom(lines) + `  (${M.gotText(res)})`);
      }
      FUP.save.write();
      if (onDone) onDone(res);
    } });
    job.destroy = () => { tick.remove(); if (scene.panel === job) scene.panel = null; };
  },
};
