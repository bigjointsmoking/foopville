// ============================================================
// RAID — the Old Storehouse (blueprint 18.6, data/raid.js).
// You came down the hole in the Deep Woods. 4 rooms, one at a time:
// fight → hazard → fight → hazard, then the Guardian's Hall.
//   Fight rooms: the door behind you slams, the door ahead stays locked
//                until everyone in the room is beaten or charmed.
//   Hazard rooms: spore vents, crumbling floor or swinging steam pipes.
// No campfire, no going back. You can eat from your satchel while you walk.
// Walking, enemies, fights and the HUD come from WorldScene.
// ============================================================
class RaidScene extends WorldScene {
  constructor() { super('Raid'); }

  create() {
    const R = FUP.raid, T = R.size();
    this.f = FUP.run.forest;
    this.raid = this.f.raid;
    if (!this.raid.tower) FUP.facts.set('region:raid', 1);   // the collection log's Areas page (E2) (v1.54: not for the rooms under Ledgerwick's tower)
    R.use(this.raid.rooms[this.raid.index]);
    this.tiles = R;
    this.A = this.raid.room;            // this room's state (enemies, cracks, where you stand)
    this.info = R.room();               // this room's data (name, map, kind)
    FUP.raidData.colors = R.isStore() ? FUP.raidData.store.colors : FUP.raidData.baseColors;   // (v1.43) the elders' store has its own look
    this.leaving = false;
    this.paper = false;                 // (v1.44) no paper open (this screen is reused)
    this.falling = false;
    this.campfire = null;
    this.weather = [];
    this.hz = 0;                        // seconds in this room (hazards run on it)
    this.safeUntil = 0;                 // pipes can't hit you again until then
    this.hasFog = this.info.kind === 'hazard';
    this.fogTex = null;
    this.worldW = R.width() * T;
    this.worldH = R.height() * T;
    R.setLocked(R.locked(this.A));

    this.drawRoom();
    this.drawDoors();
    for (const p of this.info.props || []) { const c = R.center(p.tx, p.ty); FUP.ui.sprite(this, c.x, c.y, p.sprite, '📜', 28).setDepth(c.y + 5); }   // (v1.44) the quiet room's desks, papers, stand
    this.drawThings();
    this.drawHazards();
    if (this.hasFog) this.drawFog();
    this.drawHud();
    this.setupInput();
    FUP.progressUi.attach(this);

    // The room is a bit smaller than the screen: keep it in the middle
    const cam = this.cameras.main, W = this.scale.width;
    cam.setBackgroundColor(FUP.look.num('k0'));
    cam.setBounds((this.worldW - W) / 2, -60, W, this.worldH + 120);
    cam.startFollow(this.player, true, 0.15, 0.15);
    cam.fadeIn(300, 0, 0, 0);

    this.afterBattle();
    this.updateSight();
    FUP.audio.music(this.info.kind === 'office' ? 'boss' : 'raid');
    FUP.audio.ambience('raid');   // (v1.63) drips
    this.stepTimer = 0;
    FUP.ambience.attach(this, { place: 'raid', tiles: R, T });   // spores, shadows, dark corners (src/ambience.js)
    this.keepSaving();   // the basement saves where you stand too (v0.73)
  }

  hudLabel() {
    const n = this.raid.index + 1, total = this.raid.rooms.length;
    if (this.info.kind === 'office') return this.info.name;
    if (this.raid.hall) return `${this.info.name} (Hall ${n}/${total})`;   // (v1.50) the practice hall
    if (this.raid.tower) return `${this.info.name} (Tower ${n}/${total})`;   // (v1.54) under Ledgerwick's tower
    if (this.raid.store && n > this.raid.storeStart) return `${this.info.name} (Store ${n - this.raid.storeStart}/${total - this.raid.storeStart})`;   // (v1.43)
    return `${this.info.name} (${n}/${total - 1})`;
  }
  // The raid's numbers, or the elders' store's (v1.43)
  zone() { const S = FUP.raidData.store; return this.raid.tower ? { ...S, ...S.towerZone } : FUP.raid.isStore(this.A.id) ? S : FUP.raidData; }   // (v1.54) the tower's guards are built for Melee ~48
  fogData() { return FUP.gear.withSight(FUP.raidData.fog); }

  // ---------- Arriving, or coming back from a fight ----------
  afterBattle() {
    const b = FUP.run.battle;
    FUP.run.battle = null;
    if (!b) {
      if (this.A.fresh) this.arriveFresh(); else this.say('raidBack');
      this.A.fresh = false;
      return;
    }
    if (b.ambush) {
      this.say(b.result === 'fled' ? 'forestAfterFlee' : 'raidAfterAmbush');
    } else {
      const e = this.A.enemies[b.index];
      if (e && (b.result === 'win' || b.result === 'charmed')) {
        e.alive = false;
        if (this.enemySprites[b.index]) this.enemySprites[b.index].destroy();
        this.say(b.result === 'win' ? (FUP.raid.isStore(this.A.id) ? 'storeAfterWin' : 'forestAfterWin') : 'forestAfterCharm');   // (v1.44) the store has its own line
      } else if (b.result === 'fled') {
        this.f.graceUntil = this.f.time + FUP.forestData.fleeGraceSeconds;
        this.say('forestAfterFlee');
      }
    }
    this.checkDoor();
  }

  // First steps into a room: the door behind you slams shut.
  arriveFresh() {
    const kind = this.info.kind;
    this.say(this.raid.index === 0 && !this.raid.hall && !this.raid.tower ? 'raidEnter' : this.info.enterLine ? this.info.enterLine : FUP.raid.isStore(this.A.id) && kind === 'fight' ? 'storeFightRoom' : this.info.hazardLine ? this.info.hazardLine
      : kind === 'office' ? 'officeEnter' : kind === 'fight' ? 'raidFightRoom' : 'raidHazard_' + this.info.hazard);
    if (this.backDoor) {
      const d = this.backDoor;
      d.setScale(1, 0.1);
      this.tweens.add({ targets: d, scaleY: 1, duration: 180, delay: 250, ease: 'Bounce.easeOut', onComplete: () => { FUP.fx.shake(this, 'door'); FUP.audio.sfx('guard'); } });
    }
    if (this.A.enemies.some(e => e.type === 'sporeBouncer')) this.time.delayedCall(2600, () => { if (!this.leaving) this.say('bouncerSeen'); });
  }

  // ---------- Drawing the room (walls, floor, clutter) ----------
  drawRoom() {
    const R = FUP.raid, T = R.size(), C = FUP.raidData.colors, ui = FUP.ui;
    const g = this.add.graphics().setDepth(-10);
    const noise = (x, y, k = 0) => { const n = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return n - Math.floor(n); };
    const office = this.info.kind === 'office', laundry = this.A.id === 'laundry';
    for (let ty = 0; ty < R.height(); ty++) {
      for (let tx = 0; tx < R.width(); tx++) {
        const ch = R.tileAt(tx, ty), x = tx * T, y = ty * T;
        const wall = (cx, cy) => cy < 0 || cy >= R.height() || cx < 0 || cx >= R.width() || R.tileAt(cx, cy) === '#';
        if (ch === '#') {
          if (!wall(tx, ty + 1)) {
            // Front face of a wall (you see it from the room): light cap, then bricks, dark foot
            g.fillStyle(C.wall); g.fillRect(x, y, T, T);
            g.fillStyle(C.wallTop); g.fillRect(x, y, T, 8);
            g.fillStyle(C.wallLine);
            const bh = (T - 12) / 3;
            for (let k = 0; k < 3; k++) {
              const by = y + 8 + k * bh;
              g.fillRect(x, by, T, 2);
              const off = (k + tx) % 2 ? T / 2 : 0;
              g.fillRect(x + off, by, 2, bh); if (off) g.fillRect(x, by, 2, bh);
            }
            g.fillRect(x, y + T - 4, T, 4);
          } else {
            // Top of the wall: flat, with a dark edge on any side that faces the room
            g.fillStyle(C.wallTop); g.fillRect(x, y, T, T);
            g.fillStyle(C.wallLine);
            if (!wall(tx - 1, ty)) g.fillRect(x, y, 3, T);
            if (!wall(tx + 1, ty)) g.fillRect(x + T - 3, y, 3, T);
            if (!wall(tx, ty - 1)) g.fillRect(x, y, T, 3);
          }
          continue;
        }
        // Floor: two worn planks per square, seams and staggered plank ends
        for (let k = 0; k < 2; k++) {
          const py = y + k * T / 2;
          g.fillStyle((ty * 2 + k) % 3 ? C.floor : C.floorAlt); g.fillRect(x, py, T, T / 2);
          g.fillStyle(C.floorLine); g.fillRect(x, py + T / 2 - 2, T, 2);
          if ((tx + ty + k) % 3 === 0) g.fillRect(x + (k ? T * 0.3 : T * 0.7), py, 2, T / 2);
        }
        // Shadow under a wall
        if (wall(tx, ty - 1)) { g.fillStyle(C.floorLine); g.fillRect(x, y, T, 6); for (let k = 0; k < T; k += 4) g.fillRect(x + k, y + 6, 2, 2); }
        if (office && tx >= 6 && tx <= 13 && ty >= 1 && ty <= 12) {
          g.fillStyle(C.carpet); g.fillRect(x, y, T, T);
          g.fillStyle(C.carpetEdge);
          if (tx === 6) g.fillRect(x, y, 3, T);
          if (tx === 13) g.fillRect(x + T - 3, y, 3, T);
        }
        if (ch === 'h') {   // a Vault bookshelf: dark wood, rows of coloured spines (Phase D)
          g.fillStyle(C.clutterEdge); g.fillRect(x + 1, y + 1, T - 2, T - 2);
          const spines = [FUP.look.num('r2'), FUP.look.num('b2'), FUP.look.num('g2'), FUP.look.num('y2'), C.clutter];
          for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { g.fillStyle(spines[(tx * 3 + ty + k + r) % spines.length]); g.fillRect(x + 4 + k * 7, y + 4 + r * 12, 5, 9); }
        } else if (ch === 'w') {   // the Stacks' aisle: warning stripes (a shelf above can tip onto it)
          g.fillStyle(C.floorLine); for (let k = 0; k < T; k += 10) g.fillRect(x + k, y + T - 6, 5, 3);
        } else if (ch === 'u') {   // an ink puddle (slows you)
          g.fillStyle(FUP.look.num('k1')); g.fillEllipse(x + T / 2, y + T / 2, T * 0.95, T * 0.6);
          g.fillStyle(FUP.look.num('b1')); g.fillEllipse(x + T * 0.4, y + T * 0.42, T * 0.25, T * 0.1);
        } else if (ch === 'k') {
          if (laundry) {
            // A washing machine: white box, round door
            g.fillStyle(C.washer); g.fillRect(x + 3, y + 2, T - 6, T - 4);
            g.lineStyle(2, C.pipeDark); g.strokeRect(x + 3, y + 2, T - 6, T - 4);
            g.fillStyle(FUP.look.num('b2')); g.fillCircle(x + T / 2, y + T / 2 + 3, 11);
            g.lineStyle(2, C.pipe); g.strokeCircle(x + T / 2, y + T / 2 + 3, 11);
          } else {
            // A crate
            g.fillStyle(C.clutter); g.fillRect(x + 3, y + 3, T - 6, T - 6);
            g.lineStyle(2, C.clutterEdge); g.strokeRect(x + 3, y + 3, T - 6, T - 6);
            g.lineBetween(x + 3, y + 3, x + T - 3, y + T - 3); g.lineBetween(x + T - 3, y + 3, x + 3, y + T - 3);
          }
        } else if (ch === '.' && noise(tx, ty) < 0.06 && !office) {
          // Damp stains on the floor
          g.fillStyle(C.floorAlt); g.fillEllipse(x + T * (0.3 + noise(tx, ty, 2) * 0.4), y + T * (0.3 + noise(tx, ty, 3) * 0.4), T * 0.5, T * 0.25);
        }
      }
    }
    // v1.38: the iron door behind the Guardian's desk, shut until Main Quest 1 (data/raid.js office lore). Spot is a PLACEHOLDER.
    if (office && this.A.id === 'office') { const p = R.center(3, 4); ui.text(this, p.x, p.y, '🚪\nIRON DOOR', 11, FUP.ui.colors.ink, { fontStyle: '700', align: 'center', stroke: FUP.ui.colors.stroke, strokeThickness: 3 }).setOrigin(0.5).setDepth(p.y + 5); }
    // The Guardian's desk (the "d" squares)
    const desk = R.find('d');
    if (desk.length) {
      const cx = desk.reduce((sum, s) => sum + R.center(s.tx, s.ty).x, 0) / desk.length, cy = R.center(desk[0].tx, desk[0].ty).y;
      const pic = ui.sprite(this, cx, cy, 'raid_desk', '', 10).setDepth(cy + 20);
      if (pic.type === 'Text') {   // no picture yet: a plain brown desk
        pic.destroy();
        const g2 = this.add.graphics().setDepth(cy + 20);
        g2.fillStyle(C.clutter); g2.fillRect(cx - desk.length * T / 2, cy - T * 0.4, desk.length * T, T * 0.8);
        g2.lineStyle(2, C.clutterEdge); g2.strokeRect(cx - desk.length * T / 2, cy - T * 0.4, desk.length * T, T * 0.8);
      }
    }
  }

  // ---------- Doors: "<" behind you (shut), ">" ahead (locked in fight rooms) ----------
  drawDoors() {
    const R = FUP.raid, T = R.size(), C = FUP.raidData.colors;
    const back = R.find('<')[0];
    if (back) {
      const c = R.center(back.tx, back.ty);
      this.backDoor = this.add.rectangle(c.x, c.y, T * 0.9, T, C.door).setStrokeStyle(3, C.clutterEdge).setDepth(c.y);
    }
    const ex = R.find('>')[0];
    this.exit = null;
    if (!ex) return;
    const c = R.center(ex.tx, ex.ty);
    this.exit = c;
    this.exitDoor = this.add.rectangle(c.x, c.y, T * 0.9, T, C.door).setStrokeStyle(3, C.clutterEdge).setDepth(c.y);
    this.exitLamp = this.add.circle(c.x, c.y - 4, 6, C.doorLocked).setDepth(c.y + 1);
    const next = this.raid.rooms[this.raid.index + 1];
    const label = next === 'office' ? "The Guardian's Hall ↑" : !next && FUP.raid.isStore(this.A.id) ? 'The far door ↑' : 'Next room ↑';
    this.exitText = FUP.ui.text(this, c.x, c.y + 30, '', 13, FUP.ui.colors.ink, { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 4 }).setOrigin(0.5).setDepth(5000);
    this.exitLabel = label;
    this.showDoor(R.locked(this.A));
  }

  showDoor(locked) {
    if (!this.exitDoor) return;
    const C = FUP.raidData.colors;
    this.exitLamp.setFillStyle(locked ? C.doorLocked : C.doorOpen);
    this.exitDoor.setFillStyle(locked ? C.door : C.pit);
    this.exitText.setText(locked ? '🔒 LOCKED' : this.exitLabel);
  }

  // Everyone beaten? The door ahead opens.
  checkDoor() {
    const locked = FUP.raid.locked(this.A);
    const was = FUP.raid.BLOCKED === FUP.raid.LOCKED;
    FUP.raid.setLocked(locked);
    this.showDoor(locked);
    if (was && !locked) {
      this.time.delayedCall(1500, () => { if (!this.leaving) this.say('raidDoorOpens'); });
      FUP.audio.sfx('ready');
      if (this.exitDoor) this.tweens.add({ targets: this.exitLamp, scale: 1.8, duration: 300, yoyo: true, repeat: 2 });
    }
  }

  // Through the door ahead: the next room (or the Office)
  checkExit() {
    if (!this.exit) return;
    const near = Math.abs(this.player.x - this.exit.x) < 30 && this.player.y - this.exit.y < 48;
    if (!near) { this.nagged = false; return; }
    if (FUP.raid.locked(this.A)) {
      if (!this.nagged) {
        this.nagged = true;
        const onlyAmbush = !this.A.enemies.some(e => e.alive);   // everyone you can see is beaten
        this.say(onlyAmbush ? 'raidLockedAmbush' : 'raidLocked');
        FUP.audio.sfx('error');
      }
      return;
    }
    this.leaving = true;
    FUP.audio.step('raid');   // (v1.63) stone floor
    if (this.raid.index + 1 >= this.raid.rooms.length) { this.storeEnd(); return; }   // (v1.43) the end of the store: a chute home
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.time.delayedCall(370, () => { FUP.raid.enter(this.f, this.raid.index + 1); this.scene.start('Raid', {}); });
  }

  // (v1.43) The end of the elders' store (v1.44: the quiet room's chute): all the way home.
  storeEnd() {
    this.say(this.raid.tower ? FUP.raidData.store.towerEndLine : this.raid.hall ? FUP.raidData.store.hallEndLine : FUP.raidData.store.endLine);   // (v1.50) the practice hall's chute (v1.54: the tower's)
    this.time.delayedCall(1800, () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.time.delayedCall(620, () => { if (FUP.run.forest) FUP.run.finishRun(); FUP.save.write(); this.scene.start('Village', { from: 'run' }); });
    });
  }

  enemySprite(e) {
    if (!e.guardian) return super.enemySprite(e);
    const data = FUP.enemies[e.type];   // the Guardian
    return FUP.ui.sprite(this, e.x, e.y, data.mapSprite, data.emoji, 52).setOrigin(0.5, 0.8).setDepth(e.y + 16);
  }

  updateSight() {
    this.A.enemies.forEach((e, i) => {
      const s = this.enemySprites[i];
      if (s && e.alive) s.setVisible(!this.hasFog || this.inSight(e.x, e.y));
    });
  }

  // ---------- Fights ----------
  startBattle(index) {
    if (this.leaving) return;
    this.saveHere();   // closed during the fight = back here (v0.73)
    this.leaving = true;
    const e = this.A.enemies[index], D = this.zone();
    if (e.guardian) {
      // The Section 12 fight, unchanged (no raid multiplier).
      // (v1.00: no `office` flag here any more; that one is for boss offices out in the regions, `worldOffice`)
      FUP.run.battle = { index, type: e.type, result: null, raidBoss: true, dropTier: D.dropTier };
      if (e.type === 'guardian') this.say('officeFight');   // (v1.44) the store's guardian has its own start line
      FUP.audio.sfx('encounter');
      this.cameras.main.fadeOut(650, 30, 0, 40);
      const foes = this.info.foes || [e.type];
      this.time.delayedCall(680, () => this.scene.start('Battle', { enemies: foes }));
      return;
    }
    FUP.run.battle = { index, type: e.type, result: null, mult: D.mult, xpMult: D.xpMult || null, raid: true, areaLevel: D.level, dropTier: D.dropTier };   // (v1.75) xpMult
    this.launch(e.group || [e.type]);
  }

  launch(enemies) {
    FUP.audio.sfx('encounter');
    FUP.fx.shake(this, 'encounter');
    this.cameras.main.flash(200, 255, 255, 255);
    this.time.delayedCall(250, () => this.scene.start('Battle', { enemies }));
  }

  // The hidden ambush spot (the Laundry Room)
  checkAmbush() {
    const a = this.A.ambush, D = FUP.raidData;
    if (!a || a.done || this.f.time < this.f.graceUntil) return;
    const c = FUP.raid.center(a.tx, a.ty);
    if (Math.hypot(c.x - this.player.x, c.y - this.player.y) > D.ambush.touch) return;
    a.done = true;
    this.leaving = true;
    this.say('raidAmbush');
    FUP.run.battle = { index: -1, ambush: true, type: 'ambush', result: null, mult: D.mult, xpMult: D.xpMult || null, raid: true, areaLevel: D.level, dropTier: FUP.raidData.dropTier,
      gearChanceMult: D.ambush.gearChanceMult, noFleeTurns: D.ambush.noFleeTurns };
    const group = FUP.raid.ambushGroup();
    this.time.delayedCall(500, () => this.launch(group));
  }

  // ---------- Hazards ----------
  drawHazards() {
    const R = FUP.raid, T = R.size(), C = FUP.raidData.colors, ui = FUP.ui;
    this.vents = [];
    for (const g of ['1', '2', '3']) for (const s of R.find(g)) {
      const c = R.center(s.tx, s.ty);
      const pic = ui.sprite(this, c.x, c.y, 'raid_vent', '', 10).setDepth(-4);
      if (pic.type === 'Text') { pic.destroy(); const v = this.add.graphics().setDepth(-4); v.fillStyle(C.pipeDark); v.fillCircle(c.x, c.y, 14); v.lineStyle(2, C.wallLine); for (let k = -1; k <= 1; k++) v.lineBetween(c.x - 10, c.y + k * 6, c.x + 10, c.y + k * 6); }
      const cloud = this.add.circle(c.x, c.y, T * (FUP.raidData.vents.reach + 0.5), C.spore, 0).setDepth(4000);
      this.vents.push({ ...s, ...c, group: +g, cloud });
    }
    this.hitCycle = {};

    this.cracks = [];
    for (const s of R.find('x')) {
      const c = R.center(s.tx, s.ty), g = this.add.graphics().setDepth(-3);
      const crack = { ...s, ...c, g, state: 'ok', t: 0 };
      this.drawCrack(crack);
      this.cracks.push(crack);
    }
    this.crackAt = {};
    for (const k of this.cracks) this.crackAt[k.tx + ',' + k.ty] = k;

    this.pipes = (this.info.pipes || []).map(p => {
      const rail = this.add.graphics().setDepth(1);
      const row = R.rows()[p.row], y = p.row * T;
      rail.fillStyle(C.pipeDark); rail.fillRect(row.indexOf('.') * T, y - T * 0.55, (row.lastIndexOf('.') - row.indexOf('.') + 1) * T, 6);
      const beam = this.info.beams;   // (v1.43) the store's swinging beams: bigger, wood with an iron band, no steam
      return { ...p, rod: this.add.graphics(), bob: this.add.circle(0, 0, beam ? 22 : 15, C.pipe).setStrokeStyle(beam ? 6 : 4, C.pipeDark), steam: this.add.circle(0, 0, 8, C.steam, beam ? 0 : 0.5) };
    });
    // (v1.54) Dropping iron gates (under Ledgerwick's tower): one per row, on its own timer
    this.gates = (this.info.gates || []).map(gt => {
      const row = R.rows()[gt.row];
      return { ...gt, x0: row.indexOf('.') * T, x1: (row.lastIndexOf('.') + 1) * T, y: gt.row * T, g: this.add.graphics().setDepth(gt.row * T + T + 12), cycle: -1 };
    });
    this.updateHazards(0);
  }

  // (v1.54) Where a gate is in its cycle: 'up', 'warn' (shaking: get off that row) or 'down'
  gateState(gt, t) {
    const G = FUP.raidData.gates, ph = ((t + gt.offset) % gt.every + gt.every) % gt.every;
    return { state: ph >= gt.every - G.down ? 'down' : ph >= gt.every - G.down - G.warn ? 'warn' : 'up', cycle: Math.floor((t + gt.offset) / gt.every) };
  }
  drawGate(gt, state, t) {
    const T = FUP.raid.size(), C = FUP.raidData.colors, g = gt.g, w = gt.x1 - gt.x0;
    g.clear();
    g.fillStyle(C.pipeDark); g.fillRect(gt.x0, gt.y - 4, w, 6);   // the slot it hangs in
    if (state === 'up') return;
    if (state === 'warn') {
      g.fillStyle(FUP.look.num('x'), 0.25 + 0.15 * Math.sin(t * 40)); g.fillRect(gt.x0, gt.y, w, T);   // the shadow on the row
      g.fillStyle(C.pipe); g.fillRect(gt.x0, gt.y + (Math.random() - 0.5) * 3, w, 6);                    // the gate's edge, shaking
      return;
    }
    g.fillStyle(C.pipeDark, 0.35); g.fillRect(gt.x0, gt.y, w, T);
    g.lineStyle(5, C.pipe);
    for (let x = gt.x0 + 8; x < gt.x1; x += 16) g.lineBetween(x, gt.y, x, gt.y + T - 2);               // iron bars
    g.lineStyle(6, C.pipeDark); g.lineBetween(gt.x0, gt.y + T * 0.35, gt.x1, gt.y + T * 0.35); g.lineBetween(gt.x0, gt.y + T - 4, gt.x1, gt.y + T - 4);
  }

  // (v1.44) The box under the quiet room's reading stand: the Sealed Page (spell piece 1) and the first primer page,
  // both kept like spell pieces (they survive a new life); Main Quest 1 moves on. Already have it: the box is empty.
  // (v1.50) The practice hall's page and niche work the same way: their own piece / primer / quest event / line (data/raid.js).
  openBox(l) {
    const St = FUP.raidData.store, S = FUP.spell;
    const piece = l.piece !== undefined ? l.piece : St.piece, primer = l.primer !== undefined ? l.primer : St.primer, ev = l.event || 'quietRoom';
    const had = piece ? S.has(piece) : S.has(primer), waiting = FUP.quests.waitingFor(ev);
    if (had && !waiting) { this.readPaper(l.emptyText); return; }
    if (piece) S.add(piece); if (primer) S.add(primer);   // (a new Hardcore life keeps its pieces, but the quest still counts it)
    if (waiting) FUP.quests.event(ev);
    FUP.save.write();
    FUP.audio.sfx('fanfare');
    this.readPaper(l.text + '\n\n' + (l.got || '✨ The Sealed Page and 📜 the first primer page: see ✨ Spell in your 🎒 backpack.'), l.after || (l.event ? null : 'quietTake'));
  }

  // (v1.44) A paper in the quiet room: a card with the whole text (too long for the narrator). Tap anywhere to put it down;
  // `after` = a narrator line once you do.
  readPaper(text, after = null) {
    const ui = FUP.ui, c = ui.colors, W = this.scale.width, H = this.scale.height, Z = 26000, g = [];
    const add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
    add(ui.shade(this, 0.55));
    add(ui.panel(this, W / 2 - 280, H / 2 - 170, 560, 340, 'panel'), 1);
    add(ui.text(this, W / 2, H / 2 - 140, text, 16, c.ink, { fontStyle: 'italic', align: 'center', lineSpacing: 6, wordWrap: { width: 500 } }).setOrigin(0.5, 0), 2);
    add(ui.text(this, W / 2, H / 2 + 140, 'Tap to put it down', 12, c.dim).setOrigin(0.5), 2);
    this.paper = true;
    const close = () => { if (!this.paper) return; g.forEach(x => x.destroy()); this.paper = false; this.input.off('pointerdown', close); this.input.keyboard && this.input.keyboard.off('keydown', close); if (after) this.say(after); };
    this.time.delayedCall(250, () => { this.input.once('pointerdown', close); if (this.input.keyboard) this.input.keyboard.once('keydown', close); });
  }

  // Signs in a room (data/raid.js `lore`; v1.38: the iron door): walk next to one and the narrator reads it, once per visit
  checkLore() {
    for (const [i, l] of (this.info.lore || []).entries()) {
      if (this.A.read[i]) continue;
      const c = FUP.raid.center(l.tx, l.ty);
      if (Math.hypot(c.x - this.player.x, c.y - this.player.y) > FUP.raid.size() * 1.3) continue;
      this.A.read[i] = true;
      if (l.box || l.page) { this.openBox(l); continue; }   // (v1.44) the quiet room's box (v1.50: the hall's page and niche)
      const open = l.openText && FUP.raid.canOpenStore();
      if (this.info.kind === 'quiet') { this.readPaper(l.text, l.after); FUP.audio.sfx('questStep'); continue; }   // (v1.44) a paper: its own reading card
      this.say('raidLore', { item: open ? l.openText : l.text });
      FUP.audio.sfx('questStep');
      if (l.after) this.time.delayedCall(3200, () => { if (!this.leaving) this.say(l.after); });   // (v1.44) the narrator's own line after a paper
    }
  }
  drawCrack(k) {
    const T = FUP.raid.size(), C = FUP.raidData.colors, g = k.g, x = k.tx * T, y = k.ty * T;
    g.clear();
    if (k.state === 'broken') {
      g.fillStyle(C.pit); g.fillRect(x + 2, y + 2, T - 4, T - 4);
      g.lineStyle(2, C.wallLine); g.strokeRect(x + 2, y + 2, T - 4, T - 4);
      return;
    }
    g.fillStyle(k.state === 'crumbling' ? FUP.look.num('x') : C.floorAlt, 1); g.fillRect(x + 1, y + 1, T - 2, T - 2);
    g.lineStyle(2, C.crack);
    g.lineBetween(x + 6, y + 8, x + T / 2, y + T / 2); g.lineBetween(x + T / 2, y + T / 2, x + T - 8, y + 12);
    g.lineBetween(x + T / 2, y + T / 2, x + T / 2 - 4, y + T - 6);
  }

  // Lose a share of max HP to a hazard. Hazards never take you below 1 HP (PLACEHOLDER, data/raid.js).
  hazardHurt(share, line) {
    const run = FUP.run, max = run.maxHp(), dmg = Math.max(1, Math.round(max * share));
    run.hp = Math.max(1, run.currentHp() - dmg);
    this.floatText(`-${dmg}`, FUP.ui.colors.bad);
    FUP.audio.sfx('hurt');
    FUP.fx.shake(this, 'trap');
    if (line) this.say(line);
  }

  floatText(str, color) {
    const t = FUP.ui.text(this, this.player.x, this.player.y - 30, str, 22, color, { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 5 }).setOrigin(0.5).setDepth(7000);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  updateHazards(dt) {
    const D = FUP.raidData, V = D.vents, T = FUP.raid.size(), t = this.hz;
    const px = this.player.x, py = this.player.y;

    // Spore vents: each group puffs every V.every seconds, one group after another
    const gap = V.every / V.groups;
    for (const v of this.vents) {
      const local = t - (v.group - 1) * gap;
      const ph = ((local % V.every) + V.every) % V.every, cycle = Math.floor(local / V.every);
      if (ph < V.puff && local >= 0) {
        v.cloud.setAlpha(0.55 * (1 - ph / V.puff)).setScale(0.8 + ph);
        const inside = Math.abs(px - v.x) < T * (V.reach + 0.5) && Math.abs(py - v.y) < T * (V.reach + 0.5);
        if (inside && this.hitCycle[v.group] !== cycle && !this.falling) {
          this.hitCycle[v.group] = cycle;
          this.sporeHit();
        }
      } else if (ph > V.every - V.hiss) {
        v.cloud.setAlpha(0.12 + 0.08 * Math.sin(t * 40)).setScale(0.3);   // the hiss: get out of the way
      } else v.cloud.setAlpha(0);
    }

    // Crumbling floor: cracked tiles break a moment after you step on them
    if (this.cracks.length && !this.falling) {
      const here = this.crackAt[Math.floor(px / T) + ',' + Math.floor(py / T)];
      if (here && here.state === 'broken') { this.fall(); return; }
      if (here && here.state === 'ok') { here.state = 'crumbling'; here.t = D.floor.delay; this.drawCrack(here); }
      for (const k of this.cracks) {
        if (k.state !== 'crumbling') continue;
        k.t -= dt;
        k.g.x = (Math.random() - 0.5) * 2;   // a little shake
        if (k.t <= 0) {
          k.state = 'broken'; k.g.x = 0; this.drawCrack(k); FUP.audio.sfx('splat');
          if (k === here) { this.fall(); return; }
        }
      }
    }


    // Swinging steam pipes
    for (const p of this.pipes) {
      const b = FUP.raid.pipeAt(p, t), railY = p.row * T - T * 0.5;   // it hangs from a rail and swings along it
      p.bob.setPosition(b.x, b.y).setDepth(b.y + 16);
      p.steam.setPosition(b.x + Math.sin(t * 9 + p.row) * 6, b.y - 18).setDepth(b.y + 17).setAlpha(this.info.beams ? 0 : 0.3 + 0.2 * Math.sin(t * 7 + p.row));
      p.rod.clear().setDepth(b.y + 15);
      p.rod.lineStyle(8, FUP.raidData.colors.pipeDark); p.rod.lineBetween(b.x, railY, b.x, b.y);
      p.rod.lineStyle(4, FUP.raidData.colors.pipe); p.rod.lineBetween(b.x, railY, b.x, b.y);
      if (this.hz >= this.safeUntil && Math.hypot(px - b.x, py - b.y) < (this.info.hit || D.pipes.hit)) this.pipeHit();
    }

    // (v1.54) Dropping iron gates: under one while it's down = hurt and knocked back (once per drop)
    for (const gt of this.gates || []) {
      const { state, cycle } = this.gateState(gt, t);
      if (state !== gt.last) { if (state === 'down') { FUP.audio.sfx('guard'); FUP.fx.shake(this, 'trap'); } gt.last = state; }
      this.drawGate(gt, state, t);
      if (state === 'down' && gt.cycle !== cycle && !this.falling && Math.floor(py / T) === gt.row && px >= gt.x0 && px <= gt.x1) { gt.cycle = cycle; this.pipeHit(D.gates); }
    }
  }

  sporeHit() {
    const D = FUP.raidData, V = D.vents, g = FUP.gear.totals();
    const resist = Math.min(0.9, Math.max(g.resistPoison || 0, this.A.sporeResist || 0));
    this.hazardHurt(V.damage * (1 - resist), null);
    this.raid.spored = Math.min(V.sporedMax, (this.raid.spored || 0) + 1);
    FUP.audio.sfx('poison');
    this.say(resist > 0 ? 'raidSporeResist' : 'raidSpore', { item: this.raid.spored });
    this.refreshSpored();
  }

  // Fall through the floor: hurt, back to the entrance, the floor fixes itself
  fall() {
    if (this.falling) return;
    this.falling = true;
    const p = this.player;
    this.tweens.add({ targets: p, scale: p.scale * 0.2, alpha: 0, angle: 180, duration: 450, onComplete: () => {
      for (const k of this.cracks) { k.state = 'ok'; k.g.x = 0; this.drawCrack(k); }
      const s = FUP.raid.besideEntrance();
      p.setPosition(s.x, s.y).setAngle(0).setAlpha(1).setScale(p.scale * 5);
      this.A.player.x = s.x; this.A.player.y = s.y;
      this.hazardHurt(FUP.raidData.floor.damage, 'raidFall');
      this.time.delayedCall(250, () => { this.falling = false; });
    } });
  }

  // A pipe hit: hurt, knocked back toward the door you came in
  pipeHit(P = FUP.raidData.pipes) {   // (v1.54) a dropping gate uses its own numbers (data/raid.js gates)
    const T = FUP.raid.size(), p = this.player;
    this.safeUntil = this.hz + (P.safeSeconds || 1);
    this.hazardHurt(P.damage, this.info.hitLine || 'raidPipe');
    let ty = Math.floor(p.y / T);
    const tx = Math.floor(p.x / T);
    for (let k = 0; k < P.knockback && !FUP.raid.blockedTile(tx, ty + 1); k++) ty++;
    const to = FUP.raid.center(tx, ty);
    this.falling = true;   // no walking while you fly backwards
    this.tweens.add({ targets: p, x: to.x, y: to.y, duration: 220, ease: 'Quad.easeOut', onComplete: () => {
      this.A.player.x = p.x; this.A.player.y = p.y; this.falling = false;
    } });
    this.tweens.add({ targets: p, alpha: 0.4, duration: 100, yoyo: true, repeat: 4, onComplete: () => p.setAlpha(1) });
  }

  // ---------- HUD: Spored counter, and eating from the satchel ----------
  drawHud() {
    super.drawHud();
    const H = this.scale.height;
    this.sporedText = FUP.ui.text(this, 30, H - 82, '', 15, '#b8d86a', { fontStyle: '700', stroke: FUP.ui.colors.stroke, strokeThickness: 4 }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(10000);
    this.refreshSpored();
  }

  refreshSpored() {
    if (!this.sporedText) return;
    const n = this.raid.spored || 0;
    this.sporedText.setText(n ? `☠️ Spored x${n} (Poison at the start of your next fight)` : '');
  }

  // Eating while you walk lives in WorldScene now (v0.78). The raid adds: poison-resist food protects you from spores.
  eatDish(i) {
    const d = FUP.run.satchel[i];
    const res = d && (d.resists || []).find(x => x.element === 'poison');
    const r = super.eatDish(i);
    if (r && res) { this.A.sporeResist = Math.max(this.A.sporeResist || 0, res.reduction); this.say('raidEatResist', { item: r.dish.name }); }
    return r;
  }

  // ---------- Every frame ----------
  update(time, delta) {
    const dt = Math.min(delta, 100) / 1000;
    FUP.ambience.update(this, dt);
    if (this.leaving) return;
    if (this.paper) return;   // (v1.44) reading a paper in the quiet room: everything waits
    this.f.time += dt;
    this.hz += dt;
    if (!this.falling) this.movePlayer(dt);
    this.moveEnemies(dt);
    this.updateHazards(dt);
    if (this.hasFog) this.updateFog();
    this.updateSight();
    if (!this.leaving) this.checkAmbush();
    if (!this.leaving) this.checkLore();
    if (!this.leaving) this.checkExit();
    this.refreshHud();
  }
}
