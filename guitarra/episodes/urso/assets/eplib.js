/* Cenários e utilidades do episódio "O Urso que Ninguém Convidou". */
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
  if (!C._mk) { C._mk = C.makeChar; C.makeChar = function (p, c) { const A = C._mk(p, c), f = A.set; A.set = st => { A.last = st; return f.call(A, st); }; return A; }; } // guarda a última pose
  E.tear = function (parent) {
    const G = g(parent);
    el('path', O({ d: 'M 0 -12 Q 9 2 0 10 Q -9 2 0 -12 Z', fill: '#8fd0f2', 'stroke-width': 2.5 }), G);
    return { set(Rr, st, k, side) { st = st || Rr.last || {}; const sc = st.scale || 1; const x = (st.x || 0) + (side || 1) * Rr.hr * 0.38 * sc + (st.turn || 0) * 30 * sc, y = (st.y || 0) + (Rr.hy + Rr.hr * 0.25 + k * Rr.hr * 0.6) * sc;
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


  const FY = E.FLOOR, FUR = '#a9683a', FUR2 = '#e9c79a';
  // ---------- cabeça da fantasia (centro em 0,0) ----------
  E.bearHead = function (p, s) {
    const G = g(p), q = g(G, { transform: `scale(${s || 1})` }); for (const x of [-92, 92]) { el('circle', O({ cx: x, cy: -92, r: 42, fill: FUR, 'stroke-width': 6 }), q); el('circle', { cx: x, cy: -90, r: 23, fill: FUR2 }, q); }
    el('path', O({ d: 'M -138 6 Q -142 -132 0 -134 Q 142 -132 138 6 Q 134 118 0 120 Q -134 118 -138 6 Z', fill: FUR, 'stroke-width': 6 }), q); el('path', { d: 'M 96 -90 Q 142 -40 130 30 Q 120 104 40 114 Q 110 60 96 -90 Z', fill: C.shade(FUR, -0.2), opacity: 0.6 }, q);
    const f = g(q); el('ellipse', O({ cx: 0, cy: 48, rx: 66, ry: 48, fill: FUR2, 'stroke-width': 4 }), f); const ey = [-54, 54].map(x => { const e = g(f, { transform: `translate(${x},-20)` }); el('circle', { cx: 0, cy: 0, r: 17, fill: '#1c1210' }, e); el('circle', { cx: 5, cy: -6, r: 5.5, fill: '#fff' }, e); return e; }); void ey; el('path', O({ d: 'M -20 18 Q 0 8 20 18 Q 16 38 0 40 Q -16 38 -20 18 Z', fill: '#3a2018', 'stroke-width': 3 }), f); el('path', { d: 'M 0 40 V 56 M -30 58 Q -14 74 0 56 Q 14 74 30 58', stroke: C.OUT, 'stroke-width': 5.5, fill: 'none', 'stroke-linecap': 'round' }, f); for (const x of [-92, 92]) el('ellipse', { cx: x, cy: 30, rx: 20, ry: 12, fill: '#e8806a', opacity: 0.55 }, f);
    el('path', { d: 'M -22 -128 q 6 -26 22 -22 q 20 -4 22 22', stroke: C.OUT, 'stroke-width': 5, fill: FUR }, q); return { G, look(x, y) { f.setAttribute('transform', `translate(${x * 16},${(y || 0) * 9})`); } };
  };
  E.bear = function (p, o) {
    o = o || {}; const A = C.makeChar(p, window.CAST[o.cast || 'urso']), D = A.dims; const b = g(A.torso); el('ellipse', { cx: 0, cy: D.shY + 92, rx: 56, ry: 66, fill: FUR2, stroke: C.OUT, 'stroke-width': 4 }, b); if (o.bow !== false) el('path', O({ d: `M 0 ${D.neckY + 14} l -42 -22 v 44 Z M 0 ${D.neckY + 14} l 42 -22 v 44 Z`, fill: '#d9482f', 'stroke-width': 4 }), b);
    for (const q of [A.armL, A.armR]) { el('circle', O({ cx: 0, cy: 8, r: 25, fill: FUR, 'stroke-width': 5 }), q.hand); el('ellipse', { cx: 0, cy: 13, rx: 12, ry: 9, fill: FUR2 }, q.hand); }
    const H = E.bearHead(o.loose || A.head); if (!o.loose) H.G.setAttribute('transform', `translate(0,${A.hy - 4})`); let hat = null; if (o.hat === 'festa') { hat = g(H.G); el('path', O({ d: 'M -46 -124 L 0 -236 L 46 -124 Z', fill: '#4fb3e8', 'stroke-width': 5 }), hat); el('circle', O({ cx: 0, cy: -238, r: 15, fill: '#ffd23f', 'stroke-width': 4 }), hat); for (const [x, y] of [[-14, -150], [14, -160], [0, -190]]) el('circle', { cx: x, cy: y, r: 7, fill: '#fff' }, hat); } if (o.hat === 'palha') { hat = g(H.G); el('ellipse', O({ cx: 0, cy: -116, rx: 180, ry: 32, fill: '#e8c860', 'stroke-width': 5 }), hat); el('path', O({ d: 'M -86 -118 Q -80 -206 0 -208 Q 80 -206 86 -118 Q 0 -96 -86 -118 Z', fill: '#f2d679', 'stroke-width': 5 }), hat); el('path', { d: 'M -87 -132 Q 0 -108 87 -132', stroke: '#d9482f', 'stroke-width': 17, fill: 'none' }, hat); }
    return Object.assign(A, { H, pose(st) { A.set(Object.assign({ blink: 0 }, st)); H.look((st.turn || 0) + (st.look ? st.look[0] * 0.3 : 0), st.look ? st.look[1] : 0); } });
  };
  E.HEAD0 = (A, st) => [st.x, st.y + ((st.bob || 0) + A.hy - 4) * (st.scale || 1)];
  // cicatrizes do rosto (lado esquerdo da tela)
  E.scars = function (A) { const c = A.faceShade.parentNode, hr = A.hr, y = A.hy; for (const [dx, dy, rx, ry, col] of [[-0.72, 0.1, 0.42, 0.62, '#d98f7c'], [-0.5, 0.52, 0.36, 0.3, '#dd9a86'], [-0.62, -0.35, 0.26, 0.28, '#cf8370']]) el('ellipse', { cx: dx * hr, cy: y + dy * hr, rx: rx * hr, ry: ry * hr, fill: col, opacity: 0.9 }, c); el('path', { d: `M ${-0.8 * hr} ${y - 0.1 * hr} q 14 10 8 26 M ${-0.55 * hr} ${y + 0.62 * hr} q 14 -8 26 2 M ${-0.86 * hr} ${y + 0.3 * hr} q 12 4 16 16`, stroke: '#b5604e', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, c); };
  E.balloon = function (p, col) { const st = el('path', { stroke: '#7a6a5a', 'stroke-width': 4, fill: 'none' }, p), G = g(p); el('path', O({ d: 'M 0 74 C -62 40 -66 -72 0 -76 C 66 -72 62 40 0 74 Z', fill: col || '#ffd23f', 'stroke-width': 5 }), G); el('path', O({ d: 'M -9 86 L 0 72 L 9 86 Z', fill: C.shade(col || '#ffd23f', -0.15), 'stroke-width': 3 }), G); el('ellipse', { cx: -20, cy: -36, rx: 9, ry: 17, fill: '#fff', opacity: 0.7, transform: 'rotate(20 -20 -36)' }, G); return { G, set(hx, hy, bx, by, ta, op) { const sw = Math.sin((ta || 0) * 1.7) * 14; G.setAttribute('transform', `translate(${bx + sw},${by}) rotate(${sw * 0.35})`); st.setAttribute('d', `M ${hx} ${hy} Q ${(hx + bx) / 2 + 22} ${(hy + by) / 2 + 20} ${bx + sw} ${by + 84}`); for (const e of [G, st]) e.setAttribute('opacity', op === undefined ? 1 : op); } }; };
  E.bunting = function (p, y, x0, x1, sag, cols) { cols = cols || ['#ff8fab', '#ffd23f', '#4fb3e8', '#8fd46a', '#b58be0']; const n = Math.round((x1 - x0) / 74), Y = t => y + 4 * sag * t * (1 - t); el('path', { d: `M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 2 * sag} ${x1} ${y}`, stroke: '#8a6a4a', 'stroke-width': 5, fill: 'none' }, p); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t; el('path', O({ d: `M ${x - 28} ${Y(t) - 1} L ${x + 28} ${Y(t) - 1} L ${x} ${Y(t) + 62} Z`, fill: cols[i % cols.length], 'stroke-width': 3.5 }), p); } };
  E.cake = function (p, x, y, s, n) { const G = g(p, { transform: `translate(${x},${y}) scale(${s})` }); el('ellipse', O({ cx: 0, cy: 0, rx: 130, ry: 20, fill: '#fbf6ea' }), G); el('path', O({ d: 'M -104 -4 V -92 H 104 V -4 Q 0 16 -104 -4 Z', fill: '#ffb3c7' }), G); el('path', O({ d: 'M -108 -92 H 108 V -62 Q 90 -40 72 -62 Q 54 -36 36 -62 Q 18 -40 0 -62 Q -18 -36 -36 -62 Q -54 -40 -72 -62 Q -90 -36 -108 -62 Z', fill: '#fff7ea' }), G); for (const cx of [-66, 66]) el('circle', O({ cx, cy: -102, r: 13, fill: '#e63950', 'stroke-width': 3 }), G); S.text(G, 0, -100, String(n), 84, '#4fb3e8'); const f = el('path', O({ d: 'M 0 0 Q 12 -14 0 -32 Q -12 -14 0 0 Z', fill: '#ffb52e', 'stroke-width': 3, transform: 'translate(2,-168)' }), G); return { G, f }; };
  // ---------- festas ----------
  E.party = function (G, o) {
    o = o || {}; const L = S.layers(G, ['back', 'mid', 'chars', 'front', 'fx']); S.room(L.back, Object.assign({ wall: '#ffe1b8', wall2: '#f2b98a', pattern: '#fff0d8', floor: '#c98f62', floorY: FY }, o.room)); E.bunting(L.back, 640, -300, 700, 70); E.bunting(L.back, 640, 700, 1700, 70);
    const dr = g(L.back); el('rect', O({ x: 790, y: FY - 640, width: 290, height: 640, fill: '#8a5a3c', 'stroke-width': 6 }), dr); el('rect', { x: 812, y: FY - 618, width: 246, height: 618, fill: o.out || '#bfe6f5' }, dr); const leaf = g(L.back); el('rect', O({ x: 0, y: FY - 618, width: 246, height: 618, fill: '#d98a5a', 'stroke-width': 5 }), leaf); el('rect', O({ x: 36, y: FY - 560, width: 174, height: 200, rx: 8, fill: '#e8a477', 'stroke-width': 4 }), leaf); el('rect', O({ x: 36, y: FY - 310, width: 174, height: 220, rx: 8, fill: '#e8a477', 'stroke-width': 4 }), leaf); el('circle', O({ cx: 214, cy: FY - 320, r: 13, fill: '#ffe27a', 'stroke-width': 3 }), leaf);
    const Ls = Object.values(L).map(l => [l, 1]); return { L, door(k) { leaf.setAttribute('transform', `translate(812,0) scale(${1 - k * 0.85},1)`); }, cam(c) { C.cam(Ls, c); } };
  };
  E.table = function (p, x, w, n, col) { el('path', O({ d: `M ${x - w / 2} ${FY - 200} H ${x + w / 2} V ${FY + 40} H ${x - w / 2} Z`, fill: col || '#8fd0f2' }), p); let d = `M ${x - w / 2 - 8} ${FY - 208} H ${x + w / 2 + 8} V ${FY - 150}`; const m = Math.round(w / 60), sw = (w + 16) / m; for (let i = 0; i < m; i++) d += ` q ${-sw / 2} 44 ${-sw} 0`; el('path', O({ d: d + ' Z', fill: '#fff7ea' }), p); return E.cake(p, x, FY - 206, 1, n); };
  // ---------- palco da escola ----------
  E.stage = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'aud', 'fx']); el('rect', { x: -2500, y: -900, width: 6000, height: 4500, fill: '#5a3a5e' }, L.back); el('rect', O({ x: -240, y: 380, width: 1560, height: 1000, fill: '#7fb8d8', 'stroke-width': 8 }), L.back); el('circle', O({ cx: 830, cy: 560, r: 74, fill: '#ffe27a' }), L.back); for (const [x, y] of [[180, 560], [520, 500]]) T.cloud(L.back, x, y, 0.8); T.hills(g(L.back, { transform: 'translate(0,20)' }), T.PAL.day, 1140, 5); el('rect', { x: -2500, y: 1380, width: 1, height: 1, fill: 'none' }, L.back);
    el('rect', O({ x: -500, y: 1380, width: 2080, height: 60, fill: '#d9a066' }), L.back); el('rect', O({ x: -500, y: 1440, width: 2080, height: 190, fill: '#a9713f' }), L.back); el('rect', { x: -2500, y: 1626, width: 6000, height: 1800, fill: '#6b4a62' }, L.back);
    const cu = [-1, 1].map(s => { const q = g(L.front); for (let i = 0; i < 6; i++) el('path', O({ d: `M ${i * 74} 330 Q ${i * 74 + 37} 900 ${i * 74 - 6} 1384 H ${i * 74 + 80} Q ${i * 74 + 60} 900 ${i * 74 + 74} 330 Z`, fill: i % 2 ? '#c0392b' : '#d9483a', 'stroke-width': 4 }), q); return [q, s]; }); el('path', O({ d: 'M -500 250 H 1580 V 380 Q 1480 440 1380 380 Q 1280 440 1180 380 Q 1080 440 980 380 Q 880 440 780 380 Q 680 440 580 380 Q 480 440 380 380 Q 280 440 180 380 Q 80 440 -20 380 Q -120 440 -220 380 Q -320 440 -500 380 Z', fill: '#a82f24' }), L.front); S.text(L.front, 540, 340, 'APRESENTAÇÃO DA ESCOLA', 62, '#ffe27a');
    const Ls = Object.values(L).map(l => [l, 1]); return { L, open(k) { cu.forEach(([q, s]) => q.setAttribute('transform', s < 0 ? `translate(${-280 - k * 160},0)` : `translate(${1360 + k * 160},0) scale(-1,1)`)); }, cam(c) { C.cam(Ls, c); } };
  };
  // o salão visto do palco: fileiras de cabeças e o fundo
  E.hall = function (G) {
    const L = S.layers(G, ['back', 'far', 'chars', 'front', 'fx']); S.room(L.back, { wall: '#e9d9c0', wall2: '#b98f6a', pattern: '#f3e8d4', floor: '#8f6a52', floorY: FY }); E.bunting(L.back, 700, -400, 1500, 60, ['#4fb3e8', '#fff', '#ffd23f']); el('rect', O({ x: 60, y: FY - 560, width: 260, height: 560, fill: '#7a4a2a' }), L.back); el('rect', O({ x: 84, y: FY - 536, width: 212, height: 536, fill: '#9a6338', 'stroke-width': 4 }), L.back);
    const Ls = Object.values(L).map(l => [l, 1]); return { L, cam(c) { C.cam(Ls, c); } };
  };
  E.chairs = function (p, xs, y, s) { xs.forEach(x => { const q = g(p, { transform: `translate(${x},${y}) scale(${s || 1})` }); el('path', O({ d: 'M -80 0 V -190 Q -80 -214 -56 -214 H 56 Q 80 -214 80 -190 V 0 Z', fill: '#4a78b0' }), q); el('path', { d: 'M -56 -160 H 56 M -56 -110 H 56', stroke: '#3a5f90', 'stroke-width': 12, 'stroke-linecap': 'round' }, q); el('path', { d: 'M -70 0 V 90 M 70 0 V 90', stroke: '#4a4f5c', 'stroke-width': 13 }, q); }); };
  E.note = p => { const q = g(p); el('path', { d: 'M 0 0 V -58 L 34 -68 V -10', stroke: C.OUT, 'stroke-width': 8, fill: 'none' }, q); el('ellipse', O({ cx: -11, cy: 2, rx: 14, ry: 10, fill: '#ffd23f', 'stroke-width': 4 }), q); el('ellipse', O({ cx: 23, cy: -8, rx: 14, ry: 10, fill: '#ffd23f', 'stroke-width': 4 }), q); return q; };
  E.notes = function (p, n) { const N = []; for (let i = 0; i < n; i++) N.push(E.note(p)); return (ta, x, y, on, dir) => N.forEach((q, i) => { const k = (ta * 0.42 + i / n) % 1; q.setAttribute('transform', `translate(${x + (dir || -1) * k * 420},${y - k * 160 + Math.sin(k * 9 + i) * 34}) scale(${0.8 + 0.4 * Math.sin(k * 3)}) rotate(${Math.sin(ta * 2 + i) * 14})`); q.setAttribute('opacity', on * Math.sin(k * Math.PI)); }); };
  // ---------- a casa em chamas ----------
  E.flame = function (p, x, y, s) { const q = g(p), a = el('path', O({ d: 'M 0 0 C -70 -10 -64 -90 -30 -130 C -26 -100 -8 -96 -6 -120 C -10 -170 10 -200 26 -220 C 24 -170 74 -130 62 -60 C 58 -20 30 0 0 0 Z', fill: '#ff7a2e', 'stroke-width': 4 }), q); void a; el('path', { d: 'M 2 -6 C -36 -12 -34 -60 -10 -90 C -4 -70 10 -76 12 -110 C 40 -80 44 -10 2 -6 Z', fill: '#ffd23f' }, q); return ta => q.setAttribute('transform', `translate(${x},${y}) scale(${s * (1 + 0.08 * Math.sin(ta * 13 + x))},${s * (1 + 0.16 * Math.sin(ta * 17 + x * 1.7))}) skewX(${Math.sin(ta * 9 + x) * 7})`); };
  E.fire = function (G) {
    const L = S.layers(G, ['sky', 'mid', 'house', 'chars', 'fx']); el('rect', { x: -2000, y: -600, width: 5000, height: 3000, fill: '#2a1c3e' }, L.sky); for (let i = 0; i < 50; i++) { const r = C.rng(20 + i); el('circle', { cx: r() * 1400 - 160, cy: r() * 900, r: 2 + r() * 3, fill: '#fff3cf', opacity: 0.7 }, L.sky); } T.house(L.house, 240, FY, { w: 640, h: 620, color: '#f2c890', roof: 'tile', shutter: '#5a6a8a', seed: 5, night: false, doorAt: 1 }); el('rect', { x: -2000, y: FY, width: 5000, height: 1400, fill: '#4a5a4a' }, L.mid); el('path', { d: `M -2000 ${FY} H 3000`, stroke: C.OUT, 'stroke-width': 6 }, L.mid);
    const dk = el('rect', O({ x: 480, y: FY - 330, width: 170, height: 330, fill: '#ff9a3e', 'stroke-width': 7 }), L.house); void dk; const fs = [[356, FY - 200, 0.75], [745, FY - 200, 0.75], [300, FY - 600, 0.9], [560, FY - 640, 1.3], [810, FY - 610, 1.0], [440, FY - 640, 0.9], [700, FY - 640, 1.0]].map(a => E.flame(L.house, ...a)); el('circle', { cx: 560, cy: 1200, r: 760, fill: 'url(#glowWarm)', opacity: 0.45 }, L.house); const sm = []; for (let i = 0; i < 9; i++) sm.push(el('circle', { cx: 0, cy: 0, r: 70, fill: '#4a4252', opacity: 0.6 }, L.sky)); const sp = []; for (let i = 0; i < 24; i++) sp.push(el('circle', { r: 5, fill: '#ffc46b' }, L.fx)); E.nite(L.mid, 0.25);
    const Ls = Object.values(L).map(l => [l, 1]); return { L, update(ta) { fs.forEach(f => f(ta)); sm.forEach((q, i) => { const k = (ta * 0.16 + i / 9) % 1; q.setAttribute('transform', `translate(${560 + Math.sin(i * 2.4) * 160 + k * 180},${880 - k * 900}) scale(${1 + k * 2.6})`); q.setAttribute('opacity', 0.55 * (1 - k)); }); sp.forEach((q, i) => { const r = C.rng(i + 3), k = (ta * (0.3 + r() * 0.4) + r()) % 1; q.setAttribute('transform', `translate(${200 + r() * 720 + Math.sin(k * 8 + i) * 40},${1500 - k * 1200})`); q.setAttribute('opacity', 1 - k); }); }, cam(c) { C.cam(Ls, c); } };
  };
  // foto do pai (antes do incêndio)
  E.dadPhoto = (p, s) => { const F = g(p, { transform: `scale(${s})` }); el('rect', O({ x: -170, y: -210, width: 340, height: 420, rx: 16, fill: '#c98a4a', 'stroke-width': 8 }), F); el('rect', O({ x: -140, y: -180, width: 280, height: 360, fill: '#bfe0ea', 'stroke-width': 4 }), F); const id = C.uid('dp'), cp = el('clipPath', { id }, F); el('rect', { x: -138, y: -178, width: 276, height: 356 }, cp); const I = g(F, { 'clip-path': `url(#${id})` }); el('rect', { x: -140, y: 70, width: 280, height: 120, fill: '#8ecb6e' }, I); const P = C.makeChar(I, window.CAST.pai), N = C.makeChar(I, window.CAST.ninaP); P.set(Object.assign(E.headAt(P, 20, -40, 0.85), { mouth: 'bigsmile', squint: 0.3, arms: E.HANG })); N.set(Object.assign(E.headAt(N, -62, 78, 0.8), { mouth: 'bigsmile', squint: 0.3, arms: E.HANG })); el('path', { d: 'M -120 150 L 60 -170', stroke: '#fff', 'stroke-width': 26, opacity: 0.18 }, F); return F; };
  E.dadPhoto2 = p => E.dadPhoto(p, 1);
  // ---------- igreja ----------
  E.church = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']); el('rect', { x: -1500, y: -600, width: 4200, height: 3600, fill: '#f3e6cc' }, L.back); el('path', O({ d: `M 140 ${FY - 60} V 640 Q 140 260 540 240 Q 940 260 940 640 V ${FY - 60} Z`, fill: '#fff6df', 'stroke-width': 8 }), L.back); for (const [x, c] of [[-60, '#8fd0f2'], [1140, '#ffb3c7'], [-360, '#ffe27a'], [1440, '#b9e08a']]) { el('path', O({ d: `M ${x - 90} 1120 V 620 Q ${x - 90} 480 ${x} 470 Q ${x + 90} 480 ${x + 90} 620 V 1120 Z`, fill: c, 'stroke-width': 7 }), L.back); el('path', { d: `M ${x} 470 V 1120 M ${x - 90} 700 H ${x + 90} M ${x - 90} 900 H ${x + 90}`, stroke: C.OUT, 'stroke-width': 6 }, L.back); } el('circle', O({ cx: 540, cy: 560, r: 110, fill: '#8fd0f2', 'stroke-width': 7 }), L.back); for (let i = 0; i < 6; i++) el('ellipse', { cx: 540 + 58 * Math.cos(i * 1.047), cy: 560 + 58 * Math.sin(i * 1.047), rx: 30, ry: 30, fill: ['#ff8fab', '#ffd23f', '#b58be0'][i % 3], stroke: C.OUT, 'stroke-width': 4 }, L.back);
    el('rect', { x: -1500, y: FY - 60, width: 4200, height: 1500, fill: '#c9a07a' }, L.back); el('path', O({ d: `M 400 ${FY - 60} H 680 L 1130 2600 H -50 Z`, fill: '#d9483a', 'stroke-width': 5 }), L.back); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 540 + s * (330 + i * 120), y = FY + 20 + i * 130, k = 0.8 + i * 0.25; el('path', O({ d: `M ${x - 130 * k} ${y} V ${y - 170 * k} Q ${x} ${y - 200 * k} ${x + 130 * k} ${y - 170 * k} V ${y} Z`, fill: '#8a5a3c' }), i > 1 ? L.front : L.back); const fx = x - s * 118 * k, fy = y - 176 * k; for (let j = 0; j < 5; j++) el('circle', O({ cx: fx + Math.cos(j * 1.26) * 26 * k, cy: fy + Math.sin(j * 1.26) * 22 * k, r: 20 * k, fill: j % 2 ? '#fff' : '#ffb3c7', 'stroke-width': 3 }), i > 1 ? L.front : L.back); }
    el('path', { d: 'M 540 240 L 40 1900 H 1040 Z', fill: '#fff6c8', opacity: 0.07 }, L.fx); const pt = []; for (let i = 0; i < 26; i++) pt.push(el('ellipse', { rx: 12, ry: 7, fill: ['#ffb3c7', '#fff', '#ffd1e0'][i % 3] }, L.fx)); const Ls = Object.values(L).map(l => [l, 1]); return { L, update(ta) { pt.forEach((q, i) => { const r = C.rng(60 + i), k = (ta * (0.14 + r() * 0.1) + r()) % 1; q.setAttribute('transform', `translate(${r() * 1200 - 60 + Math.sin(k * 9 + i) * 50},${200 + k * 1700}) rotate(${k * 700})`); }); }, cam(c) { C.cam(Ls, c); } };
  };
  E.veil = function (A) { const q = g(null); A.bodyG.insertBefore(q, A.bodyG.firstChild); el('path', O({ d: `M ${-A.hr * 0.9} ${A.hy - 40} Q ${-A.hr * 1.9} ${A.hy + 260} ${-A.hr * 1.5} ${A.hy + 420} H ${A.hr * 1.5} Q ${A.hr * 1.9} ${A.hy + 260} ${A.hr * 0.9} ${A.hy - 40} Z`, fill: '#ffffff', opacity: 0.75, 'stroke-width': 3 }), q); const f = g(A.head); for (let i = 0; i < 7; i++) el('circle', O({ cx: Math.sin((i - 3) * 0.36) * A.hr * 0.98, cy: A.hy - Math.cos((i - 3) * 0.36) * A.hr * 0.98, r: 15, fill: i % 2 ? '#ffd23f' : '#fff', 'stroke-width': 3 }), f); };
  E.bouquet = function (p) { const q = g(p); el('path', O({ d: 'M -20 60 L 0 -10 L 20 60 Z', fill: '#8fc77a' }), q); for (const [x, y, c] of [[-26, -8, '#ffd23f'], [26, -8, '#ffd23f'], [0, -34, '#ffd23f'], [0, 6, '#fff'], [-20, -34, '#fff'], [22, -36, '#fff']]) el('circle', O({ cx: x, cy: y, r: 20, fill: c, 'stroke-width': 3.5 }), q); return q; };
})();
