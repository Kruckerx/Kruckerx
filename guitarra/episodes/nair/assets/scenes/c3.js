/* O banco do lado */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n09') - .6, T1 = s('n11') - .9;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c3 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    function estrada(G) { const V = E.estrada(G), t = E.caminhao(V.L.chars, '#e0584a', [[262, '#e8b98f', '#6a3a20'], [186, '#b5774c', '#ffc93c']], '#f4ead0'); S.text(V.L.chars, 0, 0, '', 10, '#fff'); return (tl, ta) => { V.roda(ta * 900); t(600 + Math.sin(ta) * 14, 1640 + Math.sin(ta * 14) * 3, 1.0 + tl * .012, ta * 900); }; }
    const bol = (G, o) => { const V = E.cabine(G, Object.assign({ dusk: 1, seed: 11 }, o)); return V; };
    function juntos(G) { const V = bol(G), M = mk(V.M, 'marido'), N = mk(V.M, 'nairJ'), nt = E.notes(V.L.fx, 4), h = E.heart(V.L.fx); return (tl, ta) => { E.rodas(V, ta, 420); nt(ta, 540, 760, 1); E.lado(M, ta, { tilt: Math.sin(ta * 4) * 6, look: [.6, 0], turn: .2, blink: Math.sin(ta * 2) > .7 ? 1 : 0, mouth: E.say(ta, 9), mouthOpen: .5, browRaise: .4 }); E.dirige(N, ta, { tilt: Math.sin(ta * 4 + .5) * 6, look: [-.6, 0], turn: -.15, blink: B(ta, 20), mouth: E.say(ta + .1, 9), mouthOpen: .5 }); const q = cl(tl, .5, 1.6); h.setAttribute('transform', `translate(540,${880 - q * 120}) scale(${1.1 * Math.sin(q * Math.PI)})`); V.cam(E.aim(530, 990, 1.2, 540, 850), ta); }; }
    function vazio(G) { const V = bol(G), mg = g(V.M), M = mk(mg, 'marido'), N = mk(V.M, 'nair'), a = E.tear(V.L.fx); return (tl, ta) => { const v = W('n10', 'vendeu') - .1; E.rodas(V, tl, 240 * (1 - k01(ta, v - 1, 1.2)) + 1); E.lado(M, 0, { look: [.6, 0], turn: .2, blink: 0, mouth: 'smile' }); mg.setAttribute('opacity', 1 - cl(ta, W('n10', 'morreu') - .1, .9)); const o = ta > W('n10', 'banco') - .3; E.dirige(N, 0, { look: o ? [-.8, .2] : [0, .3], turn: o ? -.3 : 0, blink: B(ta, 21), mouth: 'frown', browWorry: 1 }); a.set(N, null, cl(ta, W('n10', 'ficou'), 1.7), -1); V.cam(E.mixCam(E.aim(560, 990, 1.15, 540, 850), E.aim(430, 1000, 1.35, 540, 850), E.k(ta, W('n10', 'banco') - .4, 1.2)), 0); }; }
    function pede(G) { const V = E.cabine(G, { seed: 5 }), X = mk(V.M, 'exa'), N = mk(V.M, 'nair'), a = E.tear(V.L.fx), b = E.tear(V.L.fx); return (tl, ta) => { E.rodas(V, 0, 0); const t = fala('d03', ta), q = ta > W('d03', 'se', 1) - .2; E.lado(X, 0, { look: [.8, 0], turn: .3, blink: B(ta, 22), mouth: ta > W('d03', 'sentar') ? 'frown' : 'neutral', browWorry: ta > W('d03', 'sentar') ? 1 : .4 }); E.dirige(N, 0, { look: q ? [-.8, 0] : [-.2, .7], turn: q ? -.3 : -.05, blink: B(ta, 23), mouth: t ? E.sayT(ta, 11) : 'frown', mouthOpen: .3, browWorry: 1 }); a.set(N, null, cl(ta, W('d03', 'sentar'), 1.8), -1); b.set(N, null, cl(ta, W('d03', 'fazer'), 1.8), 1); V.cam(E.mixCam(E.aim(560, 1000, 1.2, 540, 850), E.aim(720, 960, 1.7, 540, 850), E.k(ta, W('d03', 'alguém') - .3, 1.6)), 0); }; }
    const run = C.shots(svg, [{ t0: s('n09') - .6, t1: W('n09', 'com') - .3, build: estrada },
      { t0: W('n09', 'com') - .3, t1: s('n10') - .5, build: juntos },
      { t0: s('n10') - .5, t1: s('d03') - .5, build: vazio },
      { t0: s('d03') - .5, t1: 999, build: pede }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
