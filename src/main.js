// ============================================================
// MAIN — starts the game. Lists every screen (scene) the game has.
// ============================================================
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 900,
  height: 600,
  backgroundColor: FUP.look.hex(FUP.look.screen.sky),
  input: { activePointers: 3 },   // joystick + action button at the same time on phones
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, StartScene, CreateScene, VillageScene, HouseScene, BattleScene, CookScene, WorldScene, RaidScene],
};

// Wait for the pixel font to load so text doesn't flash in the wrong font.
// (FUP.game lets tests and the browser console reach the running game.)
// Fish traps fill up on play time, like the food stall (src/systems/fishing.js tickTraps)
FUP.clock.every(1, 'traps', () => FUP.fishing.tickTraps(1));
// Farm animals (F-E): hunger on play time, produce on the real clock (src/systems/animals.js)
FUP.clock.every(1, 'animals', () => FUP.animals.tick(1));

function boot() {
  FUP.game = new Phaser.Game(config);
  FUP.fx.installTransitions(FUP.game);   // fades between screens (src/fx.js)
  // The farm runs on the real clock (data/garden.js), so it grows on every screen
  // and while the game is closed. Checked 4 times a second.
  setInterval(() => FUP.garden.tick(), 250);
  // Normal mode's grave timer: play time only, so it skips while the page is hidden or closed.
  let last = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = Math.min(1, (now - last) / 1000);
    last = now;
    if (!document.hidden && FUP.grave.tick(dt)) FUP.grave.crumbled = true;   // the screen you're on tells you
    // The day clock (data/clock.js): play time only, and not on the title or the character creator
    const still = FUP.clockData.noClockScenes, on = FUP.game.scene.getScenes(true).map(s => s.scene.key);
    if (!document.hidden && on.length && !on.some(k => still.includes(k))) FUP.clock.tick(dt);
  }, 250);
}
// Clear numbers: a font made only of the digits 0-9, taken from a bold font already on the device
// (data/look.js digitFonts). If the device has none of them, the pixel font's digits are used.
try {
  const st = document.createElement('style');
  st.textContent = '@font-face{font-family:"Fup Digits";font-weight:400 700;unicode-range:U+0030-0039;src:' +
    FUP.look.digitFonts.map(n => `local("${n}")`).join(',') + ';}';
  document.head.appendChild(st);
} catch (err) { /* no digit font: the pixel digits it is */ }
try {
  Promise.all([document.fonts.load('20px "Pixelify Sans"'), document.fonts.load('20px "Fup Digits"', '0123456789').catch(() => null)]).then(boot, boot);
} catch (err) {
  boot();
}
// v1.56 (plans/OFF1_offline.md): the offline helper (offline.js) saves the game on this device so it opens with no
// internet. The public site only (https, not inside a frame): never on a double-clicked play.html (file://, which works
// offline anyway) or the claude.ai link (a frame). localhost too, for testing.
try {
  const web = location.protocol === 'https:' || location.hostname === 'localhost';
  if ('serviceWorker' in navigator && web && window.self === window.top) navigator.serviceWorker.register('offline.js').catch(() => {});
} catch (err) { /* no offline helper: the game still works online */ }
