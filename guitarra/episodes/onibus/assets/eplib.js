/* Cenários e utilidades do episódio "O Ônibus que Parava pra Ninguém". */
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
  E.HANG = { L: { sh: -6, el: 6, hand: 0 }, R: { sh: 6, el: -6, hand: 0 } };
  E.on = (t, a, b, f) => { f = f || 0.3; return C.smooth((t - a) / f) * (1 - C.smooth((t - b + f) / f)); };
  E.k = (t, a, d) => C.ease((t - a) / d);
  E.at = (Rr, st, side, wx, wy) => E.reach(Rr, side, (wx - st.x) / st.scale, (wy - st.y) / st.scale);
  E.fade = (G, col) => { const r = C.overlay(G, col); return k => r.setAttribute('opacity', C.clamp(k, 0, 1)); };
  E.heart = (p) => { const G = g(p); el('path', O({ d: 'M 0 30 C -60 -10 -40 -56 0 -28 C 40 -56 60 -10 0 30 Z', fill: '#ff6b6b' }), G); return G; };

  const YEL = '#f2b134', RED = '#d9482f', CRM = '#fbf0dc';
  E.sky = (p, day) => { const pal = day ? T.PAL.day : T.PAL.night; el('rect', { x: -6000, y: -3000, width: 14000, height: 6000, fill: pal.skyTop }, p); el('rect', { x: -6000, y: 500, width: 14000, height: 1400, fill: day ? pal.skyMid : '#2b2c58' }, p); if (!day) { for (let i = 0; i < 90; i++) { const r = C.rng(40 + i); el('circle', { cx: -1500 + r() * 4500, cy: -500 + r() * 1300, r: 2 + r() * 3, fill: '#fff3cf', opacity: 0.4 + r() * 0.5 }, p); } } };

  // ---------- o ônibus por fora (frente à direita; chão em y=0; porta da frente em x≈1550) ----------
  E.DOOR = 1555;
  E.busOut = function (parent, o) {
    o = o || {}; const G = g(parent), b = g(G);
    el('ellipse', { cx: 950, cy: 6, rx: 1040, ry: 26, fill: '#000', opacity: 0.35 }, G); G.appendChild(b);
    el('path', O({ d: 'M 20 -60 L 20 -800 Q 20 -870 90 -870 L 1790 -870 Q 1890 -870 1905 -770 L 1925 -330 L 1925 -60 Z', fill: CRM, 'stroke-width': 8 }), b);
    el('path', { d: 'M 22 -350 L 1924 -350 L 1924 -62 L 22 -62 Z', fill: RED }, b); el('path', { d: 'M 22 -380 H 1922 V -340 H 22 Z', fill: YEL }, b); el('path', { d: 'M 22 -350 H 1924', stroke: C.OUT, 'stroke-width': 5 }, b);
    const ws = []; const win = (x, w) => { const id = C.uid('bw'); el('rect', O({ x, y: -740, width: w, height: 300, rx: 22, fill: '#ffe9b0', 'stroke-width': 7 }), b); const cp = el('clipPath', { id }, b); el('rect', { x: x + 4, y: -736, width: w - 8, height: 292, rx: 18 }, cp); const W = g(b, { 'clip-path': `url(#${id})` }); el('rect', { x: x - 5, y: -500, width: w + 10, height: 80, fill: '#3f6f9a' }, W); ws.push({ W, x: x + w / 2 }); el('path', { d: `M ${x + 24} -470 L ${x + 90} -715 M ${x + 60} -470 L ${x + 126} -715`, stroke: '#fff', 'stroke-width': 14, opacity: 0.25 }, b); };
    for (let i = 0; i < 5; i++) win(90 + i * 262, 232);
    // porta
    el('rect', O({ x: 1430, y: -760, width: 250, height: 720, rx: 14, fill: '#ffe2a0', 'stroke-width': 7 }), b); el('path', O({ d: 'M 1440 -40 L 1670 -40 L 1670 -110 L 1500 -110 L 1500 -180 L 1440 -180 Z', fill: '#8a7a6a', 'stroke-width': 4 }), b); el('path', { d: 'M 1520 -180 L 1520 -620', stroke: YEL, 'stroke-width': 14 }, b);
    const inn = g(b), lv = [0, 1].map(s => { const q = g(b); el('rect', O({ x: 0, y: -752, width: 121, height: 706, rx: 8, fill: '#c43f28', 'stroke-width': 6 }), q); el('rect', O({ x: 18, y: -725, width: 85, height: 470, rx: 10, fill: '#8fb0c8', 'stroke-width': 4 }), q); el('path', { d: 'M 34 -300 L 80 -700', stroke: '#fff', 'stroke-width': 12, opacity: 0.35 }, q); return q; });
    // janela do motorista, frente e letreiro
    el('path', O({ d: 'M 1712 -740 L 1840 -740 Q 1868 -740 1872 -710 L 1892 -440 L 1712 -440 Z', fill: '#cfe3ee', 'stroke-width': 7 }), b); el('path', O({ d: 'M 1905 -640 L 1960 -640 L 1960 -500 L 1912 -500 Z', fill: '#3a3f4a', 'stroke-width': 5 }), b);
    el('rect', O({ x: 480, y: -850, width: 620, height: 84, rx: 10, fill: '#1c1c24', 'stroke-width': 5 }), b); S.text(b, 790, -785, o.sign || '13 · ÚLTIMO DA NOITE', 50, '#ffb52e', { stroke: 'none' });
    const wh = [340, 1290].map(x => { el('path', { d: `M ${x - 140} -62 A 140 140 0 0 1 ${x + 140} -62 Z`, fill: '#241a18' }, b); const q = g(G); el('circle', O({ cx: 0, cy: 0, r: 100, fill: '#2b2730', 'stroke-width': 7 }), q); el('circle', O({ cx: 0, cy: 0, r: 52, fill: '#b9bfc8', 'stroke-width': 5 }), q); for (let i = 0; i < 6; i++) el('circle', { cx: 32 * Math.cos(i * 1.047), cy: 32 * Math.sin(i * 1.047), r: 7, fill: '#5a5f6a' }, q); return [q, x]; });
    el('path', O({ d: 'M 1900 -250 L 1926 -250 L 1926 -160 L 1900 -160 Z', fill: '#fff3c0', 'stroke-width': 5 }), b); el('rect', O({ x: 14, y: -250, width: 24, height: 90, fill: '#ff5a4a', 'stroke-width': 5 }), b);
    const beam = el('path', { d: 'M 1926 -240 L 2900 -420 L 2900 40 L 1926 -165 Z', fill: '#fff0b0', opacity: 0.22 }, G);
    return { G, b, ws, inn, beam, set(x, y, s, dr, roll, bob) { G.setAttribute('transform', `translate(${x},${y}) scale(${s})`); b.setAttribute('transform', `translate(0,${bob || 0})`); lv[0].setAttribute('transform', `translate(1434,0) scale(${1 - dr * 0.78},1)`); lv[1].setAttribute('transform', `translate(${1676 - 121 * (1 - dr * 0.78)},0) scale(${1 - dr * 0.78},1)`); wh.forEach(([q, wx]) => q.setAttribute('transform', `translate(${wx},-94) rotate(${roll || 0})`)); } };
  };

  // ---------- o ponto vazio ----------
  E.ROAD = 1590;
  E.stop = function (G, o) {
    o = o || {}; const L = S.layers(G, ['sky', 'far', 'mid', 'bus', 'walk', 'chars', 'front', 'fx']); E.sky(L.sky, o.day); if (!o.day && !o.rain) { el('circle', { cx: 300, cy: 260, r: 190, fill: 'url(#glowCold)', opacity: 0.6 }, L.sky); el('circle', O({ cx: 300, cy: 260, r: 62, fill: '#f6e7b5', 'stroke-width': 4 }), L.sky); }
    for (let i = 0; i < 16; i++) { const r = C.rng(300 + i); el('rect', { x: -2400 + i * 330, y: 900 - r() * 260, width: 200 + r() * 120, height: 900, fill: '#232650' }, L.far); for (let k = 0; k < 4; k++) if (r() > 0.55) el('rect', { x: -2360 + i * 330 + k * 44, y: 960 + r() * 160, width: 22, height: 30, fill: '#ffd98a', opacity: 0.7 }, L.far); }
    for (let i = 0; i < 14; i++) T.tree(L.mid, -2300 + i * 390, 1350, 1.2 + (i % 3) * 0.3, !o.day, i % 2 ? '#24503f' : '#2c5a45');
    el('rect', O({ x: -6000, y: 1310, width: 14000, height: 60, fill: '#5b5876' }), L.mid); el('rect', { x: -6000, y: 1368, width: 14000, height: 260, fill: '#3b3a50' }, L.mid); for (let i = 0; i < 40; i++) el('rect', { x: -5000 + i * 300, y: 1450, width: 150, height: 14, fill: '#e8c860', opacity: 0.75 }, L.mid);
    el('rect', O({ x: -6000, y: 1618, width: 14000, height: 46, fill: '#a9a2b8' }), L.walk); el('rect', { x: -6000, y: 1660, width: 14000, height: 1400, fill: '#77708e' }, L.walk); for (let i = 0; i < 60; i++) el('path', { d: `M ${-5000 + i * 180} 1662 l -70 900`, stroke: '#645d7c', 'stroke-width': 5 }, L.walk); for (let j = 1; j < 5; j++) el('path', { d: `M -6000 ${1662 + j * 90} H 8000`, stroke: '#645d7c', 'stroke-width': 5 }, L.walk);
    const P = g(L.front, { transform: 'translate(170,1740)' }); el('rect', O({ x: -13, y: -760, width: 26, height: 760, fill: '#8a93a6' }), P); el('rect', O({ x: -96, y: -900, width: 192, height: 190, rx: 20, fill: '#2f6fb0', 'stroke-width': 7 }), P); S.text(P, 0, -830, 'PONTO', 48, '#fbf6ea', { stroke: 'none' }); el('path', O({ d: 'M -46 -800 h 92 v 52 h -92 Z', fill: '#fbf6ea', 'stroke-width': 4 }), P); el('circle', { cx: -24, cy: -744, r: 9, fill: C.OUT }, P); el('circle', { cx: 24, cy: -744, r: 9, fill: C.OUT }, P);
    T.bench(L.front, -130, 1770, 1.25, !o.day);
    const lamp = g(L.front, { transform: 'translate(930,1760)' }); el('path', O({ d: 'M -12 0 L -8 -980 Q -4 -1040 -90 -1040 L -90 -1022 Q -24 -1022 -24 -980 L -26 0 Z', fill: '#4a4f66' }), lamp); el('path', O({ d: 'M -150 -1012 L -60 -1012 L -80 -1046 L -130 -1046 Z', fill: '#4a4f66' }), lamp);
    const nt = E.nite(L.fx, o.day ? 0 : 0.17), cone = el('path', { d: 'M 790 748 L 850 748 L 1130 1800 L 380 1800 Z', fill: '#ffe9a8', opacity: 0.16 }, L.fx), gl = el('circle', { cx: 822, cy: 752, r: 150, fill: 'url(#glowWarm)', opacity: 0.9 }, L.fx); void nt; if (o.day) { cone.remove(); gl.remove(); }
    const Ls = [[L.sky, 0.1], [L.far, 0.35], [L.mid, 1], [L.bus, 1], [L.walk, 1], [L.chars, 1], [L.front, 1], [L.fx, 1]];
    return { L, flick(ta) { const k = Math.sin(ta * 31) > 0.93 || Math.sin(ta * 7.3) > 0.985 ? 0.35 : 1; cone.setAttribute('opacity', 0.16 * k); gl.setAttribute('opacity', 0.9 * k); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- por dentro, de lado ----------
  E.inside = function (G, o) {
    o = o || {}; const L = S.layers(G, ['out', 'back', 'chars', 'front', 'chars2', 'fx']), FY = E.FLOOR; el('rect', { x: -2000, y: 400, width: 5200, height: 900, fill: o.day ? '#a9d4ea' : '#232650' }, L.out);
    const lights = []; for (let i = 0; i < 16; i++) { const r = C.rng(700 + i); lights.push([el(i % 3 ? 'circle' : 'rect', i % 3 ? { cx: 0, cy: 0, r: 12 + r() * 16, fill: o.day ? '#fff' : ['#ffd98a', '#ff8a6a', '#9fc4ff'][i % 3], opacity: 0.75 } : { x: 0, y: 0, width: 130, height: 420, fill: o.day ? '#d9b88a' : '#1a1c3e' }, L.out), r() * 3000, i % 3 ? 760 + r() * 260 : 780, i % 3 ? 1 : 0.6]); }
    const wall = []; let d = 'M -2000 300 H 3200 V 2400 H -2000 Z'; for (let i = -4; i < 8; i++) { const x = -60 + i * 330; if (i === 4) continue; wall.push(x); d += ` M ${x} 760 V 1130 H ${x + 280} V 760 Z`; } el('path', { d, fill: '#d8e0da', 'fill-rule': 'evenodd' }, L.back); for (const x of wall) { el('rect', O({ x, y: 760, width: 280, height: 370, rx: 24, fill: 'none', 'stroke-width': 9 }), L.back); el('path', { d: `M ${x} 880 H ${x + 280}`, stroke: C.OUT, 'stroke-width': 6 }, L.back); }
    el('rect', { x: -2000, y: 1190, width: 5200, height: 380, fill: '#4f8fa8' }, L.back); el('path', { d: 'M -2000 1190 H 3200', stroke: C.OUT, 'stroke-width': 6 }, L.back); el('rect', O({ x: -2000, y: FY, width: 5200, height: 900, fill: '#6f6a7c' }), L.back); for (let i = 0; i < 26; i++) el('path', { d: `M -2000 ${FY + 24 + i * 30} H 3200`, stroke: '#625d70', 'stroke-width': 6 }, L.back);
    el('rect', O({ x: -2000, y: -1500, width: 5200, height: 2040, fill: '#eef2ec' }), L.back); for (let i = 0; i < 8; i++) { el('rect', O({ x: -900 + i * 420, y: 480, width: 250, height: 34, rx: 16, fill: '#fffbe0', 'stroke-width': 4 }), L.back); }
    // porta aberta na parede do fundo
    const dx = 1262; el('rect', O({ x: dx, y: 620, width: 270, height: FY - 620, fill: '#c43f28', 'stroke-width': 8 }), L.back); const dk = g(L.back); el('rect', { x: dx + 14, y: 636, width: 242, height: FY - 650, fill: o.day ? '#a9d4ea' : '#171a38' }, dk); const lf = g(L.back); el('rect', O({ x: 0, y: 636, width: 121, height: FY - 644, fill: '#c43f28', 'stroke-width': 5 }), lf); el('rect', O({ x: 18, y: 670, width: 85, height: 560, rx: 8, fill: '#51688a', 'stroke-width': 4 }), lf); const rt = lf.cloneNode(true); L.back.appendChild(rt);
    el('path', { d: 'M -2000 640 H 3200', stroke: YEL, 'stroke-width': 18 }, L.back); const st = []; for (let i = 0; i < 12; i++) { const q = g(L.back); el('path', { d: 'M 0 0 V 80', stroke: '#5a5f6a', 'stroke-width': 9 }, q); el('path', { d: 'M 0 76 L -26 126 H 26 Z', stroke: '#e8604c', 'stroke-width': 11, fill: 'none', 'stroke-linejoin': 'round' }, q); st.push([q, -860 + i * 190]); }
    for (const x of [-420, 420, 1200]) el('path', { d: `M ${x} 540 V ${FY}`, stroke: YEL, 'stroke-width': 18 }, L.back);
    const seat = x => { const q = g(L.front, { transform: `translate(${x},${FY + 40})` }); el('path', O({ d: 'M -120 0 L -120 -170 Q -120 -300 -60 -300 L 60 -300 Q 120 -300 120 -170 L 120 0 Z', fill: '#3f6f9a', 'stroke-width': 7 }), q); el('path', O({ d: 'M -82 -30 L -82 -170 Q -82 -256 -44 -256 L 44 -256 Q 82 -256 82 -170 L 82 -30 Z', fill: '#e8a83a', 'stroke-width': 4 }), q); el('path', { d: 'M -60 -300 Q 0 -340 60 -300', stroke: YEL, 'stroke-width': 14, fill: 'none' }, q); return q; };
    (o.seats || [-560, -230, 100, 430, 760]).forEach(seat); E.nite(L.fx, o.day ? 0 : 0.04);
    const Ls = Object.values(L).map(l => [l, 1]); return { L, dx: dx + 135, update(ta, u) { u = u || {}; const v = u.dist || 0; lights.forEach(([e, x, y, k]) => e.setAttribute('transform', `translate(${((x - v * k) % 3000 + 3000) % 3000 - 900},${y})`)); const sw = u.sway === undefined ? 5 : u.sway; st.forEach(([q, x], i) => q.setAttribute('transform', `translate(${x},640) rotate(${Math.sin(ta * 2.2 + i * 0.4) * sw})`)); const dr = u.door || 0; lf.setAttribute('transform', `translate(${dx + 14},0) scale(${1 - dr * 0.8},1)`); rt.setAttribute('transform', `translate(${dx + 256 - 121 * (1 - dr * 0.8)},0) scale(${1 - dr * 0.8},1)`); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- a cabine, vista pelo para-brisa ----------
  E.cab = function (G, o) {
    o = o || {}; const L = S.layers(G, ['back', 'far', 'chars', 'wheelO', 'rain', 'frame']); L.wheel = g(L.wheelO, { transform: 'translate(0,-230)' }); el('rect', { x: -600, y: -200, width: 2300, height: 2400, fill: '#cfd8d2' }, L.back);
    el('path', { d: 'M -600 -200 L 1700 -200 L 1000 560 L 200 560 Z', fill: '#e6ebe4' }, L.back); for (let i = 0; i < 3; i++) el('path', O({ d: `M ${470 - i * 26} ${470 - i * 170} L ${650 + i * 26} ${470 - i * 170} L ${668 + i * 34} ${540 - i * 170 - 90} L ${452 - i * 34} ${540 - i * 170 - 90} Z`, fill: '#fffbe0', 'stroke-width': 4 }), L.back);
    el('path', { d: 'M 200 560 L -600 -200 L -600 2200 L 200 1300 Z M 1000 560 L 1700 -200 L 1700 2200 L 1000 1300 Z', fill: '#b9cbc8' }, L.back); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 360 + i * 130, b2 = a + 108, X = q => 600 + s * q, yt = q => 640 - (q - 400) * 0.55, yb = q => 900 + (q - 400) * 0.25; el('path', O({ d: `M ${X(a)} ${yt(a)} L ${X(b2)} ${yt(b2)} L ${X(b2)} ${yb(b2)} L ${X(a)} ${yb(a)} Z`, fill: o.day ? '#a9d4ea' : '#232650', 'stroke-width': 5 }), L.back); }
    el('rect', O({ x: 200, y: 560, width: 800, height: 740, fill: '#a9bcb8', 'stroke-width': 5 }), L.back); el('rect', O({ x: 330, y: 620, width: 540, height: 230, rx: 18, fill: o.day ? '#a9d4ea' : '#232650', 'stroke-width': 6 }), L.back); el('path', { d: 'M 200 1300 L -400 2200 L 1600 2200 L 1000 1300 Z', fill: '#6f6a7c' }, L.back);
    for (const x of [300, 900]) el('path', { d: `M ${x} 400 V 1500`, stroke: YEL, 'stroke-width': 13 }, L.back); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = 600 + s * (240 + i * 130), y = 1230 + i * 130, k = 0.62 + i * 0.25; const q = g(L.far, { transform: `translate(${x},${y}) scale(${k})` }); el('path', O({ d: 'M -120 60 L -120 -170 Q -120 -300 -60 -300 L 60 -300 Q 120 -300 120 -170 L 120 60 Z', fill: '#3f6f9a', 'stroke-width': 7 }), q); el('path', O({ d: 'M -86 60 L -86 -160 Q -86 -262 -44 -262 L 44 -262 Q 86 -262 86 -160 L 86 60 Z', fill: '#e8a83a', 'stroke-width': 4 }), q); }
    // encosto do motorista, painel, volante
    const DX = 745; el('path', O({ d: `M ${DX - 135} 1700 L ${DX - 135} 1130 Q ${DX - 130} 1040 ${DX} 1040 Q ${DX + 130} 1040 ${DX + 135} 1130 L ${DX + 135} 1700 Z`, fill: '#4a4458', 'stroke-width': 7 }), L.far); el('path', O({ d: 'M -600 1480 Q 540 1400 1700 1480 L 1700 2300 L -600 2300 Z', fill: '#4a4f5c', 'stroke-width': 8 }), L.wheel); el('path', { d: 'M -600 1520 Q 540 1440 1700 1520', stroke: '#6b7080', 'stroke-width': 12, fill: 'none' }, L.wheel); for (const [x, c] of [[330, '#8fd46a'], [390, '#ffb52e'], [450, '#ff6a5a']]) el('circle', O({ cx: x, cy: 1530, r: 14, fill: c, 'stroke-width': 4 }), L.wheel);
    const W = g(L.wheel); el('ellipse', { cx: 0, cy: 0, rx: 205, ry: 86, fill: 'none', stroke: C.OUT, 'stroke-width': 46 }, W); el('ellipse', { cx: 0, cy: 0, rx: 205, ry: 86, fill: 'none', stroke: '#2f2b38', 'stroke-width': 32 }, W); el('path', { d: 'M -190 0 Q 0 40 190 0 M 0 20 V 80', stroke: '#2f2b38', 'stroke-width': 26, fill: 'none' }, W); el('ellipse', O({ cx: 0, cy: 18, rx: 52, ry: 28, fill: RED, 'stroke-width': 5 }), W);
    // moldura do para-brisa e limpadores
    el('path', { d: 'M -900 -500 H 2000 V 2600 H -900 Z M 20 150 Q 540 90 1060 150 L 1070 1600 Q 540 1660 10 1600 Z', fill: RED, 'fill-rule': 'evenodd' }, L.frame); el('path', O({ d: 'M 20 150 Q 540 90 1060 150 L 1070 1600 Q 540 1660 10 1600 Z', fill: 'none', 'stroke-width': 22, stroke: '#2a2430' }), L.frame); el('rect', O({ x: 250, y: -60, width: 580, height: 120, rx: 14, fill: '#1c1c24', 'stroke-width': 6 }), L.frame); S.text(L.frame, 540, 28, '13 · ÚLTIMO', 76, '#ffb52e', { stroke: 'none' }); el('path', { d: 'M -900 1680 H 2000', stroke: YEL, 'stroke-width': 40 }, L.frame);
    const wp = o.rain ? [300, 800].map(x => { const q = g(L.frame); el('path', { d: 'M 0 0 L 0 -560', stroke: '#1c1c24', 'stroke-width': 14, 'stroke-linecap': 'round' }, q); return [q, x]; }) : [], rn = o.rain ? R.rain(L.rain, 90, 12) : null; if (!o.day) E.nite(L.rain, 0.05);
    const Ls = ['back', 'far', 'chars', 'wheelO', 'rain', 'frame'].map(n => [L[n], 1]); return { L, DX, WY: 1270, update(ta, turn) { W.setAttribute('transform', `translate(${DX},1520) rotate(${turn || 0})`); wp.forEach(([q, x]) => q.setAttribute('transform', `translate(${x},1640) rotate(${-10 + Math.sin(ta * 3.6) * 48})`)); if (rn) rn(ta, 1); }, cam(c) { C.cam(Ls, c); } };
  };
  // mãos no volante / pose sentada do motorista na cabine
  E.drive = function (V, D, ta, o) { o = o || {}; const st = E.headAt(D, V.DX, o.hy || 960, 1.12); const q = Object.assign(st, { look: [0, 0.1], blink: C.blinkAt(ta, 3), mouth: 'flat', arms: { L: E.at(D, st, 1, V.DX + 150, 1262), R: E.at(D, st, -1, V.DX - 150, 1262) } }, o); D.set(q); return q; };

  // ---------- o retrovisor ----------
  E.mirror = function (G) {
    const B = g(G); el('rect', { x: -600, y: -600, width: 2300, height: 3200, fill: '#20223f' }, B); el('path', { d: 'M -600 1500 L 1700 1250 V 2600 H -600 Z', fill: RED }, B); el('path', { d: 'M -600 1500 L 1700 1250', stroke: YEL, 'stroke-width': 40 }, B); el('path', O({ d: 'M 480 1500 L 520 1120 L 600 1120 L 640 1500 Z', fill: '#2a2430' }), B);
    el('rect', O({ x: 130, y: 260, width: 820, height: 900, rx: 130, fill: '#2a2430', 'stroke-width': 10 }), B); const id = C.uid('mr'), cp = el('clipPath', { id }, B); el('rect', { x: 170, y: 300, width: 740, height: 820, rx: 100 }, cp); const M = g(B, { 'clip-path': `url(#${id})` }); el('rect', { x: 100, y: 200, width: 900, height: 1000, fill: '#2b2f60' }, M); for (let i = 0; i < 9; i++) { const r = C.rng(80 + i), s = i % 2 ? 1 : -1; el('rect', O({ x: 540 + s * (150 + i * 34) - 60, y: 560 - i * 34, width: 130, height: 500, fill: '#1d2046', 'stroke-width': 3 }), M); el('rect', { x: 540 + s * (150 + i * 34) - 20, y: 600 - i * 20, width: 26, height: 34, fill: '#ffd98a', opacity: 0.7 }, M); }
    el('path', { d: 'M 500 760 L 580 760 L 1100 1200 L -20 1200 Z', fill: '#3f3f5c' }, M); el('path', { d: 'M 540 770 L 540 1200', stroke: '#e8c860', 'stroke-width': 9, 'stroke-dasharray': '30 26' }, M); const ch = g(M); el('rect', { x: 100, y: 900, width: 900, height: 320, fill: '#ff4a3a', opacity: 0.14 }, M); const gl = g(B); el('path', { d: 'M 250 1040 L 560 330 M 340 1080 L 660 330', stroke: '#fff', 'stroke-width': 30, opacity: 0.12 }, gl); const rn = R.rain(g(B), 60, 9); return { M: ch, rn, cam(c) { C.cam([[B, 1]], c); } };
  };

  // ---------- hospital ----------
  E.hospital = function (G) {
    const L = S.layers(G, ['sky', 'mid', 'bus', 'chars', 'fx']), FY = E.FLOOR; E.sky(L.sky); el('rect', O({ x: -900, y: 420, width: 2300, height: FY - 420, fill: '#dfe8ee', 'stroke-width': 7 }), L.mid); for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) if (!(j === 1 && i > 2 && i < 7)) el('rect', O({ x: -840 + i * 250, y: 500 + j * 230, width: 140, height: 150, rx: 8, fill: (i + j) % 3 ? '#ffe9a8' : '#51688a', 'stroke-width': 5 }), L.mid);
    el('rect', O({ x: 60, y: 720, width: 760, height: 130, rx: 16, fill: '#d9382f', 'stroke-width': 7 }), L.mid); S.text(L.mid, 440, 812, 'EMERGÊNCIA', 88, '#fbf6ea', { stroke: 'none' }); el('rect', O({ x: 130, y: 880, width: 620, height: FY - 880, fill: '#fff6d8', 'stroke-width': 8 }), L.mid); el('path', { d: `M 440 880 V ${FY}`, stroke: '#a9bcc8', 'stroke-width': 10 }, L.mid); for (const x of [150, 640]) el('rect', { x, y: 900, width: 90, height: FY - 910, fill: '#bfe0ea', opacity: 0.8 }, L.mid); el('circle', { cx: 440, cy: 1200, r: 560, fill: 'url(#glowWarm)', opacity: 0.5 }, L.mid); const cr = g(L.mid, { transform: 'translate(440,590)' }); el('path', O({ d: 'M -24 -70 H 24 V -24 H 70 V 24 H 24 V 70 H -24 V 24 H -70 V -24 H -24 Z', fill: '#d9382f', 'stroke-width': 6 }), cr);
    el('rect', { x: -6000, y: FY, width: 14000, height: 1500, fill: '#6a6684' }, L.mid); el('path', { d: `M -6000 ${FY} H 8000`, stroke: C.OUT, 'stroke-width': 7 }, L.mid); E.nite(L.mid, 0.16); const Ls = [[L.sky, 0.1], [L.mid, 1], [L.bus, 1], [L.chars, 1], [L.fx, 1]]; return { L, cam(c) { C.cam(Ls, c); } };
  };
  E.num = function (G) { const t = S.text(G, 540, 420, '', 330, '#ffd23f', { stroke: C.OUT }); t.setAttribute('stroke-width', 26); return (n, k) => { t.textContent = n || ''; t.setAttribute('opacity', n ? 1 - C.smooth((k - 0.75) / 0.25) : 0); const s = 1 + 0.5 * (1 - C.easeOut(k * 5)); t.setAttribute('transform', `translate(540,330) scale(${s}) translate(-540,-330)`); }; };
  E.count = (id, n0, n) => S.words(id).slice(0, n).map((w, i) => [w.s, n0 + i]);
  E.numAt = (cs, ta) => { let r = [0, 1]; cs.forEach(([s, n], i) => { const e = i + 1 < cs.length ? cs[i + 1][0] : s + 1.1; if (ta >= s && ta < e) r = [n, (ta - s) / (e - s)]; }); return r; };
  E.crowd = function (V, list) { const cs = list.map(([k, x, sc]) => { const c = C.makeChar(V.L.chars, window.CAST[k]); return { k, c, x, sc: sc || 1 }; }); return { get: k => cs.find(q => q.k === k), pose(k, o, hy) { const q = this.get(k), st = E.headAt(q.c, q.x, hy || 1090, q.sc); q.c.set(Object.assign(st, { arms: E.HANG }, o)); return st; } }; };
  E.rainStop = (V, n) => { const r1 = R.rain(V.L.fx, n || 90, 4), rp = R.ripples(V.L.walk, [-400, 1690, 2000, 300], 26, 6); return (ta, k) => { r1(ta, k); rp(ta, k); }; };
})();
