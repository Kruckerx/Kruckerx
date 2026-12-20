/* CENA 1 — o bairro onde nunca nevava, a primeira neve, o Floco e a promessa (0 – 16.073 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c1 = {
    T0: 0, dur: 16.073,
    build(svg) {
      E.defs(svg);
      const SC = 0.58, DX = E.FLOCO - 190;
      const snowState = ta => { const k = C.smooth((ta - 3.0) / 1.6); return { snowSky: k, sun: 1 - k, snow: C.smooth((ta - 3.6) / 1.2) * 0.8, cover: C.smooth((ta - 4.4) / 2.0), heat: 0.35 * (1 - k) }; };
      // A: the hot summer street… then it snows
      function first(G) {
        const V = E.street(G);
        const D = C.makeChar(V.L.chars, CAST.davi);
        const folk = [[2, 60, 0.55, 0.3], [5, 1150, 0.56, -0.3], [3, 260, 0.5, 0.2]].map(([ci, x, s, turn], j) => ({ R: C.makeChar(V.L.chars, CAST.town[ci]), x, s, turn, j }));
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(450, 560, 0.75, 540, 760), E.aim(500, 1240, 0.78, 540, 1100), C.ease((ta - 2.6) / 3.2)));
          V.update(ta, snowState(ta));
          const wow = C.smooth((ta - 4.0) / 0.4);
          folk.forEach(P => P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: P.turn * (1 - wow), look: [P.turn * (1 - wow), C.lerp(0, -0.9, wow)], blink: C.blinkAt(ta, 5 + P.j), mouth: wow > 0.5 ? 'wow' : 'neutral', wide: wow * 0.5, browRaise: wow,
            arms: wow > 0.5 ? { L: { sh: -120, el: -30, hand: 0 }, R: { sh: 120, el: 30, hand: 0 } } : undefined }));
          // Davi bursts out of his door
          const k = C.clamp((ta - 5.6) / 1.4, 0, 1), x = C.lerp(E.door(4), DX, C.smooth(k));
          const w = C.walk(ta * 2.6, k > 0 && k < 1 ? 1 : 0);
          D.set(Object.assign({}, w, { x, y: E.FY, scale: SC, opacity: C.smooth((ta - 5.5) / 0.2), turn: 0.4, look: [0.3, -0.5], blink: C.blinkAt(ta, 9), mouth: 'bigsmile', browRaise: 0.7, wide: 0.3,
            arms: { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } }));
        };
      }
      // B: building the most beautiful snowman in the world
      function build(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), D = C.makeChar(V.L.chars, CAST.davi);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(E.FLOCO - 90, 1290, 1.45, 540, 1000), E.aim(E.FLOCO - 90, 1260, 1.7, 540, 900), C.ease(tl / 4.6)));
          V.update(ta, { snowSky: 1, sun: 0, snow: 0.5, cover: 1 });
          const stage = C.clamp((ta - 7.5) / 3.3 * 5, 0, 5);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage, t: ta, look: [-0.5, 0], mood: 1 });
          const push = Math.sin(ta * 9);
          D.set({ x: DX + push * 6, y: E.FY, scale: SC, turn: 0.45, look: [0.6, stage < 3 ? 0.2 : -0.5], blink: C.blinkAt(ta, 11), mouth: 'bigsmile', squint: 0.2, browRaise: 0.4, lean: 6,
            arms: stage < 5 ? { L: { sh: -60 + push * 15, el: -40, hand: 0 }, R: { sh: -20 + push * 15, el: -50, hand: 0 } } : { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } });
        };
      }
      // C: "Seu nome é Floco! … Prometo!" — the note tucked in the scarf
      function promise(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), D = C.makeChar(V.L.chars, CAST.davi);
        const ws = S.words('d01');
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO - 90, 1234, 2.25 + tl * 0.03, 540, 850));
          V.update(ta, { snowSky: 1, sun: 0, snow: 0.35, cover: 1 });
          const tuck = C.smooth((ta - 14.2) / 0.4), hug = C.smooth((ta - 14.9) / 0.4);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, look: [-0.7, 0.1], mood: 1, note: tuck, blink: C.blinkAt(ta, 3) > 0.5 });
          const reach = tuck * (1 - hug);
          D.set(Object.assign({ x: DX + 70 * hug, y: E.FY, scale: SC, turn: 0.4, look: [0.7, -0.3], blink: C.blinkAt(ta, 12), mouth: 'bigsmile', squint: 0.2, browRaise: 0.5, nod: ta > 14.3 && ta < 14.9 ? 8 : 0, lean: 4 * hug,
            arms: hug > 0.1 ? { L: { sh: C.lerp(-20, -80, hug), el: -70, hand: 0 }, R: { sh: C.lerp(20, -30, hug), el: -60, hand: 0 } } : (reach > 0.1 ? { L: { sh: -70, el: -30, hand: 0 } } : { L: { sh: -20, el: -40 + Math.sin(ta * 5) * 15, hand: 0 } }) }, C.talk(ws, ta)));
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 7.205, build: first },
        { t0: 7.205, t1: 11.795, build: build },
        { t0: 11.795, t1: 99, build: promise },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
