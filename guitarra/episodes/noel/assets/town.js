/* Illustrated environment pieces in the same flat, outlined style as the characters. */
(function () {
  const C = window.Cartoon;
  const O = C.O, el = C.el, g = C.g;
  const T = (C.Town = {});

  T.PAL = {
    day: { skyTop: '#7fb6d9', skyMid: '#bfe0e6', skyLow: '#ffd9a8', sun: '#fff1c4', hill1: '#8fb58a', hill2: '#6f9a72', light: 0 },
    dusk: { skyTop: '#4d4f8a', skyMid: '#c9879a', skyLow: '#ffc58f', sun: '#ffe2a8', hill1: '#7b7f96', hill2: '#5c6079', light: 0.3 },
    night: { skyTop: '#1f2246', skyMid: '#34345e', skyLow: '#4b4472', sun: '#f6e7b5', hill1: '#2c2d4d', hill2: '#24243f', light: 1 },
  };
  const WALLS = ['#f2c14e', '#6fa8c7', '#e99a8c', '#9bcfb0', '#f3ead6', '#d97b4f', '#b59ac9', '#f0a35e', '#e4d36b'];
  const SHUT = ['#2f7a5d', '#2d5f8a', '#7a3f2a', '#3f6b3a', '#8a2f3b'];

  T.defs = function (svg) {
    const d = el('defs', null, svg);
    const glow = el('radialGradient', { id: 'glowWarm' }, d);
    el('stop', { offset: '0', 'stop-color': '#ffe4a0', 'stop-opacity': 0.95 }, glow);
    el('stop', { offset: '0.35', 'stop-color': '#ffc46b', 'stop-opacity': 0.45 }, glow);
    el('stop', { offset: '1', 'stop-color': '#ffb050', 'stop-opacity': 0 }, glow);
    const glowC = el('radialGradient', { id: 'glowCold' }, d);
    el('stop', { offset: '0', 'stop-color': '#dfe9ff', 'stop-opacity': 0.9 }, glowC);
    el('stop', { offset: '0.4', 'stop-color': '#9fb4ff', 'stop-opacity': 0.3 }, glowC);
    el('stop', { offset: '1', 'stop-color': '#8090ff', 'stop-opacity': 0 }, glowC);
    const vig = el('radialGradient', { id: 'vignette', cx: '0.5', cy: '0.45', r: '0.75' }, d);
    el('stop', { offset: '0.55', 'stop-color': '#000', 'stop-opacity': 0 }, vig);
    el('stop', { offset: '1', 'stop-color': '#1a0f0a', 'stop-opacity': 0.4 }, vig);
    // paper grain
    const f = el('filter', { id: 'grain', x: 0, y: 0, width: '100%', height: '100%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: 2, seed: 3, result: 'n' }, f);
    el('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 0.55 0' }, f);
    const soft = el('filter', { id: 'soft', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
    el('feGaussianBlur', { stdDeviation: 6 }, soft);
    const blur2 = el('filter', { id: 'dof', x: '-10%', y: '-10%', width: '120%', height: '120%' }, d);
    el('feGaussianBlur', { stdDeviation: 3.5 }, blur2);
    return d;
  };

  T.sky = function (parent, pal, W, H) {
    const id = C.uid('sky');
    const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, parent);
    el('stop', { offset: 0, 'stop-color': pal.skyTop }, lg); el('stop', { offset: 0.6, 'stop-color': pal.skyMid }, lg); el('stop', { offset: 1, 'stop-color': pal.skyLow }, lg);
    el('rect', { x: -2000, y: -400, width: W + 4000, height: H + 400, fill: `url(#${id})` }, parent);
  };
  T.cloud = function (parent, x, y, s, col) {
    const cg = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('path', O({ d: 'M -120 20 Q -130 -20 -80 -24 Q -70 -70 -10 -60 Q 30 -100 80 -60 Q 140 -60 130 -10 Q 160 20 120 30 Z', fill: col || '#fff7ea', 'stroke-width': 3 }), cg);
    el('path', { d: 'M -100 18 Q 0 36 118 24', stroke: '#e8d6c2', 'stroke-width': 8, fill: 'none', opacity: 0.8 }, cg);
    return cg;
  };
  T.hills = function (parent, pal, y, seed) {
    const r = C.rng(seed || 2);
    let d = `M -2000 ${y + 300} L -2000 ${y}`;
    for (let x = -2000; x <= 4000; x += 220) d += ` Q ${x + 110} ${y - 60 - r() * 160} ${x + 220} ${y - r() * 40}`;
    d += ` L 4000 ${y + 300} Z`;
    el('path', O({ d, fill: pal.hill1, 'stroke-width': 3 }), parent);
    let d2 = `M -2000 ${y + 300} L -2000 ${y + 60}`;
    for (let x = -2000; x <= 4000; x += 300) d2 += ` Q ${x + 150} ${y - 20 - r() * 110} ${x + 300} ${y + 50 - r() * 30}`;
    d2 += ` L 4000 ${y + 300} Z`;
    el('path', O({ d: d2, fill: pal.hill2, 'stroke-width': 3 }), parent);
  };

  // colonial church with two towers
  T.church = function (parent, x, y, s, night) {
    const cg = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const wall = night ? '#c9c3d9' : '#fbf3e1', trim = night ? '#8f8bb0' : '#e9b949';
    el('rect', O({ x: -160, y: -420, width: 320, height: 420, fill: wall }), cg);
    for (const sx of [-1, 1]) {
      el('rect', O({ x: sx > 0 ? 100 : -200, y: -620, width: 100, height: 620, fill: wall }), cg);
      el('path', O({ d: `M ${sx > 0 ? 92 : -208} -620 L ${sx > 0 ? 150 : -150} -720 L ${sx > 0 ? 208 : -92} -620 Z`, fill: '#c4643a' }), cg);
      el('path', O({ d: `M ${sx * 150 - 18} -520 v -40 a 18 18 0 0 1 36 0 v 40 z`, fill: night ? '#2a2440' : '#5b4636' }), cg);
      el('rect', O({ x: sx * 150 - 54, y: -470, width: 108, height: 14, fill: trim, 'stroke-width': 3 }), cg);
    }
    el('path', O({ d: 'M -170 -420 Q 0 -560 170 -420 Z', fill: wall }), cg);
    el('path', O({ d: 'M -8 -560 h 16 v -40 h 20 v 14 h -20 v 40 h -16 z', fill: trim, 'stroke-width': 3 }), cg);
    el('path', O({ d: 'M -50 0 v -150 a 50 50 0 0 1 100 0 v 150 z', fill: '#6b3f28' }), cg);
    el('circle', O({ cx: 0, cy: -320, r: 34, fill: night ? '#ffd98a' : '#9cc4d8' }), cg);
    el('rect', O({ x: -170, y: -24, width: 340, height: 24, fill: trim, 'stroke-width': 3 }), cg);
    return cg;
  };

  // a colonial house / shop facade. opts: w,h,color,floors,shop,sign,door,night,seed
  T.house = function (parent, x, base, o) {
    const r = C.rng(o.seed || 1);
    const w = o.w, h = o.h, col = o.color || WALLS[(o.seed || 0) % WALLS.length];
    const shut = o.shutter || SHUT[(o.seed || 0) % SHUT.length];
    const night = o.night;
    const hg = g(parent, { transform: `translate(${x},${base})` });
    const wallCol = night ? C.shade(col, -0.55) : col;
    // wall
    el('rect', O({ x: 0, y: -h, width: w, height: h, fill: wallCol }), hg);
    // subtle plaster wear
    for (let i = 0; i < 5; i++) el('ellipse', { cx: r() * w, cy: -r() * h * 0.8, rx: 20 + r() * 40, ry: 10 + r() * 20, fill: '#000', opacity: 0.04 }, hg);
    // base band
    el('rect', O({ x: 0, y: -46, width: w, height: 46, fill: night ? C.shade(col, -0.7) : C.shade(col, -0.25), 'stroke-width': 3 }), hg);
    // corner pilasters
    el('rect', O({ x: 0, y: -h, width: 22, height: h, fill: night ? '#6c6787' : '#fbf6ea', 'stroke-width': 3 }), hg);
    el('rect', O({ x: w - 22, y: -h, width: 22, height: h, fill: night ? '#6c6787' : '#fbf6ea', 'stroke-width': 3 }), hg);
    // roof: platibanda or tiled eave
    if (o.roof === 'tile') {
      const ry = -h - 8;
      el('path', O({ d: `M -24 ${ry + 14} L ${w * 0.5} ${ry - 120} L ${w + 24} ${ry + 14} Z`, fill: night ? '#5d2f2a' : '#c4573a' }), hg);
      for (let k = 0; k < 4; k++) { const yy = ry + 10 - k * 30; const xl = -24 + (k * 30) * (w * 0.5 + 24) / 134, xr = w + 24 - (k * 30) * (w * 0.5 + 24) / 134; el('path', { d: `M ${xl} ${yy} L ${xr} ${yy}`, stroke: '#7d2f1f', 'stroke-width': 3, opacity: 0.6 }, hg); }
      tileRow(hg, -24, ry, w + 48, night);
    } else {
      el('rect', O({ x: -10, y: -h - 40, width: w + 20, height: 40, fill: night ? '#6c6787' : '#fbf6ea' }), hg);
      el('rect', O({ x: -14, y: -h - 50, width: w + 28, height: 14, fill: night ? '#57536f' : '#efe2c6', 'stroke-width': 3 }), hg);
    }
    const floors = o.floors || 1;
    const fh = (h - 46) / floors;
    // windows per floor
    const nWin = Math.max(1, Math.floor((w - 60) / 150));
    for (let f = 0; f < floors; f++) {
      const yb = -46 - f * fh;
      for (let i = 0; i < nWin; i++) {
        const cx = 30 + (w - 60) * (i + 0.5) / nWin;
        const isShop = f === 0 && o.shop && i === Math.floor(nWin / 2);
        const isDoor = f === 0 && !o.shop && i === (o.doorAt === undefined ? 0 : o.doorAt);
        if (isShop) continue;
        if (isDoor) door(hg, cx, yb, night, shut);
        else windowEl(hg, cx, yb - fh * 0.5 + 10, night, shut, r, f > 0 && o.balcony, o.lit === undefined ? r() < 0.6 : o.lit);
      }
    }
    if (o.shop) shopFront(hg, w / 2, -46, Math.min(w - 70, 300), night, o);
    if (o.sign) signBoard(hg, w / 2, -46 - (floors > 1 ? fh : fh) + 26, Math.min(w - 50, 380), o.sign, o.signColor, night, o.rusty);
    if (o.awning) awning(hg, w / 2, -46 - fh + 90, Math.min(w - 40, 340), o.awning, night);
    return hg;
  };
  function tileRow(parent, x, y, w, night) {
    const n = Math.round(w / 34);
    for (let i = 0; i < n; i++) el('rect', O({ x: x + i * (w / n), y: y - 6, width: w / n + 1, height: 26, rx: 8, fill: night ? '#7a3a2e' : (i % 2 ? '#d4643d' : '#c9583a'), 'stroke-width': 2.5 }), parent);
  }
  T.tileRow = tileRow;
  function windowEl(p, cx, cy, night, shut, r, balcony, lit) {
    const w = 78, h = 120;
    const wg = g(p, { transform: `translate(${cx},${cy})` });
    el('rect', O({ x: -w / 2 - 10, y: -h / 2 - 12, width: w + 20, height: h + 24, fill: night ? '#6c6787' : '#fbf6ea', 'stroke-width': 3 }), wg);
    const glass = night ? (lit ? '#ffcf73' : '#2a2a48') : '#3f5d73';
    el('rect', O({ x: -w / 2, y: -h / 2, width: w, height: h, fill: glass, 'stroke-width': 3 }), wg);
    if (night && lit) el('ellipse', { cx: 0, cy: 0, rx: w * 1.3, ry: h, fill: 'url(#glowWarm)', opacity: 0.55 }, wg);
    if (!night) el('path', { d: `M ${-w / 2 + 8} ${-h / 2 + 30} L ${-w / 2 + 30} ${-h / 2 + 8}`, stroke: '#fff', 'stroke-width': 4, opacity: 0.35 }, wg);
    el('path', { d: `M 0 ${-h / 2} V ${h / 2} M ${-w / 2} ${-h / 6} H ${w / 2}`, stroke: night ? '#4a4566' : '#f4ecdc', 'stroke-width': 5 }, wg);
    // shutters open
    for (const sx of [-1, 1]) {
      el('rect', O({ x: sx > 0 ? w / 2 + 10 : -w / 2 - 10 - 38, y: -h / 2 - 6, width: 38, height: h + 12, fill: night ? C.shade(shut, -0.5) : shut, 'stroke-width': 3 }), wg);
      for (let k = 0; k < 6; k++) el('path', { d: `M ${sx > 0 ? w / 2 + 14 : -w / 2 - 44} ${-h / 2 + 8 + k * 20} h 30`, stroke: '#000', 'stroke-width': 2, opacity: 0.25 }, wg);
    }
    el('rect', O({ x: -w / 2 - 16, y: h / 2 + 10, width: w + 32, height: 12, fill: night ? '#6c6787' : '#efe2c6', 'stroke-width': 3 }), wg);
    if (balcony) { el('rect', O({ x: -w / 2 - 24, y: h / 2 - 30, width: w + 48, height: 44, fill: 'none', stroke: '#2b2b2b' }), wg); for (let k = 0; k < 9; k++) el('path', { d: `M ${-w / 2 - 20 + k * (w + 40) / 8} ${h / 2 - 28} v 40`, stroke: '#2b2b2b', 'stroke-width': 3 }, wg); }
    else if (r() < 0.5) { // flower pot
      el('path', O({ d: `M -26 ${h / 2 + 10} h 52 l -6 -20 h -40 z`, fill: '#c46a3c', 'stroke-width': 3 }), wg);
      for (let k = 0; k < 5; k++) el('circle', O({ cx: -18 + k * 9, cy: h / 2 - 16 - (k % 2) * 8, r: 8, fill: night ? '#5a3d5a' : ['#e8566b', '#f3b23f', '#e8566b', '#fff', '#e8566b'][k], 'stroke-width': 2 }), wg);
    }
  }
  function door(p, cx, yb, night, shut) {
    const w = 96, h = 210;
    el('path', O({ d: `M ${cx - w / 2 - 12} ${yb} v ${-h} a ${w / 2 + 12} ${w / 2 + 12} 0 0 1 ${w + 24} 0 v ${h} z`, fill: night ? '#6c6787' : '#fbf6ea' }), p);
    el('path', O({ d: `M ${cx - w / 2} ${yb} v ${-h} a ${w / 2} ${w / 2} 0 0 1 ${w} 0 v ${h} z`, fill: night ? C.shade(shut, -0.55) : shut }), p);
    el('path', { d: `M ${cx} ${yb} v ${-h - 10}`, stroke: '#000', 'stroke-width': 3, opacity: 0.35 }, p);
    for (const sx of [-1, 1]) el('rect', { x: cx + sx * 26 - 14, y: yb - h + 30, width: 28, height: 60, rx: 4, fill: '#000', opacity: 0.12 }, p);
    el('circle', O({ cx: cx + 12, cy: yb - 100, r: 5, fill: '#e9b949', 'stroke-width': 2 }), p);
  }
  function shopFront(p, cx, yb, w, night, o) {
    const h = 250;
    el('rect', O({ x: cx - w / 2, y: yb - h, width: w, height: h, fill: night ? '#1f1d33' : '#4a3226' }), p);
    if (o.shopInside) o.shopInside(p, cx, yb, w, h);
    else {
      // shelves inside
      for (let k = 0; k < 3; k++) {
        el('rect', { x: cx - w / 2 + 10, y: yb - h + 40 + k * 64, width: w - 20, height: 6, fill: '#7a5440' }, p);
        for (let i = 0; i < 9; i++) el('rect', { x: cx - w / 2 + 18 + i * (w - 36) / 9, y: yb - h + 12 + k * 64, width: 18, height: 28, rx: 3, fill: ['#e8566b', '#f3b23f', '#6fa8c7', '#9bcfb0', '#fff'][(i + k) % 5], opacity: night ? 0.35 : 0.9 }, p);
      }
    }
    if (night) el('rect', { x: cx - w / 2, y: yb - h, width: w, height: h, fill: '#0c0b1a', opacity: o.shopLit ? 0 : 0.5 }, p);
    // rolled metal door at top
    el('rect', O({ x: cx - w / 2 - 6, y: yb - h - 26, width: w + 12, height: 30, fill: night ? '#56566b' : '#a7a9ad', 'stroke-width': 3 }), p);
    for (let k = 1; k < 4; k++) el('path', { d: `M ${cx - w / 2} ${yb - h - 26 + k * 7} h ${w}`, stroke: '#000', 'stroke-width': 1.5, opacity: 0.3 }, p);
    el('rect', O({ x: cx - w / 2 - 8, y: yb - h, width: 10, height: h, fill: night ? '#6c6787' : '#fbf6ea', 'stroke-width': 3 }), p);
    el('rect', O({ x: cx + w / 2 - 2, y: yb - h, width: 10, height: h, fill: night ? '#6c6787' : '#fbf6ea', 'stroke-width': 3 }), p);
  }
  function signBoard(p, cx, y, w, text, col, night, rusty) {
    const h = 62;
    const sg = g(p, { transform: `translate(${cx},${y})` });
    el('rect', O({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: night ? C.shade(col || '#f6e7c4', -0.5) : (col || '#f6e7c4') }), sg);
    const t = el('text', { x: 0, y: 2, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': Math.min(38, (w - 30) / (text.length * 0.56)), fill: night ? '#3d3550' : '#5a2a1c' }, sg);
    t.textContent = text;
    if (rusty) { const r = C.rng(9); for (let i = 0; i < 22; i++) el('circle', { cx: (r() - 0.5) * w, cy: (r() - 0.5) * h, r: 2 + r() * 9, fill: '#8a4a24', opacity: 0.6 }, sg); for (let i = 0; i < 6; i++) el('path', { d: `M ${(r() - 0.5) * w} ${h / 2 - 4} v ${10 + r() * 30}`, stroke: '#8a4a24', 'stroke-width': 3, opacity: 0.6 }, sg); }
    return sg;
  }
  T.signBoard = signBoard;
  function awning(p, cx, y, w, cols, night) {
    const n = 8, ag = g(p);
    for (let i = 0; i < n; i++) {
      const x0 = cx - w / 2 + i * w / n;
      el('path', O({ d: `M ${x0} ${y - 50} L ${x0 + w / n} ${y - 50} L ${x0 + w / n + 6} ${y} Q ${x0 + w / n / 2 + 3} ${y + 18} ${x0 + 6} ${y} Z`, fill: night ? C.shade(cols[i % 2], -0.55) : cols[i % 2], 'stroke-width': 3 }), ag);
    }
  }

  // sidewalk with pedra portuguesa waves + curb + cobblestone street
  T.ground = function (parent, y, night, seed) {
    const r = C.rng(seed || 4);
    const sw = 170;
    el('rect', O({ x: -2000, y, width: 6000, height: sw, fill: night ? '#77728c' : '#efe4cc', 'stroke-width': 3 }), parent);
    let d = '';
    for (let x = -2000; x < 4000; x += 120) d += `M ${x} ${y + 60} q 30 -34 60 0 t 60 0 M ${x} ${y + 120} q 30 -34 60 0 t 60 0 `;
    el('path', { d, stroke: night ? '#3c3851' : '#5b4c40', 'stroke-width': 12, fill: 'none', opacity: 0.8 }, parent);
    el('rect', { x: -2000, y, width: 6000, height: 36, fill: '#000', opacity: 0.08 }, parent);
    el('rect', O({ x: -2000, y: y + sw, width: 6000, height: 26, fill: night ? '#5d5a70' : '#cfc6b4', 'stroke-width': 3 }), parent);
    el('rect', { x: -2000, y: y + sw + 26, width: 6000, height: 800, fill: night ? '#3a3850' : '#8d8478' }, parent);
    for (let j = 0; j < 9; j++) for (let x = -2000 + (j % 2) * 30; x < 4000; x += 62) {
      const yy = y + sw + 34 + j * 40;
      el('rect', { x: x + r() * 4, y: yy, width: 54, height: 33, rx: 12, fill: night ? (r() < 0.5 ? '#46445e' : '#4d4a66') : (r() < 0.5 ? '#a39a8c' : '#b0a796'), stroke: night ? '#2b293d' : '#6f675c', 'stroke-width': 2 }, parent);
    }
  };

  // concrete utility pole with wires and a street lamp
  T.pole = function (parent, x, y, night, lamp) {
    const pg = g(parent);
    el('path', O({ d: `M ${x - 14} ${y} L ${x - 9} ${y - 900} L ${x + 9} ${y - 900} L ${x + 14} ${y} Z`, fill: night ? '#6d6a80' : '#c9c2b4' }), pg);
    el('rect', O({ x: x - 70, y: y - 850, width: 140, height: 14, fill: night ? '#57546a' : '#a59e90', 'stroke-width': 3 }), pg);
    for (const dx of [-60, -20, 20, 60]) el('rect', O({ x: x + dx - 4, y: y - 866, width: 8, height: 16, fill: '#e8e2d6', 'stroke-width': 2 }), pg);
    el('rect', O({ x: x - 26, y: y - 760, width: 52, height: 70, rx: 6, fill: night ? '#4f4d63' : '#8f8a80', 'stroke-width': 3 }), pg);
    if (lamp) {
      el('path', O({ d: `M ${x} ${y - 640} q 0 -60 90 -60 h 30`, fill: 'none', 'stroke-width': 9, stroke: C.OUT }), pg);
      el('path', { d: `M ${x} ${y - 640} q 0 -60 90 -60 h 30`, fill: 'none', 'stroke-width': 5, stroke: night ? '#55536a' : '#8f8a80' }, pg);
      el('path', O({ d: `M ${x + 100} ${y - 712} h 50 l 10 22 h -70 z`, fill: '#3c3a46', 'stroke-width': 3 }), pg);
      el('ellipse', O({ cx: x + 125, cy: y - 686, rx: 24, ry: 8, fill: night ? '#ffe7a6' : '#f3efe2', 'stroke-width': 3 }), pg);
      if (night) {
        el('circle', { cx: x + 125, cy: y - 686, r: 120, fill: 'url(#glowWarm)' }, pg);
        el('path', { d: `M ${x + 100} ${y - 684} L ${x - 80} ${y + 40} L ${x + 330} ${y + 40} L ${x + 150} ${y - 684} Z`, fill: '#ffcf7a', opacity: 0.12 }, pg);
      }
    }
    return pg;
  };
  T.wires = function (parent, xs, y, night) {
    for (let k = 0; k < 3; k++) {
      let d = '';
      for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; const yy = y - 860 + k * 6 - 4; d += `M ${a - 60 + k * 40} ${yy} Q ${(a + b) / 2} ${yy + 70 + k * 12} ${b - 60 + k * 40} ${yy} `; }
      el('path', { d, stroke: night ? '#141222' : '#2d2420', 'stroke-width': 3, fill: 'none' }, parent);
    }
  };
  // string lights between two points
  T.stringLights = function (parent, x1, y1, x2, y2, sag, n, lit) {
    const lg = g(parent);
    el('path', { d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`, stroke: C.OUT, 'stroke-width': 3, fill: 'none' }, lg);
    for (let i = 1; i < n; i++) {
      const k = i / n, x = (1 - k) * (1 - k) * x1 + 2 * k * (1 - k) * (x1 + x2) / 2 + k * k * x2;
      const y = (1 - k) * (1 - k) * y1 + 2 * k * (1 - k) * ((y1 + y2) / 2 + sag * 2) + k * k * y2;
      if (lit) el('circle', { cx: x, cy: y + 14, r: 26, fill: 'url(#glowWarm)', opacity: 0.8 }, lg);
      el('rect', O({ x: x - 3, y: y, width: 6, height: 6, fill: '#3b3b3b', 'stroke-width': 1.5 }), lg);
      el('ellipse', O({ cx: x, cy: y + 14, rx: 6, ry: 9, fill: lit ? '#ffe9a8' : '#efe6c8', 'stroke-width': 2 }), lg);
    }
    return lg;
  };
  T.tree = function (parent, x, y, s, night, flowers) {
    const tg = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('path', O({ d: 'M -16 0 Q -10 -120 -24 -220 L 0 -200 L 22 -230 Q 10 -120 16 0 Z', fill: night ? '#3d3046' : '#7a5236' }), tg);
    const leaf = night ? '#2f4a49' : (flowers || '#5c9a55');
    for (const [cx, cy, r] of [[-90, -260, 80], [70, -270, 90], [0, -330, 100], [-40, -220, 70], [60, -210, 70]]) el('circle', O({ cx, cy, r, fill: leaf }), tg);
    for (const [cx, cy, r] of [[-60, -290, 40], [30, -350, 46], [90, -280, 30]]) el('circle', { cx, cy, r, fill: '#fff', opacity: 0.12 }, tg);
    return tg;
  };
  // final look: warm grade, vignette, paper grain (rendered on top of everything)
  T.finish = function (svg, mood) {
    const fg = g(svg, { id: 'finish', 'pointer-events': 'none' });
    const col = { day: ['#ffb36b', 0.10], dusk: ['#ff8a5c', 0.14], night: ['#3b2f8a', 0.16], shop: ['#ffb060', 0.12], radio: ['#2a5a7a', 0.18] }[mood || 'day'];
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: col[0], opacity: col[1], style: 'mix-blend-mode:soft-light' }, fg);
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: 'url(#vignette)' }, fg);
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, filter: 'url(#grain)', opacity: 0.13 }, fg);
    return fg;
  };
  T.bench = function (parent, x, y, s, night) {
    const bg = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const wd = night ? '#5a4252' : '#b0773f';
    for (const lx of [-90, 90]) el('rect', O({ x: lx - 8, y: -70, width: 16, height: 70, fill: '#3d3a3a' }), bg);
    el('rect', O({ x: -120, y: -84, width: 240, height: 18, rx: 5, fill: wd }), bg);
    el('rect', O({ x: -120, y: -150, width: 240, height: 18, rx: 5, fill: wd }), bg);
    el('rect', O({ x: -120, y: -124, width: 240, height: 18, rx: 5, fill: wd }), bg);
    return bg;
  };
})();
