/* CENA 6 — a revelação (55.6 – 78.3 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;
  const PLAY = 50.05, RAISE = 70.45;
  const NAMED = ['violeiro', 'vovo', 'menina', 'ze', 'jovem', 'senhor', 'adolescente', 'mecanico'];

  // the whole town standing in the night street, staring up
  function crowdStreet(G, o) {
    const L = S.layers(G, ['sky', 'far', 'mid', 'c0', 'c1', 'c2', 'fg']);
    const houses = S.HOUSES.map((h, i) => Object.assign({}, h, { lit: false, sign: i === 2 ? 'MERCEARIA SÃO JOSÉ' : null }));
    const base = S.street(L, { night: true, houses, seed: 9, x0: -1000, moonX: 860 });
    el('rect', { x: -2000, y: -500, width: 5000, height: 3000, fill: '#0a0a24', opacity: 0.25 }, L.far);
    const people = [];
    const rows = o.rows === 'low' ? [[L.c0, 14, base + 50, 0.55, 150], [L.c1, 12, base + 170, 0.72, 190], [L.c2, 9, base + 330, 0.92, 250]] : [[L.c0, 16, base + 40, 0.42, 118], [L.c1, 14, base + 130, 0.52, 140], [L.c2, 12, base + 240, 0.64, 170]];
    let n = 0;
    rows.forEach(([layer, count, y, sc, dx], ri) => {
      for (let i = 0; i < count; i++) {
        const spec = (ri === rows.length - 1 && i >= 2 && i - 2 < NAMED.length) ? CAST[NAMED[i - 2]] : CAST.crowd[(n++ * 7) % 24];
        const R = S.player(layer, spec, GUITARS[(i * 3 + ri) % 8]);
        const x = 540 + (i - (count - 1) / 2) * dx + (ri % 2) * dx * 0.3;
        people.push({ R, x, y, sc, seed: 100 + ri * 20 + i, ri });
      }
    });
    return { L, base, people };
  }
  function crowdPose(p, ta, ready, lookUp) {
    const pose = C.guitarPose(p.R, { mode: 'hold' });
    const A = pose.arms.L; pose.arms.L = { sh: C.lerp(A.sh, -150, ready), el: C.lerp(A.el, -40, ready), hand: C.lerp(A.hand || 0, -40, ready) };
    return Object.assign({ x: p.x, y: p.y, scale: p.sc, empty: true, pale: 0.55, wide: 0.35, mouth: 'flat', blink: 0, look: [(540 - p.x) / 1400, lookUp], turn: C.clamp((540 - p.x) / 1600, -0.4, 0.4), tilt: 0, browRaise: 0 }, pose);
  }

  S.s6 = {
    T0: 55.6, dur: 22.7,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0;

      function reels(G) {
        const L = S.layers(G, ['bg', 'r']);
        el('rect', { x: -200, y: -200, width: 1500, height: 2400, fill: '#2e2622' }, L.bg);
        el('circle', { cx: 540, cy: 760, r: 700, fill: 'url(#glowCold)', opacity: 0.25 }, L.bg);
        const rec = S.recorder(L.r, 540, 640, 1.45);
        const vu = S.vu(L.r, 540, 1110, 300);
        return (tl, ta) => {
          const spin = (ta - PLAY) * 160; rec.A.spin.setAttribute('transform', `rotate(${spin})`); rec.B.spin.setAttribute('transform', `rotate(${spin * 1.3})`);
          vu.set(-40 + 34 * Math.abs(Math.sin(ta * 9) * Math.sin(ta * 3.1)));
          L.r.setAttribute('transform', `translate(540,800) scale(${1 + tl * 0.08}) translate(-540,-800)`);
        };
      }
      function listening(G) {
        const { L, rec, vu, dust, onAir } = S.radioRoom(G);
        const gab = C.makeChar(L.ch, CAST.gabriel);
        return (tl, ta) => {
          const z = C.lerp(2.3, 3.0, C.ease(tl / 5.8));
          C.cam([[L.bg, 0.8], [L.beam, 0.85], [L.mid, 0.9], [L.ch, 1], [L.desk, 1.05], [L.fg, 0]], { x: 60, y: 1500 - 1.05 * 430 * 1.25 - 560 + 60 / z, zoom: z, fy: 560 });
          dust(ta);
          const spin = (ta - PLAY) * 160; rec.A.spin.setAttribute('transform', `rotate(${spin})`); rec.B.spin.setAttribute('transform', `rotate(${spin * 1.3})`);
          vu.set(-40 + 30 * Math.abs(Math.sin(ta * 9)));
          onAir.setAttribute('fill', '#ff5a4a');
          const verdade = C.key([[61.5, 0], [61.8, 1]], ta, C.easeOut);
          const turn = C.key([[62.5, 0], [63.1, 1]], ta, C.ease);
          gab.set({ x: 600, y: 1500, scale: 1.25, turn: C.lerp(-0.05, 0.75, turn), look: [C.lerp(-0.1, 1, turn), C.lerp(0.15, -0.2, turn)], blink: ta < 61 ? C.blinkAt(ta, 66) : 0, mouth: 'scared', mouthOpen: 0.25 + 0.3 * verdade, browWorry: 1, wide: 0.6 + 0.4 * verdade, pupil: 0.8 - 0.3 * verdade, pale: 0.25 + 0.15 * verdade, tilt: -2 + Math.sin(ta * 1.1) });
        };
      }
      // over-the-shoulder at the window: the whole town staring up
      function reveal(G) {
        const out = g(G);
        const { L, people } = crowdStreet(out, { rows: null });
        const inner = g(G);
        const wx = 90, wy = 250, ww = 900, wh = 1150;
        el('path', O({ d: `M -400 -300 H 1480 V 2300 H -400 Z M ${wx} ${wy} V ${wy + wh} H ${wx + ww} V ${wy} Z`, fill: '#2a3240', 'fill-rule': 'evenodd' }), inner);
        el('rect', O({ x: wx - 30, y: wy + wh, width: ww + 60, height: 50, fill: '#3e4a5e' }), inner);
        el('path', { d: `M ${wx} ${wy} L ${wx + 160} ${wy + 300} L ${wx + 90} ${wy + 420} L ${wx + 260} ${wy + 640} M ${wx + ww} ${wy + 200} L ${wx + ww - 200} ${wy + 380}`, stroke: '#e8eef8', 'stroke-width': 4, fill: 'none', opacity: 0.6 }, inner);
        el('path', { d: `M ${wx + ww / 2} ${wy} V ${wy + wh} M ${wx} ${wy + wh / 2} H ${wx + ww}`, stroke: '#2a3240', 'stroke-width': 26 }, inner);
        const back = C.makeBack(inner, CAST.gabriel);
        return (tl, ta) => {
          const z = C.lerp(1.0, 1.18, C.ease(tl / 4.1));
          C.cam([[L.sky, 0.1], [L.far, 0.3], [L.mid, 0.6], [L.c0, 0.7], [L.c1, 0.8], [L.c2, 0.9], [L.fg, 1]], { x: 0, y: 260, zoom: z, fy: 900 });
          inner.setAttribute('transform', `translate(540,900) scale(${C.lerp(1, 1.08, tl / 4.1)}) translate(-540,-900)`);
          // townspeople turn their heads up to him one after another, then freeze
          people.forEach((p, i) => {
            const k = C.key([[0.3 + (i % 9) * 0.12, 0], [0.6 + (i % 9) * 0.12, 1]], tl, C.ease);
            const st = crowdPose(p, ta, 0, C.lerp(0.3, -1, k));
            st.tilt = -4 * k; st.nod = -8 * k;
            p.R.set(st);
          });
          back.set({ x: 230, y: 1960, scale: 2.4, tilt: -6 + Math.sin(ta * 9) * 0.6, headX: 6, bob: 0 });
        };
      }
      function lowAngle(G, raising) {
        const GG = g(G); const base0 = 1360; const { L, people } = crowdStreet(GG, { rows: 'low' });
        return (tl, ta) => {
          const z = raising ? C.lerp(1.2, 1.3, tl / 1.4) : C.lerp(1.05, 1.25, C.ease(tl / 2.8));
          C.cam([[L.sky, 0.1], [L.far, 0.3], [L.mid, 0.6], [L.c0, 0.7], [L.c1, 0.85], [L.c2, 1], [L.fg, 1.2]], { x: raising ? 0 : C.lerp(-60, 60, tl / 2.8), y: 120, zoom: z, fy: 1400, rot: raising ? 0 : -1.5 });
          const raise = raising ? C.key([[RAISE, 0], [RAISE + 0.5, 1]], ta, C.easeOut) : 0;
          people.forEach(p => { const st = crowdPose(p, ta, raise, -0.85); st.tilt = -3; st.nod = -6; p.R.set(st); });
        };
      }
      function terrified(G) {
        const { L, dust } = S.radioRoom(G);
        el('rect', { x: -500, y: -300, width: 2100, height: 2500, fill: '#050512', opacity: 0.35 }, L.fg);
        const gab = C.makeChar(L.ch, CAST.gabriel);
        return (tl, ta) => {
          const z = C.lerp(2.4, 4.6, C.ease(tl / 4.25));
          const sh = C.shake(ta, 1.5 + tl * 0.8, 7);
          C.cam([[L.bg, 0.8], [L.beam, 0.85], [L.mid, 0.9], [L.ch, 1], [L.desk, 1.05], [L.fg, 0]], { x: 60 + sh.x * 0.3, y: 1500 - 1.05 * 430 * 1.25 - 620 + 40 / z + sh.y * 0.3, zoom: z, fy: 620 });
          dust(ta);
          const tremble = Math.sin(ta * 40) * 1.2;
          gab.set({ x: 600 + tremble, y: 1500, scale: 1.25, turn: 0, look: [Math.sin(ta * 0.9) * 0.15, -0.05], blink: 0, mouth: 'scared', mouthOpen: 0.5, browWorry: 1, wide: 1, pupil: 0.5, pale: 0.45, tilt: tremble });
        };
      }
      const black = C.overlay(svg, '#000');
      const run = C.shots(svg, [
        { t0: 55.6, t1: 57.65, build: reels },
        { t0: 57.65, t1: 63.35, build: listening },
        { t0: 63.35, t1: 67.55, build: reveal },
        { t0: 67.55, t1: 70.4, build: G => lowAngle(G, false) },
        { t0: 70.4, t1: 71.7, build: G => lowAngle(G, true) },
        { t0: 71.7, t1: 99, build: terrified },
      ]);
      const fin = T.finish(svg, 'radio');
      svg.appendChild(black);
      return tl => { const ta = tl + T0; run(ta); black.setAttribute('opacity', ta >= TIMING.black ? 1 : 0); };
    },
  };
})();
