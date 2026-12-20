/* Cenário do rio e utilidades do episódio "A Ponte que Só Aparecia com Chuva". */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, R = C.Rain, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.BANK = 1312;
  // ---- story weather ----
  E.rainK = ta => {
    if (ta < 5.9) return 0;
    if (ta < 11.4) return C.key([[5.9, 0], [6.8, 1], [9.5, 1], [10.4, 0]], ta, C.smooth);
    if (ta < 37.1) return 1;
    if (ta < 48.6) return C.key([[37.1, 1], [41.5, 0.55], [46.6, 0.3], [47.6, 0.12], [48.6, 0]], ta, C.smooth);
    if (ta < 58.98) return 0;
    return 0.55;
  };
  E.rainbowK = ta => ta < 49 ? 0 : ta < 58.98 ? C.smooth((ta - 50) / 3) * 0.7 : C.smooth((ta - 61.5) / 2.5) * 0.9;
  // bridge plank visibility
  const W = (R.BX1 - R.BX0) / R.BN, PX = i => R.BX0 + i * W + W / 2;
  E.plankX = PX;
  // Bia's run in n08: leap onto plank 20, then run left
  E.RUN0 = 44.4; E.RUNV = 560; E.JUMP = 46.3; E.LAND = 47.35;
  E.biaRunX = ta => ta < E.RUN0 ? C.lerp(1620, PX(20), C.smooth((ta - 43.98) / 0.42)) : Math.max(PX(1) + 10, PX(20) - (ta - E.RUN0) * E.RUNV);
  E.vanishAt = i => {
    if (i >= 21) return 41.8 + (23 - i) * 0.5;
    const pass = E.RUN0 + (PX(20) - PX(i)) / E.RUNV;
    return Math.min(pass + 0.06, 46.45 + (2 - Math.min(i, 2)) * 0.12);
  };
  E.plankVis = (i, ta) => {
    if (ta < 11.4) return C.clamp((ta - 6.9 - i * 0.06) / 0.25, 0, 1) * (1 - C.clamp((ta - 9.8 - i * 0.03) / 0.35, 0, 1));
    if (ta < 58.98) return 1 - C.clamp((ta - E.vanishAt(i)) / 0.35, 0, 1);
    return 1;
  };

  // ---------- the river world ----------
  E.river = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'water', 'banks', 'bridge', 'chars', 'fg']);
    const sky = R.sky(L.sky);
    el('rect', { x: -4000, y: 1150, width: 10000, height: 4000, fill: T.PAL.day.hill2 }, L.far);
    T.hills(L.far, T.PAL.day, 1080, 31);
    const hg = g(L.far, { transform: 'translate(0,1150) scale(0.42)' });
    let x = -3400; for (const h of [{ w: 420, h: 560, color: '#f2c14e', roof: 'tile', seed: 41 }, { w: 480, h: 720, color: '#6fa8c7', floors: 2, seed: 42 }, { w: 440, h: 580, color: '#e99a8c', roof: 'tile', seed: 43 }, { w: 460, h: 600, color: '#9bcfb0', seed: 44 }]) { T.house(hg, x, 0, h); x += h.w + 60; }
    for (const [tx, s] of [[-300, 0.6], [80, 0.55], [1250, 0.6], [1500, 0.5], [1750, 0.65], [2000, 0.55], [2250, 0.6]]) T.tree(L.far, tx, 1160, s, false);
    const river = R.river(L.water, -2400, 3400, 1336);
    const rip = R.ripples(L.water, [300, 1380, 1200, 600], 44, 3);
    // left bank: town houses, Tonico's house (last, with porch) by the bridge foot
    let hx = -1640;
    for (const h of [{ w: 480, h: 640, color: '#d97b4f', roof: 'tile', seed: 51 }, { w: 520, h: 760, color: '#b59ac9', floors: 2, seed: 52 }, { w: 500, h: 600, color: '#f3ead6', roof: 'tile', seed: 53 }]) { T.house(L.banks, hx, E.BANK, h); hx += h.w; }
    E.PORCH = [-120, 0];
    const porch = g(L.banks);
    el('path', O({ d: `M -150 ${E.BANK - 400} L 40 ${E.BANK - 400} L 70 ${E.BANK - 350} L -150 ${E.BANK - 350} Z`, fill: '#2f7a5d' }), porch);
    el('rect', O({ x: 22, y: E.BANK - 352, width: 16, height: 352, fill: '#7a4f2a' }), porch);
    el('rect', O({ x: -150, y: E.BANK - 26, width: 200, height: 26, fill: '#9c6a3c' }), porch);
    R.bank(L.banks, 300, -1, E.BANK, { seed: 5 });
    R.bank(L.banks, 1500, 1, E.BANK, { seed: 6 });
    T.tree(L.banks, 1960, E.BANK, 1.1, false); T.tree(L.banks, 2150, E.BANK + 10, 0.9, false);
    const cabin = R.cabin(L.banks, 1700, E.BANK, 0.62);
    // near bank (our side of the river), only seen in wide shots
    const near = g(L.fg);
    el('path', O({ d: 'M -2400 2700 Q -600 2620 900 2680 Q 2200 2740 3400 2660 L 3400 4200 L -2400 4200 Z', fill: '#6a994e' }), near);
    el('path', { d: 'M -2400 2760 Q -600 2690 900 2750 Q 2200 2810 3400 2730', stroke: '#4f7a3a', 'stroke-width': 10, fill: 'none', opacity: 0.6 }, near);
    const bridge = R.bridge(L.bridge);
    // reeds in front
    const r = C.rng(9);
    for (let i = 0; i < 40; i++) { const rx = -1800 + r() * 4600, h = 90 + r() * 140; el('path', { d: `M ${rx} ${2700 + r() * 40} q ${-10 + r() * 20} ${-h / 2} ${-6 + r() * 12} ${-h}`, stroke: '#4f7a3a', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, L.fg); }
    const rainG = g(G), rain = R.rain(rainG, 170, 7);
    const flash = C.overlay(G, '#fff');
    const Ls = [[L.sky, 0.1], [L.far, 0.4], [L.water, 1], [L.banks, 1], [L.bridge, 1], [L.chars, 1], [L.fg, 1.15]];
    return {
      L, Ls, bridge, cabin, porch,
      update(ta, st) {
        st = st || {};
        const k = st.rain === undefined ? E.rainK(ta) : st.rain;
        sky.set(Math.min(1, k * 1.4), ta, st.rainbow === undefined ? E.rainbowK(ta) : st.rainbow);
        river.set(ta); rip(ta, k); rain(ta, k);
        bridge.set(i => (st.vis ? st.vis(i, ta) : E.plankVis(i, ta)));
        flash.setAttribute('opacity', st.flash || 0);
      },
      cam(c) { C.cam(Ls, c); },
    };
  };
  // a character standing/walking on the deck or bank at x
  E.groundY = x => (x > R.BX0 && x < R.BX1 ? R.deckY(x) - 8 : E.BANK);


  E.headY = Rr => { const D = Rr.dims; return -(D.legLen + 8 + D.torsoH + 92 * Rr.spec.headScale); };
  // set a character holding an umbrella in arm L (screen right). st = char state (x,y,scale...). returns state used
  E.withUmb = function (Rr, U, st, o) {
    o = o || {};
    const side = o.side || 1, D = Rr.dims, lx = side * (o.lx === undefined ? 34 : o.lx), ly = D.shY + (o.ly === undefined ? 40 : o.ly);
    const a = E.reach(Rr, side, lx, ly);
    const arms = Object.assign({}, st.arms || {}); arms[side > 0 ? 'L' : 'R'] = { sh: a.sh, el: a.el, hand: 0 };
    Rr.set(Object.assign({}, st, { arms }));
    const sc = st.scale || 1, us = sc * (o.us || 0.95);
    const hx = st.x + lx * sc, hy = st.y + ly * sc;
    U.set(hx, hy - 300 * us, us, o.rot || 0);
  };
  // a townsperson with umbrella (umbrella drawn after char so it's in front of hand, canopy above head)
  E.UMBCOLS = ['#2b2d33', '#e63946', '#457b9d', '#f2c14e', '#81b29a', '#8e5572', '#f4a261', '#3d405b'];


  // Bia carrying the dog against her chest. st: Bia state; ds: dog scale; dir: 1 dog faces right
  E.carry = function (B, D, st, ds, o) {
    o = o || {};
    const Dm = B.dims, sc = st.scale || 1, dir = o.dir === undefined ? 1 : o.dir;
    const a = E.reach(B, 1, 30, Dm.shY + 90), b = E.reach(B, -1, -30, Dm.shY + 90);
    B.set(Object.assign({}, st, { arms: { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: b.sh, el: b.el, hand: 0 } } }));
    const cx = st.x + (o.dx || 0) * sc, cy = st.y + (Dm.shY + 60) * sc + (st.bob || 0) * sc;
    D.set(Object.assign({ x: cx - dir * 10 * ds, y: cy + 110 * ds, scale: ds, flip: dir < 0, rot: -12 * dir, t: o.t || 0, wag: 1, mouth: 0.4, tongue: 1, tailDown: 0.2 }, o.dog || {}));
  };

  // ---------- cabin interior ----------
  E.interior = function (G) {
    const L = S.layers(G, ['back', 'win', 'room', 'chars', 'fg']);
    // outside seen through the window: grey rainy sky + river
    const outSky = el('rect', { x: 560, y: 380, width: 360, height: 320, fill: '#9eaab4' }, L.win);
    const outSun = el('rect', { x: 560, y: 380, width: 360, height: 320, fill: '#bfe3f2', opacity: 0 }, L.win);
    el('rect', { x: 560, y: 600, width: 360, height: 100, fill: '#4f87a3' }, L.win);
    const rg = g(L.win); const id = C.uid('wc'); const cp = el('clipPath', { id }, L.win); el('rect', { x: 560, y: 380, width: 360, height: 320 }, cp);
    rg.setAttribute('clip-path', `url(#${id})`);
    const rain = R.rain(rg, 60, 12);
    const W = L.room;
    // plank wall with window hole (drawn as 4 rects around it)
    const wall = '#8a6a4a';
    for (const [x, y, w, h] of [[-1500, -400, 2060, 2000], [920, -400, 2000, 2000], [560, -400, 360, 780], [560, 700, 360, 900]]) el('rect', { x, y, width: w, height: h, fill: wall }, W);
    for (let i = 0; i < 40; i++) el('path', { d: `M -1500 ${-380 + i * 44} H 2900`, stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 4 }, W);
    el('rect', { x: 560, y: 380, width: 360, height: 320, fill: 'none', stroke: '#5a3f2e', 'stroke-width': 26 }, W);
    el('path', { d: 'M 740 380 V 700 M 560 540 H 920', stroke: '#5a3f2e', 'stroke-width': 14 }, W);
    el('rect', O({ x: 540, y: 700, width: 400, height: 26, fill: '#6f4e38' }), W);
    // cobwebs
    el('path', { d: 'M -60 0 L 100 0 M -60 0 L -60 160 M -60 0 L 60 110 M -10 0 Q 0 40 -60 50 M 30 0 Q 20 70 -60 100', stroke: '#fff', 'stroke-opacity': 0.4, 'stroke-width': 3, fill: 'none' }, W);
    // floor
    el('rect', O({ x: -1500, y: 1500, width: 4400, height: 1200, fill: '#6f4e38' }), W);
    for (let k = 0; k < 12; k++) el('path', { d: `M -1500 ${1520 + k * k * 7} H 2900`, stroke: '#000', 'stroke-opacity': 0.2, 'stroke-width': 3 }, W);
    // old table and stool
    const tb = g(W);
    el('rect', O({ x: -40, y: 1180, width: 460, height: 34, rx: 6, fill: '#9c6a3c' }), tb);
    for (const x of [-20, 380]) el('rect', O({ x, y: 1210, width: 26, height: 290, fill: '#7a4f2a' }), tb);
    el('rect', O({ x: 60, y: 1120, width: 70, height: 60, rx: 8, fill: '#c9b27a' }), tb);           // old tin
    // photos on the wall (filled in by scenes)
    const wallPhotos = g(W);
    for (const [px, rot, sc, scene] of [[60, -4, 0.55, E.photoPlank], [300, 3, 0.5, E.photoBridge]]) { const wg = g(wallPhotos, { transform: `translate(${px},880) scale(${sc})` }); R.photo(wg, 0, 0, 300, 220, E.TONICO_PHOTO(), { rot, scene }); }
    const dust = S.dust ? S.dust(L.fg, 30, [0, 200, 1080, 1400], 4) : null;
    return { L, outSky, outSun, rain, wallPhotos, dust };
  };
  E.TONICO_PHOTO = (k) => [{ spec: CAST.tonicoJovem, st: { x: -70, y: 150, scale: 0.36, turn: 0.3, arms: { L: { sh: -25, el: -40 }, R: { sh: 25, el: 40 } } } }, { spec: CAST.rosa, st: { x: 80, y: 150, scale: 0.34, turn: -0.3, arms: { L: { sh: -25, el: -40 }, R: { sh: 25, el: 40 } } } }];
  E.photoPlank = (inner, w, h) => { el('rect', { x: -w / 2, y: -h / 2, width: w, height: h * 0.6, fill: '#d8c296' }, inner); el('rect', { x: -w / 2, y: h * 0.1, width: w, height: h * 0.4, fill: '#b89a6a' }, inner); el('rect', O({ x: -150, y: 44, width: 300, height: 22, rx: 4, fill: '#8a6a48' }), inner); };
  E.photoBridge = (inner, w, h) => { el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: '#d8c296' }, inner); el('rect', { x: -w / 2, y: 40, width: w, height: h, fill: '#a88a5a' }, inner); el('path', { d: `M ${-w / 2} 30 Q 0 -20 ${w / 2} 30`, stroke: '#6b4523', 'stroke-width': 18, fill: 'none' }, inner); for (let i = -6; i <= 6; i++) el('rect', { x: i * w / 14 - 4, y: 26 - 46 * (1 - (i / 7) * (i / 7)) - 50, width: 8, height: 60, fill: '#6b4523' }, inner); };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#1b2230' }, G);
    const rg = g(G); const rain = R.rain(rg, 80, 3);
    const ts = lines.map((l, i) => S.text(G, 540, 930 + i * 104, l, 92, '#7fd0f0'));
    const br = g(G, { transform: 'translate(540,760)' });
    for (let i = 0; i < 9; i++) el('rect', O({ x: -180 + i * 40, y: -12 - Math.sin(Math.PI * i / 8) * 26, width: 34, height: 22, rx: 4, fill: '#a8743f', 'stroke-width': 3 }), br);
    return { ts, br, rain };
  };
})();
