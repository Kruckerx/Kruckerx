/* CENA 3 — ela liga de volta; a filha atende; quem era a Marta (53.0 – 80.9 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const SIT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  S.c3 = {
    T0: 53.0, dur: 27.9,
    build(svg) {
      E.defs(svg);
      const BX = 330, SEAT = E.FLOOR + 25, LX = 430, BX2 = 720;
      // H1: she calls back
      function dial(G) {
        const P = E.phoneUI(G);
        return (tl, ta) => P.set({ t: ta, ring: false, s: 0.82 + tl * 0.03, rot: 2, time: '20:02', name: 'Seu Antônio', sub: ta < 54.7 ? 'chamando...' : '00:01', buttons: 'out' });
      }
      // H2: split — Lúcia in the hospital corridor / Bia frozen on the sofa
      function daughter(G) {
        const SP = E.split(G);
        const Hs = E.hospital(SP.top, 'corridor'); const L = C.makeChar(Hs.L.chars, CAST.lucia); E.handPhone(L, 1, 'cell'); const tr = E.tear(Hs.L.fx);
        const V = E.apartment(SP.bot); const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        const wl = S.words('l01');
        return (tl, ta) => {
          Hs.cam(E.aim(LX, 1213, 2.0, 540, 520)); Hs.update(ta);
          V.cam(E.aim(BX + 20, SEAT - 330, 2.0 + tl * 0.02, 540, 1640)); V.update(ta, { h: 20, m: 2, boxes: 0 });
          const st = Object.assign({ x: LX, y: E.FLOOR, scale: 0.85, turn: -0.15, look: [-0.2, 0.3], blink: C.blinkAt(ta, 31), mouth: 'frown', browWorry: 1, tilt: -4, arms: { L: E.EAR(1), R: { sh: -10, el: -40, hand: 0 } } }, C.talk(wl, ta) || {});
          L.set(st); tr.set(L, st, ((ta - 57.5) / 3.0) % 1, -1);
          const shock = C.smooth((ta - 55.9) / 0.3);
          B.set({ x: BX, y: SEAT, scale: 0.8, turn: 0.2, look: [0.3, 0], blink: C.blinkAt(ta, 32) * (1 - shock), mouth: shock > 0.5 ? 'wow' : 'neutral', mouthOpen: 0.2, wide: shock * 0.7, browWorry: shock, browRaise: shock * 0.5, legs: SIT,
            arms: { R: E.EAR(-1), L: shock > 0.5 ? { sh: 30, el: 120, hand: 0 } : { sh: -20, el: -60, hand: 0 } } });
        };
      }
      // I: the hospital — Lúcia shows an old photo
      function photo(G) {
        const Hs = E.hospital(G, 'corridor');
        const L = C.makeChar(Hs.L.chars, CAST.lucia), B = C.makeChar(Hs.L.chars, CAST.bia);
        const P = g(Hs.L.chars); E.couplePhoto(P, 0, 0, 150, 115, -4);
        const wl = S.words('l02');
        return (tl, ta) => {
          Hs.cam(E.mixCam(E.aim(575, 1230, 1.55, 540, 800), E.aim(560, 1260, 1.85, 540, 820), C.ease(tl / 7.9))); Hs.update(ta);
          const show = C.smooth((ta - 65.2) / 0.6);
          const sl = { x: LX + 20, y: E.FLOOR, scale: 0.85, turn: 0.35, look: [0.5, -0.1], blink: C.blinkAt(ta, 33), mouth: 'frown', browWorry: 0.9 };
          const px = LX + 20 + C.lerp(20, 95, show), py = C.lerp(1390, 1335, show);
          const lx = (px - sl.x) / 0.85, ly = (py - E.FLOOR) / 0.85;
          sl.arms = { L: E.reach(L, 1, lx + 70, ly + 30), R: E.reach(L, -1, lx - 70, ly + 30) };
          L.set(Object.assign(sl, C.talk(wl, ta) || {}));
          P.setAttribute('transform', `translate(${px},${py}) rotate(${-4 + show * 6})`);
          B.set({ x: BX2 + 20, y: E.FLOOR, scale: 0.8, turn: -0.35, look: show > 0.5 ? [-0.5, 0.5] : [-0.5, 0], blink: C.blinkAt(ta, 34), mouth: 'neutral', browWorry: 0.8, wide: ta > 65.9 && ta < 67.5 ? 0.4 : 0,
            arms: { L: { sh: 10, el: 30, hand: 0 }, R: { sh: -10, el: -30, hand: 0 } } });
        };
      }
      // J1: close on the photo — Antônio and Marta, young
      function close(G) {
        el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#3b3a4a' }, G);
        const W = g(G); E.couplePhoto(W, 0, 0, 640, 480, 0);
        return (tl) => { const z = 1.0 + tl * 0.06; W.setAttribute('transform', `translate(540,${760 - tl * 6}) scale(${z}) rotate(${-2 + tl * 0.4})`); };
      }
      // J2: Bia understands — "menos das ligações das sete"
      function sink(G) {
        const Hs = E.hospital(G, 'corridor');
        const B = C.makeChar(Hs.L.chars, CAST.bia); const tr = E.tear(Hs.L.fx);
        return (tl, ta) => {
          Hs.cam(E.aim(BX2, E.FLOOR - 335, 2.6 + tl * 0.06, 540, 820)); Hs.update(ta);
          const st = { x: BX2, y: E.FLOOR, scale: 0.8, turn: -0.1, look: [-0.1, 0.4], blink: C.blinkAt(ta, 35), mouth: 'frown', browWorry: 1, tilt: 3,
            arms: { L: { sh: 12, el: 45, hand: 0 }, R: { sh: -12, el: -45, hand: 0 } } };
          B.set(st); tr.set(B, st, (ta - 77.2) / 3.0, 1);
        };
      }
      const run = C.shots(svg, [
        { t0: 53.0, t1: 54.9, build: dial },
        { t0: 54.9, t1: 63.4, build: daughter },
        { t0: 63.4, t1: 71.3, build: photo },
        { t0: 71.3, t1: 75.9, build: close },
        { t0: 75.9, t1: 99, build: sink },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
