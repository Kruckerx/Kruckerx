/* O sétimo andar não existe */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = 0, T1 = s('n04') - .5;
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el];
  S.c1 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    // o elevador sobe até um andar que não existe
    function predio(G) { const V = E.predio(G); const q = S.text(V.L.fx, 0, 0, '7', 210, '#ffdf6b'); return (tl, ta) => { const u = C.ease(cl(ta, .3, w('n01', 12) - .1)), n = 1 + 6.0 * u, z = E.k(ta, w('n01', 11), 1.0); V.cab(n); for (let f = 1; f <= 6; f++) for (let i = 0; i < 4; i++) V.luz(f, i, Math.abs(n - f) < .5 ? .5 : (f === 6 && i === 0 ? .85 : 0)); V.topo(k01(ta, w('n01', 12), .6), ta); V.cam(E.mixCam(E.aim(540, L_(1230, 860, u), 1.25, 540, 900), E.aim(540, 470, 1.35, 540, 900), z)); q.setAttribute('transform', `translate(320,330) scale(${C.easeOutBack(cl(ta, w('n01', 13), .4))})`); }; }
    function conta(G) { const V = E.predio(G), N = [1, 2, 3, 4, 5, 6].map(n => S.text(V.L.fx, 0, 0, String(n), 120, '#ffdf6b')), q = S.text(V.L.fx, 0, 0, '?', 220, '#ff8a7a'); return (tl, ta) => { const a = w('n01', 17) - .1, d = (e('n01') - a - .1) / 6; V.cab(1); V.topo(0, ta); N.forEach((t, i) => { const k = C.easeOutBack(cl(ta, a + i * d, .22)); t.setAttribute('transform', `translate(990,${E.AND(i + 1) - 24}) scale(${k})`); for (let j = 0; j < 4; j++) V.luz(i + 1, j, k > 0 ? .85 : 0); }); q.setAttribute('transform', `translate(540,390) rotate(${Math.sin(ta * 3) * 8}) scale(${C.easeOutBack(cl(ta, e('n01'), .35))})`); V.cam(E.aim(590, 950, .95, 540, 920)); }; }
    // a Nina na cama, ouvindo
    const cama = (V, A, ta, o) => { A.set(Object.assign(E.sit(A, 540, 1080, 1.35), { blink: B(ta, 1), mouth: 'neutral', arms: { L: E.reach(A, 1, 40, A.hy + 170), R: E.reach(A, -1, -40, A.hy + 170) } }, o || {})); };
    function ouve(G) { const V = E.quarto(G), A = mk(V.L.chars, 'ninaP'); return (tl, ta) => { V.cam(E.aim(540, 1080, 1.15 + tl * .035, 540, 850)); V.lustre(0); V.po(ta, 0); const o = ta > w('n02', 8) - .2; cama(V, A, ta, { look: o ? [.8, -.4] : [0, .1], tilt: o ? 7 : 0, wide: o ? .4 : 0, mouth: o ? 'O' : 'smile', mouthOpen: .06, browRaise: o ? .7 : 0 }); }; }
    function passa(G) { const V = E.predio(G); return (tl, ta) => { const a = w('n02', 13), b = w('n02', 15), c = w('n02', 20), n = ta < b ? L_(2.6, 5.2, cl(ta, a, b - a)) : L_(5.2, 7.05, C.easeOut(cl(ta, b, c + .5 - b))); V.cab(n); for (let i = 0; i < 4; i++) V.luz(6, i, i === 1 ? .95 : 0); V.topo(k01(ta, c, .6), ta); V.cam(E.aim(540, L_(1130, 640, C.ease(cl(ta, a, c + .4 - a))), 1.6, 540, 880)); }; }
    // passos bem em cima da cama
    function passos(G) { const V = E.quarto(G), A = mk(V.L.chars, 'ninaP'); return (tl, ta) => { const ps = Math.max(0, Math.sin((ta - w('n03', 1)) * 7)) * (ta > w('n03', 1) ? 1 : 0); V.lustre(Math.sin(ta * 7) * 9 * cl(ta, w('n03', 1), .6)); V.po(ta, cl(ta, w('n03', 1), .4)); const c = E.mixCam(E.aim(540, 620, 1.3, 540, 700), E.aim(540, 1000, 1.05, 540, 850), E.k(ta, w('n03', 3), 1.2)); c.y += ps * 5; V.cam(c); cama(V, A, ta, { look: [Math.sin(ta * 2) * .5, -.95], wide: .6, blink: 0, mouth: 'O', mouthOpen: .1, browRaise: 1, browWorry: .6 }); }; }
    function risada(G) { const V = E.quarto(G), A = mk(V.L.chars, 'ninaP'), H = [0, 1, 2].map(i => S.text(V.L.fx, 0, 0, 'hi', 74 + i * 12, '#fff0b0')); return (tl, ta) => { const a = w('n03', 12); V.lustre(Math.sin(ta * 7) * 5); V.po(ta, .5); V.cobre(L_(0, -170, C.easeOut(cl(ta, a + .15, .35)))); V.cam(E.aim(540, 1050, 1.5 + tl * .05, 540, 850)); cama(V, A, ta, { look: [0, -.8], wide: .9, blink: 0, mouth: 'wow', mouthOpen: .2, browRaise: 1, browWorry: 1 }); H.forEach((h, i) => { const k = cl(ta, a + i * .24, 1.3); h.setAttribute('transform', `translate(${360 + i * 180},${800 - (i % 2) * 60 - k * 40}) rotate(${-12 + i * 12}) scale(${C.easeOutBack(cl(k, 0, .25))})`); h.setAttribute('opacity', 1 - cl(k, .7, .3)); }); }; }
    const run = C.shots(svg, [{ t0: 0, t1: w('n01', 15) - .3, build: predio },
      { t0: w('n01', 15) - .3, t1: s('n02') - .5, build: conta },
      { t0: s('n02') - .5, t1: w('n02', 12) - .15, build: ouve },
      { t0: w('n02', 12) - .15, t1: s('n03') - .3, build: passa },
      { t0: s('n03') - .3, t1: w('n03', 10) - .15, build: passos },
      { t0: w('n03', 10) - .15, t1: 999, build: risada }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
