/* A rua que espera */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = 0, T1 = s('n04') - .6;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c1 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    // a vizinhança de branco, de copo na mão
    const gente = (L, lst) => { const P = lst.map(([n, x, y, sc]) => { const c = mk(L, n); return { c, n, x, y: y || 1600, sc: sc || 1.12, copo: /^c|^eu$/.test(n) ? st => st : E.copo(c) }; }); return (ta, f) => P.forEach((p, i) => { const o = Object.assign({ x: p.x, y: p.y, scale: p.sc, look: [0, 0], blink: B(ta, 40 + i), mouth: 'neutral', arms: /^c|^eu$/.test(p.n) ? HG : E.BRINDE }, f ? f(i, p) : {}); p.copo(o.arms); p.c.set(o); }); };
    function abre(G) { const V = E.festa(G), fg = E.fogos(V.ceu, 7, -100, 1180, 330, 760), P = gente(V.L.chars, [['v2', 880], ['v1', 640], ['nes', 390], ['v3', 130], ['c1', 760, 1680, 1.2], ['eu', 520, 1690, 1.25], ['c2', 270, 1690, 1.25]]); return (tl, ta) => { fg(ta); V.rel(0); P(ta, i => ta > W('n01', 'propósito') - .1 ? { look: [0, 0], blink: 0, browRaise: i === 2 ? .8 : .2, mouth: i === 2 ? 'smile' : 'neutral' } : { look: [Math.sin(ta * .8 + i) * .5, .1] }); V.cam(E.mixCam(E.aim(540, 1130, 1.0, 540, 850), E.aim(400, 1190, 1.55, 540, 850), E.k(ta, W('n01', 'propósito') - .4, .9))); }; }
    function cidade(G) { const L = S.layers(G, ['s', 'c', 'f']); el('rect', { x: -900, y: -900, width: 2900, height: 3800, fill: 'url(#cityNight)' }, L.s); const fg = E.fogos(L.s, 14, 20, 1060, 330, 1050, 2), r = C.rng(31); for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) { const h = 240 + r() * 420 - k * 60, x = -700 + i * 160 + k * 50, y = 1450 + k * 130; el('rect', O({ x, y: y - h, width: 150, height: h + 900, fill: ['#3a4080', '#2f3468', '#262a56'][k], 'stroke-width': 7 }), L.c); for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) if (r() > .4) el('rect', { x: x + 22 + a * 40, y: y - h + 34 + b * 62, width: 24, height: 34, fill: r() > .3 ? '#ffd87a' : '#ffb06a' }, L.c); } return (tl, ta) => { fg(ta, k01(ta, W('n02', 'explodiu') - .5, .3)); C.cam([[L.s, .5], [L.c, 1]], E.aim(540 + tl * 12, 1100, 1.02 + tl * .02, 540, 960)); }; }
    function quieta(G) { const V = E.festa(G), P = gente(V.L.chars, [['v2', 880], ['v1', 640], ['nes', 390], ['v3', 130], ['c1', 760, 1680, 1.2], ['c2', 270, 1690, 1.25]]), M = mk(V.L.front, 'eu'); return (tl, ta) => { V.rel(2); const q = tl > .2; P(ta, () => ({ blink: tl > .9 && tl < 1.05 ? 1 : 0 })); M.set({ x: 520, y: 1720, scale: 1.35, turn: Math.sin(tl * 2.4) * .35, look: [Math.sin(tl * 2.4) * .9, -.3], blink: 0, wide: .4, mouth: 'O', mouthOpen: .08, browRaise: q ? .8 : 0, arms: HG }); V.cam(E.aim(530, 1180, 1.12 + tl * .02, 540, 860)); }; }
    function puxa(G) { const V = E.festa(G, { mx: -300, rx: 1010 }), P = gente(V.L.chars, [['v2', 1040], ['v1', 60]]), N = mk(V.L.chars, 'nes'), M = mk(V.L.chars, 'eu'), cp = E.copo(N); return (tl, ta) => { V.rel(3); const px = ta > W('n03', 'puxei') - .1, t = fala('k01', ta), h = fala('h01', ta), ol = ta > W('n03', 'perguntei') - .1; P(ta); N.set({ x: 650, y: 1590, scale: 1.18, turn: ol ? -.3 : .1, look: ol ? [-.6, .7] : [.3, -.1], blink: B(ta, 50), mouth: h ? E.say(ta, 11) : ta > e('h01') ? 'smile' : 'neutral', mouthOpen: .35, browRaise: ta > s('h01') - .3 ? .7 : .1, arms: cp(E.BRINDE) }); const A = { x: 400, y: 1620, scale: 1.3, turn: .3, look: [.6, -.7], blink: B(ta, 51), mouth: t ? E.say(ta, 13) : 'neutral', mouthOpen: .35, browRaise: .6, arms: HG }; if (px) A.arms = { L: E.at(M, A, 1, 578 + Math.sin(ta * 12) * (ol ? 0 : 9), 1330), R: HG.R }; M.set(A); V.cam(E.mixCam(E.aim(540, 1170, 1.05, 540, 850), E.aim(545, 1160, 1.42, 540, 840), E.k(ta, W('n03', 'puxei') - .3, 1))); }; }
    const run = C.shots(svg, [{ t0: 0, t1: s('n02') - .5, build: abre },
      { t0: s('n02') - .5, t1: W('n02', 'minha') - .5, build: cidade },
      { t0: W('n02', 'minha') - .5, t1: s('n03') - .45, build: quieta },
      { t0: s('n03') - .45, t1: 999, build: puxa }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
