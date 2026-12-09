// ============================================================
// BATTLE SCREEN — Active Time Battle, one or more enemies.
// Time never stops: every gauge fills every frame, even while you pick.
// Tap an enemy to target it. The boss (Mushroom Guardian) has phases,
// summons minions, poisons you, takes your coins and casts Fever Dream.
// Start it with: this.scene.start('Battle', { enemies: ['guardian'] })
//            or: this.scene.start('Battle', { enemy: 'squirrel' })
// ============================================================

// Where enemies stand. (x, y) is the centre of the enemy.
const BATTLE_SLOTS = {
  normal: [[650, 285], [510, 335], [810, 335], [540, 205], [800, 205]],
  boss: [660, 290],
  minions: [[505, 340], [830, 345], [520, 200], [835, 205]],
  fever: [[640, 290], [460, 275], [790, 270]], // the real Guardian and 2 fakes get shuffled into these
};

class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) {
    this.weaponKey = FUP.run.weapon;
    this.enemyKeys = data.enemies || [data.enemy || 'squirrel'];
    this.startEnraged = !!data.enraged;   // the Moss Goblin, after you refused his toll
  }

  create() {
    const C = FUP.combat;
    this.weapon = FUP.weapons[this.weaponKey];
    this.player = C.makePlayer(FUP.skills.level('melee'), this.weapon);
    FUP.guard.reset(this.player);   // (v1.67) the timed guard: src/systems/guard.js
    this.guardedSinceAttack = false;   // the Hedgehog's spikes skip you if you guarded since your last attack
    this.helpCalled = false;   // (v1.68) CALLS FOR HELP: once per fight
    this.practice = !!(FUP.run.battle && FUP.run.battle.practice);   // (v1.70) a Drill Yard practice fight: can't die, no loot, a share of the XP
    this.movedIn = [];   // (v1.70) animals fed their favourite dish that move onto your plot (Freeloaders)
    this.player.hp = FUP.run.currentHp(); // you bring your wounds with you
    // The Limit bar carries between fights too (Jesus, 2026-11-10). Battle Hunger's 10 is the minimum.
    this.player.limit = Math.min(FUP.balance.limitMax, Math.max(this.player.limit, FUP.run.limit || 0));
    this.player.resists = [];             // from eaten dishes: [{ element, reduction, turns }]
    this.player.poison = 0;               // poison stacks
    this.player.burn = 0;                 // (v1.80) burning turns left (a Coal Golem's hits)
    this.player.dim = 0;                  // (v1.80) Lamp Moth dims (ATK down, stacking)
    this.satchel = FUP.run.satchel;       // the dishes you cooked. Eaten/thrown/stolen ones are gone.
    this.player.focus = 0;                // Focus: skills cost it (v0.41, BattleSkills.js). Starts every fight at 0.
    this.frozenFor = 0;                   // "hit stop": the fight freezes for a moment on big hits
    this.deductMult = 1;                  // the Mold Accountant's audit halves this action
    this.lastAction = null;               // 'attack' | 'skill' | 'throw' | 'eat' | 'rizz' | 'defend' ...
    this.banned = {};                     // Phase D: actions blacked out (the Archivist's Redact, the Notary's motions): { cat: your turns left }
    this.inked = 0;                       // Phase D: the Ink Slime's splash: your hits can miss for this many of your turns
    this.inkMiss = 0;
    this.sliding = false;                 // the Exit Chute button was pressed (reset: this screen is reused)
    this.storeChoice = false;             // (v1.43) the iron door is offered (Main Quest 1)
    this.approvalUsed = false;           // Stamp of Approval (the Notary's chase drop): the first hit on you each fight is blocked
    if ((this.player.effects || []).includes('bookmark')) this.player.focus = FUP.gearData.effects.bookmark.focus;   // the Archivist's chase drop
    // Phaser reuses this screen for every fight, so everything per-fight starts fresh here.
    // (v0.41 bug: lastEnemyAct carried over, so enemies waited until the new fight caught up with the old one's time.)
    this.lastEnemyAct = -99;              // when an enemy last acted (enemies take turns, balance.enemyTurnGap)
    this.usedUnbreakable = false;         // Unbreakable perk: once per fight
    this.bannersUp = 0;                   // big-moment banners on screen
    this.afterTarget = null;              // the action waiting for you to pick a target

    this.enemies = [];
    this.killed = [];
    this.charmed = [];
    this.meleeXp = 0;       // XP earned so far this fight (given the moment each enemy goes down)
    this.rizzXp = 0;
    this.rangedXp = 0;      // v1.01: shots' share of each enemy's XP
    this.magicXp = 0;       // (v1.51) spells' share
    this.shotYet = false;   // Opening Shot perk: the first shot each fight
    this.saidShoot = false;
    this.saidBack = false;  // the back-row hint (once a fight)
    this.saidShell = false; // (v1.19) the Rubble Crab's 'shell too tough' hint (once a fight)
    this.marked = 0;        // (v1.22) Old Carrow's mark on you (0 = none; counts his hits since)
    this.latched = null;    // (v1.29) a Frost Wolverine hanging on to you
    this.saidHidden = false; // (v1.31) Old Whitepaw's 'not there' hint (once a fight)
    this.saidGate = false; this.saidStone = false;   // (v1.22) Gurrow's gate / Brannock's stone hints (once a fight)
    this.sweetGifts = [];   // what Sweet Talk got you this fight (for the results screen)
    this.holdUsed = false;          // (v1.78) Hold That Thought: once a fight
    this.distractBossUsed = false;  // (v1.78) Distract on a boss: once a fight
    this.rizzTried = false;         // (v1.78) Opening Line: the first Rizz move each fight can't fail
    this.startLevels = { melee: FUP.skills.level('melee'), rizz: FUP.skills.level('rizz'), ranged: FUP.skills.level('ranged'), magic: FUP.skills.level('magic') };
    FUP.progressUi.attach(this);
    FUP.progressUi.hold(this);   // (v1.62, Jesus) level-ups wait until the fight is over
    this.questNews = [];    // quests finished during this fight
    this.targetIdx = 0;
    this.fever = 0;         // player turns left in a Fever Dream
    this.over = false;
    this.elapsed = 0;
    this.readyFor = 0;
    this.nagged = false;
    this.saidLowHp = false;
    this.saidPoison = false;
    this.buttons = [];
    this.menuMode = 'main';
    this.startCount = this.enemyKeys.length;   // how many enemies the fight began with (the Mosquito Intern's Overtime)
    this.isBossFight = this.enemyKeys.some(k => FUP.enemies[k].boss);
    this.isMiniBoss = this.enemyKeys.some(k => FUP.enemies[k].miniBoss);   // the Pigeon Godfather
    const rb = FUP.run.battle || {};
    this.inRaid = !!(FUP.run.forest && FUP.run.forest.raid);   // the Old Storehouse (RaidScene.js)
    this.noFleeTurns = rb.noFleeTurns || 0;                     // a raid ambush: no running on your first turn

    this.drawBackground();
    this.drawPlayer();
    this.drawHud();
    this.setupAlly(rb);   // v1.12: someone standing with you (The Inspector's Assayer)
    this.enemyKeys.forEach(k => this.spawnEnemy(k));
    // Refused the toll (or haggled badly): he starts the fight Enraged (blueprint 18.2)
    if (this.startEnraged) for (const e of this.enemies) {
      FUP.combat.addBuff(e, 'atk', 1 + FUP.balance.enrageAtkBonus, FUP.balance.enrageTurns, 'Enraged');
    }
    this.surprise(rb);   // how the fight started (v0.94): a sneak attack, an ambush, a caught runner, a refused waiver
    this.setMenu('main');
    const first = this.enemyKeys[0];
    const bossSay = (this.enemyKeys.map(k => FUP.enemies[k]).find(d => d.boss) || {}).say || {};   // the Senior Partner has his own lines (v0.93)
    const ownSay = (FUP.enemies[first].say || {}).start;   // v1.12: a non-boss with its own opening line (the Ash-Grey Wolf)
    if (ownSay && !this.isBossFight) this.say(ownSay); else
    this.say(this.isBossFight ? (bossSay.start || 'bossStart') : this.isMiniBoss ? 'godfatherStart' : rb.tutorial ? 'dummyStart' : first === 'pigeon' ? 'pigeonStart' : rb.ambush ? 'raidAmbushStart' : first === 'sporeBouncer' ? 'bouncerStart'
      : FUP.families.of(first) ? 'fam_' + FUP.families.of(first).id + '_start' : 'start', { enemy: FUP.enemies[first].name });   // (v1.68) its family's opening line
    if (!rb.lesson && !rb.tutorial) this.time.delayedCall(2400, () => { const k = !this.over && FUP.magic && FUP.magic.vessaLine('fight'); if (k) this.say(k); });   // (v1.60) her line, your first fight after the ending (with Vessa's Staff)
    if (this.practice && FUP.run.battle.tips) this.time.delayedCall(1600, () => { if (!this.over) this.say('bruiseTip', { enemy: (this.enemies[0] || {}).name }); });   // (v1.70) Painted Targets: Sergeant Bruise shouts a tip
    // Spored in a raid hazard room: you start this fight with that many Poison stacks
    const R = this.inRaid && FUP.run.forest.raid;
    if (R && R.spored) {
      this.player.poison = Math.min(FUP.balance.poisonMaxStacks, R.spored);
      R.spored = 0;
      this.time.delayedCall(900, () => { if (!this.over) this.say('sporedStart', { item: this.player.poison }); });
    }
    const own = this.enemyKeys.map(k => FUP.enemies[k]).find(d => d.music);   // (v1.63) a fight with its own song (her fight)
    FUP.audio.music(own ? own.music : this.isBossFight || this.isMiniBoss ? 'boss' : 'battle');
    FUP.audio.ambience(null);   // (v1.63) the fight's music alone
    const roar = this.enemyKeys.map(k => FUP.enemies[k]).find(d => d.startSfx);   // (v1.63) her roar as her fight starts
    if (roar) this.time.delayedCall(500, () => FUP.audio.sfx(roar.startSfx));
    if (this.player.hp < this.player.maxHp * 0.3) { this.saidLowHp = true; this.say('startWounded'); }
    this.lesson = null;                   // Orientation Isle's combat lesson (BattleLesson.js)
    if (rb.lesson) this.startLesson();
  }

  // ---------- How the fight started (v0.94, data/forest.js encounters) ----------
  surprise(rb) {
    const real = this.liveReal(), first = real[0];
    this._slingOpen = !!(rb.sling && first);
    if (rb.sling && first && (rb.surprise === 'sneak' || rb.surprise === 'caught')) {   // (v1.73) a map shot: it takes one shot's damage first
      const id = rb.sling;
      this.time.delayedCall(250, () => { if (!this.over && !first.gone && FUP.rangedData.ammo[id]) this.shootAt(first, id, 1); });
    }
    rb.sling = null;
    if (rb.surprise === 'sneak' && first) {   // it was napping: empty turn bars, and you get a free hit
      for (const e of real) e.gauge = Math.min(e.gauge, -40);
      this.time.delayedCall(rb.surprise === 'sneak' && this._slingOpen ? 900 : 500, () => { if (this.over || first.gone) return; this.bigMoment('SNEAK ATTACK!', FUP.ui.colors.good); this.lunge(this.playerSprite, 1); this.hitEnemy(first, 1.0, 0, false, { kind: 'counter' }); });
    }
    if (rb.surprise === 'ambush') {   // it jumped out: they go first, and no running on your first turn
      for (const e of real) e.gauge = 100 - real.indexOf(e) * 5;
      this.noFleeTurns = Math.max(this.noFleeTurns, 1);
      this.time.delayedCall(200, () => { if (!this.over) this.bigMoment('AMBUSH!', FUP.ui.colors.bad); });
    }
    if (rb.surprise === 'caught' && first) {   // you caught the Debt Runner: stunned, and double coins
      first.gauge = -60; first.coins = Math.round((first.coins || 0) * FUP.forestData.encounters.runner.coinMult);
      this.time.delayedCall(300, () => { if (!this.over && !first.gone) { this.popup(first.view, 'STUNNED', 'info', -40); this.bigMoment('CAUGHT HIM!', FUP.ui.colors.good); } });
    }
    if (rb.sustained) {   // you refused the Paralegal Newt's waiver: his allies start Sustained
      const newt = real.find(e => e.key === 'paralegalNewt'), m = newt && newt.moves.find(x => x.type === 'allyBuff');
      if (m) for (const e of real) if (e !== newt) FUP.combat.addBuff(e, m.stat, m.mult, m.turns, m.label, true);
    }
  }

  // ---------- Runs every frame ----------
  update(time, delta) {
    if (this.over) return;
    const dt = Math.min(delta, 100) / 1000;
    const C = FUP.combat, p = this.player;
    if (this.lesson) { this.refreshHud(); return; }   // the combat lesson stops time (BattleLesson.js)
    if (this.offerCard) { this.refreshHud(); return; }   // the Senior Partner's settlement offer stops time (BattleSkills.js)
    this.elapsed += dt;
    if (FUP.run.forest) FUP.run.forest.time += dt; // the run timer keeps going in fights
    if (this.feverFx) this.feverFx.hue(this.elapsed * 140);
    if (this.frozenFor > 0) { this.frozenFor -= dt; this.refreshHud(); return; }   // big hit: a moment of stillness
    FUP.guard.tick(p, this.elapsed);   // (v1.67) the guard drops after half a second

    if (p.gauge < 100) {
      p.gauge = Math.min(100, p.gauge + C.turnFill(p) * dt);
      if (p.gauge >= 100) this.onPlayerReady();
    } else {
      this.readyFor += dt;
      if (!this.nagged && this.readyFor > FUP.balance.hesitateSeconds) { this.nagged = true; this.say('hesitate'); }
    }

    // Every real enemy's gauge keeps filling no matter what you're doing.
    // Enemies take turns: never two within balance.enemyTurnGap seconds of each other (v0.41)
    for (const e of this.enemies.slice()) {
      if (this.over) break;
      if (e.gone || e.fake) continue;
      // (v1.67) Winding up a big move: the hit lands when the wind-up is over (pushed back = it's called off)
      if (e.windUntil) {
        if (e.gauge < 100) { this.endWindUp(e); continue; }
        if (this.elapsed >= e.windUntil) {
          this.endWindUp(e); this.lastEnemyAct = this.elapsed;
          if (this.feints(e)) { e.gauge = 0; this.say('feint', { enemy: e.name }); }   // (v1.68) the full wind-up, then no swing (same move next time)
          else this.enemyAct(e, true);
        }
        continue;
      }
      e.gauge = Math.min(100, e.gauge + C.turnFill(e) * dt);
      if (e.gauge >= 100 && !this.someoneWinding() && this.elapsed - (this.lastEnemyAct || -99) >= FUP.balance.enemyTurnGap) {
        this.lastEnemyAct = this.elapsed;
        if (FUP.guard.isBig(e.nextMove)) this.startWindUp(e);
        else this.enemyAct(e);
      }
    }
    if (!this.over) this.refreshHud();
  }

  // ---------- Who's still standing ----------
  live() { return this.enemies.filter(e => !e.gone); }
  liveReal() { return this.enemies.filter(e => !e.gone && !e.fake); }
  boss() { return this.enemies.find(e => e.boss && !e.fake && !e.gone); }
  target() {
    let t = this.enemies[this.targetIdx];
    if (!t || t.gone) {
      const next = this.live()[0];
      this.targetIdx = next ? this.enemies.indexOf(next) : 0;
      t = next;
    }
    return t;
  }
  setTarget(e) {
    if (e.gone || this.over) return;
    this.targetIdx = this.enemies.indexOf(e);
    if (this.menuMode === 'throw' || this.menuMode === 'rizz') this.setMenu(this.menuMode); // numbers depend on the target
    this.refreshHud();
  }

  // ---------- Drawing ----------
  drawBackground() {
    if (this.inRaid) { this.drawBasement(); return; }
    const L = FUP.look, BG = L.battleBg, W = this.scale.width;
    // (v1.65, Jesus) the place you're in, also for bosses (darker, below); a place without one of its own: the Forest Edge
    const place = FUP.run.forest ? (FUP.run.forest.area || 'edge') : ((FUP.world && FUP.world.state && FUP.world.state.region) || 'edge');
    const id = BG[place] && BG[place].sky ? place : 'edge', b = BG[id];
    this.add.image(0, 0, this.paintBackdrop(id, b, W)).setOrigin(0).setScale(2).setDepth(-20);
    const art = b.art && this.textures.exists(b.art) ? this.add.image(W / 2, 420, b.art).setOrigin(0.5, 1).setDepth(-17) : null;   // the painted scene
    if (art) art.setScale(Math.max(W / art.width, 1));

    // Clouds drifting across the sky (blocky, see-through)
    if (b.clouds) for (let i = 0; i < BG.cloudCount; i++) {
      const cy = 30 + i * 46, cw = 70 + i * 30, cl = this.add.container(Phaser.Math.Between(0, W), cy).setDepth(-19).setAlpha(BG.cloudAlpha);
      const col = L.num(BG.cloudColor);
      cl.add([this.add.rectangle(0, 0, cw, 12, col), this.add.rectangle(-cw * 0.15, -8, cw * 0.5, 10, col), this.add.rectangle(cw * 0.2, -6, cw * 0.35, 8, col)]);
      this.tweens.add({ targets: cl, x: cl.x + W * 0.5, duration: BG.cloudDriftMs * (1 + i * 0.4), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // Two rows of trees: a smaller row further back, a bigger row at the horizon
    const keys = art ? [] : b.trees.filter(k => this.textures.exists(k));   // (the painted scene has its own)
    const row = (y, scale, xs) => xs.forEach((x, i) => {
      if (!keys.length) return;
      const t = this.add.image(x, y, keys[i % keys.length]).setScale(FUP.ui.artScale(scale)).setOrigin(0.5, 1).setDepth(-18 + scale).setAlpha(BG.treeAlpha);
      if (i % 2) t.setFlipX(true);
    });
    row(262, 1.5, [30, 110, 200, 330, 450, 560, 680, 760, 870]);
    row(304, 2.6, [55, 160, 420, 520, 800, 885]);
    if (b.light) this.add.rectangle(0, 0, W, 420, L.num(b.light.color), b.light.alpha).setOrigin(0).setDepth(-10);
    if (this.isBossFight || this.isMiniBoss) {   // (v1.65) a boss: the same place, darker and more dramatic
      this.add.rectangle(0, 0, W, 420, L.num(BG.bossShade.color), BG.bossShade.alpha).setOrigin(0).setDepth(-10);
      this.add.rectangle(0, 0, W, 420, L.num(BG.bossTint.color), BG.bossTint.alpha).setOrigin(0).setDepth(-10).setBlendMode(Phaser.BlendModes.MULTIPLY);
    }
    this.add.ellipse(240, 350, 120, 20, L.num('k0'), 0.3);
  }

  // The still part of a battle backdrop, painted once in palette colours at half size:
  // sky bands, far hills, ground bands with tufts, dark grass along the front.
  paintBackdrop(id, b, W) {
    const key = 'battlebg_' + id;
    if (this.textures.exists(key)) return key;
    const L = FUP.look, w = W / 2, h = 210, rgb = k => FUP.forestGround.rgb(L.hex(k));
    const tex = this.textures.createCanvas(key, w, h), ctx = tex.getContext(), img = ctx.createImageData(w, h), d = img.data;
    const sky = b.sky.map(rgb), ground = b.ground.map(rgb), far = rgb(b.far), farTop = rgb(b.farTop), front = rgb(b.front);
    const bayer = FUP.forestGround.bayer, hash = (x, y) => FUP.forestGround.hash(x, y);
    const hill = x => 112 + Math.sin(x * 0.03) * 8 + Math.sin(x * 0.011 + 2) * 10 + Math.sin(x * 0.09) * 2;
    const H0 = 150;   // horizon (300 on screen)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dz = bayer[(y & 3) * 4 + (x & 3)] / 16;
      let c;
      if (y < H0) {
        const hy = hill(x);
        if (y >= hy) c = y < hy + 1 ? farTop : far;                                  // far hills
        else { const t = Math.min(sky.length - 1, Math.floor((y / H0) * sky.length + dz - 0.5)); c = sky[Math.max(0, t)]; }
      } else {
        const t = (y - H0) / (h - H0);
        c = ground[Math.min(ground.length - 1, Math.max(0, Math.floor(t * ground.length * 1.4 + dz - 0.5)))];
        if (y === H0) c = ground[1];
        if (hash(x, y) > 0.985) c = ground[0];                                      // little light blades
        if (y > h - 8 + Math.sin(x * 0.7) * 2 + (hash(x, 3) > 0.6 ? -3 : 0)) c = front;   // dark grass along the front
      }
      const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  }

  // Raid fights happen in the Old Storehouse: brick walls, a plank floor, pipes
  drawBasement() {
    const W = this.scale.width, C = FUP.raidData.colors, office = this.isBossFight;
    this.add.rectangle(0, 0, W, 420, office ? C.office : C.wall).setOrigin(0);
    const g = this.add.graphics();
    g.lineStyle(2, office ? C.wallLine : C.wallLine);
    for (let y = 20; y < 300; y += 24) {
      g.lineBetween(0, y, W, y);
      for (let x = (y / 24) % 2 ? 0 : 30; x < W; x += 60) g.lineBetween(x, y, x, y + 24);
    }
    g.fillStyle(C.pipeDark); g.fillRect(0, 60, W, 14);
    g.fillStyle(C.pipe); g.fillRect(0, 63, W, 6);
    if (office) { g.fillStyle(C.carpet); g.fillRect(300, 110, 120, 80); g.lineStyle(4, C.carpetEdge); g.strokeRect(300, 110, 120, 80); }  // his portrait
    this.add.rectangle(0, 300, W, 120, office ? C.carpet : C.floor).setOrigin(0);
    this.add.rectangle(0, 300, W, 6, C.wallTop).setOrigin(0);
    this.add.ellipse(240, 350, 120, 20, 0x000000, 0.3);
  }

  drawPlayer() {
    this.playerSprite = FUP.heroArt.make(this, 240, 290, 'battle', { scale: FUP.look.heroAnim.battleScale }).setDepth(300);   // the layered hero with the weapon in hand (A2)
    this.playerSprite.y = 352 - this.playerSprite.displayHeight / 2;   // feet on the shadow
    this.hat = FUP.cosmetics.attachHat(this, this.playerSprite, 'battle');   // your hat (G2)
    // The weapon is part of the hero picture now (A2); the old loose weapon picture only if the hero art is missing
    const up = FUP.run.equipped && FUP.run.equipped.weapon;
    this.weaponSprite = this.playerSprite.heroWeapon || FUP.ui.sprite(this, 292, 312, up ? FUP.gear.spriteKey(up) : this.weapon.sprite, this.weapon.emoji, 48).setDepth(301);
    this.guardIcon = this.add.text(178, 300, '🛡️', { fontSize: '40px' }).setOrigin(0.5).setVisible(false).setDepth(302);
    this.playerSprite.baseX = this.playerSprite.x;
    this.playerSprite.baseY = this.playerSprite.y;
  }

  // An enemy is a Container: picture, (hat), HP bar, turn bar, tell, name.
  // Moving the container moves all of it.
  spawnEnemy(key, opts = {}) {
    const ui = FUP.ui, c = ui.colors, data = FUP.enemies[key];
    const e = FUP.combat.makeEnemy(data);
    e.key = key;
    // Deeper Forest areas: tougher enemies, more XP and coins (area multiplier, data/forest.js)
    const rb = FUP.run.battle || {}, mult = rb.mult;
    // Raid enemies can be worth more than usual (Stray Shroom you meet, not the ones the boss calls)
    if (rb.raid) Object.assign(e, (FUP.raidData.raidEnemy || {})[key] || {});
    const own = e.boss || e.ownLevel;   // (v1.24) Gravel-Hand Dunn: his own level, not the area's
    if (mult && mult !== 1 && !own) {
      for (const k of ['maxHp', 'atk', 'def', 'xp']) if (e[k]) e[k] = Math.round(e[k] * (k === 'xp' && rb.xpMult ? rb.xpMult : mult));   // (v1.75) xpMult: a re-levelled place keeps its old XP
      e.hp = e.maxHp;
    }
    // Coins: each Forest area has its own coin multiplier (v0.40); the raid uses its normal one. x coinRate (v0.41)
    const cm = (own ? 1 : (rb.coinMult || mult || 1)) * FUP.balance.coinRate;
    if (e.coins) e.coins = Math.max(1, Math.round(e.coins * cm));
    // Enemies scale with you: +HP/ATK for every Melee level you are above the area's level (v0.41)
    const ES = FUP.balance.enemyScale, above = FUP.skills.level('melee') - (own ? (e.level || 15) : (rb.areaLevel || 1));
    if (above > 0) {
      const k = 1 + Math.min(ES.max, ES.perLevel * above);
      e.maxHp = Math.round(e.maxHp * k); e.hp = e.maxHp; e.atk = e.atk * k;
    }
    e.fake = !!opts.fake;
    e.gone = false;
    e.movesDone = 0;
    // Pigeon Diplomacy (the Godfather's chase pin): pigeons start at half ATK. Not the Godfather.
    if (e.pigeon && !e.noDiplomacy && (this.player.effects || []).includes('pigeonDiplomacy')) {
      FUP.combat.addBuff(e, 'atk', FUP.gearData.effects.pigeonDiplomacy.atk, 999, 'Calm');
    }
    if (e.boss) { e.phase = 0; e.turnInPhase = 0; e.feverUsed = {}; e.noticeUsed = {}; e.notice = null; e.billable = 0; e.settled = 0; }
    if (opts.associate) { e.minion = true; e.xp = 0; e.coins = 0; e.noGear = true; }   // the Senior Partner's associates pay nothing
    if (e.fake) e.gauge = 0;
    else e.gauge = -FUP.balance.enemyStartSpread * this.liveReal().length;   // turn bars start spread out (v0.41)

    const [x, y] = opts.pos || this.freeSlot(e);
    e.slot = opts.pos ? null : [x, y];
    // The picture: Blender sprite (facing left, toward you) or the emoji fallback.
    const useArt = data.sprite && this.textures.exists(data.sprite);
    const animated = useArt && FUP.anim.has(this, data.sprite, 'idle');   // Blender clip frames (src/anim.js)
    const pic = useArt
      ? (animated ? this.add.sprite(0, 0, data.sprite) : this.add.image(0, 0, data.sprite)).setScale(FUP.ui.artScale(FUP.ui.pixelScale * (data.artScale || 1))).setFlipX(true)   // artScale: a small picture drawn bigger (the training dummy)
      : this.add.text(0, 0, data.emoji, { fontSize: (data.size || 104) + 'px' }).setOrigin(0.5);
    const size = useArt ? pic.displayHeight : (data.size || 104);
    const top = -size / 2 - (!useArt && data.hat ? size * 0.4 : 0);
    const barW = Math.max(80, Math.min(150, size));

    const box = this.add.container(x, y).setDepth(y);
    box.add(this.add.ellipse(0, size / 2 - 4, size * 0.7, size * 0.14, 0x000000, 0.3)); // shadow
    box.add(pic);
    if (!useArt && data.hat) box.add(this.add.text(0, -size * 0.46, data.hat, { fontSize: Math.round(size * 0.45) + 'px' }).setOrigin(0.5));
    e.hpBar = ui.bar(this, -barW / 2, top - 20, barW, 9, c.enemyHp);
    e.atbBar = ui.bar(this, -barW / 2, top - 9, barW, 6, c.atb);
    e.tellText = ui.text(this, 0, top - 40, '', 15, c.accent, { backgroundColor: FUP.look.hex('k0'), padding: { x: 6, y: 3 } }).setOrigin(0.5);
    e.nameText = ui.text(this, 0, size / 2 + 4, '', 14, c.dim, { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 4 }).setOrigin(0.5, 0);
    e.markIcon = ui.text(this, -barW / 2 - 4, top - 16, '', 18, c.ink, { stroke: FUP.ui.colors.stroke, strokeThickness: 3 }).setOrigin(1, 0.5);   // (v1.73) its mark, beside the health bar (always shown)
    box.add([e.hpBar.bg, e.hpBar.fill, e.atbBar.bg, e.atbBar.fill, e.tellText, e.nameText, e.markIcon]);

    // Tap to target
    box.setSize(size, size).setInteractive({ useHandCursor: true });
    box.on('pointerdown', () => this.setTarget(e));

    if (animated) FUP.anim.loop(pic, data.sprite, 'idle');   // breathing clip
    else this.tweens.add({ targets: pic, y: -6, duration: 600 + Math.random() * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    e.pic = pic;
    box.baseX = x; box.baseY = y;
    e.view = box;

    // Pop in
    box.setScale(0.2).setAlpha(0);
    this.tweens.add({ targets: box, scale: e.row === 'back' ? FUP.balance.rows.backScale : 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });   // back row: smaller (v1.01)

    this.enemies.push(e);
    if (!e.fake) this.planMove(e);
    return e;
  }

  freeSlot(e) {
    if (e.boss) return BATTLE_SLOTS.boss;
    const list = this.isBossFight ? BATTLE_SLOTS.minions : BATTLE_SLOTS.normal;
    const taken = this.live().map(o => o.slot && o.slot.join(','));
    const free = list.filter(s => !taken.includes(s.join(',')));
    if (e.row === 'back') { const high = free.filter(s => s[1] < 250); if (high.length) return high[0]; }   // v1.01: the back row stands further back (higher up)
    if (e.row !== 'back') { const low = free.filter(s => s[1] >= 250); if (low.length) return low[0]; }
    return free[0] || list[list.length - 1];
  }

  moveEnemy(e, [x, y]) {
    e.view.setPosition(x, y).setDepth(y);
    e.view.baseX = x; e.view.baseY = y;
    e.slot = null;
  }

  drawHud() {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width;

    // Narrator box: hidden until the narrator has something worth saying (Jesus, v0.41). No timer.
    const bar = FUP.ui.panel(this, 16, 12, W - 32, 58, 'panel').setDepth(400);
    this.narratorText = ui.text(this, 34, 41, '', 17, c.ink, { fontStyle: 'italic', wordWrap: { width: W - 140 } }).setOrigin(0, 0.5).setDepth(401);
    this.timerText = ui.text(this, W - 62, 41, '', 16, c.dim).setOrigin(1, 0.5).setDepth(401).setVisible(false);
    this.showBar = FUP.ui.autoHide(this, [bar, this.narratorText]);
    ui.muteButton(this, W - 36, 41);


    // Bottom panel
    FUP.ui.panel(this, 0, 420, W, 180, 'panel').setDepth(400);
    const d = o => o.setDepth(401);
    d(ui.text(this, 24, 434, 'YOU · ' + this.weapon.name, 18, c.accent, { fontStyle: '700' }));
    d(ui.text(this, 24, 470, 'HP', 14, c.dim).setOrigin(0, 0.5));
    this.hpBar = ui.bar(this, 70, 461, 240, 18, c.hp);
    this.hpText = d(ui.text(this, 318, 470, '', 15, c.ink).setOrigin(0, 0.5));
    d(ui.text(this, 24, 500, 'TURN', 14, c.dim).setOrigin(0, 0.5));
    this.atbBar = ui.bar(this, 70, 494, 240, 12, c.atb);
    this.readyText = d(ui.text(this, 318, 500, '', 15, c.crit, { fontStyle: '700' }).setOrigin(0, 0.5));
    d(ui.text(this, 24, 526, 'LIMIT', 14, c.dim).setOrigin(0, 0.5));
    this.limitBar = ui.bar(this, 70, 520, 240, 12, c.limit);
    this.limitText = d(ui.text(this, 318, 526, '', 15, c.accent).setOrigin(0, 0.5));
    d(ui.text(this, 24, 552, 'FOCUS', 14, c.dim).setOrigin(0, 0.5));
    this.focusBar = ui.bar(this, 70, 546, 240, 12, FUP.look.num('b4'));
    this.focusText = d(ui.text(this, 318, 552, '', 15, c.info).setOrigin(0, 0.5));
    this.buffText = d(ui.text(this, 24, 568, '', 12, c.info, { wordWrap: { width: 375 }, lineSpacing: 2 }));
    [this.hpBar, this.atbBar, this.limitBar, this.focusBar].forEach(b => { b.bg.setDepth(401); b.fill.setDepth(402); });
  }

  refreshHud() {
    const p = this.player, c = FUP.ui.colors, bal = FUP.balance;
    const ready = this.isReady();

    this.hpBar.set(p.hp / p.maxHp);
    this.hpBar.color(p.hp < p.maxHp * 0.3 ? c.hpLow : c.hp);
    this.hpText.setText(`${p.hp} / ${p.maxHp}`);
    this.atbBar.set(p.gauge / 100);
    this.atbBar.color(ready ? c.atbFull : c.atb);
    this.readyText.setText(ready ? (Math.floor(this.elapsed * 3) % 2 ? 'YOUR TURN' : 'YOUR TURN ◀') : '');
    this.limitBar.set(p.limit / bal.limitMax);
    this.limitText.setText(p.limit >= bal.limitMax ? 'READY!' : Math.floor(p.limit) + '%');
    this.focusBar.set(p.focus / bal.focus.max);
    this.focusText.setText(String(Math.floor(p.focus)));
    const status = p.buffs.map(b => `${b.label} (${b.turns})`);
    for (const r of p.resists) status.push(`${this.cap(r.element)} resist -${Math.round(r.reduction * 100)}% (${r.turns})`);
    if (p.poison) status.unshift(`☠️ Poison x${p.poison}`);
    if (p.burn) status.unshift(`🔥 Burning (${p.burn})`);   // (v1.80)
    if (this.fever) status.unshift(`🌀 Fever Dream (${this.fever})`);
    if (p.riposte) status.unshift('🤺 Riposte ready');
    const audits = [...new Set(this.liveReal().filter(o => o.audit).map(o => this.catName(o.audit)))];
    if (audits.length) status.unshift(`📝 Audited: ${audits.join(', ')} (half effect)`);
    this.buffText.setText(status.join('  ·  '));
    this.guardIcon.setVisible(p.defending);

    // Fakes copy the real Guardian so you can't tell them apart.
    const boss = this.boss();
    const t = this.target();
    for (const e of this.enemies) {
      if (e.gone) continue;
      const src = e.fake && boss ? boss : e;
      e.hpBar.set(src.hp / src.maxHp);
      // (v1.79, Jesus: "the player has to figure it out") no move hints: no next-move text, no enemy turn bars,
      // no early warning sound. Only the wind-up pose and its voice (startWindUp) give a big move away.
      e.atbBar.bg.setVisible(false); e.atbBar.fill.setVisible(false);
      e.tellText.setVisible(false);
      const buffs = src.buffs.map(b => b.label).join(', ');
      const flags = this.enemyFlags(src);
      const tag = e.fake ? '' : FUP.rizz.tag(e.key);   // (v1.72) its temperament, ??? until you know it
      const label = e.name + (tag ? ` · ${tag}` : '') + (buffs ? ` (${buffs})` : '') + (flags ? ' ' + flags : '');
      e.nameText.setText(e === t ? `▶ ${label} ◀` : label);
      if (e.markIcon) { const mk = src.mark && FUP.magicData.marks && FUP.magicData.marks[src.mark.element]; e.markIcon.setText(mk ? mk.emoji : ''); }   // (v1.73)
      e.nameText.setColor(e === t ? c.accent : c.dim);
    }
    // (v1.79) no phase name and no Last Warning countdown on screen (the narrator still talks)

    const s = Math.floor(this.elapsed);
    this.timerText.setText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

    // Everything waits for your turn (Rizz, Eat and Throw too). Only '← Back' always works.
    for (const b of this.buttons) b.setEnabled(this.lesson ? this.lessonAllows(b.item) && (b.item.back || (ready || b.item.free) && (b.item.needs ? b.item.needs() : true))
      : b.item.back ? true : (ready || b.item.free) && (b.item.needs ? b.item.needs() : true));
    // (v1.67) Defend's button counts down its wait
    const db = this.buttons.find(b => b.item.id === 'defend' && !this.fever);
    if (db && db.txt && !(this.banned.defend > 0)) { const w = FUP.guard.wait(p, this.elapsed); db.txt.setText(p.defending ? 'GUARD!' : w > 0 ? `Defend ${w.toFixed(1)}` : 'Defend'); }
  }

  // ---------- The action menu ----------
  setMenu(mode) {
    this.menuMode = mode;
    this.buttons.forEach(b => b.destroy());
    this.buttons = [];
    if (mode === 'none' || this.over) return;

    const p = this.player, bal = FUP.balance, C = FUP.combat, sp = this.weapon.special;
    const t = this.target();
    let items = [], cols = 4;

    if (mode === 'main') {
      items = [
        { id: 'attack', label: 'Attack', act: () => this.withTarget(() => this.doAttack()) },
        ...(FUP.run.hasSling() ? [this.shootButton()] : []),   // v1.01: a slingshot is worn
        ...(FUP.magic && FUP.magic.spells().length ? [{ id: 'cast', label: '✨ Cast', nav: () => this.setMenu('cast') }] : []),   // (v1.51) Magic: the staff, or Ember in the practice hall
        { id: 'skills', label: `Skills (${this.allSkills().filter(k => this.skillReady(k)).length})`, nav: () => this.setMenu('skills') },
        { id: 'defend', label: 'Defend', act: () => this.doDefend(), free: true, needs: () => FUP.guard.canRaise(this.player, this.elapsed) },   // (v1.67) any time, not just on your turn
        { id: 'rizz', label: 'Rizz', nav: () => this.setMenu('rizz') },
        { id: 'eat', label: `Eat (${this.satchel.length})`, nav: () => this.setMenu(this.satchel.length ? 'eat' : 'eatRaw'), needs: () => this.satchel.length > 0 || this.rawIds().length > 0 },
        { id: 'throw', label: `Throw (${this.satchel.length})`, nav: () => this.setMenu('throw'), needs: () => this.satchel.length > 0 },
        ...(this.liveReal().some(o => FUP.families.canFeed(o.key)) ? [{ id: 'feed', label: `Feed (${this.satchel.length})`, nav: () => this.setMenu('feed'), needs: () => this.satchel.length > 0 }] : []),   // (v1.68) animals only
        { id: 'flee', label: 'Flee', act: () => this.doFlee(), needs: () => this.canFlee() },
      ];
      // Phase D: blacked-out actions (Redact, Motion to Dismiss) can't be used until the ban runs out
      const cats = { attack: 'attack', shoot: 'shoot', skills: 'skill', defend: 'defend', rizz: 'rizz', eat: 'eat', throw: 'throw' };
      for (const it of items) {
        const cat = cats[it.id];
        if (cat && this.banned[cat] > 0) { it.label = `⬛ ${it.label.split(' (')[0]}\nbanned ${this.banned[cat]}`; it.needs = () => false; it.size = 13; }
      }
      // Limit Break: one known = one button. More (Melee 10, 25, 40) = a menu of all of them.
      if (p.limit >= bal.limitMax) {
        const known = FUP.unlocks.limits();
        if (known.length === 1) items.push({ label: `⚡ LIMIT BREAK: ${known[0].name}`, act: () => this.doLimit(known[0]), span: 4, hot: true });
        else items.push({ label: `⚡ LIMIT BREAK (${known.length} known)`, nav: () => this.setMenu('limit'), span: 4, hot: true });
      }
      // Fever Dream: buttons swap places and get silly names. They still do their real thing.
      if (this.fever) {
        const names = Phaser.Utils.Array.Shuffle(FUP.narrator.feverLabels.slice());
        Phaser.Utils.Array.Shuffle(items);
        items.forEach((it, i) => { it.label = names[i % names.length]; it.span = 1; it.hot = false; it.size = 17; });
      }
    } else if (mode === 'feed') {
      // (v1.68) Feed to befriend: pick a dish to give an animal (its favourite = it leaves; any other = it gets angry)
      cols = 3;
      items = FUP.run.dishStacks().map(st => {
        const d = st.dish, i = st.idx[0], pic = FUP.dishArt.key(d), art = pic && this.textures.exists(pic);
        return { id: 'feedDish', label: `${art ? '' : d.emoji + ' '}${st.n > 1 ? `×${st.n} ` : ''}${d.tier}
${d.name}`, act: () => this.withTarget(() => this.doFeed(i)), size: 13, icon: pic };
      });
      items.push({ label: '← Back', nav: () => this.setMenu('main'), size: 15, back: true });
    } else if (mode === 'eat' || mode === 'throw') {
      cols = 3;
      // One button per stack of the same dish (v0.41 backpack)
      items = FUP.run.dishStacks().map(st => {
        const d = st.dish, i = st.idx[0], pic = FUP.dishArt.key(d), art = pic && this.textures.exists(pic);
        const pre = (art ? '' : d.emoji + ' ') + (st.n > 1 ? `×${st.n} ` : '');
        if (mode === 'eat') return { id: d.practice ? 'practice' : 'dish', label: `${pre}${d.tier}\n${this.dishFx(d)}`, act: () => this.doEat(i), size: 13, icon: pic };
        // No weakness hints (Jesus, v0.41): you find out by throwing it
        return { id: d.practice ? 'practice' : 'dish', label: `${pre}${d.tier}\n${d.element} ${d.throwDamage}`, act: () => this.withTarget(() => this.doThrow(i)), size: 13, icon: pic };
      });
      if (mode === 'eat' && this.rawIds().length) items.push({ label: `🌿 Raw from bag\n(${this.rawIds().length} kinds)`, nav: () => this.setMenu('eatRaw'), size: 13 });
      items.push({ label: '← Back', nav: () => this.setMenu('main'), size: 15, back: true });
    } else if (mode === 'skills') {
      // Your Special + weapon skills (data/weapons.js), unlocked by Melee level
      cols = 2;
      items = this.allSkills().map(k => {
        if (!this.skillKnown(k)) return { label: `🔒 ${k.name}\n${k.ranged ? 'Ranged' : 'Melee'} ${k.level}`, act: () => {}, needs: () => false, size: 13 };
        const cost = this.skillCost(k), ok = this.player.focus >= cost;
        return { id: 'skill', label: `${k.name} · ${cost} Focus\n${k.desc}`, act: () => this.useSkill(k), needs: () => this.skillReady(k), size: 11, hot: ok };
      });
      items.push({ label: '← Back', nav: () => this.setMenu('main'), back: true, size: 15 });
    } else if (mode === 'helping') {
      // Second Helping (Frying Pan): pick the dish to eat at +50%
      cols = 3;
      const sk = this.allSkills().find(k => k.eatBoost);
      items = FUP.run.dishStacks().map(st => {
        const d = st.dish, i = st.idx[0], pic = FUP.dishArt.key(d), art = pic && this.textures.exists(pic);
        return { label: `${art ? '' : d.emoji + ' '}${st.n > 1 ? `×${st.n} ` : ''}${d.tier}\n${this.dishFx(d)} (+50%)`, act: () => this.act(() => { const [dish] = this.satchel.splice(i, 1); this.runSkill(sk, dish); }, { cat: 'skill', skillId: sk.id }), size: 12, icon: pic };
      });
      items.push({ label: '← Back', nav: () => this.setMenu('skills'), back: true, size: 15 });
    } else if (mode === 'cast') {
      // (v1.51) Your spells (data/magic.js): Focus only
      cols = 2;
      items = FUP.magic.spells().map(s => ({ id: 'cast', label: `${s.emoji} ${s.name} · ${s.focus} Focus\n${s.desc}${FUP.magic.bare() ? ' (bare-handed: weak)' : ''}`,
        act: () => s.target ? this.withTarget(() => this.castSpell(s)) : this.castSpell(s), needs: () => this.player.focus >= s.focus, size: 12, hot: this.player.focus >= s.focus }));
      items.push({ label: '← Back', nav: () => this.setMenu('main'), back: true, size: 15 });
    } else if (mode === 'shoot') {
      // Pick the ammo (v1.01, like Throw's list): name, how many, element
      cols = 3;
      items = FUP.run.ammoKinds().map(id => {
        const A = FUP.rangedData.ammo[id];
        return { id: 'shoot', label: `${A.emoji} ${A.name} x${FUP.run.ammoCount(id)}\n${A.element ? A.element + ' · ' : ''}power ${A.power}`, act: () => this.withTarget(() => this.doShoot(id)), size: 13 };
      });
      items.push({ label: '← Back', nav: () => this.setMenu('main'), size: 15, back: true });
    } else if (mode === 'target') {
      // Pick who to hit (v0.41, Jesus): with 2+ enemies every attack asks first
      cols = 2;
      const t0 = this.target();
      items = this.live().map(e => ({
        label: `${e === t0 ? '▶ ' : ''}${e.name}${e.row === 'back' ? ' · BACK' : ''}\n${Math.max(0, Math.ceil((e.fake && this.boss() ? this.boss() : e).hp))} HP`,
        act: () => { const go = this.afterTarget; this.afterTarget = null; this.setTarget(e); if (go) go(); }, size: 13, hot: e === t0,
      }));
      items.push({ label: '← Back', nav: () => { this.afterTarget = null; this.setMenu('main'); }, back: true, size: 15 });
    } else if (mode === 'eatRaw') {
      // Eat an ingredient straight from the bag (small effect, no cooking needed)
      cols = 3;
      const run = FUP.run;
      items = this.rawIds().map(id => {
        const ing = FUP.ingredients[id], pic = FUP.ui.ingKey(id), art = this.textures.exists(pic);
        return { label: `${art ? '' : ing.emoji + ' '}${ing.short} x${run.bagCount(id)}\n${FUP.cooking.rawText(id)}`, act: () => this.doEat(id, true), size: 12, icon: pic };
      });
      items.push({ label: '← Back', nav: () => this.setMenu(this.satchel.length ? 'eat' : 'main'), size: 15, back: true });
    } else if (mode === 'limit') {
      // Every Limit Break you know (Melee level, data/balance.js)
      cols = 2;
      items = FUP.unlocks.limits().map(lb => ({ label: `⚡ ${lb.name}\n${lb.desc}`, act: () => this.doLimit(lb), size: 14, hot: true }));
      items.push({ label: '← Back', nav: () => this.setMenu('main'), back: true });
    } else if (mode === 'rizz') {
      cols = 4;   // (v1.78) 2 rows of 4: Charm, Roast, Heckle, Sweet Talk / Hype, Hold That Thought, Distract, Back
      const U = FUP.unlocks, M = FUP.unlockData.rizzMoves, pct = k => t ? Math.round(this.rizzChanceNow(k, t) * 100) : 0;
      const locked = mv => ({ label: `${mv.emoji} ${mv.name}\n🔒 Rizz ${mv.level}`, act: () => {}, needs: () => false, size: 12 });
      // Charm: never on real bosses; mini-bosses (the Godfather) only from Rizz 30
      const charmable = t && U.canCharm(t);
      const charmLabel = charmable ? `💕 Charm ${pct('charm')}%\nthey leave`
        : t && t.miniBoss && !t.noCharm ? `💕 Charm\n🔒 Rizz ${M.charmMiniBoss.level}` : '💕 Charm\nwon\'t work';
      items = [
        { label: charmLabel, act: () => this.withTarget(() => this.doRizz('charm')), needs: () => t && U.canCharm(t) && !t.fake, size: 13 },
        { id: 'roast', label: `🔥 Roast ${pct('roast')}%\nATK down`, act: () => this.withTarget(() => this.doRizz('roast')), size: 13 },
      ];
      // Heckle (Rizz 8): DEF down, rolls like Roast, works on bosses
      const hk = M.heckle;
      items.push(!U.has('heckle') ? locked(hk) : { label: `${hk.emoji} Heckle ${pct('heckle')}%\nDEF down`, act: () => this.withTarget(() => this.doRizz('heckle')), size: 13 });
      // Sweet Talk (Rizz 10): it gives you one of its things. One try per enemy.
      const st = M.sweetTalk;
      if (!U.has('sweetTalk')) items.push(locked(st));
      else {
        const tries = U.perkBest('sweetTries', 1), used = (t && t.sweetTalked) || 0;   // Persuasive perk: 2 tries
        const can = t && !t.fake && used < tries && U.sweetGifts(t).length > 0;
        const why = !t || t.fake ? '' : used >= tries ? 'already tried' : !U.sweetGifts(t).length ? 'has nothing' : `${pct('sweet')}% · a gift`;
        items.push({ label: `${st.emoji} Sweet Talk\n${why}`, act: () => this.withTarget(() => this.doRizz('sweet')), needs: () => can, size: 12 });
      }
      // Hype Yourself (Rizz 20): your ATK up for a few turns (Pep Talk at 32: DEF too)
      const hy = M.hype, pep = U.perkBest('hypeDef', 0);
      items.push(!U.has('hype') ? locked(hy) : { label: `${hy.emoji} Hype ${pct('hype')}%\nATK +${Math.round((hy.atkMult - 1) * 100)}%${pep ? ` DEF +${Math.round((pep - 1) * 100)}%` : ''}`, act: () => this.doRizz('hype'), size: 12 });
      // Hold That Thought (Rizz 22): a boss about to do its big move loses that turn. Always works, once a fight.
      const ho = M.holdThought, hoWhy = this.holdWhy(t);
      items.push(!U.has('holdThought') ? locked(ho) : { label: `${ho.emoji} Hold That\nThought${hoWhy ? ' · ' + hoWhy : ''}`, act: () => this.withTarget(() => this.doRizz('hold')), needs: () => !this.holdWhy(this.target()), size: 12 });
      // Distract (Rizz 40): its next attack may miss. Always works. Bosses: once a fight.
      const di = M.distract, diUsed = t && t.boss && this.distractBossUsed;
      items.push(!U.has('distract') ? locked(di) : { label: `${di.emoji} Distract\n${diUsed ? 'used' : `${Math.round(di.missChance * 100)}% miss`}`, act: () => this.withTarget(() => this.doRizz('distract')), needs: () => !(this.target() && this.target().boss && this.distractBossUsed) && !(this.target() && this.target().fake), size: 12 });
      items.push({ label: '← Back', nav: () => this.setMenu('main'), back: true });
    }

    // Lay buttons out in a grid on the right side of the bottom panel.
    const x0 = 410, y0 = 434, areaW = 474, h = 46, gap = 8;
    const w = (areaW - gap * (cols - 1)) / cols;
    let slot = 0;
    for (const item of items) {
      const span = Math.min(item.span || 1, cols);
      if ((slot % cols) + span > cols) slot += cols - (slot % cols);
      const col = slot % cols, row = Math.floor(slot / cols);
      const bw = w * span + gap * (span - 1);
      const btn = FUP.ui.button(this, x0 + col * (w + gap), y0 + row * (h + gap), bw, h, item.label,
        item.act || item.nav, { size: item.size || 17, hot: item.hot, icon: item.icon });
      btn.rect.setDepth(410); btn.txt.setDepth(411);
      if (btn.icon) btn.icon.setDepth(411);
      btn.item = item;
      this.buttons.push(btn);
      slot += span;
    }
    this.refreshHud();
  }

  // With more than one enemy, ask which one first (v0.41). Then run `fn`.
  withTarget(fn) {
    if (this.live().length <= 1) { fn(); return; }
    this.afterTarget = fn;
    this.setMenu('target');
  }

  // Ingredients in your bag that can be eaten raw.
  rawIds() { return Object.keys(FUP.run.bag).filter(id => FUP.run.bagCount(id) > 0 && FUP.cooking.rawDish(id)); }

  // Short text for what a dish does when eaten, e.g. "+18 HP · ATK +10%"
  dishFx(d) {
    const parts = [];
    if (d.heal) parts.push(`+${Math.round(d.heal * this.weapon.healMult)} HP`);
    for (const b of d.buffs || []) parts.push(`${b.stat.toUpperCase()} +${Math.round((b.mult - 1) * 100)}%`);
    for (const r of d.resists || []) parts.push(`${this.cap(r.element)} res`);
    if (d.inedible) parts.push('gross!');
    return parts.join(' · ') || 'does nothing';
  }

  // How a thrown dish's element works against this enemy.
  elementMult(e, element) {
    const el = (element || '').toLowerCase(), bal = FUP.balance;
    if (!el || el === 'blunt') return { mult: 1 };
    if (e.weak === el) return { mult: bal.weaknessMultiplier, tag: 'weak' };
    if ((e.resists || []).includes(el)) return { mult: bal.resistMultiplier, tag: 'resist' };
    return { mult: 1 };
  }

  // ---------- Rows (v1.01, data/balance.js rows) ----------
  // Melee on a back-row enemy while any front-row enemy still stands: x0.6. Shots: full (Mastery: +25% on the back row).
  rowMult(e, o = {}) {
    if (e.row !== 'back' || e.landed) return 1;   // (v1.29) a Highland Eagle on the ground is in reach
    if (o.ranged) return FUP.unlocks.perkBest('backBonus', 1);
    if (o.kind === 'throw') return 1;
    return this.liveReal().some(x => x !== e && x.row !== 'back') ? FUP.balance.rows.meleeBackMult : 1;
  }

  // ---------- Cast (v1.51, data/magic.js) ----------
  castSpell(s) {
    if (this.player.focus < s.focus) return;
    this.act(() => {
      const p = this.player, M = FUP.magicData;
      p.focus = Math.max(0, p.focus - s.focus);
      if (!FUP.facts.has('magic:firstCast')) { FUP.facts.set('magic:firstCast', 1); this.say('magicFirstCast'); }   // approved line (plans/MQ5_wording_draft.md)
      FUP.audio.sfx('heal');
      FUP.fx.burst(this, this.playerSprite.x + 30, this.playerSprite.y - 40, 'crit', 500);
      if (s.ward) {
        p.ward = { mult: s.ward.mult, turns: s.ward.turns };
        this.popup(this.playerSprite, `${s.emoji} WARD`, 'good', -60);
        return;
      }
      const e = this.target();
      if (!e) return;
      const bare = FUP.magic.bare() ? M.bareHanded.mult : 1;
      const rx = s.power && !e.fake && e.mark && FUP.magic.reaction(e.mark.element, s.id);   // (v1.73) a marked enemy: a reaction
      if (rx) this.react(e, s, rx, bare);
      else if (s.power) this.hitEnemy(e, s.power * bare, 180, false, { kind: 'spell', magic: true, element: s.element });
      if (s.push && !e.fake && !e.gone) { e.gauge -= s.push; this.popup(e.view, '💨 PUSHED', 'info', -40); }
      if (s.strip && !e.gone) {   // (v1.52) Draw: pulls its buffs, its burn and the Lamp Crab's glow off it
        const warded = this.isWarded(e);   // (v1.54) a Tower Warder's Ward comes off too
        const before = (e.buffs || []).length + (e.burn ? 1 : 0) + (e.glowing ? 1 : 0) + (warded ? 1 : 0) + (this.coolDown(e) ? 1 : 0);   // (v1.58) + a Scorch Lizard's heat
        if (warded) { e.warded = null; this.bigMoment('WARD DRAWN!', FUP.ui.colors.good); this.say('warderDrawn', { enemy: e.name }); }
        e.buffs = (e.buffs || []).filter(b => !(b.mult > 1 && ['atk', 'def', 'spd'].includes(b.stat)));
        e.burn = null;
        if (e.glowing) { e.glowing = false; this.bigMoment('GLOW DRAWN!', FUP.ui.colors.good); this.say('lampCrabDrawn', { enemy: e.name }); }
        this.popup(e.view, before ? '🌀 DRAWN' : '🌀 NOTHING TO DRAW', before ? 'good' : 'info', -40);
      }
    }, { cat: 'skill' });
  }

  // ---------- Marks + reactions (v1.73, plans/RANGED_MAGIC_1.md, data/magic.js) ----------
  // A fire / acid / poison hit from a dish or ammo: one mark at a time, the newest wins.
  addMark(e, element) {
    const M = FUP.magicData;
    if (!e || e.gone || e.fake || !M.marks || !M.marks[element]) return;
    e.mark = { element, turns: M.markTurns };
  }
  // Ember on a marked enemy: the mark is used up and the reaction happens instead of a plain Ember
  react(e, s, rx, bare) {
    const first = !FUP.magic.found(rx.id);
    e.mark = null;
    FUP.facts.add('reaction:' + rx.id);   // the Collection log's Reactions page
    if (first) {   // its line comes after the hit's own lines (weak / resist), so it isn't covered up
      this.bigMoment(`NEW REACTION: ${rx.name.toUpperCase()}`, FUP.ui.colors.good);
      FUP.narrator['reaction_' + rx.id] = [rx.line];
      this.time.delayedCall(450, () => { if (!this.over) this.say('reaction_' + rx.id, { enemy: e.name }); });
    }
    else this.popup(e.view, `${rx.emoji} ${rx.name.toUpperCase()}`, 'good', -60);
    const o = { kind: 'spell', magic: true, element: s.element };
    const others = this.liveReal().filter(x => x !== e);
    this.hitEnemy(e, s.power * bare * (rx.mult || 1), 180, false, rx.burn ? { ...o, burn: rx.burn } : o);
    if (rx.splash) for (const x of others) if (!x.gone) this.hitEnemy(x, s.power * bare * rx.splash, 280, false, o);
    if (rx.skip && !e.gone) e.chokeSkip = true;
  }

  // ---------- Shoot (v1.01, data/ranged.js) ----------
  shootButton() {
    const kinds = FUP.run.ammoKinds(), n = FUP.run.ammoTotal();
    return { id: 'shoot', label: n ? `🎯 Shoot (${n})` : '🎯 No ammo',
      nav: () => kinds.length > 1 ? this.setMenu('shoot') : this.withTarget(() => this.doShoot(kinds[0])), needs: () => FUP.run.ammoTotal() > 0 };
  }
  doShoot(id) {
    this.act(() => {
      const e = this.target(), U = FUP.unlocks;
      if (!e || !FUP.run.useAmmo(id)) return;
      if (!this.saidShoot) { this.saidShoot = true; this.say('shootFirst'); }
      this.shootAt(e, id, 1, { open: true });
      if (Math.random() < U.perkBest('doubleShot', 0)) this.time.delayedCall(220, () => { if (!e.gone && !this.over) { this.popup(this.playerSprite, 'DOUBLE SHOT', 'good', -70); this.shootAt(e, id, 1); } });   // Double Shot perk
      if (Math.random() < U.perkBest('ammoBack', 0)) { FUP.run.addAmmo(id, 1); this.popup(this.playerSprite, `+1 ${FUP.rangedData.ammo[id].emoji}`, 'good', -40); }   // Scavenger perk
      if (!FUP.run.ammoTotal()) this.time.delayedCall(600, () => { if (!this.over) this.say('outOfAmmo'); });
    }, { cat: 'shoot' });
  }
  // One shot at e with this ammo. x.open = can get Opening Shot; x.skill = from a ranged skill (no Focus). Returns true if it landed.
  shootAt(e, id, power, x = {}) {
    const R = FUP.rangedData, A = R.ammo[id], U = FUP.unlocks;
    let p = power * A.power;
    if (x.open && !this.shotYet) { this.shotYet = true; p *= U.perkBest('openShot', 1); }
    const fly = this.add.text(this.playerSprite.x + 40, this.playerSprite.y - 30, A.emoji, { fontSize: '22px' }).setOrigin(0.5).setDepth(450);
    this.tweens.add({ targets: fly, x: e.view.x, y: e.view.y - 20, duration: 180, ease: 'Quad.easeIn', onComplete: () => fly.destroy() });
    this.lunge(this.playerSprite, 0.5);
    FUP.audio.sfx('throw');
    const landed = this.hitEnemy(e, p, 180, !!x.ignoreDef, { kind: 'shot', ranged: true, element: A.element });
    if (landed) {
      if (A.element) this.addMark(e, A.element);   // (v1.73) element ammo leaves a mark
      if (!x.skill) this.addFocus(U.perkBest('shotFocus', R.shotFocus));
      const down = U.perkBest('shotAtkDown', 0);
      if (down && !e.gone && !e.fake) FUP.combat.addBuff(e, 'atk', down, 1, 'Suppressed');   // Suppressing Fire perk
    }
    return landed;
  }
  // Ammo a ranged skill uses: the first kind with enough
  skillAmmo(s) { return FUP.run.ammoKinds().find(id => FUP.run.ammoCount(id) >= (s.ammoCost || 1)) || null; }

  isReady() { return !this.over && this.player.gauge >= 100; }

  onPlayerReady() {
    const p = this.player;
    if (p.ward && --p.ward.turns <= 0) p.ward = null;   // (v1.51) Ward lasts `turns` of your turns
    p.riposte = 0;         // Riposte only lasts until your next turn
    this.readyFor = 0;
    this.nagged = false;
    this.tweens.add({ targets: this.playerSprite, scale: this.playerSprite.scale * 1.08, duration: 120, yoyo: true });
    FUP.audio.sfx('ready');

    // Poison hurts at the start of each of your turns. Poison-resist food cuts it.
    if (p.poison > 0) {
      const res = this.resistValue('poison');
      const dmg = Math.round(p.maxHp * FUP.balance.poisonPerStack * p.poison * (1 - res));
      if (dmg > 0) this.hurtPlayer({ amount: dmg, crit: false }, false, '☠️ ');
    }
    // (v1.80) burning (a Coal Golem's hits): a share of max HP each of your turns, fire resist cuts it
    if (p.burn > 0 && !this.over) {
      const B = FUP.balance.caveBurn, dmg = Math.max(1, Math.round(p.maxHp * B.pct * (1 - this.resistValue('fire'))));
      p.burn--;
      this.hurtPlayer({ amount: dmg, crit: false }, false, '🔥 ');
    }
    // (v1.29) a Frost Wolverine still latched on bites again
    const L = this.latched;
    if (L && (L.by.hp <= 0 || L.by.gone)) this.latched = null;
    else if (L && !this.over) this.hurtPlayer({ amount: Math.max(1, Math.round(p.maxHp * L.pct)), crit: false }, false, '🦡 ');
  }

  // Best protection against an element: from food you ate, or from your gear (whichever is bigger).
  resistValue(element) {
    const food = this.player.resists.filter(r => r.element === element).reduce((m, r) => Math.max(m, r.reduction), 0);
    return Math.max(food, (this.player.gearResist || {})[element] || 0);
  }

  // Every player action goes through here: spend the turn, run the action, tidy up.
  act(fn, opts = {}) {
    if (!this.isReady() || !this.target()) return;
    const p = this.player;
    p.gauge = 0;
    this.readyFor = 0;
    // A skill costs Focus (v0.41)
    if (opts.skillId) { const sk = this.allSkills().find(k => k.id === opts.skillId); if (sk) p.focus = Math.max(0, p.focus - this.skillCost(sk)); }
    // The Mold Accountant is auditing this kind of action: it only works half as well
    this.deductMult = opts.cat ? this.deductFor(opts.cat) : 1;
    if (this.deductMult < 1) { this.popup(this.playerSprite, 'DEDUCTED', 'bad', -70); this.say('deducted', { item: this.catName(opts.cat) }); }
    fn();
    this.deductMult = 1;
    if (opts.cat) this.lastAction = opts.cat;
    if (opts.cat === 'attack' || opts.cat === 'skill') this.guardedSinceAttack = false;   // (v1.67) the Hedgehog's spikes
    // Phase D: bans and ink last a number of YOUR turns
    for (const k of Object.keys(this.banned)) if (--this.banned[k] <= 0) delete this.banned[k];
    if (this.inked > 0) this.inked--;

    if (this.noFleeTurns > 0) this.noFleeTurns--;
    FUP.combat.tickBuffs(p);
    for (const r of p.resists) r.turns--;
    p.resists = p.resists.filter(r => r.turns > 0);
    if (this.fever > 0 && !this.over) { this.fever--; if (this.fever === 0) this.endFever(); }
    if (!this.over) this.setMenu('main');
    if (this.lesson) this.lessonActed(opts.cat);
    else if (!this.over) this.saveMidFight();   // food eaten / thrown, HP healed
  }

  // On a trip, every hit you take and every dish you use is saved as it happens (v0.73, Jesus):
  // closing the game mid-fight puts you back on the map just before it, with this HP and this food.
  saveMidFight() {
    const rb = FUP.run.battle;
    if (!FUP.run.forest || this.over || (rb && rb.tutorial) || this.player.hp <= 0) return;
    FUP.run.hp = this.player.hp;
    FUP.run.limit = this.player.limit;
    FUP.save.write(true);
  }

  // ---------- Player actions ----------
  doAttack() {
    this.act(() => { this.lunge(this.playerSprite, 1); if (this.hitEnemy(this.target(), 1.0, 0, false, { kind: 'attack' })) this.addFocus(FUP.balance.focus.perAttack); }, { cat: 'attack' });   // landed Attacks build Focus
  }

  doSpecial() {
    const sp = this.weapon.special;
    this.act(() => {
      const e = this.target();
      this.lunge(this.playerSprite, 1);
      let landed = false;
      for (let i = 0; i < sp.hits && !e.gone; i++) landed = this.hitEnemy(e, sp.power, i * 180, false, { kind: 'skill' }) || landed;
      if (!landed) return;   // bounced off Arms Crossed, or a fake: no stun / squeak
      if (!e.gone && !e.fake && sp.stunChance && Math.random() < sp.stunChance) {
        e.gauge = 0;
        this.popup(e.view, 'STUNNED', 'info', -40);
        this.say('stun', { enemy: e.name });
      }
      if (!e.gone && !e.fake && sp.debuff) {
        FUP.combat.addBuff(e, sp.debuff.stat, sp.debuff.mult, sp.debuff.turns, sp.debuff.label);
        this.popup(e.view, 'ATK DOWN', 'info', -40);
        this.say('squeak', { enemy: e.name });
      }
      // Rubber Chicken: sometimes the squeak confuses it (its next move hits itself)
      if (!e.gone && !e.fake && sp.confuseChance && Math.random() < sp.confuseChance * (e.boss ? FUP.balance.bossConfuse.chanceMult : 1)) {   // bosses: half (v1.01)
        e.confused = true;
        this.popup(e.view, 'CONFUSED', 'info', -70);
        this.say('squeakConfused', { enemy: e.name });
      }
    }, { cat: 'skill', skillId: 'special' });
  }

  // (v1.67) Defend: any time, doesn't use your turn. The guard is up for half a second, then a wait (src/systems/guard.js).
  doDefend() {
    const p = this.player;
    if (this.over || this.banned.defend > 0 || !FUP.guard.canRaise(p, this.elapsed)) return;
    FUP.guard.raise(p, this.elapsed);
    this.guardedSinceAttack = true;
    if (this.marked) { this.marked = 0; this.popup(this.playerSprite, 'MARK CLEARED', 'good', -40); this.say('markCleared', { enemy: 'Huntsman' }); }   // (v1.22) Old Carrow
    const audit = this.deductFor('defend');
    if (audit < 1) { p.defendMult = 0.75; this.popup(this.playerSprite, 'DEDUCTED', 'bad', -70); this.say('deducted', { item: this.catName('defend') }); }   // audited: a weak guard
    this.lastAction = 'defend';   // (for the Mold Accountant's audit)
    this.popup(this.playerSprite, 'GUARD', 'info');
    if (this.playerSprite.heroPlay) this.playerSprite.heroPlay('defend');
    this.say('defend');
    FUP.audio.sfx('guard');
    if (this.lesson) { this.lessonActed('defend'); return; }
    if (this.menuMode !== 'main') this.setMenu('main');
  }

  // ---------- (v1.67) Wind-ups: a big move is shown for balance.guard.windUp seconds before it lands ----------
  someoneWinding() { return this.enemies.some(o => o.windUntil && !o.gone); }
  startWindUp(e) {
    e.windUntil = this.elapsed + FUP.balance.guard.windUp;
    FUP.anim.windUp(e.pic);
    if (!e.pic || !e.pic.play) this.tweens.add({ targets: e.pic, angle: -8, duration: 250, ease: 'Sine.easeOut' });   // a still picture leans back (PLACEHOLDER)
    FUP.audio.voice(e.key, 'a');   // its own voice is part of the tell
  }
  // (v1.68) Feints: data/families.js feinters, 1 in 4 big moves
  feints(e) { return !e.fake && !this.lesson && FUP.families.feinters.includes(e.key) && Math.random() < FUP.families.feintChance; }
  endWindUp(e) {
    e.windUntil = 0;
    if (e.pic && e.pic.active) { if (e.pic.play) FUP.anim.loop(e.pic, e.pic.animBase, e.pic.animLoop); else { this.tweens.killTweensOf(e.pic); e.pic.angle = 0; } }
  }

  // index = satchel slot, or (raw = true) an ingredient id to eat raw from the bag.
  doEat(index, raw = false) {
    this.act(() => {
      let dish;
      if (raw) {
        if (FUP.run.bagCount(index) <= 0) return;
        FUP.run.takeFromBag([index]);
        dish = FUP.cooking.rawDish(index);
      } else [dish] = this.satchel.splice(index, 1);
      if (dish) this.eatDish(dish);
    }, { cat: 'eat' });
  }

  // Eat one dish: heal, buffs, resistances. boost = Second Helping (+50%). Audited = half.
  eatDish(dish, boost = 1) {
    const p = this.player, k = boost * this.deductMult;
    const heal = Math.round(dish.heal * this.weapon.healMult * (1 + (p.healBonus || 0)) * k);
    const before = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + heal);
    if (heal) { this.popup(this.playerSprite, '+' + (p.hp - before), 'good'); FUP.fx.burst(this, this.playerSprite.x, this.playerSprite.y, 'heal'); }
    let n = 0;
    for (const b of dish.buffs || []) {
      FUP.combat.addBuff(p, b.stat, 1 + (b.mult - 1) * k, b.turns, b.label, true);
      this.popup(this.playerSprite, b.label, 'info', -40 - 34 * n++);
    }
    for (const r of dish.resists || []) {
      p.resists = p.resists.filter(x => x.element !== r.element);
      p.resists.push({ element: r.element, reduction: Math.min(0.9, r.reduction * k), turns: r.turns + 1 }); // +1: this turn doesn't count
      this.popup(this.playerSprite, `${r.element.toUpperCase()} RESIST`, 'info', -40 - 34 * n++);
    }
    if (p.hp >= p.maxHp * 0.3) this.saidLowHp = false;
    this.say('eat', { item: dish.name });
    FUP.audio.sfx(heal ? 'heal' : 'eat');
    const tough = false;   // (Iron Stomach was dropped in v0.58)
    if (dish.hpCost && !tough) this.time.delayedCall(400, () => { if (!this.over) this.hurtPlayer({ amount: dish.hpCost, crit: false }, false, '🌶️ '); });
    if (dish.inedible && !tough) { // gag
      const gag = Math.max(1, Math.round(p.maxHp * FUP.cookingData.inedibleSelfDamage));
      this.time.delayedCall(400, () => { if (!this.over) { this.hurtPlayer({ amount: gag, crit: false }, false, '🤢 '); this.say('ateInedible', { item: dish.name }); } });
    }
  }

  doThrow(index) {
    this.act(() => {
      const e = this.target();
      const [dish] = this.satchel.splice(index, 1);
      if (!dish || !e) return;
      this.questNews.push(...FUP.quests.event('throw'));
      // The dish flies across the screen
      FUP.audio.sfx('throw');
      const fly = FUP.ui.sprite(this, this.playerSprite.x + 40, this.playerSprite.y - 20, FUP.dishArt.key(dish), dish.emoji, 40, 2.5).setDepth(450);
      this.tweens.add({ targets: fly, x: e.view.x, y: e.view.y, angle: 720, duration: 320, ease: 'Quad.easeIn', onComplete: () => fly.destroy() });

      if (e.fake) { this.time.delayedCall(320, () => this.popFake(e)); return; }
      // A thrown dish rips the Goblin's ledger and stuns him (thrown food isn't an Attack)
      if (e.ledger) { e.ledger = false; e.gauge = 0; this.questNews.push(...FUP.quests.event('ledger')); this.bigMoment('LEDGER RIPPED!'); this.say('ledgerRip', { enemy: e.name }); }
      // The Archivist eating pages (Phase D): a thrown dish makes it spit them out
      if (e.chewing) { e.chewing = null; this.bigMoment('SPAT OUT!', FUP.ui.colors.good); this.say('archivistSpit', { enemy: e.name }); }
      // (v1.39) the Causeway Serpent under the water: a dish forces it up early, and it loses its big strike
      if (e.hidden && e.signature && e.signature.surfaceOnDish) {
        e.hidden = false; e.pounceNext = false; e.noSinkNext = true;   // and it doesn't dive straight back under
        if (e.view) { this.tweens.killTweensOf(e.view); this.tweens.add({ targets: e.view, alpha: 1, duration: 150 }); }
        this.bigMoment('FORCED UP!', FUP.ui.colors.good);
        this.say(e.signature.lines.surface, { enemy: e.name });
        this.planMove(e);
      }
      const em = this.elementMult(e, dish.element);
      const amount = Math.max(1, Math.round(dish.throwDamage * em.mult * this.takenMult(e) * this.deductMult));
      this.applyDamage(e, amount);
      this.noteFire(e, dish.element);   // (v1.47) a fire dish stops the Ridge Keeper's next rebuild
      if (dish.element) this.addMark(e, dish.element);   // (v1.73) a fire / acid / poison dish leaves a mark
      this.time.delayedCall(320, () => {
        this.popup(e.view, String(amount), em.tag === 'weak' ? 'crit' : em.tag === 'resist' ? 'info' : 'ink');   // no "WEAK!" label: the narrator hints
        this.blink(e.view);
        FUP.audio.sfx('splat');
      });
      this.say(em.tag === 'weak' ? 'throwWeak' : em.tag === 'resist' ? 'throwResist' : 'throwHit', { item: dish.name });
      this.afterDamage(e);
    }, { cat: 'throw' });
  }

  // (v1.68) Feed to befriend (data/families.js): uses your turn, like Throw. Only plain animals eat.
  doFeed(index) {
    const t = this.target();
    if (!t || !FUP.families.canFeed(t.key)) { if (t) this.popup(t.view, '🚫', 'info', -40); this.setMenu('main'); return; }
    this.act(() => {
      const e = this.target(), F = FUP.families;
      const [dish] = this.satchel.splice(index, 1);
      if (!dish) return;
      if (F.isFavourite(e.key, dish)) {   // like a successful Charm
        this.popup(e.view, '💕', 'good');
        this.say('charmWin', { enemy: e.name });
        FUP.audio.sfx('charm');
        this.removeEnemy(e, 'charmed');
        if (!this.practice && FUP.freeloaders && FUP.freeloaders.befriended(e.key)) this.movedIn.push(e.name);   // (v1.70) it moves onto your plot
      } else {   // wrong dish: angry
        FUP.combat.addBuff(e, 'atk', 1 + FUP.balance.enrageAtkBonus, F.angryTurns, 'Enraged');
        this.popup(e.view, 'ENRAGED', 'bad');
        FUP.fx.shake(this, 'enraged');
        FUP.audio.sfx('boo');
      }
    }, { cat: 'feed' });
  }

  // Chance a Rizz move works on this enemy. Sweet Talk and Hype are easier than Charm (data/unlocks.js `ease`).
  rizzOdds(kind, e) {
    const C = FUP.combat, lvl = FUP.skills.level('rizz'), M = FUP.unlockData.rizzMoves;
    if (kind === 'heckle') kind = 'roast';   // (v1.78) Heckle rolls like Roast
    const move = { sweet: M.sweetTalk, hype: M.hype }[kind];
    const know = kind === 'charm' && !e.fake ? FUP.rizz.charmExtra(e.key) : 0;   // (v1.72) knowing it + its temperament
    if (!move) return C.rizzChance(kind, lvl, this.weapon, e, this.player.rizzBonus + know) * (kind === 'charm' && e.begging ? 2 : 1);   // (v1.68) a begging enemy: Charm x2
    return C.rizzChance('charm', lvl, this.weapon, e, this.player.rizzBonus + move.ease);
  }

  // (v1.78) The odds right now: Opening Line (first Rizz move of the fight) = can't fail
  rizzChanceNow(kind, e) {
    if (FUP.unlocks.hasPerk('openingLine') && !this.rizzTried) return 1;
    return Math.min(0.95, (this.rizzOdds(kind, e) + (this.player.rizzNext || 0)) * this.deductMult);
  }
  // (v1.78) Why Hold That Thought can't be used on this enemy right now ('' = it can)
  // (v1.79) No hint about its moves: the button looks the same whether or not the boss is winding up.
  holdWhy(e) {
    if (this.holdUsed) return 'used';
    if (!e || !e.boss || e.fake) return 'bosses';
    return '';
  }

  // kind: 'charm' | 'roast' | 'sweet' (Sweet Talk) | 'hype' (Hype Yourself) | 'heckle' | 'hold' | 'distract' (v1.78).
  // Failing a rolled one = Enraged. Hold That Thought and Distract always work.
  doRizz(kind) {
    const C = FUP.combat, bal = FUP.balance, M = FUP.unlockData.rizzMoves, U = FUP.unlocks;
    this.act(() => {
      const e = this.target();
      if (e.fake) { this.popFake(e); return; }
      if (kind === 'charm' && !FUP.unlocks.canCharm(e)) { this.say('charmMiniBossNo', { enemy: e.name }); return; }
      if (kind === 'hold' && this.holdWhy(e)) return;
      if (kind === 'distract' && e.boss && this.distractBossUsed) return;
      if (kind === 'sweet') e.sweetTalked = (e.sweetTalked || 0) + 1;   // one try per enemy (two with Persuasive)
      const chance = kind === 'hold' || kind === 'distract' ? 1 : this.rizzChanceNow(kind, e);
      this.rizzTried = true;      // Opening Line is used up by the first Rizz move
      this.player.rizzNext = 0;   // Distraction's bonus is used up
      if (Math.random() < chance) {
        const crowd = U.perkSum('rizzFocus');   // Crowd Pleaser: +Focus for every Rizz move that works
        if (crowd && !(kind === 'hold' && !e.windUntil)) this.addFocus(crowd);
        if (kind === 'hold' && !e.windUntil) {
          // (v1.79, Jesus) not winding up a big move: the turn is wasted, try again later
          this.say('holdMiss', { enemy: e.name });
          FUP.audio.sfx('boo');
        } else if (kind === 'hold') {
          this.holdUsed = true;
          this.endWindUp(e); e.gauge = 0;   // it loses this turn; the same big move comes next time
          this.popup(e.view, M.holdThought.emoji + ' WAIT', 'info');
          this.say('holdWin', { enemy: e.name });
          FUP.audio.sfx('charm');
        } else if (kind === 'distract') {
          if (e.boss) this.distractBossUsed = true;
          e.distracted = M.distract.missChance;
          this.popup(e.view, M.distract.emoji + ' DISTRACTED', 'info');
          this.say('distractWin', { enemy: e.name });
          FUP.audio.sfx('charm');
        } else if (kind === 'heckle') {
          C.addBuff(e, 'def', M.heckle.defMult, M.heckle.turns, 'Heckled');   // again = its turns start over
          this.popup(e.view, 'HECKLED', 'info');
          this.say('heckleWin', { enemy: e.name });
          FUP.audio.sfx('charm');
        } else if (kind === 'sweet') {
          this.sweetTalkGift(e);
        } else if (kind === 'hype') {
          const hTurns = FUP.unlocks.perkBest('hypeTurns', M.hype.turns), pep = U.perkBest('hypeDef', 0);
          C.addBuff(this.player, 'atk', M.hype.atkMult, hTurns, 'Hyped', true);
          if (pep) C.addBuff(this.player, 'def', pep, hTurns, 'Pep Talk', true);   // (v1.78) Pep Talk perk
          this.popup(this.playerSprite, 'HYPED', 'good', -40);
          this.say('hypeWin', { enemy: e.name });
          FUP.audio.sfx('charm');
        } else if (kind === 'charm') {
          this.popup(e.view, '💕', 'good');
          const tp = FUP.rizz.temper(e.key);
          this.say(tp ? 'temper_' + tp.id + '_win' : 'charmWin', { enemy: e.name });   // (v1.72) its temperament's line
          FUP.audio.sfx('charm');
          this.removeEnemy(e, 'charmed');
          this.crowdControl(e);   // (v1.78) Crowd Control perk: others may leave with it
        } else {
          const turns = bal.roastTurns + FUP.unlocks.perkSum('roastTurns');   // Smooth Talker perk
          const n = FUP.combat.roastLayer(e, U.perkBest('roastStacks', 1));   // (v1.78) Double Roast: a second layer
          const tag = n > 1 ? ' ' + n : '';
          C.addBuff(e, 'atk', 1 - bal.roastAtkDrop, turns, 'Roasted' + tag);
          if (FUP.unlocks.hasPerk('roastDef')) C.addBuff(e, 'def', 1 - bal.roastAtkDrop, turns, 'Roasted DEF' + tag);   // Rizz Mastery
          this.popup(e.view, 'ROASTED', 'info');
          this.say('roastWin', { enemy: e.name });
          FUP.audio.sfx('charm');
        }
      } else if (kind === 'charm') {
        this.charmFailed(e);   // (v1.72) a failed Charm rolls one of four results
      } else if (Math.random() < FUP.unlocks.perkSum('noEnrage')) {
        this.popup(e.view, 'unimpressed', 'info');   // Silver Tongue perk: no Enrage this time
        this.say('rizzFail', { enemy: e.name });
      } else {
        C.addBuff(e, 'atk', 1 + bal.enrageAtkBonus, bal.enrageTurns, 'Enraged');
        this.popup(e.view, 'ENRAGED', 'bad');
        FUP.fx.shake(this, 'enraged');
        this.say('rizzFail', { enemy: e.name });
        FUP.audio.sfx('boo');
      }
    }, { cat: 'rizz' });
  }

  // (v1.78) Crowd Control (Rizz 60): each other enemy (not bosses / mini-bosses) may leave too, as a full Charm
  crowdControl(e) {
    const ch = FUP.unlocks.perkSum('crowdLeave');
    if (!ch) return;
    let any = false;
    for (const o of this.liveReal()) {
      if (o === e || o.boss || o.miniBoss || !FUP.unlocks.canCharm(o) || Math.random() >= ch) continue;
      this.popup(o.view, '💕', 'good');
      this.removeEnemy(o, 'charmed');
      any = true;
    }
    if (any) this.say('crowdLeave', { enemy: e.name });
  }

  // (v1.72, plans/RIZZ_1.md) A failed Charm: flustered (skips a turn), you learn something, lose Focus, or angry.
  charmFailed(e) {
    const R = FUP.rizz, bal = FUP.balance, tp = R.temper(e.key);
    const res = R.failRoll(FUP.unlocks.hasPerk('calmCharm'));   // Silver Tongue: angry half as often
    const first = tp ? 'temper_' + tp.id + '_fail' : 'rizzFail';
    if (res === 'fluster') {
      e.flusterSkip = true;
      this.popup(e.view, 'FLUSTERED', 'info');
      this.say([first, 'charmFluster'], { enemy: e.name });
    } else if (res === 'learn') {
      R.learn(e.key);
      this.popup(e.view, tp ? tp.name.toUpperCase() : 'NOTED', 'info');
      this.say([first, tp ? 'charmLearn' : 'charmLearnPlain'], { enemy: e.name, temper: tp ? tp.name.toLowerCase() : '' });
    } else if (res === 'focus') {
      this.player.focus = Math.max(0, this.player.focus - bal.charmFail.focusLoss);
      this.popup(this.playerSprite, `-${bal.charmFail.focusLoss} Focus`, 'bad', -40);
      this.say([first, 'charmFocus'], { enemy: e.name });
    } else {
      FUP.combat.addBuff(e, 'atk', 1 + bal.enrageAtkBonus, bal.enrageTurns, 'Enraged');
      this.popup(e.view, 'ENRAGED', 'bad');
      FUP.fx.shake(this, 'enraged');
      this.say([first, 'charmAngry'], { enemy: e.name });
    }
    FUP.audio.sfx('boo');
  }

  // No running from the Guardian or the Pigeon Godfather.
  canFlee() { return !this.boss() && !this.liveReal().some(o => o.noFlee) && !this.noFleeTurns; }

  doFlee() {
    if (this.noFleeTurns) { this.say('ambushNoFlee'); return; }
    if (!this.canFlee()) { this.say('godfatherNoFlee'); return; }
    this.act(() => {
      if (FUP.unlocks.hasPerk('fleeAlways') || this.lesson || Math.random() < FUP.balance.fleeChance) {   // the lesson's Flee always works   // Smooth Exit perk
        this.say('fleeWin');
        this.endBattle('fled', true);
      } else {
        this.say('fleeFail');
        FUP.audio.sfx('error');
      }
    }, { cat: 'flee' });
  }

  // Sweet Talk worked: the enemy hands over one of its things (data/unlocks.js gifts).
  sweetTalkGift(e) {
    const run = FUP.run, list = FUP.unlocks.sweetGifts(e);
    const g = list[Math.floor(Math.random() * list.length)];
    let label, text;
    if (typeof g === 'object' && g.coins) {
      run.coins += g.coins; label = `+${g.coins} 🪙`; text = `${g.coins} coins`;
      FUP.audio.sfx('coins');
    } else {
      const ing = FUP.ingredients[g];
      text = `a ${ing.name}`;
      if (!run.addToBag(g)) { this.popup(e.view, 'bag full', 'info'); this.say('sweetFull', { enemy: e.name, item: text }); return; }
      label = `+${ing.emoji}`;
      FUP.audio.sfx('charm');
    }
    this.sweetGifts.push(label);
    this.popup(e.view, '🍬 ' + label, 'good');
    this.say('sweetWin', { enemy: e.name, item: text });
  }

  // lb = one Limit Break from data/balance.js (hits, power, healPct, ignoreDef)
  doLimit(lb = FUP.unlocks.limits()[0]) {
    this.act(() => {
      const p = this.player;
      p.limit = 0;
      this.cameras.main.flash(200, 255, 220, 120);
      FUP.fx.shake(this, 'limit');
      this.lunge(this.playerSprite, 2.5);
      this.say(lb.say || 'limit', { enemy: this.target().name });
      FUP.audio.sfx('limit');
      // Second Wind: heal first
      if (lb.healPct) {
        const before = p.hp;
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * lb.healPct));
        this.popup(this.playerSprite, '+' + (p.hp - before), 'good'); FUP.fx.burst(this, this.playerSprite.x, this.playerSprite.y, 'heal');
        FUP.audio.sfx('heal');
      }
      // Several hits (Flurry): if the target goes down, the rest go to the next enemy
      for (let i = 0; i < (lb.hits || 1); i++) {
        let e = this.target();
        if (!e || e.gone) e = this.liveReal()[0];
        if (!e) break;
        this.hitEnemy(e, lb.power, i * 160, lb.ignoreDef, { kind: 'limit' });
      }
      if (this.liveReal().length || this.killed.length) this.bigMoment(lb.name.toUpperCase() + '!', FUP.ui.colors.accent);
    }, { cat: 'limit' });
  }

  // o.kind: 'attack' (plain Attack) | 'skill' | 'counter' | 'limit'. o.guardBreak, o.element ('fire'), o.burn.
  hitEnemy(e, power, delay = 0, ignoreDef = false, o = {}) {
    if (!e || e.gone) return;
    if (e.fake) { this.time.delayedCall(delay, () => this.popFake(e)); return; }
    const kind = o.kind || 'attack';
    const guard = this.checkGuards(e, { ...o, kind });     // the Goblin's ledger, the Bouncer's Arms Crossed
    if (guard.blocked) return false;
    if (!e._voiceAt || this.time.now - e._voiceAt > 350) { e._voiceAt = this.time.now; this.time.delayedCall(delay, () => { if (!e.gone) FUP.audio.voice(e.key, 'h'); }); }   // (v1.63) it yelps when hit
    if (this.player.pushedBack && kind !== 'counter') { power *= FUP.enemies.storeWarden.signature.pushMult; this.player.pushedBack = false; }   // (v1.44) pushed back by the store's guardian
    const exec = e.hp / e.maxHp < FUP.unlocks.perkBest('executeBelow', 0) ? FUP.unlocks.perkBest('executeMult', 1) : 1;   // Executioner perk
    // v1.01: shots use Ranged ATK (+ shot crit, Piercing); melee on the back row is weaker while the front row stands
    const R = FUP.rangedData, U = FUP.unlocks, pierce = o.ranged ? U.perkBest('shotPierce', 0) : 0;
    const shooter = o.magic ? { ...this.player, atk: this.player.matk } : o.ranged ? { ...this.player, atk: this.player.ratk, crit: this.player.crit + R.shotCritAdd + U.perkSum('shotCrit') } : this.player;   // (v1.51) spells use Magic ATK
    const r = FUP.combat.damage(shooter, pierce ? { ...e, def: e.def * (1 - pierce) } : e, power * exec * this.rowMult(e, o) * (guard.mult || 1) * (kind === 'counter' ? 1 : this.deductMult), ignoreDef);
    if (!this.saidBack && this.rowMult(e, o) < 1) { this.saidBack = true; this.time.delayedCall(500, () => { if (!this.over) this.say('backRow'); }); }
    let em = o.element ? this.elementMult(e, o.element) : { mult: 1 };
    if (o.ranged && em.tag === 'weak') em = { ...em, mult: U.perkBest('ammoWeak', R.weakMult) };   // Weak Spot perk
    this.crackShell(e, kind, r.crit, o);   // (v1.19) the Rubble Crab: a Skill or a crit cracks its shell first
    r.amount = Math.max(1, Math.round(r.amount * em.mult * this.takenMult(e)));
    if (guard.bounce) {
      // Arms Crossed: it bounces back at you
      const back = Math.max(1, Math.round(r.amount * guard.bounce));
      this.time.delayedCall(delay, () => { if (e.view.active) this.popup(e.view, 'BOUNCED', 'info'); });
      this.time.delayedCall(delay + 150, () => { if (!this.over) { this.hurtPlayer({ amount: back, crit: false }, false); this.say('stanceBounce', { enemy: e.name }); } });
      return false;
    }
    this.applyDamage(e, r.amount, o.magic ? 'magic' : o.ranged ? 'ranged' : 'melee');
    this.noteFire(e, o.element);   // (v1.47) the Ridge Keeper: fire stops its next rebuild
    this.afterHitLanded(e, r.amount, kind);   // Hedgehog spikes, The Retainer (BattleSkills.js, v0.93)
    if (o.burn && e.hp > 0) e.burn = { dmg: Math.max(1, Math.round(e.maxHp * o.burn.pct)), turns: o.burn.turns };
    const big = r.crit || power >= 2 || em.tag === 'weak';
    this.time.delayedCall(delay, () => {
      if (!e.view.active) return;
      if (big) this.bigMoment(null);   // crits and huge hits freeze the fight for a beat
      this.popup(e.view, (r.crit ? 'CRIT ' : '') + r.amount, r.crit || em.tag === 'weak' ? 'crit' : 'ink');
      if (em.tag === 'weak') this.say('throwWeak'); else if (em.tag === 'resist') this.say('throwResist');
      FUP.audio.sfx(r.crit ? 'crit' : 'hit');
      FUP.fx.hit(this, e.view, 1);
      FUP.anim.once(e.pic, 'hurt');
      FUP.fx.burst(this, e.view.x, e.view.y - 10, r.crit ? 'crit' : 'hit');
      FUP.fx.shake(this, r.crit ? 'crit' : 'hit');
    });
    if (r.crit) this.say('playerCrit');
    this.afterDamage(e);
    return true;   // it landed
  }

  // After an enemy loses HP: did it die? Did the boss change phase?
  afterDamage(e) {
    this.onEnemyHurt(e);   // a squirrel drops the snack it stole (BattleSkills.js)
    if (e.hp <= 0) { this.removeEnemy(e, 'killed'); return; }
    if (e.boss) this.checkPhase(e);
    else this.checkLowHp(e);
  }

  // (v1.68) A family enemy at low health (data/families.js): its line, then calls for help / goes wild / begs
  checkLowHp(e) {
    const F = FUP.families, fam = !e.fake && !e.gone && !e.lowDone && F.of(e.key);
    if (!fam || e.hp > e.maxHp * F.lowHpAt || this.over) return;
    e.lowDone = true;
    this.say('fam_' + fam.id + '_low', { enemy: e.name });
    if (fam.lowHp === 'wild') e.wild = true;
    else if (fam.lowHp === 'beg') { e.begging = true; e.begSkip = true; }
    else if (fam.lowHp === 'help' && !(F.helpOnce && this.helpCalled)) {
      this.helpCalled = true;
      this.time.delayedCall(500, () => { if (!this.over) { this.spawnEnemy(e.key); FUP.audio.sfx('summon'); } });
    }
  }
  // (v1.68) GOES WILD: its big moves (a plain one, or a simple signature hit), used about twice as often
  wildMove(e) {
    const G = FUP.guard, safe = ['attack', 'swoop'];
    const list = (e.moves || []).filter(m => G.isBig(m));
    for (const v of Object.values(e.signature || {})) if (v && v.type && safe.includes(v.type) && G.isBig(v)) list.push(v);
    return list.length ? list[Math.floor(Math.random() * list.length)] : null;
  }

  // An enemy leaves the fight: killed, charmed, or (minions) running off after the boss dies.
  removeEnemy(e, how) {
    if (e.gone) return;
    e.gone = true;
    this.onEnemyGone(e, how);   // formations break, bodyguards fall, stolen food comes back
    if (how === 'killed') { this.killed.push(e); if (!e.fake) FUP.audio.voice(e.key, 'd'); }   // (v1.63) its last sound
    if (how === 'charmed') this.charmed.push(e);
    // XP right away, with a pop-up over the enemy (the results screen adds it all up)
    const at = { x: e.view.x, y: e.view.y - 90 };
    if (how === 'killed' && !e.fake && !this.practice) { FUP.facts.add(`kill:${e.key}`); if (e.boss || e.miniBoss) FUP.facts.add(`boss:${e.key}`); }
    const pm = this.practice ? FUP.run.battle.practiceXp : 1;   // (v1.70) practice: 10% (Straw Dummies 15%)
    if (how === 'killed' && e.xp) {
      // v1.01: XP split by who hurt it (shots + ranged skills = Ranged, everything else = Melee)
      const d = e.dmgBy || {}, tot = (d.melee || 0) + (d.ranged || 0) + (d.magic || 0);
      const ex = Math.round(e.xp * pm), rx = tot ? Math.round(ex * (d.ranged || 0) / tot) : 0, gx = tot ? Math.round(ex * (d.magic || 0) / tot) : 0, mx = ex - rx - gx;   // (v1.51) + Magic's share
      if (mx) { this.meleeXp += mx; FUP.skills.addXp('melee', mx, at); }
      if (rx) { this.rangedXp += rx; FUP.skills.addXp('ranged', rx, { x: at.x, y: at.y - 26 }); }
      if (gx) { const g = FUP.magic.xp(gx); this.magicXp += g; FUP.skills.addXp('magic', g, { x: at.x, y: at.y - 40 }); }   // (v1.51) fast early (data/magic.js xpBoost)
    }
    if (how === 'charmed' && e.xp) { const x = Math.round(e.xp * pm * FUP.balance.charmXpShare * FUP.unlocks.perkBest('charmXpMult', 1)); if (x) { this.rizzXp += x; FUP.skills.addXp('rizz', x, at); } }
    // Quests count kills and charms (not the fake Guardians from the Fever Dream, not practice copies)
    if (!e.fake && !this.practice && (how === 'killed' || how === 'charmed')) this.questNews.push(...FUP.quests.event(how === 'killed' ? 'kill' : 'charm', { enemy: e.key }));
    e.view.disableInteractive();
    e.tellText.setVisible(false);
    if (how === 'charmed' || how === 'flee') this.tweens.add({ targets: e.view, x: 1000, alpha: 0, duration: 900, ease: 'Sine.easeIn', onComplete: () => e.view.destroy() });
    else if (e.collapse) {   // (v1.59) her: she sinks down into her own fire, slowly (no spin, no poof)
      const pic = e.pic || e.view; if (pic.setTint) pic.setTint(0xff9a50);
      this.tweens.add({ targets: e.view, y: e.view.y + 50, alpha: 0, duration: 1800, ease: 'Sine.easeIn', onComplete: () => e.view.destroy() });
      FUP.fx.burst(this, e.view.x, e.view.y, 'crit', 900);
    } else {
      this.tweens.add({ targets: e.view, angle: 540, scale: 0, alpha: 0, duration: 700, ease: 'Back.easeIn', onComplete: () => e.view.destroy() });
      if (how === 'killed') { this.time.delayedCall(450, () => FUP.fx.burst(this, e.view.x, e.view.y, 'poof')); FUP.fx.shake(this, 'kill'); }
    }

    // Boss down: the fever breaks and the strays run.
    if (e.boss && !e.fake) {
      if (this.fever) this.endFever(true);
      for (const o of this.live()) this.removeEnemy(o, 'flee');
      if (this.isBossFight) this.time.delayedCall(400, () => this.say((e.say && e.say.flee) || 'allFlee'));
    }
    // Godfather down (or charmed): the family flies off.
    if (e.miniBoss && how !== 'flee') {
      const rest = this.live();
      for (const o of rest) this.removeEnemy(o, 'flee');
      if (rest.length) this.time.delayedCall(400, () => this.say('familyFlee'));
    }
    this.checkEnd();
  }

  checkEnd() {
    if (this.over || this.liveReal().length) return;
    const bossDead = this.killed.some(k => k.boss);
    if (bossDead) { this.say((this.killed.find(k => k.boss).say || {}).win || 'bossWin'); this.endBattle('boss', true); return; }
    this.endBattle(this.killed.length || !this.charmed.length ? 'win' : 'charmed', true);   // (a Debt Runner that ran off: still 'win')
    if (this.killed.length) { const k = this.killed[this.killed.length - 1]; this.say((k.say && k.say.win) || 'win', { enemy: k.name }); }   // (v1.40) a foe can have its own win line (Old Cinderback)
  }

  // ---------- Enemy turns ----------
  // Pick (and show) what this enemy does next.
  planMove(e) {
    // Summoners (the Pigeon Godfather): every `every` of his moves he calls for help
    if (e.summon) {
      const S = e.summon, family = this.liveReal().filter(o => o.key === S.minion).length;
      if ((e.movesDone + 1) % S.every === 0 && family < S.max) { e.nextMove = S.move; return; }
    }
    if (!e.boss) {
      // Signature tricks (BattleSkills.js) come first, then a normal move
      const sig = this.planSignature(e);
      if (sig) e.nextMove = sig; else FUP.combat.planEnemyMove(e);
      if (e.wild && !FUP.guard.isBig(e.nextMove) && Math.random() < FUP.families.wildChance) { const w = this.wildMove(e); if (w) e.nextMove = w; }   // (v1.68)
      return;
    }
    const b = e.bossRules, n = e.turnInPhase + 1, N = b.notice;
    const minions = this.liveReal().filter(o => o.minion).length, ST = b.settlement;
    if (e.settled > 0) e.nextMove = b.special.review;                               // the Senior Partner took your money: paperwork
    else if (ST && e.phase === ST.phase && FUP.run.coins > 0 && (n === ST.onTurn || (n > ST.onTurn && (n - ST.onTurn) % ST.every === 0))) e.nextMove = b.special.offer;
    else if (e.notice && e.notice.left <= 1) e.nextMove = N.slam;                        // Last Warning runs out: DOOR SLAM
    else if (n === b.feverOnTurn && !e.feverUsed[e.phase]) e.nextMove = b.special.fever;
    else if (N && n >= N.onTurn && !e.noticeUsed[e.phase] && !e.notice) e.nextMove = N.serve;
    else if (e.phase === 0 && n % b.summonEvery === 0 && minions < b.maxMinions) e.nextMove = b.special.summon;
    else if (e.phase === 2 && n % b.feedEvery === 0) e.nextMove = b.special.feed;
    else if (this.phaseMove(e, n)) e.nextMove = this.phaseMove(e, n);   // Phase D bosses: a set move every few turns in a phase
    else if (e.signature && (e.sigPlan = this.planSignature(e))) e.nextMove = e.sigPlan;   // (v1.39) a boss with a signature trick (the Causeway Serpent)
    else FUP.combat.planEnemyMove(e);
  }

  // bossRules.phaseMoves (data/enemies.js, Phase D): [{ phase, every, move }]. The page-eating move waits while it's still chewing.
  phaseMove(e, n) {
    const pm = (e.bossRules.phaseMoves || []).find(x => x.phase === e.phase && n % x.every === 0);
    if (!pm || (pm.move.type === 'chew' && e.chewing)) return null;
    return pm.move;
  }

  enemyAct(e, wound = false) {   // wound: it already wound up (and called out) for this move
    const C = FUP.combat, m = e.nextMove, p = this.player;
    e.gauge = 0;
    if (!this.enemyTurnStart(e)) return;   // burning; last move's guard / audit ends (BattleSkills.js)
    if (e.mark && --e.mark.turns < 0) e.mark = null;   // (v1.73) a mark fades after markTurns of its turns
    if (e.begSkip) { e.begSkip = false; this.popup(e.view, '🙏', 'info', -40); C.tickBuffs(e); return; }   // (v1.68) BEGS: skips this attack (same move next time)
    if (e.chokeSkip) { e.chokeSkip = false; this.popup(e.view, '😷', 'info', -40); C.tickBuffs(e); return; }   // (v1.73) Bad Smoke: it chokes, skips this attack
    if (e.flusterSkip) { e.flusterSkip = false; this.popup(e.view, '😳', 'info', -40); C.tickBuffs(e); return; }   // (v1.72) FLUSTERED by a failed Charm: skips this attack
    FUP.anim.once(e.pic, 'attack');
    if (!wound) FUP.audio.voice(e.key, 'a');   // (v1.63) its own voice as it attacks
    // Confused (Rubber Chicken's SQUEAK): this move hits itself instead
    if (e.confused && e.boss && FUP.balance.bossConfuse.skip) {   // v1.01: a confused boss loses its move instead of hitting itself
      e.confused = false;
      this.popup(e.view, 'SKIPS ITS MOVE', 'info', -40);
      this.say('bossConfused', { enemy: e.name });
      e.movesDone++;
      C.tickBuffs(e);
      if (!this.over && !e.gone) this.planMove(e);
      return;
    }
    if (e.confused) {
      e.confused = false;
      e.formation = false;   // a confused signaller forgets the formation
      const r = C.damage(e, e, this.weapon.special.confusePower || 0.8);
      this.applyDamage(e, r.amount);
      this.popup(e.view, String(r.amount), 'ink');
      FUP.audio.sfx('hit');
      FUP.fx.hit(this, e.view, 1);
      this.say('confusedHit', { enemy: e.name });
      this.afterDamage(e);
      e.movesDone++;
      C.tickBuffs(e);
      if (!this.over && !e.gone) this.planMove(e);
      return;
    }
    this.lunge(e.view, -1);   // (v1.79) no move name as it lands (like FF7)

    if (this.actSignature(e, m)) {
      // handled: ledger, stance, audit, formation, bodyguard, eating your snack, Last Warning
    } else if (m.type === 'attack' || m.type === 'steal') {
      const mk = this.markMult(e);   // (v1.22) Old Carrow: marked, his hits climb
      const landed = this.strike(e, m.power * (1 + (e.billable || 0)) * this.packMult(e) * this.heatMult(e) * mk, m.power * mk >= 1.5, !!m.slam, m.counterMult || 1);
      if (this.marked && e.signature && e.signature.id === 'mark') this.marked++;   // Perfect Block / Riposte can stop it (billable: the Senior Partner)
      if (landed && m.poison && !this.over) this.addPoison(m.poison);
      if (landed && m.burnYou && !this.over) this.addBurn();   // (v1.80) Coal Golem
      if (landed && m.dim && !this.over) this.addDim();        // (v1.80) Lamp Moth
      if (m.type === 'steal' && landed && !this.over) {
        if (this.satchel.length) {
          const [item] = this.satchel.splice(Phaser.Math.Between(0, this.satchel.length - 1), 1);
          if (e.signature && e.signature.id === 'hoarder') e.stolen = item;   // it'll eat it next turn unless you hit it
          this.popup(this.playerSprite, 'lost ' + item.emoji, 'info', -40);
          this.say('stolen', { item: item.name, enemy: e.name });
          const sub = this.menuMode === 'eat' || this.menuMode === 'throw';
          this.setMenu(sub && this.satchel.length === 0 ? 'main' : this.menuMode);
        } else {
          this.say('stolenNothing', { enemy: e.name });
        }
      }
    } else if (m.type === 'lungeAlly') {
      this.lungeAlly(e, m);   // v1.12: goes for the ally; Defend and you take it instead
    } else if (m.type === 'debuff') {
      // Lowers one of YOUR stats (the Mold Accountant's Itemized Deduction)
      C.addBuff(p, m.stat, m.mult, m.turns, m.label);
      this.popup(this.playerSprite, m.label.toUpperCase(), 'bad', -40);
      this.say('enemyDebuff', { enemy: e.name });
    } else if (m.type === 'buff') {
      C.addBuff(e, m.stat, m.mult, m.turns, m.label, true);
      this.popup(e.view, m.label.toUpperCase(), 'info');
      this.say('enemyBuff', { enemy: e.name });
    } else if (m.type === 'summon' && e.summon) {
      // The Godfather calls the family
      if (this.liveReal().filter(o => o.key === e.summon.minion).length < e.summon.max) {
        this.spawnEnemy(e.summon.minion);
        this.say(e.summon.line || 'godfatherSummon');   // (v1.49) the Leftover King has his own
        FUP.audio.sfx('summon');
      }
    } else if (m.type === 'summon') {
      if (this.liveReal().filter(o => o.minion).length < e.bossRules.maxMinions) {
        this.spawnEnemy(e.bossRules.minion);
        this.say('bossSummon');
        FUP.audio.sfx('summon');
      }
    } else if (m.type === 'lateFee') {
      // Moss Goblin: a light hit, and he helps himself to some of your coins
      const landed = this.strike(e, m.power, false);
      const take = landed && FUP.run.coins > 0 ? Math.max(1, Math.floor(FUP.run.coins * m.steal * (1 - (p.stealLess || 0)))) : 0;
      if (!this.over && landed) {
        if (take > 0) {
          FUP.run.coins -= take;
          this.popup(this.playerSprite, `-${take} 🪙`, 'bad', -40);
          this.say('lateFee', { item: take });
          FUP.audio.sfx('coins');
        } else this.say('lateFeeBroke');
      }
    } else if (m.type === 'rally') {
      // Coo Menacingly: every pigeon in the fight gets the buff
      for (const o of this.liveReal().filter(o => o.pigeon)) {
        C.addBuff(o, m.stat, m.mult, m.turns, m.label, o === e);
        this.popup(o.view, m.label.toUpperCase(), 'info');
      }
      this.say('pigeonRally');
    } else if (m.type === 'feed') {
      this.strike(e, m.power, false);
      const keyHolder = (p.effects || []).includes('coinGuard');   // the Master Key: no Feeding Time
      const take = keyHolder ? 0 : Math.floor(FUP.run.coins * e.bossRules.feedTake * (1 - (p.stealLess || 0)));
      if (take > 0) {
        FUP.run.coins -= take;
        this.popup(this.playerSprite, `-${take} 🪙`, 'bad', -40);
        this.say('bossFeed', { item: take });
        FUP.audio.sfx('coins');
      } else {
        this.say('bossFeedBroke');
      }
    } else if (m.type === 'fever') {
      this.startFever(e);
    }

    e.movesDone++;
    if (e.boss && !this.over) {
      this.bossTurnEnd(e, m);   // Strays share spores (heal it), the Last Warning counts down
      e.turnInPhase++;
      if (e.phase === 1 && e.bossRules.poisonPerTurn) this.addPoison(e.bossRules.poisonPerTurn); // Spore Season (the Guardian)
    }
    C.tickBuffs(e);
    if (!this.over && !e.gone) this.planMove(e);
  }

  // (v1.80) A Coal Golem's hit: burning for a few of your turns (a new burn starts the count again)
  addBurn() {
    const p = this.player, B = FUP.balance.caveBurn;
    if (!p.burn) this.popup(this.playerSprite, '🔥 BURNING', 'bad', -80);
    p.burn = B.turns;
    if (!this.saidBurn) { this.saidBurn = true; this.time.delayedCall(700, () => { if (!this.over) this.say('golemBurn'); }); }
  }
  // (v1.80) A Lamp Moth's hit: your ATK drops a little more each time (up to `max` stacks), for a few turns
  addDim() {
    const p = this.player, D = FUP.balance.caveDim;
    p.dim = Math.min(D.max, (p.buffs.some(b => b.label === 'Dimmed') ? p.dim : 0) + 1);
    FUP.combat.addBuff(p, 'atk', 1 - D.per * p.dim, D.turns, 'Dimmed', true);
    this.popup(this.playerSprite, `🕯️ DIMMED x${p.dim}`, 'bad', -80);
    if (!this.saidDim) { this.saidDim = true; this.time.delayedCall(700, () => { if (!this.over) this.say('mothDim'); }); }
  }

  addPoison(n) {
    const p = this.player, max = FUP.balance.poisonMaxStacks;
    if (p.poison >= max) return;
    p.poison = Math.min(max, p.poison + n);
    this.popup(this.playerSprite, `☠️ x${p.poison}`, 'info', -80);
    if (!this.saidPoison) { this.saidPoison = true; this.time.delayedCall(700, () => { if (!this.over) this.say('poisonFirst'); }); }
  }

  // ---------- Boss phases ----------
  checkPhase(e) {
    const phases = e.bossRules.phases, ratio = e.hp / e.maxHp;
    let phase = 0;
    phases.forEach((ph, i) => { if (ratio < ph.below) phase = i; });
    if (phase <= e.phase) return;
    e.phase = phase;
    e.turnInPhase = 0;
    this.planMove(e);
    this.cameras.main.flash(300, 200, 120, 255);
    FUP.fx.shake(this, 'boss');
    this.say(((e.say && e.say.phase) || 'bossPhase') + phase);
    const AS = e.bossRules.associates;   // the Senior Partner calls in his associates (v0.93)
    if (AS && phase === AS.phase) AS.foes.forEach((k, i) => this.time.delayedCall(300 + i * 250, () => { if (!this.over) { this.spawnEnemy(k, { associate: true }); FUP.audio.sfx('summon'); } }));
    FUP.audio.sfx('phase');
    if (this.sigPhase) this.sigPhase(e, phase);   // (v1.80) the Old Sleeper wakes / cracks open
    // (v1.79) no PHASE banner: the flash, the shake, the sound and the narrator show the change
  }

  // ---------- Fever Dream ----------
  startFever(boss) {
    const b = boss.bossRules;
    boss.feverUsed[boss.phase] = true;
    this.fever = b.feverTurns;

    // The real one and the fakes get shuffled into the same spots.
    const spots = Phaser.Utils.Array.Shuffle(BATTLE_SLOTS.fever.slice());
    this.moveEnemy(boss, spots[0]);
    this.fakes = [];
    for (let i = 1; i <= b.fakes; i++) this.fakes.push(this.spawnEnemy(boss.key, { fake: true, pos: spots[i] }));
    this.setTarget(Phaser.Utils.Array.GetRandom([boss, ...this.fakes]));

    // Wavy, colourful screen
    const cam = this.cameras.main;
    if (this.renderer.type === Phaser.WEBGL && cam.postFX) this.feverFx = cam.postFX.addColorMatrix();
    cam.setRotation(-0.02);
    this.feverTween = this.tweens.add({ targets: cam, rotation: 0.02, zoom: 1.04, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.say('feverStart');
    FUP.audio.sfx('fever');
    this.setMenu('main');
  }

  endFever(silent = false) {
    this.fever = 0;
    for (const f of this.fakes || []) if (!f.gone) this.popFake(f, true);
    this.fakes = [];
    const cam = this.cameras.main;
    if (this.feverFx) { cam.postFX.remove(this.feverFx); this.feverFx = null; }
    if (this.feverTween) { this.feverTween.stop(); this.feverTween = null; }
    cam.setRotation(0).setZoom(1);
    if (!silent) this.say('feverEnd');
  }

  // A fake Guardian vanishes. If you hit it, you wasted your turn.
  popFake(e, quiet = false) {
    if (e.gone) return;
    e.gone = true;
    e.view.disableInteractive();
    this.tweens.add({ targets: e.view, alpha: 0, scale: 1.4, duration: 350, onComplete: () => e.view.destroy() });
    if (!quiet) { this.popup(e.view, 'FAKE!', 'info'); this.say('feverFake'); }
  }

  hurtPlayer(r, heavy, prefix = '') {
    const p = this.player, bal = FUP.balance;
    if (p.ward && p.ward.turns > 0 && !prefix) r = { ...r, amount: Math.max(1, Math.round(r.amount * p.ward.mult)) };   // (v1.51) Ward
    p.hp = Math.max(0, p.hp - r.amount);
    // Unbreakable perk: once per fight, a killing blow leaves you at 1 HP
    if (p.hp <= 0 && !this.usedUnbreakable && FUP.unlocks.hasPerk('unbreakable')) {
      this.usedUnbreakable = true; p.hp = 1;
      this.time.delayedCall(10, () => { if (!this.over) this.bigMoment('UNBREAKABLE!', FUP.ui.colors.good); });
    }
    this.popup(this.playerSprite, prefix + (r.crit ? 'CRIT ' : '') + '-' + r.amount, r.crit ? 'crit' : 'bad');
    FUP.audio.sfx(prefix ? 'poison' : 'hurt');
    FUP.fx.hit(this, this.playerSprite, -1);
    if (this.playerSprite.heroPlay) this.playerSprite.heroPlay('hurt');
    FUP.fx.burst(this, this.playerSprite.x, this.playerSprite.y - 10, prefix ? 'poison' : 'hurt');
    FUP.fx.shake(this, r.crit ? 'crit' : heavy ? 'heavy' : 'hurt');
    if (r.crit) this.say('enemyCrit', { enemy: (this.target() || {}).name });
    this.addLimit(r.amount / p.maxHp * 100 * bal.limitPerPercentHpLost);
    if (!prefix) this.addFocus(FUP.balance.focus.perHit);   // getting hit builds Focus (not poison)

    if (p.hp <= 0 && (FUP.run.battle || {}).tutorial) p.hp = 1;   // Orientation Isle: the dummy can't kill you (v0.62)
    if (p.hp <= 0) this.endBattle('lose');
    else this.saveMidFight();
    if (p.hp <= 0) return;
    if (!this.saidLowHp && p.hp < p.maxHp * 0.3) { this.saidLowHp = true; this.say('lowHp'); }
  }

  addLimit(amount) {
    const p = this.player, max = FUP.balance.limitMax;
    const was = p.limit;
    amount *= FUP.unlocks.perkBest('limitRate', 1);              // Melee Mastery perk
    p.limit = Math.min(max, p.limit + amount);
    if (was < max && p.limit >= max && !this.over) {
      this.say('limitReady');
      if (this.menuMode === 'main') this.setMenu('main');
    }
  }

  // ---------- v1.12: an ally standing with you (run.battle.ally = a villager id; numbers: data/village.js npcs[id].fight) ----------
  // They don't act. Moves of type 'lungeAlly' go for them; if you Defended that turn you take it instead.
  // Knocked out = the fight starts again from the top (your HP and the enemies' as they were). The trip carries on.
  setupAlly(rb) {
    this.ally = null;
    if (!rb.ally) return;
    const ui = FUP.ui, c = ui.colors, n = FUP.villageData.npcs[rb.ally], f = n.fight || { hp: 60, def: 4 };
    this.ally = { npc: rb.ally, name: n.name.replace('The ', ''), hp: f.hp, maxHp: f.hp, def: f.def, buffs: [] };
    this.startHp = this.player.hp;
    const pic = ui.sprite(this, 118, 352, n.sprite, n.emoji, 56).setOrigin(0.5, 1).setDepth(299);
    if (this.textures.exists(n.sprite)) pic.setScale(pic.scaleX * 2);
    if (n.tint && pic.setTint) pic.setTint(n.tint);
    this.ally.pic = pic;
    ui.text(this, 118, 360, this.ally.name, 12, c.ink, { stroke: c.stroke, strokeThickness: 3 }).setOrigin(0.5, 0).setDepth(301);
    this.ally.bar = ui.bar(this, 78, 378, 80, 8, c.hp);
    this.ally.bar.bg.setDepth(301); this.ally.bar.fill.setDepth(302);
  }
  lungeAlly(e, m) {
    const A = this.ally;
    if (!A || A.hp <= 0) { this.strike(e, m.power, false); return; }
    if (this.player.defending) { this.say('allyCovered'); this.strike(e, m.power, false); return; }
    const r = FUP.combat.damage(e, A, m.power);
    A.hp = Math.max(0, A.hp - r.amount);
    A.bar.set(A.hp / A.maxHp);
    this.popup(A.pic, '-' + r.amount, 'bad');
    FUP.fx.hit(this, A.pic, -1);
    FUP.audio.sfx('hurt');
    if (A.hp > 0) { this.say('wolfLunge'); return; }
    // Knocked out: start the fight again
    this.say('allyDown');
    this.bigMoment('TRY AGAIN!', FUP.ui.colors.crit);
    this.player.hp = this.startHp;
    A.hp = A.maxHp; A.bar.set(1);
    for (const o of this.enemies) if (!o.gone) { o.hp = o.maxHp; o.gauge = 0; o.buffs = []; }
    this.player.gauge = 0;
    this.saveMidFight();
  }

  // ---------- End of fight ----------
  // result: 'win' | 'charmed' | 'fled' | 'lose' | 'boss' (beat the Guardian)
  endBattle(result, alreadySaid = false) {
    if (this.over) return;
    this.over = true;
    // (v1.72) Knowing an enemy: each kind you beat, charmed or fed counts one fight (not practice, the lesson or the dummy)
    if (['win', 'charmed', 'boss'].includes(result) && !this.practice && !this.lesson && !this.fever)
      FUP.rizz.finishedFight([...this.killed, ...this.charmed].filter(e => !e.fake && e.key !== 'trainingDummy').map(e => e.key));
    if (this.lesson) this.lessonEnd();
    if (this.fever) this.endFever(true);
    this.setMenu('none');
    for (const e of this.enemies) if (!e.gone) e.tellText.setVisible(false);
    if (!alreadySaid) {
      const who = (this.boss() || this.target() || {}).name;
      const bs = (this.boss() || {}).say || {};
      this.say(result === 'lose' ? (this.practice ? 'bruiseLose' : this.isBossFight ? (bs.lose || 'bossLose') : 'lose') : 'win', { enemy: who });   // (v1.70) practice: no death line
    }
    if (result === 'fled') {
      this.tweens.add({ targets: [this.playerSprite, this.weaponSprite], x: '-=400', duration: 600, ease: 'Sine.easeIn' });
    } else if (result === 'lose') {
      this.tweens.add({ targets: [this.playerSprite, this.weaponSprite], angle: -90, alpha: 0.4, duration: 600 });
      if (!this.practice) FUP.quests.lostEscort();   // v1.12: anyone walking with you goes back home
    }
    // Music stops; a little tune says how it went
    FUP.audio.stopMusic();
    FUP.audio.sfx({ lose: 'lose', fled: 'flee', boss: 'fanfare' }[result] || 'win');
    this.time.delayedCall(1300, () => FUP.progressUi.release(this, () => this.showResults(result)));   // (v1.62) the level-up screens first, then the results
  }

  showResults(result) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, run = FUP.run;
    if (this.practice) { this.showPractice(result); return; }   // (v1.70) the Drill Yard
    const survived = result !== 'lose';
    const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
    const p = this.player;
    run.hp = p.hp; // health carries to camp and the next fight
    run.limit = p.limit; // so does the Limit bar
    if (run.battle) {
      run.battle.result = result === 'boss' ? 'win' : result; // the Forest needs to know how it ended
      run.battle.pigeonKills = this.killed.filter(e => e.key === 'pigeon').length; // revenge rule
      run.battle.survivors = this.liveReal().length;                              // a flock you ran from
    }
    if (survived) run.fights++;
    if (survived && run.forest) run.forest.fights++;

    const lines = [];
    if (survived && result !== 'fled') {
      // XP, coins and drops
      const meleeXp = this.meleeXp, rizzXp = this.rizzXp, L = this.startLevels;
      const paid = FUP.unlocks.hasPerk('charmCoins') ? [...this.killed, ...this.charmed] : this.killed;   // Fan Club perk
      const coins = Math.round(paid.reduce((s, e) => s + (e.coins || 0), 0) * (1 + (FUP.friends ? FUP.friends.perk('fightCoins') : 0)));   // (v1.77) Mr. Tally at 5 hearts
      run.coins += coins;
      const gained = [];
      const lvl = id => FUP.skills.level(id) > L[id] ? ` · LEVEL ${FUP.skills.level(id)}!` : '';
      if (meleeXp) gained.push(`+${meleeXp} Melee XP` + lvl('melee'));
      if (this.rangedXp) gained.push(`+${this.rangedXp} Ranged XP` + lvl('ranged'));
      if (this.magicXp) gained.push(`+${this.magicXp} Magic XP` + lvl('magic'));   // (v1.51)
      if (rizzXp) gained.push(`+${rizzXp} Rizz XP` + lvl('rizz'));
      if (coins) gained.push(`+${coins} 🪙 (${run.coins} total)`);
      const kept = [], lost = [];
      for (const e of [...this.killed, ...this.charmed]) { const l = run.loot(e.key); kept.push(...l.kept); lost.push(...l.lost); }
      // Slingshot ammo from some enemies (v1.01, data/ranged.js drops: squirrels leave acorns)
      const ammoGot = {};
      for (const e of this.killed) { const dr = FUP.rangedData.drops[e.key]; if (dr && Math.random() < dr.chance) ammoGot[dr.ammo] = (ammoGot[dr.ammo] || 0) + run.addAmmo(dr.ammo, dr.count); }
      const show = ids => ids.map(id => FUP.ingredients[id].emoji).join(' ');
      lines.push(`Fight time: ${fmt(this.elapsed)}`, ...gained);
      if (kept.length) lines.push(`Dropped: ${show(kept)}`);
      const ammoLine = Object.entries(ammoGot).filter(([, n]) => n > 0).map(([id, n]) => `${FUP.rangedData.ammo[id].emoji} +${n}`).join(' ');
      if (ammoLine) lines.push(`Ammo: ${ammoLine}`);
      if (this.sweetGifts.length) lines.push(`🍬 Sweet-talked: ${this.sweetGifts.join(' ')}`);
      if (lost.length) lines.push(`Backpack full. Left behind: ${show(lost)}`);
      // Gear drops (normal enemies sometimes, the Guardian always)
      for (const e of this.killed) {
        if (e.noGear) continue;   // the training dummy drops nothing
        const chance = (run.battle && run.battle.gearChanceMult) || 1;   // a raid ambush: x2
        const tier = (run.battle && run.battle.dropTier) || 1;            // the region's dropTier (G1): never better than its shop tier
        const item = FUP.gear.rollDrop(!!(e.boss || e.gearMin), Math.random, e.gearMin, chance, tier);   // Godfather: always Rare+
        // Drops go in your backpack (v0.41); no room = left behind
        if (item) { if (run.addGear(item)) { lines.push(`🎁 ${item.rarity} gear: ${item.name} (in your backpack)`); this.gotGear = true; } else lines.push(`🎁 ${item.rarity} ${item.name} dropped, but your backpack is full. Left behind.`); }
        // Boss chase drops (G1, data/gear.js bossDrops): each row rolls on its own, plain chance
        if ((e.boss || e.miniBoss) && FUP.gearData.bossDrops[e.key]) {
          const got = FUP.gear.rollChase(e.key);
          for (const d of got) {
            lines.push(d.lost ? `★ RARE DROP: ${d.emoji} ${d.name}, but your backpack is full. It rolls away. Painful.` : `★ RARE DROP: ${d.emoji} ${d.name}${d.place ? ' (a trophy: place it on your plot)' : d.hat ? ' (a hat: wear it from the backpack, Wardrobe)' : ' (in your backpack)'}`);
            if (d.gear) this.gotGear = true;
          }
          if (got.length) { this.time.delayedCall(200, () => { this.bigMoment('RARE DROP!', FUP.ui.colors.accent); this.say('chaseDrop'); FUP.audio.sfx('fanfare'); }); }
          // Nothing hidden: what this boss can drop and the odds of each (✓ = you've had it before)
          lines.push('Rare drops: ' + FUP.gear.chaseInfo(e.key).map(c => `${c.name} ${c.rateText}${c.found ? ' ✓' : ''}`).join(' · '));
        }
      }
      for (const name of this.movedIn) lines.push(`🏡 The ${name.replace(/^The /, '')} followed you home. It lives on your plot now.`);   // (v1.70) Freeloaders
      lines.push(`HP left: ${p.hp}/${p.maxHp}`);
    } else if (result === 'fled' && run.battle && run.battle.lessonDone) {
      lines.push(FUP.tutorialData.lesson.resultLine);   // Orientation Isle: the combat lesson ended (BattleLesson.js)
    } else if (result === 'fled') {
      const kept = [this.meleeXp && `+${this.meleeXp} Melee XP`, this.rangedXp && `+${this.rangedXp} Ranged XP`, this.magicXp && `+${this.magicXp} Magic XP`, this.rizzXp && `+${this.rizzXp} Rizz XP`].filter(Boolean);
      lines.push(kept.length ? `You keep the XP you earned (${kept.join(', ')}).` : 'No XP.', 'No dignity. No ingredients.', `HP left: ${p.hp}/${p.maxHp}`);
    } else if (run.isHardcore()) {
      lines.push(`You lasted ${fmt(this.elapsed)}.`, 'Hardcore: your levels, cookbook, coins and bag are gone.', 'Start a new life.');
    } else {
      // Normal mode: everything you carried and wore goes into a grave (src/systems/grave.js)
      const dug = FUP.grave.dig();
      const G = FUP.grave.state;
      lines.push(Phaser.Utils.Array.GetRandom(FUP.narrator[dug.replaced ? 'graveReplaced' : 'graveDeath']),
        `Your bag, satchel, ${G.coins} 🪙 and worn gear are in a grave in ${FUP.forest.area(G.region).name}.`,
        `Get back to it within ${FUP.runData.grave.minutes} minutes of play.`,
        'You wake up at home with full HP.');
    }

    // Beat the Guardian: the run is over. Show the run summary too.
    // v1.00 fix: the raid's Guardian used the same `office` flag as the Senior Partner (v0.93), so beating him in the
    // raid sent you back to the Deep Woods and never counted for The Bowl. Map offices now use `worldOffice`.
    const shrine = !!(run.battle && (run.battle.shrine || run.battle.worldOffice));   // fed at the Forest Edge shrine (v0.82) / a boss office in a region (v0.93): the trip goes on
    if (result === 'boss') for (const k of this.killed.filter(o => o.boss)) this.questNews.push(...FUP.quests.event('bossDown', { enemy: k.key }));   // any boss (the Notary, the shrine Guardian...)
    if (result === 'boss' && run.forest && run.battle && run.battle.worldOffice) {   // the Senior Partner / the Notary / (v1.39) a lair boss: back to the region
      const L = run.battle.lair;
      if (L) {   // (v1.39) the Causeway Serpent: it rests 20 minutes of play; the first win opens the road east
        FUP.facts.set('lair:' + L.boss, Math.floor(FUP.clock.now()) + 1);
        if (L.opens && !FUP.facts.has(L.opens)) { FUP.facts.set(L.opens, 1); lines.push('🛤️ The old road east is open.'); }
      }
    }
    else if (result === 'boss' && run.forest) {
      this.questNews.push(...FUP.quests.event('boss', { time: run.forest.time }));
      if (shrine) lines.push(...FUP.shrine.reward(run.battle.stars || 1));
      else this.storeChoice = !!(run.forest.raid && FUP.raid.canOpenStore());   // (v1.43) the Guardian in the raid: the iron door behind his desk (Main Quest 1)
    }
    if (!survived && run.isHardcore()) FUP.save.wipe();   // hardcore: this life is over, the save goes with it
    else if (!survived) FUP.save.write(false);             // normal: save the grave right away
    else if (this.questNews.length) lines.push(`📜 Quest done: ${this.questNews.join(', ')}!`);
    if (survived) lines.push(...FUP.quests.takeNews().slice(0, 3));
    if (survived) lines.push(...FUP.paperwork.takeNews().filter(l => l.startsWith('📎')));   // (v1.76) a Paperwork task filed in this fight   // what a quest step said or handed you (v0.82: the Guardian's last words, the bowl)

    const deadBoss = this.killed.find(k => k.boss);
    const ownTitle = this.killed.find(k => k.winTitle && !k.boss);   // (v1.59) her fight ends with its own title (a stand-in), not VICTORY
    const titles = { win: ownTitle ? ownTitle.winTitle : 'VICTORY', lose: this.isBossFight ? 'SHOWN THE DOOR' : 'YOU DIED', charmed: 'CHARMED', fled: 'ESCAPED', boss: (deadBoss && deadBoss.winTitle) || 'GUARDIAN DEFEATED' };
    const colors = { win: c.good, lose: c.bad, charmed: FUP.look.hex('p2'), fled: c.dim, boss: c.accent };
    ui.shade(this, 0.7).setDepth(500);
    FUP.ui.panel(this, W / 2 - 250, 110, 500, 370, 'panel').setDepth(501);
    if (result === 'fled' && run.battle && run.battle.lessonDone) titles.fled = 'LESSON DONE';
    ui.title(this, W / 2 - 250, 158, 500, titles[result], { tone: result === 'boss' ? 'gold' : result, size: result === 'boss' ? 36 : 44, h: 62, lift: 31, maxW: 480 }).setDepth(502);   // v1.82: a ribbon in the mood of the result
    ui.text(this, W / 2, 300, lines.join('\n'), 18, c.ink, { align: 'center', lineSpacing: 7, wordWrap: { width: 460 } }).setOrigin(0.5).setDepth(502);

    let label, go;
    if (!survived && run.isHardcore()) { label = 'New life'; go = () => this.scene.start('Start'); }
    else if (!survived) { label = '🏠 Wake up at home'; go = () => this.scene.start('Village', { from: 'respawn' }); }
    else if (shrine) { const r = run.battle.worldOffice && run.forest && FUP.world.region(run.forest.area); label = r ? `🌿 Back to the ${r.name.replace('Soggy ', '')}` : '🌲 Back to the Forest'; go = () => this.scene.start('World', {}); }   // the shrine (v0.82) / a boss office (v0.93)
    else if (result === 'boss') { label = '🛝 Exit Chute'; go = () => this.exitChute(); }
    else if (run.battle && run.battle.tutorial) { label = '🏝️ Back to the island'; go = () => this.scene.start('World', { from: 'tutorialFight' }); }   // Orientation Isle (v0.62)
    else if (run.forest && run.forest.raid && !this.isBossFight) { label = '🚪 Back to the basement'; go = () => this.scene.start('Raid', {}); }
    else if (run.forest && !this.isBossFight) { label = '🌲 Back to the Forest'; go = () => this.scene.start('World', {}); }
    else if (run.forest) { label = '🔥 Back to camp'; go = () => this.scene.start('Cook', { mode: 'campfire' }); }
    else { label = '🏘️ Back to Foopville'; go = () => this.scene.start('Village', { from: 'run' }); }
    const next = ui.button(this, this.storeChoice ? W / 2 - 245 : W / 2 - 120, 420, 240, 46, label, go, { hot: true });
    next.rect.setDepth(502); next.txt.setDepth(503);
    if (this.storeChoice) {   // (v1.43) a second way out: through the iron door, into the elders' store
      const door = ui.button(this, W / 2 + 5, 420, 240, 46, FUP.raidData.store.doorButton, () => this.intoStore(), {});
      door.rect.setDepth(502); door.txt.setDepth(503);
    }
  }

  // (v1.70) The end of a Drill Yard practice fight: your HP and Limit are put back, nothing else changes. Back to the yard.
  showPractice(result) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, run = FUP.run, b = run.battle || {};
    run.hp = b.hp === undefined ? run.hp : b.hp;
    run.limit = b.limit === undefined ? run.limit : b.limit;
    const xp = [this.meleeXp && `+${this.meleeXp} Melee XP`, this.rangedXp && `+${this.rangedXp} Ranged XP`, this.magicXp && `+${this.magicXp} Magic XP`, this.rizzXp && `+${this.rizzXp} Rizz XP`].filter(Boolean);
    const lines = [Phaser.Utils.Array.GetRandom(FUP.narrator[result === 'lose' ? 'bruiseLose' : result === 'fled' ? 'bruiseFled' : 'bruiseWin']),
      xp.length ? xp.join(', ') : 'No XP.', 'Practice copy: no loot. Your HP is back where it was.'];
    ui.shade(this, 0.7).setDepth(500);
    ui.panel(this, W / 2 - 250, 110, 500, 370, 'panel').setDepth(501);
    ui.title(this, W / 2 - 250, 158, 500, result === 'lose' ? 'DOWN, NOT OUT' : 'DRILL DONE', { tone: result === 'lose' ? 'lose' : 'win', size: 40, h: 62, lift: 31, maxW: 480 }).setDepth(502);
    ui.text(this, W / 2, 300, lines.join('\n'), 17, c.ink, { align: 'center', lineSpacing: 7, wordWrap: { width: 460 } }).setOrigin(0.5).setDepth(502);
    const next = ui.button(this, W / 2 - 120, 420, 240, 46, '💂 Back to the Drill Yard', () => this.scene.start('House', { room: b.room, from: 'practice' }), { hot: true });
    next.rect.setDepth(502); next.txt.setDepth(503);
    FUP.save.write();
  }

  // (v1.43) Through the iron door behind the Guardian's desk: the elders' store (data/raid.js store). The trip goes on.
  intoStore() {
    if (this.sliding) return;
    this.sliding = true;
    FUP.audio.sfx('doorOpen');
    this.say('ironDoorOpen');
    FUP.run.battle = null;   // arrive fresh, not "back from a fight"
    FUP.raid.openStore(FUP.run.forest);
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(520, () => this.scene.start('Raid', {}));
  }

  // The Guardian is down: a chute opens under his desk and you slide all the way home (blueprint 18.6).
  exitChute() {
    if (this.sliding) return;
    this.sliding = true;
    if (FUP.run.forest) FUP.run.finishRun();   // the trip ends here (it used to end on the results screen)
    const W = this.scale.width, H = this.scale.height, ui = FUP.ui;
    this.add.rectangle(0, 0, W, H, FUP.look.num('k0'), 1).setOrigin(0).setDepth(900);
    // A long tube going down and to the right, and you, sliding down it
    const tube = this.add.graphics().setDepth(901);
    tube.lineStyle(70, FUP.look.num('w3')); tube.lineBetween(-40, 80, W + 40, H - 60);
    tube.lineStyle(56, FUP.look.num('k1')); tube.lineBetween(-40, 80, W + 40, H - 60);
    const hero = FUP.heroArt.make(this, -20, 70, 'map', { scale: 1.4 }).setDepth(902).setAngle(30);
    ui.text(this, W / 2, 60, 'THE EXIT CHUTE', 30, ui.colors.accent, { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 6 }).setOrigin(0.5).setDepth(903);
    const line = Phaser.Utils.Array.GetRandom(FUP.narrator.chuteSlide);
    ui.text(this, W / 2, H - 40, line, 17, ui.colors.ink, { fontStyle: 'italic', align: 'center', wordWrap: { width: W - 80 } }).setOrigin(0.5).setDepth(903);
    FUP.audio.sfx('flee');
    this.tweens.add({ targets: hero, x: W + 40, y: H - 70, angle: 30 + 720, duration: 1800, ease: 'Quad.easeIn' });
    FUP.fx.shake(this, 'chute');
    this.time.delayedCall(1900, () => this.cameras.main.fadeOut(300, 0, 0, 0));
    this.time.delayedCall(2250, () => this.scene.start('Village', { from: 'chute' }));
  }

  // ---------- Little effects ----------
  cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  say(category, vars = {}) {
    if (Array.isArray(category)) {   // (v1.72) several lines in one go, e.g. a temperament's fail line + what happened
      const parts = category.map(k => FUP.narrator[k] && FUP.narrator[k].length ? Phaser.Utils.Array.GetRandom(FUP.narrator[k]) : '').filter(Boolean);
      if (!parts.length) return;
      FUP.narrator._joined = [parts.join(' ')];
      category = '_joined';
    }
    const lines = FUP.narrator[category];
    if (!lines || !lines.length) return;
    // Routine chatter doesn't pop the bar up; only things worth reading do (v0.41)
    if (FUP.narrator.quietInFights.includes(category) || category.startsWith('skill_')) return;
    const fallback = (this.target() || this.enemies[0] || {}).name || 'enemy';
    const who = vars.enemy || fallback;
    const line = Phaser.Utils.Array.GetRandom(lines)
      .replace(/\b([Tt]he) \{enemy\}/g, (m, t) => who.startsWith('The ') ? `${t} ${who.slice(4)}` : `${t} ${who}`)   // no "The The Mushroom Guardian"
      .replace(/\{enemy\}/g, who)
      .replace(/\{item\}/g, vars.item !== undefined ? vars.item : 'snack')
      .replace(/\{temper\}/g, vars.temper || '');
    this.narratorText.setText(line);
    this.showBar();
    this.narratorText.setAlpha(0.2);
    this.tweens.add({ targets: this.narratorText, alpha: 1, duration: 250 });
  }

  popup(target, str, kind = 'ink', dy = 0) {
    const c = FUP.ui.colors;
    const color = { ink: c.ink, bad: c.bad, good: c.good, crit: c.crit, info: c.info }[kind] || c.ink;
    FUP.fx.number(this, target.x, target.y - 70 + dy, str, color, kind === 'crit');   // pops big, floats up (src/fx.js)
  }

  moveCallout(e, name) {
    const t = FUP.ui.text(this, e.view.x, e.view.y + 40, name + '!', 18, FUP.ui.colors.accent, {
      fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 5,
    }).setOrigin(0.5).setDepth(455);
    this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 500, onComplete: () => t.destroy() });
  }

  lunge(sprite, dir) {
    if (sprite.heroPlay) sprite.heroPlay('attack');   // the hero swings his weapon (A2)
    this.tweens.add({
      targets: sprite, x: sprite.baseX + 34 * dir, duration: 90, yoyo: true, ease: 'Quad.easeOut',
      onComplete: () => { if (sprite.active && !this.over) sprite.x = sprite.baseX; },
    });
  }

  blink(sprite) { FUP.fx.hit(this, sprite, sprite === this.playerSprite ? -1 : 1); }
}
