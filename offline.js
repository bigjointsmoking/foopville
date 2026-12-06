// ============================================================
// THE OFFLINE HELPER (v1.56, plans/OFF1_offline.md; Jesus 2026-12-06). What browsers call a "service worker".
// The public site only (src/main.js turns it on there; never on a double-clicked play.html or the claude.ai link).
//   First online visit: saves every file the game needs (the page, every script, pictures, sounds, the engine and
//   all the songs) in a saved copy named after this version.
//   After that: the game always opens from the saved copy, online or not.
//   A new version (Jesus's pick, "updates on the next open"): it downloads in the background while you play and is
//   used the next time the game is opened; then the old copy is deleted. If the download is cut off, the old copy
//   keeps working. Saves live elsewhere (browser storage) and are never touched.
// VERSION and FILES are filled in by offline_list.py (run by publish_site.sh). Here in the game folder they're a
// stand-in: 'dev' and an empty list.
// ============================================================
const VERSION = 'v1.56-56b83564';
const FILES = [
"./",
"index.html",
"src/loading.js",
"assets/phaser.min.js",
"assets/font.js",
"assets/sprites.js",
"assets/sprites2.js",
"assets/sfx.js",
"data/look.js",
"data/balance.js",
"data/weapons.js",
"data/enemies.js",
"data/narrator.js",
"data/skills.js",
"data/ingredients.js",
"data/cooking.js",
"data/recipes.js",
"data/garden.js",
"data/animals.js",
"data/orders.js",
"data/house.js",
"data/audio.js",
"data/gear.js",
"data/ranged.js",
"data/magic.js",
"data/run.js",
"data/forest.js",
"data/world.js",
"data/siderooms.js",
"data/region_docks.js",
"data/region_marsh.js",
"data/region_east.js",
"data/region_north.js",
"data/region_west.js",
"data/region_hill.js",
"data/region_quarry.js",
"data/region_highsnows.js",
"data/region_ridge.js",
"data/region_castle.js",
"data/region_lamprock.js",
"data/region_isle.js",
"data/raid.js",
"data/looks.js",
"data/village.js",
"data/quests.js",
"data/questlines.js",
"data/unlocks.js",
"data/facts.js",
"data/fishing.js",
"data/tools.js",
"data/place.js",
"data/home.js",
"data/salvage.js",
"data/commissions.js",
"data/clock.js",
"data/stall.js",
"data/repairs.js",
"data/cosmetics.js",
"data/tutorial.js",
"data/ambience.js",
"data/goals.js",
"data/spell.js",
"data/log.js",
"data/events.js",
"data/cutscenes.js",
"data/devstats.js",
"src/screen.js",
"src/ui.js",
"src/fx.js",
"src/anim.js",
"src/ambience.js",
"src/progressUi.js",
"src/backpack.js",
"src/audio.js",
"src/looks.js",
"src/heroArt.js",
"src/forestGround.js",
"src/dishArt.js",
"src/fishingUi.js",
"src/trapUi.js",
"src/awayCard.js",
"src/buildUi.js",
"src/pantryUi.js",
"src/salvageUi.js",
"src/stallUi.js",
"src/animalUi.js",
"src/worldMapUi.js",
"src/goalCard.js",
"src/questTracker.js",
"src/questUi.js",
"src/cutscene.js",
"src/logUi.js",
"src/systems/skills.js",
"src/systems/combat.js",
"src/systems/cooking.js",
"src/systems/run.js",
"src/systems/gear.js",
"src/systems/forest.js",
"src/systems/hills.js",
"src/systems/world.js",
"src/systems/siderooms.js",
"src/systems/raid.js",
"src/systems/quests.js",
"src/systems/village.js",
"src/systems/garden.js",
"src/systems/animals.js",
"src/systems/orders.js",
"src/systems/house.js",
"src/systems/unlocks.js",
"src/systems/grave.js",
"src/systems/fishing.js",
"src/systems/tools.js",
"src/systems/place.js",
"src/systems/home.js",
"src/systems/salvage.js",
"src/systems/commissions.js",
"src/systems/clock.js",
"src/systems/stall.js",
"src/systems/repairs.js",
"src/systems/cosmetics.js",
"src/systems/facts.js",
"src/systems/req.js",
"src/systems/log.js",
"src/systems/tutorial.js",
"src/systems/spell.js",
"src/systems/magic.js",
"src/systems/shrine.js",
"src/systems/events.js",
"src/systems/save.js",
"src/scenes/BootScene.js",
"src/scenes/StartScene.js",
"src/scenes/CreateScene.js",
"src/scenes/BattleScene.js",
"src/scenes/BattleSkills.js",
"src/scenes/BattleLesson.js",
"src/scenes/CookScene.js",
"src/scenes/HouseScene.js",
"src/scenes/WorldScene.js",
"src/scenes/WorldPeople.js",
"src/scenes/WorldSideRooms.js",
"src/scenes/WorldRubble.js",
"src/scenes/WorldTutorial.js",
"src/scenes/RaidScene.js",
"src/scenes/VillageScene.js",
"src/scenes/VillagePanels.js",
"src/scenes/VillageFarm.js",
"src/scenes/VillageRepairs.js",
"src/scenes/VillageCommissions.js",
"src/scenes/VillageEvents.js",
"src/devStats.js",
"src/main.js",
"assets/music/battle.mp4",
"assets/music/battle2.mp4",
"assets/music/boss.mp4",
"assets/music/campfire.mp4",
"assets/music/deepwoods.mp4",
"assets/music/docks.mp4",
"assets/music/edge.mp4",
"assets/music/home.mp4",
"assets/music/marsh.mp4",
"assets/music/raid.mp4",
"assets/music/title.mp4",
"assets/music/tollroad.mp4",
"assets/music/village.mp4",
"assets/music/village2.mp4",
"manifest.webmanifest",
"assets/icons/icon-180.png",
"assets/icons/icon-192.png",
"assets/icons/icon-512.png"
];
const CACHE = 'foopville-' + VERSION;

// Save every file. If any one fails (the internet drops), this version isn't used and the old copy stays.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

// This version takes over (only once no page of the old one is open): delete older saved copies.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('foopville-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Songs are asked for in pieces ("bytes=0-"); answer with that piece of the saved song (iPhones need this).
async function piece(request, saved) {
  const m = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') || '');
  const blob = await saved.blob(), size = blob.size;
  const start = m && m[1] ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(blob.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': saved.headers.get('Content-Type') || 'audio/mp4',
    'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

// Every request for one of the game's own files: the saved copy first, the internet only if it isn't saved.
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const c = await caches.open(CACHE);
    const saved = await c.match(req, { ignoreSearch: true, ignoreVary: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    if (saved) return req.headers.get('range') ? piece(req, saved) : saved;
    return fetch(req);
  })());
});
