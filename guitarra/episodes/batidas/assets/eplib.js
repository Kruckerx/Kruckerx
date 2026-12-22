/* Cenários e utilidades do episódio "Três Batidas na Parede". */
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
    grad('morning', [[0, '#8fd0f2'], [0.7, '#cfe9f5'], [1, '#fdf1d6']]);
    grad('chalk', [[0, '#2f3b33'], [1, '#26302a']]);
  };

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
  E.SEAT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  E.headAt = (Rr, hx, hy, scale) => ({ x: hx, y: hy - Rr.hy * scale, scale });
  E.nite = (p, op, col) => el('rect', { x: -4000, y: -2000, width: 9000, height: 6000, fill: col || '#1c2148', opacity: op, style: 'mix-blend-mode:multiply' }, p);

  // ---------- as batidas: anéis + "TOC!" saindo da parede. dir 1 = para a direita, -1 = para a esquerda ----------
  E.knock = function (parent, x, y, dir, o) {
    o = o || {}; const n = o.n || 3, G = g(parent), it = [];
    for (let i = 0; i < n; i++) {
      const K = g(G), arcs = [0, 1, 2].map(k => el('path', { d: `M ${dir * (30 + k * 34)} ${-(34 + k * 26)} Q ${dir * (62 + k * 48)} 0 ${dir * (30 + k * 34)} ${34 + k * 26}`, stroke: o.col || '#ffe27a', 'stroke-width': 9 - k * 2, fill: 'none', 'stroke-linecap': 'round' }, K));
      const t = o.text === false ? null : S.text(K, dir * (120 + (i % 2) * 40), -70 - i * (o.size || 62), o.word || 'TOC!', o.size || 62, o.col || '#ffe27a', { transform: `rotate(${dir * (i % 2 ? 8 : -8)} ${dir * 120} ${-70 - i * (o.size || 62)})` });
      it.push({ K, arcs, t });
    }
    return { set(ta, times) { it.forEach((q, i) => {
      const t0 = times[i], k = t0 === undefined ? -1 : (ta - t0) / (o.life || 0.95);
      if (k < 0 || k > 1) { q.K.setAttribute('opacity', 0); return; }
      const p = C.easeOut(C.clamp(k * 5, 0, 1));
      q.K.setAttribute('opacity', 1 - C.smooth((k - 0.65) / 0.35)); q.K.setAttribute('transform', `translate(${x},${y}) scale(${(o.s || 1) * (0.55 + 0.45 * p + 0.12 * Math.sin(p * Math.PI))})`);
      q.arcs.forEach((a, j) => a.setAttribute('opacity', C.smooth((k * 8 - j * 0.7) / 1)));
    }); } };
  };
  E.jolt = (ta, times) => times.reduce((a, t) => a + (ta >= t && ta < t + 0.22 ? Math.sin((ta - t) * 90) * (1 - (ta - t) / 0.22) : 0), 0);
  // braço batendo: devolve 0..1 (1 = punho encostado) para cada tempo
  E.hit = (ta, times) => times.reduce((a, t) => Math.max(a, C.clamp(1 - Math.abs(ta - t) / 0.13, 0, 1)), 0);

  E.clock = function (parent, x, y, r) {
    const G = g(parent, { transform: `translate(${x},${y})` });
    el('circle', O({ cx: 0, cy: 0, r, fill: '#fbf6ea', 'stroke-width': 6 }), G);
    for (let i = 0; i < 12; i++) el('path', { d: `M 0 ${-r * 0.82} L 0 ${-r * (i % 3 ? 0.74 : 0.66)}`, stroke: C.OUT, 'stroke-width': i % 3 ? 3 : 6, transform: `rotate(${i * 30})` }, G);
    const hh = el('path', { d: `M 0 8 L 0 ${-r * 0.48}`, stroke: C.OUT, 'stroke-width': 8, 'stroke-linecap': 'round' }, G), mm = el('path', { d: `M 0 10 L 0 ${-r * 0.72}`, stroke: C.OUT, 'stroke-width': 5, 'stroke-linecap': 'round' }, G);
    const ss = el('path', { d: `M 0 12 L 0 ${-r * 0.76}`, stroke: '#e63946', 'stroke-width': 3, 'stroke-linecap': 'round' }, G);
    el('circle', { cx: 0, cy: 0, r: 7, fill: '#e63946' }, G);
    return { set(h, m, s) { hh.setAttribute('transform', `rotate(${(h % 12 + m / 60) * 30})`); mm.setAttribute('transform', `rotate(${m * 6})`); ss.setAttribute('transform', `rotate(${(s || 0) * 6})`); } };
  };
  E.box = function (p, x, y, w, h, lab) { const G = g(p); el('rect', O({ x, y: y - h, width: w, height: h, fill: '#c9a06a', 'stroke-width': 4 }), G); el('path', { d: `M ${x + w / 2 - 16} ${y - h} v 36 M ${x + w / 2 + 16} ${y - h} v 36`, stroke: '#a07a46', 'stroke-width': 6 }, G); if (lab) S.text(G, x + w / 2, y - h / 2 + 24, lab, 26, '#6b4523', { stroke: 'none' }); return G; };
  E.boxHeld = function (Rr) { const G = g(Rr.armL.hand); E.box(G, -110, 40, 150, 110, 'LIVROS'); return G; };
  E.torchHeld = function (Rr, side) { const G = g((side > 0 ? Rr.armL : Rr.armR).hand); el('rect', O({ x: -11, y: 0, width: 22, height: 64, rx: 6, fill: '#3a3a40', 'stroke-width': 3 }), G); el('path', O({ d: 'M -20 64 L 20 64 L 15 48 L -15 48 Z', fill: '#e0a030', 'stroke-width': 3 }), G); return G; };

  // ---------- o andar em corte: Lívia | apartamento vazio | Theo ----------
  E.A = { x0: 0, x1: 1000 }; E.B = { x0: 1050, x1: 1950 }; E.D = { x0: 2000, x1: 2900 };
  E.W1 = 1000; E.W2 = 2000; E.TOP = 720;
  E.floorCut = function (G) {
    const L = S.layers(G, ['back', 'props', 'chars', 'front', 'struct', 'dark', 'fx']), FY = E.FLOOR, TP = E.TOP;
    const room = (r, wall, wains, pat, floor) => {
      const w = r.x1 - r.x0; el('rect', { x: r.x0 - 30, y: TP - 10, width: w + 60, height: FY - TP + 20, fill: wall }, L.back);
      for (let x = r.x0 + 40; x < r.x1; x += 90) for (let y = TP + 50, j = 0; y < FY - 260; y += 80, j++) el('circle', { cx: x + (j % 2) * 45, cy: y, r: 7, fill: pat, opacity: 0.4 }, L.back);
      el('rect', O({ x: r.x0 - 30, y: FY - 220, width: w + 60, height: 220, fill: wains, 'stroke-width': 4 }), L.back);
      for (let x = r.x0 + 15; x < r.x1 - 60; x += 130) el('rect', { x, y: FY - 195, width: 105, height: 165, rx: 6, fill: 'none', stroke: '#000', 'stroke-opacity': 0.16, 'stroke-width': 4 }, L.back);
      el('rect', { x: r.x0 - 30, y: FY, width: w + 60, height: 70, fill: floor }, L.back); el('path', { d: `M ${r.x0} ${FY} H ${r.x1}`, stroke: C.OUT, 'stroke-width': 5 }, L.back);
    };
    // ---- Lívia
    room(E.A, '#6f86b8', '#526a9c', '#8fa3cf', '#9a6a44');
    S.window(L.back, { x: 470, y: 1010, w: 200, h: 260, view: 'night', curtain: '#e9c46a' });
    const clk = E.clock(L.back, 800, 880, 62);
    // kitchen corner
    el('rect', O({ x: 20, y: FY - 230, width: 250, height: 230, fill: '#f3ead8' }), L.back); el('rect', O({ x: 10, y: FY - 246, width: 270, height: 22, rx: 5, fill: '#8a5a3c' }), L.back);
    el('rect', O({ x: 60, y: FY - 190, width: 150, height: 130, rx: 10, fill: '#3a3a40' }), L.back); for (let i = 0; i < 4; i++) el('circle', O({ cx: 75 + i * 40, cy: FY - 208, r: 9, fill: '#c0392b', 'stroke-width': 2.5 }), L.back);
    el('path', O({ d: `M 100 ${FY - 250} L 100 ${FY - 305} Q 140 ${FY - 325} 180 ${FY - 305} L 180 ${FY - 250} Z M 180 ${FY - 295} Q 210 ${FY - 295} 206 ${FY - 262}`, fill: '#c65b4a', 'stroke-width': 4 }), L.back);
    el('rect', O({ x: 20, y: TP + 80, width: 240, height: 130, fill: '#e8dcc4' }), L.back); el('path', { d: `M 140 ${TP + 80} v 130`, stroke: C.OUT, 'stroke-width': 4 }, L.back);
    const pipe = el('path', { d: `M 965 ${TP} V ${FY}`, stroke: '#8f9bb0', 'stroke-width': 20 }, L.back); void pipe; for (const y of [TP + 160, TP + 480]) el('rect', O({ x: 948, y, width: 34, height: 26, rx: 4, fill: '#aab4c6', 'stroke-width': 3 }), L.back);
    S.lamp(L.back, 610, FY, 0.95, true); S.sofa(L.back, 780, FY, 0.52, '#c65b4a');
    const boxes = g(L.props); E.box(boxes, 300, FY, 150, 120, 'LIVROS'); E.box(boxes, 330, FY - 120, 120, 90); E.box(boxes, 460, FY + 4, 110, 90, 'FOTOS');
    const decor = g(L.back); S.plant(decor, 350, FY, 0.75); S.picture(decor, 660, 900, 120, 100, '#f7d9a0');
    // ---- vazio
    room(E.B, '#8d9490', '#6f7672', '#7d8480', '#6e6256');
    for (const [x, y, w, h] of [[1130, 820, 110, 150], [1720, 1020, 150, 190], [1480, 790, 90, 80]]) el('path', { d: `M ${x} ${y} q ${w * 0.6} -20 ${w} 14 q -14 ${h * 0.5} -30 ${h} q ${-w * 0.4} -24 ${-w * 0.7} -6 q -10 ${-h * 0.5} 0 ${-h} z`, fill: '#a5a99c', stroke: '#5b605c', 'stroke-width': 3 }, L.back);
    S.window(L.back, { x: 1610, y: 1000, w: 190, h: 260, view: 'night', curtain: '#7a7f86' });
    const door = g(L.back); el('rect', O({ x: 1150, y: FY - 500, width: 230, height: 500, fill: '#20242c' }), door);
    const hall = el('rect', { x: 1160, y: FY - 490, width: 210, height: 490, fill: '#ffd98a', opacity: 0 }, door);
    const leaf = g(door); el('rect', O({ x: 0, y: FY - 490, width: 210, height: 490, fill: '#6b5140' }), leaf); el('circle', O({ cx: 180, cy: FY - 240, r: 11, fill: '#d9b24a', 'stroke-width': 3 }), leaf); el('rect', { x: 30, y: FY - 450, width: 150, height: 170, fill: 'none', stroke: '#4a372b', 'stroke-width': 6 }, leaf);
    el('path', { d: `M 1500 ${TP} V 830`, stroke: C.OUT, 'stroke-width': 4 }, L.back); el('circle', O({ cx: 1500, cy: 850, r: 20, fill: '#cfd3c4', 'stroke-width': 3 }), L.back);
    for (const s of [0, 1, 2]) el('path', { d: `M ${1950 - s * 50} ${TP} Q ${1925 - s * 20} ${TP + 20 + s * 22} 1950 ${TP + 30 + s * 50}`, stroke: '#d9dcd8', 'stroke-width': 3, fill: 'none' }, L.back); el('path', { d: `M 1950 ${TP} L 1870 ${TP + 90}`, stroke: '#d9dcd8', 'stroke-width': 3 }, L.back);
    // lençol sobre a poltrona + placa
    el('path', O({ d: `M 1700 ${FY} Q 1690 ${FY - 150} 1730 ${FY - 230} Q 1800 ${FY - 270} 1860 ${FY - 225} Q 1880 ${FY - 150} 1905 ${FY - 140} Q 1925 ${FY - 60} 1920 ${FY} Q 1880 ${FY - 18} 1840 ${FY} Q 1800 ${FY - 20} 1760 ${FY} Q 1730 ${FY - 14} 1700 ${FY} Z`, fill: '#d3d7d6' }), L.back); el('path', { d: `M 1755 ${FY - 210} Q 1745 ${FY - 100} 1760 ${FY - 20} M 1840 ${FY - 220} Q 1850 ${FY - 100} 1838 ${FY - 20}`, stroke: '#a9b0b0', 'stroke-width': 5, fill: 'none' }, L.back);
    const sign = g(L.back, { transform: `translate(1480,${FY - 110}) rotate(-7)` }); el('rect', O({ x: -95, y: -65, width: 190, height: 130, rx: 6, fill: '#f2d48a' }), sign); S.text(sign, 0, -8, 'ALUGA-SE', 34, '#c0392b', { stroke: 'none' }); S.text(sign, 0, 38, 'desde 2024', 24, '#6b4523', { stroke: 'none' });
    for (let i = 0; i < 26; i++) { const r = C.rng(300 + i); el('ellipse', { cx: 1080 + r() * 840, cy: FY + 12 + r() * 45, rx: 14 + r() * 30, ry: 4 + r() * 4, fill: '#a89c8c', opacity: 0.5 }, L.back); }
    // ---- Theo
    room(E.D, '#4b5a96', '#3a4678', '#6d7cbc', '#8a6a4a');
    for (let i = 0; i < 16; i++) { const r = C.rng(500 + i), x = 2060 + r() * 780, y = TP + 30 + r() * 250; el('path', { d: `M ${x} ${y - 11} l 3 8 l 8 0 l -6 5 l 2 8 l -7 -5 l -7 5 l 2 -8 l -6 -5 l 8 0 z`, fill: '#d9f08a' }, L.back); }
    S.window(L.back, { x: 2560, y: 1050, w: 170, h: 220, view: 'night', curtain: '#6fb0d6' });
    el('rect', O({ x: 2690, y: FY - 480, width: 180, height: 480, fill: '#c98a5e' }), L.back); el('circle', O({ cx: 2715, cy: FY - 230, r: 10, fill: '#ffe27a', 'stroke-width': 3 }), L.back);
    const draw = g(L.back, { transform: 'translate(2300,1070) rotate(-4)' }); el('rect', O({ x: -75, y: -60, width: 150, height: 120, fill: '#fbf6ea', 'stroke-width': 3 }), draw); el('path', { d: 'M -45 35 v -40 l 18 -22 l 18 22 v 40 z M 15 35 v -30 m -12 8 h 24 m -12 -8 a 10 10 0 1 0 0.1 0', stroke: '#e63946', 'stroke-width': 5, fill: 'none' }, draw);
    el('rect', O({ x: 2010, y: FY - 250, width: 26, height: 250, rx: 8, fill: '#7a4a2a' }), L.back); el('rect', O({ x: 2020, y: FY - 95, width: 420, height: 60, rx: 14, fill: '#fbf6ea' }), L.back); el('path', O({ d: `M 2032 ${FY - 92} q -4 -50 40 -52 q 60 -6 66 16 q 4 30 -6 38 z`, fill: '#fbfdff' }), L.back);
    const quilt = g(L.front); el('path', O({ d: `M 2130 ${FY - 105} Q 2290 ${FY - 135} 2450 ${FY - 100} L 2456 ${FY - 26} L 2124 ${FY - 26} Z`, fill: '#e07a5f' }), quilt); el('path', { d: `M 2210 ${FY - 118} L 2206 ${FY - 28} M 2300 ${FY - 122} L 2300 ${FY - 28} M 2385 ${FY - 114} L 2390 ${FY - 28}`, stroke: '#f2c14e', 'stroke-width': 9 }, quilt); el('rect', O({ x: 2012, y: FY - 36, width: 450, height: 22, fill: '#7a4a2a' }), L.front);
    el('rect', O({ x: 2480, y: FY - 130, width: 90, height: 130, rx: 6, fill: '#8a5a3c' }), L.back); const nl = el('circle', { cx: 2525, cy: FY - 165, r: 190, fill: 'url(#glowWarm)', opacity: 0 }, L.back); el('circle', O({ cx: 2525, cy: FY - 165, r: 30, fill: '#ffe2a0', 'stroke-width': 4 }), L.back);
    // ---- paredes, laje, prédio
    for (const [x, w] of [[-50, 50], [E.W1, 50], [1950, 50], [2900, 50]]) { el('rect', O({ x, y: TP - 40, width: w, height: FY - TP + 110, fill: '#b98a6a' }), L.struct); for (let y = TP - 10, j = 0; y < FY + 40; y += 34, j++) el('path', { d: `M ${x + 2} ${y} H ${x + w - 2} M ${x + (j % 2 ? 16 : 34)} ${y} v 34`, stroke: '#8a5f45', 'stroke-width': 3 }, L.struct); }
    for (const y of [TP - 70, FY + 50]) el('rect', O({ x: -60, y, width: 3020, height: 60, fill: '#9a9da6' }), L.struct);
    el('rect', { x: -4000, y: -3000, width: 11000, height: TP - 70 + 3000, fill: '#c98f6b' }, L.struct); el('rect', { x: -4000, y: FY + 110, width: 11000, height: 3000, fill: '#c98f6b' }, L.struct); el('rect', { x: -4000, y: -500, width: 3940, height: 3500, fill: '#c98f6b' }, L.struct); el('rect', { x: 2960, y: -500, width: 4000, height: 3500, fill: '#c98f6b' }, L.struct);
    for (const y of [TP - 640, TP - 330, FY + 260, FY + 570]) for (let x = 60; x < 2900; x += 330) { el('rect', O({ x, y, width: 170, height: 200, fill: (x + y) % 4 === 0 ? '#ffd98a' : '#39406e', 'stroke-width': 5 }), L.struct); el('path', { d: `M ${x + 85} ${y} v 200`, stroke: C.OUT, 'stroke-width': 4 }, L.struct); }
    const dk = [E.A, E.B, E.D].map(r => el('rect', { x: r.x0, y: TP - 10, width: r.x1 - r.x0, height: FY - TP + 60, fill: '#10142e', opacity: 0 }, L.dark));
    const dOut = el('rect', { x: -4000, y: -3000, width: 11000, height: 9000, fill: '#1c2148', opacity: 0.1, style: 'mix-blend-mode:multiply' }, L.fx); void dOut;
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, update(ta, st) { st = st || {}; const a = st.dark || [0, 0.55, 0.9]; dk.forEach((d, i) => d.setAttribute('opacity', a[i])); clk.set(st.h === undefined ? 22 : st.h, st.m || 0, Math.floor(ta) % 60); boxes.setAttribute('opacity', st.boxes === undefined ? 1 : st.boxes); decor.setAttribute('opacity', st.boxes === 0 ? 1 : 0);
      const o = st.door || 0; leaf.setAttribute('transform', `translate(1160,0) scale(${1 - o * 0.85},1)`); hall.setAttribute('opacity', o); nl.setAttribute('opacity', st.night || 0); }, cam(c) { C.cam(Ls, c); } };
  };
  // Lívia batendo / encostada na parede da direita do quarto dela
  E.fist = (Rr, st, side, wx, wy, k) => E.reach(Rr, side, (wx - side * (1 - k) * 46 - st.x) / st.scale, (wy - st.y) / st.scale);

  // ---------- portaria ----------
  E.lobby = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'chars2', 'fx']), FY = E.FLOOR;
    S.room(L.back, { wall: '#d9b98a', wall2: '#a8744c', pattern: '#e6cba2', floor: '#8f8f98', floorY: FY });
    el('rect', O({ x: 60, y: FY - 620, width: 270, height: 620, fill: '#8f9bb0' }), L.back); el('path', { d: `M 195 ${FY - 620} V ${FY}`, stroke: C.OUT, 'stroke-width': 6 }, L.back); S.text(L.back, 195, FY - 660, 'ELEVADOR', 36, '#6b4523', { stroke: 'none' });
    S.text(L.back, 760, FY - 740, 'PORTARIA', 72, '#c0392b', { stroke: '#fbf6ea' });
    const kb = g(L.back); el('rect', O({ x: 860, y: FY - 640, width: 220, height: 240, rx: 8, fill: '#7a4a2a' }), kb); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { el('circle', { cx: 895 + i * 50, cy: FY - 600 + j * 72, r: 6, fill: '#ffe27a' }, kb); if ((i + j * 4) !== 6) el('path', { d: `M ${895 + i * 50} ${FY - 596 + j * 72} v 30 h 8 m -8 -10 h 8`, stroke: '#ffe27a', 'stroke-width': 5, fill: 'none' }, kb); }
    S.counter(L.front, 560, FY, 560, 250, '#8a5a3c'); el('rect', O({ x: 950, y: FY - 350, width: 110, height: 84, rx: 8, fill: '#2b2b33' }), L.front); el('rect', { x: 962, y: FY - 340, width: 86, height: 62, fill: '#7fb7c9' }, L.front);
    E.nite(L.fx, 0.2); const Ls = Object.values(L).map(l => [l, 1]); return { L, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- a rua de noite, com o caminhão dos bombeiros ----------
  E.street = function (G) {
    const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'props', 'chars', 'front', 'fx']), FY = E.FLOOR;
    S.street(L, { night: true, base: 1360, church: false, poles: [-560, 1500], moonX: 230, x0: -700, houses: [{ w: 460, h: 760, color: '#9bcfb0', floors: 3, seed: 41 }, { w: 1100, h: 1080, color: '#c98f6b', floors: 4, seed: 42 }, { w: 480, h: 760, color: '#6fa8c7', floors: 3, seed: 43 }, { w: 440, h: 700, color: '#e99a8c', floors: 2, seed: 44 }] });
    const Tk = g(L.props, { transform: 'translate(880,1440) scale(1.15)' });
    el('rect', O({ x: -330, y: -330, width: 480, height: 270, rx: 14, fill: '#c0392b', 'stroke-width': 5 }), Tk); el('path', O({ d: 'M 150 -290 L 280 -290 L 330 -170 L 330 -60 L 150 -60 Z', fill: '#d9483b', 'stroke-width': 5 }), Tk); el('path', O({ d: 'M 180 -265 L 268 -265 L 300 -175 L 180 -175 Z', fill: '#cfe9f5', 'stroke-width': 4 }), Tk);
    el('rect', { x: -330, y: -150, width: 660, height: 22, fill: '#fbf6ea' }, Tk); S.text(Tk, -90, -195, 'BOMBEIROS', 54, '#fbf6ea', { stroke: 'none' });
    el('path', { d: 'M -310 -362 H 130 M -310 -338 H 130 M -290 -362 v 24 M -230 -362 v 24 M -170 -362 v 24 M -110 -362 v 24 M -50 -362 v 24 M 10 -362 v 24 M 70 -362 v 24', stroke: '#cfd6de', 'stroke-width': 7 }, Tk);
    for (const x of [-220, 210]) { el('circle', O({ cx: x, cy: -50, r: 56, fill: '#2b2b33', 'stroke-width': 5 }), Tk); el('circle', O({ cx: x, cy: -50, r: 26, fill: '#cfd6de', 'stroke-width': 4 }), Tk); }
    const lg = el('circle', { cx: 215, cy: -310, r: 300, fill: 'url(#glowWarm)' }, Tk), lt = el('rect', O({ x: 185, y: -322, width: 60, height: 32, rx: 8, fill: '#ff4d4d', 'stroke-width': 4 }), Tk);
    const red = el('rect', { x: -3000, y: -3000, width: 8000, height: 8000, fill: '#ff3b3b', opacity: 0, style: 'mix-blend-mode:soft-light' }, L.fx);
    const Ls = [[L.sky, 0.25], [L.far, 0.5], [L.mid, 0.85], [L.near, 1], [L.props, 1], [L.chars, 1], [L.front, 1], [L.fx, 1]];
    return { L, update(ta) { const f = 0.5 + 0.5 * Math.sin(ta * 6); lg.setAttribute('opacity', f * 0.9); lt.setAttribute('fill', f > 0.5 ? '#ff4d4d' : '#8a2020'); red.setAttribute('opacity', f * 0.32); }, cam(c) { C.cam(Ls, c); } };
  };
  // cobertor sobre os ombros (segue o tronco)
  E.blanket = function (Rr, col) { const D = Rr.dims, G = g(Rr.bodyG), w = D.torsoW * 0.72, y = D.shY - 14; el('path', O({ d: `M ${-w * 0.35} ${y} Q ${-w * 1.05} ${y + 6} ${-w * 1.15} ${y + 170} L ${-w * 0.45} ${y + 185} Q ${-w * 0.3} ${y + 80} 0 ${y + 52} Q ${w * 0.3} ${y + 80} ${w * 0.45} ${y + 185} L ${w * 1.15} ${y + 170} Q ${w * 1.05} ${y + 6} ${w * 0.35} ${y} Q 0 ${y + 40} ${-w * 0.35} ${y} Z`, fill: col || '#c65b4a' }), G); Rr.bodyG.insertBefore(G, Rr.headPivot); return G; };

  // ---------- a fachada: janelas que batem de volta ----------
  E.facade = function (G) {
    const L = S.layers(G, ['sky', 'b', 'k']); el('rect', { x: -500, y: -500, width: 2100, height: 3000, fill: 'url(#cityNight)' }, L.sky);
    for (let i = 0; i < 60; i++) { const r = C.rng(700 + i); el('circle', { cx: r() * 1080, cy: r() * 700, r: 1.5 + r() * 2.5, fill: '#fff8dc', opacity: 0.8 }, L.sky); } el('circle', O({ cx: 900, cy: 210, r: 62, fill: '#f6efd2', 'stroke-width': 3 }), L.sky);
    el('rect', O({ x: 110, y: 330, width: 860, height: 1700, fill: '#c98f6b', 'stroke-width': 6 }), L.b); el('rect', O({ x: 80, y: 300, width: 920, height: 44, fill: '#9a9da6' }), L.b); S.text(L.b, 540, 402, 'ED. AURORA', 44, '#fbf6ea', { stroke: 'none' });
    const wins = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { const x = 170 + i * 260, y = 450 + j * 262, W = g(L.b); const gl = el('circle', { cx: x + 105, cy: y + 95, r: 200, fill: 'url(#glowWarm)', opacity: 0 }, W), r = el('rect', O({ x, y, width: 210, height: 190, fill: '#39406e', 'stroke-width': 6 }), W), inn = g(W); el('rect', O({ x: x - 14, y: y + 190, width: 238, height: 18, rx: 4, fill: '#e8dcc4', 'stroke-width': 4 }), W); wins.push({ x, y, r, gl, inn }); }
    const Ls = [[L.sky, 0.3], [L.b, 1], [L.k, 1]]; return { L, wins, lit(i, k) { const w = wins[i]; w.r.setAttribute('fill', k > 0.5 ? '#ffd98a' : '#39406e'); w.gl.setAttribute('opacity', k * 0.7); w.inn.setAttribute('opacity', k > 0.5 ? 1 : 0); }, cam(c) { C.cam(Ls, c); } };
  };
  E.winChar = function (F, i, spec, sc) { const w = F.wins[i], id = C.uid('wc'), cp = el('clipPath', { id }, w.inn); el('rect', { x: w.x + 3, y: w.y + 3, width: 204, height: 184 }, cp); return { R: C.makeChar(g(w.inn, { 'clip-path': `url(#${id})` }), spec), cx: w.x + 105, cy: w.y + 85, sc: sc || 0.62 }; };

  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#2b2f45' }, G);
    for (let j = 0; j < 26; j++) for (let i = -1; i < 8; i++) el('rect', { x: i * 160 + (j % 2) * 80 + 4, y: j * 76 + 4, width: 152, height: 68, rx: 4, fill: '#343a58' }, G);
    const kn = E.knock(G, 430, 800, 1, { size: 96, s: 1.35, life: 30 }); const ts = lines.map((l, i) => S.text(G, 540, 1080 + i * 110, l, 88, '#ffe27a')); return { ts, kn };
  };
})();
/* utilidades de cena */
(function () {
  const C = window.Cartoon, T = C.Town, O = C.O, el = C.el, g = C.g, S = window.Scenes, E = window.EP;
  E.K = window.KNOCKS;
  E.HANG = { L: { sh: -6, el: 6, hand: 0 }, R: { sh: 6, el: -6, hand: 0 } };
  E.faceY = (R, st) => st.y + R.hy * st.scale;
  E.on = (t, a, b, f) => { f = f || 0.3; return C.smooth((t - a) / f) * (1 - C.smooth((t - b + f) / f)); };
  // lanterna: facho a partir da mão
  E.beam = function (parent) {
    const G = g(parent), id = C.uid('bm'), gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, G);
    el('stop', { offset: 0, 'stop-color': '#fff3c4', 'stop-opacity': 0.75 }, gr); el('stop', { offset: 1, 'stop-color': '#fff3c4', 'stop-opacity': 0.12 }, gr);
    const p = el('path', { d: '', fill: `url(#${id})` }, G), e = el('ellipse', { fill: '#fff3c4', opacity: 0.35 }, G);
    return (x, y, ang, len, on) => { G.setAttribute('transform', `translate(${x},${y}) rotate(${ang})`); const w = len * 0.27; p.setAttribute('d', `M 0 -8 L ${len} ${-w} L ${len} ${w} L 0 8 Z`); e.setAttribute('cx', len); e.setAttribute('rx', w * 0.35); e.setAttribute('ry', w); G.setAttribute('opacity', on === undefined ? 1 : on); };
  };
  // onda de som viajando pelo andar
  E.wave = function (parent, y) {
    const G = g(parent), as = [0, 1, 2].map(k => el('path', { d: `M 0 ${-60 - k * 10} Q -46 0 0 ${60 + k * 10}`, stroke: '#ffe27a', 'stroke-width': 11 - k * 2, fill: 'none', 'stroke-linecap': 'round' }, G));
    return (x, op) => { as.forEach((a, k) => { a.setAttribute('transform', `translate(${x + k * 46},${y})`); a.setAttribute('opacity', op * (1 - k * 0.25)); }); };
  };
  // coração / ponto de interrogação
  E.heart = (p) => { const G = g(p); el('path', O({ d: 'M 0 30 C -60 -10 -40 -56 0 -28 C 40 -56 60 -10 0 30 Z', fill: '#ff6b6b' }), G); return G; };
  E.fade = (G, col) => { const r = C.overlay(G, col); return k => r.setAttribute('opacity', C.clamp(k, 0, 1)); };
})();
