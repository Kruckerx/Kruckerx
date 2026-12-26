/* A mulher na ladeira */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n04') - .6, T1 = s('n07') - .5;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c2 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    // a vizinhança de branco, de copo na mão
    const gente = (L, lst) => { const P = lst.map(([n, x, y, sc]) => { const c = mk(L, n); return { c, n, x, y: y || 1600, sc: sc || 1.12, copo: /^c|^eu$/.test(n) ? st => st : E.copo(c) }; }); return (ta, f) => P.forEach((p, i) => { const o = Object.assign({ x: p.x, y: p.y, scale: p.sc, look: [0, 0], blink: B(ta, 40 + i), mouth: 'neutral', arms: /^c|^eu$/.test(p.n) ? HG : E.BRINDE }, f ? f(i, p) : {}); p.copo(o.arms); p.c.set(o); }); };
    const corre = (A, V, ta, x, o) => A.set(Object.assign(C.walk(ta * 2.6, 1), { x, y: V.Y(x) + 30, scale: 1.15, turn: .3, tilt: 5, look: [.8, -.3], blink: B(ta, 60), mouth: 'O', mouthOpen: .25, browWorry: .6 }, o || {}));
    function sobe(G) { const V = E.ladeira(G, { night: 1 }), fg = E.fogos(V.L.sky, 6, -100, 1200, 250, 800, 3), A = mk(V.L.chars, 'rita'); E.sapatos(A, 1); return (tl, ta) => { fg(ta, .8); const x = -260 + tl * 175; corre(A, V, ta, x); A.last && 0; V.cam(E.aim(L_(260, x + 120, k01(tl, .6, 1.5)), V.Y(x) - 330, 1.12, 540, 860)); }; }
    function conta(G) { const V = E.festa(G), P = gente(V.L.chars, [['v2', 880], ['v1', 640], ['nes', 390], ['v3', 130], ['c1', 760, 1680, 1.2], ['eu', 520, 1690, 1.25], ['c2', 270, 1690, 1.25]]), N = E.conta(V.L.fx, 540, 860); return (tl, ta) => { V.rel(4.8); const on = ta > s('t01') - .1, w = S.line('t01').words, i = w.findIndex((q, k) => ta < (w[k + 1] ? w[k + 1].s : q.e + .5)); P(ta, k => on ? { mouth: E.say(ta + k * .05, 12), mouthOpen: .8, browRaise: .7, look: [0, -.1], arms: E.VIVA(ta, k) } : { look: [-.7, .1], mouth: 'bigsmile', browRaise: .5 }); if (on && i >= 0) N(['10', '9', '8', '7'][i], Math.max(.01, Math.min(.98, (ta - w[i].s + .03) / .9))); else N('', 0); V.cam(E.aim(530, 1140, on ? 1.12 + Math.sin(ta * 9) * .012 : 1.05, 540, 960)); }; }
    function chega(G) { const V = E.festa(G, { mx: -260 }), fg = E.fogos(V.ceu, 6, 0, 1080, 330, 760, 1), cf = E.confete(V.L.fx, 46, -100, 1200, 300, 1750), P = gente(V.L.chars, [['v2', 1000], ['v1', 850], ['nes', 260], ['v3', 90]]), A = mk(V.L.chars, 'rita'), K = gente(V.L.front, [['c1', 860, 1700, 1.2], ['eu', 230, 1710, 1.25]]); E.sapatos(A, 1); return (tl, ta) => { fg(ta); cf(ta, 1); V.rel(5); const t = fala('r01', ta), viva = i => ({ mouth: 'bigsmile', arms: E.VIVA(ta, i), look: [i > 1 ? .5 : -.5, 0], y: undefined }); P(ta, (i, p) => Object.assign(viva(i), { y: p.y - Math.abs(Math.sin(ta * 6 + i)) * 26 })); K(ta, (i, p) => Object.assign(viva(i + 3), { y: p.y - Math.abs(Math.sin(ta * 7 + i)) * 34 })); const k = C.easeOut(cl(tl, 0, .7)); A.set(Object.assign(k < 1 ? C.walk(ta * 2.6, 1) : {}, { x: L_(100, 555, k), y: 1600, scale: 1.18, look: [t ? 0 : .2, 0], tilt: Math.sin(ta * 5) * 2, blink: ta > W('r01', 'sorte') && ta < W('r01', 'sorte') + .5 ? 1 : B(ta, 61), mouth: t ? E.say(ta, 13) : 'bigsmile', mouthOpen: .7, browRaise: .6, arms: k < 1 ? undefined : { L: { sh: -130, el: -20, hand: 0 }, R: E.reach(A, -1, -30, A.hy + 210) } })); V.cam(E.mixCam(E.aim(540, 1160, 1.05, 540, 860), E.aim(555, 1130, 1.5, 540, 850), E.k(ta, s('r01') - .5, .8))); }; }
    const run = C.shots(svg, [{ t0: s('n04') - .6, t1: s('n05') - .35, build: sobe },
      { t0: s('n05') - .35, t1: s('n06') - .5, build: conta },
      { t0: s('n06') - .5, t1: 999, build: chega }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
