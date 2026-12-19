/* CENA 5 — a rádio abandonada e a fita de 1987 (41.6 – 55.6 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;

  // shared radio interior
  S.radioRoom = function (G) {
    const L = S.layers(G, ['bg', 'beam', 'mid', 'ch', 'desk', 'fg']);
    S.room(L.bg, { wall: '#3e4a5e', wall2: '#2a3240', floorY: 1560, floor: '#3a3036' });
    // peeling posters + clock + "NO AR" light
    el('rect', O({ x: -60, y: 330, width: 230, height: 300, fill: '#8a7a5a', transform: 'rotate(-4,55,480)' }), L.bg);
    S.text(L.bg, 55, 480, 'FESTA', 46, '#d9c79a', { transform: 'rotate(-4,55,480)' });
    S.text(L.bg, 55, 540, '87', 70, '#c0392b', { transform: 'rotate(-4,55,480)' });
    el('path', O({ d: 'M 170 330 l -40 0 l 40 50 z', fill: '#5a5040' }), L.bg);
    el('circle', O({ cx: 620, cy: 300, r: 70, fill: '#e8e2d6' }), L.bg);
    el('path', { d: 'M 620 300 v -46 M 620 300 l 34 14', stroke: C.OUT, 'stroke-width': 6, 'stroke-linecap': 'round' }, L.bg);
    el('rect', O({ x: 820, y: 250, width: 200, height: 80, rx: 12, fill: '#5a1c1c' }), L.bg);
    const onAir = S.text(L.bg, 920, 305, 'NO AR', 44, '#7a3a3a');
    // broken window with moon
    S.window(L.bg, { x: 330, y: 780, w: 280, h: 340, view: 'night', curtain: '#4a4a5a' });
    el('path', { d: 'M 230 640 L 300 760 L 260 820 L 330 900', stroke: '#e8eef8', 'stroke-width': 3, fill: 'none', opacity: 0.8 }, L.bg);
    // moonlight beam + dust
    el('path', { d: 'M 190 610 L 470 610 L 1300 1900 L 450 1900 Z', fill: '#cfe0ff', opacity: 0.12 }, L.beam);
    const dust = S.dust(L.beam, 50, [250, 650, 700, 1200], 12);
    // shelves of tapes
    const sh = g(L.mid);
    el('rect', O({ x: 720, y: 520, width: 400, height: 640, fill: '#4a3a30' }), sh);
    const r = C.rng(87);
    for (let k = 0; k < 5; k++) { el('rect', O({ x: 720, y: 640 + k * 120, width: 400, height: 14, fill: '#2e241e', 'stroke-width': 3 }), sh); for (let i = 0; i < 9; i++) if (r() < 0.8) el('rect', O({ x: 736 + i * 42, y: 560 + k * 120, width: 34, height: 80, rx: 3, fill: ['#2b2b30', '#8a3a2a', '#d9c79a', '#3d5a80'][Math.floor(r() * 4)], 'stroke-width': 2, transform: r() < 0.2 ? `rotate(12,${753 + i * 42},640)` : '' }), sh); }
    // cobwebs
    for (const [cx, cy, s] of [[-140, -120, 1], [1220, -120, -1]]) { const w = g(L.bg, { transform: `translate(${cx + 140 * s},${cy + 380}) scale(${s},1)` }); for (let i = 0; i < 5; i++) el('path', { d: `M 0 0 L ${Math.cos(i * 0.39) * 240} ${Math.sin(i * 0.39) * 240}`, stroke: '#cfd6e0', 'stroke-width': 2, opacity: 0.5 }, w); for (let k = 1; k < 5; k++) el('path', { d: `M ${k * 50} 0 Q ${k * 40} ${k * 40} ${Math.cos(1.56) * k * 50} ${k * 50}`, stroke: '#cfd6e0', 'stroke-width': 2, fill: 'none', opacity: 0.4 }, w); }
    // desk + mixer + recorder
    el('rect', O({ x: -200, y: 1340, width: 1480, height: 600, fill: '#5a463a' }), L.desk);
    el('rect', O({ x: -220, y: 1316, width: 1520, height: 34, rx: 6, fill: '#7a6050' }), L.desk);
    const rec = S.recorder(L.desk, 190, 1220, 0.5);
    const mix = g(L.desk, { transform: 'translate(820,1250)' });
    el('rect', O({ x: -170, y: -70, width: 340, height: 140, rx: 10, fill: '#4b4f57' }), mix);
    for (let i = 0; i < 8; i++) { el('rect', { x: -150 + i * 40, y: -50, width: 8, height: 90, fill: '#1a1a1a' }, mix); el('rect', O({ x: -158 + i * 40, y: -20 + (i * 37 % 50) - 20, width: 24, height: 16, rx: 3, fill: '#e8e2d6', 'stroke-width': 2 }), mix); }
    const vu = S.vu(L.desk, 820, 1100, 220);
    el('rect', { x: -500, y: -300, width: 2100, height: 2500, fill: '#0a0c20', opacity: 0.38 }, L.fg);
    return { L, rec, vu, dust, onAir };
  };

  S.s5 = {
    T0: 41.6, dur: 14.0,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0, PLAY = 50.05;

      function nightWalk(G) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        const houses = S.HOUSES.map((h, i) => Object.assign({}, h, { lit: i % 3 === 0, sign: null }));
        const base = S.street(L, { night: true, houses, seed: 9, x0: -900, moonX: 300 });
        const gab = C.makeChar(L.near, CAST.gabriel);
        T.tree(L.fg, 1300, base + 260, 1.15, true);
        return (tl, ta) => {
          C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.5]], { x: -100 + tl * 120, zoom: 1.2, fy: 1300 });
          const w = C.walk(tl * 1.4, 1);
          gab.set(Object.assign({ x: 300 + tl * 120, y: base + 150, scale: 1.25, turn: 0.4, look: [C.key([[0, 0.6], [1, -0.7], [1.6, 0.6]], tl, C.ease), -0.2], blink: C.blinkAt(ta, 61), mouth: 'flat', browWorry: 0.5 }, w));
        };
      }
      function radioExt(G) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        T.sky(L.sky, T.PAL.night, 1080, 1920);
        const r = C.rng(5); for (let i = 0; i < 60; i++) el('circle', { cx: r() * 1300 - 100, cy: r() * 1000, r: 1.5 + r() * 2.5, fill: '#fff8dc', opacity: 0.4 + r() * 0.6 }, L.sky);
        el('circle', { cx: 760, cy: 300, r: 260, fill: 'url(#glowCold)' }, L.sky); el('circle', O({ cx: 760, cy: 300, r: 80, fill: '#f6efd2', 'stroke-width': 3 }), L.sky);
        T.hills(L.far, T.PAL.night, 1150, 13);
        // antenna tower (lattice)
        const tw = g(L.far, { transform: 'translate(820,1180)' });
        el('path', { d: 'M -70 0 L -8 -900 L 8 -900 L 70 0', stroke: '#141222', 'stroke-width': 8, fill: 'none' }, tw);
        for (let k = 0; k < 12; k++) { const y0 = -k * 75, w0 = 70 - k * 5.2, w1 = 70 - (k + 1) * 5.2; el('path', { d: `M ${-w0} ${y0} L ${w1} ${y0 - 75} M ${w0} ${y0} L ${-w1} ${y0 - 75} M ${-w1} ${y0 - 75} H ${w1}`, stroke: '#141222', 'stroke-width': 4 }, tw); }
        const blinkLight = el('circle', { cx: 0, cy: -910, r: 14, fill: '#ff4a3a' }, tw);
        // building
        const b = g(L.mid, { transform: 'translate(90,1400)' });
        el('rect', O({ x: 0, y: -720, width: 900, height: 720, fill: '#5a5a74' }), b);
        for (let i = 0; i < 9; i++) el('ellipse', { cx: (i * 211) % 880, cy: -80 - (i * 157) % 600, rx: 60, ry: 30, fill: '#000', opacity: 0.12 }, b);
        el('rect', O({ x: -20, y: -760, width: 940, height: 50, fill: '#4a4a62' }), b);
        T.signBoard(b, 450, -620, 640, 'RÁDIO CIDADE FM', '#c9a34a', true, true);
        // broken windows
        for (const wx of [80, 640]) { el('rect', O({ x: wx, y: -480, width: 180, height: 200, fill: '#1a1830' }), b); el('path', { d: `M ${wx} ${-480} l 60 70 l -20 40 l 70 50 M ${wx + 180} ${-480} l -50 90`, stroke: '#cfd6e0', 'stroke-width': 3, opacity: 0.7, fill: 'none' }, b); el('path', O({ d: `M ${wx + 10} -270 h 160 v -40 l -40 -30 l -30 50 l -50 -60 l -40 40 z`, fill: '#2a2840', 'stroke-width': 3 }), b); }
        // door
        const door = g(b, { transform: 'translate(360,0)' });
        el('rect', O({ x: 360, y: -380, width: 180, height: 380, fill: '#0c0b1a' }), b);
        const leaf = el('rect', O({ x: 0, y: -380, width: 180, height: 380, fill: '#6b4a3a' }), door);
        el('circle', O({ cx: 150, cy: -190, r: 10, fill: '#c9a34a', 'stroke-width': 3 }), door);
        T.ground(L.near, 1400, true, 3);
        T.pole(L.mid, 1000, 1420, true, true);
        const gab = C.makeChar(L.near, CAST.gabriel);
        // weeds
        for (let i = 0; i < 16; i++) el('path', O({ d: `M ${i * 80 - 60} 1960 q ${10 + (i % 3) * 8} -120 ${30} -170 q -6 80 ${20} 170 z`, fill: '#2f4a49', 'stroke-width': 3 }), L.fg);
        return (tl, ta) => {
          C.cam([[L.sky, 0.05], [L.far, 0.2], [L.mid, 0.8], [L.near, 1], [L.fg, 1.4]], { x: 0, y: C.lerp(-60, 40, tl / 1.8), zoom: C.lerp(1.0, 1.18, C.smooth(tl / 1.8)), fy: 1200 });
          blinkLight.setAttribute('opacity', Math.sin(ta * 4) > 0 ? 1 : 0.2);
          const open = C.key([[45.0, 0], [45.6, 1]], ta, C.ease);
          door.setAttribute('transform', `translate(360,0) scale(${1 - open * 0.75},1)`);
          const w = C.walk(tl * 1.2, C.clamp(1 - (tl - 1.2) / 0.3, 0, 1));
          gab.set(Object.assign({ x: C.lerp(180, 540, C.clamp(tl / 1.3, 0, 1)), y: 1560, scale: 1.0, turn: C.lerp(0.5, 0.0, C.clamp(tl / 1.3, 0, 1)), look: [0.2, -0.9], blink: C.blinkAt(ta, 62), mouth: 'flat', browWorry: 0.7, flip: false }, w));
        };
      }
      function inside(G) {
        const { L, rec, vu, dust } = S.radioRoom(G);
        const gab = C.makeChar(L.ch, CAST.gabriel);
        return (tl, ta) => {
          C.cam([[L.bg, 0.8], [L.beam, 0.85], [L.mid, 0.9], [L.ch, 1], [L.desk, 1.05], [L.fg, 0]], { x: C.lerp(60, -40, tl / 0.9), zoom: 1.05, fy: 1000 });
          dust(ta); vu.set(-50);
          gab.set({ x: 560, y: 1500, scale: 1.25, turn: C.key([[0, -0.6], [0.9, 0.5]], tl, C.ease), look: [C.key([[0, -0.9], [0.9, 0.9]], tl, C.ease), -0.2], blink: C.blinkAt(ta, 63), mouth: 'O', mouthOpen: 0.15, browWorry: 0.5, browRaise: 0.4 });
        };
      }
      function tapeCU(G) {
        const L = S.layers(G, ['bg', 't']);
        el('rect', { x: -200, y: -200, width: 1500, height: 2400, fill: '#2a3240' }, L.bg);
        el('path', { d: 'M -100 -100 L 500 -100 L 1300 2100 L 300 2100 Z', fill: '#cfe0ff', opacity: 0.1 }, L.bg);
        const dust = S.dust(L.bg, 40, [0, 0, 1080, 1920], 21);
        // hands holding the tape
        const sk = CAST.gabriel.skin;
        const tape = S.tape(L.t, 540, 760, 1.9, '1987');
        for (const s of [-1, 1]) { const h = g(L.t, { transform: `translate(${540 + s * 380},${900})` }); el('path', O({ d: `M ${s * 40} 400 Q ${s * 60} 120 ${s * 10} 40 Q ${-s * 20} -20 ${-s * 60} 10 Q ${-s * 70} 60 ${-s * 40} 120 L ${-s * 50} 400 Z`, fill: CAST.gabriel.shirt === '#5f6e3d' ? sk : sk }), h); for (let k = 0; k < 3; k++) el('path', O({ d: C.limbPath(40, 90, 36), fill: sk, transform: `translate(${-s * 40},${20 + k * 44}) rotate(${s * 95})` }), h); }
        return (tl, ta) => {
          dust(ta);
          const z = C.lerp(0.95, 1.12, C.smooth(tl / 2.2));
          L.t.setAttribute('transform', `translate(540,800) scale(${z}) rotate(${Math.sin(ta * 1.7) * 1.2}) translate(-540,-800) translate(0,${Math.sin(ta * 2.3) * 4})`);
        };
      }
      function lookRec(G) {
        const { L, rec, vu, dust } = S.radioRoom(G);
        const gab = C.makeChar(L.ch, CAST.gabriel);
        return (tl, ta) => {
          C.cam([[L.bg, 0.8], [L.beam, 0.85], [L.mid, 0.9], [L.ch, 1], [L.desk, 1.05], [L.fg, 0]], { x: -60, y: C.lerp(120, 170, tl), zoom: C.lerp(1.35, 1.45, tl), fy: 1100 });
          dust(ta); vu.set(-50);
          const reach = C.key([[0.3, 0], [0.9, 1]], tl, C.ease);
          gab.set({ x: 600, y: 1500, scale: 1.25, turn: -0.45, look: [-0.8, 0.7], blink: C.blinkAt(ta, 64), mouth: 'flat', browWorry: 0.6, lean: -6 * reach, arms: { L: { sh: -8, el: 6 }, R: { sh: C.lerp(8, 95, reach), el: C.lerp(-6, -10, reach) } } });
        };
      }
      function pressPlay(G) {
        const L = S.layers(G, ['bg', 'r', 'h']);
        el('rect', { x: -200, y: -200, width: 1500, height: 2400, fill: '#2e2622' }, L.bg);
        el('path', { d: 'M -100 -100 L 500 -100 L 1300 2100 L 300 2100 Z', fill: '#cfe0ff', opacity: 0.08 }, L.bg);
        const rec = S.recorder(L.r, 540, 820, 1.45);
        const sk = CAST.gabriel.skin;
        const hand = g(L.h);
        el('path', O({ d: C.limbPath(150, 900, 130), fill: sk, transform: 'translate(0,-900)' }), hand);
        el('path', O({ d: 'M -75 -40 Q -90 60 -40 80 L 50 80 Q 90 50 75 -40 Z', fill: sk }), hand);
        el('path', O({ d: C.limbPath(40, 120, 34), fill: sk, transform: 'translate(-20,60)' }), hand);
        el('ellipse', { cx: -20, cy: 170, rx: 13, ry: 9, fill: '#f3d2c1', stroke: C.OUT, 'stroke-width': 2 }, hand);
        const btn = { x: 540 + (-300 + 70 + 28) * 1.45, y: 820 + 170 * 1.45 };
        return (tl, ta) => {
          const down = C.key([[PLAY - 0.6, 0], [PLAY, 1], [PLAY + 0.25, 1], [PLAY + 0.45, 0.6]], ta, C.ease);
          hand.setAttribute('transform', `translate(${btn.x + 20},${btn.y - 190 - (1 - down) * 260}) rotate(-12)`);
          rec.btns[1].setAttribute('transform', `translate(0,${ta >= PLAY ? 8 : 0})`);
          const spin = ta > PLAY ? (ta - PLAY) * 160 : 0;
          rec.A.spin.setAttribute('transform', `rotate(${spin})`); rec.B.spin.setAttribute('transform', `rotate(${spin * 1.3})`);
          L.r.setAttribute('transform', `translate(540,900) scale(${1 + tl * 0.04}) translate(-540,-900)`);
          L.h.setAttribute('transform', `translate(540,900) scale(${1 + tl * 0.04}) translate(-540,-900)`);
        };
      }
      function listen(G) {
        const { L, rec, vu, dust, onAir } = S.radioRoom(G);
        const gab = C.makeChar(L.ch, CAST.gabriel);
        return (tl, ta) => {
          const z = C.lerp(1.5, 2.7, C.ease(tl / 5.4));
          C.cam([[L.bg, 0.8], [L.beam, 0.85], [L.mid, 0.9], [L.ch, 1], [L.desk, 1.05], [L.fg, 0]], { x: 60 - tl * 6, y: 1500 - 1.05 * 430 * 1.25 - 560 + 60 / z, zoom: z, fy: 560 });
          dust(ta);
          const spin = (ta - PLAY) * 160; rec.A.spin.setAttribute('transform', `rotate(${spin})`); rec.B.spin.setAttribute('transform', `rotate(${spin * 1.3})`);
          vu.set(-40 + 30 * Math.abs(Math.sin(ta * 9)));
          onAir.setAttribute('fill', Math.sin(ta * 3) > -0.3 ? '#ff5a4a' : '#7a3a3a');
          const fear = C.key([[0, 0.2], [2.5, 0.6], [5.0, 1]], tl);
          gab.set({ x: 600, y: 1500, scale: 1.25, turn: -0.05, look: [-0.2 + 0.1 * Math.sin(ta * 0.8), 0.2], blink: C.blinkAt(ta, 65) * (1 - fear * 0.7), mouth: fear > 0.7 ? 'scared' : 'frown', mouthOpen: 0.3 * fear, browWorry: 0.6 + 0.4 * fear, wide: fear, pupil: 1 - 0.35 * fear, pale: 0.25 * fear, tilt: -2 + Math.sin(ta * 1.1) });
        };
      }
      const run = C.shots(svg, [
        { t0: 41.6, t1: 43.5, build: nightWalk },
        { t0: 43.5, t1: 45.3 + 0.5, build: radioExt },
        { t0: 45.8, t1: 46.25, build: inside },
        { t0: 46.25, t1: 48.45, build: tapeCU },
        { t0: 48.45, t1: 49.45, build: lookRec },
        { t0: 49.45, t1: 50.3, build: pressPlay },
        { t0: 50.3, t1: 99, build: listen },
      ]);
      T.finish(svg, 'radio');
      return tl => run(tl + T0);
    },
  };
})();
