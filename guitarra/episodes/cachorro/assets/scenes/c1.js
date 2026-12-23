/* Só o pé esquerdo */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  // cachorro com um sapato na boca
  const dog = (p, tipo, cor) => { const D = E.cao(p); if (tipo) { D.sap = g(D.boca, { transform: 'translate(24,26) rotate(12) scale(.82)' }); E.sapato(D.sap, tipo, cor); } return D; };
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el, dog];
  S.c1 = { T0: 0, dur: 21.66, build(svg) {
    E.defs(svg);
    function foge(G) { const V = E.rua(G, {}), D = dog(V.L.front, 'chinelo'); return (tl, ta) => { const x = L_(-300, 1080, ta / 2.9); V.cam(E.aim(L_(140, 860, ta / 2.9), 1380, 1.25, 540, 930)); D.set(x, 1600, 1.5, 1, { run: ta * 13, t: ta, blink: B(ta, 1), wag: 16 }); }; }
    // some só o pé esquerdo
    function par(G) { const V = E.mesa(G, '#d9a878'), t = g(V.L.m); el('rect', O({ x: 90, y: 860, width: 900, height: 150, rx: 24, fill: '#8a6a4a', 'stroke-width': 8 }), t); S.text(t, 540, 962, 'BEM-VINDO', 88, '#f2d8a8', { stroke: 0, 'stroke-width': 0 }); const d = g(V.L.m), a = g(V.L.m); E.sapato(d, 'tenis'); E.sapato(a, 'tenis'); const D = dog(V.L.fx); return (tl, ta) => { const k = cl(ta, w('n01', 9) - .35, .35), v = cl(ta, w('n01', 10) + .1, .45); d.setAttribute('transform', 'translate(770,850) scale(1.7)'); const X = L_(L_(-420, 60, C.easeOut(k)), -700, v * v); D.set(X, 1080, 2.0, 1, { t: ta, wag: 14, amp: 0, head: v > 0 ? -8 : 16 * k }); const by = v > 0 ? 1 : 0; a.setAttribute('transform', by ? `translate(${X + 390},840) rotate(-14) scale(1.7)` : 'translate(390,850) scale(1.7)'); V.cam(E.aim(540, 830, 1, 540, 850)); }; }
    // as vítimas
    const vitima = (nome, tipo, cor, fn) => G => { const V = E.rua(G, {}), A = mk(V.L.chars, nome), D = dog(V.L.front, tipo, cor), dr = g(V.L.front); void dr; return (tl, ta) => { V.cam(E.aim(540, 1190, 1.32 + tl * .04, 540, 850)); const x = 640 + Math.max(0, tl - 1.0) * 560; D.set(x, 1630, 1.15, 1, { run: tl > 1 ? ta * 14 : 0, amp: tl > 1 ? 1 : 0, t: ta, lx: -.8, wag: 15, blink: 0 }); fn(A, tl, ta); }; };
    const pai = vitima('pai', 'chinelo', '#4ac0e0', (A, tl, ta) => A.set({ x: 400, y: 1520, scale: 1.08, turn: .3, look: [.8, .6], wide: .5, blink: 0, mouth: 'O', mouthOpen: .3, browRaise: .8, legs: { L: { hip: -34 * k01(tl, .5, .3), knee: 52 * k01(tl, .5, .3), foot: 0 }, R: { hip: 0, knee: 0, foot: 0 } }, tilt: Math.sin(ta * 8) * 4, arms: { L: { sh: -70, el: -20, hand: 0 }, R: { sh: 70, el: 20, hand: 0 } } }));
    const padeiro = G => { const f = vitima('padeiro', 'bota', undefined, (A, tl, ta) => A.set({ x: 400, y: 1520, scale: 1.08, turn: .3, look: [.8, .5], blink: 0, mouth: tl > .5 ? 'open' : 'smile', mouthOpen: .6, browAngry: tl > .5 ? .9 : 0, bob: Math.sin(ta * 12) * 4, arms: { L: tl > .5 ? { sh: -46, el: -92 + Math.sin(ta * 14) * 16, hand: 0 } : HG.L, R: HG.R } }))(G); return f; };
    const tia = vitima('tia', 'salto', undefined, (A, tl, ta) => A.set({ x: 400, y: 1520, scale: 1.08, turn: .3, look: [.8, .5], wide: .6, blink: 0, mouth: 'O', mouthOpen: .5, browRaise: 1, tilt: -7 + Math.sin(ta * 6) * 2, arms: { L: E.reach(A, 1, 54, A.hy + 40), R: E.reach(A, -1, -54, A.hy + 40) } }));
    function grita(G) { const V = E.rua(G, {}), A = mk(V.L.chars, 'tia'), q = g(V.L.fx, { transform: 'translate(790,1240)' }); E.sapato(q, 'salto'); return (tl, ta) => { const t = fala('t01', ta), im = ta > w('t01', 2) - .1; V.cam(E.mixCam(E.aim(540, 1120, 1.5, 540, 810), E.aim(540, 1080, 1.95, 540, 790), E.k(ta, w('t01', 2) - .25, .4))); const P = { x: 520, y: 1500, scale: 1.1 }; A.set(Object.assign(P, { look: im ? [0, -.3] : [.6, .4], blink: im && ta > e('t01') ? 1 : 0, wide: t ? .5 : 0, mouth: t ? E.sayT(ta, 15) : 'frown', mouthOpen: .85, browAngry: im ? 0 : .8, browWorry: im ? 1 : 0, bob: t ? Math.sin(ta * 16) * 5 : 0, arms: { L: E.at(A, P, 1, 700, 1180 + Math.sin(ta * 12) * 14), R: im ? E.reach(A, -1, -30, A.hy - 60) : HG.R } })); q.setAttribute('transform', `translate(${735},${1180 + Math.sin(ta * 12) * 14}) rotate(-24) scale(.8)`); }; }
    function ninguem(G) { const V = E.rua(G, {}), P = [['padeiro', 120], ['pai', 400], ['tia', 680], ['vo', 950]].map(([n, x]) => [mk(V.L.chars, n), x]), Q = [0, 1, 2].map(i => S.text(V.L.fx, 0, 0, '?', 150, '#ffd23f')); return (tl, ta) => { V.cam(E.aim(540, 1190, 1.0 + tl * .035, 540, 860)); P.forEach(([A, x], i) => { const l = Math.sin(ta * 1.6 + i * 1.7); A.set({ x, y: 1510 + (i % 2) * 36, scale: 1.0, look: [l * .8, 0], turn: l * .25, blink: B(ta, 5 + i), mouth: ['flat', 'O', 'frown', 'O'][i], mouthOpen: .08, browWorry: .7, browRaise: .4, arms: i % 2 ? { L: E.reach(A, 1, 44, A.hy - 40 + Math.sin(ta * 9) * 6), R: HG.R } : { L: { sh: 26, el: 52, hand: 0 }, R: { sh: -26, el: -52, hand: 0 } } }); }); Q.forEach((q, i) => q.setAttribute('transform', `translate(${260 + i * 280},${930 - Math.sin(ta * 2 + i) * 22}) rotate(${Math.sin(ta * 2.4 + i * 2) * 14}) scale(${C.easeOutBack(cl(tl, 1.4 + i * .18, .35))})`)); }; }
    const run = C.shots(svg, [{ t0: 0, t1: w('n01', 7) - .15, build: foge },
      { t0: w('n01', 7) - .15, t1: s('n02') - .45, build: par },
      { t0: s('n02') - .45, t1: w('n02', 7) - .1, build: pai },
      { t0: w('n02', 7) - .1, t1: w('n02', 12) - .1, build: padeiro },
      { t0: w('n02', 12) - .1, t1: s('t01') - .12, build: tia },
      { t0: s('t01') - .12, t1: s('n03') - .35, build: grita },
      { t0: s('n03') - .35, t1: 999, build: ninguem }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
