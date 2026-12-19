/* CENA 4 — todos tocam a mesma melodia (32.0 – 41.6 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;
  const calm = (ta, seed) => ({ blink: C.blinkAt(ta, seed), mouth: 'smile', sleepy: 0.35, look: [0, 0.55], turn: 0 });

  // ---- vignettes: each builds a set + player and returns render(tl, ta, cam) ----
  function bedroom(G) {
    const L = S.layers(G, ['bg', 'mid', 'ch']);
    S.room(L.bg, { wall: '#9b8ac4', wall2: '#6a5a96', floorY: 1500, floor: '#9c6a4a', pattern: '#c8bde6', window: { x: 820, y: 620, w: 300, h: 380, view: 'night', curtain: '#e78fb3' } });
    // bed
    el('rect', O({ x: -300, y: 1230, width: 560, height: 280, rx: 20, fill: '#f4efe4' }), L.mid);
    el('rect', O({ x: -300, y: 1300, width: 560, height: 210, rx: 20, fill: '#e78fb3' }), L.mid);
    el('rect', O({ x: -320, y: 1100, width: 40, height: 420, rx: 10, fill: '#7a4f2a' }), L.mid);
    // poster + fairy lights
    el('rect', O({ x: 160, y: 380, width: 220, height: 300, rx: 6, fill: '#2e86ab' }), L.bg);
    el('circle', O({ cx: 270, cy: 500, r: 70, fill: '#f2c14e' }), L.bg);
    T.stringLights(L.bg, -100, 260, 1180, 300, 50, 14, true);
    S.lamp(L.mid, 1020, 1500, 0.9, true);
    const R = S.player(L.ch, CAST.jovem, GUITARS[6]);
    return (tl, ta, cam) => { C.cam([[L.bg, 0.8], [L.mid, 0.9], [L.ch, 1]], cam); R.set(S.play(R, ta, Object.assign({ x: 540, y: 1720, scale: 1.75 }, calm(ta, 41)))); };
  }
  function porch(G) {
    const L = S.layers(G, ['sky', 'bg', 'ch', 'fg']);
    T.sky(L.sky, T.PAL.dusk, 1080, 1920);
    el('circle', { cx: 900, cy: 700, r: 300, fill: 'url(#glowWarm)' }, L.sky);
    T.hills(L.sky, T.PAL.dusk, 1100, 8);
    // house wall + door + window (left), porch roof beam on top
    el('rect', O({ x: -300, y: 200, width: 900, height: 1400, fill: '#d97b4f' }), L.bg);
    el('rect', O({ x: 20, y: 760, width: 260, height: 600, rx: 8, fill: '#2f7a5d' }), L.bg);
    el('circle', O({ cx: 240, cy: 1080, r: 12, fill: '#e9c13c', 'stroke-width': 3 }), L.bg);
    S.window(L.bg, { x: 470, y: 820, w: 170, h: 230, view: 'night', curtain: '#f2b134' });
    el('rect', O({ x: -300, y: 1500, width: 1800, height: 500, fill: '#a0683a' }), L.bg);
    for (let i = 0; i < 14; i++) el('path', { d: `M -300 ${1520 + i * 26} H 1500`, stroke: '#000', 'stroke-opacity': 0.12, 'stroke-width': 3 }, L.bg);
    el('rect', O({ x: -300, y: 120, width: 1800, height: 90, fill: '#7a4f2a' }), L.bg);
    for (const px of [-120, 1000]) el('rect', O({ x: px, y: 200, width: 50, height: 1320, fill: '#f4ecdc' }), L.bg);
    // rocking chair behind
    el('path', O({ d: 'M 720 1500 q 120 30 240 0 M 740 1500 L 760 1200 L 940 1200 L 940 1500', fill: 'none', stroke: '#5a3a22', 'stroke-width': 18 }), L.bg);
    // railing (fg)
    el('rect', O({ x: -300, y: 1560, width: 1800, height: 26, fill: '#f4ecdc' }), L.fg);
    for (let x = -280; x < 1500; x += 70) el('rect', O({ x, y: 1586, width: 22, height: 300, fill: '#f4ecdc', 'stroke-width': 3 }), L.fg);
    // hanging plant
    el('path', { d: 'M 820 210 V 380', stroke: C.OUT, 'stroke-width': 3 }, L.bg); S.plant(L.bg, 820, 470, 0.6);
    const R = S.player(L.ch, CAST.senhor, GUITARS[7]);
    return (tl, ta, cam) => { C.cam([[L.sky, 0.3], [L.bg, 0.8], [L.ch, 1], [L.fg, 1.2]], cam); R.set(S.play(R, ta, Object.assign({ x: 560, y: 1640, scale: 1.75 }, calm(ta, 42), { turn: -0.15 }))); };
  }
  function praca(G) {
    const L = S.layers(G, ['sky', 'far', 'mid', 'ch', 'fg']);
    T.sky(L.sky, T.PAL.dusk, 1080, 1920);
    el('circle', { cx: 300, cy: 820, r: 380, fill: 'url(#glowWarm)' }, L.sky);
    T.hills(L.far, T.PAL.dusk, 1150, 11);
    T.church(L.far, 860, 1180, 0.5, false);
    // coreto (bandstand)
    const k = g(L.mid, { transform: 'translate(540,1420)' });
    el('path', O({ d: 'M -420 0 L -380 -120 L 380 -120 L 420 0 Z', fill: '#f4ecdc' }), k);
    for (let i = 0; i < 6; i++) { const cx = -340 + i * 136; el('rect', O({ x: cx - 14, y: -620, width: 28, height: 500, fill: '#f4ecdc', 'stroke-width': 3 }), k); }
    el('path', O({ d: 'M -400 -620 Q 0 -900 400 -620 Z', fill: '#3d7a8a' }), k);
    el('path', O({ d: 'M -420 -620 H 420 V -580 H -420 Z', fill: '#2f5f6c' }), k);
    for (let i = 0; i < 14; i++) el('path', O({ d: `M ${-400 + i * 60} -580 q 30 40 60 0`, fill: '#f4ecdc', 'stroke-width': 3 }), k);
    el('path', O({ d: 'M -6 -780 v -60 l 30 14 l -30 14', fill: '#d9483b', 'stroke-width': 3 }), k);
    el('rect', O({ x: -380, y: -230, width: 760, height: 18, fill: '#f4ecdc', 'stroke-width': 3 }), k);
    for (let x = -370; x < 380; x += 40) el('rect', { x, y: -212, width: 10, height: 92, fill: '#f4ecdc', stroke: C.OUT, 'stroke-width': 2 }, k);
    T.stringLights(L.mid, -200, 760, 1280, 760, 60, 18, true);
    T.tree(L.mid, -60, 1460, 1.5, false); T.tree(L.mid, 1160, 1470, 1.4, false, '#e98bb0');
    el('rect', { x: -300, y: 1420, width: 1700, height: 600, fill: '#c9b89a' }, L.mid);
    for (let x = -300; x < 1400; x += 90) for (let y = 1430; y < 2000; y += 60) el('rect', { x: x + (y % 120 ? 45 : 0), y, width: 84, height: 54, rx: 8, fill: '#d6c7a8', stroke: '#9c8b70', 'stroke-width': 2 }, L.mid);
    T.bench(L.fg, 1000, 1900, 1.4);
    const R = S.player(L.ch, CAST.adolescente, GUITARS[5]);
    return (tl, ta, cam) => { C.cam([[L.sky, 0.1], [L.far, 0.3], [L.mid, 0.8], [L.ch, 1], [L.fg, 1.3]], cam); R.set(S.play(R, ta, Object.assign({ x: 540, y: 1760, scale: 1.8 }, calm(ta, 43), { turn: 0.1 }))); };
  }
  function oficina(G) {
    const L = S.layers(G, ['bg', 'mid', 'ch', 'fg']);
    el('rect', { x: -400, y: -200, width: 1900, height: 2400, fill: '#8d9aa3' }, L.bg);
    for (let x = -400; x < 1500; x += 160) for (let y = -200; y < 1500; y += 80) el('rect', { x: x + ((y / 80) % 2) * 80, y, width: 158, height: 78, fill: 'none', stroke: '#6f7b84', 'stroke-width': 3 }, L.bg);
    T.signBoard(L.bg, 540, 300, 600, 'OFICINA DO TONHO', '#f2c14e');
    el('rect', O({ x: -120, y: 460, width: 520, height: 380, rx: 8, fill: '#b0773f' }), L.bg);
    for (let i = 0; i < 6; i++) { el('path', O({ d: `M ${-80 + i * 80} 520 v 150 m -14 0 h 28 v 40 h -28 z`, fill: '#c9c9c9', 'stroke-width': 3 }), L.bg); }
    for (let i = 0; i < 4; i++) el('circle', O({ cx: 900, cy: 1440 - i * 110, r: 110, fill: '#262326' }), L.mid), el('circle', O({ cx: 900, cy: 1440 - i * 110, r: 50, fill: '#57504a', 'stroke-width': 3 }), L.mid);
    el('rect', { x: -400, y: 1500, width: 1900, height: 600, fill: '#5d6770' }, L.bg);
    el('ellipse', { cx: 200, cy: 1600, rx: 160, ry: 30, fill: '#1a1a1a', opacity: 0.4 }, L.bg);
    // car front (fg)
    el('path', O({ d: 'M -400 1700 Q -380 1500 -150 1480 L 40 1480 Q 120 1560 130 1700 Z', fill: '#c0392b' }), L.fg);
    el('circle', O({ cx: -60, cy: 1600, r: 40, fill: '#ffe9a8' }), L.fg);
    el('path', { d: 'M 1100 -100 V 300', stroke: C.OUT, 'stroke-width': 4 }, L.bg); el('circle', { cx: 1100, cy: 330, r: 200, fill: 'url(#glowWarm)' }, L.bg); el('path', O({ d: 'M 1040 300 h 120 l 20 40 h -160 z', fill: '#3d3a46' }), L.bg);
    const R = S.player(L.ch, CAST.mecanico, GUITARS[0]);
    return (tl, ta, cam) => { C.cam([[L.bg, 0.8], [L.mid, 0.9], [L.ch, 1], [L.fg, 1.25]], cam); R.set(S.play(R, ta, Object.assign({ x: 520, y: 1700, scale: 1.75 }, calm(ta, 44), { turn: -0.1 }))); };
  }
  const VIGS = [bedroom, porch, praca, oficina];

  S.s4 = {
    T0: 32.0, dur: 9.6,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0;
      const single = (fn, z0, z1, dx) => G => { const r = fn(G); return (tl, ta) => r(tl, ta, { x: dx * tl, y: 0, zoom: C.lerp(z0, z1, tl / 1.4), fy: 800 }); };
      function grid(G, hands) {
        const panels = [];
        for (let i = 0; i < 4; i++) {
          const cid = C.uid('clip');
          const cp = el('clipPath', { id: cid }, G); el('rect', { x: 0, y: 0, width: 1080, height: 1920 }, cp);
          const P = g(G, { transform: `translate(${(i % 2) * 540},${Math.floor(i / 2) * 960}) scale(0.5)` });
          const inner = g(P, { 'clip-path': `url(#${cid})` });
          if (!hands) panels.push(VIGS[i](inner));
          else {
            el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: ['#6a5a96', '#a0683a', '#3d7a8a', '#5d6770'][i] }, inner);
            const spec = [CAST.jovem, CAST.senhor, CAST.adolescente, CAST.mecanico][i];
            const nG = g(inner);
            const cu = C.makeNeckCU(nG, { skin: spec.skin, sleeve: spec.shirt });
            panels.push((tl, ta) => { const st = Song.stateAt(ta); nG.setAttribute('transform', `translate(540,960) rotate(${-14 + i * 6}) scale(${1.75 + tl * 0.06})`); cu.set({ fret: st.fret, string: st.string, finger: st.finger, press: C.clamp(st.since / 0.06, 0, 1), t: ta, vib: Math.max(0, 1 - st.since / 0.5) }); });
          }
          el('rect', { x: (i % 2) * 540, y: Math.floor(i / 2) * 960, width: 540, height: 960, fill: 'none', stroke: '#140c08', 'stroke-width': 10 }, G);
        }
        return (tl, ta) => panels.forEach((p, i) => p(tl, ta, { x: 0, y: -40, zoom: 1.25 + tl * 0.05, fy: 900 }));
      }
      // Gabriel worried, holding the guitar, dusk light
      function worried(G) {
        const L = S.layers(G, ['bg', 'ch']);
        S.room(L.bg, { wall: '#5e3a4a', wall2: '#3a2430', floorY: 1560, floor: '#6a4a3a', window: { x: 820, y: 560, w: 300, h: 420, view: 'night', curtain: '#7a3b3b' } });
        el('rect', { x: -500, y: -200, width: 2100, height: 2400, fill: '#1a1030', opacity: 0.3 }, L.bg);
        const gab = C.makeChar(L.ch, CAST.gabriel); C.attachGuitar(gab, { color: '#c62f2f' });
        return (tl, ta) => {
          const z = C.lerp(1.7, 2.6, C.smooth(tl / 1.3));
          C.cam([[L.bg, 0.8], [L.ch, 1]], { x: 0, y: 1154 - 600 - 40 / z, zoom: z, fy: 600 });
          gab.set(Object.assign({ x: 540, y: 1860, scale: 1.6, blink: C.blinkAt(ta, 52), look: [C.key([[0, -0.6], [0.6, 0.6]], tl, C.ease), 0], turn: 0.1, mouth: 'frown', browWorry: 0.9, pale: 0.15, pupil: 0.8, wide: 0.3 }, C.guitarPose(gab, { mode: 'hold' })));
        };
      }
      const run = C.shots(svg, [
        { t0: 32.0, t1: 33.4, build: single(bedroom, 1.15, 1.3, 15) },
        { t0: 33.4, t1: 34.6, build: single(porch, 1.3, 1.15, -15) },
        { t0: 34.6, t1: 35.6, build: single(praca, 1.1, 1.25, 20) },
        { t0: 35.6, t1: 36.6, build: single(oficina, 1.3, 1.2, -20) },
        { t0: 36.6, t1: 38.6, build: G => grid(G, false) },
        { t0: 38.6, t1: 40.3, build: G => grid(G, true) },
        { t0: 40.3, t1: 99, build: worried },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + T0);
    },
  };
})();
