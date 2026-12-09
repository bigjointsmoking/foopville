// ============================================================
// THE OFFLINE HELPER (v1.56, plans/OFF1_offline.md; Jesus 2026-12-06). What browsers call a "service worker".
// The public site only (src/main.js turns it on there; never on a double-clicked play.html or the claude.ai link).
//   First online visit: saves every file the game needs (the page, every script, pictures, sounds, the engine and
//   all the songs) in a saved copy named after this version.
//   After that: the game always opens from the saved copy, online or not.
//   A new version (Jesus's pick, "updates on the next open"): it downloads in the background while you play and is
//   used the next time the game is opened; then the old copy is deleted. If the download is cut off, the old copy
//   keeps working. Saves live elsewhere (browser storage) and are never touched.
// VERSION, FILES and SIZES (bytes, for the progress line) are filled in by offline_list.py (run by publish_site.sh).
// Here in the game folder they're a stand-in: 'dev' and empty lists.
// (v1.57) While saving it tells the open game how far it's got; the title screen shows it (src/offlineStatus.js).
// ============================================================
const VERSION = 'v1.88-efb492b5';
const FILES = [
"./",
"index.html",
"src/loading.js",
"assets/phaser.min.js",
"assets/font.js",
"assets/font_title.js",
"assets/sprites.js",
"assets/sprites2.js",
"assets/title_art.js",
"assets/sfx.js",
"data/look.js",
"data/balance.js",
"data/weapons.js",
"data/enemies.js",
"data/narrator.js",
"data/families.js",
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
"data/region_farisle.js",
"data/region_ficave.js",
"data/region_isle.js",
"data/region_landing.js",
"data/region_tunnels.js",
"data/region_deep.js",
"data/region_bottom.js",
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
"data/sawmill.js",
"data/rooms.js",
"data/homes.js",
"data/repairs.js",
"data/mining.js",
"data/smithing.js",
"data/cosmetics.js",
"data/paperwork.js",
"data/friends.js",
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
"src/sawmillUi.js",
"src/miningUi.js",
"src/smithingUi.js",
"src/roomUi.js",
"src/animalUi.js",
"src/worldMapUi.js",
"src/goalCard.js",
"src/questTracker.js",
"src/friendsUi.js",
"src/offlineStatus.js",
"src/questUi.js",
"src/cutscene.js",
"src/logUi.js",
"src/systems/skills.js",
"src/systems/combat.js",
"src/systems/guard.js",
"src/systems/cooking.js",
"src/systems/run.js",
"src/systems/gear.js",
"src/systems/forest.js",
"src/systems/hills.js",
"src/systems/world.js",
"src/systems/worldmap.js",
"src/systems/siderooms.js",
"src/systems/raid.js",
"src/systems/quests.js",
"src/systems/paperwork.js",
"src/systems/friends.js",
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
"src/systems/sawmill.js",
"src/systems/mining.js",
"src/systems/smithing.js",
"src/systems/rooms.js",
"src/systems/comfort.js",
"src/systems/homes.js",
"src/systems/repairs.js",
"src/systems/cosmetics.js",
"src/systems/facts.js",
"src/systems/rizz.js",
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
"assets/music/castle.mp4",
"assets/music/deepwoods.mp4",
"assets/music/docks.mp4",
"assets/music/dragon.mp4",
"assets/music/edge.mp4",
"assets/music/ending.mp4",
"assets/music/farisle.mp4",
"assets/music/ficave.mp4",
"assets/music/highsnows.mp4",
"assets/music/hillroad.mp4",
"assets/music/home.mp4",
"assets/music/lamprock.mp4",
"assets/music/ledgerwick.mp4",
"assets/music/marsh.mp4",
"assets/music/quarry.mp4",
"assets/music/raid.mp4",
"assets/music/ridge.mp4",
"assets/music/ruins.mp4",
"assets/music/threescales.mp4",
"assets/music/title.mp4",
"assets/music/tollroad.mp4",
"assets/music/village.mp4",
"assets/music/village2.mp4",
"manifest.webmanifest",
"assets/icons/icon-180.png",
"assets/icons/icon-192.png",
"assets/icons/icon-512.png"
];
const SIZES = [13236, 13236, 2663, 1181917, 105983, 418565, 15746487, 15746243, 1268121, 7683599, 27339, 7483, 4303, 85500, 84596, 7461, 15339, 16498, 3084, 20254, 10369, 2862, 4264, 3071, 28256, 16197, 3260, 3709, 2773, 16844, 15398, 2781, 4171, 6669, 4594, 6350, 4418, 3764, 3643, 4539, 4468, 5747, 4621, 5455, 3031, 2916, 2204, 3707, 3398, 3019, 32092, 1949, 42759, 14850, 158033, 13095, 1790, 8376, 4556, 20528, 2405, 3909, 4952, 1148, 1279, 1069, 10427, 9021, 9208, 8709, 13400, 3779, 3995, 10806, 19014, 19994, 1238, 5025, 4766, 3975, 25063, 965, 3433, 32409, 6579, 2742, 34496, 17335, 21367, 17331, 3520, 9814, 17105, 3436, 11713, 5764, 4310, 11493, 3583, 4019, 6097, 6643, 4460, 8092, 18396, 7351, 23152, 2174, 3712, 3739, 2772, 13031, 10316, 6345, 3885, 6116, 2074, 12062, 13836, 10459, 18892, 3665, 12519, 9413, 6564, 8752, 36309, 8995, 13125, 11794, 27650, 6356, 7668, 3670, 7008, 4525, 14541, 2284, 11842, 4865, 3533, 2799, 3075, 4835, 3756, 3041, 6404, 13327, 4574, 5660, 12065, 3499, 1833, 2368, 5362, 11467, 8395, 1939, 3398, 3301, 14097, 20584, 1828, 10744, 13896, 123449, 59556, 6172, 46992, 31025, 67468, 30958, 8267, 4547, 17560, 32387, 51356, 68772, 19652, 22645, 6530, 11009, 15129, 3082, 1533405, 1901743, 1649397, 2139383, 2003001, 2097268, 1885065, 2719346, 1325634, 907779, 2619507, 1852871, 1340033, 2631220, 1445626, 3669878, 1957976, 2387616, 1910732, 1285434, 1604771, 1570281, 2868926, 943166, 1865679, 2524036, 2249821, 464, 7337, 8100, 32754];
const CACHE = 'foopville-' + VERSION;

// Tell every open page of the game how the saving is going: { state: 'saving' | 'saved', pct, update }
async function tell(msg) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage({ offline: true, ...msg });
}

// Save every file, a few at a time. If any one fails (the internet drops), this version isn't used and the old copy stays.
async function saveAll() {
  const update = (await caches.keys()).some(k => k.startsWith('foopville-') && k !== CACHE);   // an older copy exists: this is a new version
  const c = await caches.open(CACHE), total = SIZES.reduce((a, b) => a + b, 0) || 1;
  let done = 0, next = 0, lastPct = -1;
  const worker = async () => {
    while (next < FILES.length) {
      const i = next++, res = await fetch(new Request(FILES[i], { cache: 'reload' }));
      if (!res.ok) throw new Error('offline: could not save ' + FILES[i]);
      await c.put(FILES[i], res);
      done += SIZES[i] || 0;
      const pct = Math.min(99, Math.floor(done * 100 / total));
      if (pct !== lastPct) { lastPct = pct; tell({ state: 'saving', pct, update }); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  tell({ state: 'saved', pct: 100, update });
}
self.addEventListener('install', event => { event.waitUntil(saveAll().catch(async err => { await caches.delete(CACHE); throw err; })); });   // cut off: throw the half copy away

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
