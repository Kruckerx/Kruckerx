/* CENA 3 — 'tira a cabeça' */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {}, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG;
  S.c3 = { T0: 65.3, dur: 15.1, build(svg) {
    E.defs(svg);
    function walk(G) { // atravessa o salão
      const V = E.hall(G), N = C.makeChar(V.L.chars, CAST.nina), row = ['k1', 'k2', 'noivo', 'k3', 'k1', 'k2'].map((k, i) => [C.makeChar(V.L.far, CAST[k]), -120 + i * 250, i]); E.chairs(V.L.far, [-120, 130, 380, 630, 880, 1130], FY - 20, 1.0);
      return (tl, ta) => { const w = C.clamp((ta - 65.5) / 4.4, 0, 1), x = C.lerp(-60, 900, w); V.cam(E.aim(x, 1200, 1.35, 500, 850)); N.set(Object.assign(C.walk(ta * 1.7, 0.8), { x, y: FY + 110, scale: 1.12, turn: 0.55, look: [0.8, -0.2], blink: B(ta, 21), mouth: 'flat', browWorry: 0.4, browRaise: 0.4 })); row.forEach(([c, cx, i]) => { const d = C.clamp((x - cx) / 220, -1, 1); c.set(Object.assign(E.headAt(c, cx, 1090 + (i % 2) * 12, i === 2 ? 0.85 : 1.0), { turn: d * 0.5, look: [d * 0.9, 0.4], blink: B(ta, 22 + i), mouth: i % 2 ? 'O' : 'flat', browRaise: 0.6, arms: HG })); }); };
    }
    function face(G) {
      const V = E.hall(G), A = E.bear(V.L.chars), M = C.makeChar(V.L.chars, CAST.mae), N = C.makeChar(V.L.chars, CAST.nina), bl = E.balloon(V.L.far, '#ffd23f'), t1 = E.tear(V.L.fx), t2 = E.tear(V.L.fx); void t1; void t2;
      return (tl, ta) => { const no = k01(ta, 73.7, 0.3) * (1 - k01(ta, 74.5, 0.3)), cr = k01(ta, 75.0, 0.5), d1 = k01(ta, 76.8, 0.4);
        let c = E.mixCam(E.aim(560, 1180, 1.25, 540, 850), E.aim(410, 1240, 2.3, 540, 820), E.k(ta, 70.9, 0.4)); c = E.mixCam(c, E.aim(720, 1080, 1.9, 540, 800), E.k(ta, 73.2, 0.4)); c = E.mixCam(c, E.aim(170, 1110, 2.1, 540, 800), E.k(ta, 74.7, 0.35)); c = E.mixCam(c, E.aim(600, 1120, 1.5, 540, 820), E.k(ta, 76.8, 0.4)); V.cam(c);
        const bs = { x: 740, y: FY + 30, scale: 1.0 }; A.pose(Object.assign(bs, { turn: -0.35 + no * Math.sin((ta - 73.7) * 15) * 0.6, look: [-0.5, 0.7], tilt: d1 * (-7 + Math.sin(ta * 5) * 2), lean: -d1 * 4, arms: { L: { sh: -10, el: -8, hand: 0 }, R: d1 > 0.02 ? E.at(A, bs, -1, C.lerp(640, 660, d1), C.lerp(1420, 1270, d1)) : { sh: 12, el: 8, hand: 0 } } })); bl.set(846, 1390, 930, 900, ta);
        N.set(Object.assign({ x: 420, y: FY + 60, scale: 1.05, turn: 0.45, look: [0.7, -0.8], blink: B(ta, 28), mouth: 'flat', browWorry: 0.5, browRaise: 0.3, arms: HG }, talk('k02', ta))); M.set({ x: 160, y: FY + 10, scale: 1.0, turn: 0.4, look: [0.6, cr ? 0.5 : 0], squint: cr * 0.7, blink: cr > 0.5 ? Math.max(B(ta, 29), Math.sin(ta * 2) > 0.6 ? 1 : 0) : B(ta, 29), mouth: cr > 0.5 ? 'scared' : 'flat', mouthOpen: 0.1, browWorry: 1, bob: cr * Math.sin(ta * 16) * 2.5, arms: { L: E.reach(M, 1, 16, M.dims.shY - C.lerp(-60, 24, cr)), R: { sh: 10, el: 8, hand: 0 } } }); t1.set(M, null, cr > 0.3 ? ((ta - 75) * 0.7) % 1 : 0, 1); t2.set(M, null, cr > 0.3 ? ((ta - 74.6) * 0.7) % 1 : 0, -1); };
    }
    const run = C.shots(svg, [{ t0: 65.3, t1: 70.35, build: walk }, { t0: 70.35, t1: 999, build: face }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
