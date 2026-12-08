// ============================================================
// GUARD — the timed Defend (v1.67, archive/plans-done/COMBAT_FEEL_1.md). Rules only, no drawing.
// `now` is the fight's clock in seconds (BattleScene.elapsed). Numbers: FUP.balance.guard.
// ============================================================
window.FUP = window.FUP || {};

FUP.guard = {
  G() { return FUP.balance.guard; },

  // A fresh fighter's guard state (call at the start of every fight)
  reset(p) { p.defending = false; p.guardUntil = 0; p.guardReadyAt = 0; p.streak = 0; },

  canRaise(p, now) { return now >= (p.guardReadyAt || 0); },
  // Seconds until Defend works again (0 = ready)
  wait(p, now) { return Math.max(0, (p.guardReadyAt || 0) - now); },

  raise(p, now) {
    const G = this.G();
    p.guardUntil = now + G.window;
    p.guardReadyAt = p.guardUntil + G.cooldown;
    p.defending = true;
  },

  // Drops the guard once its time is up. Returns true the moment it drops.
  tick(p, now) {
    if (p.defending && now >= p.guardUntil) { p.defending = false; p.defendMult = 0; return true; }
    return false;
  },

  // What a hit landing now meets: 'perfect' | 'plain' | 'none'
  meet(p, now, big) {
    if (!p.defending || now >= p.guardUntil) return 'none';
    return big && now >= p.guardUntil - this.G().perfect ? 'perfect' : 'plain';
  },

  // A move that gets a wind-up (and can be Perfect Blocked): heavy, DOOR SLAM, or it says "Defend!"
  isBig(m) {
    return !!m && ((m.power || 0) >= FUP.balance.perfectBlock.minPower || !!m.slam || /Defend!/.test(m.tellText || ''));
  },

  // The streak after a Perfect Block: the counter multiplier and the Limit it gives
  perfect(p) {
    const G = this.G(), PB = FUP.balance.perfectBlock;
    p.streak = Math.min(G.streakMax, (p.streak || 0) + 1);
    const n = p.streak - 1;
    return { streak: p.streak, counterMult: 1 + G.streakCounter * n, limit: PB.limit + G.streakLimit * n };
  },
  // A big hit got through without a Perfect Block
  breakStreak(p) { const had = p.streak || 0; p.streak = 0; return had; },
};
