/* CENA 4 — a ceia na casa do seu Tião, o obrigado da dona Lurdes, o convite a mais, cartela (55.529 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c4 = {
    T0: 55.529, dur: window.TIMING.total - 55.529,
    build(svg) {
      E.defs(svg);
      const FEET = 1350;
      // a small Santa hat that follows the dog's head
      const hat = parent => { const H = g(parent); el('path', O({ d: 'M -34 0 Q -10 -70 36 -64 Q 20 -40 30 0 Z', fill: '#c0392b' }), H); el('rect', O({ x: -40, y: -8, width: 78, height: 18, rx: 9, fill: '#fbf6ea' }), H); el('circle', O({ cx: 38, cy: -64, r: 11, fill: '#fbf6ea' }), H); return H; };
      const hatOn = (H, x, y, s, flip, tilt) => { const f = flip ? -1 : 1; H.setAttribute('transform', `translate(${x + f * 70 * s},${y - 196 * s}) scale(${f * s},${s}) rotate(${(tilt || 0) - 8})`); };
      // R: the Christmas dinner — everyone behind the table
      function dinner(G, mode) {
        const V = E.dining(G);
        const people = [
          [CAST.town[6], 60, 0.7, 0.4], [CAST.town[0], 210, 0.78, 0.35], [CAST.tiao, 380, 0.84, 0.25], [CAST.lurdes, 660, 0.78, -0.25], [CAST.town[4], 950, 0.76, -0.35],
        ].map(([spec, x, s, turn], j) => ({ R: C.makeChar(V.L.chars, spec), x, s, turn, j, lu: spec === CAST.lurdes, ti: spec === CAST.tiao }));
        // Pipoca with his front paws on the table, between Lurdes and the end of the table
        const D = R.dog(V.L.chars, { collar: '#c0392b' }), H = hat(V.L.chars);
        return (tl, ta) => {
          if (mode === 'r') V.cam(E.mixCam(E.aim(540, 1180, 1.0, 540, 1000), E.aim(560, 1150, 1.2, 540, 1000), C.ease((ta - 55.53) / 5.3)));
          else V.cam(E.aim(760, 1040, 1.95 + tl * 0.04, 540, 760));
          V.update(ta);
          const ws = S.words('l02');
          people.forEach(P => {
            const talk = P.lu && mode === 's' ? C.talk(ws, ta) : null;
            const laugh = Math.sin(ta * 2.3 + P.j * 1.4);
            P.R.set(Object.assign({ x: P.x, y: FEET, scale: P.s, turn: P.lu && mode === 's' ? 0.35 : P.turn, look: P.lu && mode === 's' ? [0.8, 0.3] : [P.turn > 0 ? 0.5 : -0.5, 0], blink: C.blinkAt(ta, 120 + P.j),
              mouth: 'bigsmile', squint: P.lu && mode === 's' ? 0.3 : 0.15, browRaise: 0.4, nod: laugh * 3, tilt: laugh * 3,
              arms: P.lu && mode === 's' ? { L: { sh: -40 + Math.sin(ta * 3) * 8, el: -70, hand: 0 } } : (P.j === 1 || P.j === 4 ? { [P.j === 1 ? 'L' : 'R']: { sh: (P.j === 1 ? -1 : 1) * (150 + Math.sin(ta * 4) * 10), el: (P.j === 1 ? -1 : 1) * 20, hand: 0 } } : undefined) }, talk || {}));
          });
          const dx = 850, dy = 1318, flip = true, tilt = Math.sin(ta * 2) * 6 - 18;
          D.set({ x: dx, y: dy, scale: 0.72, flip, run: 0, t: ta, wag: true, mouth: 0.4, tongue: true, earUp: 0.6, tilt, rot: -14, blink: C.blinkAt(ta, 130) > 0.5 ? 1 : 0 });
          hatOn(H, dx, dy, 0.72, flip, -14);
        };
      }
      // T: next Christmas — Pipoca trots through the village with an extra invitation; crane up to the stars
      function nextYear(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' }), H = hat(V.L.chars), env = E.envelope(V.L.chars);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          const x = -1000 + (ta - 64.455) * 210;
          const up = C.ease((ta - 67.0) / 2.6);
          V.cam(E.mixCam(E.aim(x + 60, E.FY - 110, 1.9, 540, 1050), E.aim(x + 250, 760, 0.75, 540, 1150), up));
          V.update(ta, { night: 0.75, snow: 0.5, fog: 0 });
          const ph = ta * 2.6, s = 0.55;
          D.set({ x, y: E.FY + 10, scale: s, flip: false, run: 0.8, phase: ph, t: ta, wag: true, earUp: 0.5, bag: 1, mouth: 0.1, blink: C.blinkAt(ta, 140) > 0.5 ? 1 : 0 });
          hatOn(H, x, E.FY + 10 - Math.abs(Math.cos(ph * Math.PI * 2)) * 14 * 0.8 * s, s, false, 0);
          env.setAttribute('transform', `translate(${x + 150 * s},${E.FY + 10 - 128 * s - Math.abs(Math.cos(ph * Math.PI * 2)) * 11 * s}) rotate(-8) scale(${s * 0.9})`);
          fade.setAttribute('opacity', C.smooth((ta - 69.85) / 0.6));
        };
      }
      function card(G) {
        const K = E.card(G, ['O CACHORRO QUE', 'ENTREGAVA CARTAS']);
        const H = hat(G);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.snow(ta, 0.6);
          const s = 1.5, dx = 470, dy = 860 + Math.sin(tl * 3) * 4;
          K.dog.set({ x: dx, y: dy, scale: s, run: 0, t: ta, wag: true, mouth: 0.4, tongue: true, earUp: 0.5, tilt: Math.sin(tl * 1.6) * 6, blink: C.blinkAt(ta, 150) > 0.5 ? 1 : 0, bag: 1 });
          hatOn(H, dx, dy, s, false, Math.sin(tl * 1.6) * 6);
          const e = C.easeOut(C.clamp(tl / 0.8, 0, 1));
          K.env.setAttribute('transform', `translate(${C.lerp(900, 760, e)},${C.lerp(380, 560, e) + Math.sin(tl * 2) * 10}) rotate(${C.lerp(30, -10, e)}) scale(2)`);
          K.ts.forEach((t, i) => { const k = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', k); t.setAttribute('transform', `translate(0,${(1 - k) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 55.529, t1: 60.886, build: G => dinner(G, 'r') },
        { t0: 60.886, t1: 64.455, build: G => dinner(G, 's') },
        { t0: 64.455, t1: window.TIMING.black, build: nextYear },
        { t0: window.TIMING.black, t1: 99, build: card },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
