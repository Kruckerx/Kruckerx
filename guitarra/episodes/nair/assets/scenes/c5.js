/* Semana que vem eu volto */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n13') - .9, T1 = window.TIMING.total;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c5 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    const FL = [['alu', 560], ['f1', 740], ['f2', 930], ['f3', 1120], ['exa', 1310], ['f1', 1500], ['f2', 1690]];
    function fila(G) { const V = E.patio(G), N = mk(V.L.chars, 'nair'), pr = E.prancha(N, 1), F = FL.map(([n, x]) => [mk(V.L.chars, n), x]), cn = E.cone(V.L.front, 120, 1720, 1.1); cn(0); return (tl, ta) => { pr(14); N.set({ x: 330, y: 1620, scale: 1.16, turn: .15, look: [.6, .1], blink: B(ta, 30), mouth: 'bigsmile', browRaise: .3, arms: { L: E.reach(N, 1, 34, N.hy + 200), R: { sh: 30, el: -70, hand: 0 } } }); F.forEach(([c, x], i) => c.set({ x, y: 1600, scale: 1.1, turn: -.25, look: [-.7, .1], tilt: Math.sin(ta * 2 + i) * 2, blink: B(ta, 31 + i), mouth: i % 2 ? 'bigsmile' : 'smile', arms: HG })); V.cam(E.mixCam(E.aim(420, 1170, 1.25, 540, 850), E.aim(1060, 1200, 1.0, 540, 860), E.k(ta, W('n13', 'quinta') - .5, 2))); }; }
    function sorri(G) { const V = E.patio(G), F = [['f3', 200], ['f2', 430], ['alu', 660], ['f1', 880]].map(([n, x]) => [mk(V.L.chars, n), x]); return (tl, ta) => { const k = ta > W('n14', 'ninguém') - .1; F.forEach(([c, x], i) => c.set({ x, y: 1600, scale: 1.14, look: k ? [i < 2 ? .6 : -.6, 0] : [0, 0], turn: k ? (i < 2 ? .2 : -.2) : 0, blink: B(ta, 40 + i), mouth: k ? 'bigsmile' : 'neutral', browRaise: k ? .7 : 0, arms: k ? { L: { sh: -30, el: -70, hand: 0 }, R: { sh: 30, el: 70, hand: 0 } } : HG })); V.cam(E.aim(540, 1170, 1.08 + tl * .03, 540, 850)); }; }
    function derruba(G) { const V = E.patio(G), cn = E.cone(V.L.chars, 740, 1600, 1.35), c = E.carro(V.L.chars, [[86, '#6e4329', '#1e1614'], [30, '#e8b98f', '#ece8f0']]); return (tl, ta) => { const h = W('n14', 'cone') - .15, x = L_(80, 350, C.easeOut(cl(ta, h - 1.3, 1.5))); c.set(x, 1650, 1.25, 0, x, 1); cn(cl(ta, h, .5), 200, 96); V.cam(E.aim(600, 1290, 1.12, 540, 900)); }; }
    function volto(G) { const V = E.cabine(G, { seed: 3 }), N = mk(V.M, 'nair'), A = mk(V.M, 'alu'), fd = E.fade(G, '#17122a'), end = g(G), BK = window.TIMING.black, cn = E.cone(end, 540, 900, 1.7), b = E.bolo(g(V.L.dash, { transform: 'translate(320,1240)' })); void b; S.text(end, 540, 1090, 'reprovado', 132, '#ffdf6b'); S.text(end, 540, 1190, '(de propósito)', 62, '#fff6dc'); return (tl, ta) => { E.rodas(V, 0, 0); const t = fala('a01', ta), l = ta > W('n14', 'olhar') - .2, v = ta > W('a01', 'semana') - .1, z = ta > e('a01') - .1; E.dirige(A, 0, { look: l ? [-.8, .05] : [0, .3], turn: l ? -.3 : 0, blink: B(ta, 45), mouth: t ? E.say(ta, 12) : l ? 'bigsmile' : 'smile', mouthOpen: .5, browWorry: t && !v ? .9 : 0, browRaise: v ? .7 : .2 }); E.lado(N, 0, { look: z ? [0, 0] : [.7, 0], turn: z ? 0 : .25, tilt: z ? Math.sin(ta * 14) * 3 : 0, blink: z && ta < e('a01') + 1.2 ? 1 : B(ta, 46), mouth: z ? E.say(ta, 10) : 'smile', mouthOpen: .8, browRaise: t ? .6 : .2 }); cn(cl(ta, BK + .7, .5), 30, 90); V.cam(E.mixCam(E.aim(540, 990, 1.2, 540, 850), E.aim(330, 960, 1.6, 540, 850), E.k(ta, e('a01') - .1, .6)), 0); fd(k01(ta, BK - .7, .7)); end.setAttribute('opacity', k01(ta, BK - .1, .5)); }; }
    const run = C.shots(svg, [{ t0: s('n13') - .9, t1: s('n14') - .4, build: fila },
      { t0: s('n14') - .4, t1: W('n14', 'ontem') - .3, build: sorri },
      { t0: W('n14', 'ontem') - .3, t1: W('n14', 'olhar') - .2, build: derruba },
      { t0: W('n14', 'olhar') - .2, t1: 999, build: volto }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
