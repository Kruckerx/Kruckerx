/* CENA 4 — o carro volta, o Floco ainda está lá, o bairro inteiro, o obrigado, todo dezembro, cartela (46.505 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c4 = {
    T0: 46.505, dur: window.TIMING.total - 46.505,
    build(svg) {
      E.defs(svg);
      const SC = 0.58, PX = E.FLOCO + 170, CARX = E.FLOCO + 560;
      const day = { snowSky: 0, sun: 1, cover: 0, patch: 0, heat: 0.3, snow: 0, sunX: 1300, sunY: 280 };
      const crowd = (V, list) => list.map(([who, dx, s, j]) => ({ R: C.makeChar(V.L.chars, typeof who === 'number' ? CAST.town[who] : CAST[who]), dx, s, j }));
      const CROWD = [['cida', -230, SC, 0], ['jorge', 330, SC, 1], [3, -400, 0.55, 2], [6, 470, 0.55, 3], [0, -560, 0.57, 4], [4, -720, 0.56, 5], [7, 620, 0.56, 6], [1, 780, 0.55, 7], ['mae', 920, SC, 8]];
      // L: the car turns the corner
      function back(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props), car = E.car(V.L.chars, '#2e86ab');
        return (tl, ta) => {
          const k = C.clamp((ta - 46.6) / 2.4, 0, 1), cx = C.lerp(E.CORNER + 900, CARX, C.easeOut(k));
          V.cam(E.aim(cx - 220, 1250, 1.15, 540, 1150));
          V.update(ta, day);
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: 0.28, ice: 1, look: [0.8, 0], mood: 1, blink: C.blinkAt(ta, 41) > 0.5 });
          car.set({ x: cx, y: E.FY + 190, s: 0.72, flip: true, t: ta, move: k < 1, wave: false, kid: 1 });
        };
      }
      // M: "O Floco… ainda tá aqui!"
      function wow(G) {
        const V = E.street(G);
        const car = E.car(V.L.props, '#2e86ab'), D = C.makeChar(V.L.chars, CAST.davi);
        const ws = S.words('d02'), DX = CARX - 330;
        return (tl, ta) => {
          V.cam(E.aim(DX, 1342, 2.2 + tl * 0.05, 540, 860));
          V.update(ta, day);
          car.set({ x: CARX, y: E.FY + 190, s: 0.72, flip: true, t: ta, kid: 0 });
          D.set(Object.assign({ x: DX, y: E.FY + 60, scale: SC, turn: -0.3, look: [-0.8, -0.1], blink: C.blinkAt(ta, 42), mouth: 'wow', wide: 0.7, browRaise: 1,
            arms: { L: { sh: -40, el: -100, hand: 0 }, R: { sh: 40, el: 100, hand: 0 } } }, C.talk(ws, ta)));
        };
      }
      // N: …and around him, the whole street
      function reveal(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props), D = C.makeChar(V.L.chars, CAST.davi);
        const folk = crowd(V, CROWD.slice(0, 8));
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(E.FLOCO, 1150, 2.0, 540, 950), E.aim(E.FLOCO - 20, 1240, 1.12, 540, 880), C.ease((ta - 52.0) / 2.2)));
          V.update(ta, day);
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: 0.28, ice: 1, look: [0.6, -0.1], mood: 1, mouthOpen: 0.4, arms: 0.5 + 0.5 * Math.sin(ta * 5), blink: C.blinkAt(ta, 43) > 0.5 });
          folk.forEach(P => {
            const wave = Math.sin(ta * 8 + P.j);
            P.R.set({ x: E.FLOCO + P.dx, y: E.FY + (P.j % 2 ? 30 : 0), scale: P.s, turn: 0.3, look: [0.7, -0.1], blink: C.blinkAt(ta, 50 + P.j), mouth: 'bigsmile', squint: 0.2, browRaise: 0.4,
              arms: P.j % 3 === 0 ? { L: { sh: -150 + wave * 15, el: -20, hand: 0 }, R: { sh: 150 - wave * 15, el: 20, hand: 0 } } : { L: { sh: -140 + wave * 20, el: -40, hand: 0 } } });
          });
          const k = C.clamp((ta - 52.6) / 1.6, 0, 1), dx = C.lerp(E.FLOCO + 1000, E.FLOCO + 150, C.smooth(k)), w = C.walk(ta * 2.8, k < 1 ? 1 : 0);
          D.set(Object.assign({}, w, { x: dx, y: E.FY + 40, scale: SC, turn: -0.4, look: [-0.6, -0.2], blink: C.blinkAt(ta, 44), mouth: 'bigsmile', browRaise: 0.7, arms: { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } }));
        };
      }
      // O: the hug — "Obrigado, gente!"
      function thanks(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props), D = C.makeChar(V.L.chars, CAST.davi);
        const folk = crowd(V, [CROWD[0], CROWD[1], CROWD[2], CROWD[3]]);
        const ws = S.words('d03');
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO + 20, 1130, 1.75 + tl * 0.03, 540, 760));
          V.update(ta, day);
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          const turn = C.smooth((ta - 56.3) / 0.3);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: 0.28, ice: 1, look: [0.4, 0.3], mood: 1, arms: 1, blink: C.blinkAt(ta, 45) > 0.5 });
          folk.forEach(P => {
            const clap = Math.abs(Math.sin(ta * 9 + P.j));
            P.R.set({ x: E.FLOCO + P.dx, y: E.FY + (P.j % 2 ? 30 : 0), scale: P.s, turn: 0.2, look: [P.dx < 0 ? 0.6 : -0.6, -0.1], blink: C.blinkAt(ta, 60 + P.j), mouth: 'bigsmile', squint: 0.35, browRaise: 0.3,
              arms: turn > 0.5 ? { L: { sh: -60 + clap * 25, el: -70, hand: 0 }, R: { sh: 60 - clap * 25, el: 70, hand: 0 } } : undefined });
          });
          const a = E.reach(D, -1, -120, D.dims.shY + 40);
          D.set(Object.assign({ x: E.FLOCO + 140, y: E.FY + 40, scale: SC, turn: C.lerp(-0.4, 0.05, turn), look: [C.lerp(-0.6, 0, turn), -0.2], blink: C.blinkAt(ta, 46), mouth: 'bigsmile', squint: 0.3, browRaise: 0.5, tilt: -6 * (1 - turn),
            arms: turn > 0.5 ? { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } : { R: { sh: a.sh, el: a.el, hand: 0 }, L: { sh: -30, el: -60, hand: 0 } } }, C.talk(ws, ta)));
        };
      }
      // P1: the snow never came back — the scarf and the note on the parasol
      function after(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props);
        const sc = g(V.L.props);
        el('path', O({ d: 'M -40 0 Q 0 22 40 0 L 40 26 Q 0 48 -40 26 Z', fill: '#e63946', 'stroke-width': 4 }), sc);
        el('path', O({ d: 'M 10 22 L 22 120 L 52 114 L 36 20 Z', fill: '#e63946', 'stroke-width': 4 }), sc);
        el('rect', O({ x: 40, y: 110, width: 52, height: 40, rx: 4, fill: '#fffdf2', 'stroke-width': 3, transform: 'rotate(8,66,130)' }), sc);
        return (tl, ta) => {
          V.cam(E.aim(PX - 40, 1200, 1.7 + tl * 0.04, 540, 1000));
          V.update(ta, Object.assign({}, day, { heat: 0.35 }));
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          sc.setAttribute('transform', `translate(${PX - 10},${E.FY - 220}) rotate(${Math.sin(ta * 1.5) * 4})`);
        };
      }
      // P2: every December, the whole street — the wooden Floco under the parasol
      function december(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props), D = C.makeChar(V.L.chars, CAST.davi);
        const folk = crowd(V, CROWD);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          const up = C.ease((ta - 64.0) / 2.6);
          V.cam(E.mixCam(E.aim(E.FLOCO + 60, 1220, 1.05, 540, 880), E.aim(E.FLOCO + 60, 620, 0.7, 540, 1300), up));
          V.update(ta, Object.assign({}, day, { night: 0, sunX: 900, sunY: 260 }));
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: 0, wood: true, look: [0, 0], mood: 1, arms: 0.6 });
          folk.forEach(P => {
            const sway = Math.sin(ta * 3 + P.j);
            P.R.set({ x: E.FLOCO + P.dx, y: E.FY + (P.j % 2 ? 30 : 0), scale: P.s, turn: P.dx < 0 ? 0.25 : -0.25, look: [P.dx < 0 ? 0.5 : -0.5, -0.1], blink: C.blinkAt(ta, 70 + P.j), mouth: 'bigsmile', squint: 0.2, tilt: sway * 3,
              arms: { L: { sh: -150 + sway * 12, el: -20, hand: 0 }, R: { sh: 150 + sway * 12, el: 20, hand: 0 } } });
          });
          D.set({ x: E.FLOCO + 150, y: E.FY + 40, scale: SC * 1.05, turn: 0.1, look: [0.2, -0.3], blink: C.blinkAt(ta, 79), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } });
          fade.setAttribute('opacity', C.smooth((ta - 66.5) / 0.6));
        };
      }
      function card(G) {
        const K = E.card(G, ['O BONECO DE NEVE', 'QUE ESPERAVA']);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.snow(ta, 0.5);
          K.pa.set({ x: 680, y: 1100, s: 1.25, open: C.easeOut(C.clamp((tl - 0.2) / 0.6, 0, 1)), rot: -6 });
          K.sm.set({ x: 500, y: 1100, s: 1.0, stage: 5, t: ta, look: [0.2, 0], mood: 1, arms: 0.5 + 0.5 * Math.sin(tl * 5), blink: C.blinkAt(ta, 80) > 0.5 });
          K.ts.forEach((t, i) => { const k = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', k); t.setAttribute('transform', `translate(0,${(1 - k) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 46.505, t1: 49.985, build: back },
        { t0: 49.985, t1: 51.967, build: wow },
        { t0: 51.967, t1: 55.02, build: reveal },
        { t0: 55.02, t1: 58.643, build: thanks },
        { t0: 58.643, t1: 60.45, build: after },
        { t0: 60.45, t1: window.TIMING.black, build: december },
        { t0: window.TIMING.black, t1: 99, build: card },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
