/* CENA 4 — a noite sem resposta; o gás; as batidas insistem; a calçada */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, K = E.K;
  S.c4 = {
    T0: 75.25, dur: 23.95,
    build(svg) {
      E.defs(svg);
      const gasIn = (p, n) => { const G = g(p), a = []; for (let i = 0; i < n; i++) { const r = C.rng(900 + i); a.push([el('path', { d: 'M 0 0 q 30 -28 0 -56 q -30 -28 0 -56 q 26 -24 4 -48', stroke: '#c8e88a', 'stroke-width': 15, fill: 'none', 'stroke-linecap': 'round' }, G), r(), r(), r()]); }
        return (ta, spread, op) => a.forEach(([p, r1, r2, r3]) => { const k = (ta * (0.16 + r3 * 0.12) + r1) % 1; p.setAttribute('transform', `translate(${135 + (r2 - 0.35) * spread * (0.3 + k)},${FY - 250 - k * 330}) scale(${0.7 + k * 1.1})`); p.setAttribute('opacity', op * Math.sin(k * Math.PI) * 0.42); }); };
      function room(G, mode) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), gas = gasIn(V.L.front, 16);
        const haze = el('rect', { x: E.A.x0, y: E.TOP - 10, width: 1000, height: FY - E.TOP + 60, fill: '#b9d66a', opacity: 0 }, V.L.dark);
        const ks = ['sem', 's1', 's2', 's3'].map((n, i) => [n, E.knock(V.L.fx, E.W1 - 14, 1080, -1, { s: [0.9, 1.0, 1.2, 1.45][i], life: 0.8 })]);
        const door = el('rect', { x: -4000, y: -3000, width: 11000, height: 9000, fill: '#ff4d4d', opacity: 0, style: 'mix-blend-mode:soft-light' }, V.L.fx);
        const fd = E.fade(G);
        return (tl, ta) => {
          ks.forEach(([n, k]) => k.set(ta, K[n])); const all = [].concat(K.sem, K.s1, K.s2, K.s3), j = E.jolt(ta, all);
          const amt = C.clamp((ta - 78) / 8, 0, 1);
          let c, st;
          if (mode === 0) { // relógio às dez, batidas, ela não vai até a parede
            const dz = C.smooth((ta - 77.3) / 0.8);
            c = E.mixCam(E.aim(690, 1140, 1.5, 540, 820), E.aim(420, 1160, 1.6, 540, 800), C.ease((ta - 76.7) / 1.5));
            st = { x: 420, y: FY + 20, scale: 1.05, turn: 0.4 * (1 - dz), lean: Math.sin(ta * 2.4) * 5 * dz, tilt: Math.sin(ta * 2) * 7 * dz, look: [0.5 - dz, dz * 0.3], sleepy: 0.5 * dz, blink: C.blinkAt(ta, 21), mouth: dz > 0.4 ? 'frown' : 'neutral', browWorry: dz, pale: 0.35 * dz, arms: { L: E.reach(L, 1, 30, L.dims.shY + C.lerp(80, -40, dz)), R: E.reach(L, -1, -20, L.dims.shY + 80) } };
          } else {
            const fall = Math.pow(C.clamp((ta - 81.25) / 0.75, 0, 1), 2), pan = C.ease((ta - 83.4) / 1.8);
            const a = E.mixCam(E.aim(270, 1220, 1.75, 520, 800), E.aim(400, 1180, 1.5, 540, 800), C.ease((ta - 80.4) / 0.9));
            c = E.mixCam(E.mixCam(a, E.aim(560, 1440, 1.6, 540, 880), C.ease((ta - 81.3) / 1.2)), E.aim(710, 1330, 1.4, 540, 780), pan);
            st = { x: C.lerp(420, 380, fall), y: C.lerp(FY + 20, FY - 78, fall), scale: 1.05, rot: 90 * fall, turn: 0, lean: (1 - fall) * Math.sin(ta * 2.6) * 7, tilt: (1 - fall) * Math.sin(ta * 2.1) * 9, look: [0, 0.3], sleepy: 0.6, blink: ta > 81.2 ? 1 : 0, mouth: fall > 0.5 ? 'flat' : 'O', browWorry: 1, pale: 0.5, arms: { L: { sh: C.lerp(-60, -24, fall), el: C.lerp(-60, -30, fall), hand: 0 }, R: { sh: 20, el: 20, hand: 0 } } };
          }
          c.x += j * (ta > 87.5 ? 16 : 9); c.y += j * (ta > 87.5 ? 8 : 3); V.cam(c);
          V.update(ta, { dark: [mode ? 0.3 : 0.1, 0.7, 0.96], boxes: 0, h: 22, m: Math.min(6, Math.max(0, (ta - 77) / 2)) });
          L.shadow.setAttribute('opacity', mode && ta > 81.3 ? 0 : 0.22);
          L.set(st); gas(ta, mode ? 200 + amt * 900 : 180, mode ? 1 : C.smooth((ta - 77) / 0.8)); haze.setAttribute('opacity', 0.05 + amt * 0.2);
          door.setAttribute('opacity', ta > 90.1 ? 0.5 + 0.4 * Math.sin(ta * 12) : 0); fd(C.smooth((ta - 90.45) / 0.4));
        };
      }
      // o ponto de vista dela: os olhos se abrindo
      function pov(G) {
        const sky = g(G); el('rect', { x: -100, y: -100, width: 1300, height: 2200, fill: 'url(#cityNight)' }, sky);
        for (let i = 0; i < 70; i++) { const r = C.rng(60 + i); el('circle', { cx: r() * 1080, cy: r() * 1900, r: 2 + r() * 3, fill: '#fff8dc', opacity: 0.8 }, sky); }
        el('path', O({ d: 'M -20 -20 L 250 -20 L 90 700 L -20 760 Z', fill: '#c98f6b' }), sky); el('path', O({ d: 'M 1100 -20 L 900 -20 L 1010 560 L 1100 600 Z', fill: '#9bcfb0' }), sky);
        for (const [x, y] of [[60, 80], [40, 300], [30, 500]]) el('rect', O({ x, y, width: 80, height: 110, fill: '#ffd98a' }), sky);
        const rg = el('circle', { cx: 960, cy: 1300, r: 900, fill: 'url(#glowWarm)' }, G), W = g(G);
        const B = C.makeChar(W, CAST.bombeiro), A = C.makeChar(W, CAST.ademir), H = C.makeChar(W, CAST.theo);
        const bl = g(W); el('path', O({ d: 'M -200 2100 L -200 1420 Q 120 1240 540 1235 Q 960 1240 1280 1420 L 1280 2100 Z', fill: '#8fb0d6', 'stroke-width': 7 }), bl); el('path', { d: 'M 200 1330 Q 260 1600 180 2000 M 560 1245 Q 520 1600 600 2000 M 880 1330 Q 830 1600 930 2000', stroke: '#6d8fb8', 'stroke-width': 10, fill: 'none' }, bl);
        const red = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#ff3b3b', opacity: 0, style: 'mix-blend-mode:soft-light' }, G);
        const u = el('path', { fill: '#120b10' }, G), d = el('path', { fill: '#120b10' }, G);
        return (tl, ta) => {
          const f = 0.5 + 0.5 * Math.sin(ta * 6); red.setAttribute('opacity', 0.15 + f * 0.4); rg.setAttribute('opacity', f * 0.6);
          const o = C.key([[91.0, 0], [91.8, 0.28], [92.1, 0.06], [92.9, 1.1], [94.2, 2.4], [99, 2.4]], ta), h = o * 1500, cy = 900;
          u.setAttribute('d', `M -50 -50 H 1130 V ${cy - h * 0.35} Q 540 ${cy - h * 1.1} -50 ${cy - h * 0.35} Z`); d.setAttribute('d', `M -50 1970 H 1130 V ${cy + h * 0.35} Q 540 ${cy + h * 1.1} -50 ${cy + h * 0.35} Z`);
          const bi = C.easeOut((ta - 91.3) / 0.8), ai = C.easeOut((ta - 94.6) / 0.6), ti = C.easeOut((ta - 95.6) / 0.7), z = 1 + C.ease((ta - 96) / 3) * 0.12;
          W.setAttribute('transform', `translate(540,800) scale(${z}) translate(-540,-800) rotate(${Math.sin(ta * 0.9) * 1.2} 540 900)`);
          const P = (R, x, y, s, rot) => { const st = E.headAt(R, x, y, s); st.rot = rot; const a = rot * Math.PI / 180, hy = R.hy * s; st.x = x + hy * Math.sin(a); st.y = y - hy * Math.cos(a); return st; };
          B.set(Object.assign(P(B, C.lerp(-450, 250, bi), 620 - ai * 20, 2.1, 38), { turn: 0.3, look: [0.6, 0.6], blink: C.blinkAt(ta, 22), mouth: ta > 92.8 && ta < 94.4 ? 'open' : 'smile', mouthOpen: 0.3 + 0.3 * Math.sin(ta * 13), browWorry: 0.6, arms: E.HANG }));
          A.set(Object.assign(P(A, C.lerp(1650, 835, ai), 590, 2.1, -38), { turn: -0.3, look: [-0.6, 0.6], blink: C.blinkAt(ta, 23), mouth: 'smile', browWorry: 1, browRaise: 0.4, arms: E.HANG }));
          H.set(Object.assign(P(H, 540, C.lerp(1900, 985, ti), 2.1, 0), { turn: 0, look: [0, 0.2], blink: C.blinkAt(ta, 24), mouth: 'frown', browWorry: 1, browRaise: 0.7, wide: 0.4, arms: { L: E.reach(H, 1, 22, H.dims.shY + 26), R: E.reach(H, -1, -22, H.dims.shY + 26) } }));
        };
      }
      const run = C.shots(svg, [{ t0: 75.25, t1: 78.95, build: G => room(G, 0) }, { t0: 78.95, t1: 91.0, build: G => room(G, 1) }, { t0: 91.0, t1: 999, build: pov }]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
