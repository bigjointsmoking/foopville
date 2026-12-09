// ============================================================
// UI KIT — shared framed panels, buttons, tabs, slots, tooltips and bars,
// so every screen looks the same. Every colour and size comes from
// data/look.js (palette "Old Kingdom").
// Frames are drawn by code to any size and cached, so they work on
// every phone (no WebGL-only features).
// ============================================================
window.FUP = window.FUP || {};

(function () {
  const L = FUP.look, P = L.palette;
  const num = L.num, hex = L.hex;
  const T = L.text, S = L.screen, F = L.frames, B = L.bars, Fr = L.frame, M = L.menu, R = L.ribbon;

  // ---------- Frame painters (v1.82). Each draws one kind of box (data/look.js frames) onto a canvas of w x h ----------
  const rgba = (k, a) => { const n = num(k); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
  const fillR = (ctx, col, x, y, w, h) => { if (w > 0 && h > 0) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); } };
  const ring = (ctx, col, x, y, w, h, t = 1) => {   // a hollow rectangle t pixels thick
    fillR(ctx, col, x, y, w, t); fillR(ctx, col, x, y + h - t, w, t);
    fillR(ctx, col, x, y + t, t, h - 2 * t); fillR(ctx, col, x + w - t, y + t, t, h - 2 * t);
  };
  const notched = (ctx, col, w, h, n) => { fillR(ctx, col, n, 0, w - 2 * n, h); fillR(ctx, col, 0, n, w, h - 2 * n); };   // corners cut off n pixels
  const vgrad = (ctx, x, y, w, h, c0, c1) => {   // a fill that fades top to bottom
    if (w <= 0 || h <= 0) return;
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  };
  const innerGlow = (ctx, x, y, w, h, key, a, depth) => {   // soft light lying just inside an edge (plum in windows, gold on a selected slot)
    for (let i = 0; i < depth && w - 2 * i > 0 && h - 2 * i > 0; i++) ring(ctx, rgba(key, a * (1 - i / depth)), x + i, y + i, w - 2 * i, h - 2 * i, 1);
  };
  const DRAW = {
    // Windows: carved wood edge, gold hairline, night-blue body with a plum glow, brass corner caps
    wood(ctx, w, h, st, e) {
      const m = Math.min(w, h), thin = !!st.thin;
      const o = Math.min(Fr.outline, Math.floor(m / 6)), t = thin ? 2 : Math.max(2, Math.min(Fr.wood, Math.floor(m / 10)));
      notched(ctx, hex(st.out), w, h, Math.min(thin ? 1 : o + 1, Math.floor(m / 4)));
      const iw = w - 2 * o, ih = h - 2 * o;
      fillR(ctx, hex(st.lo), o, o, iw, ih);
      fillR(ctx, hex(st.hi), o, o, iw, t); fillR(ctx, hex(st.hi), o, o, t, ih);                       // light: top and left
      fillR(ctx, hex(st.lo), o, o + ih - t, iw, t); fillR(ctx, hex(st.lo), o + iw - t, o, t, ih);   // dark: bottom and right
      if (Fr.grain && !thin) {   // wood grain: short dark streaks along the edge (same every time for the same size)
        let s = ((w * 73856093) ^ (h * 19349663)) >>> 0;
        const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
        for (let i = 0, n = Math.floor((w + h) * Fr.grain / 5); i < n; i++) {
          const len = 5 + Math.floor(rnd() * 18), k = rnd() * 2 * (iw + ih), dy = Math.floor(rnd() * t);
          let x, y, lw, lh;
          if (k < iw) { x = o + k; y = o + dy; lw = len; lh = 1; }                       // top strip
          else if (k < 2 * iw) { x = o + k - iw; y = o + ih - t + dy; lw = len; lh = 1; }   // bottom strip
          else if (k < 2 * iw + ih) { x = o + dy; y = o + k - 2 * iw; lw = 1; lh = len; }   // left strip
          else { x = o + iw - t + dy; y = o + k - 2 * iw - ih; lw = 1; lh = len; }        // right strip
          fillR(ctx, 'rgba(15,14,12,0.22)', x, y, lw, lh);
        }
      }
      const g0 = o + t;   // gold hairline just inside the wood, then a dark line, then the body
      ring(ctx, e || hex(st.trim), g0, g0, w - 2 * g0, h - 2 * g0, 1);
      ring(ctx, hex(st.out), g0 + 1, g0 + 1, w - 2 * g0 - 2, h - 2 * g0 - 2, 1);
      const b = g0 + 2;
      vgrad(ctx, b, b, w - 2 * b, h - 2 * b, hex(st.fill), hex(st.fill2));
      innerGlow(ctx, b, b, w - 2 * b, h - 2 * b, st.glow, 0.5, thin ? 3 : 6);
      if (!thin && m >= 80) {   // brass corner caps
        const c = Fr.cap;
        for (const [x, y] of [[0, 0], [w - c, 0], [0, h - c], [w - c, h - c]]) {
          fillR(ctx, hex(st.out), x, y, c, c);
          fillR(ctx, hex(st.cap), x + 1, y + 1, c - 2, c - 2);
          fillR(ctx, hex(st.capHi), x + 1, y + 1, c - 3, 2); fillR(ctx, hex(st.capHi), x + 1, y + 1, 2, c - 3);
          fillR(ctx, hex('x'), x + c - 3, y + 2, 2, c - 3); fillR(ctx, hex('x'), x + 2, y + c - 3, c - 3, 2);
          fillR(ctx, hex(st.out), x + (c >> 1) - 1, y + (c >> 1) - 1, 2, 2);   // the rivet
        }
      }
    },
    // Sunken slots, rows and text boxes: dark body, an edge colour, an inner glow (plum, or the edge colour when picked)
    well(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(Fr.outline, Math.floor(m / 6));
      const t = Math.max(1, Math.min(2, Math.floor((m - 2 * o) / 6)));
      notched(ctx, hex(st.out), w, h, Math.min(o, Math.floor(m / 4)));
      fillR(ctx, e || hex(st.edge), o, o, w - 2 * o, h - 2 * o);
      const b = o + t;
      vgrad(ctx, b, b, w - 2 * b, h - 2 * b, hex(st.fill), hex(st.fill2));
      innerGlow(ctx, b, b, w - 2 * b, h - 2 * b, e || st.glow, e ? 0.6 : 0.5, Math.min(e ? 7 : 5, Math.floor(m / 4)));
    },
    // Buttons: a thin trim line, a light top, a dark bottom, a little gloss. lift = hovered, down = pressed
    plate(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(Fr.outline, Math.floor(m / 6));
      notched(ctx, hex(st.out), w, h, Math.min(o, Math.floor(m / 4)));
      fillR(ctx, e || hex(st.trim), o, o, w - 2 * o, h - 2 * o);
      const bx = o + 1, by = o + 1, bw = w - 2 * o - 2, bh = h - 2 * o - 2;
      fillR(ctx, hex(st.fill), bx, by, bw, bh);
      const hiH = Math.max(1, Math.min(2, bh >> 3)), loH = Math.max(2, Math.min(4, bh >> 3));
      if (st.down) fillR(ctx, hex(st.lo), bx, by, bw, 3);
      else { fillR(ctx, hex(st.hi), bx, by, bw, hiH); fillR(ctx, hex(st.lo), bx, by + bh - loH, bw, loH); }
      fillR(ctx, `rgba(255,255,255,${st.lift ? 0.16 : st.down ? 0 : 0.06})`, bx, by + hiH, bw, Math.max(0, (bh >> 1) - hiH));
    },
    // Tabs: a trim line across the top; the open one is brighter (ui.tabs makes it taller)
    tab(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(Fr.outline, Math.floor(m / 6));
      notched(ctx, hex(st.out), w, h, Math.min(o, Math.floor(m / 4)));
      vgrad(ctx, o, o, w - 2 * o, h - 2 * o, hex(st.hi), hex(st.fill));
      fillR(ctx, e || hex(st.trim), o, o, w - 2 * o, 2);
      if (st.on) { fillR(ctx, hex('y1'), o, o + 2, 1, h - 2 * o - 2); fillR(ctx, hex('y1'), w - o - 1, o + 2, 1, h - 2 * o - 2); }
    },
    // Parchment to read on
    paper(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(Fr.outline, Math.floor(m / 6));
      notched(ctx, hex(st.out), w, h, Math.min(o, Math.floor(m / 4)));
      fillR(ctx, hex(st.edge), o, o, w - 2 * o, h - 2 * o);
      const g = o + 2;
      ring(ctx, e || hex(st.trim), g, g, w - 2 * g, h - 2 * g, 1);
      const b = g + 1;
      fillR(ctx, hex(st.fill), b, b, w - 2 * b, h - 2 * b);
      innerGlow(ctx, b, b, w - 2 * b, h - 2 * b, st.shade, 0.7, Math.min(8, Math.floor(m / 5)));
    },
    // A small parchment tag (the world map's names): thin, one edge colour (the picked one is gold)
    tag(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(1, Math.floor(m / 6));
      notched(ctx, hex(st.out), w, h, Math.min(2, Math.floor(m / 4)));
      fillR(ctx, e || hex(st.edge), o, o, w - 2 * o, h - 2 * o);
      const b = o + (e ? 2 : 1);
      vgrad(ctx, b, b, w - 2 * b, h - 2 * b, hex(st.hi), hex(st.fill));
      fillR(ctx, hex(st.lo), b, h - b - 1, w - 2 * b, 1);
    },
    // Tooltips: dark with a thin edge
    plain(ctx, w, h, st, e) {
      const m = Math.min(w, h), o = Math.min(Fr.outline, Math.floor(m / 6));
      notched(ctx, hex(st.out), w, h, Math.min(o, Math.floor(m / 4)));
      fillR(ctx, e || hex(st.edge), o, o, w - 2 * o, h - 2 * o);
      fillR(ctx, hex(st.fill), o + 1, o + 1, w - 2 * o - 2, h - 2 * o - 2);
    },
  };

  FUP.ui = {
  // A bar that hides itself: show() fades the objects in, and they fade out `ms` after the last show().
  // Used for the narrator bar in fights and the Forest (v0.41: only there when there's something to read).
  autoHide(scene, objs, ms = 4500) {
    objs.forEach(o => o.setAlpha(0));
    let timer = null;
    return () => {
      scene.tweens.killTweensOf(objs);
      objs.forEach(o => o.setAlpha(1));
      if (timer) timer.remove();
      timer = scene.time.delayedCall(ms, () => scene.tweens.add({ targets: objs, alpha: 0, duration: 400 }));
    };
  },

    font: L.font,
    hex, num,

    // Old names kept so every screen keeps working; all point at the palette now.
    colors: {
      sky: num(S.sky), canopy: num(S.canopy), ground: num(S.ground), groundDark: num(S.groundDark),
      shade: num(S.shade),
      panel: num(F.panel.fill), panelEdge: num(F.panel.hi), inset: num(F.inset.fill),
      btn: num(F.btn.fill), btnHover: num(F.btnHover.fill), btnEdge: num(F.btn.hi),
      btnHot: num(F.hot.fill), btnHotEdge: num(F.hot.hi),
      hp: num(B.hp), hpLow: num(B.hpLow), atb: num(B.atb), atbFull: num(B.atbFull), limit: num(B.limit),
      enemyHp: num(B.enemyHp), xp: num(B.xp),
      select: num(L.edges.select), hover: num(L.edges.hover), danger: num(L.edges.danger), muted: num(L.edges.muted),
      ink: hex(T.ink), dim: hex(T.dim), accent: hex(T.accent), dark: hex(T.dark),
      good: hex(T.good), bad: hex(T.bad), crit: hex(T.crit), info: hex(T.info),
      stroke: hex(L.textStroke),
    },

    pixelScale: 2, // Blender sprites are drawn at 2x for chunky pixels. Painted sprites (v0.64) have
                   // FUP.spriteRes = 2 times the pixels, so every scale is divided by it (artScale) and they show the same size.

    // ---------- Frames (the 9-slice look, drawn to any size) ----------
    // Returns a texture key for a framed box of this style and size.
    // edge = optional colour (number or '#hex') that replaces the outline.
    frameKey(scene, style, w, h, edge) {
      w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h));
      const e = edge === undefined || edge === null ? '' : (typeof edge === 'number' ? '#' + edge.toString(16).padStart(6, '0') : edge);
      const key = `frame_${style}_${e}_${w}x${h}`;
      const tm = scene.textures;
      if (tm.exists(key)) return key;
      const st = F[style] || F.panel;
      const tex = tm.createCanvas(key, w, h), ctx = tex.getContext();
      (DRAW[st.kind] || DRAW.wood)(ctx, w, h, st, e);   // v1.82: each kind of box has its own painter (above)
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      return key;
    },

    // A framed box. Top-left at (x, y) like the old rectangles with setOrigin(0).
    // Styles: panel, hud, inset, slot, tooltip, paper, btn, hot, tab, tabOn (data/look.js).
    // box.restyle(style, edge) swaps its look (for hover / selected).
    // A slot picked with the selection colour breathes slowly (menu.pulse*): a gentle glow, no alpha change (windows fade in on alpha).
    panel(scene, x, y, w, h, style = 'panel', edge) {
      const img = scene.add.image(x, y, FUP.ui.frameKey(scene, style, w, h, edge)).setOrigin(0);
      const picked = (s, e) => (s === 'slot' || s === 'inset') && e !== undefined && e !== null
        && (typeof e === 'number' ? e : parseInt(String(e).replace('#', ''), 16)) === num(L.edges.select);
      const pulse = on => {
        if (on && !img._pulse && M.pulseMs) {
          const p = { v: 0 }, lo = M.pulseDim;
          const mix = v => { const ch = s => Math.round(255 + (((lo >> s) & 255) - 255) * v); return (ch(16) << 16) | (ch(8) << 8) | ch(0); };
          img._pulse = scene.tweens.add({ targets: p, v: 1, duration: M.pulseMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onUpdate: () => { if (img.active) img.setTint(mix(p.v)); } });
          img.once('destroy', () => { if (img._pulse) img._pulse.remove(); });
        } else if (!on && img._pulse) { img._pulse.remove(); img._pulse = null; if (img.active) img.clearTint(); }
      };
      pulse(picked(style, edge));
      img.restyle = (s = style, e) => { if (img.active) { img.setTexture(FUP.ui.frameKey(scene, s, w, h, e)); pulse(picked(s, e)); } return img; };
      return img;
    },

    // (v1.82) A window title: a swallow-tail ribbon over the window's top edge, centred on the window, the words in Jacquard 24
    // (the Foopville logo's letters), gold with a glow. (x, y, w) = the window's top-left corner and width.
    // ALL CAPS titles become Title Case (the letters read badly in capitals). Long titles shrink to fit.
    // Returns one container, so callers can setScrollFactor / setDepth / destroy it like any other object.
    title(scene, x, y, w, str, opts = {}) {
      str = FUP.ui.titleCase(str);
      const tone = opts.tone ? R.tones[opts.tone] : null, K = tone ? { ...R, ...tone } : R;   // tone = a mood: win, lose, charmed, fled, gold (data/look.js ribbon.tones)
      let size = opts.size || R.size;
      const H = opts.h || R.h, lift = opts.lift === undefined ? R.lift : opts.lift, tl = Math.round(H * R.tail / R.h), maxW = opts.maxW || Math.max(120, w - 40);
      const txt = scene.add.text(0, -1, str, {
        fontFamily: L.titleFont, fontSize: size + 'px', color: hex(K.text), stroke: hex(K.ink), strokeThickness: Math.max(4, Math.round(size / 6)), resolution: 2,
        shadow: { offsetX: 0, offsetY: 0, color: hex(K.glow), blur: 8, stroke: false, fill: true },
      }).setOrigin(0.5);
      const pad = opts.pad === undefined ? R.pad : opts.pad;
      while (txt.width + 2 * pad > maxW && size > R.small - 6) { size -= 2; txt.setFontSize(size + 'px'); }
      const W = Math.ceil(txt.width + 2 * pad + (H - R.h) / 2);
      const key = `ribbon_${opts.tone || 'std'}_${W}x${H}`;
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, W, H), ctx = tex.getContext();
        const shape = (inset, col) => {
          ctx.fillStyle = col; ctx.beginPath();
          ctx.moveTo(inset, inset); ctx.lineTo(W - inset, inset); ctx.lineTo(W - tl - inset * 0.5, H / 2); ctx.lineTo(W - inset, H - inset);
          ctx.lineTo(inset, H - inset); ctx.lineTo(tl + inset * 0.5, H / 2); ctx.closePath(); ctx.fill();
        };
        shape(0, hex(L.palette.k0));
        shape(2, hex(K.trim));
        // the body between a trim line on top and one on the bottom
        const bodyY = Math.round(H * 0.15), bodyH = H - 2 * bodyY;
        ctx.save(); ctx.beginPath();
        ctx.moveTo(2, bodyY); ctx.lineTo(W - 2, bodyY); ctx.lineTo(W - tl - 1, H / 2); ctx.lineTo(W - 2, bodyY + bodyH); ctx.lineTo(2, bodyY + bodyH); ctx.lineTo(tl + 1, H / 2); ctx.closePath(); ctx.clip();
        vgrad(ctx, 0, bodyY, W, bodyH, hex(K.fill), hex(K.fillLo));
        ctx.restore();
        // a diamond near each end
        const dd = Math.round(H * 0.15);
        ctx.fillStyle = hex(K.trim === R.trim ? K.text : K.trim);
        for (const dx of [tl + 12, W - tl - 12]) { ctx.beginPath(); ctx.moveTo(dx, H / 2 - dd); ctx.lineTo(dx + dd, H / 2); ctx.lineTo(dx, H / 2 + dd); ctx.lineTo(dx - dd, H / 2); ctx.closePath(); ctx.fill(); }
        tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      const top = opts.lift === undefined ? Math.max(3, y - lift) : y - lift;
      const box = scene.add.container(Math.round(x + w / 2), top + H / 2, [scene.add.image(0, 0, key), txt]);
      // opening flourish: a shine runs along the ribbon
      if (M.flashMs && !opts.still) scene.time.delayedCall(opts.delay === undefined ? 180 : opts.delay, () => { if (box.active) FUP.ui.shine(scene, -W / 2 + 6, -H / 2, W - 12, H, box, M.flashMs, 0.55, box); });
      return box;
    },

    // (v1.82, M2) The night behind a full screen (character creation, the kitchen): a dark blue fade with a few dim stars, from the palette.
    // The same picture every time for the same size. Returns the image, at depth -50.
    backdrop(scene) {
      const W = scene.scale.width, H = scene.scale.height, key = `backdrop_${W}x${H}`;
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, W, H), ctx = tex.getContext();
        vgrad(ctx, 0, 0, W, H, hex('b1'), hex('k0'));
        innerGlow(ctx, 0, 0, W, H, 'p1', 0.5, 40);
        let sd = 20261208;
        const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
        for (let i = 0; i < 90; i++) {
          const px = Math.floor(rnd() * W), py = Math.floor(rnd() * H * 0.9), big = rnd() < 0.12;
          fillR(ctx, rgba(rnd() < 0.5 ? 'b4' : 's3', big ? 0.5 : 0.25), px, py, big ? 2 : 1, big ? 2 : 1);
        }
        tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      return scene.add.image(0, 0, key).setOrigin(0).setDepth(-50);
    },
    titleCase(str) {   // 'THE OLD-TIMER' -> 'The Old-Timer'; text that already has lower-case letters is left alone
      if (/[a-z]/.test(str)) return str;
      const small = ['of', 'the', 'a', 'an', 'to', 'in', 'on', 'and'];
      let first = true;
      return str.replace(/[A-Za-z][A-Za-z']*/g, wd => {
        const low = wd.toLowerCase(), keep = !first && small.includes(low);
        first = false;
        return keep ? low : low.charAt(0).toUpperCase() + low.slice(1);
      });
    },

    // (v1.82) A shine that runs across a box: (x, y, w, h) = the box, `like` = the object it sits on (the shine copies its depth and
    // scroll). into = a container to put the shine inside instead (then x, y are inside it).
    shine(scene, x, y, w, h, like, ms = M.glintMs, alpha = M.glintAlpha, into = null) {
      if (!ms || !like || like.parentContainer) return null;
      const bar = scene.add.rectangle(x, y + h / 2, Math.max(6, Math.round(h * 0.4)), Math.max(4, h - 4), num(T.accent), 0).setAngle(14).setBlendMode(Phaser.BlendModes.ADD);
      if (into) into.add(bar); else bar.setScrollFactor(like.scrollFactorX, like.scrollFactorY).setDepth(like.depth + 0.5);
      const p = { v: 0 };
      scene.tweens.add({
        targets: p, v: 1, duration: ms, ease: 'Sine.easeInOut',
        onUpdate: () => { if (bar.active) { bar.x = x + w * p.v; bar.setAlpha(alpha * Math.sin(Math.PI * p.v)); } },
        onComplete: () => bar.destroy(),
      });
      return bar;
    },

    // (v1.45) A paper to read: a card with the whole text (too long for the narrator bar). Tap or press a key to put it down.
    // (v1.47) text can be a list: one card after another (the lookout hut's three papers)
    paper(scene, text, onClose = null) {
      if (Array.isArray(text)) { const rest = text.slice(1); return FUP.ui.paper(scene, text[0], rest.length ? () => FUP.ui.paper(scene, rest, onClose) : onClose); }
      const W = scene.scale.width, H = scene.scale.height, Z = 26000, g = [], c = FUP.ui.colors;
      const add = (x, d = 0) => { x.setScrollFactor(0).setDepth(Z + d); g.push(x); return x; };
      add(FUP.ui.shade(scene, 0.55));
      add(FUP.ui.panel(scene, W / 2 - 290, H / 2 - 190, 580, 380, 'paper'), 1);   // v1.82: a parchment, dark ink
      add(FUP.ui.text(scene, W / 2, H / 2 - 160, text, 16, hex('w1'), { fontStyle: 'italic', align: 'center', lineSpacing: 6, wordWrap: { width: 520 } }).setOrigin(0.5, 0), 2);
      add(FUP.ui.text(scene, W / 2, H / 2 + 165, 'Tap to put it down', 12, hex('w3')).setOrigin(0.5), 2);
      let open = true;
      const before = scene.panel;   // (v1.47) the map underneath waits while you read (no enemy walks into you on Windy Ridge)
      const close = () => { if (!open) return; open = false; g.forEach(x => x.destroy()); scene.input.off('pointerdown', close); if (scene.input.keyboard) scene.input.keyboard.off('keydown', close); if (scene.panel === pause) scene.panel = before; if (onClose) onClose(); };
      const pause = { destroy: close, paper: true };
      scene.panel = pause;
      scene.time.delayedCall(250, () => { if (!open) return; scene.input.once('pointerdown', close); if (scene.input.keyboard) scene.input.keyboard.once('keydown', close); });
    },
    // A dark see-through layer over the whole screen that blocks clicks underneath.
    // The window opened right after it rises and fades in (FUP.fx.popOpen).
    shade(scene, alpha = S.shadeAlpha) {
      const r = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, num(S.shade), alpha).setOrigin(0).setInteractive();
      if (FUP.fx) FUP.fx.popOpen(scene, r);
      return r;
    },

    // A Blender sprite if it exists, otherwise the emoji (so nothing breaks
    // before its art is made). Both are centred on (x, y).
    // A scale for a Blender sprite, in old-art units (2 = the usual size), whatever resolution the art is
    artScale(s) { return s / (FUP.spriteRes || 1); },

    sprite(scene, x, y, key, emoji = '❓', emojiSize = 32, scale = FUP.ui.pixelScale) {
      if (key && scene.textures.exists(key)) return scene.add.image(x, y, key).setScale(FUP.ui.artScale(scale));
      return scene.add.text(x, y, emoji, { fontSize: emojiSize + 'px' }).setOrigin(0.5);
    },

    // Plain text in the game font.
    text(scene, x, y, str, size = 18, color = FUP.ui.colors.ink, extra = {}) {
      return scene.add.text(x, y, str, {
        fontFamily: FUP.ui.font, fontSize: size + 'px', color, resolution: 2, ...extra,
      });
    },

    // A small speaker button that turns all sound on/off (same as the M key).
    muteButton(scene, x, y, fixed = false) {
      const icon = () => FUP.audio.muted ? '🔇' : '🔊';
      const t = scene.add.text(x, y, icon(), { fontSize: '20px' }).setOrigin(0.5).setDepth(20000)
        .setInteractive({ useHandCursor: true });
      if (fixed) t.setScrollFactor(0);
      t.on('pointerdown', () => FUP.audio.toggleMute());
      const update = () => { if (t.active) t.setText(icon()); };
      FUP.audio.onMuteChange = update;
      scene.events.once('shutdown', () => { if (FUP.audio.onMuteChange === update) FUP.audio.onMuteChange = null; });
      return t;
    },


    // The picture key for an ingredient id, or for a cooked dish.
    ingKey(id) { return 'ing_' + id; },

    // A clickable button. Returns an object with setEnabled() and destroy().
    // opts.icon = a sprite key drawn on the left. opts.hot = the main choice (gold).
    button(scene, x, y, w, h, label, onClick, opts = {}) {
      const c = FUP.ui.colors;
      const up = opts.hot ? 'hot' : 'btn', over = opts.hot ? 'hotHover' : 'btnHover';
      const rect = FUP.ui.panel(scene, x, y, w, h, up);
      const hasIcon = opts.icon && scene.textures.exists(opts.icon);
      const pad = hasIcon ? 30 : 0;
      const ink = opts.color || hex(opts.hot ? L.buttonText.hot : L.buttonText.normal);
      const ty = y + h / 2 - 1;
      const txt = FUP.ui.text(scene, x + (w + pad) / 2, ty, label, opts.size || 18, ink, {
        align: 'center', wordWrap: { width: w - 14 - pad }, lineSpacing: 2,
      }).setOrigin(0.5);
      const icon = hasIcon ? scene.add.image(x + 20, y + h / 2, opts.icon).setScale(FUP.ui.artScale(opts.iconScale || 1.5)) : null;

      const b = { rect, txt, icon, enabled: true };
      const press = (down) => { txt.y = ty + (down ? L.pressDepth : 0); if (icon) icon.y = y + h / 2 + (down ? L.pressDepth : 0); };
      rect.setInteractive({ useHandCursor: true });
      // v1.82: a shine runs across the button when you hover or press it (one at a time)
      let shining = false;
      const glint = () => {
        if (shining || !rect.active || !b.enabled) return;
        shining = true;
        FUP.ui.shine(scene, rect.x, rect.y, w, h, rect);
        scene.time.delayedCall(L.menu.glintMs + 40, () => { shining = false; });
      };
      rect.on('pointerover', () => { if (b.enabled) { rect.restyle(over); glint(); } });
      rect.on('pointerout', () => { rect.restyle(up); press(false); });
      rect.on('pointerup', () => { if (b.enabled) rect.restyle(over); press(false); });
      // Small delay so a button can safely rebuild the menu it lives in.
      rect.on('pointerdown', () => {
        if (!b.enabled) return;
        glint();
        rect.restyle('btnDown'); press(true);
        FUP.audio.sfx('click'); scene.time.delayedCall(1, onClick);
      });

      b.setEnabled = (on) => {
        if (b.enabled === on) return;
        b.enabled = on;
        const a = on ? 1 : L.disabledAlpha;
        rect.setAlpha(a); txt.setAlpha(a); if (icon) icon.setAlpha(a);
        if (!on) { rect.restyle(up); press(false); }
      };
      b.destroy = () => { rect.destroy(); txt.destroy(); if (icon) icon.destroy(); };
      return b;
    },

    // A row of tabs. labels = ['Buy', 'Sell']; active = index; onPick(i).
    // Returns the list of game objects (to add to a group / destroy).
    tabs(scene, x, y, labels, active, onPick, opts = {}) {
      const h = opts.h || 30, gap = 4, size = opts.size || 15, out = [];
      let cx = x;
      labels.forEach((label, i) => {
        const w = opts.w || Math.max(70, label.length * size * 0.62 + 28), on = i === active;
        const r = FUP.ui.panel(scene, cx, y + (on ? 0 : 3), w, h - (on ? 0 : 3), on ? 'tabOn' : 'tab');
        const t = FUP.ui.text(scene, cx + w / 2, y + h / 2 + (on ? 0 : 2), label, size, on ? FUP.ui.colors.accent : FUP.ui.colors.dim).setOrigin(0.5);
        if (!on) { r.setInteractive({ useHandCursor: true }); r.on('pointerdown', () => { FUP.audio.sfx('click'); scene.time.delayedCall(1, () => onPick(i)); }); }
        out.push(r, t); cx += w + gap;
      });
      return out;
    },

    // A square item slot (sunken box). selected = gold edge.
    slot(scene, x, y, size, selected = false) {
      return FUP.ui.panel(scene, x, y, size, size, 'slot', selected ? FUP.ui.colors.select : undefined);
    },

    // A tooltip: a dark framed box sized to its text. Returns a container at (x, y) top-left.
    tooltip(scene, x, y, str, opts = {}) {
      const pad = 8;
      const t = FUP.ui.text(scene, pad, pad - 1, str, opts.size || 14, opts.color || FUP.ui.colors.ink, { wordWrap: { width: opts.width || 260 }, lineSpacing: 3 });
      const bg = FUP.ui.panel(scene, 0, 0, t.width + pad * 2, t.height + pad * 2, 'tooltip', opts.edge);
      return scene.add.container(x, y, [bg, t]);
    },

    // On-screen joystick: press anywhere on empty ground and drag (finger or mouse).
    // Read stick.dx / stick.dy (-1..1). allow() = false blocks it (e.g. a shop is open).
    joystick(scene, allow = () => true) {
      const R = 50, ink = num(T.ink);
      const base = scene.add.circle(0, 0, R, num(S.shade), 0.3).setStrokeStyle(3, ink, 0.5).setScrollFactor(0).setDepth(15000).setVisible(false);
      const knob = scene.add.circle(0, 0, 22, ink, 0.6).setScrollFactor(0).setDepth(15001).setVisible(false);
      const j = { dx: 0, dy: 0, id: null };
      // Only buttons and bars fixed on the screen block it: a drag that starts on a villager or a sign still walks (v0.78, phones)
      const down = (p, over) => {
        if (j.id !== null || (over && over.some(o => o.scrollFactorX === 0)) || !allow()) return;
        j.id = p.id; j.ox = p.x; j.oy = p.y;
        base.setPosition(p.x, p.y).setVisible(true); knob.setPosition(p.x, p.y).setVisible(true);
      };
      const move = p => {
        if (p.id !== j.id) return;
        let vx = p.x - j.ox, vy = p.y - j.oy;
        const len = Math.hypot(vx, vy);
        if (len > R) { vx *= R / len; vy *= R / len; }
        knob.setPosition(j.ox + vx, j.oy + vy);
        j.dx = len > 8 ? vx / R : 0; j.dy = len > 8 ? vy / R : 0;
      };
      const up = p => { if (p.id !== j.id) return; j.id = null; j.dx = j.dy = 0; base.setVisible(false); knob.setVisible(false); };
      scene.input.on('pointerdown', down); scene.input.on('pointermove', move);
      scene.input.on('pointerup', up); scene.input.on('pointerupoutside', up);
      scene.events.once('shutdown', () => {
        scene.input.off('pointerdown', down); scene.input.off('pointermove', move);
        scene.input.off('pointerup', up); scene.input.off('pointerupoutside', up);
      });
      return j;
    },

    // True on phones/tablets (touch screen).
    isTouch(scene) { return !!scene.sys.game.device.input.touch; },
    // Tap a villager or sign to walk there: mouse only. On phones a touch is usually the start of a drag,
    // and walking off by itself felt broken (Jesus, 2026-11-18). Phones use the round action button.
    tapToWalk(scene) { return !this.isTouch(scene); },

    // The fill picture for a bar: the colour with a lighter strip on top.
    barKey(scene, color, w, h) {
      const col = typeof color === 'number' ? color : num(color);
      const key = `barfill_${col.toString(16)}_${w}x${h}`;
      if (scene.textures.exists(key)) return key;
      const tex = scene.textures.createCanvas(key, w, h), ctx = tex.getContext();
      ctx.fillStyle = '#' + col.toString(16).padStart(6, '0'); ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `rgba(255,255,255,${B.shine})`; ctx.fillRect(0, 0, w, Math.max(1, Math.floor(h / 3)));
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, h - Math.max(1, Math.floor(h / 5)), w, Math.max(1, Math.floor(h / 5)));
      tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      return key;
    },

    // A horizontal bar (HP, XP, turn gauge, Limit). Call .set(0 to 1) and .color(c).
    bar(scene, x, y, w, h, color) {
      w = Math.round(w); h = Math.round(h);
      const key = 'barbg_' + w + 'x' + h;
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, w, h), ctx = tex.getContext();
        ctx.fillStyle = hex(B.frame); ctx.fillRect(1, 0, w - 2, h); ctx.fillRect(0, 1, w, h - 2);   // v1.82: a carved-wood rim around a dark trough
        ctx.fillStyle = hex(B.rim); ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = hex(B.empty); ctx.fillRect(2, 2, w - 4, h - 4);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(2, 2, w - 4, 1);   // shadow along the top inside
        tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      const bg = scene.add.image(x, y, key).setOrigin(0);
      const fw = Math.max(1, w - 4), fh = Math.max(1, h - 4);
      const fill = scene.add.image(x + 2, y + 2, FUP.ui.barKey(scene, color, fw, fh)).setOrigin(0);
      return {
        bg, fill,
        set(ratio) { fill.scaleX = Math.max(0, Math.min(1, ratio)); },
        color(col) { if (fill.active) fill.setTexture(FUP.ui.barKey(scene, col, fw, fh)); },
      };
    },

    // ---------- Snap a sprite to the palette (data/look.js snapSprites) ----------
    _palRgb: null,
    snapTexture(scene, key) {
      const tm = scene.textures, src = tm.get(key).getSourceImage();
      const w = src.width, h = src.height;
      if (!w || !h) return;
      if (!this._palRgb) this._palRgb = Object.values(P).map(h2 => [parseInt(h2.slice(1, 3), 16), parseInt(h2.slice(3, 5), 16), parseInt(h2.slice(5, 7), 16)]);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(src, 0, 0);
      const img = ctx.getImageData(0, 0, w, h), d = img.data, cache = this._snapCache || (this._snapCache = new Map());
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
        let best = cache.get(k);
        if (!best) {
          let bd = Infinity;
          for (const c of this._palRgb) {   // "redmean" distance: close to how eyes compare colours
            const rm = (d[i] + c[0]) / 2, dr = d[i] - c[0], dg = d[i + 1] - c[1], db = d[i + 2] - c[2];
            const dist = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
            if (dist < bd) { bd = dist; best = c; }
          }
          cache.set(k, best);
        }
        d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2];
      }
      ctx.putImageData(img, 0, 0);
      tm.remove(key);
      tm.addCanvas(key, cv).setFilter(Phaser.Textures.FilterMode.NEAREST);
    },
  };
  // (v1.82+) the little canvas painters, shared with the painted world map (src/worldMapUi.js)
  FUP.ui.paint = { rgba, fillR, ring, vgrad, innerGlow, notched };
})();
