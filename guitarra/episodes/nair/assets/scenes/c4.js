/* O outro lado da folha */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n11') - .9, T1 = s('n13') - .9;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c4 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    const cena = G => { const V = E.patio(G), c = E.carro(V.L.mid, []), X = mk(V.L.chars, 'exa'), N = mk(V.L.chars, 'nair'); c.set(1050, 1500, 1.0, 0, 0, 1); return { V, X, N }; };
    function pega(G) { const c = cena(G), pr = E.prancha(c.X, -1), cn = E.cone(c.V.L.front, 130, 1700, 1.1); cn(0); return (tl, ta) => { pr(-18); const w = ta > W('n11', 'escrevi') - .3; const st = { x: 690, y: 1610, scale: 1.14, turn: w ? 0 : -.2, look: w ? [-.3, .8] : [-.7, .1], blink: B(ta, 25), mouth: 'neutral', browWorry: .5 }; st.arms = { R: E.reach(c.X, -1, -34, c.X.hy + 190), L: w ? E.reach(c.X, 1, 6 + Math.sin(ta * 15) * 7, c.X.hy + 205) : HG.L }; c.X.set(st); c.N.set({ x: 360, y: 1620, scale: 1.16, turn: .2, look: [.6, w ? .2 : -.2], blink: B(ta, 26), mouth: 'neutral', browWorry: 1, arms: { L: E.reach(c.N, 1, 20, c.N.hy + 190), R: E.reach(c.N, -1, -20, c.N.hy + 190) } }); c.V.cam(E.mixCam(E.aim(530, 1180, 1.12, 540, 850), E.aim(620, 1130, 1.5, 540, 850), E.k(ta, W('n11', 'escrevi') - .4, .8))); }; }
    const papel = (G, vira) => { const V = E.mesa(G), f = E.folha(g(V.L.m, { transform: 'translate(540,850)' })), ca = E.carimbo(f.f, 'APROVADA', '#2f9a4e', 540); return (tl, ta) => { ca(0, 190, vira ? 1 : cl(ta, W('n11', 'aprovada') - .05, .3), -9); if (vira) f.vira(C.ease(cl(ta, W('n12', 'virei') - .1, .8))); else f.vira(0); V.cam(E.aim(540, 850, (vira ? 1.02 : 1.08) + tl * .03, 540, 800)); }; };
    function carimba(G) { return papel(G, 0); }
    function adeus(G) { const c = cena(G), pr = E.prancha(c.N, 1), a = E.tear(c.V.L.fx); return (tl, ta) => { pr(16); c.X.set({ x: 760, y: 1610, scale: 1.1, turn: -.3, look: [-.7, .2], blink: B(ta, 27), mouth: 'smile', browWorry: .3, arms: HG }); c.N.set({ x: 450, y: 1620, scale: 1.2, tilt: -3, look: [.2, .85], blink: Math.sin(ta * 2) > .75 ? 1 : 0, mouth: 'frown', browWorry: 1, arms: { L: E.reach(c.N, 1, 30, c.N.hy + 190), R: E.reach(c.N, -1, -10, c.N.hy + 215) } }); a.set(c.N, null, cl(ta, W('n11', 'olha') - .5, 1.8), 1); c.V.cam(E.aim(470, 1150, 1.5 + tl * .05, 540, 850)); }; }
    function contrato(G) { return papel(G, 1); }
    function abraco(G) { const c = cena(G), h = E.heart(c.V.L.fx), a = E.tear(c.V.L.fx); return (tl, ta) => { const k = k01(tl, .25, .5); c.X.set({ x: L_(720, 620, k), y: 1610, scale: 1.14, turn: -.2, tilt: -5 * k, look: [-.7, .3], blink: k > .6 ? 1 : 0, mouth: 'bigsmile', arms: { L: HG.L, R: { sh: 10 + 34 * k, el: 24 * k, hand: 0 } } }); c.N.set({ x: L_(400, 470, k), y: 1620, scale: 1.18, turn: .2, tilt: 6 * k, look: [.6, -.4], blink: k > .6 ? 1 : 0, mouth: 'bigsmile', browWorry: 1, arms: { L: { sh: -10 - 34 * k, el: -20 * k, hand: 0 }, R: HG.R } }); a.set(c.N, null, cl(tl, .2, 1.6), -1); const q = cl(tl, .3, 1.5); h.setAttribute('transform', `translate(545,${1000 - q * 130}) scale(${1.2 * Math.sin(q * Math.PI)})`); c.V.cam(E.aim(540, 1150, 1.4, 540, 850)); }; }
    const run = C.shots(svg, [{ t0: s('n11') - .9, t1: W('n11', 'aprovada') - .4, build: pega },
      { t0: W('n11', 'aprovada') - .4, t1: W('n11', 'ela') - .35, build: carimba },
      { t0: W('n11', 'ela') - .35, t1: s('n12') - .45, build: adeus },
      { t0: s('n12') - .45, t1: e('n12') + .25, build: contrato },
      { t0: e('n12') + .25, t1: 999, build: abraco }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
