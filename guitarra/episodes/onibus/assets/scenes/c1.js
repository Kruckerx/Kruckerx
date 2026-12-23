/* CENA 1 — o ponto onde não tinha ninguém */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {}, BX = 560 - E.DOOR, k01 = (t, a, d) => C.smooth((t - a) / d);
  // passageiros sentados (atrás dos encostos)
  S.c1 = { T0: 0, dur: 26.0, build(svg) {
    E.defs(svg);
    function arrive(G) {
      const V = E.stop(G), bus = E.busOut(V.L.bus), J = C.makeChar(bus.ws[4].W, CAST.jair); J.root.setAttribute('opacity', 0); const leaf = [0, 1, 2, 3].map(i => el('path', O({ d: 'M 0 0 q 14 -16 30 0 q -14 14 -30 0 Z', fill: ['#c98a3a', '#a5673a'][i % 2], 'stroke-width': 3 }), V.L.front));
      return (tl, ta) => { V.flick(ta); const q = C.clamp(ta / 3.6, 0, 1), e = 1 - Math.pow(1 - q, 2.4), x = C.lerp(BX - 2900, BX, e), dr = k01(ta, 4.4, 0.6); bus.set(x, E.ROAD, 1, dr, x * 0.55, q < 1 ? Math.sin(ta * 24) * 3 : 0); 
        V.cam(E.mixCam(E.mixCam(E.aim(420, 1300, 0.78, 540, 960), E.aim(480, 1260, 0.9, 540, 900), E.k(ta, 1.5, 2.6)), E.aim(560, 1290, 1.35, 540, 850), E.k(ta, 4.7, 2.2)));
        leaf.forEach((l, i) => { const k = (ta * 0.35 + i * 0.27) % 1; l.setAttribute('transform', `translate(${-500 + k * 2200},${1780 + i * 60 - Math.abs(Math.sin(k * 14 + i)) * 60}) rotate(${k * 900})`); }); };
    }
    function hand(G) {
      const V = E.cab(G), J = C.makeChar(V.L.chars, CAST.jair), ps = ['dona', 'moleque'].map((k, i) => C.makeChar(V.L.back, CAST[k])), num = E.num(G), cs = [[10.3, 1], [10.75, 2], [11.2, 3], [11.7, 4]];
      return (tl, ta) => { V.update(ta, 0); V.cam(E.mixCam(E.aim(640, 1000, 1.0, 540, 900), E.aim(740, 960, 1.6, 560, 800), E.k(ta, 8.2, 2.2))); ps.forEach((p, i) => p.set(Object.assign(E.headAt(p, [370, 610][i], [950, 940][i], 0.5), { blink: B(ta, 5 + i), mouth: 'flat', arms: E.HANG })));
        const cl = k01(ta, 12.6, 0.4), op = k01(ta, 8.1, 0.4) * (1 - cl); const [n, k] = E.numAt(cs, ta); num(ta < 12.6 ? n : 0, k); const st = E.headAt(J, V.DX, 960, 1.12);
        E.drive(V, J, ta, { turn: -0.5 * op, look: [-0.8 * op, 0.05], mouth: ta > 10.2 && ta < 12.4 ? ['M', 'O', 'E', 'U'][Math.floor(ta * 6) % 4] : 'flat', browWorry: 0.6, browRaise: 0.3, arms: { L: E.at(J, st, 1, V.DX + 150, 1262), R: E.at(J, st, -1, C.lerp(V.DX - 150, V.DX - 230, op), C.lerp(1262, 1240, op)) } }); };
    }
    function away(G) { const V = E.stop(G), bus = E.busOut(V.L.bus); return (tl, ta) => { V.flick(ta); const q = Math.max(0, ta - 14.0); bus.set(BX + q * q * 260, E.ROAD, 1, 1 - k01(ta, 13.4, 0.4), q * q * 140, q > 0 ? Math.sin(ta * 24) * 3 : 0); V.cam(E.mixCam(E.aim(560, 1260, 0.95, 540, 900), E.aim(420, 1300, 0.8, 540, 960), E.k(ta, 13.6, 2.5))); }; }
    function grump(G) {
      const V = E.inside(G), P = E.crowd(V, [['moleque', -230], ['walter', 430, 1.05], ['dona', 760]]);
      return (tl, ta) => { V.update(ta, { dist: 0, sway: 1.2, door: 1 }); V.cam(E.mixCam(E.aim(480, 1120, 1.15, 540, 850), E.aim(430, 1010, 1.75, 540, 790), E.k(ta, 16.5, 0.6))); const up = C.easeOut((ta - 16.5) / 0.35);
        const st = E.headAt(P.get('walter').c, 430, C.lerp(1090, 1000, up), 1.05); P.get('walter').c.set(Object.assign(st, { turn: 0.5, look: [0.8, 0], blink: B(ta, 7), mouth: 'frown', browAngry: 1, arms: { L: { sh: -105 + Math.sin(ta * 9) * 8, el: -20, hand: 0 }, R: { sh: 8, el: 30, hand: 0 } } }, talk('p01', ta)));
        P.pose('dona', { turn: 0.3, look: [0.6, 0], squint: 0.4, blink: B(ta, 8), mouth: 'frown', browAngry: 0.4 }); P.pose('moleque', { turn: 0.4, look: [0.6, 0.5], sleepy: 0.5, blink: B(ta, 9), mouth: 'flat' }); };
    }
    function ten(G) {
      const V = E.cab(G), J = C.makeChar(V.L.chars, CAST.jair), W = C.makeChar(V.L.back, CAST.walter), num = E.num(G), cs = [[20.7, 8], [21.9, 9], [23.0, 10]];
      return (tl, ta) => { V.update(ta, ta > 24.6 ? Math.sin((ta - 24.6) * 3) * 14 : 0); V.cam(E.mixCam(E.aim(720, 960, 1.4, 540, 800), E.aim(740, 960, 1.8, 540, 800), tl / 5.5)); W.set(Object.assign(E.headAt(W, 480, 900, 0.55), { blink: B(ta, 7), mouth: 'frown', browAngry: 1, arms: E.HANG })); const [n, k] = E.numAt(cs, ta); num(n, k); const ok = k01(ta, 23.9, 0.4);
        E.drive(V, J, ta, Object.assign({ turn: -0.45 * (1 - ok), look: [-0.8 * (1 - ok), 0.05], browWorry: 0.7, browRaise: 0.3, sleepy: 0.1, mouth: 'flat' }, talk('j01', ta))); };
    }
    const run = C.shots(svg, [{ t0: 0, t1: 7.5, build: arrive }, { t0: 7.5, t1: 13.2, build: hand }, { t0: 13.2, t1: 16.4, build: away }, { t0: 16.4, t1: 20.3, build: grump }, { t0: 20.3, t1: 999, build: ten }]);
    T.finish(svg, 'night'); return tl => run(tl + this.T0);
  } };
})();
