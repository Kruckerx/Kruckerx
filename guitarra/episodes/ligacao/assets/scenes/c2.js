/* CENA 2 — ele liga todo dia; a amizade; a terça em que o telefone não toca (25.574 – 53.0 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const SIT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  S.c2 = {
    T0: 25.574, dur: 27.426,
    build(svg) {
      E.defs(svg);
      const BS = 0.8, BX = 330, SEAT = E.FLOOR + 25;
      // D: montage — every day at seven the phone rings again
      function days(G) {
        const P = E.phoneUI(G);
        const tag = S.text(G, 540, 1600, '', 110, '#ffe27a');
        const D = [[25.574, 'DIA 2', 'Número desconhecido'], [29.25, 'DIA 3', 'Número desconhecido'], [30.85, 'DIA 30', 'Seu Antônio']];
        return (tl, ta) => {
          let i = 0; D.forEach((d, j) => { if (ta >= d[0]) i = j; });
          const lt = ta - D[i][0];
          P.set({ t: ta, ring: true, s: 0.8 + lt * 0.03, rot: [-3, 3, -2][i] + lt * 0.5, time: '19:00', name: D[i][2], sub: 'chamando...', buttons: true });
          tag.textContent = D[i][1];
          const k = C.easeOut(C.clamp(lt / 0.25, 0, 1));
          tag.setAttribute('transform', `translate(540,1600) scale(${0.6 + 0.4 * k}) translate(-540,-1600)`);
        };
      }
      // E: split — seu Antônio tells about the bolo de fubá and the bird / Bia laughing
      function chat(G) {
        const SP = E.split(G);
        const H = E.house(SP.top); E.cake(H.L.back, 740, E.FLOOR - 300, 0.55);
        const A = C.makeChar(H.L.chars, CAST.antonio); E.handPhone(A, 1, 'handset');
        const V = E.apartment(SP.bot); const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          H.cam(E.aim(650, 1100, 1.3, 540, 480)); H.update(ta, { lift: null });
          V.cam(E.aim(BX + 20, SEAT - 330, 2.0, 540, 1640)); V.update(ta, { h: 19, m: 5, boxes: 0 });
          const tk = Math.abs(Math.sin(ta * 9)) * (Math.sin(ta * 1.7) > -0.3 ? 1 : 0);
          const point = ta > 35.7 && ta < 36.9 ? 1 : 0, bird = ta > 37.0 && ta < 38.4 ? 1 : 0;
          A.set({ x: 560, y: E.FLOOR, scale: 0.8, turn: point ? 0.4 : bird ? -0.5 : -0.1, look: point ? [0.8, 0.3] : bird ? [-0.8, -0.4] : [-0.2, 0], blink: C.blinkAt(ta, 21), mouth: tk > 0.4 ? 'open' : 'smile', mouthOpen: tk * 0.6, browRaise: 0.6, squint: 0.2,
            arms: { L: E.EAR(1), R: point ? { sh: -80, el: -20, hand: 0 } : bird ? { sh: 80, el: 30, hand: 0 } : { sh: 10, el: 20, hand: 0 } } });
          const laugh = Math.sin(ta * 2.3) > 0.2 ? 1 : 0;
          B.set({ x: BX, y: SEAT, scale: BS, turn: 0.2, look: [0.3, -0.2], blink: C.blinkAt(ta, 22), mouth: laugh ? 'bigsmile' : 'smile', squint: laugh * 0.6, tilt: laugh * (4 + Math.sin(ta * 14) * 2), legs: SIT,
            arms: { R: E.EAR(-1), L: { sh: laugh ? 40 : -20, el: laugh ? 100 : -60, hand: 0 } } });
        };
      }
      // F: the best part of her day — Bia at the window, phone held to her chest
      function best(G) {
        const V = E.apartment(G);
        const B = C.makeChar(V.L.chars, CAST.bia); const ph = E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(780, E.FLOOR - 470, 1.25, 540, 760), E.aim(780, E.FLOOR - 330, 2.2, 540, 800), C.ease(tl / 5.6))); V.update(ta, { h: 19, m: 20, boxes: 0 });
          B.set({ x: 780, y: E.FLOOR + 40, scale: 0.86, turn: -0.15, look: [-0.3, -0.6], blink: C.blinkAt(ta, 23), mouth: 'smile', squint: 0.35, tilt: -5 + Math.sin(ta * 1.3) * 2,
            arms: { R: { sh: -25, el: -105, hand: -30 }, L: { sh: 25, el: 100, hand: 0 } } });
        };
      }
      // G: tuesday — seven o'clock… seven past… eight. Silence.
      function tick(G) {
        const V = E.apartment(G);
        return (tl, ta) => {
          V.cam(E.aim(250, 620, 3.0 + tl * 0.08, 540, 720));
          const m = 60 * C.ease(C.clamp((ta - 48.6) / 2.4, 0, 1));
          V.update(ta, { h: 19 + Math.floor(m / 60), m: m % 60 === 0 && m > 0 ? 0 : m });
        };
      }
      function silent(G) {
        const V = E.apartment(G);
        const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          V.cam(E.aim(BX + 20, SEAT - 330, 2.1 + tl * 0.06, 540, 820)); V.update(ta, { h: 20, m: 0, boxes: 0 });
          B.set({ x: BX, y: SEAT, scale: BS, turn: 0.1, look: [-0.2, 0.6], blink: C.blinkAt(ta, 24), mouth: 'frown', browWorry: 1, legs: SIT,
            arms: { R: { sh: -12, el: -45, hand: -60 }, L: { sh: 12, el: 45, hand: 0 } } });
        };
      }
      const run = C.shots(svg, [
        { t0: 25.574, t1: 32.6, build: days },
        { t0: 32.6, t1: 41.0, build: chat },
        { t0: 41.0, t1: 46.55, build: best },
        { t0: 46.55, t1: 51.1, build: tick },
        { t0: 51.1, t1: 53.0, build: silent },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
