/* Toda noite, uma janela */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = 0, T1 = s('n06') - .6;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c1 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    const DX = 700, DY = 1090;
    // o desenho no muro, com a tinta por cima
    const painel = (V, kind, x, y, sc) => { const q = g(V.L.des, { transform: `translate(${x || DX},${y || DY})` }), d = E.des(q, kind), t = E.tinta(V.L.des, x || DX, y || DY); void d; return { q, tinta: t, pop(k) { q.setAttribute('transform', `translate(${x || DX},${y || DY}) scale(${(sc || 1) * Math.max(.001, C.easeOutBack(k))})`); } }; };
    // o velho passando o rolo: braço direito da tela segue o rolo
    const pinta = (A, V, r, pos, ta, o) => { V.cb = V.cb || E.cabo(V.L.near); const st = Object.assign({ x: 290, y: 1610, scale: 1.14, turn: .3, look: [.8, -.2], blink: B(ta, 3), mouth: 'frown', browAngry: .5 }, o || {}), hx = 415 + (pos[0] - DX) * .1, hy = 1275 + (pos[1] - DY) * .12; st.arms = { L: E.at(A, st, 1, hx, hy), R: HG.R }; A.set(st); V.cb(hx, hy, pos[0], pos[1] + 70); r(pos[0], pos[1] - 20); };
    function surge(G) { const V = E.muro(G, { night: 1 }), d = painel(V, 'mar', 540), L = mk(V.L.chars, 'lia'); E.pincel(L, -1, '#4a8ae0'); return (tl, ta) => { d.pop(cl(ta, W('n01', 'desenhava') - .25, .6)); d.tinta(0); const go = cl(ta, W('n01', 'no', 1) - .1, 1.5), st = Object.assign(go > 0 ? C.walk(ta * 2.3, .9) : {}, { x: L_(850, 1500, go), y: 1620, scale: 1.1, turn: go > 0 ? .3 : -.3, look: go > 0 ? [.8, 0] : [-.8, -.3], blink: B(ta, 1), mouth: 'smile' }); if (!go) st.arms = { L: HG.L, R: { sh: 96 + Math.sin(ta * 9) * 14, el: 14, hand: 0 } }; L.set(st); V.cam(E.aim(560, 1130, 1.12 + tl * .02, 540, 860)); }; }
    function apaga(G) { const V = E.muro(G), d = painel(V, 'mar'), A = mk(V.L.chars, 'velho'), r = E.rolo(V.L.front); return (tl, ta) => { pinta(A, V, r, d.tinta(cl(tl, .25, 2.4)), ta); V.cam(E.aim(560, 1140, 1.12, 540, 860)); }; }
    function branco(G) { const V = E.muro(G, { px: 930 }), A = mk(V.L.chars, 'velho'); return (tl, ta) => { const n = ta > W('n02', 'não') - .1; A.set({ x: 500, y: 1610, scale: 1.18, turn: n ? Math.sin(ta * 8) * .22 : 0, look: [0, 0], blink: ta > W('n02', 'muro', 1) && ta < W('n02', 'muro', 1) + .25 ? 1 : B(ta, 4), mouth: 'frown', browAngry: .6, arms: { L: { sh: 28, el: 60, hand: 0 }, R: { sh: -28, el: -60, hand: 0 } } }); V.cam(E.mixCam(E.aim(500, 1150, 1.35, 540, 850), E.aim(690, 1160, 1.2, 540, 850), E.k(ta, W('n02', 'não') - .4, .8))); }; }
    const noite = kind => G => { const V = E.muro(G, { night: 1 }), d = painel(V, kind, 540, 1080, 1.25); return (tl) => { d.pop(cl(tl, .05, .45)); d.tinta(0); V.cam(E.aim(540, 1080, 1.28 + tl * .05, 540, 830)); }; };
    function apaga2(G) { const V = E.muro(G), d = painel(V, 'mar'), A = mk(V.L.chars, 'velho'), r = E.rolo(V.L.front); return (tl, ta) => { pinta(A, V, r, d.tinta(cl(tl, 0, 1.4)), ta); V.cam(E.aim(560, 1130, 1.25, 540, 860)); }; }
    function quase(G) { const V = E.muro(G), d = painel(V, 'chapeu', 760), A = mk(V.L.chars, 'velho'), r = E.rolo(V.L.front); return (tl, ta) => { const m = W('n04', 'mas') - .1; if (ta < m) { d.tinta(0); r(-900, 0); if (V.cb) V.cb(-900, 0, -900, 0); const q = ta > W('n04', 'ri') - .35; A.set({ x: 400, y: 1610, scale: 1.18, turn: q ? 0 : .3, look: q ? [0, .1] : [.8, -.1], tilt: q ? Math.sin(ta * 26) * 1.4 : 0, blink: q ? 0 : B(ta, 5), mouth: q ? 'M' : 'flat', browRaise: q ? .7 : .2, arms: { L: { sh: 28, el: 60, hand: 0 }, R: { sh: -28, el: -60, hand: 0 } } }); V.cam(E.aim(530, 1130, 1.3, 540, 850)); } else { pinta(A, V, r, d.tinta(cl(ta, m, 1.9)), ta, { mouth: 'frown' }); V.cam(E.aim(560, 1130, 1.15, 540, 860)); } }; }
    function espera(G) { const V = E.muro(G, { night: 1, px: 700 }), A = mk(V.L.front, 'velho'), ms = [...Array(6)].map((_, i) => el('circle', O({ cx: -30 + i * 92, cy: 1720 - (i % 2) * 44, r: 88, fill: '#2f5a49', 'stroke-width': 7 }), V.L.front)); void ms; E.mangueira(A, 1); const N = E.nite(V.L.fx, 0, '#3a4488'); return (tl, ta) => { N.setAttribute('opacity', k01(ta, W('n05', 'luz') - .1, .2) * .55); const m = ta > W('n05', 'com') - .2; const st = { x: 380, y: 1690, scale: 1.2, turn: Math.sin(ta * 1.2) * .3, look: [Math.sin(ta * 1.2) * .9, 0], wide: .3, blink: B(ta, 6), mouth: 'flat', browAngry: .8 }; st.arms = { L: { sh: -14, el: m ? -24 : 0, hand: 0 }, R: HG.R }; A.set(st); V.cam(E.aim(430, 1200, 1.15 + tl * .035, 540, 860)); }; }
    const run = C.shots(svg, [{ t0: 0, t1: W('n01', 'e') - .3, build: surge },
      { t0: W('n01', 'e') - .3, t1: s('n02') - .45, build: apaga },
      { t0: s('n02') - .45, t1: s('n03') - .45, build: branco },
      { t0: s('n03') - .45, t1: W('n03', 'passei') - .2, build: noite('mar') },
      { t0: W('n03', 'passei') - .2, t1: W('n03', 'segunda') - .4, build: apaga2 },
      { t0: W('n03', 'segunda') - .4, t1: W('n03', 'terceira') - .4, build: noite('baleia') },
      { t0: W('n03', 'terceira') - .4, t1: s('n04') - .4, build: noite('chapeu') },
      { t0: s('n04') - .4, t1: s('n05') - .5, build: quase },
      { t0: s('n05') - .5, t1: 999, build: espera }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
