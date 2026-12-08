// ============================================================
// TELLS — the "Show tells" setting (v1.68, archive/plans-done/COMBAT_FEEL_1.md). ON by default; one per save slot
// (kept apart from the save itself). OFF hides big-move warnings (💥 icon + text, the warning sound,
// "winding up n/m") and the enemy turn bars. Other move icons and state flags stay.
// ============================================================
window.FUP = window.FUP || {};

FUP.tells = {
  key() { return FUP.save ? FUP.save.playerKey('fup_tells') : 'fup_tells'; },
  on() { try { return localStorage.getItem(this.key()) !== '0'; } catch (e) { return true; } },
  toggle() {
    const v = !this.on();
    try { localStorage.setItem(this.key(), v ? '1' : '0'); } catch (e) { /* private window: this visit only */ }
    if (this.onChange) this.onChange(v);
    return v;
  },
  onChange: null,
};
