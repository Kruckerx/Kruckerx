/* CENA 2 — ouvido na parede; o porteiro; o apartamento vazio que bate */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, K = E.K;
  S.c2 = {
    T0: 21.6, dur: 26.95,
    build(svg) {
      E.defs(svg);
      function ear(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), kn = E.knock(V.L.fx, E.W1 - 6, 985, -1, { s: 0.6 });
        return (tl, ta) => {
          const j = E.jolt(ta, K.toc), k = C.smooth((ta - 22.6) / 0.9), back = C.smooth((ta - 27.4) / 0.35);
          const c = E.mixCam(E.aim(800, 1140, 1.6, 540, 800), E.aim(900, 1140, 2.6, 560, 800), C.ease(C.clamp(tl / 4, 0, 1))); c.x += j * 8; V.cam(E.mixCam(c, E.aim(850, 1130, 2.0, 540, 800), C.ease((ta - 27.4) / 1.2)));
          V.update(ta, { dark: [0.2, 0.6, 0.95], h: 22, m: 0 }); kn.set(ta, K.toc);
          const x = C.lerp(C.lerp(740, 868, k), 780, back);
          L.set({ x, y: FY + 20, scale: 1.05, lean: 5 * k * (1 - back), tilt: 8 * k * (1 - back), turn: C.lerp(0.5, 0.15, k) * (1 - back) + 0.3 * back, look: [0.9, -0.1], wide: 0.9 * C.smooth((ta - 25.5) / 0.15), browRaise: 0.8, browWorry: C.smooth((ta - 25.5) / 0.2), blink: ta > 25.4 ? 0 : C.blinkAt(ta, 4), mouth: ta < 25.5 ? 'flat' : ta < 28 ? 'O' : 'scared', mouthOpen: 0.3,
            arms: { L: E.reach(L, 1, C.lerp(60, (992 - x) / 1.05, k) * (1 - back) + 20 * back, L.dims.shY + 30), R: E.reach(L, -1, -10, L.dims.shY + 60) } });
        };
      }
      function lobby(G, two) {
        const V = E.lobby(G), A = C.makeChar(V.L.chars, CAST.ademir), L = C.makeChar(V.L.chars2, CAST.livia);
        return (tl, ta) => {
          const W = S.words('p01'), run = C.clamp((ta - 30) / 1.7, 0, 1);
          V.cam(two ? E.mixCam(E.aim(700, 1160, 1.75, 560, 800), E.aim(770, 1130, 2.2, 560, 800), C.ease(tl / 3.6)) : E.mixCam(E.aim(520, 1150, 1.3, 540, 840), E.aim(590, 1150, 1.5, 540, 820), C.ease(tl / 3)));
          const wk = run < 1 ? C.walk(tl * 2.9, 1.7) : {};
          L.set(Object.assign({}, wk, { x: C.lerp(-130, 370, C.easeOut(run)), y: FY + 40, scale: 1.05, turn: 0.55, look: [0.8, -0.1], blink: C.blinkAt(ta, 5), mouth: two ? 'frown' : 'open', mouthOpen: 0.4 + 0.2 * Math.sin(ta * 12), browWorry: 1, browRaise: 0.5, bob: run < 1 ? wk.bob : Math.sin(ta * 9) * 3,
            arms: run < 1 ? wk.arms : { L: { sh: -70 + Math.sin(ta * 8) * 4, el: -40, hand: 0 }, R: { sh: 8, el: -10, hand: 0 } } }));
          const tk = C.talk(W, ta) || {}; const up = C.smooth((ta - 31.4) / 0.4);
          A.set(Object.assign({ x: 790, y: FY + 10, scale: 1.02, turn: C.lerp(0.2, -0.45, up), look: [ta > 35.6 ? 0.2 : -0.8 * up, ta > 35.6 ? -0.8 : 0], blink: C.blinkAt(ta, 6), mouth: 'neutral', browRaise: 0.8 * up, browWorry: two ? 0.7 : 0, tilt: two ? Math.sin(C.clamp((ta - 35.6) / 1.2, 0, 1) * Math.PI * 4) * 4 : 0,
            arms: { L: { sh: -14, el: 30, hand: 0 }, R: { sh: 14, el: -40, hand: 0 } } }, tk));
        };
      }
      function empty(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), A = C.makeChar(V.L.chars, CAST.ademir); E.torchHeld(A, 1);
        const beam = E.beam(V.L.fx), kn = E.knock(V.L.fx, 1938, 1080, -1, { s: 1.15 });
        const dust = []; for (let i = 0; i < 26; i++) { const r = C.rng(40 + i); dust.push([el('circle', { r: 2 + r() * 3, fill: '#fff3c4' }, V.L.fx), r() * 900, r() * 700, r()]); }
        return (tl, ta) => {
          const open = C.smooth((ta - 37.9) / 0.9), w = C.clamp((ta - 38.4) / 1.6, 0, 1), j = E.jolt(ta, K.vazio), fr = C.smooth((ta - 47.3) / 0.15);
          let c = E.mixCam(E.aim(1300, 1140, 1.35, 540, 820), E.aim(1500, 1150, 1.15, 540, 830), C.ease((ta - 38.6) / 2));
          c = E.mixCam(c, E.aim(1560, 1440, 1.55, 540, 960), E.on(ta, 40.6, 44.3, 1.1)); c = E.mixCam(c, E.aim(1660, 1130, 1.45, 540, 800), C.ease((ta - 44.2) / 2.6)); c.x += j * 16; c.y += j * 7; V.cam(c);
          V.update(ta, { dark: [0.4, 0.5, 0.96], door: open, h: 22, m: 6 }); kn.set(ta, K.vazio);
          const wk = w > 0 && w < 1 ? C.walk(tl * 1.8, 0.8) : {}, ax = C.lerp(1290, 1530, C.smooth(w)) - fr * 40, lx = C.lerp(1230, 1360, C.smooth(w)) - fr * 40;
          const ang = C.key([[38, 10], [39.6, -14], [40.8, 35], [42.2, 58], [43.8, 40], [45.4, -4], [99, -4]], ta), len = 430 - 120 * E.on(ta, 41, 44.6, 0.8);
          const hx = 95, hy = A.dims.shY + 60, rc = E.reach(A, 1, hx, hy); rc.hand = ang - 90 - rc.sh - rc.el;
          const vis = ta > 38.1 ? 1 : 0;
          A.set(Object.assign({}, wk, { opacity: vis, x: ax, y: FY + 16, scale: 1.02, turn: 0.5, look: [0.8, ang / 60], blink: fr ? 0 : C.blinkAt(ta, 7), wide: fr, mouth: fr ? 'scared' : 'neutral', mouthOpen: 0.5, browRaise: 0.6, browWorry: 0.7, bob: (wk.bob || 0) - Math.abs(j) * 14, arms: { L: rc, R: { sh: 10, el: -20, hand: 0 } } }));
          L.set(Object.assign({}, wk, { opacity: vis, x: lx, y: FY + 26, scale: 1.05, turn: 0.45, look: [0.8, ta > 41 && ta < 44 ? 0.7 : 0], blink: fr ? 0 : C.blinkAt(ta, 8), wide: fr, mouth: fr ? 'wow' : 'frown', mouthOpen: 0.7, browRaise: 0.5 + fr * 0.5, browWorry: 1, bob: (wk.bob || 0) - Math.abs(j) * 14, arms: { L: E.reach(L, 1, 70, L.dims.shY + 40), R: E.reach(L, -1, -10, L.dims.shY + (fr ? 10 : 60)) } }));
          beam(ax + hx * 1.02 + Math.cos(ang * Math.PI / 180) * 62, FY + 16 + hy * 1.02 + Math.sin(ang * Math.PI / 180) * 62, ang, Math.min(len, (1942 - ax - hx) / Math.max(0.05, Math.cos(ang * Math.PI / 180)) - 62, ang > 5 ? (FY + 34 - (FY + 16 + hy * 1.02)) / Math.sin(ang * Math.PI / 180) - 62 : 9999), vis);
          dust.forEach(([d, x, y, r]) => { d.setAttribute('cx', 1060 + (x + ta * (6 + r * 12)) % 880); d.setAttribute('cy', 760 + (y + ta * (8 + r * 10) + (fr ? (ta - 47.3) * 60 : 0)) % 760); d.setAttribute('opacity', 0.25 + 0.3 * Math.sin(ta * 2 + r * 9)); });
        };
      }
      const run = C.shots(svg, [{ t0: 21.6, t1: 30.0, build: ear }, { t0: 30.0, t1: 33.35, build: G => lobby(G, false) }, { t0: 33.35, t1: 37.35, build: G => lobby(G, true) }, { t0: 37.35, t1: 999, build: empty }]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
