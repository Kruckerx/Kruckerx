/* Cenários e utilidades do episódio "O Cachorro que Entregava Cartas". */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, W = C.Serra, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.mixCam = (a, b, k) => ({ x: C.lerp(a.x, b.x, k), y: C.lerp(a.y, b.y, k), zoom: C.lerp(a.zoom, b.zoom, k), fx: 540, fy: 960 });
  E.GY = 1400; E.FY = 1470;
  // street layout: [x, w, h, colour] ; index 1 = seu Tião's house
  E.HOUSES = [[-1300, 420, 560, '#f2c14e'], [-860, 460, 600, '#6fa8c7'], [-380, 420, 540, '#e99a8c'], [60, 440, 620, '#9bcfb0'], [520, 420, 560, '#f3ead6'], [960, 460, 600, '#b59ac9'], [1440, 420, 560, '#f0a35e'], [1880, 440, 600, '#e4d36b']];
  E.door = i => E.HOUSES[i][0] + 30 + (E.HOUSES[i][1] - 60) * 0.25;
  E.LURDES = [2700, 380, 500];
  E.LDOOR = 2700 + 30 + (380 - 60) * 0.75;
  E.TREE = 3600;

  E.defs = function (svg) {
    T.defs(svg);
    const d = svg.querySelector('defs');
    const sk = el('linearGradient', { id: 'nightSky', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    el('stop', { offset: 0, 'stop-color': '#151a3d' }, sk); el('stop', { offset: 0.65, 'stop-color': '#2d2f63' }, sk); el('stop', { offset: 1, 'stop-color': '#5b4f86' }, sk);
    const dk = el('linearGradient', { id: 'duskSky', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    el('stop', { offset: 0, 'stop-color': '#3f4a8a' }, dk); el('stop', { offset: 0.6, 'stop-color': '#b58aa8' }, dk); el('stop', { offset: 1, 'stop-color': '#f3b88f' }, dk);
  };

  E.envelope = function (parent, s) {
    const G = g(parent);
    el('rect', O({ x: -40, y: -26, width: 80, height: 52, rx: 4, fill: '#fbf6ea', 'stroke-width': 3 }), G);
    el('path', { d: 'M -40 -26 L 0 6 L 40 -26', stroke: C.OUT, 'stroke-width': 3, fill: 'none' }, G);
    el('circle', O({ cx: 0, cy: 4, r: 8, fill: '#c0392b', 'stroke-width': 2 }), G);
    return G;
  };
  E.lantern = function (parent) {
    const G = g(parent);
    el('circle', { cx: 0, cy: 30, r: 150, fill: 'url(#glowWarm)', opacity: 0.9 }, G);
    el('path', { d: 'M 0 -10 L 0 6', stroke: C.OUT, 'stroke-width': 4 }, G);
    el('rect', O({ x: -18, y: 6, width: 36, height: 50, rx: 6, fill: '#ffe08a', 'stroke-width': 3.5 }), G);
    el('rect', O({ x: -22, y: 2, width: 44, height: 10, rx: 3, fill: '#3d3a3a', 'stroke-width': 2.5 }), G);
    el('rect', O({ x: -22, y: 54, width: 44, height: 8, rx: 3, fill: '#3d3a3a', 'stroke-width': 2.5 }), G);
    return G;
  };
  E.mailbag = function (parent) {
    const G = g(parent);
    el('rect', O({ x: -55, y: -40, width: 110, height: 80, rx: 12, fill: '#8a5a32', 'stroke-width': 3.5 }), G);
    el('path', O({ d: 'M -55 -28 L 55 -28 L 55 0 Q 0 16 -55 0 Z', fill: '#a0703f', 'stroke-width': 3 }), G);
    el('rect', { x: -30, y: -56, width: 34, height: 24, fill: '#fbf6ea', stroke: C.OUT, 'stroke-width': 2.5, transform: 'rotate(-10,-13,-44)' }, G);
    el('rect', { x: 0, y: -54, width: 34, height: 24, fill: '#f6e3c0', stroke: C.OUT, 'stroke-width': 2.5, transform: 'rotate(8,17,-42)' }, G);
    el('circle', O({ cx: 0, cy: 0, r: 7, fill: '#f2c14e', 'stroke-width': 2 }), G);
    return G;
  };
  E.crutch = function (parent) {
    const G = g(parent);
    el('path', { d: 'M 0 0 L 0 -300', stroke: C.OUT, 'stroke-width': 16, 'stroke-linecap': 'round' }, G);
    el('path', { d: 'M 0 0 L 0 -300', stroke: '#c9a06a', 'stroke-width': 10, 'stroke-linecap': 'round' }, G);
    el('rect', O({ x: -34, y: -312, width: 68, height: 18, rx: 9, fill: '#5a4a44', 'stroke-width': 3 }), G);
    el('rect', O({ x: -14, y: -170, width: 28, height: 12, rx: 5, fill: '#5a4a44', 'stroke-width': 2.5 }), G);
    return G;
  };
  E.tree = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -24, y: -70, width: 48, height: 70, fill: '#6b4426' }), G);
    for (const [w, yy, h] of [[300, -70, 220], [240, -220, 200], [180, -360, 180], [120, -480, 150]]) el('path', O({ d: `M ${-w} ${yy} L 0 ${yy - h} L ${w} ${yy} Q 0 ${yy + 24} ${-w} ${yy} Z`, fill: '#2f6b45', 'stroke-width': 4 }), G);
    for (const [w, yy] of [[300, -70], [240, -220], [180, -360], [120, -480]]) el('path', { d: `M ${-w + 20} ${yy - 4} Q 0 ${yy + 14} ${w - 20} ${yy - 4} L ${w - 50} ${yy - 30} Q 0 ${yy - 10} ${-w + 50} ${yy - 30} Z`, fill: '#f4f7fb', opacity: 0.9 }, G);
    const bulbs = [];
    const r = C.rng(12);
    for (let i = 0; i < 26; i++) { const yy = -110 - r() * 480, hw = 260 * (1 - (-yy - 70) / 620), x2 = (r() * 2 - 1) * hw * 0.8; bulbs.push(el('circle', O({ cx: x2, cy: yy, r: 12, fill: ['#e63946', '#f9dc5c', '#457b9d', '#f4a261'][i % 4], 'stroke-width': 2.5 }), G)); }
    const glow = el('circle', { cx: 0, cy: -660, r: 130, fill: 'url(#glowWarm)' }, G);
    el('path', { d: C.star(0, -660, 50, 22), fill: '#ffd45a', stroke: C.OUT, 'stroke-width': 4 }, G);
    return { G, set: t => bulbs.forEach((b, i) => b.setAttribute('opacity', 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7))) };
  };

  // ---------- the snowy street ----------
  E.street = function (G) {
    const L = S.layers(G, ['sky', 'far', 'land', 'props', 'chars', 'fg']);
    el('rect', { x: -3000, y: -600, width: 9000, height: 2600, fill: 'url(#duskSky)' }, L.sky);
    const night = el('rect', { x: -3000, y: -600, width: 9000, height: 2600, fill: 'url(#nightSky)', opacity: 0 }, L.sky);
    const stars = g(L.sky, { opacity: 0 }); const r = C.rng(41);
    for (let i = 0; i < 90; i++) el('circle', { cx: -1500 + r() * 4500, cy: -300 + r() * 1100, r: 1.5 + r() * 2.5, fill: '#fff8e0', opacity: 0.5 + r() * 0.5 }, stars);
    el('circle', { cx: 860, cy: 260, r: 120, fill: 'url(#glowCold)', opacity: 0.6 }, stars); el('circle', O({ cx: 860, cy: 260, r: 48, fill: '#f6efd2', 'stroke-width': 3 }), stars);
    // far snowy hills with tiny lit windows
    el('path', O({ d: 'M -3000 1400 L -3000 1080 Q -2000 900 -1000 1050 Q 0 920 1000 1040 Q 2000 900 3000 1040 Q 4000 930 5500 1060 L 5500 1400 Z', fill: '#c9d6e8', 'stroke-width': 3 }), L.far);
    el('path', O({ d: 'M -3000 1400 L -3000 1180 Q -1500 1090 0 1170 Q 1500 1080 3000 1170 Q 4200 1100 5500 1180 L 5500 1400 Z', fill: '#b3c3da', 'stroke-width': 3 }), L.far);
    for (let i = 0; i < 40; i++) el('rect', { x: -2500 + r() * 7500, y: 1060 + r() * 120, width: 8, height: 8, fill: '#ffd98a', opacity: 0.8 }, L.far);
    const farNight = el('rect', { x: -3000, y: 800, width: 9000, height: 700, fill: '#1c2150', opacity: 0 }, L.far);
    // ground
    el('rect', O({ x: -3000, y: 1250, width: 9000, height: 2400, fill: '#e3ebf5' }), L.land);
    // houses
    const lights = [];
    E.HOUSES.forEach(([x, w, h, col], i) => {
      T.house(L.land, x, E.GY, { w, h, color: col, roof: 'tile', seed: 90 + i, lit: true, doorAt: 0 });
      const ry = E.GY - h - 8;
      el('path', O({ d: `M ${x - 30} ${ry + 18} L ${x + w * 0.5} ${ry - 126} L ${x + w + 30} ${ry + 18} Q ${x + w * 0.75} ${ry - 4} ${x + w * 0.6} ${ry + 10} Q ${x + w * 0.45} ${ry - 8} ${x + w * 0.3} ${ry + 12} Q ${x + w * 0.1} ${ry} ${x - 30} ${ry + 18} Z`, fill: '#f6f9fc', 'stroke-width': 3 }), L.land);
      lights.push(T.stringLights(L.land, x - 10, ry + 22, x + w + 10, ry + 22, 16, 9, true));
      // wreath on the door
      const dx = E.door(i), wr = g(L.land, { transform: `translate(${dx},${E.GY - 200})` });
      el('circle', O({ cx: 0, cy: 0, r: 30, fill: 'none', stroke: '#2f6b45', 'stroke-width': 16 }), wr);
      el('circle', { cx: 0, cy: 0, r: 30, fill: 'none', stroke: C.OUT, 'stroke-width': 2 }, wr);
      el('path', O({ d: 'M -12 26 L 0 18 L 12 26 L 6 40 L 0 30 L -6 40 Z', fill: '#c0392b', 'stroke-width': 2 }), wr);
    });
    // dona Lurdes' little house: no decorations, one dim window
    const [lx, lw, lh] = E.LURDES;
    T.house(L.land, lx, E.GY, { w: lw, h: lh, color: '#8fa8b8', roof: 'tile', seed: 99, lit: false, doorAt: 1 });
    el('path', O({ d: `M ${lx - 30} ${E.GY - lh + 10} L ${lx + lw * 0.5} ${E.GY - lh - 134} L ${lx + lw + 30} ${E.GY - lh + 10} Q ${lx + lw * 0.5} ${E.GY - lh - 10} ${lx - 30} ${E.GY - lh + 10} Z`, fill: '#f6f9fc', 'stroke-width': 3 }), L.land);
    const lWin = el('rect', { x: lx + 50, y: E.GY - 340, width: 120, height: 156, fill: '#ffcf7a', opacity: 0.25 }, L.land);
    const lDoor = el('rect', O({ x: E.LDOOR - 50, y: E.GY - 230, width: 100, height: 186, fill: '#ffe2a0', opacity: 0 }), L.land);
    // square with the Christmas tree + bench
    const tree = E.tree(L.land, E.TREE, E.GY + 20, 1.0);
    T.bench(L.land, E.TREE - 420, E.GY + 30, 0.9, true);
    // street lamps
    for (const x of [-1100, -150, 760, 1660, 2500, 3200]) {
      const lp = g(L.land); el('rect', O({ x: x - 8, y: E.GY - 380, width: 16, height: 400, fill: '#2b2d33' }), lp);
      el('circle', { cx: x, cy: E.GY - 400, r: 120, fill: 'url(#glowWarm)', opacity: 0.6 }, lp);
      el('path', O({ d: `M ${x - 24} ${E.GY - 380} L ${x - 16} ${E.GY - 420} L ${x + 16} ${E.GY - 420} L ${x + 24} ${E.GY - 380} Z`, fill: '#ffe08a', 'stroke-width': 3 }), lp);
    }
    // snow banks in front + road snow texture
    el('path', O({ d: `M -3000 ${E.GY - 4} Q -1500 ${E.GY - 26} 0 ${E.GY - 6} T 3000 ${E.GY - 8} T 6000 ${E.GY - 6} L 6000 ${E.GY + 40} L -3000 ${E.GY + 40} Z`, fill: '#f6f9fc', 'stroke-width': 3 }), L.land);
    for (let i = 0; i < 120; i++) { const x = -3000 + r() * 9000, y = E.GY + 80 + r() * 1200; el('ellipse', { cx: x, cy: y, rx: 30 + r() * 50, ry: 6 + r() * 6, fill: '#c7d5e8', opacity: 0.6 }, L.land); }
    // screen-space weather
    const fx = g(G);
    const tint = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#10153a', opacity: 0 }, fx);
    const snow = W.snowfall(fx, 220, 8);
    const fog = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#dfe7f2', opacity: 0 }, fx);
    const Ls = [[L.sky, 0.08], [L.far, 0.4], [L.land, 1], [L.props, 1], [L.chars, 1], [L.fg, 1.15]];
    return {
      L, Ls, tree,
      update(ta, st) {
        st = st || {};
        const nk = st.night || 0;
        night.setAttribute('opacity', nk); stars.setAttribute('opacity', nk); farNight.setAttribute('opacity', nk * 0.45);
        tint.setAttribute('opacity', nk * 0.3);
        snow(ta * (st.wind ? 2.4 : 1), st.snow === undefined ? 0.35 : st.snow);
        fog.setAttribute('opacity', st.fog || 0);
        lWin.setAttribute('opacity', st.lurdesWin === undefined ? 0.25 : st.lurdesWin);
        lDoor.setAttribute('opacity', st.lurdesDoor || 0);
        tree.set(ta);
      },
      cam(c) { C.cam(Ls, c); },
    };
  };

  // ---------- seu Tião's dining room ----------
  E.dining = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#c9574a', wall2: '#7a3a2e', pattern: '#e9b46a', floor: '#8a5a34', floorY: 1560 });
    S.window(L.back, { x: 200, y: 720, w: 300, h: 380, view: 'night', curtain: '#2f6b45' });
    const snowWin = g(L.back); const r = C.rng(7); const flakes = [];
    for (let i = 0; i < 30; i++) flakes.push({ e: el('circle', { r: 3 + r() * 4, fill: '#fff' }, snowWin), x: 60 + r() * 280, y: r() * 380, sp: 40 + r() * 50 });
    // garland + a small tree in the corner
    T.stringLights(L.back, -200, 380, 1300, 380, 60, 22, true);
    E.tree(L.back, 900, 1500, 0.55);
    S.picture(L.back, 560, 620, 220, 160, '#cfe3e0');
    // table with food (top at TY)
    const TY = 1330;
    el('rect', O({ x: 60, y: TY - 26, width: 960, height: 40, rx: 10, fill: '#f6efe0' }), L.front);
    el('path', O({ d: `M 60 ${TY + 14} L 1020 ${TY + 14} L 1040 ${TY + 420} L 40 ${TY + 420} Z`, fill: '#f6efe0' }), L.front);
    el('path', { d: `M 60 ${TY + 60} Q 300 ${TY + 100} 540 ${TY + 60} T 1020 ${TY + 60}`, stroke: '#c0392b', 'stroke-width': 14, fill: 'none' }, L.front);
    // turkey
    const tk = g(L.front, { transform: `translate(540,${TY - 30})` });
    el('ellipse', O({ cx: 0, cy: 10, rx: 130, ry: 22, fill: '#e8e4dc' }), tk);
    el('ellipse', O({ cx: 0, cy: -30, rx: 95, ry: 58, fill: '#c9783a' }), tk);
    el('ellipse', { cx: -24, cy: -54, rx: 40, ry: 16, fill: '#fff', opacity: 0.3 }, tk);
    for (const sx of [-1, 1]) { el('path', O({ d: `M ${sx * 70} -40 L ${sx * 120} -76`, stroke: C.OUT, 'stroke-width': 14, 'stroke-linecap': 'round' }), tk); el('path', { d: `M ${sx * 70} -40 L ${sx * 120} -76`, stroke: '#f3ead8', 'stroke-width': 8, 'stroke-linecap': 'round' }, tk); }
    // bowls, glasses, candles
    for (const [x, c] of [[230, '#e07a5f'], [360, '#6a994e'], [720, '#f4a261'], [850, '#e63946']]) { el('ellipse', O({ cx: x, cy: TY - 30, rx: 50, ry: 16, fill: c }), L.front); el('path', O({ d: `M ${x - 52} ${TY - 30} Q ${x} ${TY + 16} ${x + 52} ${TY - 30} Z`, fill: '#f3ead8' }), L.front); }
    const flames = [];
    for (const x of [150, 640, 950]) { el('rect', O({ x: x - 9, y: TY - 110, width: 18, height: 84, fill: '#fbf6ea' }), L.front); el('circle', { cx: x, cy: TY - 124, r: 60, fill: 'url(#glowWarm)' }, L.front); flames.push([el('path', O({ d: '', fill: '#ffcf5a', 'stroke-width': 2 }), L.front), x]); }
    const warm = el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#ffb050', opacity: 0.22, style: 'mix-blend-mode:soft-light' }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return {
      L, Ls, TY,
      update(ta) {
        flakes.forEach(f => { f.e.setAttribute('cx', f.x + Math.sin(ta + f.x) * 8); f.e.setAttribute('cy', 530 + ((f.y + ta * f.sp) % 380)); });
        flames.forEach(([p, x], i) => { const w = 10 + Math.sin(ta * 9 + i) * 2, h = 30 + Math.sin(ta * 7 + i * 2) * 5; p.setAttribute('d', `M ${x} ${TY - 112 - h} Q ${x + w} ${TY - 116} ${x} ${TY - 108} Q ${x - w} ${TY - 116} ${x} ${TY - 112 - h} Z`); });
      },
      cam(c) { C.cam(Ls, c); },
    };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: 'url(#nightSky)' }, G);
    const snow = W.snowfall(g(G), 80, 2);
    const dog = R.dog(g(G), { collar: '#c0392b' });
    const env = E.envelope(g(G));
    const ts = lines.map((l, i) => S.text(G, 540, 1040 + i * 100, l, 86, '#ffe27a'));
    return { ts, dog, env, snow };
  };
})();
