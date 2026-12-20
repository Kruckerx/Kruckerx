/* CENA 2 — quem recebe o almoço; os suspeitos; o seu Raimundo na praça (22.05 – 46.7 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c2 = {
    T0: 22.05, dur: 24.65,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR, JS = 0.82;
      const seat = (Rr, x, s, st) => Rr.set(Object.assign({ x, y: FY + 12, scale: s, legs: E.SEAT }, st));
      // F: a builder, a mother with three kids, an old man counting coins
      function tables(G) {
        const V = E.restaurant(G, { tables: [[0, 320], [560, 420], [1120, 320]] });
        const P = C.makeChar(V.L.chars, CAST.pedreiro), M = C.makeChar(V.L.chars, CAST.mae), K = [1, 2, 3].map(i => C.makeChar(V.L.chars, CAST['filho' + i])), Sn = C.makeChar(V.L.chars, CAST.senhor);
        [P, M, Sn, ...K].forEach(r => r.shadow.setAttribute('opacity', 0));
        const plates = [[0, 23.4], [480, 24.9], [640, 25.1], [1120, 26.4]].map(([x, t]) => ({ G: E.plate(V.L.front, x, FY - 220, 0.9), t }));
        const coins = g(V.L.front); for (let i = 0; i < 5; i++) el('ellipse', O({ cx: 1060 + i * 26, cy: FY - 226, rx: 12, ry: 5, fill: '#e9c46a', 'stroke-width': 2 }), coins);
        return (tl, ta) => {
          const k1 = C.ease((ta - 24.1) / 0.7), k2 = C.ease((ta - 25.9) / 0.7);
          const x = C.lerp(C.lerp(0, 560, k1), 1120, k2);
          V.cam(E.aim(x, 1240, 1.7, 540, 860)); V.update(ta, { glow: 0.4 });
          plates.forEach(p => p.G.setAttribute('opacity', C.smooth((ta - p.t) / 0.2)));
          seat(P, 0, 0.84, { turn: 0.1, look: [0, 0.4], blink: C.blinkAt(ta, 11), mouth: ta > 23.5 ? 'bigsmile' : 'flat', sleepy: 0.4, browWorry: 0.4, arms: { L: { sh: 30, el: 70, hand: 0 }, R: { sh: -30, el: -70, hand: 0 } } });
          seat(M, 560, 0.82, { turn: 0, look: [0.2, 0.3], blink: C.blinkAt(ta, 12), mouth: ta > 25 ? 'bigsmile' : 'smile', arms: { L: { sh: -40, el: -30, hand: 0 }, R: { sh: 40, el: 30, hand: 0 } } });
          [[420, 0.8], [700, 0.8], [800, 0.8]].forEach(([kx, s], i) => K[i].set({ x: kx, y: FY - 70, scale: s, legs: E.SEAT, turn: i ? -0.3 : 0.3, look: [i ? -0.4 : 0.4, 0.3], blink: C.blinkAt(ta, 13 + i), mouth: ta > 25 ? 'wow' : 'smile', mouthOpen: 0.4, browRaise: 0.6 }));
          const cnt = Math.floor(ta * 3) % 2;
          seat(Sn, 1120, 0.82, { turn: 0, look: [-0.2, 0.7], blink: C.blinkAt(ta, 16), mouth: 'flat', browWorry: 0.6, arms: { L: { sh: 25 + cnt * 8, el: 60, hand: 0 }, R: { sh: -30, el: -60 - cnt * 8, hand: 0 } } });
        };
      }
      // G: "Quem pagou?"
      function ask(G) {
        const V = E.restaurant(G, { tables: [[400, 320]] });
        const Sn = C.makeChar(V.L.chars, CAST.senhor), J = C.makeChar(V.L.chars, CAST.julia); Sn.shadow.setAttribute('opacity', 0);
        E.plate(V.L.front, 400, FY - 222, 0.9);
        return (tl, ta) => {
          V.cam(E.aim(520, 1220, 2.0, 540, 860)); V.update(ta, { env: 0 });
          const q = ta > 30.9 && ta < 32.2;
          Sn.set({ x: 400, y: FY + 12, scale: 0.82, legs: E.SEAT, turn: 0.35, look: [0.6, -0.3], blink: C.blinkAt(ta, 17), mouth: q ? 'open' : 'smile', mouthOpen: 0.6 * Math.abs(Math.sin(ta * 9)), browRaise: 0.8, arms: { L: { sh: -50, el: -40, hand: 0 }, R: { sh: -30, el: -60, hand: 0 } } });
          const shrug = C.smooth((ta - 31.6) / 0.3);
          J.set({ x: 700, y: FY + 20, scale: JS, turn: -0.35, look: [-0.6, 0.2], blink: C.blinkAt(ta, 18), mouth: 'bigsmile', squint: 0.3, browRaise: 0.5 * shrug, arms: { L: { sh: -40 * shrug, el: -90 * shrug, hand: 0 }, R: { sh: 40 * shrug, el: 90 * shrug, hand: 0 } } });
        };
      }
      // H: the suspects board
      function board(G) {
        const B = E.board(G);
        const W = g(G); const J = C.makeChar(W, CAST.julia); E.inHand(J, 1, 'magnifier', 1.3);
        return (tl, ta) => {
          const pop = [35.4, 37.4, 38.6];
          B.photos.forEach((p, i) => { const k = C.easeOut(C.clamp((ta - pop[i]) / 0.3, 0, 1)); p.setAttribute('opacity', k); p.style.transform = ''; });
          B.str.setAttribute('opacity', C.smooth((ta - 38.6) / 0.3));
          const sx = Math.sin(ta * 2.2);
          J.set({ x: 540 + sx * 40, y: 2420, scale: 1.7, turn: sx * 0.2, look: [sx * 0.6, -0.6], blink: C.blinkAt(ta, 19), mouth: 'flat', squint: 0.6, browAngry: 0.6, arms: { L: { sh: -100, el: -150, hand: 40 }, R: { sh: 10, el: 10, hand: 0 } } });
        };
      }
      // I: seu Raimundo, the shoeshiner, lunching on bread and coffee
      function square(G) {
        const V = E.square(G);
        const Ra = C.makeChar(V.L.chars, CAST.raimundo); Ra.shadow.setAttribute('opacity', 0); E.inHand(Ra, 1, 'cup'); E.inHand(Ra, -1, 'bread');
        const RX = 890;
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(800, 1250, 1.2, 540, 820), E.aim(RX - 60, E.GY - 300, 2.0, 540, 820), C.ease((ta - 39.6) / 2.4)));
          const bite = Math.sin(ta * 2.4) > 0.6, wave = ta > 41.0 && ta < 42.6;
          Ra.set({ x: RX, y: E.GY + 10, scale: 0.84, legs: E.SEAT, turn: -0.15, look: [-0.3, 0.1], blink: C.blinkAt(ta, 20), mouth: bite ? 'M' : 'bigsmile', squint: 0.4, browRaise: 0.4, tilt: Math.sin(ta) * 2,
            arms: { L: { sh: 40, el: 60, hand: -40 }, R: wave ? { sh: 150 + Math.sin(ta * 14) * 15, el: 20, hand: 0 } : bite ? { sh: -20, el: -135, hand: 20 } : { sh: -20, el: -60, hand: 0 } } });
        };
      }
      const run = C.shots(svg, [
        { t0: 22.05, t1: 28.15, build: tables },
        { t0: 28.15, t1: 32.9, build: ask },
        { t0: 32.9, t1: 38.85, build: board },
        { t0: 38.85, t1: 99, build: square },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + this.T0);
    },
  };
})();
