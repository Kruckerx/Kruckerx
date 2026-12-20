/* Cenários e utilidades do episódio "O Boneco de Neve que Esperava". */
(function () {
  const C = window.Cartoon, T = C.Town, W = C.Serra, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.mixCam = (a, b, k) => ({ x: C.lerp(a.x, b.x, k), y: C.lerp(a.y, b.y, k), zoom: C.lerp(a.zoom, b.zoom, k), fx: 540, fy: 960 });
  E.GY = 1400; E.FY = 1470;
  // street: [x, w, h, colour]; 3 = padaria da dona Cida, 4 = casa do Davi, 5 = seu Jorge
  E.HOUSES = [[-1460, 420, 560, '#f2c14e'], [-1000, 440, 600, '#6fa8c7'], [-520, 420, 540, '#9bcfb0'], [-60, 480, 600, '#f3ead6'], [460, 440, 580, '#e99a8c'], [940, 440, 600, '#b59ac9'], [1420, 420, 560, '#f0a35e']];
  E.door = i => E.HOUSES[i][0] + 30 + (E.HOUSES[i][1] - 60) * 0.25;
  E.FLOCO = 800; E.SHADE = 2050; E.CORNER = 2350;

  E.defs = function (svg) {
    T.defs(svg);
    const d = svg.querySelector('defs');
    const grad = (id, stops) => { const k = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, k)); };
    grad('nightSky', [[0, '#151a3d'], [0.65, '#2d2f63'], [1, '#5b4f86']]);
    grad('snowSky', [[0, '#aab8cc'], [0.7, '#d9e1ea'], [1, '#eef2f6']]);
    grad('sunSky', [[0, '#3fa4e8'], [0.65, '#8fd0f2'], [1, '#d9f1fb']]);
    const sg = el('radialGradient', { id: 'sunGlow' }, d);
    el('stop', { offset: 0, 'stop-color': '#fff6c2', 'stop-opacity': 0.95 }, sg); el('stop', { offset: 0.45, 'stop-color': '#ffd95a', 'stop-opacity': 0.45 }, sg); el('stop', { offset: 1, 'stop-color': '#ffd95a', 'stop-opacity': 0 }, sg);
  };

  // ---------- props ----------
  E.lantern = function (parent) {
    const G = g(parent);
    el('circle', { cx: 0, cy: 30, r: 150, fill: 'url(#glowWarm)', opacity: 0.9 }, G);
    el('path', { d: 'M 0 -10 L 0 6', stroke: C.OUT, 'stroke-width': 4 }, G);
    el('rect', O({ x: -18, y: 6, width: 36, height: 50, rx: 6, fill: '#ffe08a', 'stroke-width': 3.5 }), G);
    el('rect', O({ x: -22, y: 2, width: 44, height: 10, rx: 3, fill: '#3d3a3a', 'stroke-width': 2.5 }), G);
    el('rect', O({ x: -22, y: 54, width: 44, height: 8, rx: 3, fill: '#3d3a3a', 'stroke-width': 2.5 }), G);
    return G;
  };
  E.bucket = function (parent, col, fill) {
    const G = g(parent);
    el('path', { d: 'M -42 -60 Q 0 -120 42 -60', stroke: C.OUT, 'stroke-width': 5, fill: 'none' }, G);
    if (fill === 'ice') for (const [x, y, rr] of [[-22, -62, 8], [6, -70, -10], [26, -60, 14], [-4, -58, 4]]) el('rect', O({ x: x - 13, y: y - 13, width: 26, height: 26, rx: 6, fill: '#d8f1ff', 'stroke-width': 2.5, transform: `rotate(${rr},${x},${y})` }), G);
    if (fill === 'snow') el('path', O({ d: 'M -44 -56 Q -30 -84 -6 -72 Q 14 -92 34 -70 Q 48 -66 44 -56 Z', fill: '#f8fbff', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M -46 -58 L 46 -58 L 36 0 L -36 0 Z', fill: col || '#2a9d8f', 'stroke-width': 4 }), G);
    el('path', { d: 'M -42 -40 L 42 -40', stroke: '#fff', 'stroke-width': 4, opacity: 0.35 }, G);
    return G;
  };
  E.chair = function (parent, col) {
    const G = g(parent);
    el('path', { d: 'M -50 0 L 40 -150 M 50 0 L -30 -110', stroke: C.OUT, 'stroke-width': 9, 'stroke-linecap': 'round' }, G);
    el('path', O({ d: 'M -46 -100 L 50 -100 L 40 -170 L -20 -180 Z', fill: col || '#f28f3b', 'stroke-width': 4 }), G);
    return G;
  };
  // big striped beach parasol; open 0..1
  E.parasol = function (parent) {
    const G = g(parent), P = g(G);
    el('path', { d: 'M 0 0 L 0 -470', stroke: C.OUT, 'stroke-width': 14, 'stroke-linecap': 'round' }, G);
    el('path', { d: 'M 0 0 L 0 -470', stroke: '#f3ead8', 'stroke-width': 7 }, G);
    const cols = ['#e63946', '#fbf6ea', '#e63946', '#fbf6ea', '#e63946', '#fbf6ea'];
    for (let i = 0; i < 6; i++) {
      const a0 = -250 + i * (500 / 6), a1 = a0 + 500 / 6;
      el('path', O({ d: `M 0 -110 L ${a0} 0 Q ${(a0 + a1) / 2} -26 ${a1} 0 Z`, fill: cols[i], 'stroke-width': 4 }), P);
    }
    el('circle', O({ cx: 0, cy: -112, r: 12, fill: '#e63946', 'stroke-width': 3 }), P);
    return { G, set(st) {
      G.setAttribute('transform', `translate(${st.x},${st.y}) scale(${st.s || 1}) rotate(${st.rot || 0})`);
      const k = st.open === undefined ? 1 : st.open;
      P.setAttribute('transform', `translate(0,-430) scale(${0.12 + 0.88 * k},${1 + (1 - k) * 1.6})`);
    } };
  };
  // the family car, facing right
  E.car = function (parent, col) {
    const G = g(parent), B = g(G);
    el('ellipse', { cx: 0, cy: 6, rx: 290, ry: 22, fill: '#000', opacity: 0.18 }, G);
    el('path', O({ d: 'M -280 -60 Q -290 -150 -200 -160 L -120 -165 Q -80 -260 20 -262 L 110 -262 Q 170 -260 210 -170 L 270 -150 Q 300 -140 296 -60 Z', fill: col || '#2e86ab', 'stroke-width': 5 }), B);
    el('path', O({ d: 'M -98 -170 Q -66 -238 10 -240 L 10 -170 Z', fill: '#cfe9f5', 'stroke-width': 4 }), B);
    el('path', O({ d: 'M 32 -170 L 32 -240 L 104 -240 Q 150 -236 184 -170 Z', fill: '#cfe9f5', 'stroke-width': 4 }), B);
    el('path', { d: 'M -260 -110 L 280 -110', stroke: '#fff', 'stroke-width': 8, opacity: 0.4 }, B);
    el('rect', O({ x: 270, y: -130, width: 26, height: 20, rx: 6, fill: '#ffe08a', 'stroke-width': 3 }), B);
    el('rect', O({ x: -292, y: -126, width: 18, height: 22, rx: 5, fill: '#e63946', 'stroke-width': 3 }), B);
    // Davi in the back window (+ waving hand), mum driving
    const kid = g(B);
    el('circle', O({ cx: -40, cy: -196, r: 28, fill: '#a8714c', 'stroke-width': 3 }), kid);
    for (const [x, y] of [[-62, -214], [-46, -224], [-28, -222], [-16, -210], [-64, -198]]) el('circle', { cx: x, cy: y, r: 12, fill: '#1a1310' }, kid);
    el('circle', { cx: -50, cy: -196, r: 4, fill: C.OUT }, kid); el('circle', { cx: -34, cy: -196, r: 4, fill: C.OUT }, kid);
    el('path', { d: 'M -50 -182 Q -42 -174 -34 -182', stroke: C.OUT, 'stroke-width': 3, fill: 'none' }, kid);
    const hand = el('path', O({ d: 'M 0 0 L 0 -30', stroke: '#a8714c', 'stroke-width': 14, 'stroke-linecap': 'round' }), kid);
    const mom = g(B);
    el('circle', O({ cx: 90, cy: -200, r: 26, fill: '#a8714c', 'stroke-width': 3 }), mom);
    el('path', { d: 'M 66 -206 Q 90 -238 114 -206 L 112 -220 Q 90 -232 68 -220 Z', fill: '#2b1d15' }, mom);
    el('circle', { cx: 100, cy: -200, r: 3.5, fill: C.OUT }, mom);
    const wheels = [-170, 170].map(x => { const w = g(G); el('circle', O({ cx: 0, cy: 0, r: 52, fill: '#2b2b33', 'stroke-width': 4 }), w); el('circle', O({ cx: 0, cy: 0, r: 24, fill: '#cfd6de', 'stroke-width': 3 }), w); el('path', { d: 'M -22 0 L 22 0 M 0 -22 L 0 22', stroke: C.OUT, 'stroke-width': 4 }, w); return [w, x]; });
    return { G, set(st) {
      const f = st.flip ? -1 : 1;
      G.setAttribute('transform', `translate(${st.x},${st.y}) scale(${(st.s || 1) * f},${st.s || 1})`);
      B.setAttribute('transform', `translate(0,${-60 + Math.sin((st.t || 0) * 30) * (st.move ? 2 : 0)})`);
      wheels.forEach(([w, x]) => w.setAttribute('transform', `translate(${x},-50) rotate(${(st.x || 0) * 1.1 * f})`));
      kid.setAttribute('opacity', st.kid === undefined ? 1 : st.kid);
      hand.setAttribute('transform', `translate(-6,-206) rotate(${st.wave ? Math.sin((st.t || 0) * 12) * 30 : 0})`);
      hand.setAttribute('opacity', st.wave ? 1 : 0);
    } };
  };
  // Floco, the snowman. stage 0..5 (base, body, head, face, scarf), melt 0..1, mood -1..1
  E.snowman = function (parent) {
    const G = g(parent);
    const puddle = el('ellipse', { cx: 0, cy: 4, rx: 100, ry: 18, fill: '#9fd3f0', opacity: 0, stroke: C.OUT, 'stroke-width': 3 }, G);
    const armL = el('path', { d: '', stroke: '#6b4426', 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' }, G);
    const armR = el('path', { d: '', stroke: '#6b4426', 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' }, G);
    const ball = () => { const b = g(G); return { b, sh: el('circle', O({ r: 1, fill: '#d4e2f1', 'stroke-width': 5 }), b), hi: el('circle', { r: 1, fill: '#fbfdff' }, b) }; };
    const balls = [ball(), ball(), ball()];
    const buttons = [0, 1, 2].map(() => el('circle', { r: 8, fill: '#2b2b33' }, G));
    const ice = g(G); const ir = C.rng(5);
    for (let i = 0; i < 9; i++) { const x = -150 + i * 37 + ir() * 10, y = -6 + ir() * 14, rr = ir() * 40 - 20; el('rect', O({ x: x - 16, y: y - 16, width: 32, height: 32, rx: 7, fill: '#d8f1ff', 'stroke-width': 3, transform: `rotate(${rr},${x},${y})`, opacity: 0.95 }), ice); }
    const scarf = g(G);
    const band = el('path', O({ d: '', fill: '#e63946', 'stroke-width': 4 }), scarf);
    const tail = el('path', O({ d: '', fill: '#e63946', 'stroke-width': 4 }), scarf);
    const note = g(G);
    el('path', { d: 'M 0 0 L 0 26', stroke: C.OUT, 'stroke-width': 2.5 }, note);
    el('rect', O({ x: -26, y: 26, width: 52, height: 40, rx: 4, fill: '#fffdf2', 'stroke-width': 3, transform: 'rotate(6,0,46)' }), note);
    for (const y of [38, 48, 58]) el('path', { d: `M -16 ${y} h 30`, stroke: '#3b4a8a', 'stroke-width': 2.5, transform: 'rotate(6,0,46)' }, note);
    const face = g(G);
    const eyes = [0, 1].map(() => el('circle', { r: 9, fill: '#2b2b33' }, face));
    const mouth = [0, 1, 2, 3, 4].map(() => el('circle', { r: 5, fill: '#2b2b33' }, face));
    const nose = el('path', O({ d: 'M 0 -9 L 62 0 L 0 9 Z', fill: '#f28f3b', 'stroke-width': 3 }), face);
    const brows = [0, 1].map(() => el('path', { d: '', stroke: '#2b2b33', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, face));
    const drops = [0, 1, 2, 3].map(() => el('path', O({ d: 'M 0 -10 Q 7 2 0 8 Q -7 2 0 -10 Z', fill: '#bfe3ff', 'stroke-width': 2 }), G));
    return { G, set(st) {
      const m = st.melt || 0, sg = st.stage === undefined ? 5 : st.stage, t = st.t || 0, mood = st.mood === undefined ? 1 : st.mood;
      G.setAttribute('transform', `translate(${st.x},${st.y}) scale(${st.s || 1})`);
      const k0 = C.clamp(sg, 0, 1), k1 = C.clamp(sg - 1, 0, 1), k2 = C.clamp(sg - 2, 0, 1), k3 = C.clamp(sg - 3, 0, 1), k4 = C.clamp(sg - 4, 0, 1);
      const r0 = 120 * (1 - 0.18 * m) * k0, r1 = 86 * (1 - 0.3 * m) * k1, r2 = 64 * (1 - 0.32 * m) * k2;
      const sq = 1 - 0.18 * m; // squash
      const y0 = -r0 * sq, y1 = y0 - (r0 + r1 * 0.85) * sq, y2 = y1 - (r1 + r2 * 0.82) * sq;
      const lean = (st.tilt || 0) + m * 10, lx = y => -y * Math.tan(lean * Math.PI / 180) * 0.35;
      const pos = [[lx(y0), y0, r0], [lx(y1), y1, r1], [lx(y2), y2, r2]];
      balls.forEach((B, i) => { const [x, y, r] = pos[i]; B.sh.setAttribute('fill', st.wood ? '#d9b27a' : '#d4e2f1'); B.hi.setAttribute('fill', st.wood ? '#ecd2a2' : '#fbfdff'); B.b.setAttribute('opacity', r > 1 ? 1 : 0); B.b.setAttribute('transform', `translate(${x},${y}) scale(1,${sq + (i === 0 ? 0.04 * m : 0)})`); B.sh.setAttribute('r', Math.max(r, 0.1)); B.hi.setAttribute('r', Math.max(r * 0.84, 0.1)); B.hi.setAttribute('cx', -r * 0.1); B.hi.setAttribute('cy', -r * 0.12); });
      buttons.forEach((b, i) => { b.setAttribute('cx', pos[1][0] + 4); b.setAttribute('cy', pos[1][1] - 30 + i * 30); b.setAttribute('opacity', k1 * C.clamp(sg - 3, 0, 1)); });
      // arms (sticks) from the body; droop as it melts
      const ax = pos[1][0], ay = pos[1][1] - 10, aw = r1 * 0.9, up = (st.arms || 0) * 40 - m * 50;
      armL.setAttribute('d', k3 > 0 ? `M ${ax - aw} ${ay} L ${ax - aw - 110} ${ay - 50 - up} M ${ax - aw - 70} ${ay - 32 - up * 0.6} L ${ax - aw - 100} ${ay - 80 - up}` : '');
      armR.setAttribute('d', k3 > 0 ? `M ${ax + aw} ${ay} L ${ax + aw + 110} ${ay - 50 - up} M ${ax + aw + 70} ${ay - 32 - up * 0.6} L ${ax + aw + 100} ${ay - 80 - up}` : '');
      armL.setAttribute('opacity', k3); armR.setAttribute('opacity', k3);
      // face
      const [hx, hy, hr] = pos[2], lk = st.look || [0, 0], tl = (st.tilt || 0) + m * 14;
      face.setAttribute('transform', `translate(${hx},${hy}) rotate(${tl})`); face.setAttribute('opacity', k3);
      const blink = st.blink ? 0.15 : 1;
      eyes.forEach((e, i) => { e.setAttribute('cx', (i ? 22 : -22) + lk[0] * 6); e.setAttribute('cy', -16 + lk[1] * 5); e.setAttribute('r', 9); e.setAttribute('transform', `translate(${(i ? 22 : -22) + lk[0] * 6},${-16 + lk[1] * 5}) scale(1,${blink}) translate(${-((i ? 22 : -22) + lk[0] * 6)},${-(-16 + lk[1] * 5)})`); });
      mouth.forEach((d, i) => { const u = (i - 2) / 2; d.setAttribute('cx', u * 26); d.setAttribute('cy', 20 + mood * (1 - u * u) * 10); d.setAttribute('r', st.mouthOpen ? 5 + st.mouthOpen * 2 : 5); });
      nose.setAttribute('transform', `translate(${4 + lk[0] * 6},${2}) rotate(${18 * m + (st.noseRot || 0)}) scale(${(st.noseFlip ? -1 : 1) * (hr / 64 || 0)},1)`);
      const bw = st.brow || 0; // >0 worried
      brows.forEach((b, i) => { const sx = i ? 1 : -1; b.setAttribute('d', bw ? `M ${sx * 10} ${-34 - bw * 6} L ${sx * 34} ${-30 + bw * 4}` : ''); });
      // scarf
      const nx = (pos[1][0] + pos[2][0]) / 2, ny = pos[1][1] - r1 * 0.78 * sq;
      scarf.setAttribute('opacity', k4); note.setAttribute('opacity', k4 * (st.note === undefined ? 1 : st.note));
      const sw = r1 * 0.78 + 8;
      band.setAttribute('d', `M ${nx - sw} ${ny - 6} Q ${nx} ${ny + 18} ${nx + sw} ${ny - 6} L ${nx + sw} ${ny + 20} Q ${nx} ${ny + 46} ${nx - sw} ${ny + 20} Z`);
      const sway = Math.sin(t * 2) * 6;
      tail.setAttribute('d', `M ${nx + sw * 0.4} ${ny + 18} L ${nx + sw * 0.4 + 14 + sway} ${ny + 110} L ${nx + sw * 0.4 + 46 + sway} ${ny + 104} L ${nx + sw * 0.4 + 30} ${ny + 16} Z`);
      note.setAttribute('transform', `translate(${nx + sw * 0.4 + 30 + sway},${ny + 104}) rotate(${sway})`);
      // puddle, ice, drops
      puddle.setAttribute('rx', 90 + 200 * m); puddle.setAttribute('ry', 16 + 10 * m); puddle.setAttribute('opacity', C.clamp(m * 4, 0, 0.85));
      ice.setAttribute('opacity', st.ice || 0);
      drops.forEach((d, i) => {
        const ph = (t * 0.9 + i * 0.27) % 1, side = i % 2 ? 1 : -1;
        d.setAttribute('transform', `translate(${pos[1][0] + side * r1 * (0.6 + 0.1 * i)},${pos[1][1] + ph * (r1 + r0 * 1.6)}) scale(${0.9 + 0.3 * (i % 2)})`);
        d.setAttribute('opacity', (st.drip || 0) * (1 - ph) * (r1 > 1 ? 1 : 0));
      });
    } };
  };
  // palm tree
  E.palm = function (parent, x, y, s, flip) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})` });
    el('path', O({ d: 'M -14 0 Q 10 -200 60 -420 L 84 -414 Q 34 -200 14 0 Z', fill: '#9a6a3e', 'stroke-width': 4 }), G);
    for (const a of [-160, -120, -70, -20, 25, 70]) el('path', O({ d: 'M 0 0 Q 90 -50 190 10 Q 100 -14 0 0 Z', fill: '#4f9a5a', 'stroke-width': 3.5, transform: `translate(72,-418) rotate(${a})` }), G);
    for (const [cx, cy] of [[60, -400], [84, -396]]) el('circle', O({ cx, cy, r: 14, fill: '#7a5a2e', 'stroke-width': 3 }), G);
    return G;
  };

  // ---------- the street (day / snow / sun / night) ----------
  E.street = function (G) {
    const L = S.layers(G, ['sky', 'far', 'land', 'props', 'chars', 'fg']);
    el('rect', { x: -3000, y: -900, width: 9000, height: 2900, fill: 'url(#sunSky)' }, L.sky);
    const sun = g(L.sky);
    el('circle', { cx: 0, cy: 0, r: 330, fill: 'url(#sunGlow)' }, sun);
    const rays = g(sun);
    for (let i = 0; i < 12; i++) el('path', { d: 'M -14 -150 L 0 -230 L 14 -150 Z', fill: '#ffd95a', stroke: C.OUT, 'stroke-width': 3, transform: `rotate(${i * 30})` }, rays);
    el('circle', O({ cx: 0, cy: 0, r: 120, fill: '#ffd23f', 'stroke-width': 5 }), sun);
    const clouds = g(L.sky); T.cloud(clouds, -500, 160, 1.0); T.cloud(clouds, 1500, 300, 0.8); T.cloud(clouds, 3200, 200, 1.1);
    const snowSky = el('rect', { x: -3000, y: -900, width: 9000, height: 2900, fill: 'url(#snowSky)', opacity: 0 }, L.sky);
    const night = el('rect', { x: -3000, y: -900, width: 9000, height: 2900, fill: 'url(#nightSky)', opacity: 0 }, L.sky);
    const stars = g(L.sky, { opacity: 0 }); const r = C.rng(41);
    for (let i = 0; i < 90; i++) el('circle', { cx: -1500 + r() * 4500, cy: -500 + r() * 1300, r: 1.5 + r() * 2.5, fill: '#fff8e0', opacity: 0.5 + r() * 0.5 }, stars);
    el('circle', { cx: 860, cy: 220, r: 120, fill: 'url(#glowCold)', opacity: 0.6 }, stars); el('circle', O({ cx: 860, cy: 220, r: 48, fill: '#f6efd2', 'stroke-width': 3 }), stars);
    // far green hills with palms; a snow blanket that fades
    el('path', O({ d: 'M -3000 1400 L -3000 1080 Q -2000 920 -1000 1050 Q 0 930 1000 1040 Q 2000 910 3000 1040 Q 4000 940 5500 1060 L 5500 1400 Z', fill: '#7cbf6a', 'stroke-width': 3 }), L.far);
    el('path', O({ d: 'M -3000 1400 L -3000 1180 Q -1500 1090 0 1170 Q 1500 1080 3000 1170 Q 4200 1100 5500 1180 L 5500 1400 Z', fill: '#5fa65a', 'stroke-width': 3 }), L.far);
    const farSnow = g(L.far, { opacity: 0 });
    el('path', O({ d: 'M -3000 1400 L -3000 1080 Q -2000 920 -1000 1050 Q 0 930 1000 1040 Q 2000 910 3000 1040 Q 4000 940 5500 1060 L 5500 1400 Z', fill: '#e3ebf5', 'stroke-width': 3 }), farSnow);
    el('path', O({ d: 'M -3000 1400 L -3000 1180 Q -1500 1090 0 1170 Q 1500 1080 3000 1170 Q 4200 1100 5500 1180 L 5500 1400 Z', fill: '#ccd9ea', 'stroke-width': 3 }), farSnow);
    const farNight = el('rect', { x: -3000, y: 800, width: 9000, height: 700, fill: '#1c2150', opacity: 0 }, L.far);
    // ground: warm pavement + road; snow layer on top
    el('rect', O({ x: -3000, y: 1250, width: 9000, height: 2400, fill: '#d9c9a8' }), L.land);
    el('rect', { x: -3000, y: E.GY + 150, width: 9000, height: 2000, fill: '#9a9aa3' }, L.land);
    for (let i = 0; i < 40; i++) el('rect', { x: -3000 + i * 240, y: E.GY + 420, width: 120, height: 16, fill: '#f3ead8', opacity: 0.8 }, L.land);
    el('rect', O({ x: -3000, y: E.GY + 130, width: 9000, height: 26, fill: '#c8b896' }), L.land);
    for (const [x, fl] of [[-1600, 0], [2600, 1], [3100, 0]]) E.palm(L.land, x, E.GY - 10, 1.0, fl);
    // houses (+ the bakery)
    const caps = g(L.land);
    E.HOUSES.forEach(([x, w, h, col], i) => {
      T.house(L.land, x, E.GY, { w, h, color: col, roof: 'tile', seed: 90 + i, lit: true, doorAt: 0 });
      const ry = E.GY - h - 8;
      el('path', O({ d: `M ${x - 30} ${ry + 18} L ${x + w * 0.5} ${ry - 126} L ${x + w + 30} ${ry + 18} Q ${x + w * 0.75} ${ry - 4} ${x + w * 0.6} ${ry + 10} Q ${x + w * 0.45} ${ry - 8} ${x + w * 0.3} ${ry + 12} Q ${x + w * 0.1} ${ry} ${x - 30} ${ry + 18} Z`, fill: '#f6f9fc', 'stroke-width': 3 }), caps);
      T.stringLights(L.land, x - 10, ry + 22, x + w + 10, ry + 22, 16, 9, true);
    });
    const [bx, bw] = E.HOUSES[3];
    for (let i = 0; i < 8; i++) el('path', O({ d: `M ${bx + 20 + i * (bw - 40) / 8} ${E.GY - 300} l ${(bw - 40) / 8} 0 l 0 60 q ${-(bw - 40) / 16} 22 ${-(bw - 40) / 8} 0 Z`, fill: i % 2 ? '#fbf6ea' : '#e63946', 'stroke-width': 3 }), L.land);
    el('rect', O({ x: bx + 90, y: E.GY - 380, width: bw - 180, height: 66, rx: 12, fill: '#7a4a2a', 'stroke-width': 4 }), L.land);
    S.text(L.land, bx + bw / 2, E.GY - 332, 'PADARIA', 44, '#ffe9b0');
    // the shade tree (a mango tree) at the end of the street, with a patch of snow under it
    T.tree(L.land, E.SHADE, E.GY + 40, 1.6);
    const patch = el('path', O({ d: `M ${E.SHADE - 260} ${E.GY + 60} Q ${E.SHADE - 200} ${E.GY + 10} ${E.SHADE - 60} ${E.GY + 20} Q ${E.SHADE + 80} ${E.GY - 4} ${E.SHADE + 240} ${E.GY + 50} Q ${E.SHADE} ${E.GY + 90} ${E.SHADE - 260} ${E.GY + 60} Z`, fill: '#f6f9fc', 'stroke-width': 3 }), L.land);
    el('ellipse', { cx: E.SHADE, cy: E.GY + 50, rx: 380, ry: 60, fill: '#000', opacity: 0.12 }, L.land);
    // street lamps
    for (const x of [-1250, -280, 1200, 1650]) {
      const lp = g(L.land); el('rect', O({ x: x - 8, y: E.GY - 380, width: 16, height: 400, fill: '#2b2d33' }), lp);
      el('path', O({ d: `M ${x - 24} ${E.GY - 380} L ${x - 16} ${E.GY - 420} L ${x + 16} ${E.GY - 420} L ${x + 24} ${E.GY - 380} Z`, fill: '#ffe08a', 'stroke-width': 3 }), lp);
    }
    const lampGlow = g(L.land, { opacity: 0 });
    for (const x of [-1250, -280, 1200, 1650]) el('circle', { cx: x, cy: E.GY - 400, r: 140, fill: 'url(#glowWarm)' }, lampGlow);
    // snow on the ground
    const groundSnow = g(L.land);
    el('path', O({ d: `M -3000 ${E.GY - 4} Q -1500 ${E.GY - 26} 0 ${E.GY - 6} T 3000 ${E.GY - 8} T 6000 ${E.GY - 6} L 6000 ${E.GY + 2400} L -3000 ${E.GY + 2400} Z`, fill: '#f3f7fb', 'stroke-width': 3 }), groundSnow);
    for (let i = 0; i < 120; i++) { const x = -3000 + r() * 9000, y = E.GY + 80 + r() * 1200; el('ellipse', { cx: x, cy: y, rx: 30 + r() * 50, ry: 6 + r() * 6, fill: '#c7d5e8', opacity: 0.6 }, groundSnow); }
    // screen-space weather
    const fx = g(G);
    const heat = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#ffb050', opacity: 0, style: 'mix-blend-mode:soft-light' }, fx);
    const tint = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#10153a', opacity: 0 }, fx);
    const snow = W.snowfall(fx, 200, 8);
    const Ls = [[L.sky, 0.08], [L.far, 0.4], [L.land, 1], [L.props, 1], [L.chars, 1], [L.fg, 1.15]];
    return {
      L, Ls,
      // st: snowSky 0..1, cover 0..1 (snow on ground/roofs), snow (falling), sun 0..1, night 0..1, heat, patch
      update(ta, st) {
        st = st || {};
        const nk = st.night || 0, cov = st.cover || 0;
        snowSky.setAttribute('opacity', st.snowSky || 0);
        night.setAttribute('opacity', nk); stars.setAttribute('opacity', nk); farNight.setAttribute('opacity', nk * 0.45);
        tint.setAttribute('opacity', nk * 0.3); lampGlow.setAttribute('opacity', nk);
        const sk = (st.sun || 0) * (1 - nk);
        sun.setAttribute('transform', `translate(${st.sunX === undefined ? 760 : st.sunX},${st.sunY === undefined ? 260 : st.sunY}) scale(${0.8 + 0.25 * sk})`); sun.setAttribute('opacity', sk);
        rays.setAttribute('transform', `rotate(${ta * 12}) scale(${1 + 0.05 * Math.sin(ta * 4)})`);
        clouds.setAttribute('opacity', 1 - (st.snowSky || 0)); clouds.setAttribute('transform', `translate(${ta * 6},0)`);
        farSnow.setAttribute('opacity', cov); caps.setAttribute('opacity', cov); groundSnow.setAttribute('opacity', cov);
        patch.setAttribute('opacity', st.patch === undefined ? cov : st.patch);
        snow(ta, st.snow || 0);
        heat.setAttribute('opacity', st.heat || 0);
      },
      cam(c) { C.cam(Ls, c); },
    };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: 'url(#sunSky)' }, G);
    const snow = W.snowfall(g(G), 60, 2);
    const pa = E.parasol(g(G));
    const sm = E.snowman(g(G));
    const ts = lines.map((l, i) => S.text(G, 540, 1240 + i * 100, l, 86, '#fff3b0'));
    return { ts, sm, pa, snow };
  };
})();
