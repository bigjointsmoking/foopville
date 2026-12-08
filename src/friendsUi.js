// ============================================================
// FRIENDS UI — villager friendships on screen (v1.77, plans/FRIENDS_1.md).
//   heartTag(scene, id, tag)   small ♥♥♡♡♡ above a villager's name on the map (only people you can befriend)
//   refreshTags(scene)         keeps them up to date (call on the screen's 1-second timer)
//   button(scene, x, y, opts)  the 💛 Friends button next to 📊 Skills; opens the Friends page
//   openPage(scene, onClose)   everyone you can befriend: hearts, points to the next, today, presents waiting
// The 💛 tab inside a villager's window is in src/scenes/VillagePanels.js (renderFriend).
// ============================================================
window.FUP = window.FUP || {};

FUP.friendsUi = {
  heartTag(scene, id, tag) {
    if (!FUP.friends || !FUP.friends.can(id) || !tag) return null;
    const c = FUP.ui.colors;
    const t = FUP.ui.text(scene, tag.x, tag.y - tag.height - 1, FUP.friends.marks(id), 10, c.bad, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(5000);
    (scene._heartTags = scene._heartTags || []).push({ id, t, tag });
    return t;
  },
  refreshTags(scene) {
    scene._heartTags = (scene._heartTags || []).filter(h => h.t.active);
    for (const h of scene._heartTags) { const m = FUP.friends.marks(h.id); if (h.t.text !== m) h.t.setText(m); h.t.setVisible(h.tag.active && h.tag.visible); }
  },

  button(scene, x, y, opts = {}) {
    const b = FUP.ui.button(scene, x, y, 104, 32, '💛 Friends', () => {
      if (opts.canOpen && !opts.canOpen()) return;
      const g = this.openPage(scene, opts.onClose);
      if (opts.onOpen) opts.onOpen(g);
    }, { size: 15 });
    b.rect.setScrollFactor(0).setDepth(10001); b.txt.setScrollFactor(0).setDepth(10002);
    return b;
  },

  openPage(scene, onClose) {
    const ui = FUP.ui, c = ui.colors, F = FUP.friends, W = scene.scale.width, H = scene.scale.height, D = 22000, all = [];
    const fix = (o, d = 0) => { o.setScrollFactor(0).setDepth(D + d); all.push(o); return o; };
    fix(ui.shade(scene, 0.7), 0);
    const PW = 680, PH = 500, px = (W - PW) / 2, py = (H - PH) / 2;
    fix(ui.panel(scene, px, py, PW, PH, 'panel'), 1);
    fix(ui.text(scene, px + 20, py + 16, '💛 FRIENDS', 22, c.accent, { fontStyle: '700' }), 2);
    fix(ui.text(scene, px + 20, py + 48, 'Talk once a day, one gift a day, do their quests. Open someone\'s window and tap 💛 Friends for more.', 12, c.dim, { wordWrap: { width: PW - 40 } }), 2);
    const g = { open: true };
    const esc = () => g.destroy();
    g.destroy = () => { if (!g.open) return; g.open = false; scene.input.keyboard.off('keydown-ESC', esc); all.forEach(o => o.destroy()); if (onClose) onClose(); };
    scene.input.keyboard.on('keydown-ESC', esc);
    scene.events.once('shutdown', () => { g.open = false; scene.input.keyboard.off('keydown-ESC', esc); });
    const close = ui.button(scene, px + PW - 110, py + 12, 94, 32, 'Close', () => g.destroy(), { hot: true, size: 15 });
    fix(close.rect, 2); fix(close.txt, 3);
    F.list().forEach((id, i) => {
      const y = py + 80 + i * 40, h = F.hearts(id), gift = F.pending(id).length;
      fix(ui.panel(scene, px + 20, y, PW - 40, 36, 'inset'), 1);
      fix(ui.text(scene, px + 32, y + 9, F.name(id), 14, c.ink, { fontStyle: '700' }), 2);
      fix(ui.text(scene, px + 270, y + 8, F.marks(id), 16, c.bad), 2);
      fix(ui.text(scene, px + 360, y + 10, h >= 5 ? 'Best friends' : `${F.toNext(id)} to the next heart`, 12, c.info), 2);
      const today = `${F.talkedToday(id) ? '✔' : '·'} talk  ${F.giftedToday(id) ? '✔' : '·'} gift` + (gift ? '   🎁 present waiting' : '');
      fix(ui.text(scene, px + 510, y + 10, today, 12, gift ? c.good : c.dim), 2);
    });
    return g;
  },
};
