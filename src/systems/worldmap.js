// ============================================================
// WORLD MAP LAYOUT — where each place sits on the painted map, where its name ribbon goes, which
// places are joined by a road, and what goes in the Underground panel. No drawing (src/worldMapUi.js paints).
// v1.84 (M3, archive/plans-done/MENUS_MAP.md). Everything is worked out from the `box` (col, row) of each region in data/world.js;
// the land map is always the same frame, so places never jump around as you find more of them.
//   FUP.worldMap.place(boxes, w, h)      -> { at: { id: {x, y} }, sx, sy }   centres on a plate w x h pixels (land places only)
//   FUP.worldMap.labels(boxes, at, w, h, measure) -> { id: {x, y, w, h, side} }   non-overlapping name ribbons for the named (found) places
//   FUP.worldMap.roads(boxes)            -> [[idA, idB], ...]                 shown land places joined by a walking link
//   FUP.worldMap.under(boxes)            -> boxes for the Underground panel, top to bottom
//   FUP.worldMap.info(box)               -> { title, lines }                  the details line under the map
//   FUP.worldMap.blob(cx, cy, rx, ry, seed) -> [[x, y], ...]                  a lumpy outline for a bit of land
// `boxes` = FUP.world.boxes(): { id, col, row, name, band, here, known, lock }.
// ============================================================
window.FUP = window.FUP || {};

FUP.worldMap = {
  region(id) { return FUP.worldData.regions[id]; },
  onLand(id) { const r = this.region(id); return !!r && !r.under; },
  terrain(id) { const r = this.region(id); return (r && r.terrain) || 'meadow'; },

  // A number from a word, so the same place always gets the same lumps and pictures
  hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; },

  // The frame of the land: the columns and rows of every land region (found or not), so nothing shifts as you explore
  extent() {
    const ids = Object.keys(FUP.worldData.regions).filter(id => this.onLand(id));
    const cols = ids.map(id => this.region(id).box.col), rows = ids.map(id => this.region(id).box.row);
    return { c0: Math.min(...cols), c1: Math.max(...cols), r0: Math.min(...rows), r1: Math.max(...rows) };
  },

  // An island: no walking links at all (Orientation Isle, Lamp Rock, The Far Isle). Always the same, whatever you have found.
  isIsland(id) { const r = this.region(id); return !!r && Object.keys(r.links || {}).length === 0; },

  // Centre of every shown land place on a plate w x h. padX / padY keep the ribbons on the plate. Islands sit a little low, off the coast.
  place(boxes, w, h) {
    const E = this.extent(), padX = 70, padY = 44;
    const sx = (w - 2 * padX) / Math.max(1, E.c1 - E.c0), sy = (h - 2 * padY) / Math.max(1, E.r1 - E.r0), at = {};
    for (const b of boxes) if (this.onLand(b.id)) at[b.id] = { x: padX + (b.col - E.c0) * sx, y: padY + (b.row - E.r0) * sy + (this.isIsland(b.id) ? 0.18 * sy : 0) };
    return { at, sx, sy, padX, padY };
  },

  // Walking links between shown land places (the dashed roads)
  roads(boxes) {
    const shown = new Set(boxes.filter(b => this.onLand(b.id)).map(b => b.id)), out = [], seen = new Set();
    for (const id of shown) for (const l of Object.values(this.region(id).links || {})) {
      if (!shown.has(l.to) || !this.onLand(l.to)) continue;
      const key = [id, l.to].sort().join('|');
      if (!seen.has(key)) { seen.add(key); out.push([id, l.to]); }
    }
    return out;
  },

  // The small line under a name: where you are, the level band, or "safe"
  sub(b) { return b.here ? 'you are here' : b.band ? `Lv ${b.band[0]}-${b.band[1]}` : 'safe'; },

  // Name ribbons. Each found place gets one, below its marker if there is room, else above, right, left.
  // They never cross each other, a marker, a fog cloud or the you-are-here pin, and stay on the plate.
  labels(boxes, at, w, h, measure = s => s.length * FUP.look.worldMap.label.charW) {
    const Lk = FUP.look.worldMap.label, keep = Lk.keep, out = {}, rects = [], circles = [];
    const land = boxes.filter(b => at[b.id]);
    for (const b of land) {   // what must stay clear
      const p = at[b.id];
      circles.push({ x: p.x, y: p.y, r: keep });
      if (!b.known) rects.push({ x: p.x - 24, y: p.y - 19, w: 48, h: 38 });   // the middle of a fog cloud (its ??? and lock); a ribbon may cover the cloud's puffs
      if (b.here) rects.push({ x: p.x - 12, y: p.y - 40, w: 24, h: 28 });      // the pin
    }
    const hit = (a, r) => a.x < r.x + r.w + 2 && r.x < a.x + a.w + 2 && a.y < r.y + r.h + 2 && r.y < a.y + a.h + 2;
    const hitCircle = (a, c) => { const nx = Math.max(a.x, Math.min(c.x, a.x + a.w)), ny = Math.max(a.y, Math.min(c.y, a.y + a.h)); return (nx - c.x) ** 2 + (ny - c.y) ** 2 < c.r * c.r; };
    const inside = a => a.x >= 4 && a.y >= 4 && a.x + a.w <= w - 4 && a.y + a.h <= h - 4;
    const named = land.filter(b => b.known);
    // how bad a spot is: 0 = clear. Off the plate, on a marker or on another ribbon all count against it.
    const cost = (c, rs) => (inside(c) ? 0 : 5000) + circles.filter(k => hitCircle(c, k)).length * 800
      + rs.reduce((t, r) => t + (hit(c, r) ? 1 + Math.max(0, Math.min(c.x + c.w, r.x + r.w) - Math.max(c.x, r.x)) * Math.max(0, Math.min(c.y + c.h, r.y + r.h) - Math.max(c.y, r.y)) : 0), 0);
    const size = {};
    for (const b of named) size[b.id] = { w: Math.ceil(Math.max(measure(b.name), measure(this.sub(b))) + Lk.pad), h: Lk.h };
    // One greedy pass in a given order; the several orders below are tried and the best arrangement kept (the first one is where you are, then top to bottom)
    const pass = order => {
      const res = {}, rs = rects.slice();
      let total = 0;
      for (const b of order) {
        const p = at[b.id], { w: lw, h: lh } = size[b.id], K = keep;
        const below = p.y + K - 2, above = p.y - K + 2 - lh;   // the ribbon's top edge when under / over the marker
        const cands = [
          ['below', p.x - lw / 2, below], ['above', p.x - lw / 2, above], ['right', p.x + K - 1, p.y - lh / 2], ['left', p.x - K + 1 - lw, p.y - lh / 2],
          ['belowRight', p.x - 10, below], ['belowLeft', p.x + 10 - lw, below], ['aboveRight', p.x - 10, above], ['aboveLeft', p.x + 10 - lw, above],
          ['rightDown', p.x + K - 1, p.y + 2], ['rightUp', p.x + K - 1, p.y - lh - 2], ['leftDown', p.x - K + 1 - lw, p.y + 2], ['leftUp', p.x - K + 1 - lw, p.y - lh - 2],
        ].map(([side, x, y]) => ({ side, x, y, w: lw, h: lh }));
        // a lone island has open sea beside it: its name goes to the side first, so it doesn't cover the island or the water between islands
        if (this.isIsland(b.id)) { const rank = { right: 0, left: 1, rightDown: 2, leftDown: 3, rightUp: 4, leftUp: 5 }; cands.sort((u, v) => (rank[u.side] ?? 9) - (rank[v.side] ?? 9)); }
        let pick = null;
        for (const c of cands) { const k = cost(c, rs); if (!pick || k < pick.k) pick = { ...c, k }; if (k === 0) break; }
        total += pick.k; delete pick.k;
        res[b.id] = pick; rs.push(pick);
      }
      return { res, total };
    };
    const base = named.slice().sort((a, b) => (b.here - a.here) || (a.row - b.row) || (a.col - b.col));
    const orders = [base, base.slice().reverse(), named.slice().sort((a, b) => (a.col - b.col) || (a.row - b.row)), named.slice().sort((a, b) => (b.row - a.row) || (a.col - b.col)),
      named.slice().sort((a, b) => (size[b.id].w - size[a.id].w) || (a.row - b.row)), named.slice().sort((a, b) => (b.col - a.col) || (b.row - a.row))];
    let best = null;
    for (const o of orders) { const r = pass(o); if (!best || r.total < best.total) best = r; if (r.total === 0) break; }
    Object.assign(out, best.res);
    return out;
  },

  // The Underground panel: the shown caves, shallowest first; places whose row is above ground (Her Cave, on the Far Isle) last.
  // A place with a `mapReq` (data/world.js) stays off the map until it is met: the cave floors wait for the repaired mine shaft (v1.85, Jesus).
  under(boxes) {
    const key = b => (b.row > 0 ? 100 + b.row : -b.row);
    const shown = b => { const r = this.region(b.id); return !r || !r.mapReq || FUP.req.met(r.mapReq); };
    return boxes.filter(b => !this.onLand(b.id) && shown(b)).sort((a, b) => key(a) - key(b));
  },

  // What the line under the map says about the place you tapped (the same words as before the painted map)
  info(b) {
    if (!b.known) return { title: '??? · somewhere you haven\'t been.', lines: b.lock || [] };
    const r = this.region(b.id), band = b.band ? `Melee ${b.band[0]}-${b.band[1]}` : 'Safe';
    return { title: `${b.name}${b.here ? '  (you are here)' : ''}`, lines: [`${band}${r && r.kind === 'danger' ? ' · enemies, foraging, a campfire' : ''}`] };
  },

  // A lumpy outline (n points) round (cx, cy): the coast of one bit of land
  blob(cx, cy, rx, ry, seed, n = 28) {
    const R = this.rng(seed), p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + 0.13 * Math.sin(a * 3 + p1) + 0.09 * Math.sin(a * 5 + p2) + 0.06 * Math.sin(a * 8 + p3);
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return pts;
  },
};
