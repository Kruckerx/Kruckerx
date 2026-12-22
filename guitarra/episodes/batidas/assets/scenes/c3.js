/* CENA 3 — ela bate de volta; o segredo; boa noite */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, K = E.K;
  S.c3 = {
    T0: 48.55, dur: 26.7,
    build(svg) {
      E.defs(svg);
      function answer(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), mine = E.knock(V.L.fx, E.W1 - 12, 990, -1, { s: 0.7, col: '#7fe0d6' }), kn = E.knock(V.L.fx, E.W1 - 6, 985, -1, { s: 0.62 });
        return (tl, ta) => {
          const go = C.smooth((ta - 50.2) / 2.2), hit = E.hit(ta, K.ela), up = C.smooth((ta - 53.4) / 0.6) * (1 - C.smooth((ta - 55.7) / 0.6)), lis = C.smooth((ta - 56.0) / 0.8), joy = C.smooth((ta - 61.15) / 0.35), j = E.jolt(ta, K.resp);
          let c = E.mixCam(E.aim(620, 1140, 1.35, 540, 820), E.aim(860, 1140, 2.1, 540, 800), C.ease((ta - 50) / 2.8)); c = E.mixCam(c, E.aim(890, 1140, 2.7, 540, 800), C.ease((ta - 56) / 4)); c.x += j * 5; V.cam(c);
          V.update(ta, { dark: [0.22, 0.6, 0.95], h: 22, m: 1 }); mine.set(ta, K.ela); kn.set(ta, K.resp);
          const st = { x: C.lerp(520, 850, go) + lis * 14, y: FY + 20, scale: 1.05 }, mv = go > 0.02 && go < 0.98 ? 1 : 0, wk = C.walk(tl * 1.4, mv * 0.8);
          const rest = E.reach(L, 1, 30, L.dims.shY + 60), wx = C.lerp(960 + hit * 34, 992, lis), tgt = E.reach(L, 1, (wx - st.x) / 1.05, L.dims.shY + 20), k = Math.max(up, lis);
          L.set(Object.assign({}, wk, st, { lean: lis * 4, tilt: lis * 7, turn: C.lerp(0.5, 0.2, lis), look: [0.9, 0], blink: ta > 60.9 && ta < 61.6 ? 0 : C.blinkAt(ta, 11), wide: joy * 0.5, browRaise: 0.4 + joy * 0.5, browWorry: 0.8 * (1 - joy), mouth: joy > 0.5 ? 'bigsmile' : lis > 0.5 ? 'flat' : 'frown',
            arms: { L: k > 0 ? E.reach(L, 1, C.lerp(30, (wx - st.x) / 1.05, k), C.lerp(L.dims.shY + 60, L.dims.shY + 20, k)) : rest, R: E.reach(L, -1, -12, L.dims.shY + 66) } }));
        };
      }
      function secret(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), kn = E.knock(V.L.fx, E.W1 - 14, 1010, -1, { s: 0.85 }), mine = E.knock(V.L.fx, E.W1 - 14, 1010, -1, { s: 0.85, col: '#7fe0d6' });
        const shade = C.makeChar(V.L.fx, Object.assign({}, CAST.theo, { skin: '#0c0f22', hair: '#0c0f22', shirt: '#0c0f22', pants: '#0c0f22', shirtStyle: 'tee', shoes: '#0c0f22', under: '#0c0f22', extras: [], freckles: false })); shade.face.setAttribute('opacity', 0);
        const q = S.text(V.L.fx, 2330, 1010, '?', 260, '#ffe27a');
        return (tl, ta) => {
          const who = C.ease((ta - 67.4) / 1.7), hit = E.hit(ta, K.duas), hS = E.hit(ta, K.tres), back = C.ease((ta - 71.7) / 1.3);
          let c = E.mixCam(E.aim(800, 1150, 1.45, 540, 810), E.aim(840, 1150, 1.6, 540, 810), C.ease(tl / 5)); c = E.mixCam(c, E.aim(2330, 1130, 1.3, 540, 800), who); V.cam(c);
          V.update(ta, { dark: [0.05, 0.6, 0.72], boxes: 0, h: 22, m: 0 }); kn.set(ta, K.tres); mine.set(ta, K.duas);
          const up = E.on(ta, 65.7, 67.8, 0.4), st = { x: 850, y: FY + 20, scale: 1.05 };
          L.set(Object.assign(st, { turn: 0.5, look: [0.8, 0], blink: C.blinkAt(ta, 12), mouth: ta > 64.4 ? 'bigsmile' : 'smile', squint: 0.3, browRaise: 0.5, tilt: 3 * Math.sin(ta * 2),
            arms: { L: E.reach(L, 1, C.lerp(34, (960 + hit * 34 - 850) / 1.05, up), L.dims.shY + C.lerp(70, 20, up)), R: E.reach(L, -1, -14, L.dims.shY + 84) } }));
          shade.set({ x: 2220, y: FY - 90, scale: 1.05, turn: -0.4, blink: 1, arms: E.HANG }); void hS; void back;
          q.setAttribute('opacity', C.smooth((ta - 68.3) / 0.4)); q.setAttribute('transform', `translate(0,${Math.sin(ta * 2.4) * 10})`);
        };
      }
      function night(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), hs = [0, 1, 2].map(() => E.heart(V.L.fx)), tx = S.text(V.L.fx, 800, 1010, 'boa noite...', 46, '#7fe0d6', { transform: 'rotate(-4 800 1010)' });
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(840, 1140, 2.4, 540, 800), E.aim(760, 1150, 1.45, 540, 820), C.ease(tl / 3.6)));
          V.update(ta, { dark: [0.05, 0.6, 0.9], boxes: 0, h: 22, m: 1 });
          L.set({ x: 880, y: FY + 20, scale: 1.05, lean: 5, tilt: 7, turn: 0.1, look: [0.2, 0.2], sleepy: C.smooth(tl / 2) * 0.6, blink: C.blinkAt(ta, 14), mouth: 'smile', browRaise: 0.4, arms: { L: E.reach(L, 1, 105, L.dims.shY + 26), R: E.reach(L, -1, -10, L.dims.shY + 58) } });
          tx.setAttribute('opacity', C.smooth((ta - 73.4) / 0.3));
          hs.forEach((h, i) => { const k = ((tl - 0.5 - i * 0.6) % 2.4) / 2.4; h.setAttribute('transform', `translate(${965 - i * 14 + Math.sin(k * 6 + i) * 14},${1080 - k * 200}) scale(${0.35 + 0.12 * i})`); h.setAttribute('opacity', k > 0 ? Math.sin(k * Math.PI) : 0); });
        };
      }
      const run = C.shots(svg, [{ t0: 48.55, t1: 62.35, build: answer }, { t0: 62.35, t1: 71.85, build: secret }, { t0: 71.85, t1: 999, build: night }]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
