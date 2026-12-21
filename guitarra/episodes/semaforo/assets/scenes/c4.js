/* CENA 4 — "Lembra de mim?"; a bala no bolso; o livro rabiscado; a vó; hoje, outro menino; cartela (72.6 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c4 = {
    T0: 72.6, dur: window.TIMING.total - 72.6,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR, BLACK = window.TIMING.black;
      const talk = (id, ta) => C.talk(S.words(id), ta) || {};
      function room(G) {
        const V = E.hospital(G);
        const J = C.makeChar(V.L.chars, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const D = C.makeChar(V.L.chars2, CAST.doutor);
        return { V, J, D };
      }
      // O: "Calma, tio… Lembra de mim? Do sinal da avenida?"
      function remember(G) {
        const { V, J, D } = room(G);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(700, 1100, 1.9, 540, 760), E.aim(720, 1110, 2.3, 540, 760), C.ease(tl / 7)));
          V.update(ta, { bpm: ta > 78.2 ? '94' : '76', rate: ta > 78.2 ? 1.4 : 0.9 });
          const rec = C.smooth((ta - 78.3) / 0.4);
          J.set(Object.assign(E.headAt(J, E.BED[0], E.BED[1], 0.84), { turn: 0.35, look: [0.8, -0.3], blink: C.blinkAt(ta, 41), sleepy: 0.3 * (1 - rec), mouth: rec > 0.5 ? 'O' : 'flat', wide: rec * 0.4, browRaise: rec * 0.8, tilt: -6, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          D.set(Object.assign({ x: 880, y: FY + 20, scale: 0.95, turn: -0.5, look: [-0.8, 0.3], blink: C.blinkAt(ta, 42), mouth: 'smile', squint: 0.2, browWorry: 0.4, tilt: -4,
            arms: { L: ta > 76.8 ? { sh: 30, el: 100, hand: 0 } : { sh: 0, el: 0, hand: 0 }, R: E.reach(D, -1, (660 - 880) / 0.95, (1300 - FY - 20) / 0.95) } }, talk('d01', ta)));
        };
      }
      // memory flash: the boy at the window, sepia
      function flash(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorge); J.shadow.setAttribute('opacity', 0);
        const K = C.makeChar(V.L.chars, CAST.caio); E.inHand(K, 1, 'box', 1.0); E.inHand(K, -1, 'nb', 1.0);
        const cs = { x: 330, y: E.ROAD, s: 1.5 }; car.set(cs); const [wx, wy] = car.win(cs);
        el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#9a6a32', opacity: 0.6, style: 'mix-blend-mode:color' }, G);
        el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#f2d3a0', opacity: 0.2 }, G);
        const wh = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#fff', opacity: 0 }, G);
        return (tl, ta) => {
          V.cam(E.aim(wx + 250, 1110, 2.4 + tl * 0.1, 540, 770)); V.lt.set('red');
          J.set(Object.assign(E.headAt(J, wx - 6, wy - 8, 0.8), { turn: 0.6, look: [0.8, 0.5], blink: 0, mouth: 'smile', arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: wx + 250, y: FY - 70, scale: 0.92, turn: -0.3, look: [-0.5, -0.6], blink: C.blinkAt(ta, 43), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: 20, el: 70, hand: 0 }, R: { sh: -30, el: -95, hand: -20 } } });
          wh.setAttribute('opacity', 1 - C.smooth(tl / 0.25));
        };
      }
      // P1: Jorge understands
      function itsHim(G) {
        const { V, J, D } = room(G);
        const tr = E.tear(V.L.fx);
        return (tl, ta) => {
          V.cam(E.aim(E.BED[0] + 20, E.BED[1], 3.0 + tl * 0.08, 540, 780)); V.update(ta, { bpm: '88' });
          const sj = Object.assign(E.headAt(J, E.BED[0], E.BED[1], 0.84), { turn: 0.35, look: [0.8, -0.3], blink: C.blinkAt(ta, 44), mouth: ta > 82.2 ? 'smile' : 'wow', wide: ta > 82.2 ? 0 : 0.4, browWorry: 0.7, browRaise: 0.4, tilt: -6, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } });
          J.set(sj); tr.set(J, sj, (ta - 81.9) / 1.4, 1);
          D.set({ x: 880, y: FY + 20, scale: 0.95, turn: -0.5, look: [-0.8, 0.3], blink: C.blinkAt(ta, 45), mouth: 'smile', arms: { L: { sh: 0, el: 0, hand: 0 }, R: E.reach(D, -1, (660 - 880) / 0.95, (1300 - FY - 20) / 0.95) } });
        };
      }
      function pocket(G) { const P = E.pocket(G); return tl => P.set(tl); }
      function book(G) { const B = E.oldBook(G); return tl => B.set(tl); }
      function grad(G) { const P = E.gradPhoto(G); return tl => P.set(tl); }
      // R: "Mas foi o senhor que me fez acreditar."
      function believe(G) {
        const { V, J, D } = room(G);
        const t1 = E.tear(V.L.fx), t2 = E.tear(V.L.fx);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(700, 1110, 2.0, 540, 760), E.aim(690, 1120, 2.4, 540, 760), C.ease(tl / 6)));
          V.update(ta, { bpm: '80' });
          const hold = C.smooth((ta - 99.0) / 0.6);
          const sj = Object.assign(E.headAt(J, E.BED[0], E.BED[1], 0.84), { turn: 0.35, look: [0.8, -0.3], blink: C.blinkAt(ta, 46), mouth: ta > 100.8 ? 'smile' : 'frown', browWorry: 1, tilt: -6, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } });
          J.set(sj); t1.set(J, sj, (ta - 98.4) / 3.0, 1);
          const sd = Object.assign({ x: 860, y: FY + 20, scale: 0.95, turn: -0.5, look: [-0.8, 0.3], blink: C.blinkAt(ta, 47), mouth: 'smile', browWorry: 0.9, tilt: -6,
            arms: { L: hold > 0 ? E.reach(D, 1, (C.lerp(860, 650, hold) - 860) / 0.95, (1290 - FY - 20) / 0.95) : { sh: 0, el: 0, hand: 0 }, R: E.reach(D, -1, (660 - 860) / 0.95, (1300 - FY - 20) / 0.95) } }, talk('d02', ta));
          D.set(sd); t2.set(D, sd, (ta - 97.0) / 3.2, -1);
        };
      }
      // S: today — the same light, another boy with an open notebook
      function today(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const K = C.makeChar(V.L.chars, CAST.outro); K.shadow.setAttribute('opacity', 0);
        const nb = E.inHand(K, 1, 'nbOpen', 1.0);
        const hj = S.text(G, 540, 600, 'HOJE', 90, '#ffe27a');
        return (tl, ta) => {
          const stop = C.easeOut(C.clamp(tl / 1.6, 0, 1));
          const cs = { x: C.lerp(-300, 330, stop), y: E.ROAD, s: 1.5, t: ta, move: stop < 1 }; car.set(cs); const [wx, wy] = car.win(cs);
          V.cam(E.mixCam(E.aim(620, 1200, 1.25, 540, 900), E.aim(780, 1290, 1.9, 540, 800), C.ease(C.clamp((ta - 106.2) / 2, 0, 1))));
          V.lt.set(ta < 103.6 ? 'yellow' : 'red');
          J.set(Object.assign(E.headAt(J, wx - 6, wy - 8, 0.8), { turn: 0.6, look: [0.9, 0.4], blink: C.blinkAt(ta, 48), mouth: 'smile', arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: 780, y: FY + 40, scale: 0.9, legs: E.SEAT, turn: 0.45, look: [0.2, 0.7], blink: C.blinkAt(ta, 49), mouth: 'neutral', squint: 0.3, arms: { L: { sh: 30, el: 95, hand: -20 }, R: { sh: -30, el: -95 + Math.sin(ta * 14) * 8, hand: 0 } } });
          hj.setAttribute('opacity', C.smooth((tl - 0.1) / 0.3) * (1 - C.smooth((tl - 2.4) / 0.4)));
        };
      }
      // T: "E eu sempre compro uma bala."
      function buy(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const K = C.makeChar(V.L.chars, CAST.outro);
        E.inHand(K, 1, 'nb', 1.0);
        const coin = E.inHand(J, 1, 'coin', 1.0), cdy = E.inHand(J, 1, 'candy', 0.9), coinK = E.inHand(K, -1, 'coin', 1.0), cdyK = E.inHand(K, -1, 'candy', 0.9);
        const cs = { x: 330, y: E.ROAD, s: 1.5 }; car.set(cs); const [wx, wy] = car.win(cs);
        return (tl, ta) => {
          const up = C.ease(C.clamp((ta - 113.0) / 1.6, 0, 1));
          V.cam(E.mixCam(E.aim(wx + 140, wy + 90, 2.0, 540, 790), E.aim(860, 900, 1.6, 540, 700), up));
          V.lt.set(ta < 113.4 ? 'red' : 'green');
          const reach = C.smooth((ta - 111.6) / 0.4) * (1 - C.smooth((ta - 112.7) / 0.35)), swap = ta > 112.3;
          coin.show(swap ? 0 : 1); cdy.show(swap ? 1 : 0); coinK.show(swap ? 1 : 0); cdyK.show(swap ? 0 : 1);
          const H = E.headAt(J, wx - 6, wy - 8, 0.8), kx = wx + 240, ky = FY - 70;
          const mt = E.meet(J, H, K, kx, ky, 0.9, E.meetPt(wx, wy), reach, reach);
          J.set(Object.assign(H, { turn: 0.55, look: [0.8, 0.5], blink: C.blinkAt(ta, 50), mouth: 'bigsmile', squint: 0.4, arms: { L: mt.j, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: kx, y: ky, scale: 0.9, turn: -0.4, look: [-0.6, -0.6], blink: C.blinkAt(ta, 51), mouth: swap ? 'bigsmile' : 'smile', squint: swap ? 0.3 : 0, arms: { L: { sh: 30, el: 95, hand: -20 }, R: mt.k } });
        };
      }
      function card(G) {
        const K = E.card(G, ['O MENINO', 'DO SEMÁFORO']);
        return (tl, ta) => {
          const k = C.clamp((ta - BLACK) / 1.4, 0, 1);
          K.ts.forEach((t, i) => { const q = C.easeOut(C.clamp((ta - BLACK - 0.3 - i * 0.35) / 0.4, 0, 1)); t.setAttribute('opacity', q); t.setAttribute('transform', `translate(540,${1180 + i * 100}) scale(${0.7 + 0.3 * q}) translate(-540,${-1180 - i * 100})`); });
          K.lt.set(k < 0.5 ? 'red' : k < 0.8 ? 'yellow' : 'green');
        };
      }
      const run = C.shots(svg, [
        { t0: 72.6, t1: 79.35, build: remember },
        { t0: 79.35, t1: 81.6, build: flash },
        { t0: 81.6, t1: 83.0, build: itsHim },
        { t0: 83.0, t1: 86.1, build: pocket },
        { t0: 86.1, t1: 92.8, build: book },
        { t0: 92.8, t1: 96.6, build: grad },
        { t0: 96.6, t1: 102.9, build: believe },
        { t0: 102.9, t1: 108.2, build: today },
        { t0: 108.2, t1: BLACK, build: buy },
        { t0: BLACK, t1: 999, build: card },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + this.T0);
    },
  };
})();
