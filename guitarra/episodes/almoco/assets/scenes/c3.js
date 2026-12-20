/* CENA 3 — a sexta sem envelope; a casinha; o caderno (46.7 – 65.6 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c3 = {
    T0: 46.7, dur: 18.9,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR, JS = 0.82, RX = 320, RY = 1474;
      // J: friday morning — the counter is empty
      function empty(G) {
        const V = E.restaurant(G, {});
        const J = C.makeChar(V.L.chars, CAST.julia);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(760, 1200, 1.7, 540, 820), E.aim(700, 1220, 2.2, 540, 820), C.ease(tl / 4.3))); V.update(ta, { env: 0 });
          const look = C.smooth((ta - 49.6) / 0.4);
          J.set({ x: 560, y: FY + 20, scale: JS, turn: C.lerp(0.4, 0.1, look), look: look ? [C.lerp(0.7, 0.1, look), C.lerp(0.4, 0, look)] : [0.7, 0.4], blink: C.blinkAt(ta, 21), mouth: look > 0.5 ? 'frown' : 'neutral', browWorry: look, wide: look * 0.3,
            arms: { L: { sh: -20 - 20 * look, el: -40 - 40 * look, hand: 0 }, R: { sh: 10, el: 20, hand: 0 } } });
        };
      }
      // K: the shoeshine stand, empty
      function stand(G) {
        const V = E.square(G);
        const leaves = g(V.L.front); for (let i = 0; i < 4; i++) el('ellipse', O({ cx: 0, cy: 0, rx: 14, ry: 8, fill: '#6a994e', 'stroke-width': 2 }), leaves);
        return (tl, ta) => {
          V.cam(E.aim(760, E.GY - 260, 1.8 + tl * 0.05, 540, 860));
          [...leaves.children].forEach((l, i) => l.setAttribute('transform', `translate(${500 + i * 160 + tl * 120},${1200 + ((tl * 160 + i * 90) % 400)}) rotate(${tl * 200 + i * 60})`));
        };
      }
      // L: his little house — Júlia comes in; he is in bed
      function house(G) {
        const V = E.house(G);
        const Ra = C.makeChar(V.L.chars, CAST.raimundo), J = C.makeChar(V.L.chars, CAST.julia); Ra.shadow.setAttribute('opacity', 0);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(560, 1150, 1.15, 540, 820), E.aim(500, 1170, 1.4, 540, 820), C.ease(tl / 3.7))); V.update(ta);
          Ra.set({ x: RX, y: RY, scale: 0.84, turn: 0.3, look: [0.5, 0], blink: C.blinkAt(ta, 22), sleepy: 0.6, mouth: 'smile', tilt: -8, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } });
          const k = C.clamp(tl / 2.0, 0, 1), x = C.lerp(1150, 760, C.smooth(k));
          J.set(Object.assign({}, C.walk(tl * 1.8, k < 1 ? 1 : 0), { x, y: FY + 20, scale: JS, turn: -0.4, look: [-0.6, 0], blink: C.blinkAt(ta, 23), mouth: 'frown', browWorry: 1, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: 25, el: 70, hand: 0 } } }));
        };
      }
      // M: twenty years of fridays, written down
      function book(G) {
        const N = E.notebook(G);
        return (tl) => N.set(tl);
      }
      // N: …and an envelope, ready
      function ready(G) {
        const V = E.house(G);
        return (tl, ta) => { V.cam(E.aim(960, E.FLOOR - 320, 3.6 + tl * 0.12, 540, 780)); V.update(ta); };
      }
      const run = C.shots(svg, [
        { t0: 46.7, t1: 51.0, build: empty },
        { t0: 51.0, t1: 54.4, build: stand },
        { t0: 54.4, t1: 58.1, build: house },
        { t0: 58.1, t1: 62.5, build: book },
        { t0: 62.5, t1: 99, build: ready },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + this.T0);
    },
  };
})();
