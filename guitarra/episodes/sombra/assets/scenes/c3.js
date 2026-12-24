/* Atrás do muro */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n08') - .6, T1 = s('n11') - .6;
  // o ponto de venda: guarda-sol, sombra no chão, placa e o Tico
  const ponto = (V, x) => { E.sombraC(V.L.near, x, 1540, 1.2); const u = E.guarda(V.L.chars), P = E.placa(V.L.front), A = mk(V.L.chars, 'tico'); u.setAttribute('transform', `translate(${x + 100},1550) scale(1.18)`); P.q.setAttribute('transform', `translate(${x - 250},1650) scale(1.05)`); return { u, P, A, x }; };
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el, ponto];
  S.c3 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    function latas(G) { const V = E.terreno(G), A = mk(V.L.chars, 'tico'); return (tl, ta) => { A.set({ x: 700, y: 1560, scale: 1.1, turn: -.3, look: [-.6, .8], blink: B(ta, 13), mouth: 'smile', arms: HG }); V.cam(E.mixCam(E.aim(L_(60, 560, C.ease(cl(tl, 0, 3.4))), 1330, 1.0, 540, 850), E.aim(600, 1500, 1.4, 540, 960), E.k(ta, w('n08', 8) - .1, 1.3))); }; }
    const dupla = (G, dois) => { const V = E.terreno(G), A = mk(V.L.chars, 'tico'), r = E.regador(A.armL.hand), gt = E.gotas(V.L.front, 9), N = mk(V.L.chars, 'eu'), r2 = dois ? E.regador(N.armR.hand) : null, g2 = dois ? E.gotas(V.L.front, 9) : null; r.setAttribute('transform', 'translate(26,40) rotate(24)'); if (r2) r2.setAttribute('transform', 'translate(-26,40) scale(-1,1) rotate(24)'); return { V, A, r, gt, N, r2, g2 }; };
    const TP = { x: 700, y: 1600, scale: 1.3 }, NP = { x: 290, y: 1600, scale: 1.3 };
    function rega(G) { const c = dupla(G); return (tl, ta) => { c.A.set(Object.assign({}, TP, { turn: .25, look: [.6, .9], blink: B(ta, 14), mouth: 'neutral', browWorry: .5, arms: { L: { sh: -52, el: -14, hand: 0 }, R: HG.R } })); c.gt(ta, 985, 1330, 150, 1); c.N.set(Object.assign({}, NP, { turn: .35, look: [.8, 0], wide: .4, blink: B(ta, 15), mouth: 'O', mouthOpen: .07, browRaise: .5, arms: HG })); c.V.cam(E.aim(L_(560, 620, cl(tl, 0, 3)), 1260, 1.08, 540, 860)); }; }
    // o avô e o enterro sem sombra
    function conta(G) { const c = dupla(G), a = E.tear(c.V.L.fx); return (tl, ta) => { const t = fala('k01', ta); c.A.set(Object.assign({}, TP, { turn: .15, look: [.3, .8], blink: B(ta, 16), mouth: t ? E.sayT(ta, 12) : 'frown', mouthOpen: .3, browWorry: 1, arms: { L: HG.L, R: HG.R } })); a.set(c.A, null, cl(ta, w('k01', 4), 1.5), 1); c.N.set(Object.assign({}, NP, { turn: .35, look: [.8, 0], blink: B(ta, 17), mouth: 'frown', browWorry: .8, arms: HG })); c.gt(ta, 0, 0, 0, 0); c.V.cam(E.aim(690, 1200, 1.75 + tl * .03, 540, 830)); }; }
    function enterro(G) { const V = E.terreno(G), h = E.calor({ L: { fx: V.L.fx, near: V.L.far } }, .3), A = mk(V.L.chars, 'vo'), Z = mk(V.L.chars, 'tico'), a = E.tear(V.L.fx), ch = g(V.L.front); V.LT.forEach(l => l.q.setAttribute('opacity', 0)); el('path', O({ d: 'M -120 0 Q -110 -34 0 -34 Q 110 -34 120 0 Z', fill: '#e8c878', 'stroke-width': 7 }), ch); el('path', O({ d: 'M -62 -28 Q -58 -92 0 -92 Q 58 -92 62 -28 Z', fill: '#e8c878', 'stroke-width': 7 }), ch); el('path', { d: 'M -60 -40 H 60', stroke: '#8a5a3a', 'stroke-width': 14 }, ch); ch.setAttribute('transform', 'translate(250,1650) scale(1.2)'); return (tl, ta) => { h(ta); A.set({ x: 560, y: 1580, scale: 1.18, look: [-.6, .8], blink: Math.sin(ta * 2) > .3 ? 1 : 0, mouth: 'frown', browWorry: 1, tilt: -3, arms: { L: HG.L, R: E.reach(A, -1, -34, A.hy + 40) } }); a.set(A, null, cl((ta - s('k01')) % 1.6, 0, 1.5), -1); Z.set({ x: 800, y: 1610, scale: 1.2, turn: -.3, look: [-.8, -.5], blink: B(ta, 18), mouth: 'frown', browWorry: 1, arms: { L: HG.L, R: E.reach(Z, -1, -60, Z.hy + 130) } }); V.cam(E.aim(580, 1220, 1.15 + tl * .025, 540, 850)); }; }
    function pega(G) { const c = dupla(G, 1); return (tl, ta) => { const k = ta > w('n10', 8) - .2; c.r2.setAttribute('opacity', k ? 1 : 0); c.N.set(Object.assign({}, NP, { turn: k ? -.2 : .35, look: k ? [-.5, .9] : [.7, .4], blink: B(ta, 19), mouth: k ? 'smile' : 'frown', browWorry: k ? .3 : 1, arms: { L: HG.L, R: k ? { sh: L_(6, 52, C.easeOut(cl(ta, w('n10', 8) - .2, .5))), el: 14, hand: 0 } : HG.R } })); c.g2(ta, 0, 1330, 150, ta > w('n10', 10)); const lk = ta > w('n10', 10); c.A.set(Object.assign({}, TP, { turn: lk ? -.35 : .2, look: lk ? [-.8, 0] : [.5, .8], blink: B(ta, 20), mouth: lk ? 'smile' : 'frown', browWorry: lk ? .4 : 1, arms: { L: { sh: -52, el: -14, hand: 0 }, R: HG.R } })); c.gt(ta, 985, 1330, 150, 1); c.V.cam(E.aim(490, 1240, .98, 540, 860)); }; }
    const run = C.shots(svg, [{ t0: s('n08') - .6, t1: s('n09') - .5, build: latas },
      { t0: s('n09') - .5, t1: s('k01') - .3, build: rega },
      { t0: s('k01') - .3, t1: w('k01', 6) - .2, build: conta },
      { t0: w('k01', 6) - .2, t1: s('n10') - .6, build: enterro },
      { t0: s('n10') - .6, t1: 999, build: pega }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
