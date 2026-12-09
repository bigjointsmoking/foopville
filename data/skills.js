// ============================================================
// SKILLS — every skill in the game shares one XP curve.
// To add a new skill later (Magic...), add one entry to `skills`.
// XP curve (RuneScape-style; v0.41 Jesus: 2.5x slower, ~50 hours to max a skill):
//   XP from level N to N+1 = round(xpBase x 2^(N / xpDoubleEvery) - xpBase x xpOffset)
//   Each level costs ~9% more than the last (doubles every 8 levels), so level 42 is about
//   half the XP of level 50. Totals: Lv 10 = 1,315 · Lv 20 = 6,860 · Lv 30 = 22,391 · Lv 42 = 74,711 · Lv 50 = 157,442.
//
// Each skill has:
//   order (where it sits in lists), built (false = listed, but "Not in the game yet"),
//   combat (true = counts toward your combat level)
//   name, emoji, color (for its XP bar and pop-ups)
//   everyLevel: what you get from EVERY level (shown in the skill guide)
//   guide():    the list of special unlocks, as [{ level, text }].
//               It reads the other data files, so changing (say) when Boil unlocks
//               in data/cooking.js updates the guide by itself.
// ============================================================
window.FUP = window.FUP || {};

FUP.skillData = {
  maxLevel: 69,   // v1.75 (Jesus 2026-12-08, plans/LEVELS_1.md): was 50. The XP curve is unchanged.
  xpBase: 200,   // was 80 (v0.38)
  xpDoubleEvery: 8,
  xpOffset: 0.85,

  // How the XP pop-ups and the level-up banner behave
  display: {
    popSeconds: 1.4,      // how long a "+12 XP" pop-up floats
    levelUpTapAfter: 0.6, // (v1.62) the LEVEL UP screen stays until tapped; taps count this many seconds after the number lands
  },

  skills: {
    cooking: {
      order: 5, built: true,
      name: 'Cooking', emoji: '🍳', color: FUP.look.num('y2'),
      everyLevel: () => `Every level: you burn recipes less (never at recipe level +${FUP.cookingData.stopBurnAfter}). A dish's stars come from its recipe.`,
      guide: () => {
        const d = FUP.cookingData, out = [];
        const start = Object.values(d.methods).filter(m => m.unlock <= 1).map(m => `${m.emoji} ${m.name}`).join(' and ');
        out.push({ level: 1, text: `Cook with ${start}, ${d.slotsByLevel[0].slots} ingredients at a time` });
        for (const m of Object.values(d.methods)) if (m.unlock > 1) out.push({ level: m.unlock, text: `New cooking method: ${m.emoji} ${m.name}` });
        for (const s of d.slotsByLevel) if (s.level > 1) out.push({ level: s.level, text: `Cook with ${s.slots} ingredients at once` });
        // Every recipe, named (secret ones stay ??? until you discover them)
        for (const r of FUP.recipeData.list) {
          const seen = FUP.cooking.isVisible(r);
          out.push({ level: r.level, text: seen ? `📜 Recipe: ${r.name}` : '🔮 Secret recipe: ??? (find it by experimenting)' });
        }
        return out.sort((a, b) => a.level - b.level);
      },
    },
    melee: {
      order: 1, built: true, combat: true,
      name: 'Melee', emoji: '⚔️', color: FUP.look.num('r3'),
      everyLevel: () => {
        const p = FUP.balance.playerStats;
        return `Every level: +${p.hpPerLvl} max HP, +${p.atkPerLvl} ATK, +${p.defPerLvl} DEF (from your next fight).`;
      },
      guide: () => {
        const out = FUP.balance.limitBreaks.map(l => ({ level: l.level, text: `⚡ Limit Break: ${l.name} (${l.desc})` }));
        // Weapon skills (data/weapons.js), in the fight's Skills menu
        for (const sk of FUP.weapons[FUP.run.weapon].skills || []) out.push({ level: sk.level, text: `🗡️ Skill: ${sk.name} (${sk.desc})` });
        for (const p of FUP.unlockData.perks.melee) out.push({ level: p.level, text: `⭐ ${p.name}: ${p.text}` });
        // Gear you can wear (`req` in data/gear.js). You can buy it earlier.
        for (const it of Object.values(FUP.gearData.items)) {
          const lv = it.req && it.req.skills && it.req.skills.melee;
          if (!lv) continue;
          out.push({ level: lv, text: `🗡️ Wear the ${it.names ? it.names[FUP.run.weapon] : it.name} (+${it.stats.atk} ATK)` });
        }
        return out;
      },
    },
    gardening: {
      order: 6, built: true,
      name: 'Gardening', emoji: '🌱', color: FUP.look.num('g4'),
      everyLevel: () => `Every level: crops grow ${Math.round(FUP.gardenData.fasterPerLevel * 100)}% faster (up to ${Math.round((1 - FUP.gardenData.minGrowShare) * 100)}% faster).`,
      guide: () => {
        const G = FUP.gardenData, out = [];
        for (const [id, c] of Object.entries(G.crops)) out.push({ level: c.level, text: `Grow ${FUP.ingredients[id].emoji} ${FUP.ingredients[id].name}` });
        for (let lv = G.bonusYieldEvery; lv <= Math.min(FUP.skillData.maxLevel, G.bonusYieldTop || 99); lv += G.bonusYieldEvery) {
          out.push({ level: lv, text: `Harvests give up to ${G.yieldMax + lv / G.bonusYieldEvery} (was ${G.yieldMax + lv / G.bonusYieldEvery - 1})` });
        }
        for (const p of FUP.unlockData.perks.gardening) out.push({ level: p.level, text: `⭐ ${p.name}: ${p.text}` });
        // Farm things that need Gardening (data/place.js): helpers from the Carpenter, saplings from Pip (v0.95)
        for (const it of Object.values(FUP.placeData.items)) {
          const lv = it.req && it.req.skills && it.req.skills.gardening;
          if (!lv) continue;
          const tr = it.tree && G.trees && G.trees[it.tree], fruit = tr && FUP.ingredients[tr.fruit];
          out.push({ level: lv, text: tr ? `${it.emoji} Plant a ${it.name} (sapling from Pip): ${fruit ? fruit.emoji + ' ' + fruit.name + 's' : 'fruit'} every ${Math.round(tr.fruitSeconds / 3600)} h`
            : `${it.emoji} Build: ${it.name} (Carpenter)` });
        }
        // Giant crops (F-D): a 3x3 square of one crop can merge into one huge one
        if (G.giant) {
          const lv = Math.min(...G.giant.crops.map(id => (G.crops[id] || {}).level || 1));
          out.push({ level: lv, text: `🎃 Giant crops: fill a 3x3 square with one crop (${G.giant.crops.map(id => FUP.ingredients[id].emoji).join('')}) for a ${Math.round(G.giant.chance * 100)}% chance it grows into one giant worth ${G.giant.worth}` });
        }
        return out;
      },
    },
    rizz: {
      order: 4, built: true,
      name: 'Rizz', emoji: '😎', color: FUP.look.num('p2'),
      everyLevel: () => {
        const v = FUP.villageData;
        return `Every level: +${Math.round(FUP.balance.rizzPerLevel * 100)}% to Charm and Roast, +${Math.round(v.haggle.perLevel * 100)}% to haggle, ${Math.round(v.rizzDiscountPerLevel * 100)}% better shop prices (up to ${Math.round(v.rizzDiscountMax * 100)}%).`;
      },
      guide: () => {
        const v = FUP.villageData;
        const capLevel = Math.ceil(v.rizzDiscountMax / v.rizzDiscountPerLevel);
        const U = FUP.unlockData, M = U.rizzMoves, pct = x => Math.round(x * 100) + '%';
        const out = [
          { level: 1, text: '💕 Charm (enemy leaves, you get its full XP as Rizz XP and its loot) and 🔥 Roast (enemy ATK down)' },
          { level: 1, text: `💛 Talking to villagers (+${FUP.friendData ? FUP.friendData.rizzXp.talk : 5} a day each) and gifts train Rizz` },
          { level: capLevel, text: `Best shop prices: ${pct(v.rizzDiscountMax)} off` },
          { level: M.sweetTalk.level, text: `${M.sweetTalk.emoji} ${M.sweetTalk.name}: an enemy gives you one of its things` },
          { level: M.hype.level, text: `${M.hype.emoji} ${M.hype.name}: your ATK +${pct(M.hype.atkMult - 1)} for ${M.hype.turns} turns` },
          // (v1.78, plans/RIZZ_R1.md) the new tricks and Talk Past
          { level: M.heckle.level, text: `${M.heckle.emoji} ${M.heckle.name}: an enemy's DEF -${pct(1 - M.heckle.defMult)} for ${M.heckle.turns} turns (works on bosses)` },
          { level: M.holdThought.level, text: `${M.holdThought.emoji} ${M.holdThought.name}: use it while a boss winds up a big move and it loses that turn (once a fight)` },
          { level: M.distract.level, text: `${M.distract.emoji} ${M.distract.name}: the enemy's next attack misses ${pct(M.distract.missChance)} of the time (bosses: once a fight)` },
          { level: U.favours.level, text: `🤝 Favours: once a day, ask a friend (${U.favours.hearts}+ heart) for their favour (💛 Friends page)` },   // (v1.81, plans/RIZZ_R2.md)
          { level: U.townDealsRizz, text: '🏷️ Town deals: Mrs. Pennywise in Ledgerwick shows 2 more items' },
          { level: U.talkPast.level, text: '😎 Talk Past: walk past a map enemy without a fight (your Rizz must be at least the place\'s level)' },
          { level: M.charmMiniBoss.level, text: '💕 Charm works on mini-bosses (not real bosses)' },
          { level: v.riddleHalfPriceRizz, text: "👨‍🍳 Chef Marrowbone's riddles are half price" },
        ];
        // Hooded Hank's secret item shows here once Hank exists (Forest side rooms, 18.6 step 5)
        if (U.hankBuilt) out.push({ level: U.hankSecretItemRizz, text: '🧥 Hooded Hank shows you a secret extra item' });
        for (const t of FUP.forestData.toll.payByRizz) if (t.level > 1) out.push({ level: t.level, text: t.pay ? `🧌 Goblin toll drops to ${pct(t.pay)}` : '⭐ Living Legend: the goblin toll is free' });
        U.secretLevels.forEach((lv, i) => out.push({ level: lv, text: `😎 Villagers tell you secret ${i + 1} (tips, gifts, discounts), or at ${U.secretHearts[i]} heart${U.secretHearts[i] > 1 ? 's' : ''} with them` }));
        for (const p of U.perks.rizz) out.push({ level: p.level, text: `⭐ ${p.name}: ${p.text}` });
        return out;
      },
    },
  },
};

// ---------- Skills that are listed but have little or nothing to do yet ----------
// Their special unlocks are just their perks in data/unlocks.js (none yet).
(() => {
  const perkGuide = id => () => ((FUP.unlockData.perks || {})[id] || []).map(p => ({ level: p.level, text: '\u2b50 ' + p.name + ': ' + p.text }));
  const soon = (id, what) => () => [{ level: 1, text: `Coming soon: ${what}` }, ...perkGuide(id)()];
  const N = k => FUP.look.num(k), S = FUP.skillData.skills, notYet = 'Not in the game yet.';
  // Ranged (v1.01): slingshots from the Blacksmith, ranged skills, perks (data/ranged.js, data/gear.js sling_*)
  S.ranged   = { order: 2,  built: true, combat: true, name: 'Ranged',   emoji: '🎯', color: N('x'),  everyLevel: () => `Every level: +${FUP.rangedData.atkPerLvl} Ranged ATK.`, guide: () => [
      ...Object.entries(FUP.gearData.items).filter(([k, d]) => d.slot === 'ranged' && !d.staff).map(([k, d]) => ({ level: (d.req && d.req.skills && d.req.skills.ranged) || 1, text: `${d.emoji} Wear: ${d.name} (+${d.stats.ratk} Ranged ATK, the Blacksmith)` })),
      ...FUP.rangedData.skills.map(k => ({ level: k.level, text: `🎯 Skill: ${k.name}: ${k.desc}` })),
      ...perkGuide('ranged')(),
    ] };
  // Magic (v1.51, data/magic.js): unlocks in Main Quest 5 (fact magic:learned); the staff from the Blacksmith; spells under ✨ Cast
  S.magic    = { order: 3, get built() { return !!(FUP.facts && FUP.magicData && FUP.facts.has(FUP.magicData.fact)); }, combat: true, name: 'Magic', emoji: '✨', color: N('p1'),
    everyLevel: () => FUP.magicData ? `Every level: +${FUP.magicData.atkPerLvl} Magic ATK.` : notYet, guide: () => !FUP.magicData ? perkGuide('magic')() : [
      { level: 1, text: '🪄 Wear: The Elders\' Staff (its own staff slot)' },
      ...FUP.magicData.spells.map(s => ({ level: s.level, text: `${s.emoji} Spell: ${s.name}: ${s.desc} (${s.focus} Focus)` })),
      ...perkGuide('magic')(),
    ] };
  S.fishing  = { order: 7,  built: true,  name: 'Fishing',  emoji: '🎣', color: N('b3'), everyLevel: () => 'Every level: the catch bar gets a little bigger.', guide: () => {
      const out = [];
      for (const [sid, s] of Object.entries(FUP.fishData.spots)) for (const id of Object.keys(s.fish)) {
        out.push({ level: FUP.fishData.fish[id].level, text: `${FUP.ingredients[id].emoji} Catch: ${FUP.ingredients[id].name} (${s.name})` });
      }
      return [...out, ...perkGuide('fishing')()];
    } };
  S.building = { order: 8,  built: true,  name: 'Building', emoji: '🔨', color: N('w4'), everyLevel: () => 'Every level: closer to bigger things to build. XP comes from sawing planks and from buying things to build.',
    guide: () => {
      const out = [{ level: 1, text: `🪚 Saw ${FUP.placeData.plankBark} Bark into a Plank at the sawhorse (next to the Carpenter)` }];
      for (const it of Object.values(FUP.placeData.items).filter(x => !x.noShop && x.source !== 'market')) out.push({ level: (it.req && it.req.skills && it.req.skills.building) || 1, text: `${it.emoji} Build: ${it.name}` });
      for (const t of FUP.stallData.tiers) if (t.req) out.push({ level: t.req.skills.building, text: `🏪 Stall upgrade: ${t.name} (${t.blurb})` });
      if (FUP.sawmillData) for (const t of FUP.sawmillData.tiers) if (t.req) out.push({ level: t.req.skills.building, text: `🪚 Sawmill upgrade: ${t.blurb}` });   // (v1.69)
      if (FUP.roomData) for (const id of FUP.roomData.order) { const r = FUP.roomData.rooms[id]; out.push({ level: r.level, text: `🚪 Room: ${r.name} (${r.blurb})` }); }   // (v1.70)
      if (FUP.homeFixData) for (const id of FUP.homeFixData.order) { const h = FUP.homeFixData.homes[id]; out.push({ level: h.level, text: `🏠 Fix ${h.name} (Restoration Board)` }); }   // (v1.70)
      return [...out, ...perkGuide('building')()];
    } };
  // (v1.80, plans/CAVES_SMITHING.md) Mining + Smithing: the Grumble Caves under the Old Quarry, the Blacksmith's annex
  S.mining   = { order: 9,  built: true, name: 'Mining',   emoji: '⛏️', color: N('s2'), everyLevel: () => 'Every level: closer to the next ore. XP from every rock you break in the Grumble Caves (under the Old Quarry, once the old mine shaft is fixed).',
    guide: () => !FUP.mineData ? perkGuide('mining')() : [
      ...Object.entries(FUP.mineData.rocks).map(([id, r]) => ({ level: r.level, text: `${FUP.ingredients[id].emoji} Mine: ${r.name} (${FUP.ingredients[id].name}, ${r.xp} XP)` })),
      { level: 1, text: `💎 Any rock: a small chance of a Rough Gem` },
      ...perkGuide('mining')(),
    ] };
  S.smithing = { order: 10, built: true, name: 'Smithing', emoji: '⚒️', color: N('r2'), everyLevel: () => 'Every level: closer to the next thing you can make. XP from smelting bars and hammering things at the forge (the Blacksmith\'s annex, or your Home Forge).',
    guide: () => {
      if (!FUP.smithData || !FUP.forge) return [];   // (tests that load only part of the game)
      const D = FUP.smithData, out = Object.entries(D.bars).map(([id, b]) => ({ level: b.level, text: `🔥 Smelt: ${FUP.salvageData.materials[id].name}` }));
      const seen = new Set();
      for (const r of D.recipes) {
        const L = FUP.forge.label(r), k = r.tab + ':' + r.level + ':' + (r.kind === 'gear' && r.gear.startsWith('smith_') && /_(head|body|legs)_/.test(r.gear) ? 'armour' : r.id);
        if (seen.has(k)) continue; seen.add(k);
        out.push({ level: r.level, text: k.endsWith(':armour') ? `⚒️ Make: ${L.name.split(' ')[0]} armour (head, body, legs; Sturdy, Light, Dapper)` : `⚒️ Make: ${L.name}` });
      }
      out.push({ level: FUP.roomData.rooms.forge.level, text: '🚪 Build a Home Forge room (Planksworth)' });
      return out;
    } };
  FUP.skillData.notBuiltText = notYet;
})();
