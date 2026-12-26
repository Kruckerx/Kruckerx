/* Objetos do episódio "A Ponte que Só Aparecia com Chuva": rio, margens, ponte de tábuas, chuva, cachorro, casinha. */
(function () {
  const C = window.Cartoon, T = C.Town, O = C.O, el = C.el, g = C.g;
  const R = (C.Rain = {});
  R.PAL = { skyTop: '#6d7c8c', skyMid: '#9eaab4', skyLow: '#c4c9c4', hill1: '#6f8a72', hill2: '#56715c' };

  // ---------- sky that greys with the rain ----------
  R.sky = function (parent) {
    const day = g(parent), grey = g(parent);
    T.sky(day, T.PAL.day, 1080, 1920);
    el('circle', { cx: 820, cy: 380, r: 170, fill: 'url(#glowWarm)' }, day);
    el('circle', O({ cx: 820, cy: 380, r: 62, fill: '#fff3cf', 'stroke-width': 3 }), day);
    T.cloud(day, 200, 300, 1.0); T.cloud(day, 700, 200, 0.8);
    T.sky(grey, R.PAL, 1080, 1920);
    const clouds = [];
    for (const [x, y, s] of [[-200, 160, 1.6], [300, 90, 1.9], [800, 200, 1.7], [1300, 120, 1.8], [1800, 190, 1.6], [2300, 110, 1.9], [0, 380, 1.3], [600, 420, 1.2], [1200, 400, 1.4], [1900, 430, 1.3]]) clouds.push([T.cloud(grey, x, y, s, '#8a96a2'), x, y, s]);
    const rainbow = g(parent, { opacity: 0 });
    ['#e63946', '#f4a261', '#f2cc8f', '#81b29a', '#457b9d', '#8e5572'].forEach((c, i) => el('path', { d: `M -200 1250 A ${900 - i * 34} ${760 - i * 30} 0 0 1 ${1600 + 0} 1250`, stroke: c, 'stroke-width': 34, fill: 'none', opacity: 0.55 }, rainbow));
    return { set: (k, t, rb) => { grey.setAttribute('opacity', k); clouds.forEach(([c, x, y, s], i) => c.setAttribute('transform', `translate(${x - 300 + ((t || 0) * (8 + i)) % 400},${y}) scale(${s})`)); rainbow.setAttribute('opacity', rb || 0); } };
  };

  // ---------- river (side view) ----------
  R.river = function (parent, x0, x1, y) {
    const G = g(parent);
    const id = C.uid('rv'); const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, G);
    el('stop', { offset: 0, 'stop-color': '#5b9bb5' }, lg); el('stop', { offset: 1, 'stop-color': '#2f5f7a' }, lg);
    el('rect', O({ x: x0, y, width: x1 - x0, height: 2600, fill: `url(#${id})` }), G);
    const waves = [];
    for (let k = 0; k < 9; k++) waves.push(el('path', { d: '', stroke: '#cfe8f2', 'stroke-width': 5 - k * 0.3, fill: 'none', opacity: 0.5, 'stroke-linecap': 'round', 'stroke-dasharray': `${60 + k * 10} ${90 + k * 14}` }, G));
    return {
      G, set: t => waves.forEach((w, k) => {
        const yy = y + 30 + k * k * 9 + k * 22;
        let d = `M ${x0} ${yy}`; for (let xx = x0; xx <= x1; xx += 40) d += ` L ${xx} ${yy + Math.sin(xx * 0.02 + t * 2 + k) * (4 + k)}`;
        w.setAttribute('d', d); w.setAttribute('stroke-dashoffset', -t * (40 + k * 12));
      }),
    };
  };
  // ---------- riverbank (earth + grass). side: -1 left bank ending at xEdge, 1 right bank starting at xEdge ----------
  R.bank = function (parent, xEdge, side, top, o) {
    o = o || {};
    const G = g(parent);
    const far = side < 0 ? -2200 : 3400;
    el('path', O({ d: `M ${far} ${top} L ${xEdge} ${top} Q ${xEdge + side * 70} ${top + 90} ${xEdge + side * 40} ${top + 260} L ${xEdge + side * 160} 3800 L ${far} 3800 Z`, fill: '#8a6a48' }), G);
    el('path', O({ d: `M ${far} ${top - 18} L ${xEdge + side * 6} ${top - 18} Q ${xEdge + side * 30} ${top + 10} ${xEdge} ${top + 24} L ${far} ${top + 24} Z`, fill: o.grass || '#6a994e' }), G);
    const r = C.rng(o.seed || 3);
    for (let i = 0; i < 26; i++) { const x = xEdge + side * (20 + r() * 900); const h = 24 + r() * 40; el('path', { d: `M ${x} ${top - 10} q ${-6 + r() * 12} ${-h / 2} ${-4 + r() * 8} ${-h}`, stroke: '#4f7a3a', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, G); }
    for (let i = 0; i < 8; i++) el('ellipse', O({ cx: xEdge + side * (40 + r() * 600), cy: top + 80 + r() * 300, rx: 22 + r() * 20, ry: 14 + r() * 8, fill: '#9a8a78', 'stroke-width': 3 }), G);
    return G;
  };

  // ---------- the bridge ----------
  R.BX0 = 260; R.BX1 = 1540; R.BY = 1300; R.BN = 24;
  R.deckY = x => R.BY - 70 * Math.sin(Math.PI * C.clamp((x - R.BX0) / (R.BX1 - R.BX0), 0, 1));
  R.bridge = function (parent) {
    const G = g(parent);
    const w = (R.BX1 - R.BX0) / R.BN;
    const planks = [], posts = [], ropes = [];
    // rope rails (two segments per post gap)
    for (let i = 0; i <= R.BN; i += 4) {
      const x = R.BX0 + i * w, y = R.deckY(x);
      const pg = g(G); el('rect', O({ x: x - 7, y: y - 120, width: 14, height: 130, rx: 4, fill: '#7a4f2a' }), pg); el('circle', O({ cx: x, cy: y - 122, r: 9, fill: '#9c6a3c', 'stroke-width': 3 }), pg);
      posts.push({ g: pg, i });
    }
    for (let k = 0; k < posts.length - 1; k++) {
      const a = posts[k], b = posts[k + 1];
      const xa = R.BX0 + a.i * w, xb = R.BX0 + b.i * w, ya = R.deckY(xa) - 110, yb = R.deckY(xb) - 110;
      ropes.push({ e: el('path', { d: `M ${xa} ${ya} Q ${(xa + xb) / 2} ${(ya + yb) / 2 + 30} ${xb} ${yb}`, stroke: '#c9a26a', 'stroke-width': 6, fill: 'none' }, G), i: a.i });
      ropes.push({ e: el('path', { d: `M ${xa} ${ya + 50} Q ${(xa + xb) / 2} ${(ya + yb) / 2 + 70} ${xb} ${yb + 50}`, stroke: '#c9a26a', 'stroke-width': 5, fill: 'none' }, G), i: a.i });
    }
    const r = C.rng(17);
    for (let i = 0; i < R.BN; i++) {
      const x = R.BX0 + i * w + w / 2, y = R.deckY(x);
      const pg = g(G);
      const col = ['#a8743f', '#9c6a3c', '#b07d48', '#946235'][i % 4];
      el('rect', O({ x: -w / 2 + 2, y: -10, width: w - 4, height: 26, rx: 4, fill: col }), pg);
      el('path', { d: `M ${-w / 2 + 8} -2 h ${w * 0.4}`, stroke: '#000', 'stroke-opacity': 0.2, 'stroke-width': 3 }, pg);
      el('rect', { x: -4, y: 16, width: 8, height: 60 + r() * 20, fill: '#6b4523', stroke: C.OUT, 'stroke-width': 2.5 }, pg);
      planks.push({ g: pg, x, y, rot: (r() - 0.5) * 8 });
    }
    // glow sparkle when appearing
    return {
      G, planks, w,
      // vis(i) -> 0..1 (0 gone, 1 solid); fall(i) -> 0..1 (vanishing drift)
      set(vis) {
        planks.forEach((p, i) => {
          const v = C.clamp(vis(i), 0, 1);
          p.g.setAttribute('opacity', v);
          p.g.setAttribute('transform', `translate(${p.x},${p.y + (1 - v) * 30}) rotate(${p.rot * (1 - v) * 3}) scale(${0.6 + 0.4 * v})`);
        });
        posts.forEach(pp => { const v = C.clamp(vis(Math.min(R.BN - 1, pp.i)), 0, 1); pp.g.setAttribute('opacity', v); });
        ropes.forEach(rp => rp.e.setAttribute('opacity', C.clamp(Math.min(vis(rp.i), vis(Math.min(R.BN - 1, rp.i + 3))), 0, 1)));
      },
    };
  };

  // ---------- rain overlay (screen space) ----------
  R.rain = function (parent, n, seed) {
    const r = C.rng(seed || 5), drops = [];
    for (let i = 0; i < n; i++) drops.push({ e: el('path', { d: '', stroke: '#e6f0f8', 'stroke-width': 2 + r() * 2.5, 'stroke-linecap': 'round', opacity: 0 }, parent), x: r() * 1300 - 110, y: r() * 2100, sp: 1700 + r() * 900, len: 40 + r() * 50, k: r() });
    return (t, k) => drops.forEach(d => {
      const on = d.k < k;
      d.e.setAttribute('opacity', on ? 0.35 + 0.3 * d.k : 0);
      if (!on) return;
      const y = ((d.y + t * d.sp) % 2100) - 100, x = d.x - (y + 100) * 0.12;
      d.e.setAttribute('d', `M ${x} ${y} l ${-d.len * 0.12} ${d.len}`);
    });
  };
  // ripples on water / puddles (world space)
  R.ripples = function (parent, box, n, seed) {
    const r = C.rng(seed || 8), rs = [];
    for (let i = 0; i < n; i++) rs.push({ e: el('ellipse', { fill: 'none', stroke: '#e6f0f8', 'stroke-width': 3, opacity: 0 }, parent), x: box[0] + r() * box[2], y: box[1] + r() * box[3], ph: r(), sp: 1.2 + r() * 0.8, k: r() });
    return (t, k) => rs.forEach(q => {
      const f = (t * q.sp + q.ph) % 1;
      const on = q.k < k;
      q.e.setAttribute('cx', q.x); q.e.setAttribute('cy', q.y); q.e.setAttribute('rx', 6 + f * 40); q.e.setAttribute('ry', 2 + f * 9);
      q.e.setAttribute('opacity', on ? (1 - f) * 0.6 : 0);
    });
  };

  // ---------- umbrella (canopy centre above, handle down to hand) ----------
  R.umbrella = function (parent, col) {
    const G = g(parent);
    const shaft = el('path', { d: 'M 0 0 V 300', stroke: '#2a2626', 'stroke-width': 8 }, G);
    el('path', { d: 'M 0 300 q 0 30 -24 30', stroke: '#2a2626', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, G);
    el('path', O({ d: 'M -230 40 Q -220 -150 0 -160 Q 220 -150 230 40 Q 190 10 154 40 Q 116 10 77 40 Q 38 10 0 40 Q -38 10 -77 40 Q -116 10 -154 40 Q -190 10 -230 40 Z', fill: col || '#2b2d33' }), G);
    for (const x of [-154, -77, 0, 77, 154]) el('path', { d: `M 0 -160 Q ${x * 0.6} -60 ${x} 34`, stroke: '#000', 'stroke-opacity': 0.25, 'stroke-width': 4, fill: 'none' }, G);
    el('path', { d: 'M 0 -160 v -30', stroke: '#2a2626', 'stroke-width': 8 }, G);
    return { G, set: (x, y, s, rot) => G.setAttribute('transform', `translate(${x},${y}) rotate(${rot || 0}) scale(${s})`) };
  };

  // ---------- dog (side view, facing right, feet at 0,0) ----------
  R.dog = function (parent, o) {
    o = o || {};
    const col = o.col || '#d99a4e', dk = C.shade(col, -0.2), lt = C.shade(col, 0.3);
    const root = g(parent), flip = g(root), body = g(flip);
    el('ellipse', { cx: 0, cy: 4, rx: 90, ry: 12, fill: '#2a1a10', opacity: 0.2 }, root);
    const legs = [];
    for (const [lx, back] of [[-55, 1], [-35, 1], [40, 0], [60, 0]]) {
      const lg = g(body, { transform: `translate(${lx},-62)` });
      el('path', O({ d: 'M -11 0 L -10 54 Q -10 64 2 64 L 14 64 Q 16 56 8 54 L 10 0 Z', fill: back ? dk : col, 'stroke-width': 3.5 }), lg);
      legs.push({ g: lg, lx, back });
    }
    // back legs drawn behind body
    legs.forEach(l => { if (l.back) body.insertBefore(l.g, body.firstChild); });
    const tail = g(body, { transform: 'translate(-82,-100)' });
    el('path', O({ d: 'M 0 0 Q -40 -20 -46 -66 Q -36 -64 -32 -50 Q -26 -22 6 -10 Z', fill: col, 'stroke-width': 3.5 }), tail);
    body.insertBefore(tail, body.firstChild);
    el('ellipse', O({ cx: 0, cy: -95, rx: 92, ry: 46, fill: col }), body);
    el('path', { d: 'M -60 -70 Q 0 -54 60 -72', stroke: lt, 'stroke-width': 14, fill: 'none', opacity: 0.8, 'stroke-linecap': 'round' }, body);
    const head = g(body, { transform: 'translate(78,-140)' });
    el('path', O({ d: 'M -30 -10 Q -34 -52 6 -54 Q 44 -52 46 -14 Q 72 -12 78 8 Q 76 30 44 30 Q 10 40 -20 26 Q -36 14 -30 -10 Z', fill: col }), head);
    el('path', { d: 'M 40 22 Q 60 26 74 14', stroke: lt, 'stroke-width': 10, fill: 'none', opacity: 0.8, 'stroke-linecap': 'round' }, head);
    el('ellipse', O({ cx: 76, cy: 2, rx: 11, ry: 9, fill: '#2a1a10', 'stroke-width': 2 }), head);
    const eye = el('circle', { cx: 28, cy: -18, r: 8, fill: '#16100d' }, head);
    el('circle', { cx: 31, cy: -21, r: 2.6, fill: '#fff' }, head);
    const lid = el('rect', { x: 18, y: -30, width: 22, height: 0, fill: col }, head);
    const mouth = el('path', { d: '', fill: '#6e2a22', stroke: C.OUT, 'stroke-width': 3 }, head);
    const tongue = el('path', { d: '', fill: '#e8566b', stroke: C.OUT, 'stroke-width': 2.5 }, head);
    const ear = g(head, { transform: 'translate(-6,-40)' });
    el('path', O({ d: 'M 0 0 Q -30 6 -30 46 Q -18 58 -6 44 Q 4 20 14 4 Z', fill: dk }), ear);
    const bag = g(head, { opacity: 0 });
    el('path', { d: 'M 56 18 Q 40 60 10 88', stroke: '#5a3820', 'stroke-width': 7, fill: 'none' }, bag);
    el('path', { d: 'M 66 18 Q 70 60 60 92', stroke: '#5a3820', 'stroke-width': 7, fill: 'none' }, bag);
    el('rect', O({ x: -6, y: 80, width: 86, height: 62, rx: 10, fill: '#8a5a32', 'stroke-width': 3.5 }), bag);
    el('path', O({ d: 'M -6 90 L 80 90 L 80 112 Q 37 124 -6 112 Z', fill: '#a0703f', 'stroke-width': 3 }), bag);
    el('rect', { x: 8, y: 70, width: 30, height: 20, fill: '#fbf6ea', stroke: C.OUT, 'stroke-width': 2, transform: 'rotate(-12,23,80)' }, bag);
    el('circle', O({ cx: 37, cy: 110, r: 6, fill: '#f2c14e', 'stroke-width': 2 }), bag);
    if (o.collar !== false) { el('path', O({ d: 'M 52 -118 Q 70 -100 66 -78', stroke: o.collar || '#2e86ab', 'stroke-width': 12, fill: 'none' }), body); el('circle', O({ cx: 64, cy: -76, r: 8, fill: '#f2c14e', 'stroke-width': 2.5 }), body); }
    return {
      root,
      set(st) {
        const run = st.run || 0, ph = st.phase || 0, s = Math.sin(ph * Math.PI * 2);
        root.setAttribute('transform', `translate(${st.x || 0},${st.y || 0}) scale(${(st.scale || 1) * (st.flip ? -1 : 1)},${st.scale || 1}) rotate(${st.rot || 0})`);
        body.setAttribute('transform', `translate(0,${-Math.abs(Math.cos(ph * Math.PI * 2)) * 14 * run + (st.bob || 0)}) rotate(${s * 3 * run})`);
        legs.forEach((l, i) => l.g.setAttribute('transform', `translate(${l.lx},-62) rotate(${(i % 2 ? 1 : -1) * (l.back ? 1 : -1) * s * 38 * run + (st.sit && l.back ? -60 : 0)})`));
        tail.setAttribute('transform', `translate(-82,-100) rotate(${Math.sin((st.t || 0) * (st.wag ? 22 : 6)) * (st.wag ? 22 : 6) - (st.tailDown || 0) * 50})`);
        head.setAttribute('transform', `translate(78,-140) rotate(${st.tilt || 0})`);
        ear.setAttribute('transform', `translate(-6,-40) rotate(${s * 14 * run + (st.earUp || 0) * -30})`);
        const m = st.mouth || 0;
        mouth.setAttribute('d', m ? `M 40 20 Q 60 ${20 + m * 26} 74 16 Q 56 26 40 20 Z` : '');
        tongue.setAttribute('d', st.tongue ? `M 50 ${24 + m * 10} q 6 ${22} 16 0 z` : '');
        lid.setAttribute('height', (st.blink || 0) * 18);
        bag.setAttribute('opacity', st.bag || 0);
      },
    };
  };

  // ---------- abandoned cabin exterior (base at y) ----------
  R.cabin = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -220, y: -360, width: 440, height: 360, fill: '#8a6a4a' }), G);
    for (let i = 0; i < 9; i++) el('path', { d: `M -220 ${-340 + i * 40} H 220`, stroke: '#000', 'stroke-opacity': 0.25, 'stroke-width': 4 }, G);
    el('path', O({ d: 'M -270 -350 L 10 -560 L 280 -330 L 250 -320 L 10 -520 L -240 -330 Z', fill: '#5a3f2e' }), G);
    el('path', O({ d: 'M -250 -340 L 10 -540 L 262 -326 L 220 -330 L 10 -500 L -210 -340 Z', fill: '#6f4e38' }), G);
    el('rect', O({ x: -60, y: -230, width: 120, height: 230, fill: '#3b2a20' }), G);
    el('circle', O({ cx: 40, cy: -110, r: 8, fill: '#c9a24a', 'stroke-width': 2 }), G);
    el('rect', O({ x: 100, y: -270, width: 90, height: 90, fill: '#f6e7b5' }), G);
    el('path', { d: 'M 95 -250 L 195 -205 M 95 -205 L 195 -250', stroke: '#6b4523', 'stroke-width': 14 }, G);
    el('rect', O({ x: -190, y: -270, width: 90, height: 90, fill: '#2a2232' }), G);
    for (const [cx, cy] of [[-230, -20], [230, -10]]) for (let i = 0; i < 5; i++) el('path', { d: `M ${cx + i * 8 - 16} 0 q ${-4 + i * 2} -40 ${i * 3 - 6} -70`, stroke: '#4f7a3a', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, G);
    return G;
  };

  // ---------- sepia photo with little characters inside ----------
  R.photo = function (parent, x, y, w, h, people, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y}) rotate(${o.rot || 0})` });
    el('rect', O({ x: -w / 2 - 14, y: -h / 2 - 14, width: w + 28, height: h + 28, rx: 4, fill: '#6b4523' }), G);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: '#e8d3a8' }, G);
    const id = C.uid('pc'); const cp = el('clipPath', { id }, G); el('rect', { x: -w / 2, y: -h / 2, width: w, height: h }, cp);
    const inner = g(G, { 'clip-path': `url(#${id})` });
    if (o.scene) o.scene(inner, w, h);
    for (const p of people) { const Rr = C.makeChar(inner, p.spec); Rr.set(Object.assign({ mouth: 'smile', look: [0, 0] }, p.st)); }
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: '#a87a46', opacity: 0.35, style: 'mix-blend-mode:multiply' }, inner);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: 'none', stroke: '#fff7e0', 'stroke-width': 10, opacity: 0.6 }, G);
    return G;
  };
})();
