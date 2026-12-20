/* CENA 4 — o farol brilha, o barco volta, pai e filho, a vila cuida do farol (53.78 – 73.92 s) */
(function () {
  const C = window.Cartoon, T = C.Town, F = C.Sea, S = window.Scenes, E = window.EP;
  // boat path home: far right -> pier end
  const boatX = ta => C.lerp(2500, E.PIER[1] + 260, C.smooth((ta - 55.6) / 3.6));
  S.f4 = {
    T0: 53.78, dur: 20.14,
    build(svg) {
      T.defs(svg); F.glowDefs(svg);
      const mkBoat = W => { const b = F.boat(W.L.boats); const P = C.makeChar(b.crew, CAST.pai); return { b, P }; };
      // O: the lighthouse blazes, the boat turns home
      function blaze(G) {
        const W = E.coast(G); const { b, P } = mkBoat(W);
        return (tl, ta) => {
          W.cam(E.aim(C.lerp(1300, 1500, C.smooth(tl / 4)), 1000, 0.58, 540, 1200));
          W.update(ta, { lh: { ang: Math.PI + Math.sin(ta * 0.6) * 0.3 } });
          const r = E.stormK(ta), bb = E.bob(ta, r), x = boatX(ta);
          P.set({ x: -60, y: -90, scale: 0.5, turn: -0.3, look: [-0.8, -0.3], mouth: ta > 55.5 ? 'bigsmile' : 'O', mouthOpen: 0.4, browRaise: 0.6, wide: 0.3 });
          b.set({ x, y: E.SHORE + 110 + bb.dy, s: 0.6, rot: -bb.rot, lamp: 0, flip: true });
        };
      }
      // P: Davi runs down the pier as the boat arrives
      function arrive(G) {
        const W = E.coast(G); const { b, P } = mkBoat(W); const D = C.makeChar(W.L.chars, CAST.davi);
        return (tl, ta) => {
          W.cam(E.aim(760, E.SHORE - 200, 1.2, 540, 1000));
          W.update(ta);
          const bb = E.bob(ta, E.stormK(ta) * 0.5);
          P.set({ x: -60, y: -90, scale: 0.5, turn: -0.3, look: [-0.8, 0], mouth: 'bigsmile', browRaise: 0.5 });
          b.set({ x: boatX(ta), y: E.SHORE + 110 + bb.dy, s: 0.6, rot: -bb.rot, flip: true });
          const x = C.lerp(180, 760, C.smooth(tl / 1.2)), w = C.walk(ta * 3, tl < 1.2 ? 1.4 : 0);
          D.set(Object.assign(w, { x, y: E.SHORE, scale: 0.5, turn: 0.45, lean: 8 * (tl < 1.2 ? 1 : 0), look: [0.8, 0], blink: C.blinkAt(ta, 51), mouth: 'bigsmile', browRaise: 0.5 }));
        };
      }
      // Q/R: on the pier — "Filho! Foi você que acendeu o farol?" / "Não fui só eu, pai."
      function pier(G, focus) {
        const W = E.coast(G); const Pa = C.makeChar(W.L.chars, CAST.pai); const D = C.makeChar(W.L.chars, CAST.davi);
        const ff = F.fireflies(W.L.fg, 30, 6);
        return (tl, ta) => {
          const two = ta > 63.25;
          const cam = focus === 'pai' ? E.aim(700, E.SHORE - 330, 2.6, 560, 820) : two ? E.aim(780, E.SHORE - 260, 1.8 - (ta - 63.25) * 0.05, 540, 880) : E.aim(830, E.SHORE - 200, 2.9, 560, 820);
          W.cam(cam); W.update(ta);
          const tkP = C.talk(S.words('p01'), ta), tkD = C.talk(S.words('d03'), ta);
          const kneel = 0, bend = C.smooth((ta - 59.0) / 0.4);
          Pa.set(Object.assign({ x: 690, y: E.SHORE, scale: 0.6, turn: 0.35, look: [0.7, 0.4], blink: C.blinkAt(ta, 52), mouth: 'bigsmile', browRaise: 0.4, lean: 4 * bend, nod: 8 * bend,
            arms: { L: { sh: -50, el: -40, hand: 0 } } }, tkP || {}));
          const up = C.smooth((ta - 62.9) / 0.5);
          D.set(Object.assign({ x: 840, y: E.SHORE, scale: 0.5, turn: -0.35, look: [C.lerp(-0.7, 0.3, up), C.lerp(0, -0.8, up)], blink: C.blinkAt(ta, 53), mouth: 'bigsmile', browRaise: 0.4, tilt: 6 * up,
            arms: up > 0.5 ? { L: { sh: -130, el: -10, hand: 0, fingers: [1, 0, 0, 0] } } : undefined }, tkD || {}));
          ff({ cx: 900, cy: E.SHORE - 420, rx: 240, ry: 130, t: ta, count: C.smooth((ta - 62.6) / 1), size: 1.0 });
        };
      }
      // S: the whole village by the lighthouse, fireflies everywhere; crane out
      function village(G) {
        const W = E.coast(G);
        const folk = [[930, 0, 0.5], [1010, 3, 0.45], [1390, 1, 0.48], [1470, 6, 0.52], [1540, 4, 0.47], [860, 5, 0.47]].map(([x, i, s], j) => ({ R: C.makeChar(W.L.chars, CAST.town[i]), x, s, j }));
        const Pa = C.makeChar(W.L.chars, CAST.pai), Ma = C.makeChar(W.L.chars, CAST.mae), D = C.makeChar(W.L.chars, CAST.davi);
        const ff = F.fireflies(W.L.fg, 60, 11);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          const k = C.ease((ta - 64.8) / 5.5);
          const a = E.aim(1180, E.SHORE - 200, 1.5, 540, 1050), b = E.aim(1100, 900, 0.62, 540, 1000);
          W.cam({ x: C.lerp(a.x, b.x, k), y: C.lerp(a.y, b.y, k), zoom: C.lerp(a.zoom, b.zoom, k), fx: 540, fy: 960 });
          W.update(ta, { storm: 0, night: 1, lh: { ang: ta * 1.1 } });
          const gy = E.SHORE - 20 - 40;
          folk.forEach(P => P.R.set({ x: P.x, y: gy, scale: P.s, turn: P.x < 1250 ? 0.4 : -0.4, look: [P.x < 1250 ? 0.6 : -0.6, -0.6], blink: C.blinkAt(ta, 60 + P.j), mouth: 'bigsmile', browRaise: 0.4, arms: P.j === 2 ? { R: { sh: 150 + Math.sin(ta * 7) * 15, el: 30 } } : undefined }));
          Pa.set({ x: 1100, y: gy, scale: 0.6, turn: 0.2, look: [0.3, -0.7], blink: C.blinkAt(ta, 66), mouth: 'bigsmile' });
          Ma.set({ x: 1330, y: gy, scale: 0.55, turn: -0.2, look: [-0.3, -0.7], blink: C.blinkAt(ta, 67), mouth: 'bigsmile' });
          D.set({ x: 1210, y: gy, scale: 0.47, turn: 0, look: [0, -0.9], blink: C.blinkAt(ta, 68), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: -150, el: -20, hand: 0 }, R: { sh: 150, el: 20, hand: 0 } } });
          ff({ cx: 1220, cy: E.SHORE - 520, rx: 480, ry: 340, t: ta, count: 1, size: 1.1 });
          fade.setAttribute('opacity', C.smooth((ta - 70.6) / 0.6));
        };
      }
      function card(G) {
        const K = E.card(G, ['O FAROL QUE', 'ACENDIA SOZINHO']);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.lh.set(1, ta, { ang: ta * 1.2, len: 900, width: 120 });
          K.ff({ cx: 540, cy: 760 - 1180 * 0.42, rx: 160, ry: 120, t: ta, count: 1, size: 0.8 });
          K.ts.forEach((t, i) => { const e = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', e); t.setAttribute('transform', `translate(0,${(1 - e) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 53.78, t1: 58.0, build: blaze },
        { t0: 58.0, t1: 59.19, build: arrive },
        { t0: 59.19, t1: 61.7, build: G => pier(G, 'pai') },
        { t0: 61.7, t1: 64.54, build: G => pier(G, 'davi') },
        { t0: 64.54, t1: 71.22, build: village },
        { t0: 71.22, t1: 99, build: card },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
