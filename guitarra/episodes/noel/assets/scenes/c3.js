/* O sapato do meu pai */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n06') - .6, T1 = s('n09') - .6;
  const noel = (p, k) => { const A = mk(p, k || 'noel'); E.gorro(A); A.mouthG.parentNode.appendChild(A.mouthG); return A; };
  // Papai Noel sentado no trono
  const senta = (A, o) => Object.assign(E.sit(A, 540, 1080, 1.12), { mouth: 'smile', arms: { L: E.reach(A, 1, 70, A.hy + 230), R: E.reach(A, -1, -70, A.hy + 230) } }, o);
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el, noel, senta, T];
  S.c3 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    function entra(G) { const V = E.fundos(G), ga = g(V.L.chars), A = mk(ga, 'pai'), M = mk(V.L.front, 'eu'), ar = g(V.L.front); for (const [x, y, r] of [[-60, 0, 90], [60, -10, 100], [160, 10, 80], [40, -60, 84]]) el('circle', O({ cx: x, cy: y, r, fill: '#2f5a49', 'stroke-width': 7 }), ar); ar.setAttribute('transform', 'translate(150,1680)'); return (tl, ta) => { V.tick(ta); const k = cl(ta, w('n06', 1) - .2, 2.6), en = cl(ta, w('n06', 8) - .1, .5), pt = k01(ta, w('n06', 5) - .1, .4) * (1 - k01(ta, w('n06', 10) + .15, .5)); V.porta(pt); A.set(Object.assign(k < 1 ? C.walk(ta * 1.5, .7) : {}, { x: L_(260, 720, C.easeOut(k)), y: 1530 - en * 70, scale: 1.05 - en * .08, turn: .3, look: [.7, 0], blink: B(ta, 13), mouth: 'neutral', arms: HG })); ga.setAttribute('opacity', 1 - cl(ta, w('n06', 9), .4)); M.set({ x: 230, y: 1720, scale: 1.25, turn: .35, look: [.8, -.4], wide: .4, blink: B(ta, 14), mouth: 'O', mouthOpen: .06, browRaise: .6, arms: HG }); V.cam(E.aim(L_(440, 540, cl(tl, 0, 4)), 1150, 1.02, 540, 850)); }; }
    function sai(G) { const V = E.fundos(G), gn = g(V.L.chars), N = noel(gn), M = mk(V.L.front, 'eu'); return (tl, ta) => { V.tick(ta); const pt = k01(ta, w('n07', 3) - .3, .4), k = C.easeOutBack(cl(ta, w('n07', 3) - .1, .7)); V.porta(pt); gn.setAttribute('opacity', ta > w('n07', 3) - .15 ? 1 : 0); N.set({ x: 720, y: L_(1450, 1560, k), scale: L_(.95, 1.12, k), look: [0, 0], blink: B(ta, 15), mouth: 'smile', arms: { L: { sh: 34, el: 100, hand: 0 }, R: HG.R } }); M.set({ x: 230, y: 1700, scale: 1.25, turn: .35, look: [.8, -.3], wide: .6 * pt, blink: 0, mouth: 'O', mouthOpen: .16 * pt, browRaise: .9 * pt, arms: HG }); V.cam(E.mixCam(E.aim(560, 1150, 1.05, 540, 850), E.aim(700, 1110, 1.5, 540, 840), E.k(ta, w('n07', 7) - .2, .9))); }; }
    function sapato(G) { const V = E.shop(G, { trono: 0 }), a = E.sapatoF(V.L.chars, 300, 1360, 1.0, 0), b = E.sapatoF(V.L.chars, 640, 1400, 1.12, 1); void a; return (tl, ta) => { V.tick(ta); b.f.setAttribute('transform', `translate(186,-10) scale(${1 + .16 * Math.sin(cl(ta, w('n07', 15) - .1, .5) * Math.PI)}) translate(-186,10)`); V.cam(E.mixCam(E.aim(520, 1270, 1.05, 540, 850), E.aim(790, 1370, 2.0, 540, 850), E.k(ta, w('n07', 15) - .4, .8))); }; }
    function rosto(G) { const V = E.shop(G, { trono: 0 }), M = mk(V.L.chars, 'eu'); return (tl, ta) => { V.tick(ta); const f = ta > w('n08', 3) - .2; M.set({ x: 540, y: 1600, scale: 1.4, look: f ? [.7, 0] : [0, .2], turn: f ? .25 : 0, blink: B(ta, 16), mouth: f ? 'neutral' : 'frown', browWorry: f ? 0 : 1, browAngry: f ? .5 : 0, arms: HG }); V.cam(E.aim(540, 1170, 1.6 - tl * .04, 540, 840)); }; }
    function fila(G) { const V = E.shop(G, { trono: 0 }), F = ['homem', 'gem1', 'gem2', 'men2', 'moca', 'eu', 'mina'].map((n, i) => [mk(V.L.chars, n), 1330 - i * 190, n]); E.cordao(V.L.front, -500, 1600, 1690); const r = g(V.L.fx), tx = S.text(r, 0, 26, '2h', 78, '#3a2a52', { stroke: 0, 'stroke-width': 0 }); r.insertBefore(el('circle', O({ cx: 0, cy: 0, r: 92, fill: '#fffaf0', 'stroke-width': 9 }), r), tx); return (tl, ta) => { V.tick(ta); F.forEach(([c, x, n], i) => { const t = n === 'eu', cs = Math.sin(ta * 1.3 + i * 1.7); c.set({ x, y: 1590, scale: 1.12, turn: .3, tilt: t ? 0 : cs * 4, look: [.7, cs * .3], blink: t ? B(ta, 17) : cs > .6 ? 1 : 0, mouth: t ? 'neutral' : cs > .3 ? 'O' : 'neutral', mouthOpen: .15, browAngry: t ? .4 : 0, arms: HG }); }); const k = C.easeOutBack(cl(ta, w('n08', 7) - .1, .4)); r.setAttribute('transform', `translate(620,830) scale(${k})`); V.cam(E.mixCam(E.aim(L_(1000, 420, C.ease(cl(tl, 0, 2.2))), 1200, 1.0, 540, 860), E.aim(400, 1230, 1.3, 540, 850), E.k(ta, w('n08', 7) - .1, 2))); }; }
    const run = C.shots(svg, [{ t0: s('n06') - .6, t1: s('n07') - .5, build: entra },
      { t0: s('n07') - .5, t1: w('n07', 9) - .15, build: sai },
      { t0: w('n07', 9) - .15, t1: s('n08') - .5, build: sapato },
      { t0: s('n08') - .5, t1: w('n08', 4) - .1, build: rosto },
      { t0: w('n08', 4) - .1, t1: 999, build: fila }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
