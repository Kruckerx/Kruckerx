/* CENA 5 — "esse aqui ainda tem jeito"; os dois na floricultura; a placa */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {};
  const TOT = window.TIMING.total, BLK = window.TIMING.black;
  S.c5 = { T0: 108.7, dur: TOT - 108.7, build(svg) {
    E.defs(svg);
    function line(G) {
      const V = E.sick(G), M = V.M, tr = E.tear(V.L.fx), tr2 = E.tear(V.L.fx), hs = [0, 1, 2].map(() => E.heart(V.L.fx)); V.cl.setAttribute('opacity', 0);
      return (tl, ta) => { let c = E.mixCam(E.aim(560, 1180, 2.2, 540, 800), E.aim(545, 1185, 2.35, 540, 800), tl / 2); c = E.mixCam(c, E.aim(440, 1180, 1.95, 540, 800), E.k(ta, 110.6, 1.4)); V.cam(c); const sm = C.smooth((ta - 112.2) / 0.6);
        const bs = V.bed({ turn: 0.35, look: [0.8, -0.05], sleepy: C.lerp(0.35, 0.1, sm), blink: B(ta, 41), mouth: sm > 0.4 ? 'bigsmile' : 'flat', squint: sm * 0.4, browWorry: 1, browRaise: 0.4 }); tr.set(V.A, bs, (ta - 112.0) / 1.7, 1); void tr2;
        const ms = { x: 580, y: FY + 40, scale: 1.05 }, to = C.smooth((ta - 110.8) / 0.6); M.set(Object.assign(ms, { lean: -4 * to, turn: C.lerp(0.1, -0.5, to), look: [C.lerp(0, -0.8, to), 0.1 * to], blink: B(ta, 42), mouth: 'smile', browRaise: 0.5, tilt: Math.sin(C.clamp((ta - 109.1) / 1.3, 0, 1) * Math.PI * 3) * 5, arms: { L: { sh: -8, el: 8, hand: 0 }, R: E.at(M, ms, -1, C.lerp(505, 425, to), C.lerp(1330, 1250, to)) } }, talk('c03', ta)));
        hs.forEach((h, i) => { const k = (ta - 112.6 - i * 0.35) / 1.8; h.setAttribute('transform', `translate(${420 + i * 46},${1050 - k * 130}) scale(${0.45 + 0.1 * i})`); h.setAttribute('opacity', k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0); }); };
    }
    function both(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi), A = C.makeChar(V.L.chars2, CAST.olavo), M = C.makeChar(V.L.chars2, CAST.celia), h = E.hold(M, 1), f = E.flower(h.G, { type: 'rosa', h: 140 });
      return (tl, ta) => { const w = C.clamp((ta - 114.6) / 3.6, 0, 1), wk = w < 1 ? C.walk(tl * 1.4, 0.7) : {}; V.day.textContent = '28'; V.update(ta, { door: C.smooth((ta - 114.2) / 0.3) * (1 - C.smooth((ta - 117) / 0.5)), ring: E.on(ta, 114.2, 116, 0.3) }); V.cam(E.mixCam(E.aim(250, 1150, 1.5, 540, 800), E.aim(470, 1140, 1.4, 540, 800), E.k(ta, 115.4, 2.2)));
        const as = { x: C.lerp(70, 235, C.smooth(w)), y: FY + 34, scale: 1.02 }, ms = { x: C.lerp(200, 400, C.smooth(w)), y: FY + 50, scale: 1.05 }, gv = C.smooth((ta - 118.3) / 0.5), la = gv > 0 ? E.at(M, ms, 1, C.lerp(460, 560, gv), C.lerp(1400, 1310, gv)) : (w < 1 ? wk.arms.L : { sh: -8, el: -8, hand: 0 }); h.up(la, 0); f.set(1); h.G.setAttribute('opacity', C.smooth((ta - 114.2) / 0.1));
        A.set(Object.assign({}, wk, as, { turn: 0.45, look: [0.6, 0], blink: B(ta, 43), mouth: 'bigsmile', squint: 0.35, arms: { L: E.at(A, as, 1, ms.x - 58, 1365), R: { sh: 8, el: -8, hand: 0 } } })); M.set(Object.assign({}, wk, ms, { turn: 0.45, look: [0.7, 0], blink: B(ta, 44), mouth: 'bigsmile', squint: 0.3, browRaise: 0.4, arms: { L: la, R: { sh: 14, el: 4, hand: 0 } } }));
        D.set({ x: 830, y: FY, scale: 1, turn: -0.45, look: [-0.7, 0], blink: B(ta, 45), mouth: 'bigsmile', squint: 0.3, browRaise: 0.7, arms: ta > 115.6 && ta < 118 ? { L: { sh: -8, el: -8, hand: 0 }, R: { sh: 135 + Math.sin(ta * 9) * 10, el: 18, hand: 0 } } : E.HANG }); };
    }
    function sign(G) {
      const V = E.vitrine(G), N = C.makeChar(V.L.chars, CAST.menina), h = E.hold(N, 1), f = E.flower(h.G, { type: 'girassol', h: 130 }), vs = []; for (let i = 0; i < 5; i++) { const x = 350 + i * 135, G1 = g(V.L.chars, { transform: `translate(${x},${FY + 60})` }), fl = E.rflower(g(G1, { transform: 'translate(0,-70)' }), [3, 21, 8, 44, 65][i], 140); el('path', O({ d: 'M -44 -86 L 44 -86 L 34 0 L -34 0 Z', fill: ['#c4573a', '#d97b4f'][i % 2] }), G1); vs.push([fl, G1]); }
      V.L.chars.appendChild(N.root);
      return (tl, ta) => { let c = E.mixCam(E.aim(540, 1080, 1.0, 540, 960), E.aim(540, 940, 1.35, 540, 700), E.k(ta, 121.6, 2.4)); c = E.mixCam(c, E.aim(540, 1010, 1.0, 540, 860), E.k(ta, 125.7, 1.6)); V.cam(c); vs.forEach(([fl], i) => fl.set(C.smooth((ta - 125.5 - i * 0.28) / 0.8)));
        const w = C.clamp((ta - 120.6) / 1.4, 0, 1), wk = w < 1 ? C.walk(tl * 2, 0.9) : {}, ns = { x: C.lerp(-100, 170, w), y: FY + 90, scale: 1.05 }, a = E.reach(N, 1, 48, N.dims.shY + 16); h.up(a, 0); f.set(C.smooth((ta - 126.4) / 0.9));
        N.set(Object.assign({}, wk, ns, { turn: 0.4, look: [0.5, -0.5], blink: B(ta, 46), mouth: ta > 126 ? 'bigsmile' : 'smile', browRaise: 0.5, arms: { L: a, R: { sh: 8, el: -8, hand: 0 } } })); };
    }
    function end(G) {
      el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#fbf0dc' }, G); for (let i = 0; i < 40; i++) { const r = C.rng(330 + i); el('circle', { cx: r() * 1080, cy: r() * 1920, r: 8 + r() * 18, fill: ['#ffd1e0', '#bfe0cc', '#ffe6a8'][i % 3], opacity: 0.7 }, G); } const f = E.flower(g(G, { transform: 'translate(540,900) scale(2.3)' }), { type: 'rosa', h: 210 }), a = S.text(G, 540, 1090, 'as flores mortas', 88, '#c0392b', { stroke: '#fffaf0' }), b = S.text(G, 540, 1195, 'de sexta-feira', 88, '#c0392b', { stroke: '#fffaf0' }), c = S.text(G, 540, 1320, 'ainda tem jeito.', 62, '#4f8a5b', { stroke: 'none' }), fd = E.fade(G, '#000');
      return (tl, ta) => { f.set(C.smooth((tl - 0.3) / 1.3)); [a, b, c].forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - [0.05, 0.18, 1.1][i]) / 0.3))); fd(C.smooth((ta - TOT + 0.35) / 0.3)); };
    }
    const rn = C.shots(svg, [{ t0: 108.7, t1: 114.2, build: line }, { t0: 114.2, t1: 120.6, build: both }, { t0: 120.6, t1: BLK, build: sign }, { t0: BLK, t1: 999, build: end }]);
    T.finish(svg, 'shop'); return tl => rn(tl + this.T0);
  } };
})();
