/* São vinte e dois reais */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  void [L_, k01, HG, B, O, el, g, CAST, FY, cl];
  S.c2 = { T0: 32.25, dur: 16.95, build(svg) {
    E.defs(svg);
    const mk = (p, k) => C.makeChar(p, CAST[k]);
    const chuva = C.Rain;
    void mk; void chuva;

    function vazia(G) { const V = E.quartoH(G, { noite: 1 }), A = mk(V.L.chars, 'avoL'), a = E.tear(V.L.fx); E.cama(V.L.mid, V.L.mid, { cor: '#c8d8e0' }); el('rect', { x: -1500, y: -500, width: 4100, height: 3600, fill: '#1a2050', opacity: .32 }, V.L.fx); return (tl, ta) => { V.D.set ? V.D.set(0) : 0; V.mon(ta, false); V.cam(E.aim(560, 1130, 1.15 + tl * .06, 540, 850)); A.set({ x: 830, y: FY + 60, scale: 1.05, turn: -.3, look: [-.6, .7], blink: ta > 33.6 && ta < 34.1 ? 1 : 0, mouth: 'frown', browWorry: 1, tilt: -4, arms: { L: E.reach(A, 1, 20, A.dims.shY + 110), R: E.reach(A, -1, -20, A.dims.shY + 110) } }); a.set(A, null, cl(ta, 33.4, .9), -1); }; }
    const volta = G => { const V = E.cabine(G, { night: 1, seed: 9 }), P = mk(V.L.back, 'avoL'), D = mk(V.M, 'seco'), a = E.tear(V.L.fx), b = E.tear(V.L.fx); return { V, P, D, a, b }; };
    const chora = (s, ta) => { E.atras(s.P, ta, { blink: Math.sin(ta * 2) > .1 ? 1 : 0, look: [0, .9], tilt: 5, arms: { L: E.reach(s.P, 1, 30, s.P.hy + 66), R: HG.R } }); s.a.set(s.P, null, (ta * .7) % 1, 1); s.b.set(s.P, null, (ta * .7 + .5) % 1, -1); };
    function taxi(G) { const s = volta(G); return (tl, ta) => { s.V.roda(ta); s.V.tm.set('18,40', true); s.V.cam(E.mixCam(E.aim(540, 1020, 1.05, 540, 850), E.aim(330, 1070, 1.7, 540, 830), E.k(ta, 36.1, 1.2)), ta); chora(s, ta); E.dirige(s.D, ta, { mouth: 'flat', sleepy: .4, blink: B(ta, 12) }); }; }
    function naoolhou(G) { const s = volta(G); return (tl, ta) => { s.V.roda(ta); s.V.tm.set('21,60', true); s.V.cam(E.mixCam(E.aim(740, 1010, 1.6, 540, 820), E.aim(560, 1020, 1.15, 540, 850), E.k(ta, 39.6, 1.2)), ta); chora(s, ta); E.dirige(s.D, ta, { mouth: ta > 40.9 ? 'neutral' : 'flat', look: [Math.sin(ta) * .2, 0], sleepy: .45, blink: B(ta, 13) }); }; }
    function reais(G) { const s = volta(G); return (tl, ta) => { s.V.roda(0, 0); s.V.tm.set('22,00', Math.sin(ta * 9) > -.7); s.V.cam(E.mixCam(E.aim(420, 1290, 1.4, 540, 1020), E.aim(540, 1030, 1.15, 540, 850), E.k(ta, 43.4, .9)), 0); chora(s, ta); E.dirige(s.D, 0, { mouth: ta > 42.0 && ta < 44.05 ? (Math.sin(ta * 14) > 0 ? 'open' : 'flat') : 'flat', mouthOpen: .25, sleepy: .45, blink: B(ta, 14), arms: undefined }); }; }
    function comprou(G) { const V = E.rua(G, {}), t = E.taxi(V.L.mid, { gente: [] }), A = mk(V.L.chars, 'avoL'), A2 = mk(V.L.chars, 'avo'), br = E.notes ? null : null; void br; return (tl, ta) => { const k = k01(ta, 46.9, .01); t.set(L_(1500, 640, C.easeOut(cl(ta, 44.7, 1.6))), 1440, 1.35, -1); V.cam(E.mixCam(E.aim(560, 1160, 1.05, 540, 850), E.aim(420, 1130, 1.4, 540, 830), E.k(ta, 46.8, 1.2))); const st = { x: 330, y: 1520, scale: 1.05 }; for (const [c, o] of [[A, 1 - k], [A2, k]]) c.set(Object.assign({}, st, { opacity: o, turn: .2, look: k ? [0, 0] : [.8, .1], blink: ta > 46.75 && ta < 47.05 ? 1 : B(ta, 15), mouth: k ? 'smile' : 'neutral', browWorry: k ? .4 : .8, arms: { L: k01(ta, 46.2, .4) > .5 ? E.at(c, st, 1, 500, 1210) : HG.L, R: HG.R } })); }; }
    const run = C.shots(svg, [{ t0: 32.25, t1: 34.45, build: vazia }, { t0: 34.45, t1: 37.55, build: taxi }, { t0: 37.55, t1: 41.7, build: naoolhou }, { t0: 41.7, t1: 44.7, build: reais }, { t0: 44.7, t1: 999, build: comprou }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
