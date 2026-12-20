/* Objetos do episódio "O Farol que Acendia Sozinho": céu noturno/tempestade, mar, farol, lente, vaga-lumes, barco, píer, escada, lanterna. */
(function () {
  const C = window.Cartoon, T = C.Town, O = C.O, el = C.el, g = C.g;
  const F = (C.Sea = {});
  F.PAL = { duskTop: '#3d3f7a', duskMid: '#c27a8a', duskLow: '#f2a66b', nightTop: '#0f1433', nightMid: '#1f2752', nightLow: '#33406e', stormTop: '#1a1d24', stormMid: '#2c323d', stormLow: '#3c4450', sea: '#1d3557', seaDeep: '#0e1d33' };

  const grad = (parent, stops) => { const id = C.uid('g'); const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, parent); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg)); return `url(#${id})`; };
  const sky = (p, top, mid, low) => el('rect', { x: -3000, y: -1400, width: 8000, height: 4200, fill: grad(p, [[0, top], [0.55, mid], [1, low]]) }, p);
  F.glowDefs = function (svg) {
    const d = el('defs', null, svg);
    const ff = el('radialGradient', { id: 'ffGlow' }, d);
    el('stop', { offset: 0, 'stop-color': '#fbffb0', 'stop-opacity': 1 }, ff); el('stop', { offset: 0.3, 'stop-color': '#d8ff6a', 'stop-opacity': 0.55 }, ff); el('stop', { offset: 1, 'stop-color': '#b6ff3a', 'stop-opacity': 0 }, ff);
    const lamp = el('radialGradient', { id: 'lampGlow' }, d);
    el('stop', { offset: 0, 'stop-color': '#fff6c8', 'stop-opacity': 1 }, lamp); el('stop', { offset: 0.25, 'stop-color': '#ffe27a', 'stop-opacity': 0.7 }, lamp); el('stop', { offset: 1, 'stop-color': '#ffcf4a', 'stop-opacity': 0 }, lamp);
    const beam = el('linearGradient', { id: 'beamGrad', x1: 0, y1: 0, x2: 1, y2: 0 }, d);
    el('stop', { offset: 0, 'stop-color': '#fff3b8', 'stop-opacity': 0.75 }, beam); el('stop', { offset: 1, 'stop-color': '#fff3b8', 'stop-opacity': 0 }, beam);
    const beamL = el('linearGradient', { id: 'beamGradL', x1: 1, y1: 0, x2: 0, y2: 0 }, d);
    el('stop', { offset: 0, 'stop-color': '#fff3b8', 'stop-opacity': 0.75 }, beamL); el('stop', { offset: 1, 'stop-color': '#fff3b8', 'stop-opacity': 0 }, beamL);
  };

  // ---------- sky: dusk -> night, plus storm ----------
  F.sky = function (parent) {
    const dusk = g(parent), night = g(parent), storm = g(parent);
    sky(dusk, F.PAL.duskTop, F.PAL.duskMid, F.PAL.duskLow);
    el('circle', { cx: 300, cy: 900, r: 240, fill: 'url(#glowWarm)' }, dusk);
    sky(night, F.PAL.nightTop, F.PAL.nightMid, F.PAL.nightLow);
    const r = C.rng(21), stars = [];
    for (let i = 0; i < 140; i++) stars.push({ e: el('circle', { cx: -1500 + r() * 4500, cy: -1200 + r() * 2200, r: 1.5 + r() * 3, fill: '#fff8e0' }, night), ph: r() * 6, sp: 1 + r() * 3 });
    el('circle', { cx: 260, cy: 260, r: 160, fill: 'url(#glowCold)', opacity: 0.8 }, night);
    el('circle', O({ cx: 260, cy: 260, r: 60, fill: '#f4f1de', 'stroke-width': 3 }), night);
    el('circle', { cx: 240, cy: 245, r: 12, fill: '#d8d3bd' }, night); el('circle', { cx: 282, cy: 280, r: 8, fill: '#d8d3bd' }, night);
    sky(storm, F.PAL.stormTop, F.PAL.stormMid, F.PAL.stormLow);
    const clouds = [];
    for (const [x, y, s] of [[-400, 120, 2.2], [300, 40, 2.6], [1000, 160, 2.3], [1700, 60, 2.5], [-100, 420, 1.8], [700, 380, 2.0], [1400, 440, 1.9], [2100, 330, 2.1]]) clouds.push([T.cloud(storm, x, y, s, '#4a5260'), x, y, s]);
    return {
      set(nightK, stormK, t) {
        night.setAttribute('opacity', nightK); storm.setAttribute('opacity', stormK);
        stars.forEach(s => s.e.setAttribute('opacity', 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.ph))));
        clouds.forEach(([c, x, y, s], i) => c.setAttribute('transform', `translate(${x - 400 + ((t * (30 + i * 6)) % 800)},${y}) scale(${s})`));
      },
    };
  };

  // ---------- sea (side view) ----------
  F.sea = function (parent, y, x0, x1) {
    x0 = x0 === undefined ? -3000 : x0; x1 = x1 === undefined ? 5000 : x1;
    const G = g(parent);
    el('rect', { x: x0, y, width: x1 - x0, height: 3000, fill: grad(G, [[0, '#2a4a78'], [0.4, F.PAL.sea], [1, F.PAL.seaDeep]]) }, G);
    const moonPath = el('path', { d: '', stroke: '#f4f1de', 'stroke-width': 6, fill: 'none', opacity: 0.35, 'stroke-dasharray': '30 40' }, G);
    const waves = [];
    for (let k = 0; k < 10; k++) waves.push(el('path', { d: '', stroke: '#8fb3d9', 'stroke-width': 5 - k * 0.25, fill: 'none', opacity: 0.45, 'stroke-linecap': 'round', 'stroke-dasharray': `${70 + k * 12} ${80 + k * 15}` }, G));
    const crest = el('path', { d: '', fill: '#2f5687', stroke: C.OUT, 'stroke-width': 4 }, G);
    return {
      G,
      // rough 0..1 makes the swell bigger
      set(t, rough) {
        rough = rough || 0;
        waves.forEach((w, k) => {
          const yy = y + 20 + k * k * 10 + k * 26, amp = (4 + k) * (1 + rough * 5);
          let d = `M ${x0} ${yy}`; for (let xx = x0; xx <= x1; xx += 50) d += ` L ${xx} ${yy + Math.sin(xx * 0.012 + t * (1.4 + rough * 2) + k) * amp}`;
          w.setAttribute('d', d); w.setAttribute('stroke-dashoffset', -t * (40 + k * 12) * (1 + rough * 2));
        });
        let d = `M ${x0} ${y + 80}`; for (let xx = x0; xx <= x1; xx += 50) d += ` L ${xx} ${y - rough * 60 + Math.sin(xx * 0.006 + t * 1.8) * rough * 70}`;
        crest.setAttribute('d', d + ` L ${x1} ${y + 80} Z`); crest.setAttribute('opacity', rough > 0.05 ? 1 : 0);
        moonPath.setAttribute('d', `M 120 ${y + 60} L 420 ${y + 60} M 160 ${y + 130} L 380 ${y + 130} M 200 ${y + 220} L 340 ${y + 220}`);
      },
      moonPath,
    };
  };

  // ---------- rocks + lighthouse ----------
  F.rocks = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('path', O({ d: 'M -520 80 Q -480 -60 -340 -80 Q -260 -170 -120 -150 Q -20 -210 120 -160 Q 260 -190 360 -90 Q 480 -60 540 80 Z', fill: '#4a4e63' }), G);
    el('path', O({ d: 'M -400 60 Q -340 -40 -220 -50 Q -140 -110 -40 -90 L 40 60 Z', fill: '#5d627a', 'stroke-width': 3 }), G);
    el('path', O({ d: 'M 140 70 Q 200 -60 330 -50 Q 420 -20 460 70 Z', fill: '#3b3f52', 'stroke-width': 3 }), G);
    return G;
  };
  F.TOP = -1180;     // lantern centre in lighthouse local coords (scale 1)
  F.lighthouse = function (parent, x, base, s) {
    const G = g(parent, { transform: `translate(${x},${base}) scale(${s})` });
    const beamG = g(G);                       // beam behind the tower
    const beam = el('path', { d: '', fill: 'url(#beamGrad)', opacity: 0 }, beamG);
    const beam2 = el('path', { d: '', fill: 'url(#beamGrad)', opacity: 0 }, beamG);
    // tapered tower with stripes
    const tw = g(G);
    const id = C.uid('lh'); const cp = el('clipPath', { id }, tw);
    const towerD = 'M -150 0 L -95 -1000 L 95 -1000 L 150 0 Z';
    el('path', { d: towerD }, cp);
    el('path', O({ d: towerD, fill: '#f3efe6' }), tw);
    const sg = g(tw, { 'clip-path': `url(#${id})` });
    for (const y0 of [-180, -480, -780]) el('rect', { x: -200, y: y0 - 150, width: 400, height: 150, fill: '#c8443a' }, sg);
    el('path', { d: 'M 30 0 L 50 -1000 L 95 -1000 L 150 0 Z', fill: '#000', opacity: 0.12 }, sg);
    el('path', { d: towerD, fill: 'none', stroke: C.OUT, 'stroke-width': 6 }, tw);
    // door and little windows
    el('path', O({ d: 'M -45 0 L -45 -110 Q 0 -150 45 -110 L 45 0 Z', fill: '#5a3a2a' }), tw);
    const door = el('path', O({ d: 'M -45 0 L -45 -110 Q 0 -150 45 -110 L 45 0 Z', fill: '#7a4f2a' }), tw);
    for (const y0 of [-360, -660]) el('rect', O({ x: -22, y: y0, width: 44, height: 64, rx: 20, fill: '#2a2a48' }), tw);
    // gallery
    el('rect', O({ x: -150, y: -1030, width: 300, height: 36, fill: '#2b2d33' }), G);
    for (let i = 0; i <= 8; i++) el('path', { d: `M ${-140 + i * 35} -1030 V -1090`, stroke: '#2b2d33', 'stroke-width': 6 }, G);
    el('path', { d: 'M -150 -1090 H 150', stroke: '#2b2d33', 'stroke-width': 8 }, G);
    // lantern room
    el('rect', O({ x: -88, y: -1260, width: 176, height: 230, fill: '#1c2238' }), G);
    const glass = el('rect', { x: -80, y: -1252, width: 160, height: 214, fill: '#ffe9a0', opacity: 0 }, G);
    const glow = el('circle', { cx: 0, cy: F.TOP, r: 420, fill: 'url(#lampGlow)', opacity: 0 }, G);
    const ffG = g(G);                          // tiny fireflies in the lantern (optional)
    for (const xx of [-88, -30, 30, 88]) el('path', { d: `M ${xx} -1260 V -1030`, stroke: '#2b2d33', 'stroke-width': 8 }, G);
    el('path', O({ d: 'M -110 -1260 L 0 -1360 L 110 -1260 Z', fill: '#c8443a' }), G);
    el('circle', O({ cx: 0, cy: -1372, r: 16, fill: '#2b2d33', 'stroke-width': 3 }), G);
    return {
      G, door, ffG,
      // k: light 0..1, ang: beam angle (radians; 0 = pointing at camera-left), len: beam length
      set(k, t, o) {
        o = o || {};
        glass.setAttribute('opacity', 0.15 + 0.85 * k);
        glow.setAttribute('opacity', k * (o.glow === undefined ? 1 : o.glow));
        glow.setAttribute('r', 380 + 120 * k * (o.big || 0));
        const ang = o.ang === undefined ? t * 1.4 : o.ang, len = o.len || 2600, wdt = o.width || 240;
        // the sweeping beam is drawn as a horizontal wedge whose length follows cos(angle)
        const c = Math.cos(ang), side = c >= 0 ? -1 : 1, L = len * (0.15 + 0.85 * Math.abs(c));
        beam.setAttribute('d', `M 0 ${F.TOP - 30} L ${side * L} ${F.TOP - wdt} L ${side * L} ${F.TOP + wdt} L 0 ${F.TOP + 30} Z`);
        beam.setAttribute('fill', side < 0 ? 'url(#beamGradL)' : 'url(#beamGrad)'); beam2.setAttribute('fill', side < 0 ? 'url(#beamGrad)' : 'url(#beamGradL)');
        beam.setAttribute('opacity', k * (0.35 + 0.65 * Math.abs(c)) * (o.beam === undefined ? 1 : o.beam));
        const L2 = len * 0.12;
        beam2.setAttribute('d', `M 0 ${F.TOP - 30} L ${-side * L2} ${F.TOP - wdt * 0.4} L ${-side * L2} ${F.TOP + wdt * 0.4} L 0 ${F.TOP + 30} Z`);
        beam2.setAttribute('opacity', k * 0.4 * (o.beam === undefined ? 1 : o.beam));
      },
    };
  };

  // ---------- pier ----------
  F.pier = function (parent, x0, x1, y) {
    const G = g(parent);
    for (let x = x0 + 20; x < x1; x += 120) el('rect', O({ x: x - 12, y: y - 10, width: 24, height: 260, fill: '#4a3424' }), G);
    el('rect', O({ x: x0, y: y - 30, width: x1 - x0, height: 34, fill: '#7a5636' }), G);
    for (let x = x0; x < x1; x += 46) el('path', { d: `M ${x} ${y - 30} V ${y + 4}`, stroke: C.OUT, 'stroke-width': 2.5, opacity: 0.6 }, G);
    // bollards + a lamp post
    for (const x of [x0 + 60, x1 - 60]) el('rect', O({ x: x - 14, y: y - 70, width: 28, height: 42, rx: 8, fill: '#2b2d33' }), G);
    return G;
  };

  // ---------- fishing boat (side view, hull waterline at 0,0, bow to the right) ----------
  F.boat = function (parent, o) {
    o = o || {};
    const root = g(parent), body = g(root);
    const back = g(body), crew = g(body), front = g(body);
    // cabin
    el('rect', O({ x: -150, y: -260, width: 170, height: 160, fill: '#e9e2d2' }), back);
    el('path', O({ d: 'M -170 -260 L 40 -260 L 30 -290 L -160 -290 Z', fill: '#2e86ab' }), back);
    const win = el('rect', O({ x: -120, y: -230, width: 70, height: 60, rx: 6, fill: '#2a2a48' }), back);
    const lampGlow = el('circle', { cx: 60, cy: -310, r: 90, fill: 'url(#lampGlow)', opacity: 0 }, back);
    el('path', { d: 'M 60 -110 V -300', stroke: '#2b2d33', 'stroke-width': 8 }, back);
    const lamp = el('circle', O({ cx: 60, cy: -305, r: 14, fill: '#6b6b6b', 'stroke-width': 3 }), back);
    // hull
    el('path', O({ d: 'M -330 -120 L 330 -120 Q 300 40 200 60 L -240 60 Q -320 20 -330 -120 Z', fill: o.hull || '#c8443a' }), front);
    el('path', O({ d: 'M -330 -120 L 330 -120 L 324 -90 L -326 -90 Z', fill: '#f3efe6', 'stroke-width': 3 }), front);
    el('path', { d: 'M -300 -20 Q 0 0 280 -24', stroke: '#000', 'stroke-opacity': 0.25, 'stroke-width': 6, fill: 'none' }, front);
    const name = el('text', { x: 40, y: 0, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': 44, fill: '#f3efe6' }, front); name.textContent = o.name || 'ESPERANÇA';
    return {
      root, crew,
      set(st) {
        root.setAttribute('transform', `translate(${st.x},${st.y}) scale(${(st.s || 1) * (st.flip ? -1 : 1)},${st.s || 1})`);
        body.setAttribute('transform', `rotate(${st.rot || 0})`);
        const l = st.lamp || 0;
        lamp.setAttribute('fill', l > 0.5 ? '#ffe27a' : '#6b6b6b'); lampGlow.setAttribute('opacity', l);
        win.setAttribute('fill', l > 0.5 ? '#ffcf73' : '#2a2a48');
        name.setAttribute('transform', st.flip ? 'translate(80,0) scale(-1,1)' : '');
      },
    };
  };

  // ---------- fireflies ----------
  // each: home (inside the light), wander; modes blended by the caller
  F.fireflies = function (parent, n, seed) {
    const r = C.rng(seed || 4), ff = [];
    for (let i = 0; i < n; i++) {
      const fg = g(parent);
      el('circle', { cx: 0, cy: 0, r: 26, fill: 'url(#ffGlow)' }, fg);
      el('circle', { cx: 0, cy: 0, r: 4.5, fill: '#fbffd0' }, fg);
      ff.push({ g: fg, a: r() * 6.28, rad: 0.2 + r() * 0.8, sp: 0.4 + r() * 1.2, ph: r() * 6.28, k: r(), wx: r() * 2 - 1, wy: r() * 2 - 1, blink: 2 + r() * 4 });
    }
    // st: {cx, cy, rx, ry, t, count(0..1), scatter(0..1), wind:[x,y], back(0..1), order(0..1 for one-by-one), size}
    return function (st) {
      const t = st.t;
      ff.forEach((f, i) => {
        const a = f.a + t * f.sp * (st.swirl === undefined ? 1 : st.swirl);
        let x = st.cx + Math.cos(a) * st.rx * f.rad + Math.sin(t * 1.7 + f.ph) * 14;
        let y = st.cy + Math.sin(a * 1.3) * st.ry * f.rad + Math.cos(t * 1.3 + f.ph) * 14;
        const sc = st.scatter || 0;
        if (sc > 0) { const d = sc * (900 + f.k * 900); x += (st.wind ? st.wind[0] : 1) * d + f.wx * d * 0.5; y += (st.wind ? st.wind[1] : -0.3) * d + f.wy * d * 0.6; }
        const on = f.k < (st.count === undefined ? 1 : st.count);
        const tw = 0.55 + 0.45 * Math.abs(Math.sin(t * f.blink + f.ph));
        f.g.setAttribute('transform', `translate(${x},${y}) scale(${(st.size || 1) * (0.7 + 0.5 * f.rad)})`);
        f.g.setAttribute('opacity', on ? tw * (st.alpha === undefined ? 1 : st.alpha) : 0);
      });
    };
  };

  // ---------- giant Fresnel lens (centre at x,y) ----------
  F.lens = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -40, y: 300, width: 80, height: 260, fill: '#8a6a2a' }), G);
    el('rect', O({ x: -200, y: 540, width: 400, height: 50, rx: 10, fill: '#a87c2a' }), G);
    const glow = el('ellipse', { cx: 0, cy: 0, rx: 520, ry: 560, fill: 'url(#lampGlow)', opacity: 0 }, G);
    const body = g(G);
    el('path', O({ d: 'M -230 -300 Q -290 0 -230 300 L 230 300 Q 290 0 230 -300 Z', fill: '#9fd3e8', 'fill-opacity': 0.35, 'stroke-width': 6 }), body);
    const inner = el('path', { d: 'M -220 -290 Q -275 0 -220 290 L 220 290 Q 275 0 220 -290 Z', fill: '#fff6c0', opacity: 0 }, body);
    for (let i = -6; i <= 6; i++) { if (i === 0) continue; const yy = i * 46; const w = 250 - Math.abs(i) * 6; el('path', { d: `M ${-w} ${yy} Q 0 ${yy + (i > 0 ? 18 : -18)} ${w} ${yy}`, stroke: '#cdeaf5', 'stroke-width': 7, fill: 'none', opacity: 0.8 }, body); }
    el('ellipse', O({ cx: 0, cy: 0, rx: 90, ry: 90, fill: '#cdeaf5', 'fill-opacity': 0.45, 'stroke-width': 5 }), body);
    el('rect', O({ x: -250, y: -330, width: 500, height: 34, rx: 8, fill: '#c9a24a' }), body);
    el('rect', O({ x: -250, y: 296, width: 500, height: 34, rx: 8, fill: '#c9a24a' }), body);
    for (const xx of [-235, 235]) el('rect', O({ x: xx - 10, y: -310, width: 20, height: 620, fill: '#c9a24a', 'stroke-width': 3 }), body);
    el('path', { d: 'M -170 -250 Q -210 -60 -170 120', stroke: '#fff', 'stroke-width': 14, opacity: 0.35, fill: 'none', 'stroke-linecap': 'round' }, body);
    return { G, set(k) { glow.setAttribute('opacity', k); inner.setAttribute('opacity', 0.75 * k); } };
  };

  // ---------- old oil lantern (hangs from 0,0) ----------
  F.oilLamp = function (parent) {
    const G = g(parent);
    el('path', { d: 'M 0 0 V 40', stroke: '#2b2d33', 'stroke-width': 6 }, G);
    el('path', O({ d: 'M -30 40 Q 0 20 30 40 L 24 60 L -24 60 Z', fill: '#4a4e63' }), G);
    el('rect', O({ x: -32, y: 60, width: 64, height: 110, rx: 14, fill: '#cfe8f2', 'fill-opacity': 0.4 }), G);
    const halo = el('circle', { cx: 0, cy: 112, r: 170, fill: 'url(#lampGlow)', opacity: 0 }, G);
    const flame = el('path', O({ d: 'M 0 80 Q 18 110 0 140 Q -18 110 0 80 Z', fill: '#ffb84a', 'stroke-width': 2.5 }), G);
    el('rect', O({ x: -40, y: 166, width: 80, height: 22, rx: 6, fill: '#4a4e63' }), G);
    return { G, set(lit, t) { flame.setAttribute('opacity', lit > 0.1 ? 1 : 0); flame.setAttribute('transform', `translate(0,110) scale(${0.6 + 0.4 * lit + Math.sin(t * 17) * 0.05},${0.6 + 0.5 * lit + Math.sin(t * 13) * 0.08}) translate(0,-110)`); halo.setAttribute('opacity', lit); } };
  };
})();
