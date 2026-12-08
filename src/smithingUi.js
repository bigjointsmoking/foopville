// ============================================================
// THE FORGE WINDOW (v1.80, plans/CAVES_SMITHING.md): the Blacksmith's annex and your Home Forge.
//   FUP.smithingUi.open(scene, onClose) -> { destroy() }
// Tabs: 🔥 Smelt (ore in, bars out while you play) · 🔩 Basics · 🏮 Decor · 🛠️ Tools · ⚔️ Gear (hammer them).
// Hammering takes a moment (blows on the anvil), then the thing is yours. No mini-game.
// Rules in src/systems/smithing.js, numbers in data/smithing.js.
// ============================================================
window.FUP = window.FUP || {};

FUP.smithingUi = {
  TABS: [['smelt', '🔥 Smelt'], ['basics', '🔩 Basics'], ['decor', '🏮 Decor'], ['tools', '🛠️ Tools'], ['gear', '⚔️ Gear']],
  open(scene, onClose) {
    const ui = FUP.ui, c = ui.colors, F = FUP.forge, D = FUP.smithData;
    const W = scene.scale.width, H = scene.scale.height, DEPTH = 20000;
    const g = { open: true };
    let parts = [], tab = 'smelt', page = 0, note = '', noteBad = false, busy = false, drawn = '', stateText = null;
    const fix = (o, d = 1) => { o.setScrollFactor(0).setDepth(DEPTH + d); parts.push(o); return o; };
    const btn = (x, y, w, h, label, fn, opts = {}) => {
      const b = ui.button(scene, x, y, w, h, label, () => { if (busy) return; fn(); if (g.open && !busy) draw(); }, { size: 13, ...opts });
      fix(b.rect, 2); fix(b.txt, 3);
      if (opts.disabled) b.setEnabled(false);
      return b;
    };
    const say = (k, extra = '') => { const L = FUP.narrator[k]; if (L && scene.sayLine) scene.sayLine(Phaser.Utils.Array.GetRandom(L) + extra); };
    const sig = () => { const f = F.state.furnace; return f ? [f.bar, f.left, f.done].join('|') : '-'; };

    const furnaceLine = () => {
      const f = F.state.furnace;
      if (!f) return 'The furnace is empty.';
      const nm = F.barName(f.bar);
      return f.left > 0 ? `Smelting ${nm}: ${f.done} done, ${f.left} to go (about ${F.secondsLeft()} s of play).` : `${f.done} ${nm}${f.done > 1 ? 's' : ''} waiting. Collect them.`;
    };

    const drawSmelt = (top) => {
      const f = F.state.furnace;
      stateText = fix(ui.text(scene, 40, top, furnaceLine(), 14, f && f.done ? c.good : c.ink, { fontStyle: '700' }), 2);
      btn(W - 240, top - 6, 200, 32, f && f.done ? `Collect ${f.done}` : 'Collect', () => {
        const r = F.collect();
        if (r.n) { FUP.audio.sfx('pickup'); note = `+${r.n} ${F.barName(r.bar)}.`; noteBad = false; say('forgeCollect'); }
      }, { hot: !!(f && f.done), disabled: !(f && f.done) });
      let y = top + 40;
      for (const [id, b] of Object.entries(D.bars)) {
        const nm = F.barName(id), m = FUP.mats.info(id), can = F.maxSmelt(id), locked = F.lvl() < b.level;
        const ore = Object.entries(b.ore).map(([o, n]) => `${n} ${FUP.ingredients[o].name}`).join(' + ');
        fix(ui.text(scene, 40, y + 4, `${m.emoji} ${nm}`, 15, locked ? c.dim : c.ink, { fontStyle: '700' }), 2);
        fix(ui.text(scene, 220, y + 6, locked ? `🔒 Smithing ${b.level}` : `${ore} · ${b.xp} XP each · you can make ${can} · you have ${FUP.mats.count(id)}`, 12, locked ? c.bad : c.dim), 2);
        const n = Math.min(can, D.furnaceHold);
        btn(W - 240, y, 96, 30, 'Smelt 1', () => res(F.smelt(id, 1), nm), { disabled: locked || can < 1 || F.busy() });
        btn(W - 136, y, 96, 30, locked || n < 2 ? 'Smelt all' : `Smelt ${n}`, () => res(F.smelt(id, n), nm), { disabled: locked || n < 2 || F.busy(), hot: !locked && n >= 2 && !F.busy() });
        y += 40;
      }
      fix(ui.text(scene, 40, y + 6, `One kind at a time, up to ${D.furnaceHold}. Bars come out while you play (anywhere), and each bar gives Smithing XP as it drops. Bars live in your materials pouch.`, 12, c.dim, { wordWrap: { width: W - 120 } }), 2);
    };
    const res = (r, nm) => {
      if (r === 'ok') { FUP.audio.sfx('fire' in (FUP.audioData.sfx || {}) ? 'fire' : 'pickup'); note = `Into the furnace: ${nm}.`; noteBad = false; say('forgeSmelt'); }
      else { FUP.audio.sfx('error'); noteBad = true; note = r === 'busy' ? 'The furnace is busy. Collect first.' : r === 'locked' ? 'Not yet.' : 'Not enough ore.'; }
    };

    const drawList = (top) => {
      const rows = F.recipes(tab), per = 7, pages = Math.max(1, Math.ceil(rows.length / per));
      page = Math.min(page, pages - 1);
      let y = top;
      for (const r of rows.slice(page * per, page * per + per)) {
        const L = F.label(r), why = F.why(r.id), locked = F.lvl() < r.level;
        fix(ui.text(scene, 40, y, `${L.emoji} ${L.name}`, 14, locked ? c.dim : c.ink, { fontStyle: '700' }), 2);
        fix(ui.text(scene, 40, y + 20, locked ? `🔒 Smithing ${r.level}` : `${FUP.req.costText(r.cost)} · ${r.xp} XP` + (why.length ? `  (${why[0]})` : ''), 11, locked || why.length ? c.bad : c.dim, { wordWrap: { width: W - 330 } }), 2);
        fix(ui.text(scene, 40, y + 34, L.sub, 10, c.info, { wordWrap: { width: W - 330 } }), 2);
        btn(W - 190, y + 4, 140, 34, '⚒️ Hammer', () => hammer(r), { disabled: why.length > 0, hot: !why.length });
        y += 54;
      }
      if (pages > 1) {
        btn(40, H - 82, 90, 30, '◀ Prev', () => { page = (page + pages - 1) % pages; });
        fix(ui.text(scene, 140, H - 74, `Page ${page + 1} / ${pages}`, 12, c.dim), 2);
        btn(230, H - 82, 90, 30, 'Next ▶', () => { page = (page + 1) % pages; });
      }
    };
    // The hero hammers for a moment (blows + sparks), then it's made
    const hammer = (r) => {
      busy = true;
      const blows = Math.max(2, Math.round(D.hammerSeconds / D.hammerEvery));
      let n = 0;
      const t = scene.time.addEvent({ delay: D.hammerEvery * 1000, repeat: blows - 1, callback: () => {
        n++;
        FUP.audio.sfx('hit');
        if (FUP.fx && FUP.fx.burst) FUP.fx.burst(scene, W / 2 + scene.cameras.main.scrollX, H - 70 + scene.cameras.main.scrollY, 'spark', DEPTH + 9);
        if (n < blows) return;
        busy = false;
        const out = F.make(r.id);
        if (out.ok) { FUP.audio.sfx('fanfare'); note = `Made: ${out.text} (+${out.xp} Smithing XP).`; noteBad = false; say('forgeHammer'); }
        else { FUP.audio.sfx('error'); note = out.why[0]; noteBad = true; }
        FUP.save.write();
        if (g.open) draw();
      } });
      g.timers.push(t);
      note = 'Hammering...'; noteBad = false;
      draw(true);
    };

    const draw = (hold = false) => {
      parts.forEach(o => o.destroy()); parts = []; stateText = null;
      drawn = sig();
      fix(ui.shade(scene, 0.72), 0);
      fix(ui.panel(scene, 20, 20, W - 40, H - 40, 'panel'));
      fix(ui.text(scene, 40, 32, '⚒️ THE FORGE', 20, c.accent, { fontStyle: '700' }), 2);
      fix(ui.text(scene, 210, 38, `Smithing ${F.lvl()} · 🪙 ${FUP.run.coins} · bars: ${D && Object.keys(D.bars).filter(b => FUP.mats.count(b)).map(b => `${FUP.mats.info(b).emoji}${FUP.mats.count(b)}`).join(' ') || 'none'}`, 12, c.dim), 2);
      btn(W - 136, 30, 96, 34, 'Close', () => g.destroy(), { hot: true, size: 15 });
      this.TABS.forEach(([id, label], i) => btn(40 + i * 118, 70, 112, 30, label, () => { tab = id; page = 0; note = ''; }, { hot: tab === id, size: 13 }));
      if (tab === 'smelt') drawSmelt(116); else drawList(114);
      if (note) fix(ui.text(scene, 360, H - 74, note, 13, noteBad ? c.bad : c.good, { fontStyle: '700' }), 2);
    };

    g.timers = [];
    const timer = scene.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (!g.open || busy) return;
      if (sig() !== drawn) draw();
      else if (stateText && stateText.active) stateText.setText(furnaceLine());
    } });
    g.destroy = () => {
      if (!g.open) return;
      g.open = false;
      timer.remove(); g.timers.forEach(t => t.remove());
      parts.forEach(o => o.destroy());
      if (scene.panel === g) scene.panel = null;
      if (onClose) onClose();
      if (scene.refreshHud) scene.refreshHud();
      FUP.save.write();
    };
    scene.events.once('shutdown', () => { g.open = false; timer.remove(); });
    scene.panel = g;
    draw();
    FUP.audio.sfx('select');
    return g;
  },
};
