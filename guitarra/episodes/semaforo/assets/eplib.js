/* Cenários e utilidades do episódio "O Menino do Semáforo". */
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
  E.candyBox = function (parent, s) { // tray of candies hung on the boy's neck / in his hands
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    el('rect', O({ x: -60, y: -26, width: 120, height: 40, rx: 6, fill: '#c0392b', 'stroke-width': 3.5 }), I);
    const cols = ['#ffe27a', '#7fd1a8', '#f28fb0', '#8fd0f2', '#ffe27a'];
    cols.forEach((c, i) => el('ellipse', { cx: -44 + i * 22, cy: -30, rx: 11, ry: 8, fill: c, stroke: C.OUT, 'stroke-width': 2 }, I));
    S.text(I, 0, 4, 'BALAS', 18, '#fbf6ea', { stroke: 'none' });
    return G;
  };
  E.candy = function (parent, s, col) { // a wrapped mint
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    el('path', O({ d: 'M -26 -10 L -14 0 L -26 10 Z M 26 -10 L 14 0 L 26 10 Z', fill: col || '#7fd1a8', 'stroke-width': 2.5 }), I);
    el('ellipse', O({ cx: 0, cy: 0, rx: 16, ry: 11, fill: col || '#7fd1a8', 'stroke-width': 2.5 }), I);
    el('path', { d: 'M -8 -4 q 8 -6 16 0', stroke: '#fff', 'stroke-width': 2.5, opacity: 0.7, fill: 'none' }, I);
    return G;
  };
  E.coin = function (parent, s) {
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    el('circle', O({ cx: 0, cy: 0, r: 15, fill: '#f2c14e', 'stroke-width': 3 }), I);
    S.text(I, 0, 6, '1', 16, '#a07a1a', { stroke: 'none' });
    return G;
  };
  E.nb = function (parent, s, open) { // a school notebook (closed or open)
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    if (open) {
      el('path', O({ d: 'M 0 -34 L -64 -40 L -64 30 L 0 36 L 64 30 L 64 -40 Z', fill: '#fbf6ea', 'stroke-width': 3 }), I);
      el('path', { d: 'M 0 -34 L 0 36', stroke: C.OUT, 'stroke-width': 2.5 }, I);
      for (let i = 0; i < 4; i++) el('path', { d: `M -54 ${-22 + i * 14} l 44 4 M 10 ${-18 + i * 14} l 44 -4`, stroke: '#4f7aa8', 'stroke-width': 2 }, I);
    } else {
      el('rect', O({ x: -46, y: -60, width: 92, height: 120, rx: 6, fill: '#2a9d8f', 'stroke-width': 3.5 }), I);
      el('rect', { x: -30, y: -30, width: 60, height: 22, rx: 3, fill: '#fbf6ea' }, I);
    }
    return G;
  };
  E.book = function (parent, s, col) {
    const G = g(parent), I = g(G, { transform: `scale(${s || 1})` });
    el('rect', O({ x: -50, y: -66, width: 100, height: 132, rx: 5, fill: col || '#8e5572', 'stroke-width': 3.5 }), I);
    el('rect', { x: -40, y: -66, width: 8, height: 132, fill: '#000', opacity: 0.18 }, I);
    el('rect', { x: -22, y: -40, width: 56, height: 14, rx: 3, fill: '#ffe27a' }, I);
    return G;
  };
  E.stack = function (parent, x, y, n, s) { // pile of old books next to the boy
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s || 1})` });
    const cols = ['#8e5572', '#4f7aa8', '#6a994e', '#c0392b', '#e9b94e', '#2a9d8f', '#7a4a2a'];
    const books = cols.map((c, i) => { const b = g(G, { transform: `translate(${(i % 2 ? 6 : -6)},${-i * 26}) rotate(${i % 2 ? 3 : -2})` }); el('rect', O({ x: -70, y: -24, width: 140, height: 26, rx: 4, fill: c, 'stroke-width': 3 }), b); el('rect', { x: -60, y: -16, width: 120, height: 4, fill: '#fbf6ea', opacity: 0.6 }, b); return b; });
    return { G, set(k) { books.forEach((b, i) => b.setAttribute('opacity', i < k ? 1 : 0)); } };
  };
  // something held in a hand (follows the arm). side 1 = L arm (screen right), -1 = R arm
  E.inHand = function (Rr, side, kind, s) {
    const A = side > 0 ? Rr.armL : Rr.armR, G = g(A.hand), I = g(G, { transform: `translate(0,22) scale(${s || 1})` });
    ({ coin: () => E.coin(I, 1), candy: () => E.candy(I, 0.9), nb: () => E.nb(I, 0.7), nbOpen: () => E.nb(I, 0.9, true), book: () => E.book(I, 0.6), box: () => E.candyBox(I, 1) })[kind]();
    return { G, show(v) { G.setAttribute('opacity', v); } };
  };

  // ---------- the taxi (faces right). body in `front`, dark cabin in `back`; the driver goes between them ----------
  // window centres in car units (y up = negative): front window ~ (108,-265)
  E.TAXI_WIN = [104, -262];
  E.taxi = function (back, front, o, drv) {
    o = o || {};
    const Gb = g(back), Gf = g(front), Bb = g(Gb), Bf = g(Gf);
    const win = 'M -98 -230 Q -66 -298 10 -300 L 10 -230 Z M 32 -230 L 32 -300 L 104 -300 Q 150 -296 184 -230 Z';
    let seat = null, cpp = null;
    if (drv) { const cid = C.uid('cab'); const cp = el('clipPath', { id: cid }, drv); cpp = el('path', { d: 'M -110 -228 L -110 -340 L 200 -340 L 200 -228 Z' }, cp); seat = g(drv, { 'clip-path': `url(#${cid})` }); }
    el('ellipse', { cx: 0, cy: 6, rx: 290, ry: 22, fill: '#000', opacity: 0.2 }, Gb);
    el('path', { d: win, fill: '#2b2f45' }, Bb);
    el('path', { d: 'M -60 -230 L 200 -230 L 200 -200 L -60 -200 Z', fill: '#3a3a48' }, Bb); // seat backs / dash
    el('path', O({ d: 'M -280 -120 Q -290 -210 -200 -220 L -120 -225 Q -80 -320 20 -322 L 110 -322 Q 170 -320 210 -230 L 270 -210 Q 300 -200 296 -120 Z ' + win, fill: o.col || '#f2c14e', 'fill-rule': 'evenodd', 'stroke-width': 5 }), Bf);
    el('path', { d: win, fill: '#cfe9f5', opacity: 0.18, stroke: C.OUT, 'stroke-width': 4 }, Bf);
    el('path', { d: 'M 20 -228 L 20 -120', stroke: C.OUT, 'stroke-width': 3, opacity: 0.6 }, Bf);
    for (let i = 0; i < 12; i++) el('rect', { x: -250 + i * 42, y: -166 + (i % 2) * 14, width: 21, height: 14, fill: '#2b2b33', opacity: 0.85 }, Bf);
    el('rect', O({ x: 270, y: -190, width: 26, height: 20, rx: 6, fill: '#ffe08a', 'stroke-width': 3 }), Bf);
    el('rect', O({ x: -292, y: -186, width: 18, height: 22, rx: 5, fill: '#e63946', 'stroke-width': 3 }), Bf);
    el('rect', O({ x: 10, y: -352, width: 90, height: 30, rx: 6, fill: '#fbf6ea', 'stroke-width': 3 }), Bf);
    S.text(Bf, 55, -330, 'TÁXI', 20, '#c0392b', { stroke: 'none' });
    el('rect', O({ x: 46, y: -150, width: 36, height: 8, rx: 3, fill: '#8a7a5a', 'stroke-width': 2 }), Bf); // door handle
    const wheels = [-170, 170].map(x => { const w = g(Gf); el('circle', O({ cx: 0, cy: 0, r: 52, fill: '#2b2b33', 'stroke-width': 4 }), w); el('circle', O({ cx: 0, cy: 0, r: 24, fill: '#cfd6de', 'stroke-width': 3 }), w); el('path', { d: 'M -22 0 L 22 0 M 0 -22 L 0 22', stroke: C.OUT, 'stroke-width': 4 }, w); return [w, x]; });
    return { set(st) {
      const tr = `translate(${st.x},${st.y}) scale(${st.s || 1})`;
      Gb.setAttribute('transform', tr); Gf.setAttribute('transform', tr);
      const b = `translate(0,${Math.sin((st.t || 0) * 30) * (st.move ? 2 : 0)})`; Bb.setAttribute('transform', b); Bf.setAttribute('transform', b);
      if (cpp) cpp.setAttribute('transform', tr + ' ' + b);
      wheels.forEach(([w, x]) => w.setAttribute('transform', `translate(${x},-50) rotate(${(st.x || 0) * 1.1})`));
    }, seat, win(st) { const s = st.s || 1; return [st.x + E.TAXI_WIN[0] * s, st.y + E.TAXI_WIN[1] * s]; } };
  };
  // hand-to-hand exchange at the taxi window: returns arm poses for the driver (L arm) and the kid (R arm)
  E.meet = function (J, H, K, kx, ky, ks, M, kj, kk) {
    const tj = [C.lerp(H.x + 30, M[0], kj), C.lerp(H.y + 170 * H.scale, M[1], kj)], tk = [C.lerp(kx - 30, M[0], kk), C.lerp(ky - 200 * ks, M[1], kk)];
    const a = E.reach(J, 1, (tj[0] - H.x) / H.scale, (tj[1] - H.y) / H.scale), b = E.reach(K, -1, (tk[0] - kx) / ks, (tk[1] - ky) / ks);
    return { j: Object.assign(a, { hand: 0 }), k: Object.assign(b, { hand: 0 }) };
  };
  E.meetPt = (wx, wy) => [wx + 70, wy + 38];
  E.SEAT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  // place a rig so its head centre lands on (hx, hy)
  E.headAt = (Rr, hx, hy, scale) => ({ x: hx, y: hy - Rr.hy * scale, scale });

  // ---------- traffic light ----------
  E.light = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s || 1})` });
    el('rect', O({ x: -12, y: -560, width: 24, height: 560, fill: '#4b4f5a', 'stroke-width': 4 }), G);
    el('rect', O({ x: -60, y: -800, width: 120, height: 270, rx: 18, fill: '#2b2b33', 'stroke-width': 5 }), G);
    const cols = { red: '#ff4d4d', yellow: '#ffd23f', green: '#4be37a' }, off = '#4a3a3a';
    const L = ['red', 'yellow', 'green'].map((k, i) => {
      const gl = el('circle', { cx: 0, cy: -750 + i * 85, r: 110, fill: 'url(#glowWarm)', opacity: 0 }, G);
      const c = el('circle', O({ cx: 0, cy: -750 + i * 85, r: 32, fill: off, 'stroke-width': 3 }), G);
      return [k, c, gl];
    });
    return { set(state) { L.forEach(([k, c, gl]) => { const on = k === state; c.setAttribute('fill', on ? cols[k] : off); gl.setAttribute('opacity', on ? 0.75 : 0); }); } };
  };

  // ---------- the avenue at dusk ----------
  E.ROAD = 1440; E.WALK = 1500;
  E.avenue = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'road', 'cabin', 'driver', 'car', 'walk', 'props', 'chars', 'front', 'fx']);
    S.street(L, { mood: o.night ? undefined : (o.mood || 'dusk'), night: o.night, base: 1300, church: false, poles: [-560, 1420], houses: [
      { w: 420, h: 760, color: '#b59ac9', floors: 3, seed: 31 },
      { w: 480, h: 620, color: '#f3ead6', shop: true, sign: 'PADARIA', signColor: '#c0392b', awning: ['#c0392b', '#f6efe2'], seed: 32 },
      { w: 460, h: 860, color: '#6fa8c7', floors: 3, seed: 33, balcony: true },
      { w: 520, h: 640, color: '#e99a8c', shop: true, sign: 'FARMÁCIA', signColor: '#2a9d8f', awning: ['#2a9d8f', '#f6efe2'], seed: 34 },
      { w: 440, h: 780, color: '#f0a35e', floors: 3, seed: 35 }], x0: -700 });
    // road + lane marks
    el('rect', { x: -1500, y: 1290, width: 4000, height: 230, fill: '#4b4f5a' }, L.road);
    el('rect', { x: -1500, y: 1290, width: 4000, height: 14, fill: '#3a3d46' }, L.road);
    for (let x = -1400; x < 2400; x += 220) el('rect', { x, y: 1362, width: 120, height: 10, rx: 4, fill: '#f3efe6', opacity: 0.8 }, L.road);
    // crosswalk
    for (let i = 0; i < 6; i++) el('path', { d: `M ${980 + i * 34} 1300 L ${1010 + i * 34} 1300 L ${1060 + i * 48} 1505 L ${1030 + i * 48} 1505 Z`, fill: '#f3efe6', opacity: 0.85 }, L.road);
    // sidewalk
    el('rect', O({ x: -1500, y: E.WALK, width: 4000, height: 40, fill: '#b9b4aa', 'stroke-width': 4 }), L.walk);
    el('rect', { x: -1500, y: E.WALK + 40, width: 4000, height: 900, fill: '#d9d3c7' }, L.walk);
    for (let x = -1400; x < 2400; x += 160) el('path', { d: `M ${x} ${E.WALK + 40} L ${x - 60} 1920`, stroke: '#c4bdb0', 'stroke-width': 4 }, L.walk);
    const lt = E.light(L.props, 860, E.WALK + 30, 1);
    const Ls = [[L.sky, 0.25], [L.far, 0.5], [L.mid, 0.85], [L.near, 1], [L.road, 1], [L.cabin, 1], [L.driver, 1], [L.car, 1], [L.walk, 1], [L.props, 1], [L.chars, 1], [L.front, 1], [L.fx, 1]];
    if (o.tint) el('rect', { x: -2000, y: -1000, width: 5000, height: 4000, fill: o.tint, opacity: o.tintA || 0.2, style: 'mix-blend-mode:multiply' }, L.fx);
    return { L, Ls, lt, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- hospital room ----------
  E.BED = [560, 1180]; // pillow head position
  E.hospital = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'chars2', 'fx']);
    S.room(L.back, { wall: '#cfe3dc', wall2: '#a9c9bf', pattern: '#dcece6', floor: '#c9d3d6', floorY: E.FLOOR });
    S.window(L.back, { x: 60, y: 560, w: 300, h: 380, view: 'day' });
    const mon = g(L.back, { transform: 'translate(900,760)' });
    el('rect', O({ x: -110, y: -80, width: 220, height: 160, rx: 14, fill: '#2b2b33', 'stroke-width': 4 }), mon);
    const line = el('path', { d: '', stroke: '#7fe0a0', 'stroke-width': 5, fill: 'none' }, mon);
    const bpm = S.text(mon, 60, -44, '72', 26, '#7fe0a0', { stroke: 'none' });
    el('path', { d: `M 900 840 L 900 ${E.FLOOR}`, stroke: C.OUT, 'stroke-width': 12 }, L.back);
    // IV stand
    el('path', { d: `M 200 ${E.FLOOR} L 200 900 M 160 900 L 240 900`, stroke: '#8a8f98', 'stroke-width': 8 }, L.back);
    el('rect', O({ x: 176, y: 910, width: 48, height: 80, rx: 10, fill: '#e8f4fa', 'stroke-width': 3 }), L.back);
    // bed: headboard behind, blanket in front
    el('rect', O({ x: 300, y: 1000, width: 520, height: 300, rx: 30, fill: '#dfe9ee' }), L.back);
    el('path', O({ d: 'M 400 1250 Q 390 1170 450 1160 Q 560 1145 670 1160 Q 730 1170 720 1250 Z', fill: '#fbfdff' }), L.back);
    const bed = g(L.front);
    el('path', O({ d: `M 240 1290 Q 560 1250 880 1290 L 900 1520 L 220 1520 Z`, fill: '#9fc3d6' }), bed);
    el('path', { d: 'M 250 1330 Q 560 1295 870 1330', stroke: '#fff', 'stroke-width': 18, opacity: 0.7, fill: 'none' }, bed);
    el('rect', O({ x: 220, y: 1500, width: 680, height: 50, rx: 10, fill: '#cfd8de' }), bed);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, Ls, update(ta, st) {
      st = st || {}; const rate = st.rate || 0.9;
      let d = 'M -96 0'; for (let x = -96; x <= 96; x += 6) { const ph = ((x + 96) / 192 + ta * rate) % 1; const y = st.flat ? 0 : ph > 0.48 && ph < 0.52 ? -50 : ph > 0.52 && ph < 0.56 ? 30 : 0; d += ` L ${x} ${y}`; }
      line.setAttribute('d', d); line.setAttribute('stroke', st.alarm ? '#ff6b6b' : '#7fe0a0'); bpm.textContent = st.bpm || '72'; bpm.setAttribute('fill', st.alarm ? '#ff6b6b' : '#7fe0a0');
    }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- screen-space inserts ----------
  E.pocket = function (G) { // the white coat pocket with a mint and a name tag
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#fbfdff' }, G);
    for (let i = 0; i < 10; i++) el('path', { d: `M ${-100 + i * 140} 0 Q ${-60 + i * 140} 960 ${-120 + i * 140} 1920`, stroke: '#e3eaf0', 'stroke-width': 10, fill: 'none' }, G);
    el('path', { d: 'M 760 0 L 640 1920', stroke: '#c9d3d6', 'stroke-width': 8 }, G);
    const P = g(G);
    const cd = E.candy(P, 3.2); cd.setAttribute('transform', 'translate(-60,-250) rotate(-18)');
    el('path', O({ d: 'M -260 -200 L 260 -200 L 240 260 Q 0 300 -240 260 Z', fill: '#fbfdff', 'stroke-width': 6 }), P);
    el('path', { d: 'M -260 -200 L 260 -200', stroke: '#9fc3d6', 'stroke-width': 10 }, P);
    el('path', { d: 'M -150 -205 L -150 -380 M -110 -205 L -100 -360', stroke: '#2b3a6a', 'stroke-width': 18, 'stroke-linecap': 'round' }, P);
    const tag = g(P, { transform: 'translate(0,60)' });
    el('rect', O({ x: -190, y: -50, width: 380, height: 100, rx: 12, fill: '#2a9d8f', 'stroke-width': 4 }), tag);
    S.text(tag, 0, 18, 'DR. CAIO', 54, '#fbf6ea', { stroke: 'none' });
    return { set(tl) { P.setAttribute('transform', `translate(540,${720 - tl * 10}) scale(${1.25 + tl * 0.03})`); cd.setAttribute('transform', `translate(-60,${-250 - C.easeOut(C.clamp(tl / 0.8, 0, 1)) * 40}) rotate(-18)`); } };
  };
  E.oldBook = function (G) { // the old book, full of a kid's scribbles
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#7a4a2a' }, G);
    for (let i = 0; i < 12; i++) el('path', { d: `M 0 ${80 + i * 160} Q 540 ${60 + i * 160} 1080 ${90 + i * 160}`, stroke: '#6b4523', 'stroke-width': 6, opacity: 0.5, fill: 'none' }, G);
    const P = g(G);
    for (const sx of [-1, 1]) el('path', O({ d: `M 0 -360 Q ${sx * 200} -390 ${sx * 400} -360 L ${sx * 400} 360 Q ${sx * 200} 340 0 370 Z`, fill: '#f3e6c4', 'stroke-width': 5 }), P);
    el('path', { d: 'M 0 -360 L 0 370', stroke: C.OUT, 'stroke-width': 4 }, P);
    // printed text lines (left) + a heart diagram
    for (let i = 0; i < 9; i++) el('rect', { x: -360, y: -300 + i * 40, width: 300 - (i % 3) * 40, height: 10, rx: 4, fill: '#9a8a6a' }, P);
    el('path', O({ d: 'M -210 120 q -70 -80 0 -110 q 70 30 0 110 z M -210 120 q 70 -80 0 -110', fill: '#f28fb0', 'stroke-width': 4 }), P);
    el('path', O({ d: 'M -210 10 q 50 -110 160 -60 q -10 120 -160 170 q -150 -50 -160 -170 q 110 -50 160 60 z', fill: '#e66a7a', 'stroke-width': 4 }), P);
    // the kid's scribbles (right)
    const notes = [['Caio, 10 anos', -300, '#2b3a6a'], ['coração = bomba', -200, '#2b3a6a'], ['estudar todo dia!', -100, '#c0392b'], ['p/ a vó ♥', 0, '#c0392b'], ['um dia: MÉDICO', 120, '#2a9d8f']];
    const ns = notes.map(([t, y, c], i) => S.text(P, 200, y, t, i === 4 ? 40 : 34, c, { stroke: 'none', transform: `rotate(${-4 + i * 1.5} 200 ${y})` }));
    el('path', { d: 'M 60 170 Q 200 150 340 172', stroke: '#2a9d8f', 'stroke-width': 5, fill: 'none' }, P);
    const label = S.text(P, -200, -330, 'livro do seu Jorge', 28, '#7a4a2a', { stroke: 'none' });
    return { set(tl) { P.setAttribute('transform', `translate(540,${640 - tl * 12}) scale(${1.08 + tl * 0.02}) rotate(-2)`); ns.forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - 0.2 - i * 0.35) / 0.25))); } };
  };
  E.gradPhoto = function (G) { // graduation photo: Caio and his grandma
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#cfe3dc' }, G);
    const P = g(G);
    el('rect', O({ x: -330, y: -380, width: 660, height: 760, rx: 10, fill: '#7a4a2a', 'stroke-width': 6 }), P);
    el('rect', O({ x: -300, y: -350, width: 600, height: 640, fill: '#fbfdff', 'stroke-width': 3 }), P);
    R.photo(P, 0, -40, 560, 580, [
      { spec: CAST.doutor, st: { x: 120, y: 577, scale: 1.5, mouth: 'bigsmile', squint: 0.4, turn: -0.15, look: [-0.2, 0], arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: -60, el: -60, hand: 0 } } } },
      { spec: CAST.vo, st: { x: -130, y: 540, scale: 1.5, mouth: 'bigsmile', squint: 0.5, turn: 0.2, look: [0.3, 0], tilt: 6, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: -10, el: -20, hand: 0 } } } }],
      { scene: (p, W, H) => { el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, fill: '#9fc3d6' }, p); el('rect', { x: -W / 2, y: 100, width: W, height: H, fill: '#6a994e' }, p); } });
    // mortarboard on Caio
    const cap = g(P, { transform: 'translate(120,-262)' });
    el('path', O({ d: 'M -90 0 L 0 -36 L 90 0 L 0 36 Z', fill: '#2b2b33', 'stroke-width': 4 }), cap);
    el('path', { d: 'M 40 10 Q 70 40 64 80', stroke: '#ffe27a', 'stroke-width': 6, fill: 'none' }, cap);
    S.text(P, 0, 340, 'FORMATURA – MEDICINA', 34, '#7a4a2a', { stroke: 'none' });
    return { cap, set(tl) { P.setAttribute('transform', `translate(540,${640 - tl * 10}) scale(${1.25 + tl * 0.02}) rotate(${2 - tl * 0.2})`); } };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#2b2f45' }, G);
    for (let i = 0; i < 40; i++) { const r = C.rng(80 + i); el('circle', { cx: r() * 1080, cy: r() * 1920, r: 2 + r() * 3, fill: '#ffe27a', opacity: 0.25 + r() * 0.4 }, G); }
    const lt = E.light(G, 540, 1080, 0.95);
    const cd = E.candy(G, 2.6); cd.setAttribute('transform', 'translate(760,980) rotate(-14)');
    const ts = lines.map((l, i) => S.text(G, 540, 1180 + i * 100, l, 82, '#ffe27a'));
    return { ts, lt, cd };
  };
})();
