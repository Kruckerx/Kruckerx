/* Cenários e utilidades do episódio "Ele Ligava Todo Dia às Sete". */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.mixCam = (a, b, k) => ({ x: C.lerp(a.x, b.x, k), y: C.lerp(a.y, b.y, k), zoom: C.lerp(a.zoom, b.zoom, k), fx: 540, fy: 960 });
  E.FLOOR = 1560;

  E.defs = function (svg) {
    T.defs(svg);
    const d = svg.querySelector('defs');
    const grad = (id, stops) => { const k = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, k)); };
    grad('cityNight', [[0, '#141a3a'], [0.7, '#2f3570'], [1, '#6a5a8a']]);
    grad('dusk', [[0, '#f6a96b'], [0.6, '#f7c98b'], [1, '#fbe6b8']]);
    grad('screen', [[0, '#1d2340'], [1, '#3a2f5a']]);
  };

  // phone that lives inside a character's hand (follows the arm). side 1 = L arm (screen right), -1 = R arm
  E.handPhone = function (Rr, side, kind) {
    const A = side > 0 ? Rr.armL : Rr.armR, G = g(A.hand);
    if (kind === 'handset') {
      el('path', O({ d: 'M -14 -46 Q -30 -40 -26 -20 L -14 -14 Q -8 -4 -8 10 Q -8 24 -14 34 L -26 40 Q -30 60 -14 66 Q 6 64 8 40 L 8 -20 Q 6 -44 -14 -46 Z', fill: '#c0392b', 'stroke-width': 3 }), G);
    } else {
      el('rect', O({ x: -16, y: -34, width: 32, height: 60, rx: 7, fill: '#2b2b33', 'stroke-width': 3 }), G);
      el('rect', { x: -12, y: -28, width: 24, height: 48, rx: 4, fill: '#8fd0f2' }, G);
    }
    return { G, show(v) { G.setAttribute('opacity', v); } };
  };
  E.EAR = (side, h) => ({ sh: side * -90, el: side * -140, hand: side * (h === undefined ? 40 : h) });
  // split screen: two full-frame groups clipped to the top / bottom half, with a divider
  E.split = function (G, y) {
    y = y || 960;
    const mk = (y0, y1) => { const id = C.uid('sp'); const cp = el('clipPath', { id }, G); el('rect', { x: 0, y: y0, width: 1080, height: y1 - y0 }, cp); return g(G, { 'clip-path': `url(#${id})` }); };
    const top = mk(0, y - 5), bot = mk(y + 5, 1920);
    el('rect', { x: 0, y: y - 9, width: 1080, height: 18, fill: '#fbf6ea' }, G);
    el('rect', { x: 0, y: y - 9, width: 1080, height: 18, fill: 'none', stroke: C.OUT, 'stroke-width': 4 }, G);
    return { top, bot };
  };
  // a tear that runs down a character's cheek (world placement from the pose you gave the rig)
  E.tear = function (parent) {
    const G = g(parent);
    el('path', O({ d: 'M 0 -12 Q 9 2 0 10 Q -9 2 0 -12 Z', fill: '#8fd0f2', 'stroke-width': 2.5 }), G);
    return { set(Rr, st, k, side) { const sc = st.scale || 1; const x = (st.x || 0) + (side || 1) * Rr.hr * 0.38 * sc + (st.turn || 0) * 30 * sc, y = (st.y || 0) + (Rr.hy + Rr.hr * 0.25 + k * Rr.hr * 0.6) * sc;
      G.setAttribute('transform', `translate(${x},${y}) scale(${sc * 1.3})`); G.setAttribute('opacity', k > 0 && k < 1 ? C.smooth(k * 6) * (1 - C.smooth((k - 0.8) * 5)) : 0); } };
  };

  // ---------- small props ----------
  E.clock = function (parent, x, y, r) {
    const G = g(parent, { transform: `translate(${x},${y})` });
    el('circle', O({ cx: 0, cy: 0, r, fill: '#fbf6ea', 'stroke-width': 6 }), G);
    for (let i = 0; i < 12; i++) el('path', { d: `M 0 ${-r * 0.82} L 0 ${-r * (i % 3 ? 0.74 : 0.66)}`, stroke: C.OUT, 'stroke-width': i % 3 ? 3 : 6, transform: `rotate(${i * 30})` }, G);
    const hh = el('path', { d: `M 0 8 L 0 ${-r * 0.48}`, stroke: C.OUT, 'stroke-width': 9, 'stroke-linecap': 'round' }, G);
    const mm = el('path', { d: `M 0 10 L 0 ${-r * 0.72}`, stroke: C.OUT, 'stroke-width': 6, 'stroke-linecap': 'round' }, G);
    el('circle', { cx: 0, cy: 0, r: 8, fill: '#e63946' }, G);
    return { G, set(h, m) { hh.setAttribute('transform', `rotate(${(h % 12 + m / 60) * 30})`); mm.setAttribute('transform', `rotate(${m * 6})`); } };
  };
  // a modern phone lying/held, small (world space)
  E.cell = function (parent) {
    const G = g(parent);
    el('rect', O({ x: -26, y: -48, width: 52, height: 96, rx: 10, fill: '#2b2b33', 'stroke-width': 3 }), G);
    const scr = el('rect', { x: -21, y: -40, width: 42, height: 80, rx: 6, fill: '#3a4a7a' }, G);
    const glow = el('circle', { cx: 0, cy: 0, r: 90, fill: 'url(#glowCold)', opacity: 0 }, G);
    return { G, set(st) { G.setAttribute('transform', `translate(${st.x},${st.y}) rotate(${st.rot || 0}) scale(${st.s || 1})`); scr.setAttribute('fill', st.on ? '#8fd0f2' : '#3a4a7a'); glow.setAttribute('opacity', st.on ? 0.8 : 0); } };
  };
  // old landline telephone (red), handset can be lifted
  E.landline = function (parent) {
    const G = g(parent);
    el('path', O({ d: 'M -70 0 L -56 -60 Q 0 -76 56 -60 L 70 0 Z', fill: '#c0392b', 'stroke-width': 4 }), G);
    el('circle', O({ cx: 0, cy: -34, r: 22, fill: '#fbf6ea', 'stroke-width': 3 }), G);
    for (let i = 0; i < 8; i++) el('circle', { cx: 14 * Math.cos(i * 0.785), cy: -34 + 14 * Math.sin(i * 0.785), r: 3, fill: C.OUT }, G);
    const hs = g(G);
    el('path', O({ d: 'M -78 -70 Q -80 -96 -56 -96 L 56 -96 Q 80 -96 78 -70 L 60 -66 Q 50 -80 0 -80 Q -50 -80 -60 -66 Z', fill: '#c0392b', 'stroke-width': 4 }), hs);
    return { G, hs };
  };
  E.bird = function (parent) { // bem-te-vi
    const G = g(parent);
    el('ellipse', O({ cx: 0, cy: 0, rx: 34, ry: 26, fill: '#f2c14e', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M -30 -8 Q -50 -10 -62 4 Q -44 6 -28 8 Z', fill: '#6b4a2a', 'stroke-width': 3 }), G);
    el('circle', O({ cx: 22, cy: -24, r: 20, fill: '#6b4a2a', 'stroke-width': 3 }), G);
    el('path', { d: 'M 6 -30 Q 22 -38 40 -30', stroke: '#fff', 'stroke-width': 6, fill: 'none' }, G);
    el('circle', { cx: 28, cy: -24, r: 4, fill: C.OUT }, G);
    el('path', O({ d: 'M 40 -22 L 56 -18 L 40 -14 Z', fill: '#2b2b33', 'stroke-width': 2 }), G);
    return G;
  };
  E.cake = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s || 1})` });
    el('ellipse', O({ cx: 0, cy: 0, rx: 110, ry: 20, fill: '#f3ead8', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M -80 -6 L -80 -70 Q 0 -96 80 -70 L 80 -6 Q 0 14 -80 -6 Z', fill: '#e9b94e', 'stroke-width': 4 }), G);
    el('ellipse', O({ cx: 0, cy: -72, rx: 80, ry: 18, fill: '#f2cf6e', 'stroke-width': 3 }), G);
    el('ellipse', O({ cx: 0, cy: -72, rx: 18, ry: 5, fill: '#fbf6ea', 'stroke-width': 2 }), G);
    return G;
  };
  E.couplePhoto = function (parent, x, y, w, h, rot) {
    return R.photo(parent, x, y, w, h, [
      { spec: CAST.antonioJovem, st: { x: -w * 0.18, y: h * 0.95, scale: w / 640, turn: 0.2, look: [0.3, 0], mouth: 'bigsmile' } },
      { spec: CAST.marta, st: { x: w * 0.2, y: h * 0.95, scale: w / 660, turn: -0.2, look: [-0.3, 0], mouth: 'bigsmile', squint: 0.3 } },
    ], { rot: rot || 0, scene: (p, W, H) => { el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#cfe3e0' }, p); el('circle', { cx: W * 0.3, cy: -H * 0.25, r: W * 0.12, fill: '#f7e39a' }, p); } });
  };

  // ---------- Bia's small apartment in the big city ----------
  E.apartment = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#7d8fb5', wall2: '#5d6f95', pattern: '#8fa1c5', floor: '#8a6a4a', floorY: E.FLOOR });
    // big window on the city at night
    const wx = 560, wy = 470, ww = 440, wh = 640;
    el('rect', O({ x: wx - 16, y: wy - 16, width: ww + 32, height: wh + 32, fill: '#f3ead8', 'stroke-width': 4 }), L.back);
    el('rect', O({ x: wx, y: wy, width: ww, height: wh, fill: 'url(#cityNight)', 'stroke-width': 3 }), L.back);
    const city = g(L.back); const r = C.rng(17);
    el('circle', { cx: wx + 340, cy: wy + 110, r: 34, fill: '#f6efd2' }, city);
    for (let i = 0; i < 9; i++) {
      const bx = wx + i * 52 - 10, bh = 220 + r() * 280, by = wy + wh - bh;
      el('rect', { x: bx, y: by, width: 50, height: bh, fill: ['#232a55', '#2c3466', '#1d2347'][i % 3] }, city);
      for (let yy = by + 16; yy < wy + wh - 10; yy += 28) for (let xx = bx + 8; xx < bx + 44; xx += 14) if (r() < 0.45) el('rect', { x: xx, y: yy, width: 7, height: 10, fill: r() < 0.7 ? '#ffd98a' : '#9fd3f0', opacity: 0.85 }, city);
    }
    el('path', { d: `M ${wx + ww / 2} ${wy} L ${wx + ww / 2} ${wy + wh} M ${wx} ${wy + wh / 2} L ${wx + ww} ${wy + wh / 2}`, stroke: '#f3ead8', 'stroke-width': 12 }, L.back);
    el('rect', O({ x: wx - 30, y: wy + wh + 10, width: ww + 60, height: 22, rx: 6, fill: '#f3ead8', 'stroke-width': 3 }), L.back);
    const clock = E.clock(L.back, 250, 620, 80);
    S.lamp(L.back, 90, E.FLOOR, 1.0, true);
    S.sofa(L.back, 330, E.FLOOR, 0.95, '#c65b4a');
    // moving boxes
    const boxes = g(L.front);
    for (const [x, y, w, h] of [[640, E.FLOOR + 10, 200, 150], [820, E.FLOOR + 10, 170, 130], [700, E.FLOOR - 140, 160, 120]]) {
      el('rect', O({ x, y: y - h, width: w, height: h, fill: '#c9a06a', 'stroke-width': 4 }), boxes);
      el('path', { d: `M ${x + w / 2 - 20} ${y - h} L ${x + w / 2 - 20} ${y - h + 40} M ${x + w / 2 + 20} ${y - h} L ${x + w / 2 + 20} ${y - h + 40}`, stroke: '#a07a46', 'stroke-width': 6 }, boxes);
    }
    const fam = R.photo(L.back, 420, 900, 190, 150, [
      { spec: CAST.lucia, st: { x: -55, y: 150, scale: 0.3, turn: 0.2, mouth: 'bigsmile' } },
      { spec: CAST.antonio, st: { x: 5, y: 150, scale: 0.3, mouth: 'bigsmile', squint: 0.4 } },
      { spec: CAST.bia, st: { x: 62, y: 150, scale: 0.3, turn: -0.2, mouth: 'bigsmile' } },
    ], { rot: 3, scene: (p, W, H) => el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#f7d9a0' }, p) });
    const warm = el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#ffb050', opacity: 0.18, style: 'mix-blend-mode:soft-light' }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, clock, update(ta, st) { st = st || {}; fam.setAttribute('opacity', st.photo ? 1 : 0); boxes.setAttribute('opacity', st.boxes === undefined ? 1 : st.boxes); clock.set(st.h === undefined ? 19 : st.h, st.m || 0); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- seu Antônio's little house ----------
  E.house = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#e9c46a', wall2: '#c9a44a', pattern: '#f2d48a', floor: '#9a6a3e', floorY: E.FLOOR });
    const wx = 520, wy = 520, ww = 360, wh = 420;
    el('rect', O({ x: wx - 16, y: wy - 16, width: ww + 32, height: wh + 32, fill: '#fbf6ea', 'stroke-width': 4 }), L.back);
    el('rect', O({ x: wx, y: wy, width: ww, height: wh, fill: 'url(#dusk)', 'stroke-width': 3 }), L.back);
    T.tree(L.back, wx + 250, wy + wh + 60, 0.9);
    el('path', { d: `M ${wx + ww / 2} ${wy} L ${wx + ww / 2} ${wy + wh}`, stroke: '#fbf6ea', 'stroke-width': 10 }, L.back);
    el('rect', O({ x: wx - 30, y: wy + wh + 10, width: ww + 60, height: 22, rx: 6, fill: '#fbf6ea', 'stroke-width': 3 }), L.back);
    const bird = E.bird(L.back);
    const photo = E.couplePhoto(L.back, 220, 640, 220, 170, -3);
    const clock = E.clock(L.back, 960, 430, 60);
    // armchair
    el('rect', O({ x: 40, y: E.FLOOR - 330, width: 300, height: 260, rx: 50, fill: '#7a8f5a' }), L.back);
    el('rect', O({ x: 20, y: E.FLOOR - 160, width: 340, height: 140, rx: 36, fill: '#8aa066' }), L.back);
    // small table with doily + landline
    el('rect', O({ x: 690, y: E.FLOOR - 300, width: 300, height: 26, rx: 8, fill: '#7a4a2a' }), L.back);
    el('path', { d: `M 720 ${E.FLOOR - 274} L 720 ${E.FLOOR} M 960 ${E.FLOOR - 274} L 960 ${E.FLOOR}`, stroke: C.OUT, 'stroke-width': 14 }, L.back);
    el('path', O({ d: `M 730 ${E.FLOOR - 300} Q 840 ${E.FLOOR - 318} 950 ${E.FLOOR - 300} L 930 ${E.FLOOR - 262} Q 840 ${E.FLOOR - 250} 750 ${E.FLOOR - 262} Z`, fill: '#fbf6ea', 'stroke-width': 2 }), L.back);
    const phone = E.landline(L.back); phone.G.setAttribute('transform', `translate(840,${E.FLOOR - 302}) scale(0.9)`);
    const warm = el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#ffb050', opacity: 0.25, style: 'mix-blend-mode:soft-light' }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, phone, clock, update(ta, st) { st = st || {}; bird.setAttribute('transform', `translate(${wx + 90},${wy + wh - 22 - Math.abs(Math.sin(ta * 3)) * 6}) scale(0.9) rotate(${Math.sin(ta * 5) * 6})`); bird.setAttribute('opacity', st.bird === undefined ? 1 : st.bird); phone.hs.setAttribute('transform', st.lift ? `translate(${st.lift[0]},${st.lift[1]}) rotate(${st.lift[2] || 0})` : ''); phone.hs.setAttribute('opacity', st.lift === null ? 0 : 1); clock.set(19, st.m || 0); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- hospital ----------
  E.hospital = function (G, mode) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#cfe3dc', wall2: '#a9c9bf', pattern: '#dcece6', floor: '#c9d3d6', floorY: E.FLOOR });
    let bed = null, mon = null;
    if (mode === 'corridor') {
      for (const x of [-300, 300, 900]) { el('rect', O({ x: x - 90, y: E.FLOOR - 460, width: 180, height: 460, fill: '#9fc3d6' }), L.back); el('rect', O({ x: x - 50, y: E.FLOOR - 400, width: 100, height: 90, fill: '#e8f4fa' }), L.back); }
      for (const x of [20, 120, 220]) { el('rect', O({ x: x - 40, y: E.FLOOR - 150, width: 80, height: 70, rx: 10, fill: '#2a9d8f' }), L.back); el('path', { d: `M ${x - 30} ${E.FLOOR - 80} L ${x - 30} ${E.FLOOR} M ${x + 30} ${E.FLOOR - 80} L ${x + 30} ${E.FLOOR}`, stroke: C.OUT, 'stroke-width': 8 }, L.back); }
      for (const x of [0, 540, 1080]) el('rect', { x: x - 120, y: 300, width: 240, height: 24, rx: 10, fill: '#fffbe8' }, L.back);
    } else {
      const wx = 120, wy = 520;
      el('rect', O({ x: wx - 14, y: wy - 14, width: 348, height: 448, fill: '#fbf6ea', 'stroke-width': 4 }), L.back);
      el('rect', O({ x: wx, y: wy, width: 320, height: 420, fill: 'url(#cityNight)', 'stroke-width': 3 }), L.back);
      mon = g(L.back, { transform: 'translate(880,760)' });
      el('rect', O({ x: -110, y: -80, width: 220, height: 160, rx: 14, fill: '#2b2b33', 'stroke-width': 4 }), mon);
      const line = el('path', { d: '', stroke: '#7fe0a0', 'stroke-width': 5, fill: 'none' }, mon);
      mon.line = line;
      el('path', { d: `M 880 840 L 880 ${E.FLOOR}`, stroke: C.OUT, 'stroke-width': 12 }, L.back);
      // bed: headboard behind, blanket in front
      el('rect', O({ x: 300, y: 980, width: 520, height: 300, rx: 30, fill: '#dfe9ee' }), L.back);
      el('path', O({ d: 'M 400 1250 Q 390 1170 450 1160 Q 560 1145 670 1160 Q 730 1170 720 1250 Z', fill: '#fbfdff' }), L.back);
      bed = g(L.front);
      el('path', O({ d: `M 240 1290 Q 560 1250 880 1290 L 900 1520 L 220 1520 Z`, fill: '#9fc3d6' }), bed);
      el('path', { d: 'M 250 1330 Q 560 1295 870 1330', stroke: '#fff', 'stroke-width': 18, opacity: 0.7, fill: 'none' }, bed);
      el('rect', O({ x: 220, y: 1500, width: 680, height: 50, rx: 10, fill: '#cfd8de' }), bed);
    }
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, update(ta) { if (mon) { let d = 'M -96 0'; for (let x = -96; x <= 96; x += 6) { const ph = ((x + 96) / 192 + ta * 0.9) % 1; const y = ph > 0.48 && ph < 0.52 ? -50 : ph > 0.52 && ph < 0.56 ? 30 : 0; d += ` L ${x} ${y}`; } mon.line.setAttribute('d', d); } }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- phone screen insert (screen space) ----------
  E.phoneUI = function (G) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#2d3260' }, G);
    const glow = el('circle', { cx: 540, cy: 900, r: 700, fill: 'url(#glowCold)', opacity: 0.5 }, G);
    const P = g(G);
    el('rect', O({ x: -250, y: -500, width: 500, height: 1000, rx: 70, fill: '#1d1d24', 'stroke-width': 8 }), P);
    el('rect', { x: -224, y: -470, width: 448, height: 940, rx: 50, fill: 'url(#screen)' }, P);
    el('rect', { x: -60, y: -460, width: 120, height: 26, rx: 13, fill: '#111' }, P);
    const time = S.text(P, 0, -320, '19:00', 120, '#fff', { stroke: 'none' });
    const name = S.text(P, 0, -60, '', 52, '#fff', { stroke: 'none' });
    const sub = S.text(P, 0, 0, '', 34, '#c9cfe8', { stroke: 'none', 'font-weight': 600 });
    const av = g(P, { transform: 'translate(0,-170)' });
    el('circle', { cx: 0, cy: 0, r: 62, fill: '#6a6fa0' }, av);
    el('circle', { cx: 0, cy: -14, r: 24, fill: '#c9cfe8' }, av); el('path', { d: 'M -40 40 Q 0 -6 40 40 Z', fill: '#c9cfe8' }, av);
    const rings = [0, 1, 2].map(() => el('circle', { cx: 0, cy: -170, r: 70, fill: 'none', stroke: '#9fd3f0', 'stroke-width': 4, opacity: 0 }, P));
    const btnR = g(P); el('circle', O({ cx: -120, cy: 330, r: 56, fill: '#e63946', 'stroke-width': 4 }), btnR);
    const btnG = g(P); el('circle', O({ cx: 120, cy: 330, r: 56, fill: '#2ec27e', 'stroke-width': 4 }), btnG);
    for (const [b, x, rot] of [[btnR, -120, 135], [btnG, 120, 0]]) el('path', { d: 'M -22 -8 Q -24 -24 -10 -24 L -4 -10 Q -8 -2 0 6 Q 8 12 14 6 L 26 12 Q 26 26 10 24 Q -18 18 -22 -8 Z', fill: '#fff', transform: `translate(${x},330) rotate(${rot})` }, b);
    const hand = g(G);
    el('path', O({ d: 'M -300 520 Q -320 300 -250 200 L -250 520 Z', fill: '#d49a6a', 'stroke-width': 5 }), hand);
    el('path', O({ d: 'M 250 -40 Q 300 -60 310 -10 Q 300 30 250 40 Z M 250 80 Q 310 70 316 120 Q 300 160 250 160 Z M 250 200 Q 304 196 306 244 Q 290 280 250 280 Z', fill: '#d49a6a', 'stroke-width': 5 }), hand);
    return {
      set(st) {
        const t = st.t || 0, ring = st.ring ? 1 : 0;
        const sh = ring ? Math.sin(t * 60) * 6 : 0;
        P.setAttribute('transform', `translate(${540 + sh},${(st.y || 700)}) rotate(${(st.rot || 0) + (ring ? Math.sin(t * 50) * 1.2 : 0)}) scale(${st.s || 1})`);
        hand.setAttribute('transform', `translate(${540 + sh},${(st.y || 700)}) rotate(${st.rot || 0}) scale(${st.s || 1})`);
        time.textContent = st.time || '19:00'; name.textContent = st.name || ''; sub.textContent = st.sub || '';
        rings.forEach((c, i) => { const ph = (t * 0.9 + i / 3) % 1; c.setAttribute('r', 70 + ph * 90); c.setAttribute('opacity', ring * (1 - ph) * 0.8); });
        btnR.setAttribute('opacity', st.buttons === 'out' ? 1 : (st.buttons ? 1 : 0)); btnG.setAttribute('opacity', st.buttons === 'out' ? 0 : (st.buttons ? 1 : 0));
        btnR.setAttribute('transform', st.buttons === 'out' ? 'translate(120,0)' : '');
        glow.setAttribute('opacity', 0.35 + 0.25 * ring);
      },
    };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: 'url(#cityNight)' }, G);
    const ph = E.landline(g(G));
    const cl = E.clock(g(G), 540, 600, 150);
    const ts = lines.map((l, i) => S.text(G, 540, 1180 + i * 100, l, 82, '#ffe27a'));
    return { ts, ph, cl };
  };
})();
