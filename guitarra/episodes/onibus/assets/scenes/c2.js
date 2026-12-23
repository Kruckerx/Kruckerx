/* CENA 2 — o fantasma, a pergunta e o retrovisor */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {}, BX = 560 - E.DOOR, k01 = (t, a, d) => C.smooth((t - a) / d);
  S.c2 = { T0: 26.0, dur: 34.5, build(svg) {
    E.defs(svg);
    function ghost(G) {
      const V = E.inside(G, { seats: [-560, -230, 100, 760] }), A = C.makeChar(V.L.chars, CAST.bia), gh = g(V.L.out), sh = el('path', { d: 'M -90 260 Q -110 -140 0 -150 Q 110 -140 90 260 Q 60 220 30 260 Q 0 220 -30 260 Q -60 220 -90 260 Z', fill: '#cfd8ff', opacity: 0.85 }, gh); void sh; for (const x of [-30, 30]) el('ellipse', { cx: x, cy: -60, rx: 13, ry: 20, fill: '#20223f' }, gh); el('ellipse', { cx: 0, cy: 0, rx: 14, ry: 22, fill: '#20223f' }, gh);
      return (tl, ta) => { const s2 = k01(ta, 30.6, 0.5); V.update(ta, { dist: ta < 30 ? (ta - 26) * 500 : 2000, sway: ta < 30 ? 6 : 1.5 }); const f = k01(ta, 27.3, 0.8) * (1 - k01(ta, 30.2, 0.6)); gh.setAttribute('transform', `translate(${410 + Math.sin(ta * 1.5) * 30},${960 + Math.sin(ta * 2.6) * 24})`); gh.setAttribute('opacity', f * (0.7 + 0.25 * Math.sin(ta * 13)));
        V.cam(E.mixCam(E.mixCam(E.aim(300, 1050, 1.35, 540, 820), E.aim(330, 1030, 1.6, 540, 800), E.k(ta, 27, 3)), E.aim(110, 1080, 2.0, 540, 800), E.k(ta, 32, 1.6))); const sc = C.smooth((ta - 32.2) / 0.5), st = E.headAt(A, 110, 1080 + sc * 30, 1.05);
        A.set(Object.assign(st, { turn: 0.4 * (1 - sc * 0.6), look: [0.8 - sc * 0.2, -0.2], wide: 0.5 + 0.5 * sc, blink: s2 * 0 + (ta > 34 ? k01(ta, 34, 0.3) : B(ta, 11)), mouth: sc > 0.5 ? 'scared' : 'flat', browWorry: 1, browRaise: 0.7, rot: 0, tilt: Math.sin(ta * 26) * sc * 0.8, arms: { L: E.reach(A, 1, 26, A.dims.shY + 34), R: E.reach(A, -1, -26, A.dims.shY + 34) } })); };
    }
    function alone(G) {
      const V = E.inside(G), A = C.makeChar(V.L.chars, CAST.bia); const wd = []; for (let i = 0; i < 9; i++) wd.push(el('path', { d: 'M 0 0 q 90 -30 180 0 t 170 -6', stroke: '#dfe9ff', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, V.L.fx));
      return (tl, ta) => { const stp = C.smooth((ta - 39.7) / 0.8), dr = k01(ta, 41.5, 0.5), wk = ta > 42.9; V.update(ta, { dist: ta < 40.5 ? (ta - 35) * 420 : 2310, sway: ta < 40.4 ? 6 : 2 + dr * 5, door: dr });
        let c = E.mixCam(E.aim(300, 1000, 0.75, 540, 900), E.aim(430, 1060, 1.3, 540, 820), E.k(ta, 37.2, 2.2)); c = E.mixCam(c, E.aim(1000, 1080, 1.05, 540, 850), E.k(ta, 40.6, 1.2)); V.cam(c); void stp;
        const q = C.clamp((ta - 42.9) / 1.6, 0, 1), st = wk ? { x: C.lerp(540, 1010, q), y: FY + 30, scale: 1.02 } : E.headAt(A, 430, 1090 - k01(ta, 42.4, 0.4) * 40, 1.02); A.set(Object.assign({}, wk && q < 1 ? C.walk(tl * 1.7, 0.7) : {}, st, { turn: 0.5, look: [0.8, 0], blink: B(ta, 12), mouth: ta > 44 && ta < 45.8 ? 'open' : dr > 0.5 ? 'O' : 'flat', mouthOpen: 0.3 + 0.2 * Math.sin(ta * 13), browWorry: 0.9, browRaise: 0.5 + dr * 0.4, arms: { L: E.reach(A, 1, 22, A.dims.shY + 60), R: E.reach(A, -1, -14, A.dims.shY + 66) } }));
        wd.forEach((w, i) => { const k = (ta * 0.9 + i / 9) % 1; w.setAttribute('transform', `translate(${1300 - k * 1500},${860 + (i * 97) % 560})`); w.setAttribute('opacity', dr * Math.sin(k * Math.PI) * 0.6 * (1 - k01(ta, 44.5, 1))); }); };
    }
    function tell(G) {
      const V = E.cab(G), J = C.makeChar(V.L.chars, CAST.jair), A = C.makeChar(V.L.far, CAST.bia);
      return (tl, ta) => { V.update(ta, 0); V.cam(E.mixCam(E.aim(560, 960, 1.15, 540, 820), E.aim(740, 960, 1.8, 540, 800), E.k(ta, 47.2, 1.6))); A.set(Object.assign(E.headAt(A, 370, 930, 0.98), { turn: 0.4, look: [0.7, 0], blink: B(ta, 13), mouth: 'flat', browWorry: 0.7, browRaise: 0.4, arms: E.HANG })); E.drive(V, J, ta, Object.assign({ turn: -0.3, look: [-0.5, 0.35], browWorry: 1, browRaise: 0.2, sleepy: 0.25, mouth: 'flat' }, talk('j02', ta))); };
    }
    function mirror(G) {
      const M = E.mirror(G), A = C.makeChar(M.M, CAST.livia);
      return (tl, ta) => { const k = (ta - 48.75) / 3.4; M.cam(E.mixCam(E.aim(540, 960, 1.0, 540, 960), E.aim(540, 780, 1.25, 540, 800), C.ease(k))); M.rn(ta, 0.9); const s = C.lerp(0.86, 0.42, C.ease(k)), w = C.walk(ta * 2.8, 1.8); A.set(Object.assign({}, w, { x: 545 + Math.sin(ta * 6) * 8, y: C.lerp(1130, 900, C.ease(k)), scale: s, look: [0, 0], blink: 0, wide: 0.6, mouth: 'open', mouthOpen: 0.7, browWorry: 1, arms: { L: { sh: -150 + Math.sin(ta * 15) * 14, el: -12, hand: 0 }, R: w.arms.R } })); };
    }
    function late(G) {
      const V = E.cab(G, { rain: 1 }), J = C.makeChar(V.L.chars, CAST.jair);
      return (tl, ta) => { V.update(ta, Math.sin(ta * 2) * 3); V.cam(E.aim(740, 960, 1.55 + tl * 0.05, 540, 800)); const go = k01(ta, 53.4, 0.3); E.drive(V, J, ta, Object.assign({ turn: ta < 53.2 ? -0.5 : 0, look: ta < 53.2 ? [-0.9, 0.05] : [0, 0.1], browAngry: 0.3 * go, browWorry: 0.4, mouth: 'flat' }, talk('j02', ta))); };
    }
    function left(G) {
      const V = E.stop(G, { rain: 1 }), bus = E.busOut(V.L.bus), A = C.makeChar(V.L.chars, CAST.livia), rn = E.rainStop(V), tr = E.tear(V.L.front);
      return (tl, ta) => { V.flick(ta); rn(ta, 1); const q = ta - 54.9; bus.set(BX + 1500 + q * 520, E.ROAD, 1, 0, q * 300, Math.sin(ta * 24) * 3); V.cam(E.mixCam(E.aim(600, 1240, 0.95, 540, 860), E.aim(520, 1250, 2.0, 540, 790), E.k(ta, 56.0, 2.6)));
        const w = C.clamp((ta - 54.5) / 1.1, 0, 1), sad = k01(ta, 58.2, 0.6), as = { x: C.lerp(120, 520, w), y: 1790, scale: 1.06 }; A.set(Object.assign({}, w < 1 ? C.walk(tl * 2.6, 1.7) : {}, as, { turn: 0.5 * (1 - sad), look: [0.8 * (1 - sad), sad * 0.8], blink: B(ta, 14), sleepy: sad * 0.4, mouth: sad > 0.5 ? 'frown' : 'open', mouthOpen: 0.4, browWorry: 1, browRaise: 0.3, tilt: sad * 6, arms: { L: { sh: C.lerp(-110, -8, k01(ta, 56.2, 0.8)), el: -8, hand: 0 }, R: { sh: 8, el: 8, hand: 0 } } })); tr.set(A, as, ((ta - 58.4) % 1.5) / 1.4, 1); if (ta < 58.4) tr.set(A, as, -1, 1); };
    }
    const run = C.shots(svg, [{ t0: 26, t1: 35.35, build: ghost }, { t0: 35.35, t1: 46.45, build: alone }, { t0: 46.45, t1: 48.75, build: tell }, { t0: 48.75, t1: 52.0, build: mirror }, { t0: 52.0, t1: 54.9, build: late }, { t0: 54.9, t1: 999, build: left }]);
    T.finish(svg, 'night'); return tl => run(tl + this.T0);
  } };
})();
