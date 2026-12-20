/* CENA 1 — o mistério de 20 anos; o envelope; o bilhete (0 – 22.05 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c1 = {
    T0: 0, dur: 22.05,
    build(svg) {
      E.defs(svg);
      const JS = 0.82, FY = E.FLOOR;
      // A: the restaurant — lunch time, the envelope glowing on the counter
      function wide(G) {
        const V = E.restaurant(G, { tables: [[150, 320]] });
        const P = C.makeChar(V.L.chars, CAST.pedreiro); P.shadow.setAttribute('opacity', 0);
        const J = C.makeChar(V.L.chars, CAST.julia); E.inHand(J, 1, 'plate');
        const pl = E.plate(V.L.front, 150, FY - 228, 0.9);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(640, 1260, 1.15, 540, 900), E.aim(760, 1230, 1.6, 540, 860), C.ease(tl / 5.4))); V.update(ta, { glow: 0.6 + 0.3 * Math.sin(ta * 4) });
          P.set({ x: 150, y: FY + 12, scale: 0.84, turn: 0.1, look: [0.2, 0.4], blink: C.blinkAt(ta, 1), mouth: Math.sin(ta * 8) > 0 ? 'M' : 'smile', legs: E.SEAT, arms: { L: { sh: 30, el: 70, hand: 0 }, R: { sh: -30, el: -70 + Math.sin(ta * 8) * 10, hand: 0 } } });
          const k = C.clamp(tl / 3.2, 0, 1), x = C.lerp(1250, 900, C.smooth(k));
          J.set(Object.assign({}, C.walk(tl * 1.8, k < 1 ? 1 : 0), { x, y: FY + 20, scale: JS, turn: -0.4, look: [-0.5, 0], blink: C.blinkAt(ta, 2), mouth: 'smile', arms: { L: { sh: -60, el: -40, hand: 40 }, R: { sh: 10, el: 10, hand: 0 } } }));
          pl.setAttribute('opacity', 1);
        };
      }
      // B: twenty years of fridays
      function years(G) {
        const V = E.restaurant(G, {});
        const yr = S.text(G, 540, 1600, '2006', 150, '#ffe27a');
        return (tl, ta) => {
          V.cam(E.aim(E.ENV[0], E.ENV[1] - 20, 3.4 + tl * 0.1, 540, 760));
          const k = C.clamp((ta - 6.4) / 1.4, 0, 1), y = Math.round(2006 + 20 * C.ease(k));
          yr.textContent = String(y);
          const blink = (y % 2 === 0) || k >= 1 ? 1 : 0.15;
          V.update(ta, { glow: 0.8, env: blink });
          yr.setAttribute('transform', `translate(540,1600) scale(${1 + (k >= 1 ? C.easeOut(C.clamp((ta - 7.8) / 0.25, 0, 1)) * 0.15 : 0)}) translate(-540,-1600)`);
        };
      }
      // C: nobody ever found out who
      function who(G) {
        const V = E.restaurant(G, {});
        const J = C.makeChar(V.L.chars, CAST.julia);
        return (tl, ta) => {
          V.cam(E.aim(500, FY + 20 - 402 * JS, 2.5, 540, 820)); V.update(ta, { glow: 0.5 });
          const lk = Math.sin(ta * 2.6);
          const shrug = C.smooth((ta - 9.6) / 0.3) * (1 - C.smooth((ta - 10.6) / 0.3));
          J.set({ x: 500, y: FY + 20, scale: JS, turn: lk * 0.3, look: [lk * 0.9, 0], blink: C.blinkAt(ta, 3), mouth: shrug > 0.5 ? 'flat' : 'neutral', squint: 0.5 * (1 - shrug), browRaise: shrug, browAngry: 0.3 * (1 - shrug),
            arms: shrug > 0.1 ? { L: { sh: -40 * shrug, el: -90 * shrug, hand: 0 }, R: { sh: 40 * shrug, el: 90 * shrug, hand: 0 } } : { L: { sh: -8, el: -10, hand: 0 }, R: { sh: 8, el: 10, hand: 0 } } });
        };
      }
      // D: before opening — the envelope is already there
      function find(G) {
        const V = E.restaurant(G, {});
        const J = C.makeChar(V.L.chars, CAST.julia); const held = E.inHand(J, 1, 'envelope', 1.0);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(620, 1180, 1.6, 540, 820), E.aim(700, 1210, 2.1, 540, 820), C.ease(tl / 6))); 
          const k = C.clamp(tl / 1.8, 0, 1), x = C.lerp(200, 600, C.smooth(k));
          const take = ta > 13.9;
          V.update(ta, { glow: take ? 0 : 0.7, env: take ? 0 : 1 });
          held.show(take ? 1 : 0);
          const reach = C.smooth((ta - 13.2) / 0.4);
          J.set(Object.assign({}, C.walk(tl * 1.8, k < 1 ? 1 : 0), { x, y: FY + 20, scale: JS, turn: take ? 0.1 : 0.4, look: take ? [0.2, 0.5] : [0.7, 0.2], blink: C.blinkAt(ta, 4), mouth: ta > 14.6 ? 'wow' : 'smile', mouthOpen: 0.3, browRaise: 0.6, wide: ta > 14.6 ? 0.3 : 0,
            arms: take ? { L: { sh: 30, el: 100, hand: -30 }, R: { sh: -30, el: -80, hand: 0 } } : { L: k >= 1 ? E.reach(J, 1, (E.ENV[0] - x) / JS, (E.ENV[1] - 30 - FY - 20) / JS * reach + (1 - reach) * -150) : { sh: -10, el: -20, hand: 0 }, R: { sh: 10, el: 20, hand: 0 } } }));
        };
      }
      // E: the note
      function note(G) {
        const N = E.noteInsert(G);
        return (tl) => N.set(tl, 1.35 + tl * 0.02);
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 5.4, build: wide },
        { t0: 5.4, t1: 8.05, build: years },
        { t0: 8.05, t1: 11.1, build: who },
        { t0: 11.1, t1: 17.0, build: find },
        { t0: 17.0, t1: 99, build: note },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + this.T0);
    },
  };
})();
