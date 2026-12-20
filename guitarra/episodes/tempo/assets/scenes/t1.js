/* CENA 1 — a Lia, o presente da avó, o caderno, a primeira neve (0 – 19.494 s) */
(function () {
  const C = window.Cartoon, T = C.Town, W = C.Serra, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.t1 = {
    T0: 0, dur: 19.494,
    build(svg) {
      E.defs(svg);
      const giftBox = (p) => { const b = g(p); el('rect', O({ x: -60, y: -50, width: 120, height: 100, rx: 8, fill: '#e07a5f' }), b); el('rect', { x: -12, y: -50, width: 24, height: 100, fill: '#f9dc5c' }, b); el('path', O({ d: 'M 0 -50 q -40 -40 -50 -10 q 10 16 50 10 q 40 6 50 -10 q -10 -30 -50 10 z', fill: '#f9dc5c', 'stroke-width': 3 }), b); return b; };
      // A: the village on the mountain → Lia and Grandma at the door, the gift
      function intro(G) {
        const V = E.valley(G);
        const A = C.makeChar(V.L.chars, CAST.avo), Li = C.makeChar(V.L.chars, CAST.lia);
        const box = giftBox(V.L.chars);
        return (tl, ta) => {
          const k = C.ease((ta - 2.4) / 2.2);
          V.cam(E.mixCam(E.aim(760, 1300, 0.6, 540, 1250), E.aim(470, 1270, 2.3, 540, 900), k));
          V.update(ta, { cloud: 0.35 });
          const give = C.smooth((ta - 4.7) / 0.5), jump = C.smooth((ta - 5.35) / 0.2) * (1 - C.smooth((ta - 6.0) / 0.3));
          const ax = 560, ly = A.dims.shY + 120;
          const aL = E.reach(A, 1, C.lerp(30, -60, give), ly), aR = E.reach(A, -1, C.lerp(-60, -130, give), ly);
          A.set({ x: ax, y: E.FY, scale: 0.56, turn: -0.4, look: [-0.8, 0.3], blink: C.blinkAt(ta, 3), mouth: 'smile', browRaise: 0.3, lean: 4 * give,
            arms: { L: { sh: aL.sh, el: aL.el, hand: 0 }, R: { sh: aR.sh, el: aR.el, hand: 0 } } });
          box.setAttribute('transform', `translate(${ax + C.lerp(-15, -95, give) * 0.56},${E.FY + ly * 0.56 - 20}) scale(0.62)`);
          Li.set({ x: 400, y: E.FY - jump * 40, scale: 0.52, turn: 0.4, look: [0.8, -0.2], blink: C.blinkAt(ta, 4), mouth: ta > 5.2 ? 'bigsmile' : 'smile', wide: 0.4 * give, browRaise: 0.6 * give,
            arms: jump > 0.1 ? { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } : undefined });
        };
      }
      // B: insert — the old leather notebook opens
      function notebook(G) {
        const B = W.book(G);
        return (tl, ta) => {
          G.setAttribute('transform', `translate(540,780) scale(${1.14 + tl * 0.02}) translate(-540,-840)`);
          B.set({ cover: C.ease((ta - 7.4) / 0.9), handOn: false });
        };
      }
      // C: Grandma explains the rule
      function rule(G) {
        const V = E.valley(G);
        const A = C.makeChar(V.L.chars, CAST.avo), Li = C.makeChar(V.L.chars, CAST.lia);
        return (tl, ta) => {
          V.cam(E.aim(500, 1265, 2.45 + tl * 0.03, 540, 900));
          V.update(ta, { dusk: C.lerp(0.4, 0.7, tl / 4.4), cloud: 0.4 });
          const tk = C.talk(S.words('a01'), ta), pt = C.smooth((ta - 11.5) / 0.3) * (1 - C.smooth((ta - 13.2) / 0.3));
          A.set(Object.assign({ x: 600, y: E.FY, scale: 0.56, turn: -0.35, look: [-0.8, 0.4], blink: C.blinkAt(ta, 5), mouth: 'smile', browRaise: 0.5, tilt: -4,
            arms: { L: { sh: C.lerp(-20, -125, pt), el: C.lerp(-20, -10, pt), hand: 0, fingers: pt > 0.3 ? [1, 0, 0, 0] : undefined } } }, tk || {}));
          const awe = C.smooth((ta - 11.8) / 0.4);
          Li.set({ x: 405, y: E.FY, scale: 0.52, turn: 0.4, look: [0.8, -0.6], blink: C.blinkAt(ta, 6), mouth: awe > 0.5 ? 'wow' : 'smile', mouthOpen: 0.4, wide: 0.5 * awe, browRaise: 0.6 * awe,
            arms: { L: { sh: -40, el: -70, hand: 0 }, R: { sh: 40, el: 70, hand: 0 } } });
        };
      }
      // D1: insert — she draws snowflakes at night
      function drawSnow(G) {
        const B = W.book(G);
        return (tl, ta) => {
          G.setAttribute('transform', `translate(540,780) scale(${1.16 + tl * 0.02}) translate(-540,-840)`);
          B.set({ cover: 1, draw: { snow: C.clamp((ta - 14.15) / 1.0, 0, 1) }, warm: 0.6 });
        };
      }
      // D2: morning — the whole village is white
      function snowDay(G) {
        const V = E.valley(G);
        const Li = C.makeChar(V.L.chars, CAST.lia);
        const folk = [[-120, 3, 0.55, 0.3], [1250, 1, 0.5, -0.3]].map(([x, i, s, tn], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x, s, tn, j }));
        return (tl, ta) => {
          const k = C.ease((ta - 15.25) / 4.2);
          V.cam(E.mixCam(E.aim(560, 1130, 0.85, 540, 1000), E.aim(560, 1230, 1.55, 540, 920), k));
          V.update(ta, { snow: 1, sun: [820, 260] });
          const out = C.smooth((ta - 16.3) / 0.25), run = C.clamp((ta - 16.4) / 0.9, 0, 1), x = C.lerp(E.DOOR, 590, C.easeOut(run));
          const hop = Math.abs(Math.sin((ta - 17.5) * 7)) * C.smooth((ta - 17.5) / 0.2) * 30;
          const w = C.walk((ta - 16.4) * 3, run < 1 && run > 0 ? 1 : 0);
          Li.set(Object.assign({}, w, { x, y: E.FY - hop, scale: 0.55, opacity: out, turn: run < 1 ? 0.45 : 0, look: [0, -0.5], blink: C.blinkAt(ta, 8), mouth: 'bigsmile', squint: 0.25, browRaise: 0.5,
            arms: ta > 17.4 ? { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } : w.arms }));
          folk.forEach(P => P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: P.tn, look: [0, -0.7], blink: C.blinkAt(ta, 10 + P.j), mouth: 'wow', mouthOpen: 0.5, wide: 0.5, browRaise: 0.7 }));
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 6.536, build: intro },
        { t0: 6.536, t1: 9.64, build: notebook },
        { t0: 9.64, t1: 14.105, build: rule },
        { t0: 14.105, t1: 15.25, build: drawSnow },
        { t0: 15.25, t1: 99, build: snowDay },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
