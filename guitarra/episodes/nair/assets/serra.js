/* Peças do episódio "A Menina que Desenhava o Tempo": céu com clima, serra, plantações, rio, horta, neve, arco-íris, caderno. */
(function () {
  const C = window.Cartoon, T = C.Town, O = C.O, el = C.el, g = C.g;
  const W = (C.Serra = {});
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * C.clamp(k, 0, 1)).toString(16).padStart(2, '0')).join(''); };
  W.mix = mix;

  // ---------- sky: day / dusk / grey / night, sun, clouds, rainbow ----------
  W.sky = function (parent) {
    const day = g(parent); T.sky(day, T.PAL.day, 1080, 1920);
    const dusk = g(parent); T.sky(dusk, T.PAL.dusk, 1080, 1920);
    const grey = g(parent); T.sky(grey, { skyTop: '#5f6b7a', skyMid: '#8e99a4', skyLow: '#b9beba' }, 1080, 1920);
    const hot = el('rect', { x: -2000, y: -400, width: 5080, height: 2400, fill: '#ffb347', opacity: 0 }, parent);
    const night = g(parent); T.sky(night, T.PAL.night, 1080, 1920);
    const r = C.rng(21); for (let i = 0; i < 80; i++) el('circle', { cx: -600 + r() * 2300, cy: -300 + r() * 1300, r: 1.5 + r() * 2.5, fill: '#fff8e0', opacity: 0.5 + r() * 0.5 }, night);
    el('circle', { cx: 820, cy: 300, r: 130, fill: 'url(#glowCold)', opacity: 0.6 }, night);
    el('circle', O({ cx: 820, cy: 300, r: 52, fill: '#f6efd2', 'stroke-width': 3 }), night);
    // sun
    const sun = g(parent);
    el('circle', { cx: 0, cy: 0, r: 280, fill: 'url(#glowWarm)' }, sun);
    const rays = g(sun);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el('path', { d: `M ${Math.cos(a) * 105} ${Math.sin(a) * 105} L ${Math.cos(a) * 160} ${Math.sin(a) * 160}`, stroke: '#ffd45a', 'stroke-width': 14, 'stroke-linecap': 'round' }, rays); }
    el('circle', O({ cx: 0, cy: 0, r: 82, fill: '#fff1b0', 'stroke-width': 4 }), sun);
    // clouds (fat), white → storm grey
    const clouds = [[-150, 250, 1.5], [420, 150, 1.8], [980, 260, 1.6], [1500, 170, 1.7], [150, 480, 1.3], [760, 430, 1.4], [1300, 470, 1.2], [-500, 420, 1.4], [1900, 330, 1.5]].map(([x, y, s], i) => {
      const cg = T.cloud(parent, x, y, s); return { cg, body: cg.firstChild, x, y, s, i };
    });
    // rainbow
    const rb = g(parent);
    const arcs = ['#e63946', '#f4a261', '#f9dc5c', '#81b29a', '#457b9d', '#7b4f9e'].map((c, i) => el('path', { d: `M ${540 - (860 - i * 36)} 1250 A ${860 - i * 36} ${780 - i * 34} 0 0 1 ${540 + 860 - i * 36} 1250`, stroke: c, 'stroke-width': 38, fill: 'none', opacity: 0.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, rb));
    return {
      set(o) {
        const t = o.t || 0;
        dusk.setAttribute('opacity', o.dusk || 0); grey.setAttribute('opacity', o.grey || 0); night.setAttribute('opacity', o.night || 0);
        hot.setAttribute('opacity', (o.hot || 0) * 0.35);
        const sp = o.sun || [800, 300];
        sun.setAttribute('transform', `translate(${sp[0]},${sp[1]}) scale(${1 + (o.hot || 0) * 0.35})`);
        sun.setAttribute('opacity', (o.sunK === undefined ? 1 : o.sunK) * (1 - (o.grey || 0)) * (1 - (o.night || 0)));
        rays.setAttribute('transform', `rotate(${t * 12})`);
        rays.setAttribute('opacity', 0.35 + (o.hot || 0) * 0.65);
        const ck = o.cloud === undefined ? 0.35 : o.cloud, dk = o.dark || 0;
        clouds.forEach(c => {
          const on = C.clamp((ck * clouds.length - c.i) * 1.5, 0, 1);
          const s = c.s * (1 + (o.fat || 0) * 0.35);
          c.cg.setAttribute('transform', `translate(${c.x + ((t * (6 + c.i * 2)) % 300) - 150},${c.y}) scale(${s})`);
          c.cg.setAttribute('opacity', on);
          c.body.setAttribute('fill', mix('#fff7ea', '#6b7684', dk));
        });
        arcs.forEach((a, i) => a.setAttribute('stroke-dashoffset', 1 - C.clamp((o.rainbow || 0) * 1.25 - i * 0.05, 0, 1)));
      },
    };
  };

  // ---------- far mountains (snow caps always, full snow by snowK) ----------
  W.mountains = function (parent) {
    const peaks = [[-1400, 760], [-900, 560], [-350, 700], [200, 520], [700, 650], [1200, 480], [1750, 640], [2300, 540], [2900, 700]];
    let d = 'M -2000 1300 L -2000 900';
    peaks.forEach(([x, y]) => { d += ` L ${x - 230} ${y + 260} L ${x} ${y} L ${x + 230} ${y + 260}`; });
    d += ' L 3500 900 L 3500 1300 Z';
    el('path', O({ d, fill: '#8a96b8', 'stroke-width': 3 }), parent);
    peaks.forEach(([x, y]) => el('path', { d: `M ${x - 230} ${y + 260} L ${x} ${y} L ${x + 30} ${y + 260} Z`, fill: '#000', opacity: 0.1 }, parent));
    const caps = g(parent);
    peaks.forEach(([x, y]) => el('path', O({ d: `M ${x - 80} ${y + 90} L ${x} ${y} L ${x + 80} ${y + 90} L ${x + 45} ${y + 70} L ${x + 15} ${y + 100} L ${x - 20} ${y + 72} Z`, fill: '#f4f7fb', 'stroke-width': 2.5 }), caps));
    const full = el('path', O({ d, fill: '#eef3f8', 'stroke-width': 3, opacity: 0 }), parent);
    return { set: o => full.setAttribute('opacity', (o.snow || 0) * 0.9) };
  };

  // ---------- mid hills with crop rows (health: green → brown) ----------
  W.hills = function (parent) {
    const hillD = 'M -2400 1500 L -2400 1080 Q -1800 900 -1200 1060 Q -600 960 0 1090 Q 600 930 1300 1070 Q 1900 960 2600 1080 Q 3200 1000 3800 1100 L 3800 1500 Z';
    const id = C.uid('hc'); const cp = el('clipPath', { id }, parent); el('path', { d: hillD }, cp);
    el('path', O({ d: hillD, fill: '#7fb069', 'stroke-width': 3 }), parent);
    const fieldG = g(parent, { 'clip-path': `url(#${id})` });
    const green = g(fieldG), brown = g(fieldG, { opacity: 0 });
    const r = C.rng(4);
    for (let row = 0; row < 9; row++) {
      const y0 = 990 + row * 46;
      for (let x = -2400; x < 3800; x += 34 + row * 3) {
        const yy = y0 + Math.sin(x * 0.004 + row) * 30, s = 0.6 + row * 0.12;
        el('ellipse', { cx: x, cy: yy, rx: 14 * s, ry: 11 * s, fill: row % 2 ? '#5e9a4a' : '#6aa84f' }, green);
        el('path', { d: `M ${x - 10 * s} ${yy + 6} Q ${x} ${yy - 4 * s} ${x + 10 * s} ${yy + 8}`, stroke: row % 2 ? '#a5824f' : '#b89462', 'stroke-width': 5 * s, fill: 'none', 'stroke-linecap': 'round' }, brown);
      }
    }
    const dry = el('path', { d: hillD, fill: '#c9a96a', opacity: 0 }, parent);
    // trees on the ridge
    const trees = g(parent);
    for (const [x, y, s] of [[-1500, 1040, 0.5], [-700, 1010, 0.45], [500, 1000, 0.5], [1600, 1010, 0.42], [2800, 1040, 0.5]]) T.tree(trees, x, y, s);
    const snow = el('path', O({ d: hillD, fill: '#f2f6fa', 'stroke-width': 3, opacity: 0 }), parent);
    return {
      set(o) {
        const h = o.health === undefined ? 1 : o.health;
        green.setAttribute('opacity', h); brown.setAttribute('opacity', 1 - h); dry.setAttribute('opacity', (1 - h) * 0.75);
        snow.setAttribute('opacity', (o.snow || 0) * 0.92);
      },
    };
  };

  // ---------- river coming down from the hills (level 1 full → 0 dry, cracked) ----------
  W.RX = 2300;
  W.river = function (parent) {
    const G = g(parent);
    const edge = (y, k) => { const f = C.clamp((y - 1100) / 1300, 0, 1); const w = (60 + 300 * f) * k; const cx = W.RX + Math.sin(y * 0.004) * 60 * (1 - f * 0.5); return [cx - w, cx + w]; };
    const poly = k => { let a = '', b = ''; const ys = []; for (let y = 1100; y <= 2600; y += 50) ys.push(y); ys.forEach((y, i) => { const [l] = edge(y, k); a += (i ? ' L ' : 'M ') + `${l} ${y}`; }); ys.slice().reverse().forEach(y => { const [, rr] = edge(y, k); b += ` L ${rr} ${y}`; }); return a + b + ' Z'; };
    el('path', O({ d: poly(1.15), fill: '#a07a50', 'stroke-width': 3 }), G);   // bed
    const cracks = g(G, { opacity: 0 });
    const r = C.rng(9);
    for (let i = 0; i < 40; i++) { const y = 1150 + r() * 1400, [l, rr] = edge(y, 1.0), x = l + r() * (rr - l); el('path', { d: `M ${x} ${y} l ${-20 + r() * 40} ${10 + r() * 20} l ${-10 + r() * 30} ${10 + r() * 20} m -10 -20 l ${10 + r() * 20} ${-6 + r() * 12}`, stroke: '#6b4a2e', 'stroke-width': 3, fill: 'none' }, cracks); }
    const id = C.uid('rw'); const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, G);
    el('stop', { offset: 0, 'stop-color': '#7cc0d8' }, lg); el('stop', { offset: 1, 'stop-color': '#2f6f95' }, lg);
    const water = el('path', O({ d: poly(1), fill: `url(#${id})`, 'stroke-width': 3 }), G);
    const waves = [];
    for (let k = 0; k < 14; k++) waves.push({ e: el('path', { d: '', stroke: '#e3f4fa', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: 0.7 }, G), y: 1150 + k * 105, ph: k * 0.7 });
    return {
      set(o) {
        const lv = o.level === undefined ? 1 : o.level, t = o.t || 0;
        water.setAttribute('d', poly(Math.max(0.001, lv)));
        water.setAttribute('opacity', lv > 0.02 ? 1 : 0);
        cracks.setAttribute('opacity', 1 - C.smooth(lv / 0.5));
        waves.forEach(w => {
          const y = 1150 + ((w.y - 1150 + t * 120) % 1450), [l, rr] = edge(y, lv), m = (l + rr) / 2, hw = (rr - l) * 0.3;
          w.e.setAttribute('d', `M ${m - hw + Math.sin(t * 2 + w.ph) * hw * 0.4} ${y} q ${hw * 0.5} -8 ${hw} 0`);
          w.e.setAttribute('opacity', lv > 0.15 ? 0.7 : 0);
        });
      },
    };
  };
  W.bridge = function (parent, x0, x1, y) {
    const G = g(parent);
    for (let x = x0; x < x1; x += 40) el('rect', O({ x, y: y - 10, width: 38, height: 150, fill: (x / 40) % 2 ? '#a0703f' : '#b07a45', 'stroke-width': 2.5 }), G);
    for (const yy of [y - 70, y - 40]) el('rect', O({ x: x0 - 10, y: yy, width: x1 - x0 + 20, height: 14, rx: 6, fill: '#8a5a32', 'stroke-width': 3 }), G);
    for (let x = x0; x <= x1; x += 110) el('rect', O({ x: x - 8, y: y - 80, width: 16, height: 80, fill: '#7a4e2a', 'stroke-width': 3 }), G);
    return G;
  };

  // ---------- one garden plant: alive (leafy + tomatoes), dead (brown droop), grow 0→1 ----------
  W.plant = function (parent, x, y, s, seed) {
    const P = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const live = g(P), dead = g(P, { opacity: 0 });
    el('path', { d: 'M 0 0 Q -4 -60 2 -130', stroke: '#3f7a35', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, live);
    for (const [lx, ly, a] of [[-30, -50, -30], [30, -70, 30], [-26, -100, -20], [24, -118, 20], [0, -138, 0]]) el('ellipse', O({ cx: lx, cy: ly, rx: 26, ry: 14, fill: '#5c9a55', transform: `rotate(${a},${lx},${ly})`, 'stroke-width': 3 }), live);
    const fruit = g(live);
    for (const [fx, fy] of [[-14, -78], [16, -96], [6, -55]]) el('circle', O({ cx: fx, cy: fy, r: 11, fill: seed % 2 ? '#e63946' : '#f4a261', 'stroke-width': 2.5 }), fruit);
    el('path', { d: 'M 0 0 Q 6 -40 -10 -70 Q -30 -90 -40 -60', stroke: '#8a6a3a', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, dead);
    for (const [lx, ly, a] of [[-24, -30, 60], [16, -40, -70], [-44, -56, 100]]) el('ellipse', O({ cx: lx, cy: ly, rx: 22, ry: 10, fill: '#a5824f', transform: `rotate(${a},${lx},${ly})`, 'stroke-width': 2.5 }), dead);
    return {
      set(h, grow, t) {
        const gr = grow === undefined ? 1 : grow;
        live.setAttribute('opacity', h); dead.setAttribute('opacity', 1 - h);
        live.setAttribute('transform', `scale(${0.15 + 0.85 * gr},${0.1 + 0.9 * gr}) rotate(${Math.sin((t || 0) * 2 + seed) * 3})`);
        fruit.setAttribute('opacity', gr > 0.85 ? 1 : 0);
      },
    };
  };
  // the grandmother's garden: raised beds with plants and a little fence
  W.garden = function (parent, x0, x1, y) {
    const G = g(parent);
    el('rect', O({ x: x0, y: y - 30, width: x1 - x0, height: 40, rx: 8, fill: '#7a5030' }), G);
    el('rect', { x: x0 + 8, y: y - 30, width: x1 - x0 - 16, height: 14, fill: '#5a3a22' }, G);
    const plants = [];
    let i = 0; for (let x = x0 + 50; x < x1 - 20; x += 80) plants.push(W.plant(G, x, y - 22, 0.9 + (i % 2) * 0.15, i++));
    for (let x = x0 - 10; x <= x1 + 10; x += 60) el('rect', O({ x: x - 6, y: y - 70, width: 12, height: 80, rx: 3, fill: '#efe2c6', 'stroke-width': 2.5 }), G);
    el('rect', O({ x: x0 - 20, y: y - 56, width: x1 - x0 + 40, height: 10, rx: 4, fill: '#efe2c6', 'stroke-width': 2.5 }), G);
    const snow = el('path', O({ d: `M ${x0 - 10} ${y + 10} Q ${x0 + 40} ${y - 90} ${(x0 + x1) / 2} ${y - 70} Q ${x1 - 40} ${y - 100} ${x1 + 10} ${y + 10} Z`, fill: '#f4f7fb', 'stroke-width': 3, opacity: 0 }), G);
    return { G, set: (o) => { plants.forEach((p, j) => p.set(o.health === undefined ? 1 : C.clamp(o.health * 1.6 - j * 0.1, 0, 1), o.grow === undefined ? 1 : C.clamp(o.grow * 1.5 - j * 0.08, 0, 1), o.t)); snow.setAttribute('opacity', o.snow || 0); } };
  };

  // ---------- falling snow (screen space) ----------
  W.snowfall = function (parent, n, seed) {
    const r = C.rng(seed || 3), fl = [];
    for (let i = 0; i < n; i++) fl.push({ e: el('circle', { r: 4 + r() * 7, fill: '#fff', opacity: 0 }, parent), x: r() * 1200 - 60, y: r() * 2000, sp: 90 + r() * 120, ph: r() * 6, k: r() });
    return (t, k) => fl.forEach(f => {
      const on = f.k < k; f.e.setAttribute('opacity', on ? 0.9 : 0); if (!on) return;
      const y = ((f.y + t * f.sp) % 2040) - 60; f.e.setAttribute('cx', f.x + Math.sin(t * 1.3 + f.ph) * 30); f.e.setAttribute('cy', y);
    });
  };

  // ---------- the notebook, open, seen from above (screen coordinates) ----------
  // right page: x 548..948, y 560..1120 ; left page: x 132..532
  W.PAGE = { x: 548, y: 560, w: 400, h: 560 };
  const DR = {
    snow: { col: '#3f8fd2', w: 9, strokes: [] },
    sun: { col: '#f29e00', w: 10, strokes: [] },
    clouds: { col: '#66717e', w: 10, strokes: [] },
    rain: { col: '#2f6fd0', w: 8, strokes: [] },
    rainbow: { col: '#e63946', w: 9, strokes: [] },
  };
  for (const [cx, cy, rr] of [[110, 140, 55], [290, 250, 62], [150, 400, 50]]) for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; DR.snow.strokes.push(`M ${cx - Math.cos(an) * rr} ${cy - Math.sin(an) * rr} L ${cx + Math.cos(an) * rr} ${cy + Math.sin(an) * rr}`); }
  DR.snow.strokes.push('M 30 500 Q 120 460 200 495 Q 290 455 370 500');
  DR.sun.strokes.push('M 280 230 A 80 80 0 1 1 279.9 229');
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; DR.sun.strokes.push(`M ${200 + Math.cos(a) * 100} ${230 + Math.sin(a) * 100} L ${200 + Math.cos(a) * 150} ${230 + Math.sin(a) * 150}`); }
  DR.sun.strokes.push('M 165 250 Q 200 285 235 250'); DR.sun.strokes.push('M 172 210 l 2 8 M 228 210 l 2 8');
  DR.clouds.strokes.push('M 40 220 Q 30 160 90 165 Q 100 105 165 120 Q 200 80 250 120 Q 310 110 305 170 Q 350 190 320 230 Z');
  DR.clouds.strokes.push('M 150 330 Q 140 280 190 282 Q 210 235 265 255 Q 320 240 330 290 Q 375 300 350 340 Z');
  for (let i = 0; i < 16; i++) { const x = 60 + (i % 8) * 38 + (i > 7 ? 18 : 0), y = i > 7 ? 400 : 260; DR.rain.strokes.push(`M ${x} ${y} l -14 ${i > 7 ? 70 : 60}`); }
  DR.rain.strokes.push('M 60 520 l 10 -24 l 10 24 l -24 -14 l 28 0 z'); DR.rain.strokes.push('M 320 500 l 8 -20 l 8 20 l -20 -12 l 24 0 z');
  W.DRAW = DR;
  W.book = function (parent, o) {
    o = o || {};
    const G = g(parent);
    const P = W.PAGE;
    // table
    el('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: o.table || '#8a5a34' }, G);
    for (let y = -400; y < 2400; y += 70) el('path', { d: `M -400 ${y} Q 200 ${y + 14} 540 ${y - 6} T 1500 ${y + 8}`, stroke: '#000', 'stroke-opacity': 0.12, 'stroke-width': 4, fill: 'none' }, G);
    // leather cover under pages
    el('rect', O({ x: 100, y: 530, width: 880, height: 620, rx: 26, fill: '#6b3f22', 'stroke-width': 5 }), G);
    const page = (x, flip) => el('path', O({ d: flip ? `M ${x + P.w} ${P.y} L ${x + 20} ${P.y + 6} Q ${x} ${P.y + P.h / 2} ${x + 20} ${P.y + P.h - 6} L ${x + P.w} ${P.y + P.h} Z` : `M ${x} ${P.y} L ${x + P.w - 20} ${P.y + 6} Q ${x + P.w} ${P.y + P.h / 2} ${x + P.w - 20} ${P.y + P.h - 6} L ${x} ${P.y + P.h} Z`, fill: '#f6ebcf', 'stroke-width': 4 }), G);
    page(132, true); page(548, false);
    for (let k = 1; k < 12; k++) for (const x0 of [160, 570]) el('path', { d: `M ${x0} ${P.y + k * 44} h 350`, stroke: '#c9b48a', 'stroke-width': 2, opacity: 0.5 }, G);
    el('path', { d: `M 540 ${P.y} V ${P.y + P.h}`, stroke: '#7a5a3a', 'stroke-width': 6, opacity: 0.6 }, G);
    // left page: a faded old doodle (sun & cloud) from long ago
    const old = g(G, { opacity: 0.25, transform: `translate(132,${P.y})` });
    el('circle', { cx: 150, cy: 180, r: 50, fill: 'none', stroke: '#a08a60', 'stroke-width': 6 }, old);
    el('path', { d: 'M 170 300 Q 160 260 210 262 Q 230 220 280 240 Q 330 230 335 280 Q 370 300 340 330 Z', fill: 'none', stroke: '#a08a60', 'stroke-width': 6 }, old);
    // drawings
    const dg = g(G, { transform: `translate(${P.x},${P.y})` });
    const sets = {};
    for (const [name, D] of Object.entries(DR)) {
      const sg = g(dg);
      sets[name] = { g: sg, paths: D.strokes.map(d => el('path', { d, stroke: D.col, 'stroke-width': D.w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, filter: 'url(#crayon)' }, sg)), col: D.col };
    }
    // closed cover (rotates open around the spine)
    const cover = g(G);
    const outer = g(cover), inner = g(cover);
    el('rect', O({ x: 540, y: 530, width: 440, height: 620, rx: 24, fill: '#7a4526', 'stroke-width': 5 }), outer);
    el('rect', { x: 570, y: 560, width: 380, height: 560, rx: 16, fill: 'none', stroke: '#c9a24a', 'stroke-width': 5, 'stroke-dasharray': '14 10' }, outer);
    el('circle', O({ cx: 760, cy: 800, r: 64, fill: '#d9a441', 'stroke-width': 4 }), outer);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; el('path', { d: `M ${760 + Math.cos(a) * 76} ${800 + Math.sin(a) * 76} L ${760 + Math.cos(a) * 104} ${800 + Math.sin(a) * 104}`, stroke: '#d9a441', 'stroke-width': 10, 'stroke-linecap': 'round' }, outer); }
    el('path', O({ d: 'M 700 900 Q 690 860 730 862 Q 745 830 785 845 Q 825 835 830 870 Q 860 880 840 905 Z', fill: '#e9dcc0', 'stroke-width': 4 }), outer);
    el('rect', O({ x: 930, y: 780, width: 70, height: 46, rx: 10, fill: '#5a3018', 'stroke-width': 4 }), outer);
    el('rect', O({ x: 540, y: 530, width: 440, height: 620, rx: 24, fill: '#d9c49a', 'stroke-width': 5 }), inner);
    // crayon in a small hand
    const hand = g(G);
    const crayonBody = el('rect', O({ x: -14, y: -230, width: 28, height: 200, rx: 6, fill: '#3f8fd2', 'stroke-width': 3.5 }), hand);
    const tip = el('path', O({ d: 'M -14 -30 L 0 0 L 14 -30 Z', fill: '#3f8fd2', 'stroke-width': 3 }), hand);
    el('rect', { x: -14, y: -170, width: 28, height: 50, fill: '#fff', opacity: 0.35 }, hand);
    el('rect', O({ x: -60, y: -330, width: 120, height: 150, rx: 30, fill: o.sleeve || '#f2c230', 'stroke-width': 4 }), hand);
    el('ellipse', O({ cx: 0, cy: -150, rx: 48, ry: 44, fill: o.skin || '#e0a87e', 'stroke-width': 4 }), hand);
    el('path', { d: 'M -30 -140 q 30 14 60 0', stroke: C.OUT, 'stroke-width': 3, fill: 'none', opacity: 0.6 }, hand);
    const glow = el('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: '#ffc46b', opacity: 0, style: 'mix-blend-mode:soft-light' }, G);
    return {
      G,
      // drawings: {name: k}; returns tip position of the most recent active stroke
      set(st) {
        let tipAt = null, col = '#3f8fd2';
        for (const [name, S] of Object.entries(sets)) {
          const k = (st.draw && st.draw[name]) || 0, n = S.paths.length;
          S.paths.forEach((p, i) => {
            const kk = C.clamp(k * n - i, 0, 1);
            p.setAttribute('stroke-dashoffset', 1 - kk);
            if (kk > 0 && kk < 1) { const L = p.getTotalLength(), pt = p.getPointAtLength(L * kk); tipAt = [P.x + pt.x, P.y + pt.y]; col = S.col; }
          });
        }
        const cv = st.cover || 0, sx = Math.cos(cv * Math.PI);
        cover.setAttribute('transform', `translate(540,0) scale(${sx},1) translate(-540,0)`);
        outer.setAttribute('opacity', sx > 0 ? 1 : 0); inner.setAttribute('opacity', sx > 0 ? 0 : 1);
        cover.setAttribute('display', cv >= 0.999 ? 'none' : 'inline');
        const hp = st.hand || tipAt;
        hand.setAttribute('display', hp && st.handOn !== false ? 'inline' : 'none');
        if (hp) hand.setAttribute('transform', `translate(${hp[0]},${hp[1]}) rotate(28)`);
        crayonBody.setAttribute('fill', st.crayon || col); tip.setAttribute('fill', st.crayon || col);
        glow.setAttribute('opacity', st.warm || 0);
        return tipAt;
      },
    };
  };
})();
