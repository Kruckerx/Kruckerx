/* CENA 1 — o celular toca às sete; a cidade grande; a primeira ligação do seu Antônio (0 – 25.574 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const SIT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  S.c1 = {
    T0: 0, dur: 25.574,
    build(svg) {
      E.defs(svg);
      const BS = 0.8, BX = 330, SEAT = E.FLOOR + 25;
      // A: the phone rings — "Número desconhecido", 19:00
      function ring(G) {
        const P = E.phoneUI(G);
        return (tl, ta) => P.set({ t: ta, ring: true, s: 0.8 + tl * 0.03, rot: -3 + tl * 0.6, time: '19:00', name: 'Número desconhecido', sub: 'chamando...', buttons: true });
      }
      // A2: Bia on the sofa staring at the phone, suspicious
      function stare(G) {
        const V = E.apartment(G);
        const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); const ph = E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          V.cam(E.aim(BX + 20, SEAT - 330, 2.1 + tl * 0.05, 540, 820)); V.update(ta, { h: 19, m: 0 });
          const sh = Math.sin(ta * 60) * 2;
          B.set({ x: BX + sh * 0.3, y: SEAT, scale: BS, turn: 0.15, look: [-0.2, 0.5], blink: C.blinkAt(ta, 3), mouth: 'flat', squint: 0.45, browWorry: 0.4, tilt: -6, legs: SIT,
            arms: { R: { sh: 40, el: 95, hand: -10 + sh }, L: { sh: -30, el: -80, hand: 0 } } });
        };
      }
      // B: arriving in the big city — empty flat, boxes, the huge window
      function arrive(G) {
        const V = E.apartment(G);
        const B = C.makeChar(V.L.chars, CAST.bia);
        const box = g(V.L.chars); el('rect', O({ x: -70, y: -60, width: 140, height: 110, fill: '#c9a06a', 'stroke-width': 4 }), box); el('path', { d: 'M -20 -60 L -20 -20 M 20 -60 L 20 -20', stroke: '#a07a46', 'stroke-width': 6 }, box);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(560, 1150, 0.95, 540, 760), E.aim(600, 1250, 1.7, 540, 820), C.ease(tl / 5.6))); V.update(ta, { h: 18, m: 40 });
          const k = C.clamp(tl / 2.6, 0, 1), x = C.lerp(-120, 560, C.smooth(k)), w = C.walk(tl * 1.8, k < 1 ? 1 : 0);
          const set = tl > 3.4 ? C.smooth((tl - 3.4) / 0.5) : 0;
          const st = Object.assign({}, w, { x, y: E.FLOOR + 40, scale: 0.86, turn: C.lerp(0.5, -0.2, set), look: [C.lerp(0.6, 0.5, set), -0.5], blink: C.blinkAt(ta, 5), mouth: set > 0.5 ? 'flat' : 'neutral', browWorry: 0.6 * set, browRaise: 0.4 * (1 - set),
            arms: { L: { sh: C.lerp(-30, -10, set), el: -60, hand: 0 }, R: { sh: C.lerp(30, 10, set), el: 60, hand: 0 } } });
          B.set(st);
          box.setAttribute('transform', `translate(${x + 4},${E.FLOOR + 40 - 250 * 0.86 + 80 * set + (st.bob || 0)}) scale(0.86)`);
          box.setAttribute('opacity', 1 - C.smooth((tl - 3.6) / 0.3));
        };
      }
      // C: split screen — seu Antônio on his old landline / Bia on the sofa
      function call(G) {
        const SP = E.split(G);
        const H = E.house(SP.top); const A = C.makeChar(H.L.chars, CAST.antonio); E.handPhone(A, 1, 'handset');
        const V = E.apartment(SP.bot); const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        const wa1 = S.words('a01'), wa2 = S.words('a02'), wb = S.words('b03');
        return (tl, ta) => {
          H.cam(E.aim(600, E.FLOOR - 330, 2.0 + tl * 0.01, 540, 470)); H.update(ta, { lift: null, m: 0 });
          V.cam(E.aim(BX + 20, SEAT - 330, 2.0 + tl * 0.01, 540, 1640)); V.update(ta, { h: 19, m: 0 });
          const sad = C.smooth((ta - 21.8) / 0.5);
          A.set(Object.assign({ x: 600, y: E.FLOOR, scale: 0.8, turn: -0.25, look: [-0.3, 0.1], blink: C.blinkAt(ta, 7), mouth: sad > 0.5 ? 'frown' : 'smile', browRaise: 0.6 * (1 - sad), browWorry: sad, nod: sad * 6, tilt: 4,
            arms: { L: E.EAR(1), R: { sh: 10, el: 20, hand: 0 } } }, C.talk(wa1, ta) || C.talk(wa2, ta) || {}));
          const emb = C.smooth((ta - 18.4) / 0.4);
          B.set(Object.assign({ x: BX, y: SEAT, scale: BS, turn: 0.2, look: [0.3, 0], blink: C.blinkAt(ta, 8), mouth: ta > 21.6 ? 'frown' : 'neutral', browWorry: 0.5 * emb + 0.4 * sad, browRaise: (1 - emb) * 0.6, wide: (1 - emb) * 0.3, legs: SIT,
            arms: { R: E.EAR(-1), L: { sh: -20, el: -60, hand: 0 } } }, C.talk(wb, ta) || {}));
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 3.9, build: ring },
        { t0: 3.9, t1: 7.3, build: stare },
        { t0: 7.3, t1: 12.9, build: arrive },
        { t0: 12.9, t1: 99, build: call },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
