/* Cenários e utilidades do episódio "As Flores Mortas de Sexta-Feira". */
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
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  E.mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * C.clamp(k, 0, 1)).toString(16).padStart(2, '0')).join(''); };

  // ---------- flor: life 1 = viva, 0 = morta (murcha, tomba e perde a cor) ----------
  const TYPES = ['rosa', 'margarida', 'girassol', 'tulipa'], COLS = { rosa: ['#e63950', '#ff8fab', '#f7b267'], margarida: ['#ffffff', '#ffd1e0', '#cdb4f6'], girassol: ['#ffc42e'], tulipa: ['#ff6b4a', '#b15be0', '#ffd23f'] };
  E.flower = function (parent, o) {
    o = o || {}; const type = o.type || 'rosa', col = o.col || COLS[type][0], h = o.h || 150, dir = o.dir || 1, G = g(parent);
    const so = el('path', { fill: 'none', stroke: C.OUT, 'stroke-width': 15, 'stroke-linecap': 'round' }, G), si = el('path', { fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round' }, G);
    const lv = [1, -1].map(s => el('path', O({ d: `M 0 0 Q ${s * 26} -30 ${s * 52} -12 Q ${s * 30} 10 0 0 Z`, 'stroke-width': 3.5 }), G));
    const H = g(G), pet = [], n = type === 'rosa' ? 6 : type === 'tulipa' ? 3 : type === 'girassol' ? 12 : 9;
    if (type === 'tulipa') { for (const x of [-15, 15, 0]) pet.push(el('path', O({ d: `M ${x * 0.6} 6 Q ${x * 2.1 - 16} -26 ${x} -52 Q ${x * 2.1 + 16} -26 ${x * 0.6} 6 Z`, 'stroke-width': 3.5 }), H)); }
    else for (let i = 0; i < n; i++) { const L = type === 'girassol' ? 44 : type === 'rosa' ? 30 : 36, w = type === 'rosa' ? 20 : 10; pet.push(el('ellipse', O({ cx: 0, cy: -L * 0.72, rx: w, ry: L * 0.62, transform: `rotate(${i * 360 / n})`, 'stroke-width': 3.5 }), H)); }
    let ctr = null; if (type !== 'tulipa') ctr = el('circle', O({ cx: 0, cy: 0, r: type === 'girassol' ? 24 : type === 'rosa' ? 17 : 14, 'stroke-width': 3.5 }), H); if (type === 'rosa') el('path', { d: 'M -9 2 q 0 -11 9 -11 q 9 1 8 9 q -2 7 -9 5', stroke: C.OUT, 'stroke-width': 3, fill: 'none' }, H);
    const cc = type === 'girassol' ? '#6b3a1e' : type === 'rosa' ? C.shade(col, -0.18) : '#ffc42e';
    return { G, H, set(life) { const a = 1 - C.clamp(life, 0, 1), x = dir * a * h * 0.44, y = -h * (1 - a * 0.36), d = `M 0 0 C 0 ${-h * 0.5} ${dir * a * h * 0.02} ${-h * (1 + a * 0.12)} ${x} ${y}`; so.setAttribute('d', d); si.setAttribute('d', d); si.setAttribute('stroke', E.mix('#4f9a4a', '#8a7444', a));
      lv.forEach((l, i) => { l.setAttribute('transform', `translate(0,${-h * (0.34 + i * 0.14)}) rotate(${(i ? -1 : 1) * a * 62}) scale(${1 - a * 0.25})`); l.setAttribute('fill', E.mix('#5cb055', '#94804e', a)); });
      H.setAttribute('transform', `translate(${x},${y}) rotate(${dir * a * 128}) scale(${1 - a * 0.24})`); pet.forEach((p, i) => { p.setAttribute('fill', E.mix(col, i % 2 ? '#8f6f4e' : '#a5835c', a * 0.88)); p.setAttribute('opacity', a > 0.5 && n > 5 && i % 4 === 1 ? 1 - (a - 0.5) * 2 : 1); }); if (ctr) ctr.setAttribute('fill', E.mix(cc, '#5a4230', a)); } };
  };
  E.rflower = (p, seed, h) => { const r = C.rng(seed), type = TYPES[Math.floor(r() * 4)], cs = COLS[type]; return E.flower(p, { type, col: cs[Math.floor(r() * cs.length)], h: h || 120 + r() * 60, dir: r() < 0.5 ? -1 : 1 }); };
  // maço embrulhado; a mão fica em (0,0)
  E.bunch = function (p, n, seed, o) {
    o = o || {}; const G = g(p), fs = []; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (o.spread || 15), F = E.rflower(g(G, { transform: `translate(0,-10) rotate(${a})` }), seed + i * 7, (o.h || 120) + (i % 2) * 24); fs.push(F); }
    if (o.paper !== false) { el('path', O({ d: 'M -18 46 L 18 46 L 52 -58 Q 26 -44 0 -58 Q -26 -44 -52 -58 Z', fill: o.paper || '#e9d3a8' }), G); el('path', { d: 'M -20 18 L 20 18', stroke: '#c0392b', 'stroke-width': 9 }, G); }
    return { G, set(l) { fs.forEach(f => f.set(l)); } };
  };
  E.hold = (Rr, side) => { const G = g((side > 0 ? Rr.armL : Rr.armR).hand); return { G, up(arm, rot) { G.setAttribute('transform', `translate(0,12) rotate(${-(arm.sh + arm.el + (arm.hand || 0)) + (rot || 0)})`); } }; };
  E.bucket = function (p, x, y, n, seed, col, life) { const G = g(p, { transform: `translate(${x},${y})` }); for (let i = 0; i < n; i++) E.rflower(g(G, { transform: `translate(${(i - (n - 1) / 2) * 24},-70) rotate(${(i - (n - 1) / 2) * 9})` }), seed + i * 11, 105 + (i % 3) * 22).set(life === undefined ? 1 : life); el('path', O({ d: 'M -62 -92 L 62 -92 L 48 0 L -48 0 Z', fill: col || '#8fb0d6' }), G); el('rect', O({ x: -68, y: -102, width: 136, height: 18, rx: 8, fill: C.shade(col || '#8fb0d6', 0.2) }), G); return G; };
  E.butterfly = function (p, col, seed) { const G = g(p), w = [1, -1].map(s => el('path', O({ d: `M 0 0 Q ${s * 34} -36 ${s * 36} -6 Q ${s * 34} 24 0 6 Z`, fill: col, 'stroke-width': 3 }), G)); el('ellipse', { cx: 0, cy: 2, rx: 4, ry: 14, fill: C.OUT }, G); return (ta, x, y) => { G.setAttribute('transform', `translate(${x + Math.sin(ta * 1.3 + seed) * 90},${y + Math.sin(ta * 2.1 + seed * 2) * 50}) rotate(${Math.sin(ta + seed) * 20})`); const f = 0.35 + 0.65 * Math.abs(Math.sin(ta * 11 + seed)); w.forEach(q => q.setAttribute('transform', `scale(${f},1)`)); }; };
  E.plaque = function (p, x, y, s) { const G = g(p, { transform: `translate(${x},${y}) scale(${s})` }); el('path', { d: 'M -120 -95 L 0 -160 L 120 -95', stroke: '#6b4523', 'stroke-width': 7, fill: 'none' }, G); el('rect', O({ x: -230, y: -98, width: 460, height: 196, rx: 14, fill: '#c98a5e' }), G); el('rect', { x: -214, y: -82, width: 428, height: 164, rx: 8, fill: 'none', stroke: '#8a5a3c', 'stroke-width': 4 }, G); S.text(G, 0, -14, 'NÃO JOGUE FORA.', 46, '#fbf6ea'); S.text(G, 0, 50, 'ainda tem jeito', 48, '#ffe27a'); return G; };

  // ---------- a floricultura ----------
  E.shop = function (G) {
    const L = S.layers(G, ['back', 'mid', 'chars', 'front', 'chars2', 'fx']), FY = E.FLOOR;
    S.room(L.back, { wall: '#bfe0cc', wall2: '#7fb59a', pattern: '#d6eedd', floor: '#c99a6a', floorY: FY });
    S.text(L.back, 700, 640, 'FLORICULTURA', 78, '#4f8a5b', { stroke: '#fbf6ea' });
    // porta de vidro
    el('rect', O({ x: -20, y: FY - 700, width: 330, height: 700, fill: '#8a5a3c' }), L.back); const out = g(L.back); el('rect', { x: 8, y: FY - 670, width: 274, height: 670, fill: '#cfe9f5' }, out); el('rect', { x: 8, y: FY - 210, width: 274, height: 210, fill: '#e9dcc0' }, out); el('rect', O({ x: 40, y: FY - 520, width: 160, height: 310, fill: '#f2c14e', 'stroke-width': 3 }), out);
    const leaf = g(L.back); el('rect', O({ x: 0, y: FY - 670, width: 274, height: 670, fill: 'none', 'stroke-width': 16, stroke: '#a9714a' }), leaf); el('rect', { x: 8, y: FY - 662, width: 258, height: 654, fill: '#e6f6fb', opacity: 0.45 }, leaf); el('rect', O({ x: 0, y: FY - 160, width: 274, height: 160, fill: '#a9714a', 'stroke-width': 4 }), leaf); el('circle', O({ cx: 244, cy: FY - 330, r: 13, fill: '#ffe27a', 'stroke-width': 3 }), leaf);
    const tag = g(leaf); el('path', { d: `M 87 ${FY - 505} L 137 ${FY - 550} L 187 ${FY - 505}`, stroke: '#6b4523', 'stroke-width': 4, fill: 'none' }, tag); el('rect', O({ x: 52, y: FY - 505, width: 170, height: 74, rx: 8, fill: '#fbf6ea', 'stroke-width': 4 }), tag); const tt = S.text(tag, 137, FY - 455, 'ABERTO', 38, '#4f8a5b', { stroke: 'none' });
    const bell = g(L.back); el('path', O({ d: 'M -20 0 Q -18 -34 0 -36 Q 18 -34 20 0 Z', fill: '#ffd23f', 'stroke-width': 4 }), bell);
    // prateleiras
    for (const [y, sd] of [[930, 3], [1190, 40]]) { for (let i = 0; i < 5; i++) E.bucket(L.back, 440 + i * 165, y, 4, sd + i * 5, ['#8fb0d6', '#f2b134', '#e99a8c', '#cdb4f6', '#fbf6ea'][(i + sd) % 5]); el('rect', O({ x: 350, y, width: 870, height: 22, rx: 5, fill: '#8a5a3c' }), L.back); }
    // lixeira com as mortas
    const bin = g(L.mid, { transform: `translate(455,${FY + 10})` }); for (let i = 0; i < 5; i++) E.rflower(g(bin, { transform: `translate(${(i - 2) * 22},-120) rotate(${(i - 2) * 14})` }), 210 + i * 3, 100).set(0); el('path', O({ d: 'M -78 -150 L 78 -150 L 62 0 L -62 0 Z', fill: '#8f9bb0' }), bin); for (const x of [-40, 0, 40]) el('path', { d: `M ${x} -138 L ${x * 0.82} -10`, stroke: '#6b7688', 'stroke-width': 6 }, bin); el('rect', O({ x: -86, y: -164, width: 172, height: 22, rx: 8, fill: '#aab4c6' }), bin);
    S.counter(L.front, 600, FY + 20, 640, 270, '#c98a5e'); el('rect', O({ x: 1040, y: FY - 400, width: 130, height: 124, rx: 10, fill: '#5a6478' }), L.front); el('rect', { x: 1056, y: FY - 386, width: 98, height: 44, fill: '#bfe0cc' }, L.front);
    const cal = g(L.back, { transform: 'translate(1120,770)' }); el('rect', O({ x: -70, y: -70, width: 140, height: 140, rx: 8, fill: '#fbf6ea', 'stroke-width': 4 }), cal); el('rect', O({ x: -70, y: -70, width: 140, height: 44, rx: 8, fill: '#c0392b', 'stroke-width': 4 }), cal); S.text(cal, 0, -36, 'SEXTA', 32, '#fbf6ea', { stroke: 'none' }); const day = S.text(cal, 0, 48, '7', 74, '#2b2b33', { stroke: 'none' });
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, bin, day, update(ta, st) { st = st || {}; const o = st.door || 0; leaf.setAttribute('transform', `translate(8,0) scale(${1 - o * 0.82},1)`); bell.setAttribute('transform', `translate(145,${FY - 706}) rotate(${st.ring ? Math.sin(ta * 22) * 24 * st.ring : 0})`); tt.textContent = st.tag || 'ABERTO'; tt.setAttribute('font-size', st.tag ? 32 : 38); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- a rua, com o muro e o portão verde ----------
  E.street = function (G, o) {
    o = o || {}; const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'props', 'wallb', 'chars', 'wall', 'front', 'fx']), FY = E.FLOOR, H = S.HOUSES, bs = 1360;
    S.street(L, { mood: 'day', base: bs, poles: [-560, 420, 1420, 2420], churchX: 700, x0: -900, houses: [H[0], H[1], H[3], H[5], H[6], H[0], H[7]].map((h, i) => Object.assign({}, h, { seed: 60 + i })) });
    const wx = 2200; for (let i = 0; i < 8; i++) T.tree(L.wallb, wx + 60 + i * 130, bs - 120, 0.8 + (i % 3) * 0.2, false, ['#ff8fab', '#5c9a55', '#ffc42e', '#b58be0'][i % 4]);
    el('rect', O({ x: wx, y: bs - 330, width: 330, height: 330, fill: '#f3ead6' }), L.wall); el('rect', O({ x: wx + 580, y: bs - 330, width: 900, height: 330, fill: '#f3ead6' }), L.wall); for (const x of [wx - 12, wx + 568]) el('rect', O({ x, y: bs - 352, width: x === wx - 12 ? 354 : 920, height: 30, rx: 5, fill: '#d97b4f' }), L.wall);
    for (let i = 0; i < 9; i++) { const r = C.rng(820 + i); el('path', { d: `M ${wx + 620 + i * 95} ${bs - 326} q ${r() * 30 - 15} 60 ${r() * 40 - 20} ${90 + r() * 80}`, stroke: '#4f9a4a', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, L.wall); }
    const gate = g(L.wall); el('rect', O({ x: wx + 330, y: bs - 420, width: 250, height: 420, fill: '#2f6b45' }), L.wallb); const gl = g(gate); el('path', O({ d: `M 0 ${bs} L 0 ${bs - 400} Q 120 ${bs - 470} 240 ${bs - 400} L 240 ${bs} Z`, fill: '#3f9a5f', 'stroke-width': 5 }), gl); for (const x of [40, 80, 120, 160, 200]) el('path', { d: `M ${x} ${bs - 20} V ${bs - 400}`, stroke: '#2f6b45', 'stroke-width': 9 }, gl); el('circle', O({ cx: 215, cy: bs - 190, r: 12, fill: '#ffe27a', 'stroke-width': 3 }), gl);
    const Ls = [[L.sky, 0.15], [L.far, 0.4], [L.mid, 1], [L.near, 1], [L.props, 1], [L.wallb, 1], [L.chars, 1], [L.wall, 1], [L.front, 1], [L.fx, 1]];
    return { L, base: bs, wx, gate(o) { gl.setAttribute('transform', `translate(${wx + 335},0) scale(${1 - o * 0.8},1)`); }, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- o jardim ----------
  E.garden = function (G) {
    const L = S.layers(G, ['sky', 'far', 'mid', 'back', 'chars', 'front', 'fx']), FY = E.FLOOR, pal = T.PAL.day; T.sky(L.sky, pal, 1080, 1920); el('circle', { cx: 860, cy: 330, r: 200, fill: 'url(#glowWarm)' }, L.sky); el('circle', O({ cx: 860, cy: 330, r: 64, fill: '#fff3cf', 'stroke-width': 3 }), L.sky); T.cloud(L.sky, 200, 260, 1); T.cloud(L.sky, 620, 420, 0.7); T.hills(L.far, pal, 1060, 5);
    T.house(L.mid, 420, 1330, { w: 520, h: 520, color: '#fbf0dc', roof: 'tile', shutter: '#3f9a5f', seed: 12, doorAt: 1 });
    for (const [x, s, c] of [[-120, 1.5, '#ff8fab'], [180, 1.2, '#5c9a55'], [1080, 1.5, '#b58be0'], [1330, 1.3, '#ffc42e'], [-420, 1.4, '#5c9a55']]) T.tree(L.mid, x, 1350, s, false, c);
    el('rect', { x: -1500, y: 1320, width: 4200, height: 1400, fill: '#8ecb6e' }, L.back); el('path', { d: 'M -1500 1320 q 35 -26 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 t 70 0 V 1400 H -1500 Z', fill: '#8ecb6e', stroke: C.OUT, 'stroke-width': 4 }, L.back);
    el('path', { d: 'M 640 1330 Q 700 1450 520 1640 Q 420 1760 500 1960 L 900 1960 Q 780 1760 800 1640 Q 850 1450 740 1330 Z', fill: '#e9d3a8', stroke: '#b99a66', 'stroke-width': 5 }, L.back);
    const sway = []; const bed = (lay, x0, x1, y, n, h, sd) => { for (let i = 0; i < n; i++) { const r = C.rng(sd + i * 3), x = x0 + (x1 - x0) * (i + 0.2 + r() * 0.6) / n, H = g(lay), F = E.rflower(H, sd + i * 13, h + r() * h * 0.5); F.set(1); sway.push([H, x, y + r() * 24, r() * 6]); } };
    bed(L.back, -700, 420, 1420, 15, 80, 100); bed(L.back, 850, 1900, 1420, 14, 80, 200); bed(L.back, -700, 250, 1530, 11, 110, 300); bed(L.back, 960, 1900, 1530, 11, 110, 400); bed(L.front, -700, 1900, 1840, 19, 150, 500);
    // canteiro de terra onde ela trabalha
    el('ellipse', O({ cx: 540, cy: 1590, rx: 270, ry: 44, fill: '#7a4f30' }), L.back); el('ellipse', { cx: 540, cy: 1582, rx: 230, ry: 28, fill: '#8f6040' }, L.back);
    const bf = [['#ffd23f', 1, 260, 1050], ['#8fd0f2', 4, 820, 960], ['#ff8fab', 7, 520, 1240]].map(([c, s, x, y]) => [E.butterfly(L.back, c, s), x, y]);
    const Ls = [[L.sky, 0.12], [L.far, 0.35], [L.mid, 0.8], [L.back, 1], [L.chars, 1], [L.front, 1.15], [L.fx, 1]];
    return { L, update(ta) { sway.forEach(([H, x, y, p]) => H.setAttribute('transform', `translate(${x},${y}) rotate(${Math.sin(ta * 1.4 + p) * 4})`)); bf.forEach(([f, x, y]) => f(ta, x, y)); }, cam(c) { C.cam(Ls, c); } };
  };
  E.KNEEL = { L: { hip: -8, knee: 98, foot: 8 }, R: { hip: 2, knee: 88, foot: 8 } };
  E.dirt = function (Rr) { for (const A of [Rr.armL, Rr.armR]) for (const [x, y, r] of [[-5, 8, 7], [6, 16, 6], [0, -14, 6], [-7, -30, 5], [6, -44, 5]]) el('circle', { cx: x, cy: y, r, fill: '#6b4326', opacity: 0.85 }, A.hand); };

  // ---------- o quarto ----------
  E.PIL = [330, 1185];
  E.bedroom = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'chars2', 'fx']), FY = E.FLOOR;
    S.room(L.back, { wall: '#efd9b8', wall2: '#b98a6a', pattern: '#f7e8cf', floor: '#9a6a44', floorY: FY, window: { x: 760, y: 930, w: 250, h: 320, view: 'day', curtain: '#7fb59a' } });
    el('rect', O({ x: 90, y: FY - 470, width: 60, height: 470, rx: 14, fill: '#7a4a2a' }), L.back); el('rect', O({ x: 130, y: FY - 250, width: 760, height: 170, rx: 20, fill: '#fbf6ea' }), L.back); el('path', O({ d: `M 165 ${FY - 250} Q 150 ${FY - 420} 260 ${FY - 420} L 420 ${FY - 405} Q 510 ${FY - 390} 470 ${FY - 250} Z`, fill: '#fff' }), L.back);
    const q = g(L.front); el('path', O({ d: `M 215 ${FY - 215} Q 330 ${FY - 262} 480 ${FY - 235} Q 700 ${FY - 275} 890 ${FY - 232} L 900 ${FY - 60} L 205 ${FY - 60} Z`, fill: '#8fb0d6' }), q); for (let i = 0; i < 6; i++) el('path', { d: `M ${300 + i * 105} ${FY - 236} L ${298 + i * 107} ${FY - 62}`, stroke: '#6d8fb8', 'stroke-width': 8 }, q); el('path', O({ d: `M 215 ${FY - 215} Q 330 ${FY - 262} 480 ${FY - 235} L 478 ${FY - 200} Q 330 ${FY - 226} 214 ${FY - 182} Z`, fill: '#fbf6ea', 'stroke-width': 4 }), q);
    el('rect', O({ x: 180, y: FY - 78, width: 730, height: 40, fill: '#7a4a2a' }), L.front); for (const x of [190, 870]) el('rect', O({ x, y: FY - 40, width: 32, height: 46, fill: '#7a4a2a' }), L.front);
    const pic = S.picture(L.back, 330, 900, 150, 130, '#e8d3a8'); void pic; const Ls = Object.values(L).map(l => [l, 1]);
    return { L, cam(c) { C.cam(Ls, c); } };
  };

  // ---------- vitrine ----------
  E.vitrine = function (G) {
    const L = S.layers(G, ['back', 'in', 'glass', 'chars', 'fx']), FY = E.FLOOR; el('rect', { x: -1500, y: -500, width: 4200, height: FY + 500, fill: '#7fb59a' }, L.back); for (let y = -500; y < FY; y += 60) el('path', { d: `M -1500 ${y} H 2700`, stroke: '#6aa386', 'stroke-width': 4 }, L.back);
    el('rect', O({ x: 60, y: 420, width: 960, height: 130, rx: 14, fill: '#4f8a5b' }), L.back); S.text(L.back, 540, 512, 'FLORICULTURA', 86, '#fbf6ea'); for (let i = 0; i < 12; i++) el('path', O({ d: `M ${40 + i * 84} 560 h 84 v 84 q -42 46 -84 0 Z`, fill: i % 2 ? '#fbf6ea' : '#e07a5f' }), L.glass);
    el('rect', O({ x: 90, y: 600, width: 900, height: 760, fill: '#fff0cf', 'stroke-width': 16, stroke: '#8a5a3c' }), L.back); el('circle', { cx: 540, cy: 900, r: 520, fill: 'url(#glowWarm)', opacity: 0.7 }, L.back); for (const [i, x] of [190, 890].entries()) E.bucket(L.in, x, 1345, 5, 600 + i * 40, ['#f2b134', '#cdb4f6'][i]); E.plaque(L.in, 540, 930, 1.15);
    el('path', { d: 'M 150 1000 L 420 640 M 200 1100 L 540 640', stroke: '#fff', 'stroke-width': 22, opacity: 0.22 }, L.glass); el('rect', O({ x: 60, y: 1350, width: 960, height: 40, rx: 6, fill: '#8a5a3c' }), L.glass); el('rect', O({ x: -1500, y: FY, width: 4200, height: 900, fill: '#efe4cc' }), L.back); for (let j = 0; j < 6; j++) for (let x = -1400 + (j % 2) * 60; x < 2600; x += 120) el('rect', { x, y: FY + 14 + j * 62, width: 108, height: 50, rx: 6, fill: '#e0d2b4' }, L.back);
    const Ls = Object.values(L).map(l => [l, 1]); return { L, cam(c) { C.cam(Ls, c); } };
  };
  // Olavo deitado (atrás da coberta) e Célia ao lado da cama
  E.sick = function (G) {
    const FY = E.FLOOR, V = E.bedroom(G), cid = C.uid('bd'), cpp = el('clipPath', { id: cid }, V.L.chars), A = (el('rect', { x: -600, y: -600, width: 3000, height: 600 + FY - 90 }, cpp), C.makeChar(g(V.L.chars, { 'clip-path': `url(#${cid})` }), CAST.olavo)), M = C.makeChar(V.L.chars2, CAST.celia); A.shadow.setAttribute('opacity', 0); const h = E.hold(M, -1), cl = g(h.G); el('path', O({ d: 'M -40 -12 Q 0 -30 40 -10 L 46 16 Q 0 34 -44 14 Z', fill: '#bfe6f5', 'stroke-width': 4 }), cl);
    const bas = g(V.L.front); el('rect', O({ x: 905, y: FY - 190, width: 130, height: 190, fill: '#8a5a3c' }), bas); el('path', O({ d: `M 915 ${FY - 236} L 1025 ${FY - 236} L 1005 ${FY - 192} L 935 ${FY - 192} Z`, fill: '#fbf6ea' }), bas);
    V.cl = cl; V.A = A; V.M = M; V.h = h; V.bed = (o) => { const st = Object.assign(E.headAt(A, 330, 1190, 1.0), { rot: 0, pale: 0.35, arms: E.HANG }, o); A.set(st); return st; }; return V;
  };
})();
