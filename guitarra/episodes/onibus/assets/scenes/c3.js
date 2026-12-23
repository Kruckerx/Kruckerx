/* CENA 3 — ela contou sem gritar; a chuva; contando junto */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {}, BX = 560 - E.DOOR, k01 = (t, a, d) => C.smooth((t - a) / d);
  S.c3 = { T0: 60.5, dur: 40.3, build(svg) {
    E.defs(svg);
    function told(G) {
      const V = E.cab(G, { day: 1 }), J = C.makeChar(V.L.chars, CAST.jair), A = C.makeChar(V.L.far, CAST.livia), tr = E.tear(V.L.rain), tj = E.tear(V.L.rain);
      return (tl, ta) => { V.update(ta, 0); let c = E.mixCam(E.aim(540, 960, 1.05, 540, 860), E.aim(380, 960, 1.9, 540, 800), E.k(ta, 62.4, 1.6)); V.cam(E.mixCam(c, E.aim(730, 965, 1.9, 540, 800), E.k(ta, 67.6, 1.4)));
        const w = C.clamp((ta - 60.9) / 1.4, 0, 1), as = E.headAt(A, C.lerp(250, 370, w), 945, 0.98), sp = ta > 63.2 && ta < 67.2 && Math.sin(ta * 2.1) > -0.6; A.set(Object.assign(as, { turn: 0.4, look: [0.6, C.lerp(0.5, 0, k01(ta, 62.6, 0.4))], blink: B(ta, 15), sleepy: 0.3, mouth: sp ? 'open' : 'flat', mouthOpen: sp ? 0.18 + 0.16 * Math.sin(ta * 11) : 0, browWorry: 1, browRaise: 0.3, arms: { L: E.reach(A, 1, 14, A.dims.shY + 66), R: E.reach(A, -1, -14, A.dims.shY + 66) } })); tr.set(A, as, (ta - 65.2) / 1.7, 1);
        const st = E.drive(V, J, ta, { turn: ta < 62.4 ? 0 : -0.4, look: [ta < 62.4 ? 0 : -0.6, k01(ta, 67.9, 0.8) * 0.7], blink: B(ta, 16), browWorry: 1, browRaise: 0.4, sleepy: k01(ta, 67.9, 0.8) * 0.35, mouth: ta > 67.6 ? 'frown' : 'flat', tilt: -k01(ta, 67.9, 1) * 6 }); tj.set(J, st, (ta - 69.4) / 1.7, -1); };
    }
    function sorry(G) {
      const V = E.cab(G), J = C.makeChar(V.L.chars, CAST.jair), A = C.makeChar(V.L.far, CAST.bia), tr = E.tear(V.L.rain), ta2 = E.tear(V.L.rain);
      return (tl, ta) => { V.update(ta, 0); V.cam(E.mixCam(E.aim(740, 960, 2.0, 540, 800), E.aim(560, 960, 1.35, 540, 820), E.k(ta, 74.2, 1.6))); const as = E.headAt(A, 370, 945, 0.98); A.set(Object.assign(as, { turn: 0.4, look: [0.7, 0.1], blink: B(ta, 17), mouth: 'frown', browWorry: 1, browRaise: 0.4, arms: { L: E.reach(A, 1, 0, A.dims.shY + 30), R: { sh: 8, el: 8, hand: 0 } } })); ta2.set(A, as, (ta - 74.6) / 1.6, 1);
        const st = E.drive(V, J, ta, Object.assign({ turn: -0.3, look: [-0.5, 0.3], browWorry: 1, browRaise: 0.4, sleepy: 0.3, blink: ta > 75.4 ? k01(ta, 75.4, 0.25) : B(ta, 18), mouth: 'frown' }, talk('j04', ta))); tr.set(J, st, (ta - 72.6) / 1.7, -1); };
    }
    function storm(G) {
      const V = E.stop(G, { rain: 1 }), bus = E.busOut(V.L.bus), rn = E.rainStop(V, 150), bolt = el('path', { d: 'M 760 -100 L 690 260 L 770 250 L 660 640 L 720 380 L 640 390 L 700 -100 Z', fill: '#fff6d0' }, V.L.sky), fl = el('rect', { x: -600, y: -600, width: 2300, height: 3200, fill: '#dfe8ff' }, G);
      return (tl, ta) => { V.flick(ta); rn(ta, 1); const q = C.clamp((ta - 76.2) / 3.9, 0, 1), e = 1 - Math.pow(1 - q, 2.2), x = C.lerp(BX - 2700, BX, e), f = Math.max(...[77.5, 77.75].map(s => ta > s ? Math.exp(-(ta - s) * 9) : 0)); bus.set(x, E.ROAD, 1, k01(ta, 81.0, 0.5), x * 0.55, q < 1 ? Math.sin(ta * 24) * 4 : 0); bolt.setAttribute('opacity', f); fl.setAttribute('opacity', f * 0.5); V.cam(E.mixCam(E.aim(400, 1280, 0.78, 540, 960), E.aim(540, 1290, 1.15, 540, 850), E.k(ta, 79.2, 2.4))); };
    }
    function moan(G) {
      const V = E.inside(G, { seats: [-560, -230, 100, 430] }), P = E.crowd(V, [['dona', -230], ['walter', 100, 1.05], ['moleque', 430]]), bs = ['ÔÔÔ!', 'DE NOVO?!', 'VAMBORA!'].map((t, i) => { const q = g(V.L.fx); const x = [-190, 120, 440][i], y = [800, 690, 800][i]; el('path', O({ d: `M ${x - 130} ${y - 60} Q ${x} ${y - 100} ${x + 130} ${y - 60} Q ${x + 170} ${y} ${x + 120} ${y + 50} Q ${x + 30} ${y + 74} ${x + 10} ${y + 66} L ${x} ${y + 110} L ${x - 40} ${y + 66} Q ${x - 170} ${y + 60} ${x - 130} ${y - 60} Z`, fill: '#fff' }), q); S.text(q, x, y + 20, t, t.length > 6 ? 42 : 60, '#d9382f', { stroke: 'none' }); return [q, x, y]; });
      return (tl, ta) => { V.update(ta, { door: 1, sway: 3 }); V.cam(E.mixCam(E.aim(110, 1060, 1.2, 540, 860), E.aim(110, 1040, 1.35, 540, 850), tl / 2.6)); ['dona', 'walter', 'moleque'].forEach((k, i) => P.pose(k, { turn: 0.4, look: [0.7, -0.1], blink: B(ta, 20 + i), mouth: ['open', 'open', 'open'][i], mouthOpen: 0.4 + 0.35 * Math.sin(ta * (11 + i) + i), browAngry: 1, arms: { L: { sh: -120 + Math.sin(ta * 10 + i * 2) * 14, el: -16, hand: 0 }, R: { sh: i === 1 ? 120 + Math.sin(ta * 9) * 12 : 8, el: 20, hand: 0 } } }, 1050 + Math.sin(ta * 9 + i * 2) * 8)); bs.forEach(([q, x, y], i) => { const k = C.easeOut((ta - 82.9 - i * 0.28) / 0.25); q.setAttribute('transform', `translate(${x},${y}) scale(${k}) translate(${-x},${-y})`); }); };
    }
    function both(G) {
      const V = E.cab(G, { rain: 1 }), J = C.makeChar(V.L.chars, CAST.jair), A = C.makeChar(V.L.far, CAST.bia), W = C.makeChar(V.L.back, CAST.walter), num = E.num(G), cs = E.count('n07', 1, 7);
      return (tl, ta) => { V.update(ta, 0); let c = E.mixCam(E.aim(560, 960, 1.15, 540, 850), E.aim(560, 960, 1.35, 540, 830), E.k(ta, 85.4, 2)); c = E.mixCam(c, E.aim(560, 960, 1.6, 540, 810), C.clamp((ta - 88.4) / 9, 0, 1)); V.cam(c); const [n, k] = ta < 96.8 ? E.numAt(cs, ta) : [ta >= 98 && ta < 99.4 ? 8 : 0, (ta - 98) / 1.4]; num(n, k); const hr = k01(ta, 98.5, 0.25), ph = i => { const s = cs[i] && cs[i][0]; return ta > s && ta < s + 0.5; }, sp = cs.some((q, i) => ph(i));
        A.set(Object.assign(E.headAt(A, 370, 945, 0.98), { turn: ta < 88 ? 0.4 : -0.4, look: [ta < 88 ? 0.6 : -0.8, 0], wide: hr, blink: hr ? 0 : B(ta, 24), mouth: hr > 0.5 ? 'wow' : sp ? 'open' : ta < 88 && ta > 86.6 ? 'smile' : 'flat', mouthOpen: sp ? 0.4 : hr * 0.5, browWorry: 0.6, browRaise: 0.4 + hr * 0.6, arms: { L: E.reach(A, 1, 16, A.dims.shY + 48), R: E.reach(A, -1, -16, A.dims.shY + 48) } }));
        W.set(Object.assign(E.headAt(W, 560, 905, 0.5), { mouth: 'frown', browAngry: 1 - hr, blink: B(ta, 25), arms: E.HANG })); E.drive(V, J, ta, { turn: ta < 88 && ta > 86.4 ? -0.4 : -0.5, look: [ta < 88 && ta > 86.4 ? -0.4 : -0.9, 0], wide: hr, blink: hr ? 0 : B(ta, 26), mouth: hr > 0.5 ? 'O' : sp ? 'open' : ta < 88 && ta > 87 ? 'smile' : 'flat', mouthOpen: sp ? 0.35 : 0, browWorry: 0.8, browRaise: 0.4 + hr * 0.5 }); };
    }
    const dark = G => { const V = E.stop(G, { rain: 1 }), bus = E.busOut(V.L.bus), rn = E.rainStop(V, 150); return (tl, ta) => { V.flick(ta); rn(ta, 1); bus.set(BX, E.ROAD, 1, 1, 0, 0); V.cam(E.mixCam(E.aim(200, 1290, 1.0, 540, 870), E.aim(-200, 1290, 1.15, 540, 870), tl / 2.6)); }; };
    const run = C.shots(svg, [{ t0: 60.5, t1: 71.6, build: told }, { t0: 71.6, t1: 76.2, build: sorry }, { t0: 76.2, t1: 82.8, build: storm }, { t0: 82.8, t1: 84.9, build: moan }, { t0: 84.9, t1: 92.2, build: both }, { t0: 92.2, t1: 94.9, build: dark }, { t0: 94.9, t1: 999, build: both }]);
    T.finish(svg, 'night'); return tl => run(tl + this.T0);
  } };
})();
