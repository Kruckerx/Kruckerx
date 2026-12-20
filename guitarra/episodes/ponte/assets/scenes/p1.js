/* CENA 1 — o rio, a ponte que aparece com a chuva, o medo da cidade (0 – 15.31 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP;
  S.p1 = {
    T0: 0, dur: 15.31,
    build(svg) {
      T.defs(svg);
      // A: wide establishing, rain makes the bridge appear, then it fades
      function wide(G) {
        const W = E.river(G);
        // a tiny townsperson watching from the left bank
        const p = C.makeChar(W.L.chars, CAST.town[2]);
        return (tl, ta) => {
          const k = C.ease(tl / 11.5);
          W.cam({ x: 300 + 40 * k, y: 300 - 60 * k, zoom: C.lerp(0.5, 0.58, k), fx: 540, fy: 960 });
          const fl = Math.max(C.clamp(1 - Math.abs(ta - 5.95) / 0.08, 0, 1), 0.6 * C.clamp(1 - Math.abs(ta - 6.2) / 0.06, 0, 1));
          W.update(ta, { flash: fl * 0.7 });
          p.set({ x: 120, y: E.BANK, scale: 0.42, turn: 0.4, look: [0.8, 0], blink: C.blinkAt(ta, 3), mouth: ta > 7.6 && ta < 10 ? 'O' : 'smile', mouthOpen: 0.4, browRaise: ta > 7.6 ? 0.7 : 0 });
        };
      }
      // B: townsfolk with umbrellas on the bank, stepping back from the bridge
      function folk(G) {
        const W = E.river(G);
        const ppl = [[-330, 3, 0.5], [-130, 5, 0.47], [60, 0, 0.5], [210, 6, 0.44], [-460, 1, 0.52]].map(([x, i, s], j) => ({ R: C.makeChar(W.L.chars, CAST.town[i]), U: R.umbrella(W.L.chars, E.UMBCOLS[(j * 3 + 1) % 8]), x, s, j }));
        return (tl, ta) => {
          W.cam(E.aim(60, 1080, 1.25 + tl * 0.03, 540, 980));
          W.update(ta);
          ppl.forEach(P => {
            const back = C.smooth((tl - 0.9 - P.j * 0.12) / 0.7), w = C.walk(back * 1.2, back > 0 && back < 1 ? 0.8 : 0);
            E.withUmb(P.R, P.U, Object.assign(w, { x: P.x - back * 90, y: E.BANK, scale: P.s, turn: 0.45 - back * 0.1, look: [0.8, -0.1], blink: C.blinkAt(ta, 11 + P.j), mouth: back > 0.2 ? 'scared' : 'flat', browWorry: 0.3 + 0.5 * back, wide: 0.3 * back, lean: -6 * back }), { rot: Math.sin(ta * 1.3 + P.j) * 3 });
          });
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 11.57, build: wide },
        { t0: 11.57, t1: 99, build: folk },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
