/* CENA 5 — quem dirige agora */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {}, BX = 560 - E.DOOR, k01 = (t, a, d) => C.smooth((t - a) / d);
  const TOT = window.TIMING.total, BLK = window.TIMING.black;
  S.c5 = { T0: 138.2, dur: TOT - 138.2, build(svg) {
    E.defs(svg);
    function me(G) {
      const V = E.cab(G), D = C.makeChar(V.L.chars, CAST.biaM), P = [['walter', 400, 0.6], ['dona', 560, 0.5]].map(([k, x, s], i) => [C.makeChar(V.L.back, CAST[k]), x, s, i]), ph = g(V.L.wheel, { transform: 'translate(395,1455) rotate(-5)' }); el('rect', O({ x: -105, y: -130, width: 210, height: 220, rx: 6, fill: '#fffaf0', 'stroke-width': 5 }), ph); const id = C.uid('fp'), cp = el('clipPath', { id }, ph); el('rect', { x: -90, y: -115, width: 180, height: 160 }, cp); const I = g(ph, { 'clip-path': `url(#${id})` }); el('rect', { x: -90, y: -115, width: 180, height: 160, fill: '#bfe0ea' }, I);
      for (const [k, x] of [['jair', -45], ['liviaE', 48]]) { const c = C.makeChar(I, CAST[k]); c.set(Object.assign(E.headAt(c, x, -40, 0.38), { mouth: 'bigsmile', squint: 0.3, arms: E.HANG })); } el('ellipse', O({ cx: 0, cy: 28, rx: 44, ry: 25, fill: '#ffd1e0', 'stroke-width': 3 }), I); el('circle', O({ cx: 0, cy: 6, r: 19, fill: '#c68a5e', 'stroke-width': 3 }), I); el('path', { d: 'M -8 6 q 4 4 7 0 M 2 6 q 4 4 7 0', stroke: C.OUT, 'stroke-width': 2.5, fill: 'none' }, I); S.text(ph, 0, 80, '23:40', 30, '#6b4523', { stroke: 'none' });
      return (tl, ta) => { V.update(ta, Math.sin(ta * 1.8) * 8); V.cam(E.mixCam(E.aim(470, 1190, 2.3, 540, 830), E.aim(690, 970, 1.6, 540, 800), E.k(ta, 141.2, 1.7))); P.forEach(([c, x, s, i]) => c.set(Object.assign(E.headAt(c, x, 905 + Math.sin(ta * 5 + i) * 3, s), { blink: B(ta, 50 + i), mouth: 'smile', arms: E.HANG }))); E.drive(V, D, ta, { turn: Math.sin(ta * 0.9) * 0.15, look: [0, 0.05], blink: B(ta, 52), mouth: ta > 143 ? 'bigsmile' : 'smile', squint: 0.2, browRaise: 0.4 }); };
    }
    function open(G) {
      const V = E.stop(G), bus = E.busOut(V.L.bus), W = C.makeChar(bus.ws[4].W, CAST.walter);
      return (tl, ta) => { V.flick(ta); const q = C.clamp((ta - 144.5) / 2.4, 0, 1), e = 1 - Math.pow(1 - q, 2.4), x = C.lerp(BX - 1900, BX, e); bus.set(x, E.ROAD, 1, k01(ta, 147.5, 0.5), x * 0.55, 0); W.set(Object.assign(E.headAt(W, bus.ws[4].x, -575, 0.72), { turn: 0.3, look: [0.6, 0], blink: B(ta, 53), mouth: 'smile', arms: E.HANG })); V.cam(E.mixCam(E.aim(420, 1290, 0.85, 540, 950), E.aim(540, 1290, 1.1, 540, 860), E.k(ta, 146, 2.2))); };
    }
    function count(G) {
      const V = E.cab(G), D = C.makeChar(V.L.chars, CAST.biaM), W = C.makeChar(V.L.back, CAST.walter), num = E.num(G), cs = [[149.0, 1], [149.45, 2], [149.9, 3], [150.35, 4], [150.8, 5]];
      return (tl, ta) => { V.update(ta, 0); V.cam(E.aim(700, 970, 1.5 + tl * 0.06, 540, 800)); const [n, k] = E.numAt(cs, ta); num(n, k); const sp = Math.sin(ta * 14) > 0; W.set(Object.assign(E.headAt(W, 470, 900, 0.6), { blink: B(ta, 54), mouth: sp ? 'open' : 'smile', mouthOpen: 0.3, browRaise: 0.4, arms: E.HANG })); E.drive(V, D, ta, { turn: -0.45, look: [-0.8, 0], blink: B(ta, 55), mouth: sp ? 'open' : 'smile', mouthOpen: 0.3, browRaise: 0.4 }); };
    }
    function far(G) {
      const V = E.stop(G), bus = E.busOut(V.L.bus), A = C.makeChar(V.L.chars, CAST.moleque), num = E.num(G), cs = [[151.4, 6], [152.1, 7], [152.9, 8], [153.9, 9]], shade = el('rect', { x: -5000, y: -800, width: 3900, height: 3800, fill: '#0c0e22', opacity: 0.6 }, V.L.fx); void shade;
      return (tl, ta) => { V.flick(ta); bus.set(BX, E.ROAD, 1, 1, 0, 0); const [n, k] = E.numAt(cs, ta); num(n, k); V.cam(E.mixCam(E.aim(330, 1290, 1.0, 540, 880), E.aim(-520, 1290, 0.92, 540, 880), E.k(ta, 151.9, 2.2))); const x = -1420 + Math.max(0, ta - 151.9) * 235; A.set(Object.assign({}, C.walk(ta * 2.8, 1.9), { x, y: 1770, scale: 1.02, turn: 0.5, lean: 8, look: [0.8, 0], blink: 0, mouth: 'open', mouthOpen: 0.5, browWorry: 0.8, browRaise: 0.6 })); };
    }
    function end(G) {
      const F = g(G); const V = E.stop(F), bus = E.busOut(V.L.bus); V.cam(E.aim(560, 1290, 1.0, 540, 1250)); const a = S.text(G, 540, 330, 'o ônibus que parava', 86, '#fbf0dc'), b = S.text(G, 540, 435, 'pra ninguém', 86, '#ffd23f'), c = S.text(G, 540, 1760, 'espera dez segundos.', 64, '#fbf0dc'), fd = E.fade(G, '#000');
      return (tl, ta) => { V.flick(ta); bus.set(BX, E.ROAD, 1, 1, 0, 0); [a, b, c].forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - [0.05, 0.2, 1.0][i]) / 0.3))); fd(C.smooth((ta - TOT + 0.35) / 0.3)); };
    }
    const run = C.shots(svg, [{ t0: 138.2, t1: 144.5, build: me }, { t0: 144.5, t1: 148.7, build: open }, { t0: 148.7, t1: 151.3, build: count }, { t0: 151.3, t1: BLK, build: far }, { t0: BLK, t1: 999, build: end }]);
    T.finish(svg, 'night'); return tl => run(tl + this.T0);
  } };
})();
