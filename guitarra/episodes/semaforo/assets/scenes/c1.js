/* CENA 1 — dois reais no semáforo; o gancho no hospital; o menino que estuda no sinal (0 – 25.58 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c1 = {
    T0: 0, dur: 25.58,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR;
      // A: the taxi at the red light, the boy at the window, two coins
      function coins(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorge); J.shadow.setAttribute('opacity', 0);
        const K = C.makeChar(V.L.chars, CAST.caio); E.inHand(K, 1, 'box', 1.0);
        const coin = E.inHand(J, 1, 'coin', 1.0), coinK = E.inHand(K, -1, 'coin', 1.0), candy = E.inHand(K, -1, 'candy', 0.9);
        const cs = { x: 330, y: E.ROAD, s: 1.5 };
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(520, 1150, 1.5, 540, 800), E.aim(520, 1120, 1.8, 540, 790), C.ease(tl / 3.9)));
          V.lt.set('red'); car.set(cs);
          const [wx, wy] = car.win(cs);
          const give = C.smooth((ta - 1.1) / 0.4), took = ta > 1.9;
          coin.show(took ? 0 : 1); coinK.show(took ? 1 : 0); candy.show(0);
          const H = E.headAt(J, wx - 6, wy - 8, 0.8), kx = wx + 230, ky = FY - 70;
          const mt = E.meet(J, H, K, kx, ky, 0.92, E.meetPt(wx, wy), give * (1 - C.smooth((ta - 2.2) / 0.4)), give * (1 - C.smooth((ta - 2.4) / 0.4)));
          J.set(Object.assign(H, { turn: 0.55, look: [0.7, 0.5], blink: C.blinkAt(ta, 1), mouth: 'smile', arms: { L: mt.j, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: kx, y: ky, scale: 0.92, turn: -0.4, look: [-0.6, -0.6], blink: C.blinkAt(ta, 2), mouth: took ? 'bigsmile' : 'smile', squint: took ? 0.3 : 0,
            arms: { L: { sh: 20, el: 70, hand: 0 }, R: mt.k } });
        };
      }
      // B: flash-forward — a hospital, a heart monitor, a young doctor's hand
      function teaser(G) {
        const V = E.hospital(G);
        const J = C.makeChar(V.L.chars, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const D = C.makeChar(V.L.chars2, CAST.doutor);
        const yr = S.text(G, 540, 300, '15 ANOS DEPOIS', 76, '#fbf6ea');
        return (tl, ta) => {
          const k = C.ease(C.clamp((ta - 8.4) / 2.6, 0, 1));
          V.cam(E.mixCam(E.mixCam(E.aim(900, 760, 2.6, 540, 640), E.aim(600, 1120, 1.6, 540, 860), C.ease(C.clamp((ta - 5.6) / 1.6, 0, 1))), E.aim(620, 1200, 2.1, 540, 880), k));
          V.update(ta, { rate: ta < 6.5 ? 2.2 : 0.9, alarm: ta < 6.5, bpm: ta < 6.5 ? '148' : '76' });
          const open = ta > 9.6;
          J.set(Object.assign(E.headAt(J, E.BED[0], E.BED[1], 0.84), { turn: 0.15, look: open ? [0.5, -0.2] : [0, 0], blink: open ? C.blinkAt(ta, 3) : 1, sleepy: open ? 0.2 : 1, mouth: open ? 'O' : 'flat', browRaise: open ? 0.5 : 0, tilt: -6, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          D.root.setAttribute('opacity', ta > 5.6 ? 1 : 0); D.set({ x: 1040, y: FY + 40, scale: 0.95, turn: -0.5, look: [-0.8, 0.3], blink: C.blinkAt(ta, 4), mouth: 'smile', arms: { L: { sh: 0, el: 0, hand: 0 }, R: E.reach(D, -1, (640 - 1040) / 0.95, (1300 - FY - 40) / 0.95) } });
          yr.setAttribute('opacity', C.smooth((tl - 0.1) / 0.3) * (1 - C.smooth((tl - 2.4) / 0.4)));
        };
      }
      // C: every day at six — the boy walks between the stopped cars
      function between(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car), car2 = E.taxi(V.L.cabin, V.L.car, { col: '#6fa8c7' });
        const K = C.makeChar(V.L.chars, CAST.caio); E.inHand(K, 1, 'box', 1.0);
        const clk = S.text(G, 540, 330, '18:00', 120, '#ffe27a');
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(560, 1150, 1.0, 540, 960), E.aim(480, 1170, 1.3, 540, 960), C.ease(tl / 5.3)));
          const stop = C.easeOut(C.clamp(tl / 1.2, 0, 1));
          V.lt.set(ta < 12.4 ? 'yellow' : 'red');
          car.set({ x: C.lerp(200, 620, stop), y: E.ROAD, s: 1.0, t: ta, move: stop < 1 });
          car2.set({ x: C.lerp(-480, -60, stop), y: E.ROAD, s: 1.0, t: ta, move: stop < 1 });
          const w = C.clamp((ta - 12.9) / 3.6, 0, 1);
          K.set(Object.assign({}, C.walk(tl * 1.9, w > 0 && w < 1 ? 1 : 0), { x: C.lerp(980, 280, C.smooth(w)), y: E.ROAD + 60, scale: 0.85, turn: -0.5, look: [-0.5, -0.2], blink: C.blinkAt(ta, 5), mouth: 'smile', arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: -20, el: -70, hand: 0 } } }));
          clk.setAttribute('opacity', C.smooth((tl - 0.3) / 0.3) * (1 - C.smooth((tl - 3.2) / 0.4)));
        };
      }
      // D: green light — he sits on the curb and opens a notebook
      function study(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car);
        const K = C.makeChar(V.L.chars, CAST.caio); K.shadow.setAttribute('opacity', 0);
        const nb = E.inHand(K, 1, 'nbOpen', 1.0); const box = E.candyBox(V.L.chars, 1.0);
        V.L.chars.insertBefore(box, K.root);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(760, 1300, 1.3, 540, 960), E.aim(780, 1300, 2.3, 540, 880), C.ease(C.clamp((ta - 19.5) / 4.5, 0, 1))));
          V.lt.set('green');
          car.set({ x: C.lerp(-400, 1700, C.clamp(tl / 2.6, 0, 1)), y: E.ROAD, s: 1.0, t: ta, move: true });
          const open = C.smooth((ta - 21.8) / 0.6), write = ta > 23.0;
          nb.show(open);
          box.setAttribute('transform', 'translate(650,1555)');
          K.set({ x: 760, y: FY + 40, scale: 0.9, legs: E.SEAT, turn: 0.45, look: open > 0.5 ? [0.2, 0.7] : [-0.3, 0], blink: C.blinkAt(ta, 6), mouth: write ? 'neutral' : 'smile', squint: write ? 0.3 : 0, browRaise: write ? 0 : 0.3,
            arms: { L: open > 0 ? { sh: C.lerp(10, 30, open), el: C.lerp(20, 95, open), hand: -20 } : { sh: 10, el: 20, hand: 0 }, R: write ? { sh: -30, el: -95 + Math.sin(ta * 14) * 8, hand: 0 } : { sh: -10, el: -20, hand: 0 } } });
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 3.85, build: coins },
        { t0: 3.85, t1: 11.6, build: teaser },
        { t0: 11.6, t1: 16.9, build: between },
        { t0: 16.9, t1: 99, build: study },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + this.T0);
    },
  };
})();
