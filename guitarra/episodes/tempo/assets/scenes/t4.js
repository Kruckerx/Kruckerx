/* CENA 4 — o rio volta, a horta brota, o arco-íris, o caderno na praça, cartela (54.29 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, W = C.Serra, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.t4 = {
    T0: 54.29, dur: window.TIMING.total - 54.29,
    build(svg) {
      E.defs(svg);
      const after = ta => ({ cloud: 0.3, dusk: 0.15 });
      const sparkles = (p, n, box, seed) => { const r = C.rng(seed), ss = []; for (let i = 0; i < n; i++) ss.push({ e: el('path', { d: 'M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z', fill: '#fff', opacity: 0 }, p), x: box[0] + r() * box[2], y: box[1] + r() * box[3], ph: r() }); return (t, k) => ss.forEach(s => { const f = (t * 0.9 + s.ph) % 1; s.e.setAttribute('transform', `translate(${s.x},${s.y}) scale(${Math.sin(f * Math.PI)})`); s.e.setAttribute('opacity', k * Math.sin(f * Math.PI)); }); };
      // N1: the river runs again
      function river(G) {
        const V = E.valley(G);
        const sp = sparkles(V.L.props, 14, [2160, 1500, 300, 500], 5);
        return (tl, ta) => {
          V.cam(E.aim(2300, 1440, 1.35 + tl * 0.05, 540, 900));
          V.update(ta, Object.assign(after(ta), { level: 0.5 + 0.5 * E.ramp(ta, 54.3, 55.5), sun: [760, 300] }));
          sp(ta, E.ramp(ta, 54.8, 55.3));
        };
      }
      // N2: the garden sprouts
      function sprout(G) {
        const V = E.valley(G);
        const sp = sparkles(V.L.props, 10, [720, 1220, 420, 160], 9);
        return (tl, ta) => {
          V.cam(E.aim(920, 1300, 2.7, 540, 1150));
          V.update(ta, Object.assign(after(ta), { sun: [760, 260] }));
          sp(ta, 1);
        };
      }
      // O: rainbow over the village, everyone outside
      function rainbow(G) {
        const V = E.valley(G);
        const Li = C.makeChar(V.L.chars, CAST.lia), A = C.makeChar(V.L.chars, CAST.avo);
        const folk = [[-120, 0, 0.56], [20, 4, 0.55], [800, 6, 0.48], [1260, 3, 0.53], [1400, 1, 0.52], [-260, 7, 0.55]].map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x, s, j }));
        return (tl, ta) => {
          const k = C.ease((ta - 56.9) / 2.6);
          V.cam(E.mixCam(E.aim(500, 1290, 1.5, 540, 1050), E.aim(620, 1180, 0.66, 540, 1200), k));
          V.update(ta, Object.assign(after(ta), { sun: [920, 330] }));
          const look = C.smooth((ta - 57.3) / 0.5);
          folk.forEach(P => P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: P.x < 400 ? 0.3 : -0.3, look: [P.x < 400 ? 0.4 : -0.4, C.lerp(0, -0.9, look)], blink: C.blinkAt(ta, 90 + P.j), mouth: look > 0.5 ? 'bigsmile' : 'smile', browRaise: 0.6 * look,
            arms: P.j % 2 && look > 0.5 ? { L: { sh: -150 + Math.sin(ta * 8 + P.j) * 12, el: -20, hand: 0 } } : undefined }));
          const jump = Math.abs(Math.sin((ta - 57.6) * 6)) * C.smooth((ta - 57.6) / 0.2) * 30;
          Li.set({ x: 440, y: E.FY - jump, scale: 0.52, turn: 0, look: [0.2, -0.9], blink: C.blinkAt(ta, 96), mouth: 'bigsmile', squint: 0.25, browRaise: 0.5,
            arms: look > 0.5 ? { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } : undefined });
          A.set({ x: 600, y: E.FY, scale: 0.56, turn: -0.2, look: [-0.2, -0.9], blink: C.blinkAt(ta, 97), mouth: 'bigsmile', browRaise: 0.4,
            arms: { R: { sh: 30, el: 80, hand: 0 } } });
        };
      }
      // P/Q: the notebook lives in the square; the village decides together
      const SX = -470, BX = -760;
      function square(G, mode) {
        const V = E.valley(G);
        E.stand(V.L.props, SX, E.FY);
        const B = E.board(V.L.props, BX, E.FY);
        const Li = C.makeChar(V.L.chars, CAST.lia), A = C.makeChar(V.L.chars, CAST.avo);
        const folk = [[-110, 0, 0.56], [10, 4, 0.55], [130, 6, 0.48], [250, 3, 0.53], [370, 5, 0.56]].map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x, s, j }));
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          if (mode === 'p') V.cam(E.aim(C.lerp(-420, -380, tl / 2.5), 1255, 1.9, 540, 940));
          else {
            const a = E.aim(-300, 1220, 1.05, 540, 1000), b = E.aim(-200, 700, 0.6, 540, 1250);
            V.cam(E.mixCam(a, b, C.ease((ta - 64.9) / 2.2)));
          }
          V.update(ta, Object.assign(after(ta), { sun: [920, 330], rainbow: 1 }));
          const vote = C.smooth((ta - 63.45) / 0.35);
          B.set(E.ramp(ta, 63.6, 64.9));
          folk.forEach(P => P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: -0.35, look: [-0.8, -0.2], blink: C.blinkAt(ta, 100 + P.j), mouth: 'bigsmile', browRaise: 0.4,
            arms: vote > 0.1 && P.j !== 2 ? { R: { sh: C.lerp(10, 160, vote), el: 10, hand: 0 } } : undefined }));
          Li.set({ x: SX + 120, y: E.FY, scale: 0.52, turn: mode === 'p' ? -0.2 : 0.3, look: mode === 'p' ? [-0.4, -0.3] : [0.6, -0.1], blink: C.blinkAt(ta, 106), mouth: 'bigsmile', squint: 0.2, browRaise: 0.4,
            arms: mode === 'p' ? { R: { sh: -40, el: -30, hand: 0 } } : (vote > 0.1 ? { R: { sh: C.lerp(10, 160, vote), el: 10, hand: 0 } } : undefined) });
          A.set({ x: SX + 250, y: E.FY, scale: 0.56, turn: 0.1, look: [0.3, -0.2], blink: C.blinkAt(ta, 107), mouth: 'smile', browRaise: 0.3,
            arms: vote > 0.1 && mode !== 'p' ? { L: { sh: C.lerp(-10, -160, vote), el: -10, hand: 0 } } : undefined });
          fade.setAttribute('opacity', mode === 'p' ? 0 : C.smooth((ta - 66.45) / 0.6));
        };
      }
      function card(G) {
        const K = E.card(G, ['A MENINA QUE', 'DESENHAVA O TEMPO']);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.rb.forEach((a, i) => a.setAttribute('stroke-dashoffset', 1 - C.clamp(tl / 1.1 - i * 0.05, 0, 1)));
          K.sunG.setAttribute('transform', `translate(260,560) scale(${1 + Math.sin(tl * 2) * 0.04})`);
          K.cl.setAttribute('transform', `translate(${800 + Math.sin(tl * 0.8) * 20},600) scale(1.1)`);
          K.ts.forEach((t, i) => { const e = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', e); t.setAttribute('transform', `translate(0,${(1 - e) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 54.29, t1: 55.9, build: river },
        { t0: 55.9, t1: 56.69, build: sprout },
        { t0: 56.69, t1: 60.503, build: rainbow },
        { t0: 60.503, t1: 63.0, build: G => square(G, 'p') },
        { t0: 63.0, t1: window.TIMING.black, build: G => square(G, 'q') },
        { t0: window.TIMING.black, t1: 99, build: card },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
