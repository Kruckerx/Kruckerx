/* Eu fiz o Papai Noel chorar */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = 0, T1 = s('n03') - .5;
  const noel = (p, k) => { const A = mk(p, k || 'noel'); E.gorro(A); A.mouthG.parentNode.appendChild(A.mouthG); return A; };
  // Papai Noel sentado no trono
  const senta = (A, o) => Object.assign(E.sit(A, 540, 1080, 1.12), { mouth: 'smile', arms: { L: E.reach(A, 1, 70, A.hy + 230), R: E.reach(A, -1, -70, A.hy + 230) } }, o);
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el, noel, senta, T];
  S.c1 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    function chora(G) { const V = E.shop(G), N = noel(V.L.chars), M = mk(V.L.chars, 'eu'), P = [['moca', 1010], ['homem', 1160], ['mina', 900]].map(([n, x]) => [mk(V.L.mid, n), x]), a = E.tear(V.L.fx), b = E.tear(V.L.fx); return (tl, ta) => { V.tick(ta); const c = w('n01', 9) - .1; N.set(senta(N, { turn: .15, look: [.5, .5], blink: ta > c ? (Math.sin(ta * 3) > 0 ? 1 : 0) : B(ta, 1), mouth: ta > c ? 'frown' : 'neutral', browWorry: 1, tilt: ta > c ? Math.sin(ta * 9) * 1.4 : 0 })); a.set(N, null, ta > c ? ((ta - c) % 1.7) / 1.7 : 0, 1); b.set(N, null, ta > c + .8 ? ((ta - c - .8) % 1.7) / 1.7 : 0, -1); M.set({ x: 800, y: 1670, scale: 1.2, turn: -.35, look: [-.8, -.4], blink: B(ta, 2), mouth: 'frown', browWorry: .8, arms: HG }); P.forEach(([p, x], i) => p.set({ x, y: 1530, scale: 1, turn: -.3, look: [-.8, 0], wide: .5, blink: B(ta, 3 + i), mouth: 'O', mouthOpen: .1, browRaise: .7, arms: HG })); V.cam(E.mixCam(E.mixCam(E.aim(600, 1170, .98, 540, 860), E.aim(540, 1080, 1.75, 540, 830), E.k(ta, w('n01', 5) - .2, 1.4)), E.aim(700, 1180, 1.0, 540, 860), E.k(ta, w('n01', 10) - .2, .8))); }; }
    function raiva(G) { const V = E.casa(G, {}), M = mk(V.L.chars, 'eu'), D = g(V.L.mid), A = mk(D, 'pai'); return (tl, ta) => { V.tick(ta); const sm = w('n02', 13) - .05, z = ta > w('n02', 5); M.set({ x: 400, y: 1600, scale: 1.35, turn: ta > sm ? .35 : 0, look: ta > sm ? [.8, 0] : [0, 0], blink: B(ta, 6), mouth: z ? 'frown' : 'smile', browAngry: z ? .8 : 0, arms: z ? { L: { sh: 28, el: 60, hand: 0 }, R: { sh: -28, el: -60, hand: 0 } } : HG }); A.set({ x: 680, y: 1560, scale: 1.12, turn: -.2, look: [-.5, .3], blink: B(ta, 7), mouth: 'smile', arms: HG }); D.setAttribute('opacity', 1 - cl(ta, sm, .35)); V.cam(E.mixCam(E.aim(420, 1230, 1.5, 540, 850), E.aim(560, 1190, 1.08, 540, 850), E.k(ta, w('n02', 8) - .3, 1))); }; }
    const run = C.shots(svg, [{ t0: 0, t1: s('n02') - .5, build: chora },
      { t0: s('n02') - .5, t1: 999, build: raiva }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
