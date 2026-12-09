// ============================================================
// WORLD MAP WINDOW — the 🗺️ button in the village and out in the world.
//   FUP.worldMapUi.open(scene, onClose)  ->  { destroy() }
// v1.84 (M3, archive/plans-done/MENUS_MAP.md): a painted parchment map. Sea, coast, shallows and islands; the land shaded by place
// (forest, marsh, ruins, rock, snow, sand, meadow) with little trees / peaks / reeds / walls; dashed roads along the real
// links; a name ribbon with the level range for every place you've found; a gold pin where you are; fog over the places
// next to ones you've found (??? and what locks them); a compass. The Grumble Caves and Her Cave live in an Underground
// panel beside the map (once you have found them). Tap a place (or a cave) and the line under the map says what it said
// before: name, Melee band, what locks it. No travelling from here: it's a map, not a taxi.
// The picture is painted by code each time the window opens (no picture files). Where things go: src/systems/worldmap.js
// (tests/worldmap.js). Sizes and colours: data/look.js worldMap. What each place looks like: `terrain` in data/world.js.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldMapUi = {
  // A small picture made once and kept: (key, w, h, draw(ctx))
  tex(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return key;
    const t = scene.textures.createCanvas(key, w, h); draw(t.getContext());
    t.refresh(); t.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return key;
  },

  // The little pictures drawn ON the land. (x, y) = where its feet are. All made of 2-pixel blocks, like the rest of the game.
  glyphs(ctx, hex) {
    const P = FUP.ui.paint, f = (col, x, y, w, h) => P.fillR(ctx, hex(col), Math.round(x), Math.round(y), w, h);
    const peakShape = (x, y, n, snow) => {   // a stair-step mountain n rows tall
      for (let r = 0; r < n; r++) {
        const half = 2 * (r + 1), yy = y - (n - r) * 2;
        P.fillR(ctx, 'rgba(15,14,12,0.85)', x - half - 2, yy, half * 2 + 4, 2);
      }
      for (let r = 0; r < n; r++) {
        const half = 2 * (r + 1), yy = y - (n - r) * 2, cap = snow && r < 2;
        f(cap ? 'k4' : 's3', x - half, yy, half, 2); f(cap ? 's3' : 's1', x, yy, half, 2);
      }
    };
    return {
      tree: (x, y) => { f('w2', x - 1, y - 4, 2, 5); f('g2', x - 6, y - 14, 12, 10); f('g2', x - 4, y - 16, 8, 2); f('g3', x - 4, y - 13, 8, 7); f('g4', x - 4, y - 13, 4, 3); },
      pine: (x, y) => {
        f('w2', x - 1, y - 6, 2, 6);
        for (const [dy, hw] of [[-18, 2], [-14, 4], [-10, 6]]) { f('g2', x - hw, y + dy, hw * 2, 4); f('k4', x - hw, y + dy, hw * 2, 2); }
      },
      peak: (x, y) => peakShape(x, y, 5, false),
      snowpeak: (x, y) => peakShape(x, y, 5, true),
      reed: (x, y) => { for (const [dx, hh] of [[-3, 8], [0, 11], [3, 7]]) { f('g3', x + dx, y - hh, 2, hh); f('w4', x + dx, y - hh - 2, 2, 2); } },
      pool: (x, y) => { f('b3', x - 6, y - 2, 12, 4); f('b3', x - 4, y - 4, 8, 2); f('b4', x - 3, y - 3, 3, 1); },
      wall: (x, y) => { f('k1', x - 9, y - 9, 18, 10); f('s2', x - 8, y - 4, 16, 4); f('s3', x - 8, y - 4, 16, 1); f('s2', x - 8, y - 8, 6, 4); f('s2', x + 2, y - 6, 6, 2); f('s1', x - 8, y - 1, 16, 1); },
      tower: (x, y) => { f('k1', x - 6, y - 20, 12, 21); f('s2', x - 5, y - 14, 10, 14); f('s1', x + 1, y - 14, 4, 14); for (const dx of [-5, -1, 3]) f('s2', x + dx, y - 18, 2, 4); f('k1', x - 1, y - 5, 2, 5); },
      bump: (x, y) => { f('g2', x - 9, y - 3, 18, 3); f('g3', x - 8, y - 4, 16, 2); f('g3', x - 6, y - 6, 12, 2); f('g4', x - 4, y - 8, 8, 2); },
      tuft: (x, y) => { f('g3', x - 2, y - 3, 2, 3); f('g4', x, y - 5, 2, 5); f('g3', x + 2, y - 3, 2, 3); },
      flower: (x, y) => { f('g3', x, y - 2, 2, 4); f(['y2', 'p2', 'k4'][Math.abs(Math.round(x + y)) % 3], x - 1, y - 4, 4, 3); },
      dot: (x, y) => { f('w4', x, y - 1, 2, 2); f('y1', x + 4, y, 2, 1); },
    };
  },

  // Which pictures a kind of land gets, in what mix
  mix: { meadow: ['tuft', 'tuft', 'flower', 'flower', 'tree'], forest: ['tree', 'tree', 'tree', 'tree', 'tuft'], marsh: ['reed', 'reed', 'reed', 'pool', 'tuft'],
    ruins: ['wall', 'wall', 'tuft', 'wall'], hills: ['bump', 'bump', 'tuft'], rock: ['peak', 'peak', 'peak', 'bump'], castle: ['wall', 'wall', 'tower', 'tuft'],
    snow: ['pine', 'pine', 'snowpeak', 'snowpeak', 'pine'], sand: ['dot', 'dot', 'dot', 'tuft'] },

  open(scene, onClose) {
    const ui = FUP.ui, L = FUP.look, M = L.worldMap, WM = FUP.worldMap, P = ui.paint, hex = L.hex, num = L.num;
    const W = scene.scale.width, DEPTH = 20000;
    const parts = [], btns = [], made = [];   // made = textures to remove when the window closes
    const fix = (o, d = 1) => { o.setScrollFactor(0).setDepth(DEPTH + d); parts.push(o); return o; };
    const boxes = FUP.world.boxes(), under = WM.under(boxes), hasUnder = under.length > 0;

    // ---- where everything goes
    const pw = M.win.w, ph = M.win.h, px = Math.round((W - pw) / 2), py = M.win.y, pl = M.plate;
    const plateX = hasUnder ? px + 16 : px + Math.round((pw - pl.w) / 2), plateY = py + 14;
    const stripY = plateY + pl.h + 8, stripH = 58, stripW = pw - 32 - 110;

    fix(ui.shade(scene, 0.6), 0).setInteractive();   // swallow taps behind the window
    fix(ui.panel(scene, px, py, pw, ph, 'panel'), 1);
    fix(ui.title(scene, px, py, pw, '🗺️ WORLD MAP'), 8);
    fix(ui.panel(scene, plateX - 5, plateY - 5, pl.w + 10, pl.h + 10, 'inset'), 2);

    // ---- the painted plate
    const placed = WM.place(boxes, pl.w, pl.h), at = placed.at, sx = placed.sx, sy = placed.sy;
    const probe = scene.add.text(0, 0, '', { fontFamily: ui.font, fontSize: '12px', fontStyle: '700' }).setVisible(false);
    const labels = WM.labels(boxes, at, pl.w, pl.h, s => { probe.setText(s); return probe.width; });
    probe.destroy();
    const land = boxes.filter(b => at[b.id]), roads = WM.roads(boxes);
    const key = 'worldmap_' + Date.now();
    made.push(key);
    const compass = this.paint(scene, key, { pl, at, sx, sy, land, roads, labels, hex, P, M, WM });
    fix(scene.add.image(plateX, plateY, key).setOrigin(0), 3);

    // ---- markers, names, fog, the pin (all tappable)
    const items = {};   // id -> { x, y } where the selection ring goes, or { card }
    const here = boxes.find(b => b.here);
    let ring = null, curCard = null;
    const pic = {
      dg: this.tex(scene, 'wm_dg', 20, 20, g => { for (const [r, k] of [[9.5, 'k0'], [8, 'y2'], [6, 'r2']]) { g.fillStyle = hex(k); g.beginPath(); g.arc(10, 10, r, 0, 7); g.fill(); } g.strokeStyle = hex('y2'); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(6.5, 6.5); g.lineTo(13.5, 13.5); g.moveTo(13.5, 6.5); g.lineTo(6.5, 13.5); g.stroke(); }),
      hs: this.tex(scene, 'wm_hs', 20, 20, g => { P.fillR(g, hex('k0'), 3, 9, 14, 10); P.fillR(g, hex('k4'), 4, 10, 12, 8); P.fillR(g, hex('w3'), 8, 13, 4, 5); g.fillStyle = hex('k0'); g.beginPath(); g.moveTo(1, 10); g.lineTo(10, 1); g.lineTo(19, 10); g.fill(); g.fillStyle = hex('r2'); g.beginPath(); g.moveTo(3.5, 9); g.lineTo(10, 3); g.lineTo(16.5, 9); g.fill(); }),
      town: this.tex(scene, 'wm_town', 38, 22, g => { for (const [x, y] of [[0, 4], [13, 0], [26, 5]]) { P.fillR(g, hex('k0'), x + 1, y + 9, 11, 9); P.fillR(g, hex('k4'), x + 2, y + 10, 9, 7); g.fillStyle = hex('k0'); g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 6.5, y + 1); g.lineTo(x + 13, y + 10); g.fill(); g.fillStyle = hex('r2'); g.beginPath(); g.moveTo(x + 2, y + 9); g.lineTo(x + 6.5, y + 3); g.lineTo(x + 11, y + 9); g.fill(); } }),
      pin: this.tex(scene, 'wm_pin', 22, 30, g => { g.fillStyle = hex('k0'); g.beginPath(); g.arc(11, 11, 10, 0, 7); g.fill(); g.beginPath(); g.moveTo(3, 15); g.lineTo(11, 29); g.lineTo(19, 15); g.fill(); g.fillStyle = hex('y2'); g.beginPath(); g.arc(11, 11, 8, 0, 7); g.fill(); g.beginPath(); g.moveTo(4.5, 15); g.lineTo(11, 26); g.lineTo(17.5, 15); g.fill(); g.fillStyle = hex('r2'); g.beginPath(); g.arc(11, 11, 3.5, 0, 7); g.fill(); }),
      lock: this.tex(scene, 'wm_lock', 14, 16, g => { g.strokeStyle = hex('k0'); g.lineWidth = 3; g.beginPath(); g.arc(7, 6, 3.5, Math.PI, 0); g.stroke(); P.fillR(g, hex('k0'), 1, 6, 12, 9); P.fillR(g, hex('r2'), 2, 7, 10, 7); P.fillR(g, hex('y2'), 6, 9, 2, 3); }),
    };
    // a bigger tap area than the picture (phones)
    const hit = (o, r) => { o.setInteractive(new Phaser.Geom.Circle(o.width / 2, o.height / 2, r), Phaser.Geom.Circle.Contains); return o; };

    // The details line under the map
    fix(ui.panel(scene, px + 16, stripY, stripW, stripH, 'paper'), 2);
    const infoT = fix(ui.text(scene, px + 30, stripY + 9, '', 15, hex('w1'), { fontStyle: '700' }), 4);
    const infoL = fix(ui.text(scene, px + 30, stripY + 28, '', 12, hex('w1'), { wordWrap: { width: stripW - 28 }, lineSpacing: 2, maxLines: 2 }), 4);
    const select = (b, quiet) => {
      if (!quiet) FUP.audio.sfx('click');
      const I = WM.info(b);
      infoT.setText(I.title).setColor(b.known ? hex('w1') : hex('k2'));
      infoL.setText(I.lines.join('\n'));
      if (curCard) { curCard.restyle('tag'); curCard = null; }
      const it = items[b.id];
      if (it && it.card) { curCard = it.card; it.card.restyle('tag', num(M.select)); ring.setVisible(false); }
      else if (it) ring.setPosition(plateX + it.x, plateY + it.y).setVisible(true);
    };
    ring = fix(scene.add.circle(0, 0, 17).setStrokeStyle(3, num(M.select)).setVisible(false), 7);
    scene.tweens.add({ targets: ring, alpha: { from: 1, to: 0.45 }, duration: 600, yoyo: true, repeat: -1 });

    // Found places: a marker and a name ribbon
    for (const b of land) {
      const p = at[b.id], X = plateX + p.x, Y = plateY + p.y, r = WM.region(b.id);
      if (b.known) {
        const kind = r.kind === 'hub' ? 'town' : r.kind === 'danger' ? 'dg' : 'hs';
        const mk = fix(scene.add.image(X, Y, pic[kind]), 5);
        hit(mk, 22).on('pointerdown', () => select(b)); mk.input.cursor = 'pointer';
        const lb = labels[b.id], lx = plateX + lb.x, ly = plateY + lb.y;
        const tag = fix(ui.panel(scene, lx, ly, lb.w, lb.h, 'tag', b.here ? num(M.here) : undefined), 4);
        tag.setInteractive({ useHandCursor: true }).on('pointerdown', () => select(b));
        fix(ui.text(scene, lx + lb.w / 2, ly + 9, b.name, 12, hex('k0'), { fontStyle: '700' }).setOrigin(0.5), 5);
        fix(ui.text(scene, lx + lb.w / 2, ly + 21, WM.sub(b), 11, b.here ? hex('r2') : hex('w2'), { fontStyle: b.here ? '700' : '400' }).setOrigin(0.5), 5);
        items[b.id] = { x: p.x, y: p.y };
      } else {
        // Fog: the cloud is in the picture; the ??? and the lock sit on it
        fix(ui.text(scene, X, Y - 3, '???', 14, hex('k3'), { fontStyle: '700' }).setOrigin(0.5), 5);
        fix(scene.add.image(X, Y + 12, pic.lock), 5);
        const z = fix(scene.add.rectangle(X, Y, 84, 48, 0xffffff, 0.001), 6);
        z.setInteractive({ useHandCursor: true }).on('pointerdown', () => select(b));
        items[b.id] = { x: p.x, y: p.y };
      }
    }
    // The pin: a gold teardrop above where you are, bobbing, with a ring spreading from its foot
    if (here && at[here.id]) {
      const X = plateX + at[here.id].x, Y = plateY + at[here.id].y;
      const pulse = fix(scene.add.circle(X, Y, 10).setStrokeStyle(2, num(M.here)), 6);
      scene.tweens.add({ targets: pulse, scale: { from: 1, to: 2.4 }, alpha: { from: 0.9, to: 0 }, duration: 1500, repeat: -1 });
      const pin = fix(scene.add.image(X, Y - 10, pic.pin).setOrigin(0.5, 1), 8);
      scene.tweens.add({ targets: pin, y: pin.y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // The compass: its N
    if (compass) fix(ui.text(scene, plateX + compass.x, plateY + compass.y - 33, 'N', 12, hex('k0'), { fontStyle: '700', stroke: hex('k4'), strokeThickness: 3 }).setOrigin(0.5), 6);

    // ---- the Underground panel
    if (hasUnder) {
      const ux = plateX + pl.w + 10, uw = M.under.w, uy = plateY;
      fix(ui.panel(scene, ux - 5, uy - 5, uw + 5, pl.h + 10, 'inset'), 2);
      fix(ui.title(scene, ux - 5, uy + 8, uw + 5, 'UNDERGROUND', { size: 18, h: 26, lift: 0, pad: 18, maxW: uw }), 6);
      let y = uy + 46, prevSurface = false;
      under.forEach((b, i) => {
        const gap = i === 0 ? 0 : (b.row > 0 && !prevSurface ? 26 : 16);
        if (i > 0 && b.row <= 0) for (let k = 0; k < 2; k++) fix(scene.add.rectangle(ux + uw / 2 - 5, y + 2 + k * 8, 2, 5, num('w3')).setOrigin(0.5, 0), 4);   // the way down
        y += gap; if (b.row > 0) prevSurface = true;
        const cw = uw - 18, cx = ux + 4, card = fix(ui.panel(scene, cx, y, cw, 44, 'tag', b.here ? num(M.here) : undefined), 4);
        card.setInteractive({ useHandCursor: true }).on('pointerdown', () => select(b));
        if (b.known) {
          fix(ui.text(scene, cx + cw / 2, y + 13, b.name, 12, hex('k0'), { fontStyle: '700', wordWrap: { width: cw - 14 }, align: 'center' }).setOrigin(0.5), 5);
          fix(ui.text(scene, cx + cw / 2, y + 30, WM.sub(b), 11, b.here ? hex('r2') : hex('w2'), { fontStyle: b.here ? '700' : '400' }).setOrigin(0.5), 5);
        } else {
          fix(ui.text(scene, cx + cw / 2 - 12, y + 21, '???', 14, hex('k3'), { fontStyle: '700' }).setOrigin(0.5), 5);
          fix(scene.add.image(cx + cw / 2 + 14, y + 22, pic.lock), 5);
        }
        if (b.here) fix(scene.add.image(cx + 8, y + 6, pic.pin).setOrigin(0.5, 0).setScale(0.6), 7);
        items[b.id] = { card };
        y += 44;
      });
    }

    // ---- close
    const h = { open: true, destroy: null };
    const esc = () => close();
    const close = () => {
      if (!h.open) return;
      h.open = false;
      if (scene.input.keyboard) scene.input.keyboard.off('keydown-ESC', esc);
      btns.forEach(b => b.destroy()); parts.forEach(o => o.destroy());
      made.forEach(k => { if (scene.textures.exists(k)) scene.textures.remove(k); });
      if (onClose) onClose();
    };
    h.destroy = close;
    const x = ui.button(scene, px + pw - 16 - 100, stripY + 12, 100, 34, 'Close', close, { hot: true, size: 15 });
    for (const o of [x.rect, x.txt]) o.setScrollFactor(0).setDepth(DEPTH + 9);
    btns.push(x);
    if (scene.input.keyboard) scene.input.keyboard.on('keydown-ESC', esc);

    select(here || boxes[0], true);
    return h;
  },

  // ---------- Paint the plate (sea, shallows, coast, land, zones, roads, pictures, fog, compass) onto a canvas texture ----------
  // Returns where the compass went ({ x, y }) so the window can put its N there.
  paint(scene, key, I) {
    const { pl, at, sx, sy, land, roads, labels, hex, P, M, WM } = I, w = pl.w, h = pl.h;
    const tex = scene.textures.createCanvas(key, w, h), ctx = tex.getContext();
    const rnd = WM.rng(20261208), rgba = P.rgba;
    const mk = id => at[id];
    // --- the sea
    P.fillR(ctx, hex(M.sea), 0, 0, w, h);
    P.vgrad(ctx, 0, 0, w, h, rgba('b2', 0), rgba('b2', 0.4));   // a little darker toward the bottom
    ctx.strokeStyle = rgba(M.waves, 0.55); ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 80; i++) { const x = rnd() * w, y = rnd() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 8, y); ctx.quadraticCurveTo(x + 12, y + 4, x + 16, y); ctx.stroke(); }
    for (let i = 0; i < 500; i++) P.fillR(ctx, rgba(i % 2 ? 'k4' : 'b2', 0.1), Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1);

    // --- the land: one white silhouette (a lump round every found place + a thick strip along every road), then everything else is made from it
    const A = document.createElement('canvas'); A.width = w; A.height = h;
    const a = A.getContext('2d', { willReadFrequently: true });
    a.fillStyle = '#fff'; a.strokeStyle = '#fff'; a.lineCap = 'round';
    const isle = b => WM.isIsland(b.id);
    for (const b of land) {
      const p = mk(b.id), pts = WM.blob(p.x, p.y, isle(b) ? 0.3 * sx : 0.52 * sx, isle(b) ? 0.3 * sy : 0.56 * sy, WM.hash(b.id));
      a.beginPath(); pts.forEach(([x, y], k) => (k ? a.lineTo(x, y) : a.moveTo(x, y))); a.closePath(); a.fill();
    }
    a.lineWidth = sy * 0.5;
    for (const [p, q] of roads) { a.beginPath(); a.moveTo(mk(p).x, mk(p).y); a.lineTo(mk(q).x, mk(q).y); a.stroke(); }
    const alpha = a.getImageData(0, 0, w, h).data;
    const isLand = (x, y) => x >= 0 && y >= 0 && x < w && y < h && alpha[((y | 0) * w + (x | 0)) * 4 + 3] > 128;
    const tint = col => { const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(A, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); return t; };
    // shallows (pale water round the coast), the coast line, the land itself
    const shallow = tint(hex(M.shallows)); ctx.globalAlpha = 0.4;
    for (const r of [5, 9, 13]) for (let k = 0; k < 12; k++) ctx.drawImage(shallow, Math.cos(k / 12 * 6.283) * r, Math.sin(k / 12 * 6.283) * r);
    ctx.globalAlpha = 1;
    const coast = tint(hex(M.coast));
    for (let k = 0; k < 8; k++) ctx.drawImage(coast, Math.round(Math.cos(k / 8 * 6.283) * 2.2), Math.round(Math.sin(k / 8 * 6.283) * 2.2));
    ctx.drawImage(tint(hex(M.land)), 0, 0);
    // each kind of land tints its own patch (found places only: fog hides what's under it)
    const Z = document.createElement('canvas'); Z.width = w; Z.height = h; const z = Z.getContext('2d');
    for (const b of land) {
      const zn = b.known && M.zones[WM.terrain(b.id)]; if (!zn) continue;
      const p = mk(b.id), rx = (isle(b) ? 0.34 : 0.62) * sx, ry = (isle(b) ? 0.4 : 0.8) * sy;
      z.save(); z.translate(p.x, p.y); z.scale(1, ry / rx);
      const g = z.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
      g.addColorStop(0, rgba(zn.c, zn.a)); g.addColorStop(1, rgba(zn.c, 0));
      z.fillStyle = g; z.beginPath(); z.arc(0, 0, rx, 0, 7); z.fill(); z.restore();
    }
    z.globalCompositeOperation = 'destination-in'; z.drawImage(A, 0, 0);
    ctx.drawImage(Z, 0, 0);
    // a little shade inside the coast (top and left) and parchment speckle
    const rimCanvas = tint(hex(M.coast)), rim = rimCanvas.getContext('2d'); rim.globalCompositeOperation = 'destination-out'; rim.drawImage(A, 3, 4);
    ctx.globalAlpha = 0.4; ctx.drawImage(rimCanvas, 0, 0); ctx.globalAlpha = 1;
    for (let i = 0; i < 700; i++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); if (isLand(x, y)) P.fillR(ctx, rgba(i % 2 ? 'w4' : 'k4', 0.22), x, y, 1, 1); }

    // --- roads: dashed along each link (lighter where one end is still fog)
    const known = {}; for (const b of land) known[b.id] = b.known;
    for (const [p, q] of roads) {
      const A0 = mk(p), B0 = mk(q), off = ((WM.hash(p + q) % 13) - 6) * 0.9, mx = (A0.x + B0.x) / 2, my = (A0.y + B0.y) / 2;
      const dx = B0.x - A0.x, dy = B0.y - A0.y, len = Math.hypot(dx, dy) || 1, cx = mx - dy / len * off, cy = my + dx / len * off;
      const fog = !known[p] || !known[q];
      ctx.setLineDash([]); ctx.strokeStyle = rgba('k0', 0.13); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(A0.x, A0.y + 1); ctx.quadraticCurveTo(cx, cy + 1, B0.x, B0.y + 1); ctx.stroke();
      ctx.setLineDash(fog ? [3, 6] : [6, 5]); ctx.strokeStyle = hex(fog ? M.roadFog : M.road); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(A0.x, A0.y); ctx.quadraticCurveTo(cx, cy, B0.x, B0.y); ctx.stroke();
    }
    ctx.setLineDash([]);

    // --- the compass goes where nothing else is (prefer open sea)
    const rects = Object.values(labels).map(l => ({ x: l.x - 4, y: l.y - 4, w: l.w + 8, h: l.h + 8 }));
    const marks = land.map(b => ({ x: mk(b.id).x, y: mk(b.id).y }));
    const free = (x, y, r) => !rects.some(l => x + r > l.x && x - r < l.x + l.w && y + r > l.y && y - r < l.y + l.h) && !marks.some(m => Math.hypot(m.x - x, m.y - y) < r + 24);
    const spots = [[46, h - 48], [w - 46, h - 48], [w - 46, 50], [46, 50], [46, h / 2], [w - 46, h / 2]];
    const cp = spots.find(([x, y]) => free(x, y, 30) && !isLand(x, y)) || spots.find(([x, y]) => free(x, y, 30)) || null;
    const compass = cp ? { x: cp[0], y: cp[1] } : null;

    // --- little pictures on the land (found places), kept off the markers, names, pin and compass
    const G = this.glyphs(ctx, hex);
    const avoid = (x, y) => marks.some(m => Math.hypot(m.x - x, (m.y - y) * 1.3) < 22) || rects.some(l => x + 8 > l.x && x - 8 < l.x + l.w && y + 3 > l.y && y - 17 < l.y + l.h)
      || (compass && Math.hypot(compass.x - x, compass.y - y) < 36);
    const placedG = [];
    for (const b of land) {
      if (!b.known) continue;
      const terrain = WM.terrain(b.id), n = M.glyphs[terrain] || 0, set = this.mix[terrain] || this.mix.meadow, p = mk(b.id), R = WM.rng(WM.hash(b.id + 'g'));
      const rx = (isle(b) ? 0.3 : 0.5) * sx, ry = (isle(b) ? 0.28 : 0.55) * sy;
      let got = 0;
      for (let tries = 0; tries < n * 14 && got < n; tries++) {
        const x = Math.round(p.x + (R() * 2 - 1) * rx), y = Math.round(p.y + (R() * 2 - 1) * ry);
        if (!isLand(x, y) || !isLand(x - 7, y) || !isLand(x + 7, y) || !isLand(x, y + 3) || avoid(x, y)) continue;
        if (placedG.some(q => Math.hypot(q.x - x, (q.y - y) * 1.4) < 15)) continue;
        placedG.push({ x, y, kind: set[Math.floor(R() * set.length)] }); got++;
      }
    }
    placedG.sort((u, v) => u.y - v.y).forEach(g => G[g.kind](g.x, g.y));

    // --- fog: a cloud over each place you haven't found
    for (const b of land) {
      if (b.known) continue;
      const p = mk(b.id);
      ctx.fillStyle = rgba(M.cloudShade, 0.75); ctx.beginPath(); ctx.ellipse(p.x, p.y + 20, 36, 5, 0, 0, 7); ctx.fill();
      for (const [dx, dy, r] of [[-24, 6, 11], [-10, -4, 15], [10, -6, 15], [25, 4, 12], [0, 8, 14], [-6, 1, 10]]) {
        ctx.fillStyle = rgba(M.cloud, 0.97); ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy, r, 0, 7); ctx.fill();
      }
      ctx.fillStyle = rgba(M.cloudShade, 0.35); ctx.beginPath(); ctx.arc(p.x + 4, p.y + 12, 13, 0, Math.PI); ctx.fill();   // the cloud's underside
    }

    // --- the compass rose
    if (compass) {
      const { x, y } = compass;
      ctx.fillStyle = rgba('k4', 0.88); ctx.strokeStyle = hex('w2'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 25, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgba('w2', 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.stroke();
      const star = (len, wid, col) => { ctx.fillStyle = hex(col); ctx.beginPath(); ctx.moveTo(x, y - len); ctx.lineTo(x + wid, y - wid); ctx.lineTo(x + len, y); ctx.lineTo(x + wid, y + wid); ctx.lineTo(x, y + len); ctx.lineTo(x - wid, y + wid); ctx.lineTo(x - len, y); ctx.lineTo(x - wid, y - wid); ctx.closePath(); ctx.fill(); };
      star(22, 5, 'r2'); ctx.fillStyle = hex('y1'); ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x + 5, y - 5); ctx.lineTo(x - 5, y - 5); ctx.closePath(); ctx.fill();
      P.fillR(ctx, hex('k0'), x - 1, y - 1, 3, 3);
    }

    // --- an old-map edge: the paper darkens toward the border
    P.innerGlow(ctx, 0, 0, w, h, 'k0', 0.4, 16);
    P.innerGlow(ctx, 0, 0, w, h, 'w2', 0.3, 8);
    tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return compass;
  },
};
