/* Cenários e utilidades do episódio "O Almoço Pago de Toda Sexta". */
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


  // ---------- props ----------
  E.envelope = function (parent, s) {
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    el('rect', O({ x: -60, y: -38, width: 120, height: 76, rx: 6, fill: '#fbf1d6', 'stroke-width': 3.5 }), I);
    el('path', { d: 'M -58 -34 L 0 6 L 58 -34', stroke: C.OUT, 'stroke-width': 3, fill: 'none' }, I);
    el('path', { d: 'M -10 22 q 4 -8 10 0 q 6 -8 10 0 q 0 8 -10 14 q -10 -6 -10 -14 z', fill: '#e63946' }, I);
    return G;
  };
  E.plate = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s || 1})` });
    el('ellipse', O({ cx: 0, cy: 0, rx: 70, ry: 20, fill: '#fbfdff', 'stroke-width': 3 }), G);
    el('ellipse', { cx: -22, cy: -6, rx: 26, ry: 10, fill: '#fbf6ea', stroke: C.OUT, 'stroke-width': 2 }, G);
    el('ellipse', { cx: 14, cy: -6, rx: 20, ry: 9, fill: '#5a3a22', stroke: C.OUT, 'stroke-width': 2 }, G);
    el('ellipse', { cx: 34, cy: -2, rx: 14, ry: 7, fill: '#6a994e', stroke: C.OUT, 'stroke-width': 2 }, G);
    el('path', { d: 'M -8 -14 q 14 -10 28 0', stroke: '#fff', 'stroke-width': 3, opacity: 0.6, fill: 'none' }, G);
    return G;
  };
  E.cup = function (parent) {
    const G = g(parent);
    el('path', O({ d: 'M -18 -22 L 18 -22 L 14 14 L -14 14 Z', fill: '#fbfdff', 'stroke-width': 3 }), G);
    el('rect', { x: -15, y: -20, width: 30, height: 8, fill: '#5a3a22' }, G);
    return G;
  };
  E.bread = function (parent) {
    const G = g(parent);
    el('ellipse', O({ cx: 0, cy: 0, rx: 30, ry: 18, fill: '#e9b94e', 'stroke-width': 3 }), G);
    el('path', { d: 'M -14 -8 l 8 10 M 0 -12 l 8 10 M 14 -8 l 6 8', stroke: '#b07a2a', 'stroke-width': 3 }, G);
    return G;
  };
  E.magnifier = function (parent) {
    const G = g(parent);
    el('path', { d: 'M 0 10 L 0 60', stroke: '#5a3a22', 'stroke-width': 12, 'stroke-linecap': 'round' }, G);
    el('circle', O({ cx: 0, cy: -24, r: 34, fill: '#cfe9f5', 'fill-opacity': 0.55, 'stroke-width': 7 }), G);
    return G;
  };
  // something held in a hand (follows the arm). side 1 = L arm (screen right), -1 = R arm
  E.inHand = function (Rr, side, kind, s) {
    const A = side > 0 ? Rr.armL : Rr.armR, G = g(A.hand), I = g(G, { transform: `translate(0,22) scale(${s || 1})` });
    ({ envelope: () => E.envelope(I, 0.55), cup: () => E.cup(I), bread: () => E.bread(I), magnifier: () => E.magnifier(I), plate: () => E.plate(I, 0, 0, 0.7) })[kind]();
    return { G, show(v) { G.setAttribute('opacity', v); } };
  };
  // table with a red-checked cloth that hides seated legs (front layer)
  E.table = function (parent, x, y, w) {
    const G = g(parent, { transform: `translate(${x},${y})` }); w = w || 360;
    el('path', O({ d: `M ${-w / 2} -230 L ${w / 2} -230 L ${w / 2 + 14} -40 L ${-w / 2 - 14} -40 Z`, fill: '#fbf6ea' }), G);
    for (let i = -w / 2; i < w / 2; i += 40) el('rect', { x: i, y: -230, width: 20, height: 190, fill: '#e63946', opacity: 0.75 }, G);
    for (let j = -230; j < -40; j += 40) el('rect', { x: -w / 2 - 6, y: j, width: w + 12, height: 20, fill: '#e63946', opacity: 0.45 }, G);
    el('path', O({ d: `M ${-w / 2} -230 L ${w / 2} -230 L ${w / 2 + 14} -40 L ${-w / 2 - 14} -40 Z`, fill: 'none' }), G);
    el('rect', O({ x: -w / 2 + 20, y: -40, width: 16, height: 40, fill: '#5a3a22' }), G); el('rect', O({ x: w / 2 - 36, y: -40, width: 16, height: 40, fill: '#5a3a22' }), G);
    return G;
  };
  E.SEAT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };

  // ---------- Restaurante da Rosa ----------
  // o: {tables:[[x, w]], sepia, day}
  E.COUNTER = [620, 560]; E.ENV = [760, E.FLOOR - 330];
  E.restaurant = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['back', 'props', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#f2d48a', wall2: '#c65b4a', pattern: '#f7e2a8', floor: '#b8865a', floorY: E.FLOOR });
    S.window(L.back, { x: 260, y: 780, w: 360, h: 440, view: 'day' });
    S.text(L.back, 560, 420, 'RESTAURANTE DA ROSA', 64, '#c0392b', { stroke: '#fbf6ea' });
    R.photo(L.back, 790, 690, 170, 210, [{ spec: CAST.rosa, st: { x: 0, y: 210, scale: 0.42, mouth: 'bigsmile', squint: 0.3 } }], { scene: (p, W, H) => el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#e9d2a8' }, p) });
    // chalkboard menu
    el('rect', O({ x: 960, y: 520, width: 320, height: 340, rx: 10, fill: 'url(#chalk)', 'stroke-width': 8 }), L.back);
    ['CARDÁPIO', 'PRATO FEITO', 'R$ 18', 'SUCO R$ 5'].forEach((t, i) => S.text(L.back, 1120, 580 + i * 72, t, i ? 40 : 46, i === 0 ? '#ffe27a' : '#f3efe6', { stroke: 'none' }));
    // counter + register + pot of coffee
    S.counter(L.back, E.COUNTER[0], E.FLOOR, E.COUNTER[1], 300, '#8a5a3c');
    el('rect', O({ x: 1020, y: E.FLOOR - 420, width: 110, height: 90, rx: 8, fill: '#6f8a72' }), L.back);
    el('rect', O({ x: 1035, y: E.FLOOR - 410, width: 80, height: 30, rx: 4, fill: '#cfe9c6' }), L.back);
    el('path', O({ d: `M 660 ${E.FLOOR - 330} L 660 ${E.FLOOR - 400} Q 690 ${E.FLOOR - 420} 720 ${E.FLOOR - 400} L 720 ${E.FLOOR - 330} Z`, fill: '#3d3a3a' }), L.back);
    const env = E.envelope(L.props, 0.8); const glow = el('circle', { cx: 0, cy: 0, r: 120, fill: 'url(#glowWarm)', opacity: 0 }, L.props); L.props.insertBefore(glow, env);
    for (const [x, w] of o.tables || []) E.table(L.front, x, E.FLOOR + 10, w);
    if (o.sepia) {
      el('rect', { x: -1500, y: -500, width: 4000, height: 3000, fill: '#9a6a32', opacity: 0.55, style: 'mix-blend-mode:color' }, L.fx);
      el('rect', { x: -1500, y: -500, width: 4000, height: 3000, fill: '#f2d3a0', opacity: 0.18 }, L.fx);
    } else el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#ffb050', opacity: 0.15, style: 'mix-blend-mode:soft-light' }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, update(ta, st) {
      st = st || {};
      const e = st.env === undefined ? 1 : st.env;
      env.setAttribute('opacity', e ? 1 : 0); glow.setAttribute('opacity', e * (st.glow || 0));
      const p = st.envAt || E.ENV;
      env.setAttribute('transform', `translate(${p[0]},${p[1] - 18}) rotate(${p[2] || -6})`); glow.setAttribute('transform', `translate(${p[0]},${p[1] - 18})`);
    }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- the square: seu Raimundo's shoeshine stand ----------
  E.STAND = 560;
  E.stand = function (parent, x, y) {
    const G = g(parent, { transform: `translate(${x},${y})` });
    el('rect', O({ x: 40, y: -130, width: 150, height: 130, rx: 6, fill: '#8a5a3c' }), G);
    S.text(G, 115, -55, 'ENGRAXATE', 24, '#ffe27a', { stroke: 'none' });
    el('rect', O({ x: 70, y: -170, width: 90, height: 40, rx: 4, fill: '#6b4523' }), G);
    el('path', { d: 'M -60 0 L -60 -120 M 30 0 L 30 -120', stroke: C.OUT, 'stroke-width': 9 }, G);
    el('rect', O({ x: -78, y: -140, width: 126, height: 26, rx: 6, fill: '#c0392b' }), G);
    el('rect', O({ x: -78, y: -250, width: 24, height: 120, rx: 6, fill: '#c0392b' }), G);
    return G;
  };
  E.square = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'props', 'chars', 'front', 'fx']);
    const base = S.street(L, { mood: 'day', houses: [
      { w: 460, h: 600, color: '#6fa8c7', shop: true, sign: 'BANCO', seed: 21 },
      { w: 480, h: 640, color: '#f3ead6', shop: true, sign: 'FARMÁCIA', signColor: '#2a9d8f', awning: ['#2a9d8f', '#f6efe2'], seed: 22 },
      { w: 520, h: 620, color: '#f2c14e', shop: true, sign: 'RESTAURANTE DA ROSA', awning: ['#c0392b', '#f6efe2'], seed: 23 },
      { w: 440, h: 560, color: '#9bcfb0', roof: 'tile', seed: 24 },
      { w: 480, h: 700, color: '#e99a8c', floors: 2, seed: 25, balcony: true }], x0: -700, church: true });
    T.tree(L.near, 120, 1480, 1.0); T.tree(L.near, 1100, 1470, 0.9);
    T.bench(L.near, 900, 1500, 0.9);
    E.stand(L.props, E.STAND, 1500);
    const Ls = [[L.sky, 0.25], [L.far, 0.5], [L.mid, 0.85], [L.near, 1], [L.props, 1], [L.chars, 1], [L.front, 1], [L.fx, 1]];
    return { L, Ls, base, update() {}, cam(c) { C.cam(Ls, c); } };
  };
  E.GY = 1500;

  // ---------- seu Raimundo's little house ----------
  E.house = function (G) {
    const L = S.layers(G, ['back', 'props', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#b9c7a0', wall2: '#8a9a72', pattern: '#c9d6b2', floor: '#9a6a3e', floorY: E.FLOOR });
    S.window(L.back, { x: 900, y: 700, w: 260, h: 320, view: 'day' });
    R.photo(L.back, 620, 640, 130, 160, [{ spec: CAST.rosa, st: { x: 0, y: 160, scale: 0.32, mouth: 'bigsmile' } }], { rot: -4, scene: (p, W, H) => el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#e9d2a8' }, p) });
    // bed (headboard behind, blanket in front)
    el('rect', O({ x: 120, y: 1020, width: 120, height: 540, rx: 20, fill: '#7a4a2a' }), L.back);
    el('path', O({ d: 'M 200 1250 Q 190 1170 250 1160 Q 330 1150 400 1170 Q 420 1200 410 1260 Z', fill: '#fbfdff' }), L.back);
    const bed = g(L.front);
    el('path', O({ d: 'M 170 1290 Q 400 1260 640 1300 L 660 1500 L 160 1500 Z', fill: '#c9784a' }), bed);
    for (let k = 0; k < 4; k++) el('path', { d: `M ${180 + k * 120} 1300 L ${175 + k * 120} 1495`, stroke: '#a85a32', 'stroke-width': 10, opacity: 0.6 }, bed);
    el('rect', O({ x: 150, y: 1490, width: 530, height: 70, rx: 10, fill: '#7a4a2a' }), bed);
    // little table: notebook + envelope
    el('rect', O({ x: 760, y: E.FLOOR - 290, width: 280, height: 24, rx: 6, fill: '#7a4a2a' }), L.back);
    el('path', { d: `M 790 ${E.FLOOR - 266} L 790 ${E.FLOOR} M 1010 ${E.FLOOR - 266} L 1010 ${E.FLOOR}`, stroke: C.OUT, 'stroke-width': 14 }, L.back);
    el('path', O({ d: `M 800 ${E.FLOOR - 292} L 900 ${E.FLOOR - 300} L 1000 ${E.FLOOR - 292} L 1000 ${E.FLOOR - 286} L 800 ${E.FLOOR - 286} Z`, fill: '#fbf6ea', 'stroke-width': 3 }), L.back);
    el('path', { d: `M 900 ${E.FLOOR - 300} L 900 ${E.FLOOR - 286}`, stroke: C.OUT, 'stroke-width': 2 }, L.back);
    const env = E.envelope(L.props, 0.55);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, update(ta, st) { st = st || {}; env.setAttribute('opacity', st.env === undefined ? 1 : st.env); env.setAttribute('transform', `translate(${st.envAt ? st.envAt[0] : 960},${st.envAt ? st.envAt[1] : E.FLOOR - 310}) rotate(8)`); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- screen-space inserts ----------
  E.noteInsert = function (G) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#8a5a3c' }, G);
    for (let i = 0; i < 12; i++) el('path', { d: `M 0 ${80 + i * 160} Q 540 ${60 + i * 160} 1080 ${90 + i * 160}`, stroke: '#6b4523', 'stroke-width': 6, opacity: 0.5, fill: 'none' }, G);
    const P = g(G);
    for (const [x, y, r] of [[-180, -330, -14], [-120, -310, -6]]) { const b = g(P, { transform: `translate(${x},${y}) rotate(${r})` }); el('rect', O({ x: -170, y: -80, width: 340, height: 160, rx: 8, fill: '#8fc9a8', 'stroke-width': 4 }), b); el('circle', { cx: 0, cy: 0, r: 46, fill: '#6aa888' }, b); S.text(b, -110, -30, '20', 40, '#2f6a50', { stroke: 'none' }); }
    el('path', O({ d: 'M -330 -220 L 330 -240 L 340 300 L -320 320 Z', fill: '#fbf6ea', 'stroke-width': 5 }), P);
    for (let i = 0; i < 8; i++) el('path', { d: `M -290 ${-150 + i * 60} L 300 ${-168 + i * 60}`, stroke: '#9fc3d6', 'stroke-width': 3 }, P);
    const lines = ['Para quem estiver', 'com mais fome', 'hoje.'].map((t, i) => S.text(P, -10, -80 + i * 110, t, 72, '#2b3a6a', { stroke: 'none', transform: `rotate(-2)` }));
    return { set(tl, s) { P.setAttribute('transform', `translate(540,${760 - tl * 8}) scale(${s || 1}) rotate(${-3 + tl * 0.4})`); lines.forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - 0.4 - i * 0.45) / 0.3))); } };
  };
  E.notebook = function (G) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#7a4a2a' }, G);
    const P = g(G);
    for (const sx of [-1, 1]) el('path', O({ d: `M 0 -420 Q ${sx * 200} -450 ${sx * 400} -420 L ${sx * 400} 420 Q ${sx * 200} 400 0 430 Z`, fill: '#fbf6ea', 'stroke-width': 5 }), P);
    el('path', { d: 'M 0 -420 L 0 430', stroke: C.OUT, 'stroke-width': 4 }, P);
    const dates = ['03/03/2006 – pedreiro', '10/03/2006 – estudante', '17/03/2006 – vendedor', '24/03/2006 – mãe e filha', '31/03/2006 – senhor', '07/04/2006 – menino', '14/04/2006 – motoboy', '21/04/2006 – gari'];
    const dates2 = ['…', '09/10/2026 – pedreiro', '16/10/2026 – mãe e 3 filhos', '23/10/2026 – senhor', '30/10/2026 – estudante', '06/11/2026 – gari', '13/11/2026 – costureira', 'TOTAL: 1.040 sextas'];
    dates.forEach((t, i) => S.text(P, -185, -340 + i * 90, t, 27, '#2b3a6a', { stroke: 'none' }));
    dates2.forEach((t, i) => S.text(P, 180, -340 + i * 90, t, i === 7 ? 32 : 27, i === 7 ? '#c0392b' : '#2b3a6a', { stroke: 'none' }));
    for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) el('path', { d: `M ${sx > 0 ? 352 : -392} ${-350 + i * 90} l 10 12 l 20 -26`, stroke: '#2a9d8f', 'stroke-width': 6, fill: 'none' }, P);
    const env = E.envelope(P, 1.6); env.setAttribute('transform', 'translate(220,520) rotate(-8)');
    return { set(tl) { P.setAttribute('transform', `translate(540,${620 - tl * 25}) scale(${1.05 + tl * 0.02}) rotate(-2)`); } };
  };
  E.board = function (G) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#f2d48a' }, G);
    el('rect', O({ x: 90, y: 160, width: 900, height: 860, rx: 14, fill: '#c9a06a', 'stroke-width': 8 }), G);
    for (let i = 0; i < 60; i++) { const r = C.rng(5 + i); el('circle', { cx: 110 + r() * 860, cy: 180 + r() * 820, r: 3, fill: '#a07a46' }, G); }
    const pins = [[300, 420, CAST.gerente, 'GERENTE DO BANCO', -6], [780, 420, CAST.farmacia, 'DONA DA FARMÁCIA', 5], [540, 820, null, '???', -2]];
    const photos = pins.map(([x, y, spec, lab, rot], i) => {
      const P = g(G, { transform: `translate(${x},${y}) rotate(${rot})` });
      el('rect', O({ x: -130, y: -150, width: 260, height: 300, fill: '#fbfdff', 'stroke-width': 4 }), P);
      if (spec) R.photo(P, 0, -30, 210, 200, [{ spec, st: { x: 0, y: 330, scale: 0.75, mouth: 'smile', look: [0, 0] } }], { scene: (p, W, H) => el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#cfe3e0' }, p) });
      else S.text(P, 0, 10, '?', 180, '#c0392b');
      S.text(P, 0, 125, lab, 26, '#2b2b33', { stroke: 'none' });
      el('circle', O({ cx: 0, cy: -150, r: 12, fill: '#e63946', 'stroke-width': 3 }), P);
      return P;
    });
    const str = el('path', { d: 'M 300 270 L 780 270 L 540 670 Z', stroke: '#c0392b', 'stroke-width': 5, fill: 'none' }, G);
    G.insertBefore(str, photos[0]);
    return { photos, str };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#c0392b' }, G);
    for (let i = -10; i < 30; i++) for (let j = -10; j < 50; j++) if ((i + j) % 2 === 0) el('rect', { x: i * 60, y: j * 60, width: 60, height: 60, fill: '#fbf6ea', opacity: 0.18 }, G);
    const pl = E.plate(G, 540, 760, 3.4);
    const env = E.envelope(G, 1.8);
    const ts = lines.map((l, i) => S.text(G, 540, 1180 + i * 100, l, 82, '#ffe27a'));
    return { ts, env, pl };
  };
})();
