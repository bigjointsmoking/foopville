// ============================================================
// VILLAGE 3D PROTOTYPE (plans/VILLAGE_3D.md, step 1). A test page only: play3d.html.
// The real game does not load this file.
// Part 1 (rules, no drawing): what blocks you, how you slide along walls. Reads data/village.js.
// Part 2 (drawing, needs Three.js + a browser): a painted ground from the map, real models for
// trees, fences, lamps, barrels, hay and scarecrows (step 2, assets/models3d.js), a pond, ploughed
// soil, and (step 3) the buildings, the well, the gate, the statue and benches; the hero as a box (step 4), a tilted camera that
// follows, WASD / arrows / thumb stick. Step 4: the hero and the village's regulars as 3D people.
// 1 square of the map = 1 unit in 3D. x = column, z = row, y = up.
// ============================================================
window.FUP = window.FUP || {};

FUP.village3d = (() => {
  const V = () => FUP.villageData;
  const BLOCKED = '#~bwlkfhy';   // same characters as the real village (src/systems/forest.js)
  const HERO_HALF = 0.3;         // half the hero's width, in squares (PLACEHOLDER)
  let extra = null;              // squares blocked by Hollis's fields and solid props (like the real village)

  // ---------- Part 1: rules ----------
  function tileAt(tx, ty) {
    const row = V().map[ty];
    return row && tx >= 0 && tx < row.length ? row[tx] : '#';   // off the map counts as a tree
  }
  function extraSet() {
    if (extra && extra.for === V()) return extra.set;
    const set = new Set(), d = V();
    for (const f of d.fields || []) for (let y = f.ty; y < f.ty + f.h; y++) for (let x = f.tx; x < f.tx + f.w; x++) set.add(x + ',' + y);
    for (const p of d.props || []) if (p.solid) set.add(p.tx + ',' + p.ty);
    extra = { for: V(), set };
    return set;
  }
  function blockedTile(tx, ty) { return BLOCKED.includes(tileAt(tx, ty)) || extraSet().has(tx + ',' + ty); }
  // Is a box (centre x,z, half-size h, in squares) touching anything solid?
  function blockedBox(x, z, h) {
    const x0 = Math.floor(x - h), x1 = Math.floor(x + h), z0 = Math.floor(z - h), z1 = Math.floor(z + h);
    for (let ty = z0; ty <= z1; ty++) for (let tx = x0; tx <= x1; tx++) if (blockedTile(tx, ty)) return true;
    return false;
  }
  // Move by (dx, dz); each direction on its own so you slide along walls.
  function move(p, dx, dz, h) {
    h = h || HERO_HALF;
    if (!blockedBox(p.x + dx, p.z, h)) p.x += dx;
    if (!blockedBox(p.x, p.z + dz, h)) p.z += dz;
    return p;
  }
  // The squares each building covers (its block of 'b' or 'w' squares), found from the map.
  // Returns [{ b: the buildings entry, x0, x1, y0, y1 }]; a building with no squares (the gate) is left out.
  function footprints() {
    const d = V(), out = [];
    for (const b of d.buildings) {
      const sx = Math.floor(b.tx + (b.dx || 0) / d.tileSize), sy = b.ty;
      if (!'bw'.includes(tileAt(sx, sy))) continue;
      const seen = new Set([sx + ',' + sy]), todo = [[sx, sy]];
      let x0 = sx, x1 = sx, y0 = sy, y1 = sy;
      while (todo.length) {
        const [x, y] = todo.pop();
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = (x + dx) + ',' + (y + dy);
          if (!seen.has(k) && 'bw'.includes(tileAt(x + dx, y + dy))) { seen.add(k); todo.push([x + dx, y + dy]); }
        }
      }
      out.push({ b, x0, x1, y0, y1 });
    }
    return out;
  }
  // Does the straight line from a to b (each {x,y,z}) pass through the box {x0,x1,y0,y1,z0,z1}?
  // Used to see if a building is between the camera and the hero.
  function segmentHitsBox(a, b, bx) {
    let t0 = 0, t1 = 1;
    for (const [k, lo, hi] of [['x', bx.x0, bx.x1], ['y', bx.y0, bx.y1], ['z', bx.z0, bx.z1]]) {
      const da = a[k], dd = b[k] - a[k];
      if (Math.abs(dd) < 1e-9) { if (da < lo || da > hi) return false; continue; }
      let u = (lo - da) / dd, v = (hi - da) / dd;
      if (u > v) { const t = u; u = v; v = t; }
      t0 = Math.max(t0, u); t1 = Math.min(t1, v);
      if (t0 > t1) return false;
    }
    return true;
  }
  // Where you appear: the 'P' square, as in the real village.
  function startPos() {
    const rows = V().map;
    for (let ty = 0; ty < rows.length; ty++) { const tx = rows[ty].indexOf('P'); if (tx >= 0) return { x: tx + 0.5, z: ty + 0.5 }; }
    return { x: 1.5, z: 1.5 };
  }

  // ---------- Part 2: drawing ----------
  // repeatable "random": the same numbers every visit, so the village always looks the same
  function hash(x, y) { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function start(host) {
    const T = THREE, d = V(), rows = d.map, W = rows[0].length, H = rows.length;
    const renderer = new T.WebGLRenderer({ antialias: true });
    host.appendChild(renderer.domElement);
    const scene = new T.Scene();
    // dusk, like the title picture: a purple sky going orange at the horizon, cool purple shade, a low warm light
    const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256;
    { const sg = sky.getContext('2d'), gr = sg.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#1f1a46'); gr.addColorStop(0.55, '#4a3070'); gr.addColorStop(0.85, '#b4607a'); gr.addColorStop(1, '#e8985a');
      sg.fillStyle = gr; sg.fillRect(0, 0, 4, 256); }
    scene.background = new T.CanvasTexture(sky);
    scene.fog = new T.Fog(0x4a3468, 16, 40);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const camera = new T.PerspectiveCamera(45, 1, 0.1, 120);

    scene.add(new T.HemisphereLight(0x9a86d0, 0x3c3350, 0.95));                 // purple sky light, dark violet from the ground
    const moon = new T.DirectionalLight(0x6a7ad8, 0.25); moon.position.set(10, 12, -8); scene.add(moon);   // a cool fill from the other side
    const sun = new T.DirectionalLight(0xffa868, 1.05);                           // the low warm light that casts the shadows
    sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
    scene.add(sun, sun.target);
    // quality: 0 = full (shadows, sharp), 1 = lite (smaller shadows, sharp pixels capped), 2 = minimum (no shadows). A slow phone drops down by itself.
    let quality = 0;
    function applyQuality() {
      const dpr = window.devicePixelRatio || 1;
      renderer.setPixelRatio(quality === 0 ? Math.min(dpr, 2) : 1);
      sun.castShadow = quality < 2;
      sun.shadow.mapSize.set(quality === 0 ? 2048 : 1024, quality === 0 ? 2048 : 1024);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      if (typeof resize === 'function') resize();
    }

    // ---------- ground: one painted picture of the whole map, one square = 32 pixels ----------
    const S = 32, cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
    const g = cv.getContext('2d'), rnd = rng(7), at = (x, y) => tileAt(x, y);
    const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
    const GRASS = [[74, 118, 54], [80, 126, 58], [70, 112, 52]], PATH = [[160, 138, 104], [168, 146, 110], [152, 130, 98]];
    const WATER = [[44, 100, 148], [48, 106, 154]], SAND = [196, 176, 128], SOIL = [107, 74, 46], FOREST = [46, 82, 40];
    const isSoil = c => c === 'p' || /[0-9A-Z]/.test(c);
    const kind = c => c === '=' ? 'path' : c === '~' ? 'water' : isSoil(c) ? 'soil' : 'grass';
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const c = rows[ty][tx], k = kind(c), x = tx * S, y = ty * S, h = hash(tx, ty);
      const pal = k === 'path' ? PATH : k === 'water' ? WATER : k === 'soil' ? [SOIL] : GRASS;
      const base = c === '#' ? FOREST : pal[Math.floor(h * pal.length) % pal.length];
      g.fillStyle = 'rgb(' + base.join(',') + ')'; g.fillRect(x, y, S, S);
      const dots = k === 'path' ? 26 : 40;
      for (let i = 0; i < dots; i++) {   // speckles: tufts on grass, pebbles on the path
        const dx = x + rnd() * S, dy = y + rnd() * S, r = k === 'path' ? 1 + rnd() * 2 : 0.6 + rnd() * 1.2, up = rnd() > 0.5;
        g.fillStyle = mix(base, up ? [255, 245, 200] : [20, 30, 20], k === 'water' ? 0.1 : 0.16 + rnd() * 0.1);
        g.beginPath(); g.ellipse(dx, dy, r * (k === 'path' ? 1.4 : 1), r, rnd() * 3, 0, 6.3); g.fill();
      }
      if (k === 'soil') {   // plough furrows
        for (let i = 0; i < 5; i++) { g.fillStyle = 'rgb(84,58,34)'; g.fillRect(x + 3 + i * 6, y, 2.5, S); g.fillStyle = 'rgb(128,92,58)'; g.fillRect(x + 5.5 + i * 6, y, 1.2, S); }
      }
    }
    // soft edges: grass creeping onto the path, sand and shallows around the pond
    const SIDES = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const k = kind(rows[ty][tx]);
      for (const [dx, dy] of SIDES) {
        const nk = kind(at(tx + dx, ty + dy)); if (nk === k) continue;
        let col = null;
        if (k === 'path' && nk === 'grass') col = GRASS[0];
        else if (k === 'grass' && nk === 'water') col = SAND;
        else if (k === 'water' && nk === 'grass') col = [86, 140, 182];
        else if (k === 'soil' && nk === 'grass') col = [92, 100, 52];
        if (!col) continue;
        for (let i = 0; i < 9; i++) {
          const along = rnd() * S, depth = rnd() * 5 + (k === 'grass' ? 3 : 1), px = dx ? (dx > 0 ? S - depth : depth) : along, py = dy ? (dy > 0 ? S - depth : depth) : along;
          g.fillStyle = mix(col, [255, 255, 255], rnd() * 0.12); g.globalAlpha = 0.75;
          g.beginPath(); g.arc(tx * S + px, ty * S + py, 2.5 + rnd() * 3.5, 0, 6.3); g.fill(); g.globalAlpha = 1;
        }
      }
    }
    // Hollis's fields: ploughed rows of the crop
    const CROP = { field_wheat: [216, 184, 74], field_corn: [111, 168, 58], field_cabbage: [143, 196, 106], field_pumpkin: [217, 138, 42] };
    for (const f of d.fields || []) {
      const x0 = f.tx * S, y0 = f.ty * S, w = f.w * S, hh = f.h * S, col = CROP[f.crop] || [150, 170, 60];
      g.fillStyle = 'rgb(' + SOIL.join(',') + ')'; g.fillRect(x0, y0, w, hh);
      for (let ry = 6; ry < hh; ry += 10) {
        g.fillStyle = 'rgb(84,58,34)'; g.fillRect(x0, y0 + ry + 3, w, 3);
        for (let rx = 3; rx < w; rx += 6) { g.fillStyle = mix(col, [30, 40, 20], rnd() * 0.3); g.beginPath(); g.arc(x0 + rx + rnd() * 2, y0 + ry + rnd(), 2.4 + rnd() * 1.2, 0, 6.3); g.fill(); }
      }
    }
    // warm pools of lamp light on the ground
    g.globalCompositeOperation = 'lighter';
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (rows[ty][tx] === 'l') {
      const px = (tx + 0.5) * S, py = (ty + 0.5) * S, gr = g.createRadialGradient(px, py, 0, px, py, 2.6 * S);
      gr.addColorStop(0, 'rgba(255,190,100,0.42)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.fillRect(px - 3 * S, py - 3 * S, 6 * S, 6 * S);
    }
    g.globalCompositeOperation = 'source-over';
    const tex = new T.CanvasTexture(cv); tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const plane = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshLambertMaterial({ map: tex }));
    plane.receiveShadow = true; plane.rotation.x = -Math.PI / 2; plane.position.set(W / 2, 0, H / 2); scene.add(plane);

    // the pond: a soft, slightly shiny sheet over every water square
    const waterTiles = []; for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (rows[ty][tx] === '~') waterTiles.push([tx, ty]);
    if (waterTiles.length) {
      const pos = []; for (const [tx, ty] of waterTiles) pos.push(tx, 0.03, ty, tx, 0.03, ty + 1, tx + 1, 0.03, ty, tx + 1, 0.03, ty, tx, 0.03, ty + 1, tx + 1, 0.03, ty + 1);
      const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.computeVertexNormals();
      scene.add(new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x4a94c4, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.6 })));
    }

    // ---------- scenery models (art/fupville_3d.py -> assets/models3d.js) ----------
    const MD = FUP.models3d || {}, m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), tint = new T.Color();
    const geoOf = name => { const m = MD[name], gm = new T.BufferGeometry();
      gm.setAttribute('position', new T.Float32BufferAttribute(m.p, 3)); gm.setAttribute('normal', new T.Float32BufferAttribute(m.n, 3)); gm.setAttribute('color', new T.Float32BufferAttribute(m.c, 3)); return gm; };
    // list = [{ x, z, ry, s }]; draws them all as one batch (fast)
    function batch(name, list, glow) {
      if (!MD[name] || !list.length) return null;
      const mat = glow ? new T.MeshBasicMaterial({ vertexColors: true }) : new T.MeshLambertMaterial({ vertexColors: true });
      const mesh = new T.InstancedMesh(geoOf(name), mat, list.length);
      if (!glow) { mesh.castShadow = true; mesh.receiveShadow = true; }
      list.forEach((o, i) => {
        q.setFromAxisAngle(up, o.ry || 0); m4.compose(new T.Vector3(o.x, 0, o.z), q, new T.Vector3(o.s || 1, o.s || 1, o.s || 1)); mesh.setMatrixAt(i, m4);
        const v = o.t || 1; mesh.setColorAt(i, tint.setRGB(v, v, v));
      });
      scene.add(mesh);
      return mat;
    }
    const spots = ch => { const a = []; for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (rows[ty][tx] === ch) a.push([tx, ty]); return a; };
    // trees: three kinds, a little different each
    const trees = { tree_a: [], tree_b: [], tree_c: [] }, kinds = ['tree_a', 'tree_b', 'tree_c', 'tree_a', 'tree_b'];
    for (const [tx, ty] of spots('#')) {
      const h1 = hash(tx * 3, ty * 7), h2 = hash(tx * 5 + 1, ty * 2 + 9), h3 = hash(tx + 11, ty * 13);
      trees[kinds[Math.floor(h1 * 5)]].push({ x: tx + 0.5 + (h2 - 0.5) * 0.25, z: ty + 0.5 + (h3 - 0.5) * 0.25, ry: h1 * 6.3, s: 0.9 + h2 * 0.4, t: 0.85 + h3 * 0.25 });
    }
    for (const k in trees) batch(k, trees[k]);
    // fences: a post on every fence square and a rail between neighbours
    const fences = spots('f'), posts = [], railsX = [], railsZ = [];
    for (const [tx, ty] of fences) {
      posts.push({ x: tx + 0.5, z: ty + 0.5, ry: hash(tx, ty) * 3 });
      if (at(tx + 1, ty) === 'f') railsX.push({ x: tx + 1, z: ty + 0.5 });
      if (at(tx, ty + 1) === 'f') railsZ.push({ x: tx + 0.5, z: ty + 1, ry: Math.PI / 2 });
    }
    batch('fence_post', posts); batch('fence_rail', railsX); batch('fence_rail', railsZ);
    // lamps, barrels and crates, hay, scarecrows
    const lamps = spots('l').map(([tx, ty]) => ({ x: tx + 0.5, z: ty + 0.5 }));
    batch('lamp_post', lamps); batch('lamp_glow', lamps, true);
    const halo = document.createElement('canvas'); halo.width = halo.height = 64;
    { const hg = halo.getContext('2d'), gr = hg.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,220,150,0.9)'); gr.addColorStop(0.35, 'rgba(255,190,100,0.35)'); gr.addColorStop(1, 'rgba(255,170,80,0)');
      hg.fillStyle = gr; hg.fillRect(0, 0, 64, 64); }
    const haloTex = new T.CanvasTexture(halo);
    for (const l of lamps) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: haloTex, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      sp.position.set(l.x, 1.78, l.z); sp.scale.set(1.9, 1.9, 1); scene.add(sp);
    }
    const barrels = [], crates = [];
    for (const [tx, ty] of spots('k')) (hash(tx, ty) > 0.5 ? barrels : crates).push({ x: tx + 0.5, z: ty + 0.5, ry: hash(ty, tx) * 6.3 });
    batch('barrel', barrels); batch('crate', crates);
    batch('hay', spots('h').map(([tx, ty]) => ({ x: tx + 0.5, z: ty + 0.5, ry: hash(tx, ty) > 0.5 ? 0 : Math.PI / 2 })));
    batch('scarecrow', spots('y').map(([tx, ty]) => ({ x: tx + 0.5, z: ty + 0.5, ry: hash(tx, ty) * 1.2 - 0.6 })));

    // buildings: each model is built at its real size and stands on its squares (the gate has none: it spans the road)
    const BMODEL = { vil_forge: 'b_forge', vil_shop: 'b_shop', vil_kitchen: 'b_kitchen', vil_house: 'b_cottage', vil_house_2: 'b_stonehouse', vil_house_3: 'b_manor',
      vil_board: 'b_board', vil_well: 'b_well', vil_gate: 'b_gate', vil_barn: 'b_barn', vil_seedstall: 'b_seedstall' };
    const placed = new Set(), roofs = [];
    for (const f of footprints()) {
      const name = BMODEL[f.b.sprite]; if (!name) continue;
      const at1 = [{ x: (f.x0 + f.x1 + 1) / 2, z: (f.y0 + f.y1 + 1) / 2 }]; placed.add(f.b);
      batch(name, at1); batch(name + '_glow', at1, true);
      const rm = batch(name + '_roof', at1);   // the roof is separate so it can fade when it hides the hero
      if (rm) {
        const top = Math.max(...MD[name + '_roof'].p.filter((v, i) => i % 3 === 1)) + 0.1;
        roofs.push({ mat: rm, o: 1, box: { x0: f.x0 - 0.25, x1: f.x1 + 1.25, y0: 0, y1: top, z0: f.y0 - 0.25, z1: f.y1 + 1.25 } });
      }
    }
    for (const b of d.buildings) if (!placed.has(b) && BMODEL[b.sprite]) batch(BMODEL[b.sprite], [{ x: b.tx + (b.dx || 0) / d.tileSize, z: b.ty }]);
    // props: the statue and benches are models; other solid props (beehives, coop, fruit trees...) are still boxes
    const PMODEL = { prop_statue: 'statue', prop_bench: 'bench', prop_staff_bench: 'bench' }, propAt = {};
    for (const p of d.props || []) if (p.solid) {
      const name = PMODEL[p.sprite];
      if (name) (propAt[name] = propAt[name] || []).push({ x: p.tx + 0.5, z: p.ty + 0.5 });
      else { const m = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), new T.MeshLambertMaterial({ color: 0x8a6a4a })); m.position.set(p.tx + 0.5, 0.45, p.ty + 0.5); scene.add(m); }
    }
    for (const n in propAt) batch(n, propAt[n]);

    // the villagers: each stands at his or her spot in data/village.js (facing south, nobody wanders).
    // Only the villagers with a spot in the village are here; the rest of the cast lives in other regions.
    const folk = [];
    for (const id in d.npcs) {
      const n = d.npcs[id]; if (!n.spot || !MD['p_' + id]) continue;
      batch('p_' + id, [{ x: n.spot.tx + 0.5, z: n.spot.ty + 0.5 }]); folk.push(id);
    }
    // the hero (placeholder look from the 2D art's default hero; the walk is a little bob)
    const hero = new T.Mesh(MD.p_hero ? geoOf('p_hero') : new T.BoxGeometry(0.6, 1.1, 0.6), new T.MeshLambertMaterial({ vertexColors: !!MD.p_hero, color: MD.p_hero ? 0xffffff : 0xd04a3a }));
    hero.castShadow = true;
    hero.rotation.order = 'YXZ';   // turn first, then lean forward / sway in his own directions
    scene.add(hero);
    const me = startPos(); let facing = 0;

    // input: keys and a thumb stick
    const keys = {};
    addEventListener('keydown', e => { if (e.key.toLowerCase() === 'q' && !e.repeat) { manualQ = true; quality = (quality + 1) % 3; applyQuality(); }
      keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
    addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
    const stick = { x: 0, y: 0 }; let sid = null, sx = 0, sy = 0;
    host.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sid = e.pointerId; sx = e.clientX; sy = e.clientY; });
    host.addEventListener('pointermove', e => {
      if (e.pointerId !== sid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy, len = Math.hypot(dx, dy) || 1, k = Math.min(len, 60) / 60;
      stick.x = dx / len * k; stick.y = dy / len * k;
    });
    const endStick = e => { if (e.pointerId === sid) { sid = null; stick.x = stick.y = 0; } };
    host.addEventListener('pointerup', endStick); host.addEventListener('pointercancel', endStick);

    // small readout (also the speed check for step 5)
    const hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;left:8px;top:8px;color:#e6dcc2;font:12px monospace;background:#0008;padding:4px 8px;border-radius:4px;pointer-events:none';
    host.appendChild(hud);

    // (resize is also called by applyQuality)
    function resize() { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    addEventListener('resize', resize); applyQuality();

    const cam = { x: me.x, z: me.z };
    let slow = 0, manualQ = false, walkT = 0, last = performance.now(), frames = 0, fpsT = last, fps = 0;
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      let ix = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0) + stick.x;
      let iz = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0) + stick.y;
      const len = Math.hypot(ix, iz), moving = len > 0.05;
      if (moving) {
        if (len > 1) { ix /= len; iz /= len; }
        const step = d.playerSpeed / d.tileSize * dt;   // the real village speed, in squares a second
        move(me, ix * step, iz * step);
        facing = Math.atan2(ix, iz);
      }
      walkT += moving ? dt * 11 : 0;
      hero.position.set(me.x, MD.p_hero ? Math.abs(Math.sin(walkT)) * 0.05 : 0.55, me.z); hero.rotation.y = facing;
      hero.rotation.z = Math.sin(walkT) * 0.05; hero.rotation.x = moving ? 0.06 : 0;
      // tilted overhead camera, eased toward the hero
      const k = 1 - Math.pow(0.0005, dt); cam.x += (me.x - cam.x) * k; cam.z += (me.z - cam.z) * k;
      camera.position.set(cam.x, 10, cam.z + 8); camera.lookAt(cam.x, 0, cam.z - 0.5);
      // fade the roof of any building that is between the camera and the hero
      const head = { x: me.x, y: 1.1, z: me.z }, cp = camera.position;
      for (const r of roofs) {
        const target = segmentHitsBox(cp, head, r.box) ? 0.15 : 1;
        r.o += (target - r.o) * Math.min(1, dt * 8);
        const see = r.o < 0.995;
        if (see !== r.mat.transparent) { r.mat.transparent = see; r.mat.depthWrite = !see; r.mat.needsUpdate = true; }
        r.mat.opacity = see ? r.o : 1;
      }
      // the shadow light follows the hero (snapped a little, so shadows don't shimmer)
      const sx = Math.round(cam.x / 0.05) * 0.05, sz = Math.round(cam.z / 0.05) * 0.05;
      sun.target.position.set(sx, 0, sz); sun.position.set(sx - 16, 18, sz + 11);
      renderer.render(scene, camera);
      frames++; if (now - fpsT > 500) {
        fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now;
        // a slow phone steps down by itself after 2 seconds below 24 fps (press Q to try the levels by hand)
        if (fps > 0 && fps < 24 && quality < 2 && !manualQ) { if (++slow >= 4) { quality++; applyQuality(); slow = 0; } } else slow = 0;
      }
      const inf = renderer.info.render;
      hud.textContent = 'FOOPVILLE 3D test · square ' + Math.floor(me.x) + ',' + Math.floor(me.z) + ' · ' + fps + ' fps · ' + ['full', 'lite', 'min'][quality] + ' · ' + inf.calls + ' draws · ' + Math.round(inf.triangles / 1000) + 'k tris' + (innerWidth > 700 ? ' · WASD / arrows / drag · Q = quality' : '');
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { me, move, scene, camera, renderer, keys, folk, setQuality(q) { manualQ = true; quality = q; applyQuality(); } };
  }

  return { tileAt, blockedTile, blockedBox, move, startPos, footprints, segmentHitsBox, start, HERO_HALF };
})();
