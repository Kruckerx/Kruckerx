/* Cenários e utilidades do episódio "A Menina que Desenhava o Tempo". */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, W = C.Serra, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});
  E.reach = function (Rr, side, lx, ly) { const D = Rr.dims, sx = side * (D.torsoW / 2 + 1); const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side); return { sh: k.a1, el: k.a2 }; };
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });
  E.mixCam = (a, b, k) => ({ x: C.lerp(a.x, b.x, k), y: C.lerp(a.y, b.y, k), zoom: C.lerp(a.zoom, b.zoom, k), fx: 540, fy: 960 });
  E.headY = Rr => { const D = Rr.dims; return -(D.legLen + 8 + D.torsoH + 92 * Rr.spec.headScale); };
  E.GY = 1400;        // house base line
  E.FY = 1470;        // feet on the road
  E.LIA_HOUSE = [200, 460];
  E.DOOR = 200 + 30 + (460 - 60) * 0.25;   // door centre x of Lia's house
  E.GARDEN = [690, 1150];

  E.defs = function (svg) {
    T.defs(svg);
    const d = svg.querySelector('defs');
    const f = el('filter', { id: 'crayon', x: '-5%', y: '-5%', width: '110%', height: '110%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.8', numOctaves: 2, seed: 7, result: 'n' }, f);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 5 }, f);
  };

  // ---------- story curves (absolute time) ----------
  E.ramp = (ta, a, b) => C.smooth((ta - a) / (b - a));
  E.story = ta => ({
    snow: ta >= 15.25 && ta < 19.49 ? 1 : 0,
    health: ta < 27 ? 1 : ta < 31.2 ? 1 - 0.25 * E.ramp(ta, 27, 29.9) : ta < 54.29 ? 0.75 * (1 - E.ramp(ta, 31.3, 32.2)) : E.ramp(ta, 54.6, 57),
    level: ta < 30.4 ? 1 : ta < 54.29 ? 1 - E.ramp(ta, 30.45, 31.1) : E.ramp(ta, 54.3, 55.6),
    garden: ta < 32.3 ? 1 : ta < 54.29 ? 1 - E.ramp(ta, 32.35, 33.6) : 1,
    grow: ta < 54.29 ? 1 : E.ramp(ta, 55.9, 56.69) * 0.6 + E.ramp(ta, 56.69, 60) * 0.4,
    hot: ta < 25.3 ? 0 : ta < 36.6 ? E.ramp(ta, 26.8, 30) : 0,
    rainbow: E.ramp(ta, 57.1, 58.6),
  });

  // ---------- the valley: mountains, fields, river, village, garden ----------
  E.HOUSES = [[-1500, 420, '#f2c14e', 560], [-1080, 440, '#6fa8c7', 640], [-640, 420, '#e99a8c', 540], [-220, 400, '#9bcfb0', 600], [200, 460, '#f3ead6', 580], [1180, 440, '#b59ac9', 600], [1620, 420, '#f0a35e', 560], [2600, 440, '#e4d36b', 600], [3040, 420, '#6fa8c7', 560]];
  E.valley = function (G) {
    const L = S.layers(G, ['sky', 'mtn', 'hills', 'land', 'props', 'chars', 'fg']);
    const sky = W.sky(L.sky);
    const mtn = W.mountains(L.mtn);
    const hills = W.hills(L.hills);
    // ground behind houses (grass) + river + road + bridge
    el('rect', O({ x: -3000, y: 1250, width: 7000, height: 160, fill: '#7fb069' }), L.land);
    const river = W.river(L.land);
    const roadD = `M -3000 ${E.GY} L 2080 ${E.GY} L 2080 ${E.GY + 140} L -3000 ${E.GY + 140} Z M 2520 ${E.GY} L 5000 ${E.GY} L 5000 ${E.GY + 140} L 2520 ${E.GY + 140} Z`;
    el('path', O({ d: roadD, fill: '#d9c39a' }), L.land);
    for (let x = -3000; x < 5000; x += 70) if (x < 2080 || x > 2520) el('ellipse', { cx: x + 20, cy: E.GY + 40 + ((x / 70) % 3) * 30, rx: 10, ry: 5, fill: '#b89c6e', opacity: 0.7 }, L.land);
    el('path', O({ d: `M -3000 ${E.GY + 140} L 2080 ${E.GY + 140} L 2080 3400 L -3000 3400 Z M 2520 ${E.GY + 140} L 5000 ${E.GY + 140} L 5000 3400 L 2520 3400 Z`, fill: '#6aa84f' }), L.land);
    const r = C.rng(31); for (let i = 0; i < 140; i++) { const x = -3000 + r() * 8000; if (x > 2050 && x < 2550) continue; const y = E.GY + 170 + r() * 900, h = 18 + r() * 26; el('path', { d: `M ${x} ${y} q ${-4 + r() * 8} ${-h / 2} ${-3 + r() * 6} ${-h}`, stroke: '#4f8a3a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, L.land); }
    for (let i = 0; i < 90; i++) { const x = -2600 + r() * 7000; if (x > 2000 && x < 2600) continue; const y = E.GY + 200 + r() * 1300, s = 0.7 + (y - E.GY) / 1300, c = ['#f4f1e8', '#f9dc5c', '#e07a5f', '#b59ac9'][i % 4];
      for (let p = 0; p < 5; p++) { const a = p * Math.PI * 0.4; el('circle', { cx: x + Math.cos(a) * 9 * s, cy: y + Math.sin(a) * 9 * s, r: 7 * s, fill: c }, L.land); }
      el('circle', { cx: x, cy: y, r: 5 * s, fill: '#f29e00' }, L.land); }
    for (const [x, y, s] of [[-900, 1900, 1.4], [150, 2150, 1.6], [1300, 1950, 1.3], [2900, 2000, 1.5]]) { const b = g(L.land, { transform: `translate(${x},${y}) scale(${s})` }); for (const [cx, cy, rr] of [[-60, -30, 60], [40, -40, 70], [0, -80, 60]]) el('circle', O({ cx, cy, r: rr, fill: '#5c9a55' }), b); }
    W.bridge(L.land, 2080, 2520, E.GY);
    // houses (all with tiled roofs so snow can sit on them)
    const caps = [];
    E.HOUSES.forEach(([x, w, col, h], i) => {
      T.house(L.land, x, E.GY, { w, h, color: col, roof: 'tile', seed: 70 + i, lit: false, doorAt: 0 });
      const ry = E.GY - h - 8;
      caps.push(el('path', O({ d: `M ${x - 30} ${ry + 18} L ${x + w * 0.5} ${ry - 126} L ${x + w + 30} ${ry + 18} Q ${x + w * 0.75} ${ry - 4} ${x + w * 0.6} ${ry + 10} Q ${x + w * 0.45} ${ry - 8} ${x + w * 0.3} ${ry + 12} Q ${x + w * 0.1} ${ry} ${x - 30} ${ry + 18} Z`, fill: '#f6f9fc', 'stroke-width': 3, opacity: 0 }), L.land));
    });
    const garden = W.garden(L.land, E.GARDEN[0], E.GARDEN[1], E.GY);
    // snow on the road/grass
    const groundSnow = el('path', O({ d: `M -3000 ${E.GY - 6} Q -1000 ${E.GY - 30} 500 ${E.GY - 8} T 5000 ${E.GY - 12} L 5000 3400 L -3000 3400 Z`, fill: '#eef4fa', 'stroke-width': 3, opacity: 0 }), L.land);
    // weather fx in screen space
    const fx = g(G);
    const warm = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#ff9d2e', opacity: 0, style: 'mix-blend-mode:soft-light' }, fx);
    const nightTint = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#141a40', opacity: 0 }, fx);
    const snowfall = W.snowfall(fx, 120, 4);
    const rain = R.rain(fx, 220, 17);
    const flash = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#eef4ff', opacity: 0 }, fx);
    const Ls = [[L.sky, 0.08], [L.mtn, 0.25], [L.hills, 0.55], [L.land, 1], [L.props, 1], [L.chars, 1], [L.fg, 1.15]];
    return {
      L, Ls, river, garden,
      update(ta, st) {
        st = Object.assign(E.story(ta), st || {});
        const snow = st.snow;
        sky.set({ t: ta, dusk: st.dusk || 0, grey: st.grey || (snow ? 0.35 : 0), night: st.night || 0, sun: st.sun, sunK: st.sunK, hot: st.hot, cloud: st.cloud === undefined ? (snow ? 0.6 : 0.3) : st.cloud, dark: st.dark || (snow ? 0.15 : 0), fat: st.fat, rainbow: st.rainbow });
        mtn.set({ snow }); hills.set({ health: st.health, snow });
        river.set({ level: st.level, t: ta });
        garden.set({ health: st.garden, grow: st.grow, snow, t: ta });
        caps.forEach(c => c.setAttribute('opacity', snow)); groundSnow.setAttribute('opacity', snow);
        warm.setAttribute('opacity', (st.hot || 0) * 0.45);
        nightTint.setAttribute('opacity', (st.night || 0) * 0.45);
        snowfall(ta, st.snowfall === undefined ? snow * 0.7 : st.snowfall);
        rain(ta, st.rain || 0);
        flash.setAttribute('opacity', st.flash || 0);
      },
      cam(c) { C.cam(Ls, c); },
    };
  };

  // ---------- grandmother's kitchen at night ----------
  E.room = function (G) {
    const L = S.layers(G, ['back', 'chars', 'front', 'fx']);
    S.room(L.back, { wall: '#e6c79a', wall2: '#b9825a', pattern: '#c98a5e', floor: '#9c6a3c', floorY: 1560 });
    // window with rain outside
    const wx = 300, wy = 760, ww = 360, wh = 440;
    S.window(L.back, { x: wx, y: wy, w: ww, h: wh, view: 'night', curtain: '#7b4f9e' });
    const id = C.uid('wc'); const cp = el('clipPath', { id }, L.back); el('rect', { x: wx - ww / 2, y: wy - wh / 2, width: ww, height: wh }, cp);
    const rg = g(L.back, { 'clip-path': `url(#${id})` });
    const rgi = g(rg, { transform: `translate(${wx - ww / 2 + 40},${wy - wh / 2 - 120}) scale(0.32)` });
    const rainIn = R.rain(rgi, 90, 23);
    [...rgi.querySelectorAll('path')].forEach(p => { p.setAttribute('vector-effect', 'non-scaling-stroke'); });
    const winFlash = el('rect', { x: wx - ww / 2, y: wy - wh / 2, width: ww, height: wh, fill: '#eef4ff', opacity: 0 }, rg);
    S.picture(L.back, 820, 560, 200, 150, '#cfe3e0');
    S.shelves(L.back, 640, 1180, 360, 2, 5);
    // table in front (top at TY)
    const TY = 1330;
    el('rect', O({ x: 120, y: TY - 26, width: 900, height: 40, rx: 10, fill: '#8a5a32' }), L.front);
    el('rect', O({ x: 150, y: TY + 14, width: 840, height: 420, fill: '#7a4e2c' }), L.front);
    for (const x of [190, 590]) el('rect', { x, y: TY + 60, width: 360, height: 300, rx: 10, fill: 'none', stroke: '#000', 'stroke-opacity': 0.2, 'stroke-width': 5 }, L.front);
    for (const x of [370, 770]) el('circle', O({ cx: x, cy: TY + 110, r: 12, fill: '#d9a441', 'stroke-width': 2.5 }), L.front);
    // book lying open on the table + crayons
    const bk = g(L.front);
    el('path', O({ d: `M 420 ${TY - 22} L 450 ${TY - 50} L 640 ${TY - 50} L 670 ${TY - 22} Z`, fill: '#f6ebcf', 'stroke-width': 3 }), bk);
    el('path', { d: `M 545 ${TY - 50} V ${TY - 22}`, stroke: '#7a5a3a', 'stroke-width': 3 }, bk);
    for (const [x, c] of [[700, '#3f8fd2'], [730, '#f29e00'], [760, '#66717e']]) el('rect', O({ x, y: TY - 34, width: 12, height: 48, rx: 3, fill: c, transform: `rotate(70,${x},${TY - 30})`, 'stroke-width': 2 }), bk);
    const lamp = g(L.front, { transform: `translate(930,${TY - 20})` });
    el('circle', { cx: 0, cy: -150, r: 300, fill: 'url(#glowWarm)', opacity: 0.75 }, lamp);
    el('ellipse', O({ cx: 0, cy: 0, rx: 50, ry: 12, fill: '#3d3a3a' }), lamp);
    el('rect', O({ x: -6, y: -120, width: 12, height: 120, fill: '#3d3a3a' }), lamp);
    el('path', O({ d: 'M -60 -110 L -36 -190 L 36 -190 L 60 -110 Z', fill: '#ffe2a0' }), lamp);
    const warm = el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#ffb050', opacity: 0.18, style: 'mix-blend-mode:soft-light' }, L.fx);
    const dark = el('rect', { x: -500, y: -500, width: 2100, height: 2900, fill: '#1a1030', opacity: 0.18 }, L.fx);
    const Ls = Object.values(L).map(l => [l, 1]);
    return {
      L, Ls, TY,
      update(ta, st) { st = st || {}; rainIn(ta, st.rain || 0); winFlash.setAttribute('opacity', st.flash || 0); },
      cam(c) { C.cam(Ls, c); },
    };
  };

  // ---------- notebook on a little stand in the square + chalkboard tally ----------
  E.stand = function (parent, x, y) {
    const G = g(parent, { transform: `translate(${x},${y})` });
    el('rect', O({ x: -14, y: -260, width: 28, height: 260, fill: '#7a4e2a' }), G);
    el('rect', O({ x: -70, y: -14, width: 140, height: 18, rx: 6, fill: '#6b4426' }), G);
    el('path', O({ d: 'M -120 -250 L 120 -250 L 100 -300 L -100 -300 Z', fill: '#8a5a32' }), G);
    el('path', O({ d: 'M -100 -300 L -4 -296 L -4 -360 L -96 -350 Z', fill: '#f6ebcf', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M 100 -300 L 4 -296 L 4 -360 L 96 -350 Z', fill: '#f6ebcf', 'stroke-width': 3 }), G);
    el('circle', { cx: 50, cy: -330, r: 14, fill: 'none', stroke: '#f29e00', 'stroke-width': 4 }, G);
    el('path', { d: 'M -80 -320 q 10 -16 26 -8 q 12 -12 24 0 q 10 8 0 16 z', fill: 'none', stroke: '#66717e', 'stroke-width': 4 }, G);
    return G;
  };
  E.board = function (parent, x, y) {
    const G = g(parent, { transform: `translate(${x},${y})` });
    for (const lx of [-150, 150]) el('rect', O({ x: lx - 10, y: -380, width: 20, height: 380, fill: '#7a4e2a' }), G);
    el('rect', O({ x: -200, y: -400, width: 400, height: 260, rx: 10, fill: '#2f4a3a', 'stroke-width': 5 }), G);
    el('rect', { x: -186, y: -386, width: 372, height: 232, rx: 6, fill: 'none', stroke: '#8a5a32', 'stroke-width': 10 }, G);
    // icons: sun, cloud, rain
    el('circle', { cx: -120, cy: -330, r: 22, fill: 'none', stroke: '#ffd45a', 'stroke-width': 5 }, G);
    el('path', { d: 'M -30 -320 q -4 -24 20 -22 q 8 -20 30 -10 q 22 -4 22 18 q 14 8 0 18 z', fill: 'none', stroke: '#e8eef2', 'stroke-width': 5 }, G);
    el('path', { d: 'M 90 -340 q -4 -20 18 -18 q 8 -18 28 -8 q 20 0 18 16 q 10 8 0 14 z M 100 -310 l -6 18 M 118 -310 l -6 18 M 136 -310 l -6 18', fill: 'none', stroke: '#9fd0ff', 'stroke-width': 5 }, G);
    const marks = [];
    for (const [cx, n] of [[-120, 5], [0, 3], [120, 4]]) for (let i = 0; i < n; i++) marks.push(el('path', { d: i === 4 ? `M ${cx - 34} -230 L ${cx + 30} -200` : `M ${cx - 24 + i * 14} -240 l 0 50`, stroke: '#f4f1e8', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, G));
    return { G, set: k => marks.forEach((m, i) => m.setAttribute('opacity', k * marks.length > i ? 1 : 0)) };
  };

  // ---------- end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#6fb3d9' }, G);
    const rb = g(G);
    ['#e63946', '#f4a261', '#f9dc5c', '#81b29a', '#457b9d', '#7b4f9e'].forEach((c, i) => el('path', { d: `M ${540 - (400 - i * 30)} 900 A ${400 - i * 30} ${400 - i * 30} 0 0 1 ${540 + 400 - i * 30} 900`, stroke: c, 'stroke-width': 30, fill: 'none', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, rb));
    const sunG = g(G, { transform: 'translate(260,560)' });
    el('circle', { cx: 0, cy: 0, r: 140, fill: 'url(#glowWarm)' }, sunG);
    el('circle', O({ cx: 0, cy: 0, r: 60, fill: '#fff1b0', 'stroke-width': 4 }), sunG);
    const cl = T.cloud(G, 800, 600, 1.1);
    const ts = lines.map((l, i) => S.text(G, 540, 1040 + i * 100, l, 86, '#fff3c4'));
    return { ts, rb: [...rb.children], sunG, cl };
  };
})();
