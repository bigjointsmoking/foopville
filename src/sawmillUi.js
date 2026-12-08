// ============================================================
// SAWMILL WINDOW + the little signs over it on the map (v1.69).
//   FUP.sawmillUi.open(scene, uid, onClose)  ->  { destroy() }   (the window)
//   FUP.sawmillUi.marks(scene, region)       🪵 over a sawmill with Planks waiting, 💤 over one out of Bark
// Rules in src/systems/sawmill.js, numbers in data/sawmill.js.
// ============================================================
window.FUP = window.FUP || {};

FUP.sawmillUi = {
  marks(scene, region, tile = FUP.villageData.tileSize) {
    (scene._sawMarks || []).forEach(o => { if (o.active) { scene.tweens.killTweensOf(o); o.destroy(); } });
    scene._sawMarks = [];
    for (const p of FUP.sawmill.placed()) {
      if (FUP.place.zone(p.zone).where.region !== region) continue;
      const s = FUP.sawmill.get(p.uid), b = FUP.buildUi.box(p, tile);
      const sign = s.planks > 0 ? '🪵' : FUP.sawmill.paused(p.uid) === 'noBark' ? '💤' : '';
      if (!sign) continue;
      const m = scene.add.text(b.x + b.w / 2, b.y - 6, sign, { fontSize: '20px' }).setOrigin(0.5, 1).setDepth(5200);
      scene.tweens.add({ targets: m, y: m.y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      scene._sawMarks.push(m);
    }
  },

  open(scene, uid, onClose) {
    const ui = FUP.ui, c = ui.colors, S = FUP.sawmill, D = FUP.sawmillData;
    const W = scene.scale.width, H = scene.scale.height, DEPTH = 20000;
    const g = { open: true };
    let parts = [], note = '', noteBad = false, stateText = null, drawn = '';
    const fix = (o, d = 1) => { o.setScrollFactor(0).setDepth(DEPTH + d); parts.push(o); return o; };
    const say = (cat) => { if (scene.say) scene.say(cat); };
    const btn = (x, y, w, h, label, fn, opts = {}) => {
      const b = ui.button(scene, x, y, w, h, label, () => { fn(); if (g.open) draw(); }, { size: 13, ...opts });
      fix(b.rect, 2); fix(b.txt, 3);
      if (opts.disabled) b.setEnabled(false);
      return b;
    };

    // What it's doing right now
    const stateLine = () => {
      const s = S.get(uid), why = S.paused(uid);
      return why === 'full' ? `Stopped: ${D.waitMax} Planks are waiting. Collect them.`
        : why === 'noBark' ? `Stopped: out of Bark (needs ${S.barkPer()} for a Plank).`
        : `Sawing. Next Plank in ${Math.max(1, Math.ceil(S.seconds(uid) - s.t))} s.`;
    };
    const sig = () => { const s = S.get(uid); return [s.bark, s.planks, s.tier, S.barkYouHave(), FUP.mats.count('plank')].join('|'); };

    const draw = () => {
      parts.forEach(o => o.destroy()); parts = [];
      const s = S.get(uid), next = S.nextTier(uid), per = S.barkPer(), why = S.paused(uid);
      drawn = sig();
      fix(ui.shade(scene, 0.72), 0);
      fix(ui.panel(scene, 20, 20, W - 40, H - 40, 'panel'));
      fix(ui.text(scene, 40, 34, '🪚 SAWMILL', 20, c.accent, { fontStyle: '700' }), 2);
      fix(ui.text(scene, 40, 62, `Saws one Plank every ${S.seconds(uid)} seconds of play from ${per} Bark. It only saws while you play. No Building XP: that's what the sawhorse is for.`, 12, c.dim, { wordWrap: { width: W - 220 } }), 2);
      btn(W - 136, 32, 96, 34, 'Close', () => g.destroy(), { hot: true, size: 15 });

      const LX = 40, RX = W / 2 + 10, top = 112;
      // Left: the Bark hopper
      fix(ui.text(scene, LX, top, 'BARK IN THE HOPPER', 14, c.accent, { fontStyle: '700' }), 2);
      fix(ui.text(scene, LX, top + 24, `${s.bark} / ${S.hold(uid)}`, 22, s.bark < per ? c.bad : c.ink, { fontStyle: '700' }), 2);
      const have = S.barkYouHave(), room = S.hold(uid) - s.bark;
      fix(ui.text(scene, LX, top + 56, `You have ${have} Bark (backpack + pantry).`, 13, c.dim), 2);
      btn(LX, top + 80, 200, 34, room <= 0 ? 'Hopper full' : `Add ${Math.min(room, have)} Bark`, () => {
        const n = S.addBark(uid);
        if (n) { FUP.audio.sfx('pickup'); say('sawmillAdd'); note = ''; } else { FUP.audio.sfx('error'); say('sawmillNoBark'); }
      }, { hot: room > 0 && have > 0, disabled: room <= 0 || have <= 0, size: 14 });

      // Right: Planks waiting
      fix(ui.text(scene, RX, top, 'PLANKS WAITING', 14, c.accent, { fontStyle: '700' }), 2);
      fix(ui.text(scene, RX, top + 24, `${s.planks} / ${D.waitMax}`, 22, s.planks >= D.waitMax ? c.bad : c.ink, { fontStyle: '700' }), 2);
      fix(ui.text(scene, RX, top + 56, `You have ${FUP.mats.count('plank')} Planks.`, 13, c.dim), 2);
      btn(RX, top + 80, 200, 34, `Collect ${s.planks} 🪵`, () => {
        const n = S.collect(uid);
        if (n) { FUP.audio.sfx('pickup'); say('sawmillCollect'); note = `+${n} Planks.`; noteBad = false; }
      }, { hot: s.planks > 0, disabled: !s.planks, size: 14 });

      // What it's doing right now
      stateText = fix(ui.text(scene, LX, top + 140, stateLine(), 15, why ? c.bad : c.good, { fontStyle: '700' }), 2);

      // Bottom: the next upgrade
      const by = H - 92;
      if (note) fix(ui.text(scene, LX, by - 22, note, 13, noteBad ? c.bad : c.good), 2);
      if (next) {
        const missing = FUP.req.missing(next.req), price = FUP.req.coinPrice(S.upgradeCost(uid), { npc: 'carpenter' });
        fix(ui.text(scene, LX, by, `Next upgrade: ${next.blurb}`, 14, c.ink, { fontStyle: '700' }), 2);
        fix(ui.text(scene, LX, by + 22, missing.length ? `Needs: ${missing.join(', ')}` : `Cost: ${FUP.req.costText({ ...next.cost, coins: price })}`, 13, missing.length ? c.bad : c.dim), 2);
        btn(W - 190, by, 150, 38, 'Upgrade', () => {
          const r = S.upgrade(uid);
          if (r === 'ok') { FUP.audio.sfx('fanfare'); note = ''; } else { FUP.audio.sfx('error'); note = r === 'broke' ? "You can't afford that yet." : ''; noteBad = true; }
        }, { hot: true, disabled: missing.length > 0 || !FUP.req.canPay(S.upgradeCost(uid), { npc: 'carpenter' }), size: 15 });
      } else fix(ui.text(scene, LX, by + 8, 'Fully upgraded. The finest sawmill in a village with one sawmill.', 14, c.good), 2);   // PLACEHOLDER wording
    };

    // Once a second: tick the countdown; rebuild the window only when a Plank dropped
    // (rebuilding every second could swallow a tap on a button)
    const timer = scene.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (!g.open) return;
      if (sig() !== drawn) draw();
      else if (stateText && stateText.active) stateText.setText(stateLine());
    } });
    g.destroy = () => {
      if (!g.open) return;
      g.open = false;
      timer.remove();
      parts.forEach(o => o.destroy());
      if (onClose) onClose();
    };
    scene.events.once('shutdown', () => { g.open = false; timer.remove(); });
    draw();
    FUP.audio.sfx('select');
    return g;
  },
};
