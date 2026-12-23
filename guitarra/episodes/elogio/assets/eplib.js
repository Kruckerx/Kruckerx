/* Cenários e utilidades do episódio "Vende-se Elogio". */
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
  if (!C._mk) { C._mk = C.makeChar; C.makeChar = function (p, c) { const A = C._mk(p, c), f = A.set; A.set = st => { A.last = st; const r = f.call(A, st), on = st && st.sit; if (on || A._s) { if (on) [A.legL, A.legR].forEach(l => l.hip.setAttribute('transform', l.hip.getAttribute('transform') + ' scale(1.1,.5)')); A.shadow.setAttribute('opacity', on ? 0 : .22); A._s = on; } return r; }; return A; }; } // guarda a última pose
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


  const FY = E.FLOOR;
  C.easeOutBack = C.easeOutBack || (k => { const c = 1.70158; k = C.clamp(k, 0, 1); return k <= 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); });
  E.note = p => { const q = g(p); el('path', { d: 'M 0 0 V -58 L 34 -68 V -10', stroke: C.OUT, 'stroke-width': 8, fill: 'none' }, q); el('ellipse', O({ cx: -11, cy: 2, rx: 14, ry: 10, fill: '#ffd23f', 'stroke-width': 4 }), q); el('ellipse', O({ cx: 23, cy: -8, rx: 14, ry: 10, fill: '#ffd23f', 'stroke-width': 4 }), q); return q; };
  E.notes = function (p, n) { const N = []; for (let i = 0; i < n; i++) N.push(E.note(p)); return (ta, x, y, on, dir) => N.forEach((q, i) => { const k = (ta * 0.3 + i / n) % 1; q.setAttribute('transform', `translate(${x + (dir || 1) * (k - .2) * 260 * (i % 2 ? 1 : -1)},${y - k * 330 + Math.sin(k * 9 + i) * 24}) scale(${0.7 + 0.35 * Math.sin(k * 3)}) rotate(${Math.sin(ta * 2 + i) * 14})`); q.setAttribute('opacity', on * Math.sin(k * Math.PI)); }); };
  E.rua = function (G, o) { const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'chars', 'front', 'fx']); const H = [{ w: 420, h: 560, color: '#f2c890', seed: 11 }, { w: 400, h: 620, color: '#9bcfb0', seed: 12 }, { w: 430, h: 540, color: '#e8a08a', seed: 13 }, { w: 400, h: 600, color: '#a8c0e0', seed: 14 }, { w: 420, h: 560, color: '#e8d38a', seed: 15 }, { w: 400, h: 620, color: '#c8a8d8', seed: 16 }]; const x0 = -700; S.street(L, { night: o.night, mood: o.mood || 'day', base: 1400, church: false, poles: [-560, 545, 1650], x0, moonX: 760, houses: H.map(h => Object.assign({ doorAt: 1 }, h)) }); const Ls = Object.values(L).map(l => [l, 1]); return { L, H, x0, base: 1400, cam(c) { C.cam(Ls, c); } }; };
  // ---------- barraca: origem no centro da mesa, no chão (y=0) ----------
  E.porco = function (p) { const q = g(p); for (const x of [-34, 26]) el('rect', O({ x, y: 22, width: 20, height: 26, rx: 6, fill: '#f29ab0', 'stroke-width': 4 }), q); el('ellipse', O({ cx: 0, cy: 0, rx: 62, ry: 44, fill: '#f7afc0', 'stroke-width': 5 }), q); el('path', O({ d: 'M 24 -36 L 36 -62 L 50 -28 Z', fill: '#f29ab0', 'stroke-width': 4 }), q); el('ellipse', O({ cx: 58, cy: 4, rx: 17, ry: 20, fill: '#f29ab0', 'stroke-width': 4 }), q); for (const y of [-3, 11]) el('circle', { cx: 60, cy: y, r: 3.5, fill: C.OUT }, q); el('circle', { cx: 32, cy: -10, r: 6, fill: C.OUT }, q); el('path', { d: 'M -60 -6 q -20 -4 -14 -18 q 10 -8 12 4', stroke: C.OUT, 'stroke-width': 5, fill: 'none' }, q); el('path', { d: 'M -16 -42 H 12', stroke: C.OUT, 'stroke-width': 7, 'stroke-linecap': 'round' }, q); el('path', { d: 'M -34 -22 Q -20 -34 0 -32', stroke: '#ffe0e8', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, q); return q; };
  E.moeda = p => { const q = g(p); el('circle', O({ cx: 0, cy: 0, r: 30, fill: '#ffd23f' }), q); el('circle', { cx: 0, cy: 0, r: 21, fill: 'none', stroke: '#d99a1e', 'stroke-width': 4 }, q); S.text(q, 0, 11, '1', 32, '#b8761a'); return q; };
  E.placa = function (p, t1, t2) { const q = g(p); el('path', O({ d: 'M -186 -70 L 180 -78 L 188 66 L -180 74 Z', fill: '#f7e3b8', 'stroke-width': 6 }), q); el('path', { d: 'M -170 -20 Q 0 -30 172 -24 M -170 34 Q 20 26 176 30', stroke: '#e6cc96', 'stroke-width': 4, fill: 'none' }, q); const a = S.text(q, 0, -8, t1, 74, '#e0483a'), b = S.text(q, 0, 54, t2, 54, '#2f6fb0'); return { G: q, a, b }; };
  // back: postes e placa (atrás do menino) · front: mesa e porquinho
  E.barraca = function (pb, pf) { const B0 = g(pb), F = g(pf); for (const x of [-196, 184]) el('rect', O({ x, y: -640, width: 16, height: 640, fill: '#b5774c', 'stroke-width': 4 }), B0); const pl = E.placa(g(B0, { transform: 'translate(0,-606)' }), 'ELOGIO', 'R$ 1'); el('path', O({ d: 'M -214 -168 H 214 V -138 H -214 Z', fill: '#c98a52' }), F); el('path', O({ d: 'M -204 -140 H 204 V -8 ' + Array.from({ length: 8 }, (_, i) => `Q ${204 - i * 51 - 25} 18 ${204 - (i + 1) * 51} -8`).join(' ') + ' Z', fill: '#ef6a5a' }), F); for (let i = 0; i < 4; i++) el('path', { d: `M ${-178 + i * 102} -136 h 51 V -4 h -51 Z`, fill: '#fff6e6', opacity: .92 }, F); const pc = E.porco(g(F, { transform: 'translate(136,-216) scale(.92)' })); const mv = (x, y) => { B0.setAttribute('transform', `translate(${x},${y})`); F.setAttribute('transform', `translate(${x},${y})`); }; return { B: B0, F, pl, pc, mv, tilt(a) { pl.G.setAttribute('transform', `rotate(${a})`); } }; };
  E.nota100 = p => { const q = g(p); el('rect', O({ x: -84, y: -40, width: 168, height: 80, rx: 6, fill: '#9fd0c4', 'stroke-width': 5 }), q); el('rect', { x: -70, y: -27, width: 140, height: 54, rx: 4, fill: 'none', stroke: '#5a9a8c', 'stroke-width': 4 }, q); S.text(q, 0, 17, '100', 48, '#e8fff6'); return q; };
  // boné de padeiro
  E.touca = A => { const q = g(A.head); el('path', O({ d: `M ${-A.hr * .86} ${A.hy - A.hr * .52} V ${A.hy - A.hr * .98} Q ${-A.hr * 1.3} ${A.hy - A.hr * 1.75} ${-A.hr * .4} ${A.hy - A.hr * 1.62} Q 0 ${A.hy - A.hr * 2.05} ${A.hr * .4} ${A.hy - A.hr * 1.62} Q ${A.hr * 1.3} ${A.hy - A.hr * 1.75} ${A.hr * .86} ${A.hy - A.hr * .98} V ${A.hy - A.hr * .52} Q 0 ${A.hy - A.hr * .8} ${-A.hr * .86} ${A.hy - A.hr * .52} Z`, fill: '#fff' }), q); return q; };
  E.rodo = A => { const q = g(A.armR.hand); el('path', { d: 'M 0 -200 V 250', stroke: C.OUT, 'stroke-width': 21, 'stroke-linecap': 'round' }, q); el('path', { d: 'M 0 -200 V 250', stroke: '#e0b050', 'stroke-width': 12, 'stroke-linecap': 'round' }, q); el('path', O({ d: 'M -52 240 H 52 L 74 306 Q 0 326 -74 306 Z', fill: '#e8eef4' }), q); return q; };
  E.celular = A => { const q = g(A.armR.hand); el('rect', O({ x: -24, y: -10, width: 48, height: 74, rx: 9, fill: '#2a2f3c', 'stroke-width': 4 }), q); el('rect', { x: -17, y: -1, width: 34, height: 54, rx: 3, fill: '#a9e0ff' }, q); return q; };
  // ---------- saguão do prédio ----------
  E.saguao = function (G) { const L = S.layers(G, ['back', 'mid', 'chars', 'front', 'fx']); S.room(L.back, { wall: '#cfd6e2', wall2: '#8a94a8', pattern: '#dae0ea', floor: '#b9bfca', floorY: FY }); for (const x of [60, 780]) { el('rect', O({ x: x - 16, y: FY - 620, width: 272, height: 620, fill: '#6a7488', 'stroke-width': 6 }), L.back); el('rect', O({ x, y: FY - 604, width: 119, height: 604, fill: '#aab4c6' }), L.back); el('rect', O({ x: x + 121, y: FY - 604, width: 119, height: 604, fill: '#aab4c6' }), L.back); el('rect', O({ x: x + 70, y: FY - 710, width: 100, height: 62, rx: 8, fill: '#2a2f3c' }), L.back); } const n = [S.text(L.back, 180, FY - 662, '1', 46, '#ffb03a'), S.text(L.back, 900, FY - 662, '1', 46, '#ffb03a')]; el('ellipse', { cx: 540, cy: FY + 150, rx: 420, ry: 50, fill: '#fff', opacity: .25 }, L.back); const Ls = Object.values(L).map(l => [l, 1]); return { L, n, cam(c) { C.cam(Ls, c); } }; };
  // ---------- o prédio: 20 andares x 19 janelas ----------
  const FT = { B: ['11.', '1.1', '11.', '1.1', '11.'], O: ['111', '1.1', '1.1', '1.1', '111'], M: ['1...1', '11.11', '1.1.1', '1...1', '1...1'], D: ['11.', '1.1', '1.1', '1.1', '11.'], I: ['1', '1', '1', '1', '1'], A: ['111', '1.1', '111', '1.1', '1.1'], C: ['111', '1..', '1..', '1..', '111'], E: ['111', '1..', '11.', '1..', '111'], L: ['1..', '1..', '1..', '1..', '111'] };
  E.torre = function (G, o) {
    o = o || {}; const L = S.layers(G, ['sky', 'far', 'bld', 'glow', 'win', 'chars', 'front', 'fx']); const sk = el('rect', { x: -3000, y: -3000, width: 7200, height: 7000, fill: o.day ? '#a9dcf2' : '#2a2a5c' }, L.sky); void sk; if (!o.day) for (let i = 0; i < 90; i++) { const r = C.rng(140 + i); el('circle', { cx: r() * 3600 - 1260, cy: r() * 2400 - 1700, r: 2 + r() * 3, fill: '#fff3cf', opacity: .7 }, L.sky); }
    const r = C.rng(21); for (let i = 0; i < 12; i++) { const h = 500 + r() * 600; el('rect', O({ x: -1100 + i * 270, y: 1560 - h, width: 250, height: h, fill: o.day ? '#8fb4cc' : '#3a3a70' }), L.far); } el('rect', O({ x: -24, y: -170, width: 1128, height: 1740, fill: o.day ? '#7a90b0' : '#454a78', 'stroke-width': 9 }), L.bld); el('rect', O({ x: -60, y: -214, width: 1200, height: 54, fill: o.day ? '#5a7090' : '#343866' }), L.bld);
    const on = {}; const put = (t, row) => { const w = t.split('').reduce((a, c) => a + FT[c][0].length + 1, -1); let x = Math.floor((19 - w) / 2); for (const c of t) { FT[c].forEach((ln, y) => [...ln].forEach((b, k) => { if (b === '1') on[`${row + y},${x + k}`] = 1; })); x += FT[c][0].length + 1; } }; put('BOM', 0); put('DIA', 6); put('CELIA', 14); on['12,6'] = 1; on['13,5'] = 1; const WN = [];
    for (let y = 0; y < 20; y++) for (let x = 0; x < 19; x++) { const X = 14 + x * 55.6, Y = -140 + y * 68; el('rect', { x: X, y: Y, width: 46, height: 52, rx: 4, fill: o.day ? '#a9c8dc' : '#262a50', stroke: '#1d1a3a', 'stroke-width': 3 }, L.win); const w = el('rect', { x: X, y: Y, width: 46, height: 52, rx: 4, fill: '#ffdc7a', stroke: '#7a4a1a', 'stroke-width': 3, opacity: 0 }, L.win); WN.push([w, y, x, !!on[`${y},${x}`], r()]); }
    const gw = el('circle', { cx: 540, cy: 560, r: 1300, fill: 'url(#glowWarm)', opacity: 0 }, L.fx); el('rect', O({ x: 380, y: 1254, width: 320, height: 316, fill: '#ffdf9e', 'stroke-width': 7 }), L.win); el('path', O({ d: 'M 330 1254 H 750 L 720 1210 H 360 Z', fill: '#c0394a' }), L.win); el('path', { d: 'M 540 1254 V 1570', stroke: C.OUT, 'stroke-width': 6 }, L.win); const dl = g(L.win); el('rect', O({ x: 384, y: 1258, width: 152, height: 310, fill: '#5a7a9a' }), dl); const dr = g(L.win); el('rect', O({ x: 544, y: 1258, width: 152, height: 310, fill: '#5a7a9a' }), dr); el('rect', { x: -3000, y: 1566, width: 7200, height: 3000, fill: o.day ? '#c9b79a' : '#4a4668' }, L.win); el('path', { d: 'M -3000 1568 H 4200', stroke: C.OUT, 'stroke-width': 7 }, L.win); el('path', { d: 'M -3000 1800 H 4200', stroke: C.OUT, 'stroke-width': 6 }, L.win); el('rect', { x: -3000, y: 1803, width: 7200, height: 2500, fill: o.day ? '#8a8a92' : '#34325a' }, L.win);
    const Ls = Object.values(L).map(l => [l, 1]);
    return { L, cam(c) { C.cam(Ls, c); }, porta(k) { dl.setAttribute('transform', `translate(${384 * (.92 * k)},0) scale(${1 - .92 * k},1)`); dr.setAttribute('transform', `translate(${696 * (.92 * k)},0) scale(${1 - .92 * k},1)`); }, luz(all, word) { gw.setAttribute('opacity', all * .3); WN.forEach(([w, y, x, isOn, rr]) => { const a = C.smooth((all * 1.5 - (19 - y) / 19 - rr * .15) * 5), wk = word[y < 6 ? 0 : y < 12 ? 1 : 2]; w.setAttribute('opacity', isOn ? a : a * (1 - .97 * C.smooth(wk * 1.4 - rr * .4))); }); } };
  };
  // sentado no meio-fio
  E.sit = (A, x, y, s) => { return Object.assign(E.headAt(A, x, y, s), { sit: 1, legs: { L: { hip: -20, knee: 20, foot: 0 }, R: { hip: 20, knee: -20, foot: 0 } } }); };
  E.say = (ta, sp) => (Math.sin(ta * (sp || 16)) > -.15 ? 'open' : 'smile');
})();
