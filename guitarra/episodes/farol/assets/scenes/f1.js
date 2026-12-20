/* CENA 1 — a vila, o farol que acende sozinho, os pescadores, o Davi (0 – 18.83 s) */
(function () {
  const C = window.Cartoon, T = C.Town, F = C.Sea, S = window.Scenes, E = window.EP;
  S.f1 = {
    T0: 0, dur: 18.83,
    build(svg) {
      T.defs(svg); F.glowDefs(svg);
      // A: wide, dusk turning to night
      function wide(G) {
        const W = E.coast(G);
        const b = F.boat(W.L.boats); const P = C.makeChar(b.crew, CAST.pai); P.set({ x: -60, y: -90, scale: 0.5, mouth: 'smile', turn: 0.3 });
        return (tl, ta) => {
          const k = C.ease(tl / 6.2);
          W.cam(E.aim(C.lerp(420, 520, k), 1000, C.lerp(0.5, 0.56, k), 540, 1200));
          W.update(ta);
          const bb = E.bob(ta, 0); b.set({ x: 1650 + ta * 25, y: E.SHORE + 90 + bb.dy, s: 0.45, rot: bb.rot, lamp: E.nightK(ta) });
        };
      }
      // B: the lantern lights up by itself
      function lights(G) {
        const W = E.coast(G);
        return (tl, ta) => {
          W.cam(E.aim(E.LHX, E.LHTOP + 260, 1.25 + tl * 0.06, 540, 760));
          W.update(ta, { lh: { ang: 0.25 + Math.max(0, ta - 9.3) * 1.2 } });
        };
      }
      // C: the fishermen on the pier are scared
      function fishermen(G) {
        const W = E.coast(G);
        const ppl = [[330, 0, 0.6, 0.4], [460, 2, 0.58, 0.45], [590, 1, 0.53, 0.4], [730, 6, 0.6, 0.3]].map(([x, i, s, tn], j) => ({ R: C.makeChar(W.L.chars, CAST.town[i]), x, s, tn, j }));
        return (tl, ta) => {
          W.cam(E.aim(700, E.SHORE - 300, 0.9 + tl * 0.03, 470, 1000));
          W.update(ta, { lh: { ang: ta * 1.2 } });
          ppl.forEach(P => {
            const scare = C.smooth((ta - 11.5 - P.j * 0.15) / 0.4), back = C.smooth((ta - 12.9 - P.j * 0.1) / 0.6);
            const pt = P.j === 1 ? C.smooth((ta - 11.0) / 0.3) : 0;
            P.R.set({ x: P.x - back * 50, y: E.SHORE, scale: P.s, turn: P.tn, look: [0.9, -0.5], blink: C.blinkAt(ta, 20 + P.j), mouth: scare > 0.5 ? 'scared' : 'flat', wide: 0.4 * scare, browWorry: 0.7 * scare, lean: -5 * back, bob: Math.sin(ta * 20 + P.j) * 2 * scare,
              arms: pt ? { L: { sh: C.lerp(-8, -120, pt), el: -10, hand: 0, fingers: [1, 0, 0, 0] } } : undefined });
          });
        };
      }
      // D: Davi, the curious kid, decides to go
      function davi(G) {
        const W = E.coast(G); const D = C.makeChar(W.L.chars, CAST.davi);
        const torch = E.torch(W.L.chars);
        return (tl, ta) => {
          const go = C.smooth((ta - 18.0) / 0.5), x = -120 + Math.max(0, ta - 18.1) * 300;
          W.cam(E.aim(-60 + go * 60, E.SHORE - 160, 2.6, 520, 860));
          W.update(ta, { lh: { ang: ta * 1.2 } });
          const w = C.walk((ta - 18.1) * 2.4, ta > 18.1 ? 1 : 0);
          const hy = E.headY(D), arm = E.reach(D, 1, 60, D.dims.shY + 40);
          D.set(Object.assign(w, { x, y: E.SHORE - 20, scale: 0.45, turn: C.lerp(0.25, 0.45, go), look: [0.8, C.lerp(-0.6, 0, go)], blink: C.blinkAt(ta, 30), mouth: ta > 16.9 && ta < 17.5 ? 'smile' : go > 0.4 ? 'bigsmile' : 'O', mouthOpen: 0.3, browRaise: 0.6, squint: 0.25 * go, nod: 6 * go, arms: Object.assign({}, w.arms, { L: { sh: arm.sh, el: arm.el, hand: 0 } }) }));
          const hx = x + 60 * 0.45, hyw = E.SHORE - 20 + (D.dims.shY + 40) * 0.45;
          torch(hx, hyw, -15, 380, ta > 16.3 ? 1 : 0);
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 6.24, build: wide },
        { t0: 6.24, t1: 10.6, build: lights },
        { t0: 10.6, t1: 14.6, build: fishermen },
        { t0: 14.6, t1: 99, build: davi },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
