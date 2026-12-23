/* Interiors, props and scene helpers, same flat outlined style as town.js. */
(function () {
  const C = window.Cartoon, T = C.Town, O = C.O, el = C.el, g = C.g;
  const S = (window.Scenes = window.Scenes || {});

  // ---------- timing helpers (absolute film time) ----------
  S.line = id => window.TIMING.lines.find(l => l.id === id);
  S.words = (...ids) => ids.flatMap(id => S.line(id).words);
  S.wt = (id, i) => S.line(id).words[i].s;

  // standard parallax layer stack
  S.layers = (svg, names) => { const L = {}; for (const n of names) L[n] = g(svg); return L; };

  // ---------- street of houses ----------
  S.street = function (L, o) {
    const pal = T.PAL[o.night ? 'night' : (o.mood || 'day')];
    T.sky(L.sky, pal, 1080, 1920);
    if (o.night) {
      const r = C.rng(o.seed || 9);
      for (let i = 0; i < 70; i++) el('circle', { cx: -800 + r() * 2800, cy: r() * 1100, r: 1.5 + r() * 2.5, fill: '#fff8dc', opacity: 0.5 + r() * 0.5 }, L.sky);
      el('circle', { cx: o.moonX || 800, cy: 330, r: 240, fill: 'url(#glowCold)' }, L.sky);
      el('circle', O({ cx: o.moonX || 800, cy: 330, r: 70, fill: '#f6efd2', 'stroke-width': 3 }), L.sky);
      el('circle', { cx: (o.moonX || 800) - 18, cy: 316, r: 12, fill: '#e2d8b6' }, L.sky);
      el('circle', { cx: (o.moonX || 800) + 22, cy: 350, r: 8, fill: '#e2d8b6' }, L.sky);
    } else {
      el('circle', { cx: 820, cy: 430, r: 170, fill: 'url(#glowWarm)' }, L.sky);
      el('circle', O({ cx: 820, cy: 430, r: 62, fill: '#fff3cf', 'stroke-width': 3 }), L.sky);
      T.cloud(L.sky, 160, 290, 1.1); T.cloud(L.sky, 700, 180, 0.8); T.cloud(L.sky, 1400, 330, 1);
    }
    T.hills(L.far, pal, o.hillY || 1000, o.seed || 3);
    if (o.church !== false) T.church(L.far, o.churchX || 1250, (o.hillY || 1000) + 20, 0.55, o.night);
    const base = o.base || 1360;
    let x = o.x0 || -760;
    for (const h of o.houses) { T.house(L.mid, x, base, Object.assign({ night: o.night }, h)); x += h.w; }
    const poles = o.poles || [-560, 420, 1420];
    poles.forEach(px => T.pole(L.mid, px, base + 20, o.night, true)); T.wires(L.mid, poles, base + 20, o.night);
    T.ground(L.near, base, o.night, o.seed || 4);
    return base;
  };
  S.HOUSES = [
    { w: 420, h: 560, color: '#f2c14e', roof: 'tile', seed: 1 },
    { w: 520, h: 780, color: '#6fa8c7', floors: 2, seed: 2, balcony: true },
    { w: 460, h: 600, color: '#e99a8c', shop: true, sign: 'MERCEARIA SÃO JOSÉ', awning: ['#d9483b', '#f6efe2'], seed: 3 },
    { w: 440, h: 560, color: '#9bcfb0', roof: 'tile', seed: 4, doorAt: 1 },
    { w: 540, h: 800, color: '#f3ead6', floors: 2, shop: true, sign: 'LOJA DE MÚSICA ACORDE', signColor: '#f3c851', seed: 5 },
    { w: 420, h: 580, color: '#d97b4f', seed: 6, roof: 'tile' },
    { w: 480, h: 620, color: '#b59ac9', seed: 7 },
    { w: 460, h: 760, color: '#e4d36b', floors: 2, seed: 8, balcony: true },
  ];

  // ---------- interior room ----------
  // o: {wall, wall2 (wainscot), floor, floorY, night, window:{x,y,w,h,view:'day'|'night'}, frames:[[x,y,w,h,col]], lamp:{x,y}}
  S.room = function (parent, o) {
    const G = g(parent);
    const fy = o.floorY || 1500;
    el('rect', { x: -1500, y: -400, width: 4080, height: fy + 400, fill: o.wall }, G);
    // wallpaper pattern
    if (o.pattern) for (let x = -1500; x < 2600; x += 90) for (let y = -300; y < fy - 300; y += 90) el('circle', { cx: x + ((y / 90) % 2) * 45, cy: y, r: 7, fill: o.pattern, opacity: 0.35 }, G);
    // wainscot
    el('rect', O({ x: -1500, y: fy - 300, width: 4080, height: 300, fill: o.wall2 || C.shade(o.wall, -0.18) }), G);
    el('rect', O({ x: -1500, y: fy - 312, width: 4080, height: 18, fill: C.shade(o.wall2 || o.wall, 0.2), 'stroke-width': 3 }), G);
    for (let x = -1500; x < 2600; x += 160) el('rect', { x: x + 20, y: fy - 270, width: 120, height: 230, rx: 6, fill: 'none', stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 4 }, G);
    // floor
    el('rect', O({ x: -1500, y: fy, width: 4080, height: 1200, fill: o.floor || '#b07a4c' }), G);
    for (let k = 0; k < 14; k++) el('path', { d: `M -1500 ${fy + 18 + k * k * 6} H 2600`, stroke: '#000', 'stroke-opacity': 0.14, 'stroke-width': 3 }, G);
    for (let x = -1500; x < 2600; x += 140) el('path', { d: `M ${x} ${fy} L ${540 + (x - 540) * 2.2} ${fy + 1200}`, stroke: '#000', 'stroke-opacity': 0.1, 'stroke-width': 3 }, G);
    el('rect', { x: -1500, y: fy, width: 4080, height: 26, fill: '#000', opacity: 0.12 }, G);
    if (o.window) S.window(G, o.window);
    for (const f of o.frames || []) S.picture(G, ...f);
    return G;
  };
  S.picture = function (p, x, y, w, h, col, kind) {
    const G = g(p);
    el('rect', O({ x: x - w / 2, y: y - h / 2, width: w, height: h, fill: '#8a5a32', rx: 4 }), G);
    el('rect', O({ x: x - w / 2 + 12, y: y - h / 2 + 12, width: w - 24, height: h - 24, fill: col || '#cfe3e0', 'stroke-width': 3 }), G);
    if (kind === 'guitar') { const gu = C.makeGuitar(G, { color: '#c62f2f' }); gu.g.setAttribute('transform', `translate(${x + w * 0.12},${y}) rotate(-60) scale(${w / 520})`); }
    else { el('path', { d: `M ${x - w / 2 + 14} ${y + h / 2 - 14} L ${x - w * 0.15} ${y} L ${x + w * 0.05} ${y + h * 0.15} L ${x + w * 0.25} ${y - h * 0.1} L ${x + w / 2 - 14} ${y + h / 2 - 14} Z`, fill: '#7aa874', opacity: 0.9 }, G); el('circle', { cx: x + w * 0.2, cy: y - h * 0.22, r: Math.min(w, h) * 0.09, fill: '#f6e3a1' }, G); }
    return G;
  };
  S.window = function (p, o) {
    const G = g(p);
    const { x, y, w, h } = o;
    const night = o.view === 'night';
    const sid = C.uid('wv');
    const lg = el('linearGradient', { id: sid, x1: 0, y1: 0, x2: 0, y2: 1 }, G);
    el('stop', { offset: 0, 'stop-color': night ? '#1f2246' : '#8cc3e0' }, lg); el('stop', { offset: 1, 'stop-color': night ? '#4b4472' : '#ffe2b0' }, lg);
    el('rect', O({ x: x - w / 2 - 22, y: y - h / 2 - 22, width: w + 44, height: h + 44, fill: '#f4ecdc', rx: 6 }), G);
    el('rect', O({ x: x - w / 2, y: y - h / 2, width: w, height: h, fill: `url(#${sid})` }), G);
    if (!night) { el('path', { d: `M ${x - w / 2} ${y + h * 0.2} Q ${x} ${y} ${x + w / 2} ${y + h * 0.25} V ${y + h / 2} H ${x - w / 2} Z`, fill: '#8fb58a' }, G); el('circle', { cx: x + w * 0.2, cy: y - h * 0.2, r: 26, fill: '#fff3cf' }, G); }
    else el('circle', { cx: x + w * 0.22, cy: y - h * 0.22, r: 22, fill: '#f6efd2' }, G);
    el('path', { d: `M ${x} ${y - h / 2} V ${y + h / 2} M ${x - w / 2} ${y} H ${x + w / 2}`, stroke: '#f4ecdc', 'stroke-width': 14 }, G);
    el('path', { d: `M ${x} ${y - h / 2} V ${y + h / 2} M ${x - w / 2} ${y} H ${x + w / 2}`, stroke: C.OUT, 'stroke-width': 3, fill: 'none', opacity: 0.5 }, G);
    el('rect', O({ x: x - w / 2 - 34, y: y + h / 2 + 18, width: w + 68, height: 20, fill: '#e8dcc4', rx: 4, 'stroke-width': 3 }), G);
    // curtains
    for (const s of [-1, 1]) el('path', O({ d: `M ${x + s * (w / 2 + 40)} ${y - h / 2 - 40} Q ${x + s * (w / 2 - 40)} ${y} ${x + s * (w / 2 + 10)} ${y + h / 2 + 10} L ${x + s * (w / 2 + 70)} ${y + h / 2 + 10} L ${x + s * (w / 2 + 70)} ${y - h / 2 - 40} Z`, fill: o.curtain || '#d9483b' }), G);
    el('rect', O({ x: x - w / 2 - 90, y: y - h / 2 - 56, width: w + 180, height: 16, rx: 8, fill: '#6b4a2e', 'stroke-width': 3 }), G);
    return G;
  };
  S.sofa = function (p, x, y, s, col) {
    const G = g(p, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -300, y: -260, width: 600, height: 200, rx: 40, fill: C.shade(col, -0.1) }), G);
    el('rect', O({ x: -300, y: -110, width: 600, height: 110, rx: 24, fill: col }), G);
    for (const sx of [-1, 1]) el('rect', O({ x: sx > 0 ? 250 : -330, y: -190, width: 80, height: 190, rx: 30, fill: C.shade(col, 0.08) }), G);
    el('rect', O({ x: -280, y: -6, width: 30, height: 30, fill: '#5a3a22' }), G); el('rect', O({ x: 250, y: -6, width: 30, height: 30, fill: '#5a3a22' }), G);
    el('rect', O({ x: -200, y: -230, width: 120, height: 100, rx: 22, fill: '#f2b134', transform: 'rotate(-8,-140,-180)' }), G);
    return G;
  };
  S.lamp = function (p, x, y, s, on) {
    const G = g(p, { transform: `translate(${x},${y}) scale(${s})` });
    if (on) el('circle', { cx: 0, cy: -320, r: 260, fill: 'url(#glowWarm)', opacity: 0.8 }, G);
    el('rect', O({ x: -6, y: -300, width: 12, height: 300, fill: '#3d3a3a' }), G);
    el('ellipse', O({ cx: 0, cy: 0, rx: 60, ry: 14, fill: '#3d3a3a' }), G);
    el('path', O({ d: 'M -70 -300 L -44 -400 L 44 -400 L 70 -300 Z', fill: on ? '#ffe2a0' : '#e9d9b8' }), G);
    return G;
  };
  S.plant = function (p, x, y, s) {
    const G = g(p, { transform: `translate(${x},${y}) scale(${s})` });
    for (let i = -3; i <= 3; i++) el('path', O({ d: `M 0 -60 Q ${i * 30} -200 ${i * 55} -230 Q ${i * 30} -160 ${8 * Math.sign(i || 1)} -60 Z`, fill: i % 2 ? '#5c9a55' : '#4a8446', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M -60 -70 L 60 -70 L 46 0 L -46 0 Z', fill: '#c4573a' }), G);
    return G;
  };
  // grocery shelves full of goods
  S.shelves = function (p, x, y, w, rows, seed) {
    const G = g(p); const r = C.rng(seed || 3);
    el('rect', O({ x, y: y - rows * 150 - 20, width: w, height: rows * 150 + 20, fill: '#9c6a3c' }), G);
    const cols = ['#d9483b', '#f2c14e', '#2e86ab', '#6a994e', '#f28f3b', '#e8dcc4', '#8e5572', '#fff'];
    for (let k = 0; k < rows; k++) {
      const sy = y - k * 150;
      el('rect', O({ x, y: sy - 16, width: w, height: 16, fill: '#7a4f2a', 'stroke-width': 3 }), G);
      let xx = x + 14;
      while (xx < x + w - 40) {
        const bw = 30 + r() * 40, bh = 50 + r() * 70, c = cols[Math.floor(r() * cols.length)];
        if (r() < 0.35) { el('rect', O({ x: xx + bw * 0.3, y: sy - 16 - bh - 14, width: bw * 0.4, height: 18, fill: '#eee', 'stroke-width': 2 }), G); el('rect', O({ x: xx, y: sy - 16 - bh, width: bw, height: bh, rx: 10, fill: c, 'stroke-width': 3 }), G); }
        else { el('rect', O({ x: xx, y: sy - 16 - bh, width: bw, height: bh, rx: 3, fill: c, 'stroke-width': 3 }), G); el('rect', { x: xx + 4, y: sy - 16 - bh * 0.65, width: bw - 8, height: bh * 0.3, fill: '#fff', opacity: 0.6 }, G); }
        xx += bw + 6;
      }
    }
    return G;
  };
  S.counter = function (p, x, y, w, h, col) {
    const G = g(p);
    el('rect', O({ x, y: y - h, width: w, height: h, fill: col || '#b0773f' }), G);
    for (let i = 0; i < Math.floor(w / 120); i++) el('rect', { x: x + 20 + i * 120, y: y - h + 50, width: 90, height: h - 80, rx: 6, fill: 'none', stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 4 }, G);
    el('rect', O({ x: x - 20, y: y - h - 26, width: w + 40, height: 30, rx: 6, fill: '#e8dcc4' }), G);
    return G;
  };
  // ---------- radio station pieces ----------
  S.reel = function (p, x, y, r) {
    const G = g(p, { transform: `translate(${x},${y})` });
    const spin = g(G);
    el('circle', O({ cx: 0, cy: 0, r, fill: '#c9c9c9' }), spin);
    el('circle', { cx: 0, cy: 0, r: r * 0.78, fill: '#4a3a30' }, spin);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; el('circle', O({ cx: Math.cos(a) * r * 0.48, cy: Math.sin(a) * r * 0.48, r: r * 0.2, fill: '#2a2a2e', 'stroke-width': 3 }), spin); }
    el('circle', O({ cx: 0, cy: 0, r: r * 0.14, fill: '#e8e2d6', 'stroke-width': 3 }), spin);
    return { G, spin };
  };
  S.vu = function (p, x, y, w) {
    const G = g(p, { transform: `translate(${x},${y})` });
    el('rect', O({ x: -w / 2, y: -w * 0.35, width: w, height: w * 0.7, rx: 10, fill: '#2a2622' }), G);
    el('rect', O({ x: -w / 2 + 12, y: -w * 0.35 + 12, width: w - 24, height: w * 0.7 - 24, rx: 6, fill: '#f6e7b5', 'stroke-width': 3 }), G);
    el('path', { d: `M ${-w * 0.35} ${w * 0.05} A ${w * 0.38} ${w * 0.38} 0 0 1 ${w * 0.35} ${w * 0.05}`, stroke: '#3b241a', 'stroke-width': 3, fill: 'none' }, G);
    el('path', { d: `M ${w * 0.18} ${-w * 0.13} A ${w * 0.38} ${w * 0.38} 0 0 1 ${w * 0.35} ${w * 0.05}`, stroke: '#d9483b', 'stroke-width': 6, fill: 'none' }, G);
    const needle = el('path', { d: `M 0 ${w * 0.25} L 0 ${-w * 0.2}`, stroke: '#1a1a1a', 'stroke-width': 4, 'stroke-linecap': 'round' }, G);
    el('circle', O({ cx: 0, cy: w * 0.25, r: 8, fill: '#1a1a1a', 'stroke-width': 2 }), G);
    return { G, set: a => needle.setAttribute('transform', `rotate(${a},0,${w * 0.25})`) };
  };
  S.recorder = function (p, x, y, s) {
    const G = g(p, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -360, y: -200, width: 720, height: 400, rx: 24, fill: '#6b6258' }), G);
    el('rect', O({ x: -330, y: -170, width: 660, height: 250, rx: 14, fill: '#3a352f' }), G);
    const A = S.reel(G, -170, -45, 105), B = S.reel(G, 170, -45, 105);
    el('path', { d: 'M -170 60 L -60 120 L 60 120 L 170 60', stroke: '#2a1b12', 'stroke-width': 8, fill: 'none' }, G);
    el('rect', O({ x: -70, y: 100, width: 140, height: 44, rx: 8, fill: '#c9c9c9', 'stroke-width': 3 }), G);
    const btns = [];
    for (let i = 0; i < 5; i++) btns.push(el('rect', O({ x: -300 + i * 70, y: 152, width: 56, height: 36, rx: 6, fill: i === 1 ? '#d9483b' : '#e8e2d6', 'stroke-width': 3 }), G));
    el('text', { x: 230, y: 180, 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': 30, fill: '#e8e2d6' }, G).textContent = 'REC';
    return { G, A, B, btns };
  };
  S.tape = function (p, x, y, s, label) {
    const G = g(p, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -200, y: -125, width: 400, height: 250, rx: 18, fill: '#2b2b30' }), G);
    el('rect', O({ x: -170, y: -100, width: 340, height: 120, rx: 8, fill: '#f1ead8', 'stroke-width': 3 }), G);
    for (let i = 0; i < 3; i++) el('path', { d: `M -150 ${-70 + i * 26} H 150`, stroke: '#b8a98a', 'stroke-width': 2 }, G);
    const t = el('text', { x: 0, y: -42, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': 56, fill: '#c0392b' }, G); t.textContent = label || '1987';
    const t2 = el('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': 26, fill: '#3b241a' }, G); t2.textContent = 'RÁDIO CIDADE FM';
    el('rect', O({ x: -110, y: 36, width: 220, height: 60, rx: 30, fill: '#1a1a1e', 'stroke-width': 3 }), G);
    for (const cx of [-70, 70]) el('circle', O({ cx, cy: 66, r: 24, fill: '#f1ead8', 'stroke-width': 3 }), G);
    el('rect', { x: -160, y: -118, width: 320, height: 10, rx: 5, fill: '#fff', opacity: 0.08 }, G);
    return G;
  };
  // dust specks drifting in a light beam (deterministic)
  S.dust = function (p, n, box, seed) {
    const r = C.rng(seed || 5), specks = [];
    for (let i = 0; i < n; i++) specks.push({ e: el('circle', { r: 1.5 + r() * 3, fill: '#fff8e0', opacity: 0 }, p), x: r(), y: r(), sp: 0.02 + r() * 0.05, ph: r() * 6 });
    return t => specks.forEach(s => { const x = box[0] + ((s.x + Math.sin(t * 0.5 + s.ph) * 0.03) % 1) * box[2], y = box[1] + ((s.y + t * s.sp) % 1) * box[3]; s.e.setAttribute('cx', x); s.e.setAttribute('cy', y); s.e.setAttribute('opacity', 0.25 + 0.5 * Math.abs(Math.sin(t + s.ph))); });
  };
  // emit a single guitar-playing character with its guitar
  S.player = function (parent, spec, gopts) { const R = C.makeChar(parent, spec); C.attachGuitar(R, gopts || {}); return R; };
  // standard state for a playing char at absolute time ta
  S.play = function (R, ta, extra, opts) {
    const p = C.guitarPose(R, Object.assign({ mode: 'play', song: Song.stateAt(ta) }, opts || {}));
    const sway = Math.sin(ta * Math.PI / 0.6 / 2) * 2;
    return Object.assign({ tilt: sway, bob: Math.abs(Math.sin(ta * Math.PI / 0.6)) * -3 }, p, extra || {});
  };
  // big outlined label used on signs inside scenes
  S.text = function (p, x, y, txt, size, fill, o) {
    const t = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': size, fill, stroke: C.OUT, 'stroke-width': Math.max(3, size / 12), 'paint-order': 'stroke fill' }, o || {}), p);
    t.textContent = txt; return t;
  };
})();
