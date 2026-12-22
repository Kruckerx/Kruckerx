/* CENA 1 — as três batidas; o apartamento vazio; a mudança; "deve ser o cano" */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, K = E.K;
  S.c1 = {
    T0: 0, dur: 21.6,
    build(svg) {
      E.defs(svg);
      function hook(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), kn = E.knock(V.L.fx, E.W1 - 14, 1040, -1);
        return (tl, ta) => {
          const st = { x: 690, y: FY + 20, scale: 1.05 }, j = E.jolt(ta, K.abre), hit = C.smooth((ta - 0.4) / 0.25);
          const go = C.ease(C.clamp((ta - 7.55) / 2.4, 0, 1));
          const a = E.mixCam(E.aim(840, 1130, 1.75, 560, 800), E.aim(790, 1140, 2.15, 520, 800), C.ease(tl / 6.5));
          const c = E.mixCam(a, E.aim(1500, 1130, 1.2, 540, 800), go); c.x += j * 9; V.cam(c);
          V.update(ta, { dark: [0.12, C.lerp(0.75, 0.32, go), 0.95], h: 22, m: 0 });
          kn.set(ta, K.abre);
          const near = C.smooth((ta - 3.6) / 1.4);
          L.set(Object.assign(st, { x: 690 + near * 60, turn: C.lerp(-0.3, 0.6, hit), look: [C.lerp(-0.4, 0.9, hit), 0], wide: hit * (1 - 0.6 * C.smooth((ta - 3) / 1)), browRaise: hit * 0.9, browWorry: 0.6 * hit, blink: ta < 3 ? 0 : C.blinkAt(ta, 1), mouth: ta < 0.4 ? 'neutral' : ta < 3 ? 'O' : 'frown', mouthOpen: 0.3, bob: -Math.abs(j) * 10,
            arms: { L: E.reach(L, 1, 20, L.dims.shY + 45), R: E.reach(L, -1, -14, L.dims.shY + 62) } }));
        };
      }
      function moving(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), bx = E.boxHeld(L);
        return (tl, ta) => {
          const w = C.clamp(tl / 2.1, 0, 1), sad = C.smooth((ta - 15.3) / 0.6), mv = w < 1 ? 1 : 0;
          V.cam(E.mixCam(E.aim(500, 1160, 1.25, 540, 840), E.aim(600, 1150, 1.9, 540, 800), C.ease(C.clamp((ta - 14.4) / 2.4, 0, 1))));
          V.update(ta, { dark: [0, 0.6, 0.95], h: 18, m: 30 });
          const wk = C.walk(tl * 1.7, mv);
          L.set(Object.assign({}, wk, { x: C.lerp(130, 600, C.smooth(w)), y: FY + 24, scale: 1.05, turn: C.lerp(0.45, 0, sad), look: [C.lerp(0.5, Math.sin(ta * 1.7) * 0.8, sad), C.lerp(-0.1, 0.1, sad)], blink: C.blinkAt(ta, 2), mouth: sad > 0.5 ? 'frown' : 'smile', browWorry: sad, browRaise: 0.3,
            arms: { L: E.reach(L, 1, 62, L.dims.shY + 92), R: E.reach(L, -1, -52, L.dims.shY + 100) } }));
          bx.setAttribute('transform', `rotate(${-(E.reach(L, 1, 62, L.dims.shY + 92).sh + E.reach(L, 1, 62, L.dims.shY + 92).el)}) translate(-30,20)`);
        };
      }
      function pipe(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), kn = E.knock(V.L.fx, E.W1 - 40, 1050, -1, { s: 0.85 });
        return (tl, ta) => {
          const j = E.jolt(ta, K.cano), look = C.smooth((ta - 18.4) / 0.3), calm = C.smooth((ta - 20.4) / 0.4);
          const c = E.mixCam(E.aim(800, 1140, 1.7, 540, 800), E.aim(850, 1130, 2.1, 560, 800), C.ease(tl / 4)); c.x += j * 6; V.cam(c);
          V.update(ta, { dark: [0.15, 0.6, 0.95], h: 22, m: 0 }); kn.set(ta, K.cano);
          L.set({ x: 720, y: FY + 20, scale: 1.05, turn: C.lerp(-0.2, 0.55, look), look: [C.lerp(-0.3, 0.9, look), -0.4 * look], blink: C.blinkAt(ta, 3), mouth: calm > 0.5 ? 'smile' : 'neutral', browRaise: 0.7 * look, squint: 0.4 * calm, tilt: 5 * calm,
            arms: { L: ta > 19.6 ? { sh: -118 + Math.sin(ta * 5) * 3, el: -22, hand: 0 } : { sh: -10, el: 10, hand: 0 }, R: E.reach(L, -1, -70, L.dims.hipY) } });
        };
      }
      const run = C.shots(svg, [{ t0: 0, t1: 12.45, build: hook }, { t0: 12.45, t1: 17.6, build: moving }, { t0: 17.6, t1: 99, build: pipe }]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
