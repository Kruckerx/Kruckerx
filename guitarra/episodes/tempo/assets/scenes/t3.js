/* CENA 3 — o pedido de desculpas, o conselho da avó, a chuva caprichada (36.528 – 54.29 s) */
(function () {
  const C = window.Cartoon, T = C.Town, W = C.Serra, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.t3 = {
    T0: 36.528, dur: 54.29 - 36.528,
    build(svg) {
      E.defs(svg);
      const FEET = 1432, SC = 0.9;
      // J: night in the kitchen — "Desculpa, vó…"
      function sorry(G) {
        const R = E.room(G);
        const Li = C.makeChar(R.L.chars, CAST.lia), A = C.makeChar(R.L.chars, CAST.avo);
        return (tl, ta) => {
          R.cam(E.aim(C.lerp(600, 640, C.ease(tl / 4)), 1120, 1.55, 540, 860));
          R.update(ta, { rain: 0 });
          const walkK = C.clamp((ta - 36.8) / 1.1, 0, 1), ax = C.lerp(1120, 820, C.easeOut(walkK));
          const w = C.walk((ta - 36.8) * 2.2, walkK < 1 && walkK > 0 ? 1 : 0);
          A.set(Object.assign({}, w, { x: ax, y: FEET, scale: SC, turn: -0.4, look: [-0.8, 0.3], blink: C.blinkAt(ta, 80), mouth: 'flat', browWorry: 0.5, tilt: -4 }));
          const tk = C.talk(S.words('d01'), ta), up = C.smooth((ta - 37.2) / 0.4);
          Li.set(Object.assign({ x: 560, y: FEET, scale: SC, turn: 0.3, look: [C.lerp(0, 0.8, up), C.lerp(0.8, -0.3, up)], blink: C.blinkAt(ta, 81), mouth: 'frown', browWorry: 0.9, nod: C.lerp(14, 2, up), tilt: 4,
            arms: { L: { sh: -20, el: -40, hand: 0 }, R: { sh: 20, el: 40, hand: 0 } } }, tk || {}));
        };
      }
      // K: "O tempo precisa de tudo um pouco… até da chuva."
      function advice(G) {
        const R = E.room(G);
        const Li = C.makeChar(R.L.chars, CAST.lia), A = C.makeChar(R.L.chars, CAST.avo);
        return (tl, ta) => {
          R.cam(E.aim(660, 1105, 1.85 + tl * 0.03, 540, 860));
          R.update(ta, { rain: 0 });
          const tk = C.talk(S.words('a02'), ta);
          // her hand rests on Lia's shoulder: Lia's shoulder world point → Grandma's local space
          const lx = 560 + (Li.dims.torsoW / 2) * SC, lyW = FEET + Li.dims.shY * SC;
          const ax = 740, h = C.smooth((ta - 40.7) / 0.5);
          const tgt = E.reach(A, -1, C.lerp(-60, (lx - ax) / SC, h), C.lerp(A.dims.shY + 120, (lyW - FEET) / SC, h));
          A.set(Object.assign({ x: ax, y: FEET, scale: SC, turn: -0.35, look: [-0.8, 0.4], blink: C.blinkAt(ta, 82), mouth: 'smile', browRaise: 0.3, tilt: -6, lean: -3,
            arms: { R: { sh: tgt.sh, el: tgt.el, hand: 0 } } }, tk || {}));
          const idea = C.smooth((ta - 43.9) / 0.4);
          Li.set({ x: 560, y: FEET, scale: SC, turn: 0.35, look: [0.8, -0.5], blink: C.blinkAt(ta, 83), mouth: idea > 0.5 ? 'bigsmile' : 'flat', browWorry: 0.6 * (1 - idea), browRaise: 0.7 * idea, wide: 0.4 * idea, nod: 8 * Math.sin(C.smooth((ta - 44.4) / 0.5) * Math.PI),
            arms: { L: { sh: -20, el: -40, hand: 0 }, R: { sh: 20, el: 40, hand: 0 } } });
        };
      }
      // L1: determined, she picks up the crayon
      function pick(G) {
        const R = E.room(G);
        const Li = C.makeChar(R.L.chars, CAST.lia);
        return (tl, ta) => {
          R.cam(E.aim(600, 1150, 2.3 + tl * 0.05, 540, 860));
          R.update(ta, { rain: 0 });
          const reach = C.smooth((ta - 46.0) / 0.4);
          const a = E.reach(Li, 1, C.lerp(40, 170, reach), C.lerp(Li.dims.shY + 120, (R.TY - 30 - FEET) / SC, reach));
          Li.set({ x: 560, y: FEET, scale: SC, turn: 0.15, look: [0.5, 0.6], blink: C.blinkAt(ta, 84), mouth: 'smile', squint: 0.35, browAngry: 0.3, lean: 6 * reach, nod: 8,
            arms: { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: 20, el: 40, hand: 0 } } });
        };
      }
      // L2: insert — fat clouds and the most careful rain
      function drawRain(G) {
        const B = W.book(G);
        const stars = [[640, 640], [900, 700], [880, 1060]].map(([x, y]) => { const s = el('path', { d: `M ${x} ${y - 30} L ${x + 8} ${y - 8} L ${x + 30} ${y} L ${x + 8} ${y + 8} L ${x} ${y + 30} L ${x - 8} ${y + 8} L ${x - 30} ${y} L ${x - 8} ${y - 8} Z`, fill: '#fff3b0', stroke: C.OUT, 'stroke-width': 3, opacity: 0 }, G); return s; });
        return (tl, ta) => {
          G.setAttribute('transform', `translate(540,780) scale(${1.16 + tl * 0.02}) translate(-540,-840)`);
          B.set({ cover: 1, draw: { clouds: C.clamp((ta - 47.15) / 1.3, 0, 1), rain: C.clamp((ta - 48.5) / 2.0, 0, 1) }, warm: 0.6 });
          stars.forEach((s, i) => { const k = C.smooth((ta - 50.5 - i * 0.12) / 0.2); s.setAttribute('opacity', k); s.setAttribute('transform', `rotate(${(ta - 50.5) * 60},${s.getAttribute('d').split(' ')[1]},${+s.getAttribute('d').split(' ')[2] + 30}) `); });
        };
      }
      // M1: rain all night over the village
      function rainNight(G) {
        const V = E.valley(G);
        return (tl, ta) => {
          V.cam(E.aim(700, 1260, 0.8 + tl * 0.03, 540, 1150));
          const fl = Math.max(0, 1 - Math.abs(ta - 51.7) / 0.08);
          V.update(ta, { night: 1, grey: 0.6, cloud: 1, dark: 1, fat: 1, rain: 1, flash: fl * 0.5, level: E.ramp(ta, 51.3, 54) * 0.5 });
        };
      }
      // M2: Lia and Grandma watch the rain at the window
      function atWindow(G) {
        const R = E.room(G);
        const Li = C.makeChar(R.L.chars, CAST.lia), A = C.makeChar(R.L.chars, CAST.avo);
        return (tl, ta) => {
          R.cam(E.aim(470, 1030, 1.6 + tl * 0.04, 540, 900));
          const fl = Math.max(0, 1 - Math.abs(ta - 53.4) / 0.08);
          R.update(ta, { rain: 1, flash: fl * 0.8 });
          Li.set({ x: 560, y: FEET, scale: SC, turn: -0.35, look: [-0.8, -0.3], blink: C.blinkAt(ta, 86), mouth: 'bigsmile', squint: 0.2, browRaise: 0.5, bob: Math.abs(Math.sin(ta * 6)) * -6,
            arms: { L: { sh: -40, el: -70, hand: 0 }, R: { sh: 40, el: 70, hand: 0 } } });
          A.set({ x: 720, y: FEET, scale: SC, turn: -0.35, look: [-0.8, -0.2], blink: C.blinkAt(ta, 87), mouth: 'smile', browRaise: 0.3 });
        };
      }
      const run = C.shots(svg, [
        { t0: 36.528, t1: 40.481, build: sorry },
        { t0: 40.481, t1: 45.306, build: advice },
        { t0: 45.306, t1: 47.1, build: pick },
        { t0: 47.1, t1: 51.226, build: drawRain },
        { t0: 51.226, t1: 52.6, build: rainNight },
        { t0: 52.6, t1: 99, build: atWindow },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
