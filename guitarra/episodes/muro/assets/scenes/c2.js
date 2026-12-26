/* A única coisa que ele vê */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, CAST = window.CAST;
  const FY = E.FLOOR, B = C.blinkAt, k01 = (t, a, d) => C.smooth((t - a) / d), HG = E.HANG, L_ = C.lerp, cl = (t, a, d) => C.clamp((t - a) / d, 0, 1);
  const s = E.s, e = E.e, W = E.W, fala = E.fala, mk = (p, k) => C.makeChar(p, CAST[k]);
  const T0 = s('n06') - .6, T1 = s('n10') - .7;
  void [FY, B, k01, HG, L_, cl, s, e, W, fala, mk, O, el, g, T];
  S.c2 = { T0, dur: T1 - T0, build(svg) {
    E.defs(svg);
    const DX = 700, DY = 1090;
    // o desenho no muro, com a tinta por cima
    const painel = (V, kind, x, y, sc) => { const q = g(V.L.des, { transform: `translate(${x || DX},${y || DY})` }), d = E.des(q, kind), t = E.tinta(V.L.des, x || DX, y || DY); void d; return { q, tinta: t, pop(k) { q.setAttribute('transform', `translate(${x || DX},${y || DY}) scale(${(sc || 1) * Math.max(.001, C.easeOutBack(k))})`); } }; };
    // o velho passando o rolo: braço direito da tela segue o rolo
    const pinta = (A, V, r, pos, ta, o) => { V.cb = V.cb || E.cabo(V.L.near); const st = Object.assign({ x: 290, y: 1610, scale: 1.14, turn: .3, look: [.8, -.2], blink: B(ta, 3), mouth: 'frown', browAngry: .5 }, o || {}), hx = 415 + (pos[0] - DX) * .1, hy = 1275 + (pos[1] - DY) * .12; st.arms = { L: E.at(A, st, 1, hx, hy), R: HG.R }; A.set(st); V.cb(hx, hy, pos[0], pos[1] + 70); r(pos[0], pos[1] - 20); };
    const beco = (G, px) => { const V = E.muro(G, { night: 1, px: px || 1240 }), L = mk(V.L.chars, 'lia'); E.balde(L, 1); return { V, L }; };
    function vem(G) { const c = beco(G); return (tl, ta) => { const k = cl(tl, .1, 3.6), x = L_(-60, 560, k), a = k < 1 ? C.walk(ta * 1.5, .6) : {}; c.L.set(Object.assign(a, { x, y: 1620, scale: 1.2, tilt: k < 1 ? 7 : 3, turn: k < 1 ? .3 : 0, look: k < 1 ? [.7, .1] : [Math.sin(ta * 3) * .7, 0], blink: B(ta, 10), mouth: 'neutral', browRaise: .3, arms: { L: { sh: -10, el: 0, hand: 0 }, R: { sh: 34, el: -20, hand: 0 } } })); c.V.cam(E.aim(L_(300, 520, k), 1180, 1.18 + E.k(ta, W('n06', 'uns') - .3, 1) * .2, 540, 860)); }; }
    function pega(G) { const c = beco(G, -500), A = mk(c.V.L.front, 'velho'), lz = el('path', { d: '', fill: '#fff3b0', opacity: .5 }, c.V.L.fx), lt = g(A.armL.hand); el('rect', O({ x: -15, y: -14, width: 30, height: 74, rx: 8, fill: '#e0584a', 'stroke-width': 6 }), lt); el('path', O({ d: 'M -15 56 L -27 86 H 27 L 15 56 Z', fill: '#ffe08a', 'stroke-width': 6 }), lt); const W2 = E.nite(c.V.L.near, 0); void W2; return (tl, ta) => { const on = ta > W('n06', 'lanterna') - .1, t = fala('h01', ta), st = { x: 300, y: 1640, scale: 1.2, turn: .3, look: [.8, .3], blink: B(ta, 11), mouth: t ? E.sayT(ta, 13) : 'frown', mouthOpen: .6, browAngry: 1, tilt: t ? Math.sin(ta * 16) * 1.6 : 0 }; st.arms = { L: { sh: -72, el: -8, hand: 0 }, R: { sh: 20, el: -40, hand: 0 } }; A.set(st); lz.setAttribute('d', 'M 560 1385 L 1500 1000 V 1720 Z'); lz.setAttribute('opacity', on ? .42 : 0); c.L.set({ x: 800, y: 1620, scale: 1.2, turn: on ? -.25 : .2, look: on ? [-.8, -.4] : [.6, 0], wide: on ? .7 : 0, blink: on ? 0 : B(ta, 12), mouth: on ? 'O' : 'neutral', mouthOpen: .12, browRaise: on ? .8 : 0, arms: HG }); c.V.cam(E.mixCam(E.aim(560, 1180, 1.0, 540, 860), E.aim(480, 1150, 1.3, 540, 850), E.k(ta, s('h01') - .2, .4))); }; }
    function aponta(G) { const c = beco(G, -500), A = mk(c.V.L.front, 'velho'); return (tl, ta) => { const p = k01(ta, W('n07', 'apontou') - .3, .4), t = fala('g01', ta), v = ta > e('n07') - .8; A.set({ x: 270, y: 1640, scale: 1.2, turn: v ? 0 : .3, look: v ? [.2, -.95] : [.8, .2], blink: B(ta, 13), mouth: v ? 'O' : 'frown', mouthOpen: .07, browAngry: v ? 0 : .7, browRaise: v ? .5 : 0, arms: HG }); c.L.set({ x: 740, y: 1620, scale: 1.25, turn: -.12, look: t || ta > s('g01') - .4 ? [-.6, -.4] : p > .4 ? [.3, -.9] : [-.7, -.4], blink: B(ta, 14), mouth: t ? E.sayT(ta, 12) : 'neutral', mouthOpen: .3, browWorry: .8, arms: { L: HG.L, R: { sh: L_(6, 122, p), el: L_(-6, 0, p), hand: 0 } } }); c.V.cam(E.mixCam(E.aim(520, 1180, 1.08, 540, 850), E.aim(740, 1230, 1.65, 540, 850), E.k(ta, s('g01') - .4, .7))); }; }
    function predio(G) { const V = E.hospital(G, { night: 1 }), D = mk(V.dentro, 'dudu'); return (tl, ta) => { D.set(Object.assign(E.headAt(D, 540, 885 + Math.sin(ta * 1.5) * 1, .78), { look: [0, .5], blink: B(ta, 15), mouth: 'neutral', browWorry: .6, arms: { L: E.reach(D, 1, 60, D.hy + 60), R: E.reach(D, -1, -60, D.hy + 60) } })); const k = E.k(ta, W('n08', 'terceiro') - .6, 2.2); V.cam(E.mixCam(E.aim(540, 520 + tl * 26, .74, 540, 900), E.aim(540, 890, 2.5, 540, 850), k)); }; }
    function quarto(G) { const V = E.quarto(G), D = mk(V.L.chars, 'dudu'), so = E.nite(V.L.fora, 0); void so; return (tl, ta) => { const m = ta > W('n09', 'só') - .2; D.set(Object.assign(E.headAt(D, 330, 1235 + Math.sin(ta * 1.5) * 2, 1.35), { turn: m ? 0 : .25, look: m ? [0, .3] : [.6, -.7], blink: B(ta, 16), mouth: 'frown', browWorry: 1, arms: HG })); V.cam(E.mixCam(E.aim(540, 1020, 1.0, 540, 860), E.aim(420, 1130, 1.35, 540, 850), E.k(ta, W('n09', 'só') - .5, 1.4))); }; }
    const run = C.shots(svg, [{ t0: s('n06') - .6, t1: W('n06', 'eu') - .25, build: vem },
      { t0: W('n06', 'eu') - .25, t1: s('n07') - .35, build: pega },
      { t0: s('n07') - .35, t1: s('n08') - .5, build: aponta },
      { t0: s('n08') - .5, t1: s('n09') - .5, build: predio },
      { t0: s('n09') - .5, t1: 999, build: quarto }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
