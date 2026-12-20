/* CENA 2 — a viagem, o sol volta, o Floco derrete, a dona Cida acha o bilhete (16.073 – 33.074 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c2 = {
    T0: 16.073, dur: 33.074 - 16.073,
    build(svg) {
      E.defs(svg);
      const SC = 0.58;
      const melt = ta => C.lerp(0, 0.35, C.smooth((ta - 21.6) / 3.2)) + C.lerp(0, 0.15, C.clamp((ta - 25) / 8, 0, 1));
      const sunny = ta => { const k = C.smooth((ta - 21.0) / 1.2); return { snowSky: 1 - k, sun: k, cover: 1 - C.smooth((ta - 21.8) / 2.2), patch: 1, heat: 0.4 * k, snow: 0 }; };
      // D: the family has to travel
      function leave(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), car = E.car(V.L.chars, '#2e86ab');
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO + 160, 1250, 1.05, 540, 1150));
          V.update(ta, { snowSky: 1, sun: 0, cover: 1, snow: 0 });
          const go = C.clamp((ta - 17.7) / 3.0, 0, 1), cx = C.lerp(E.FLOCO + 430, E.FLOCO + 2100, go * go);
          car.set({ x: cx, y: E.FY + 190, s: 0.72, t: ta, move: go > 0, wave: true });
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, look: [0.6 + 0.3 * go, 0.2], mood: C.lerp(1, 0.2, go), arms: Math.max(0, Math.sin(ta * 6)) * (1 - go), blink: C.blinkAt(ta, 21) > 0.5 });
        };
      }
      // E: the sun comes back. Strong.
      function sunBack(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(E.FLOCO, 520, 1.0, 540, 700), E.aim(E.FLOCO - 20, 1250, 2.0, 540, 1050), C.ease((ta - 21.9) / 1.6)));
          V.update(ta, Object.assign(sunny(ta), { sunX: E.FLOCO + 60, sunY: 330 }));
          const m = melt(ta);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: m, drip: C.smooth((ta - 22.4) / 0.5), look: [0, -0.8 * C.smooth((ta - 22) / 0.3)], mood: C.lerp(0.4, -0.8, C.smooth((ta - 22.6) / 0.6)), brow: C.smooth((ta - 22.6) / 0.6), blink: C.blinkAt(ta, 22) > 0.5 });
        };
      }
      // F: dona Cida comes out of the bakery and finds the note
      function cida(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), Ci = C.makeChar(V.L.chars, CAST.cida);
        const CX = E.FLOCO - 200;
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(E.FLOCO - 420, 1260, 1.05, 540, 1150), E.aim(E.FLOCO - 110, 1200, 1.9, 540, 1000), C.ease((ta - 26.6) / 1.6)));
          V.update(ta, Object.assign(sunny(99), { sunX: 1200, sunY: 260 }));
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: melt(ta), drip: 1, look: [-0.6, 0.1], mood: -0.7, brow: 1, blink: C.blinkAt(ta, 23) > 0.5 });
          const k = C.clamp((ta - 25.0) / 1.9, 0, 1), x = C.lerp(E.door(3), CX, C.smooth(k));
          const w = C.walk(ta * 1.8, k > 0 && k < 1 ? 1 : 0);
          const lean = C.smooth((ta - 27.2) / 0.4);
          const a = E.reach(Ci, 1, 150, Ci.dims.shY + 60);
          Ci.set(Object.assign({}, w, { x, y: E.FY, scale: SC, turn: 0.4, look: [0.7, C.lerp(0, 0.4, lean)], blink: C.blinkAt(ta, 24), mouth: lean > 0.5 ? 'O' : 'smile', browRaise: 0.5 * lean, wide: 0.3 * lean, lean: 8 * lean,
            arms: lean > 0.1 ? Object.assign({}, w.arms, { L: { sh: C.lerp(-10, a.sh, lean), el: C.lerp(-20, a.el, lean), hand: 0 } }) : w.arms }));
        };
      }
      // G1: the note
      function note(G) {
        el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#8fd0f2' }, G);
        const P = g(G);
        el('rect', O({ x: 230, y: 520, width: 620, height: 520, rx: 10, fill: '#fffdf2', 'stroke-width': 5, transform: 'rotate(4,540,780)' }), P);
        for (let k = 0; k < 7; k++) el('path', { d: `M 270 ${600 + k * 62} h 540`, stroke: '#cfe0f0', 'stroke-width': 2, transform: 'rotate(4,540,780)' }, P);
        const hand = (x, y, txt, size, col) => { const t = el('text', { x, y, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': size, fill: col || '#2e4a9a', transform: 'rotate(4,540,780)' }, P); t.textContent = txt; return t; };
        const lines = [hand(290, 660, 'Volto logo,', 84), hand(290, 770, 'Floco!', 96, '#e63946'), hand(560, 930, '— Davi', 60)];
        const heart = el('path', O({ d: 'M 0 10 C -30 -20 -50 10 0 40 C 50 10 30 -20 0 10 Z', fill: '#e63946', 'stroke-width': 3, transform: 'translate(760,760) rotate(4)' }), P);
        const drops = [0, 1, 2].map(i => el('path', O({ d: 'M 0 -14 Q 10 2 0 12 Q -10 2 0 -14 Z', fill: '#bfe3ff', 'stroke-width': 2.5 }), G));
        return (tl, ta) => {
          P.setAttribute('transform', `translate(540,780) scale(${1.0 + tl * 0.04}) translate(-540,-780)`);
          lines.forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - i * 0.25) / 0.2)));
          heart.setAttribute('opacity', C.smooth((tl - 0.6) / 0.2));
          drops.forEach((d, i) => { const ph = (tl * 0.8 + i * 0.33) % 1; d.setAttribute('transform', `translate(${300 + i * 230},${480 + ph * 700})`); d.setAttribute('opacity', 1 - ph); });
        };
      }
      // G2: "Ah, não! Ele não pode derreter!"
      function worry(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), Ci = C.makeChar(V.L.chars, CAST.cida);
        const CX = E.FLOCO - 200, ws = S.words('c01');
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO - 110, 1307, 2.1 + tl * 0.05, 540, 860));
          V.update(ta, Object.assign(sunny(99), { sunX: 1200, sunY: 260 }));
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: melt(ta), drip: 1, look: [-0.7, 0], mood: -0.8, brow: 1, blink: C.blinkAt(ta, 25) > 0.5 });
          const shock = C.smooth((ta - 30.25) / 0.25);
          Ci.set(Object.assign({ x: CX, y: E.FY, scale: SC, turn: shock > 0.5 ? 0.15 : 0.35, look: [shock > 0.5 ? 0.2 : 0.6, shock > 0.5 ? -0.1 : 0.3], blink: C.blinkAt(ta, 26), mouth: 'O', browWorry: shock, wide: 0.5 * shock, tilt: -4 * shock,
            arms: shock > 0.1 ? { L: { sh: C.lerp(-20, -150, shock), el: -40, hand: 0 }, R: { sh: C.lerp(20, 150, shock), el: 40, hand: 0 } } : { L: { sh: -50, el: -60, hand: 0 } } }, C.talk(ws, ta)));
        };
      }
      const run = C.shots(svg, [
        { t0: 16.073, t1: 20.857, build: leave },
        { t0: 20.857, t1: 24.972, build: sunBack },
        { t0: 24.972, t1: 29.22, build: cida },
        { t0: 29.22, t1: 30.4, build: note },
        { t0: 30.4, t1: 99, build: worry },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
