/* Chegou carta do meu filho? */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, w = E.w, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  void [FY, B, k01, HG, L_, cl, s, e, w, fala, mk, O, el];
  S.c1 = { T0: 0, dur: 28.65, build(svg) {
    E.defs(svg);
    // dona Cida atrás do portão, seu Zeca na calçada
    const cena = (G, o, zk) => { const V = E.portao(G, o), A = mk(V.atras, 'cida'), b = E.bike(V.L.chars), Z = mk(V.L.chars, zk || 'zeca'); b.set(1010, 1530, 1.15, 1, 0); return { V, A, Z, b, a: E.tear(V.L.fx), a2: E.tear(V.L.fx) }; };
    const PA = { x: 350, y: 1470, scale: 1.08 }, PZ = { x: 760, y: 1540, scale: 1.05 };
    void [cena, PA, PZ];
    function pedalando(G) { const V = E.portao(G, {}), p = E.pedala(V.L.chars, 'zeca'); return (tl, ta) => { const x = L_(-260, 1000, ta / 3.2); V.cam(E.aim(L_(200, 780, ta / 3.2), 1270, 1.05, 540, 930)); p.set(x, 1600, 1.05, ta, { c: { blink: B(ta, 1), mouth: 'bigsmile' } }); }; }
    function mentiu(G) { const c = cena(G, {}), n = E.env(c.V.L.fx); return (tl, ta) => { const k = E.k(ta, 2.7, .7); c.V.cam(E.aim(560, 1130, 1.22 + tl * .04, 540, 830)); const ex = L_(660, 520, k), ey = 1270; n.setAttribute('transform', `translate(${ex},${ey}) scale(.5) rotate(${-6 + Math.sin(ta * 4) * 3})`); c.Z.set(Object.assign({}, PZ, { turn: -.3, look: ta > 3.5 ? [.7, -.5] : [-.7, .1], blink: B(ta, 2), mouth: ta > 3.5 ? 'flat' : 'smile', browWorry: ta > 3.5 ? 1 : .2, arms: { L: HG.L, R: E.at(c.Z, PZ, -1, ex + 60, ey + 10) } })); c.A.set(Object.assign({}, PA, { turn: .3, look: [.6, .5], blink: B(ta, 3), mouth: 'bigsmile', browRaise: .5, arms: { L: k > .6 ? E.at(c.A, PA, 1, ex - 50, ey + 10) : { sh: -40, el: -70, hand: 0 }, R: HG.R } })); }; }
    function descobri(G) { const V = E.rua(G, {}), A = mk(V.L.chars, 'lia'), po = g(V.L.front); el('rect', O({ x: 560, y: -400, width: 90, height: 2000, fill: '#9a8a7a', 'stroke-width': 7 }), po); return (tl, ta) => { const k = C.easeOutBack(cl(ta, w('n01', 11) - .1, .45)); V.cam(E.aim(560, 1220, 1.75 + tl * .05, 540, 830)); const st = { x: L_(605, 500, k), y: 1500, scale: 1.3 }; A.set(Object.assign(st, { turn: .3, tilt: -7 * k, look: [.8, 0], wide: .4 * k, blink: 0, mouth: ta > 4.9 ? 'smile' : 'O', mouthOpen: .1, browRaise: .7, arms: { L: E.at(A, st, 1, 575, 1330), R: HG.R } })); }; }
    // três manhãs iguais no portão
    function espera(G) { const D = ['day', 'dusk', 'day'].map((m, i) => { const q = g(G), V = E.portao(q, { mood: m, flores: i === 1 ? 0 : 1 }), A = mk(V.atras, 'cida'); return { q, V, A }; }); return (tl, ta) => { const i = ta < w('n02', 6) ? 0 : ta < w('n02', 11) ? 1 : 2; D.forEach((d, j) => d.q.setAttribute('display', i === j ? 'inline' : 'none')); const d = D[i]; d.V.cam(E.aim(L_(470, 420, cl(tl, 0, 6)), 1150, L_(1.05, 1.42, cl(tl, 0, 7)), 540, 850)); d.A.set(Object.assign({}, PA, { look: i === 1 ? [-.7, .1] : [.8, 0], turn: i === 1 ? -.25 : .25, blink: B(ta + i, 4), mouth: i === 2 ? 'smile' : 'neutral', browRaise: .4, browWorry: .4, tilt: Math.sin(ta * 1.4) * 2, arms: { L: { sh: 26, el: 52, hand: 0 }, R: { sh: -26, el: -52, hand: 0 } } })); }; }
    function chegou(G) { const c = cena(G, {}); return (tl, ta) => { c.V.cam(E.aim(400, 1090, 1.7 + tl * .05, 540, 800)); const t = fala('c01', ta); c.A.set(Object.assign({}, PA, { turn: .3, look: [.8, -.05], blink: B(ta, 5), mouth: t ? E.say(ta, 13) : 'smile', mouthOpen: .4, browRaise: .7, browWorry: .5, arms: { L: { sh: 26, el: 52, hand: 0 }, R: { sh: -26, el: -52, hand: 0 } } })); c.Z.set(Object.assign({}, PZ, { turn: -.3, look: [-.7, .1], blink: B(ta, 6), mouth: 'neutral', browWorry: .7, arms: HG })); }; }
    // o Tonho indo embora
    function navio(G) { const V = E.praia(G, { dawn: true }), n = E.navio(V.L.sea), A = mk(V.L.chars, 'tonho'), m = mk(V.L.chars, 'cida'); return (tl, ta) => { const k = cl(tl, 0, 5); n.setAttribute('transform', `translate(${L_(700, 960, k)},${1140 + Math.sin(ta * 1.7) * 8}) scale(${L_(1, .62, k)}) rotate(${Math.sin(ta * 1.3) * 1.6})`); if (V.sol) V.sol(300, 820); V.cam(E.aim(540, 1160, 1.12, 540, 850)); const a = Math.sin(ta * 9) * 20; A.set({ x: 420 + k * 60, y: 1500, scale: 1.05, turn: -.2, look: [-.6, .2], blink: B(ta, 7), mouth: 'smile', browWorry: .5, arms: { L: HG.L, R: { sh: 150, el: -28 + a, hand: 0 } } }); m.set({ x: 190, y: 1540, scale: 1.08, turn: .3, look: [.7, -.3], blink: B(ta, 8), mouth: 'frown', browWorry: 1, arms: { L: E.reach(m, 1, 30, m.hy + 95), R: HG.R } }); }; }
    function vazia(G) { const V = E.portao(G, { mood: 'dusk' }); return (tl, ta) => { V.cam(E.aim(640, 1250, 2.2 + tl * .08, 540, 850)); }; }
    function cabisbaixo(G) { const c = cena(G, {}); return (tl, ta) => { const t = fala('z01', ta), k = E.k(ta, w('n03', 14), .7); c.V.cam(E.mixCam(E.aim(580, 1120, 1.3, 540, 830), E.aim(740, 1110, 1.7, 540, 810), E.k(ta, s('z01') - .5, .9))); c.A.set(Object.assign({}, PA, { turn: .3, look: [.8, 0], blink: B(ta, 9), mouth: ta > w('z01', 3) + .5 ? 'frown' : 'smile', browWorry: 1, browRaise: .5, arms: { L: { sh: 26, el: 52, hand: 0 }, R: { sh: -26, el: -52, hand: 0 } } })); c.Z.set(Object.assign({}, PZ, { turn: -.2, tilt: k * 4, look: ta > w('z01', 4) - .1 && ta < e('z01') ? [-.6, 0] : [-.2, k * .9], blink: ta > w('z01', 2) && ta < w('z01', 2) + .3 ? 1 : B(ta, 10), mouth: t ? E.sayT(ta, 12) : 'frown', mouthOpen: .3, browWorry: 1, arms: HG })); }; }
    const run = C.shots(svg, [{ t0: 0, t1: w('n01', 6) - .05, build: pedalando },
      { t0: w('n01', 6) - .05, t1: w('n01', 11) - .12, build: mentiu },
      { t0: w('n01', 11) - .12, t1: s('n02') - .4, build: descobri },
      { t0: s('n02') - .4, t1: s('c01') - .25, build: espera },
      { t0: s('c01') - .25, t1: s('n03') - .3, build: chegou },
      { t0: s('n03') - .3, t1: w('n03', 9) - .1, build: navio },
      { t0: w('n03', 9) - .1, t1: w('n03', 13) - .1, build: vazia },
      { t0: w('n03', 13) - .1, t1: 999, build: cabisbaixo }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
