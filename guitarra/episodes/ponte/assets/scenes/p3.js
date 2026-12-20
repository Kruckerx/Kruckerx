/* CENA 3 — a casinha, o Pipoca, as fotos, a chuva diminuindo (29.75 – 43.98 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, el = C.el, g = C.g;
  S.p3 = {
    T0: 29.75, dur: 14.23,
    build(svg) {
      T.defs(svg);
      // I: the cabin, Bia reaches the door
      function cabinExt(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia);
        return (tl, ta) => {
          W.cam(E.aim(1680, E.BANK - 200, 2.4 + tl * 0.08, 540, 830));
          W.update(ta);
          const k = C.smooth(tl / 1.6), x = C.lerp(1520, 1700, k), w = C.walk(tl * 2.2, k < 1 ? 1 : 0);
          B.set(Object.assign(w, { x, y: E.BANK, scale: 0.42, turn: C.lerp(0.45, 0.1, k), look: [0.5, -0.1], blink: C.blinkAt(ta, 33), mouth: 'flat', browWorry: 0.5, opacity: 1 - C.smooth((tl - 1.75) / 0.3) }));
        };
      }
      // J: inside — Pipoca under the table, the hug
      function inside(G) {
        const I = E.interior(G); const B = C.makeChar(I.L.chars, CAST.bia); const D = R.dog(I.L.chars);
        const Ls = Object.values(I.L).map(l => [l, 1]);
        return (tl, ta) => {
          C.cam(Ls, E.aim(300, 1300, 1.15 + tl * 0.04, 540, 860));
          I.rain(ta, 1); if (I.dust) I.dust(ta);
          const hug = C.smooth((ta - 32.75) / 0.35);
          const x = C.lerp(900, 420, C.smooth(tl / 0.95));
          if (hug <= 0) {
            const w = C.walk(tl * 2.2, tl < 0.95 ? 1 : 0);
            B.set(Object.assign(w, { x, y: 1720, scale: 1.25, turn: -0.4, look: [-0.7, 0.3], blink: C.blinkAt(ta, 34), mouth: tl > 0.95 ? 'O' : 'flat', mouthOpen: 0.5, browRaise: tl > 0.95 ? 0.7 : 0, wide: tl > 0.95 ? 0.3 : 0 }));
            D.set({ x: 150, y: 1600, scale: 0.85, t: ta, wag: tl > 0.8 ? 1 : 0, tailDown: tl > 0.8 ? 0 : 0.8, earUp: tl > 0.8 ? 1 : 0, mouth: tl > 0.8 ? 0.4 : 0, tongue: tl > 0.8 ? 1 : 0, blink: C.blinkAt(ta, 7) });
          } else {
            E.carry(B, D, { x: 420, y: 1720, scale: 1.25, turn: 0.15, look: [0, 0], squint: 0.9 * hug, blink: 0, mouth: 'bigsmile', tilt: 6 * hug, bob: -Math.sin(ta * 5) * 3 }, 0.78, { t: ta, dir: -1, dx: 10 });
          }
        };
      }
      // K: the old photos on the wall
      function photos(G) {
        const bg = g(G);
        el('rect', { x: -100, y: -100, width: 1300, height: 2200, fill: '#8a6a4a' }, bg);
        for (let i = 0; i < 50; i++) el('path', { d: `M -100 ${-80 + i * 44} H 1300`, stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 4 }, bg);
        const wrap1 = g(G), wrap2 = g(G);
        R.photo(wrap1, 0, 0, 300, 220, E.TONICO_PHOTO(), { rot: -3, scene: E.photoPlank });
        R.photo(wrap2, 0, 0, 300, 220, E.TONICO_PHOTO().map(p => Object.assign({}, p, { st: Object.assign({}, p.st, { y: 40, scale: 0.28, arms: undefined, mouth: 'bigsmile' }) })), { rot: 2, scene: E.photoBridge });
        const vig = C.overlay(G, '#000');
        return (tl, ta) => {
          const two = ta >= 35.75;
          const lt = two ? ta - 35.75 : tl;
          wrap1.setAttribute('display', two ? 'none' : 'inline'); wrap2.setAttribute('display', two ? 'inline' : 'none');
          const w = two ? wrap2 : wrap1;
          w.setAttribute('transform', `translate(${540 + (two ? -10 : 20) * lt},${760}) scale(${2.9 + lt * 0.12})`);
          bg.setAttribute('transform', `translate(${(two ? -10 : 20) * lt},0)`);
          vig.setAttribute('opacity', 0.15);
        };
      }
      // L: at the window, the rain is thinning
      function windowShot(G) {
        const I = E.interior(G); const B = C.makeChar(I.L.chars, CAST.bia); const D = R.dog(I.L.chars);
        const Ls = Object.values(I.L).map(l => [l, 1]);
        return (tl, ta) => {
          C.cam(Ls, E.aim(600, 1250, 1.2 + tl * 0.05, 540, 880));
          I.rain(ta, E.rainK(ta)); I.outSun.setAttribute('opacity', 0.3 * C.clamp((ta - 37) / 2, 0, 1));
          E.carry(B, D, { x: 470, y: 1720, scale: 1.25, turn: 0.45, look: [0.8, -0.5], blink: C.blinkAt(ta, 35), mouth: tl > 0.6 ? 'scared' : 'flat', browWorry: 0.8, wide: tl > 0.6 ? 0.4 : 0 }, 0.78, { t: ta, dir: 1, dx: 20, dog: { earUp: 1, wag: 0, mouth: 0, tongue: 0, tilt: -10 } });
        };
      }
      // M: wide — the rain stops, the planks start to vanish from the far end; Bia bursts out
      function vanish(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          const close = C.smooth((ta - 41.3) / 0.9);
          const wide = E.aim(900, 1250, 0.95, 540, 1150), near = E.aim(1460, E.BANK - 150, 1.9, 540, 950);
          W.cam({ x: C.lerp(wide.x, near.x, close), y: C.lerp(wide.y, near.y, close), zoom: C.lerp(wide.zoom, near.zoom, close), fx: 540, fy: 960 });
          W.update(ta);
          const out = C.smooth((ta - 42.4) / 1.2), x = C.lerp(1700, 1620, out);
          const w = C.walk(ta * 2.8, out > 0 && out < 1 ? 1.2 : 0);
          E.carry(B, D, Object.assign(w, { x, y: E.BANK, scale: 0.42, turn: -0.45, look: [-0.8, 0], blink: 0, mouth: 'scared', wide: 0.5, browWorry: 0.9, opacity: C.smooth((ta - 42.3) / 0.2) }), 0.27, { t: ta, dir: -1, dx: -10 });
          D.root.setAttribute('opacity', C.smooth((ta - 42.3) / 0.2));
        };
      }
      const run = C.shots(svg, [
        { t0: 29.75, t1: 31.9, build: cabinExt },
        { t0: 31.9, t1: 34.4, build: inside },
        { t0: 34.4, t1: 37.11, build: photos },
        { t0: 37.11, t1: 38.51, build: windowShot },
        { t0: 38.51, t1: 99, build: vanish },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
