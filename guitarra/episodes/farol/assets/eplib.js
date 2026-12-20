/* Cenários e utilidades do episódio "O Farol que Acendia Sozinho". */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, F = C.Sea, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.headY = Rr => { const D = Rr.dims; return -(D.legLen + 8 + D.torsoH + 92 * Rr.spec.headScale); };
  E.SHORE = 1300; E.LHX = 1250; E.LHS = 0.9; E.LHTOP = E.SHORE - 20 + F.TOP * 0.9;   // lantern world y
  E.PIER = [180, 880];

  // ---------- story curves ----------
  E.nightK = ta => C.smooth((ta - 1.5) / 6);
  E.stormK = ta => ta < 34 ? 0 : ta < 57 ? C.smooth((ta - 34) / 2.2) : 1 - C.smooth((ta - 57) / 3);
  E.lightK = ta => {
    if (ta < 8.75) return 0;
    if (ta < 9.3) return [0, 0.8, 0.2, 1, 0.5, 1][Math.min(5, Math.floor((ta - 8.75) / 0.09))];
    if (ta < 39.55) return 1;
    if (ta < 39.8) return Math.max(0, 1 - (ta - 39.55) / 0.25) * (Math.sin(ta * 90) > 0 ? 1 : 0.3);
    if (ta < 51.2) return 0;
    return C.smooth((ta - 51.2) / 1.5);
  };
  E.bigK = ta => C.smooth((ta - 54.3) / 0.8) * (1 - C.smooth((ta - 66) / 3));
  E.FLASHES = [36.75, 37.05, 41.2, 43.0, 47.6, 54.0];
  E.flash = ta => Math.max(0, ...E.FLASHES.map(f => C.clamp(1 - Math.abs(ta - f) / 0.07, 0, 1)));

  // ---------- the coast: village, pier, sea, lighthouse ----------
  E.coast = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'sea', 'land', 'boats', 'chars', 'fg']);
    const sky = F.sky(L.sky);
    // far headland silhouettes
    el('path', O({ d: 'M -3000 1300 L -3000 1120 Q -2200 980 -1400 1110 Q -900 1050 -400 1140 L -400 1300 Z', fill: '#1d2240', 'stroke-width': 3 }), L.far);
    el('path', O({ d: 'M 2200 1300 Q 2600 1080 3200 1150 L 4200 1120 L 4200 1300 Z', fill: '#1d2240', 'stroke-width': 3 }), L.far);
    const sea = F.sea(L.sea, E.SHORE);
    // quay (left) with village houses
    el('path', O({ d: `M -3200 ${E.SHORE - 20} L 260 ${E.SHORE - 20} L 300 ${E.SHORE + 60} L 260 4000 L -3200 4000 Z`, fill: '#8a7a68' }), L.land);
    for (let x = -3200; x < 260; x += 90) el('path', { d: `M ${x} ${E.SHORE - 20} V ${E.SHORE + 40}`, stroke: C.OUT, 'stroke-width': 2.5, opacity: 0.35 }, L.land);
    let hx = -1990;
    const HS = [{ w: 420, h: 600, color: '#f2c14e', roof: 'tile', seed: 61 }, { w: 460, h: 720, color: '#6fa8c7', floors: 2, seed: 62 }, { w: 440, h: 560, color: '#e99a8c', roof: 'tile', seed: 63 }, { w: 480, h: 640, color: '#9bcfb0', seed: 64 }, { w: 420, h: 600, color: '#f3ead6', roof: 'tile', seed: 65, lit: true }];
    E.DAVI_HOUSE = [hx + HS.slice(0, 4).reduce((a, h) => a + h.w, 0), 420];
    for (const h of HS) { T.house(L.land, hx, E.SHORE - 20, Object.assign({ night: true }, h)); hx += h.w; }
    F.pier(L.land, E.PIER[0], E.PIER[1], E.SHORE + 30);
    // lamp post on the quay
    const lp = g(L.land); el('rect', O({ x: 100, y: E.SHORE - 360, width: 16, height: 340, fill: '#2b2d33' }), lp); el('circle', { cx: 108, cy: E.SHORE - 370, r: 110, fill: 'url(#glowWarm)', opacity: 0.6 }, lp); el('circle', O({ cx: 108, cy: E.SHORE - 370, r: 20, fill: '#ffd98a', 'stroke-width': 3 }), lp);
    // rocks + lighthouse
    F.rocks(L.land, E.LHX, E.SHORE + 40, 1.1);
    const lh = F.lighthouse(L.land, E.LHX, E.SHORE - 20, E.LHS);
    const rain = R.rain(g(G), 190, 13);
    const flash = C.overlay(G, '#e8f0ff');
    const Ls = [[L.sky, 0.08], [L.far, 0.35], [L.sea, 1], [L.land, 1], [L.boats, 1], [L.chars, 1], [L.fg, 1.15]];
    return {
      L, Ls, lh, sea,
      update(ta, st) {
        st = st || {};
        const sk = st.storm === undefined ? E.stormK(ta) : st.storm;
        sky.set(st.night === undefined ? E.nightK(ta) : st.night, sk, ta);
        sea.set(ta, sk * (st.roughMul === undefined ? 1 : st.roughMul));
        rain(ta, st.rain === undefined ? sk : st.rain);
        lh.set(st.light === undefined ? E.lightK(ta) : st.light, ta, Object.assign({ big: E.bigK(ta), len: 2600 + 1600 * E.bigK(ta), width: 240 + 120 * E.bigK(ta) }, st.lh || {}));
        flash.setAttribute('opacity', (st.flash === undefined ? E.flash(ta) : st.flash) * 0.75);
      },
      cam(c) { C.cam(Ls, c); },
    };
  };
  // boat bobbing on the sea
  E.bob = (ta, rough, ph) => ({ dy: Math.sin(ta * (1.3 + rough * 1.5) + (ph || 0)) * (6 + rough * 50), rot: Math.sin(ta * (1.1 + rough * 1.3) + (ph || 0) + 0.7) * (2 + rough * 14) });

  // ---------- spiral staircase (looking at a cut-away helix) ----------
  E.STEP = 46; E.STEPS = 60;
  E.helix = i => ({ x: 540 + 300 * Math.sin(i * 0.33), y: 3200 - i * E.STEP, front: Math.cos(i * 0.33) > 0 });
  E.stairs = function (G) {
    const L = S.layers(G, ['wall', 'back', 'chars', 'front', 'fx']);
    el('rect', { x: -400, y: -400, width: 1900, height: 4200, fill: '#3a3550' }, L.wall);
    for (let y = -400; y < 3800; y += 60) for (let x = -400 + ((y / 60) % 2) * 60; x < 1500; x += 120) el('rect', { x, y, width: 112, height: 52, rx: 4, fill: '#46405f', opacity: 0.8 }, L.wall);
    el('rect', { x: 140, y: -400, width: 120, height: 4200, fill: '#000', opacity: 0.25 }, L.wall);
    el('rect', { x: 820, y: -400, width: 120, height: 4200, fill: '#000', opacity: 0.25 }, L.wall);
    // central column
    el('rect', O({ x: 515, y: -400, width: 50, height: 4200, fill: '#5a5470' }), L.back);
    for (let i = 0; i < E.STEPS; i++) {
      const h = E.helix(i), lay = h.front ? L.front : L.back;
      const w = 150 + 60 * Math.abs(Math.cos(i * 0.33));
      el('path', O({ d: `M ${h.x - w / 2} ${h.y} L ${h.x + w / 2} ${h.y} L ${h.x + w / 2 - 10} ${h.y + 22} L ${h.x - w / 2 + 10} ${h.y + 22} Z`, fill: h.front ? '#7a7290' : '#5f5878', 'stroke-width': 3 }), lay);
    }
    // a small window high up
    el('rect', O({ x: 380, y: 520, width: 90, height: 140, rx: 40, fill: '#1f2752' }), L.wall);
    const dark = el('rect', { x: -400, y: -400, width: 1900, height: 4200, fill: '#0a0a18', opacity: 0.45 }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, dark };
  };
  // a flashlight cone from the hand, in world space
  E.torch = function (parent) {
    const G = g(parent);
    const cone = el('path', { d: '', fill: 'url(#beamGrad)', opacity: 0.55 }, G);
    const dot = el('circle', { r: 120, fill: 'url(#glowWarm)', opacity: 0.6 }, G);
    return (x, y, ang, len, on) => {
      const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a), ny = Math.cos(a), w = len * 0.35;
      cone.setAttribute('d', `M ${x} ${y} L ${ex + nx * w} ${ey + ny * w} L ${ex - nx * w} ${ey - ny * w} Z`);
      cone.setAttribute('fill', Math.cos(a) >= 0 ? 'url(#beamGrad)' : 'url(#beamGradL)');
      dot.setAttribute('cx', ex); dot.setAttribute('cy', ey);
      G.setAttribute('opacity', on === undefined ? 1 : on);
    };
  };

  // ---------- lantern room ----------
  E.lanternRoom = function (G) {
    const L = S.layers(G, ['out', 'room', 'lens', 'chars', 'ff', 'front', 'fx']);
    // outside through the panes
    const outNight = el('rect', { x: -400, y: -200, width: 1900, height: 1500, fill: '#1f2752' }, L.out);
    const r = C.rng(5); for (let i = 0; i < 50; i++) el('circle', { cx: -300 + r() * 1700, cy: -100 + r() * 700, r: 1.5 + r() * 2.5, fill: '#fff8e0', opacity: 0.8 }, L.out);
    el('rect', { x: -400, y: 820, width: 1900, height: 600, fill: '#1d3557' }, L.out);
    const outStorm = el('rect', { x: -400, y: -200, width: 1900, height: 1500, fill: '#262b35', opacity: 0 }, L.out);
    const rainG = g(L.out); const rain = R.rain(rainG, 70, 9);
    // walls: dark frame with 3 big panes (x 40-1040, y 140-1180)
    const W = L.room;
    for (const [x, y, w, h] of [[-400, -400, 440, 2600], [1040, -400, 500, 2600], [-400, -400, 1940, 540], [-400, 1180, 1940, 1200]]) el('rect', { x, y, width: w, height: h, fill: '#2c2f45' }, W);
    for (const x of [40, 373, 706, 1040]) el('rect', O({ x: x - 16, y: 130, width: 32, height: 1060, fill: '#3d405b' }), W);
    el('rect', O({ x: 24, y: 120, width: 1032, height: 30, fill: '#3d405b' }), W);
    el('rect', O({ x: 24, y: 1170, width: 1032, height: 30, fill: '#3d405b' }), W);
    for (const x of [200, 540, 880]) el('path', { d: `M ${x - 120} 300 L ${x - 60} 240`, stroke: '#fff', 'stroke-width': 10, opacity: 0.12, 'stroke-linecap': 'round' }, W);
    // floor (metal grating) + railing
    el('rect', O({ x: -400, y: 1500, width: 1940, height: 900, fill: '#3d405b' }), W);
    for (let x = -400; x < 1540; x += 50) el('path', { d: `M ${x} 1500 L ${540 + (x - 540) * 1.8} 2400`, stroke: '#000', 'stroke-opacity': 0.25, 'stroke-width': 3 }, W);
    el('path', { d: 'M -400 1330 H 1540', stroke: '#c9a24a', 'stroke-width': 12 }, W);
    for (let x = -380; x < 1540; x += 110) el('path', { d: `M ${x} 1330 V 1500`, stroke: '#c9a24a', 'stroke-width': 7 }, W);
    // swinging shutter on the right pane (opened by the wind)
    const shutter = g(L.room, { transform: 'translate(1040,140)' });
    el('rect', O({ x: -334, y: 0, width: 334, height: 1040, fill: '#6b8fb0', 'fill-opacity': 0.35, 'stroke-width': 6 }), shutter);
    const lens = F.lens(L.lens, 540, 820, 1.0);
    const lamp = F.oilLamp(L.front); lamp.G.setAttribute('transform', 'translate(180,1110) scale(1.15)');
    const glow = el('rect', { x: -400, y: -400, width: 1940, height: 2800, fill: '#ffd87a', opacity: 0, style: 'mix-blend-mode:soft-light' }, L.fx);
    const dark = el('rect', { x: -400, y: -400, width: 1940, height: 2800, fill: '#05060f', opacity: 0 }, L.fx);
    const flash = el('rect', { x: -400, y: -400, width: 1940, height: 2800, fill: '#e8f0ff', opacity: 0 }, L.fx);
    const ff = F.fireflies(L.ff, 70, 8);
    const Ls = Object.values(L).map(l => [l, 1]);
    return {
      L, Ls, lens, lamp, ff, shutter,
      update(ta, st) {
        const sk = E.stormK(ta);
        outStorm.setAttribute('opacity', sk); rain(ta, sk);
        lens.set(st.lens || 0); glow.setAttribute('opacity', (st.lens || 0) * 0.5);
        lamp.set(st.lamp || 0, ta);
        dark.setAttribute('opacity', st.dark || 0);
        flash.setAttribute('opacity', E.flash(ta) * 0.6);
        shutter.setAttribute('transform', `translate(1040,140) scale(${Math.cos((st.open || 0) * 1.35)},1)`);
      },
    };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#0f1433' }, G);
    const ff = F.fireflies(g(G), 40, 2);
    const lh = F.lighthouse(g(G), 540, 760, 0.42);
    const ts = lines.map((l, i) => S.text(G, 540, 930 + i * 104, l, 92, '#ffe27a'));
    return { ts, ff, lh };
  };
})();
