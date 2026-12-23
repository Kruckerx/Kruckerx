/* CENA 2 — o portão verde e o jardim */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {};
  S.c2 = { T0: 30.8, dur: 27.0, build(svg) {
    E.defs(svg);
    const baby = (A, h, st, ta) => { const L = E.reach(A, 1, 8, A.dims.shY + 84), Rr = E.reach(A, -1, 30, A.dims.shY + 62); h.up(L, 26 + Math.sin(ta * 3) * 3); return { L, R: Rr }; };
    function walk(G) {
      const V = E.street(G), A = C.makeChar(V.L.chars, CAST.olavo), D = C.makeChar(V.L.props, CAST.davi), h = E.hold(A, 1), b = E.bunch(h.G, 5, 31); b.set(0.05);
      return (tl, ta) => { const x = 620 + tl * 125, dx = 250 + tl * 118 + Math.sin(tl * 2.2) * 20, wk = C.walk(tl * 1.25, 0.7), wd = C.walk(tl * 1.5, 0.8); V.gate(0); V.cam(E.mixCam(E.aim(x - 90, 1190, 1.2, 540, 830), E.aim(x - 60, 1190, 1.5, 540, 820), E.k(ta, 32.6, 2.5)));
        A.set(Object.assign({}, wk, { x, y: FY - 10, scale: 1.02, turn: 0.4, look: [0.3, 0.7], blink: B(ta, 11), mouth: 'smile', squint: 0.3, arms: baby(A, h, 0, ta) })); D.set(Object.assign({}, wd, { x: dx, y: FY - 90, scale: 0.92, turn: 0.5, look: [0.9, 0], blink: B(ta, 12), mouth: 'flat', browRaise: 0.4, lean: 8, arms: { L: E.reach(D, 1, 20, D.dims.shY + 40), R: E.reach(D, -1, -16, D.dims.shY + 46) } })); };
    }
    function gate(G) {
      const V = E.street(G), A = C.makeChar(V.L.chars, CAST.olavo), cid = C.uid('mu'), cpp = el('clipPath', { id: cid }, V.L.wallb), D = (el('rect', { x: 0, y: -2000, width: 6000, height: 2000 + V.base - 300 }, cpp), C.makeChar(g(V.L.wallb, { 'clip-path': `url(#${cid})` }), CAST.davi)), h = E.hold(A, 1), b = E.bunch(h.G, 5, 31); b.set(0.05); const hd = g(V.L.front);
      for (const x of [-52, 52]) el('ellipse', O({ cx: x, cy: 0, rx: 17, ry: 14, fill: CAST.davi.skin, 'stroke-width': 4 }), hd);
      return (tl, ta) => { const gx = V.wx + 455, w = C.clamp((ta - 36.0) / 1.5, 0, 1), op = C.smooth((ta - 36.3) / 0.5) * (1 - C.smooth((ta - 37.7) / 0.4)), up = C.easeOut((ta - 38.4) / 0.8); V.gate(op);
        V.cam(E.mixCam(E.aim(gx - 20, 1170, 1.25, 540, 820), E.aim(gx + 370, 985, 1.7, 540, 800), E.k(ta, 37.6, 1.2)));
        A.set(Object.assign({}, w < 1 ? C.walk(tl * 1.6, 0.8) : {}, { opacity: 1 - C.smooth((ta - 37.4) / 0.2), x: C.lerp(gx - 190, gx, w), y: C.lerp(FY - 40, V.base + 6, w), scale: C.lerp(1.0, 0.86, w), turn: 0.3, look: [0.4, 0.3], blink: B(ta, 13), mouth: 'smile', arms: baby(A, h, 0, ta) }));
        const wow = C.smooth((ta - 39.4) / 0.3), hy = C.lerp(1130, 985, up); D.set(Object.assign(E.headAt(D, gx + 370, hy, 1.02), { turn: C.lerp(-0.1, 0.1, wow), look: [0, 0.4 * (1 - wow)], wide: wow, blink: wow ? 0 : B(ta, 14), mouth: wow > 0.5 ? 'wow' : 'flat', mouthOpen: 0.5, browRaise: wow, arms: E.HANG })); hd.setAttribute('transform', `translate(${gx + 370},${V.base - 346})`); hd.setAttribute('opacity', up > 0.4 ? 1 : 0); };
    }
    function reveal(G) {
      const V = E.garden(G), M = C.makeChar(V.L.chars, CAST.celia); E.dirt(M); const h = E.hold(M, 1), f = E.flower(V.L.chars, { type: 'girassol', h: 170 });
      return (tl, ta) => { V.update(ta); let c = E.mixCam(E.aim(-120, 1230, 1.5, 540, 820), E.aim(980, 1230, 1.5, 540, 820), E.k(ta, 40.9, 3.4)); c = E.mixCam(c, E.aim(540, 1220, 1.75, 540, 800), E.k(ta, 44.2, 1.6)); V.cam(E.mixCam(c, E.aim(560, 1235, 2.1, 540, 800), E.k(ta, 46.2, 2)));
        const ms = { x: 480, y: FY + 88, scale: 1.08, legs: E.KNEEL }, pt = Math.sin(ta * 5) * 10; f.set(1); f.G.setAttribute('transform', `translate(640,1584) rotate(${Math.sin(ta * 5) * 2})`);
        M.set(Object.assign(ms, { turn: 0.4, look: [0.5, 0.7], blink: B(ta, 15), mouth: 'smile', squint: 0.3, lean: 6, arms: { L: E.at(M, ms, 1, 612, 1545 + pt), R: E.at(M, ms, -1, 540, 1555 - pt) } })); void h; };
    }
    function give(G) {
      const V = E.garden(G), A = C.makeChar(V.L.chars, CAST.olavo), M = C.makeChar(V.L.chars, CAST.celia); E.dirt(M); const h = E.hold(A, 1), f = E.flower(h.G, { type: 'rosa', h: 150 }), hm = E.hold(M, -1), fm = E.flower(hm.G, { type: 'rosa', h: 150 }); f.set(0.05); fm.set(0.05);
      return (tl, ta) => { V.update(ta); const take = ta > 53.2, as = { x: 390, y: FY + 40, scale: 1.02 }, ms = { x: 700, y: FY + 50, scale: 1.05 }, up = C.smooth((ta - 49.8) / 0.6), rc = C.smooth((ta - 52.4) / 0.6);
        let c = E.mixCam(E.aim(500, 1170, 1.45, 540, 800), E.aim(480, 1160, 1.75, 540, 800), E.k(ta, 49, 3)); V.cam(E.mixCam(c, E.aim(640, 1190, 2.0, 540, 800), E.k(ta, 53, 1.2)));
        const la = E.at(A, as, 1, C.lerp(440, 530, up), C.lerp(1400, 1330, up)); h.up(la, 0); h.G.setAttribute('opacity', take ? 0 : 1); const ra = E.at(M, ms, -1, C.lerp(640, C.lerp(545, 610, C.smooth((ta - 53.3) / 0.6)), rc), C.lerp(1420, take ? C.lerp(1330, 1440, C.smooth((ta - 53.3) / 0.6)) : 1330, rc)); hm.up(ra, (take ? -26 * C.smooth((ta - 53.3) / 0.6) : 0) + Math.sin(ta * 1.7) * 6); hm.G.setAttribute('opacity', take ? 1 : 0);
        A.set(Object.assign(as, { turn: 0.45, look: [0.7, 0], blink: B(ta, 16), mouth: 'smile', browRaise: 0.4, browWorry: 0.4, arms: { L: la, R: { sh: 8, el: -8, hand: 0 } } }, talk('o02', ta)));
        M.set(Object.assign(ms, { turn: -0.4, look: [-0.4, take ? 0.5 : 0], blink: B(ta, 17), mouth: take ? 'bigsmile' : 'smile', squint: take ? 0.4 : 0.1, browRaise: 0.4, tilt: take ? -5 : 0, arms: { L: take ? E.reach(M, 1, -20, M.dims.shY + 62) : { sh: -8, el: -10, hand: 0 }, R: ra } }, talk('c01', ta))); };
    }
    const run = C.shots(svg, [{ t0: 30.8, t1: 36.0, build: walk }, { t0: 36.0, t1: 40.75, build: gate }, { t0: 40.75, t1: 48.85, build: reveal }, { t0: 48.85, t1: 999, build: give }]);
    T.finish(svg, 'day'); return tl => run(tl + this.T0);
  } };
})();
