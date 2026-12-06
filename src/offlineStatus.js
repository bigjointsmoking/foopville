// ============================================================
// OFFLINE STATUS (v1.57, Jesus 2026-12-06): turns on the offline helper (offline.js, v1.56) and keeps one line of
// text for the title screen (src/scenes/StartScene.js). The public site only: https (or localhost, for testing),
// not inside a frame, so never on a double-clicked play.html or the claude.ai link (there the line stays empty).
//   saving the first time:  "Saving for offline play: 40%"   then "Ready to play offline" (always shown after that)
//   a new version:          "Saving the new version: 40%"    then "New version ready: it starts next time you open the game"
// Wording from Jesus's picks (2026-12-06).
// ============================================================
window.FUP = window.FUP || {};

FUP.offlineStatus = {
  kind: '',   // '' | 'saving' | 'ready' | 'update'
  text: '',
  listeners: [],
  lines: {
    saving: pct => `Saving for offline play: ${pct}%`,
    updating: pct => `Saving the new version: ${pct}%`,
    ready: 'Ready to play offline',
    update: 'New version ready: it starts next time you open the game',
  },
  set(kind, text) {
    if (this.kind === 'update' && kind !== 'update') return;   // a new version waiting stays said
    this.kind = kind; this.text = text;
    for (const f of this.listeners.slice()) f(this);
  },
  // The title screen listens; returns a function that stops listening
  on(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter(f => f !== fn); }; },

  start() {
    try {
      const web = location.protocol === 'https:' || location.hostname === 'localhost';
      if (!('serviceWorker' in navigator) || !web || window.self !== window.top) return;
      const SW = navigator.serviceWorker, L = this.lines;
      SW.addEventListener('message', e => {
        const d = e.data;
        if (!d || !d.offline) return;
        if (d.state === 'saving') this.set('saving', d.update ? L.updating(d.pct) : L.saving(d.pct));
        if (d.state === 'saved') this.set(d.update ? 'update' : 'ready', d.update ? L.update : L.ready);
      });
      SW.register('offline.js').then(reg => {
        const check = () => {
          if (reg.waiting && SW.controller) this.set('update', L.update);         // a new version is saved, used next time
          else if (!reg.installing && reg.active) this.set('ready', L.ready);     // the saved copy is complete
        };
        check();
        reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', check); });
        SW.addEventListener('controllerchange', check);
      }).catch(() => {});
    } catch (err) { /* no offline helper: the game still works online, and the line stays empty */ }
  },
};
