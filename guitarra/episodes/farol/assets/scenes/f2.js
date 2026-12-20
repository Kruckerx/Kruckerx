/* CENA 2 — a subida, a sala da lente, os vaga-lumes (18.83 – 35.09 s) */
(function () {
  const C = window.Cartoon, T = C.Town, F = C.Sea, S = window.Scenes, E = window.EP;
  S.f2 = {
    T0: 18.83, dur: 16.26,
    build(svg) {
      T.defs(svg); F.glowDefs(svg);
      // E1: the door creaks open
      function door(G) {
        const W = E.coast(G); const D = C.makeChar(W.L.chars, CAST.davi);
        return (tl, ta) => {
          W.cam(E.aim(E.LHX, E.SHORE - 200, 2.4, 540, 900));
          W.update(ta);
          const op = C.smooth((tl - 0.15) / 0.5);
          W.lh.door.setAttribute('transform', `translate(${-45 * E.LHS},0) scale(${1 - op * 0.85},1) translate(${45 * E.LHS},0)`);
          const pu = E.reach(D, 1, 70, D.dims.shY + 30);
          D.set({ x: E.LHX - 70, y: E.SHORE - 20, scale: 0.45, turn: 0.5, look: [0.9, -0.1], blink: C.blinkAt(ta, 31), mouth: 'flat', browWorry: 0.3, browRaise: 0.4, lean: 6, arms: { L: { sh: pu.sh, el: pu.el, hand: 0 } } });
          D.root.setAttribute('opacity', 1 - C.smooth((tl - 0.6) / 0.2));
        };
      }
      // E2: climbing the spiral stairs with a flashlight
      function climb(G) {
        const St = E.stairs(G); const D = C.makeChar(St.L.chars, CAST.davi); const torch = E.torch(St.L.fx);
        return (tl, ta) => {
          const u = 4 + C.lerp(0, 40, C.smooth(tl / 1.55)), i = Math.floor(u), f = u - i;
          const a = E.helix(i), b = E.helix(i + 1), x = C.lerp(a.x, b.x, f), y = C.lerp(a.y, b.y, f);
          const dir = Math.cos(u * 0.33) > 0 ? 1 : -1;
          C.cam(St.Ls, E.aim(540, y - 200, 1.0, 540, 1050));
          const w = C.walk(u * 0.5, 1.2);
          const arm = E.reach(D, 1, 60, D.dims.shY + 20);
          D.set(Object.assign(w, { x, y, scale: 0.9, turn: 0.45 * dir, look: [0.5 * dir, -0.6], blink: 0, mouth: 'flat', browWorry: 0.4, wide: 0.2, arms: Object.assign({}, w.arms, { L: { sh: arm.sh, el: arm.el, hand: 0 } }) }));
          torch(x + 50 * dir, y + D.dims.shY * 0.9, dir > 0 ? -50 : -130, 520);
        };
      }
      const room = (G, cast) => { const R = E.lanternRoom(G); const D = C.makeChar(R.L.chars, CAST.davi); const torch = E.torch(R.L.chars); return { R, D, torch }; };
      // F: "Tem alguém aí?" — head pops up through the trapdoor
      function peek(G) {
        const { R, D, torch } = room(G);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(820, 1330, 2.3, 540, 1000));
          R.update(ta, { lens: 0.05, dark: 0.45 });
          R.ff({ cx: 540, cy: 820, rx: 200, ry: 260, t: ta, count: 0 });
          const up = C.smooth(tl / 0.4), tk = C.talk(S.words('d01'), ta) || { mouth: 'flat' };
          const hand = E.reach(D, -1, -60, D.dims.shY + 10);
          D.set(Object.assign({ x: 860, y: 1820 - up * 160, scale: 1.25, turn: -0.35, look: [-0.8, -0.2], blink: C.blinkAt(ta, 32), browRaise: 0.6, browWorry: 0.4, wide: 0.2, arms: { R: { sh: hand.sh, el: hand.el, hand: 0 } } }, tk));
          torch(860 - 75, 1820 - up * 160 + D.dims.shY * 1.25 + 12, 190, 700, 1);
        };
      }
      // G: nobody... then thousands of fireflies inside the lens
      function reveal(G) {
        const { R, D, torch } = room(G);
        return (tl, ta) => {
          const z = C.lerp(1.0, 1.08, tl / 5.7);
          C.cam(R.Ls, E.aim(560, 1100, z, 540, 1000));
          const n = C.smooth((ta - 25.1) / 2.6);
          R.update(ta, { lens: 0.08 + 0.45 * n, dark: 0.45 * (1 - n) + 0.1 });
          R.ff({ cx: 540, cy: 820, rx: 220, ry: 270, t: ta, count: n, size: 1.4 });
          const look = C.key([[23.15, -0.8], [24.0, 0.6], [24.9, -0.2], [25.4, 0]], ta);
          const wow = C.smooth((ta - 25.6) / 0.4);
          const walk = C.smooth((tl - 0.1) / 0.9), x = C.lerp(900, 820, walk);
          D.set({ x, y: 1660, scale: 1.25, turn: C.lerp(-0.35, -0.25, wow), look: [look, -0.2 - 0.3 * wow], blink: C.blinkAt(ta, 33), mouth: wow > 0.5 ? 'wow' : 'flat', mouthOpen: 0.6, wide: 0.6 * wow, browRaise: 0.3 + 0.6 * wow, pupil: 1 + 0.3 * wow,
            arms: { R: { sh: C.lerp(30, 10, wow), el: C.lerp(60, 20, wow) }, L: { sh: -10, el: -20 } } });
          torch(x - 70, 1660 + D.dims.shY * 1.25 + 20, 180 + look * 25, 600, 1 - wow);
        };
      }
      // H: they gather, the lens glows
      function gather(G) {
        const { R, D } = room(G);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(620, 980, 1.1 + tl * 0.04, 540, 900));
          const k = C.smooth((ta - 29.0) / 2.2);
          R.update(ta, { lens: 0.55 + 0.45 * k, dark: 0 });
          R.ff({ cx: 540, cy: 820, rx: C.lerp(230, 140, k), ry: C.lerp(280, 200, k), t: ta, count: 1, size: 1.4 });
          D.set({ x: 860, y: 1660, scale: 1.25, turn: -0.25, look: [-0.5, -0.5], blink: C.blinkAt(ta, 34), mouth: 'bigsmile', squint: 0.3, browRaise: 0.6, tilt: -4 });
        };
      }
      // H2: the beam reaches far out to sea; storm clouds arrive
      function farSea(G) {
        const W = E.coast(G);
        const b = F.boat(W.L.boats); const P = C.makeChar(b.crew, CAST.pai); P.set({ x: -60, y: -90, scale: 0.5, mouth: 'smile', turn: 0.3 });
        return (tl, ta) => {
          W.cam(E.aim(1700, 1000, 0.5, 540, 1150));
          W.update(ta, { lh: { ang: 3.14, len: 4200, width: 340 } });
          const bb = E.bob(ta, E.stormK(ta)); b.set({ x: 2450, y: E.SHORE + 120 + bb.dy, s: 0.4, rot: bb.rot, lamp: 1 });
        };
      }
      const run = C.shots(svg, [
        { t0: 18.83, t1: 19.75, build: door },
        { t0: 19.75, t1: 21.03, build: climb },
        { t0: 21.03, t1: 23.15, build: peek },
        { t0: 23.15, t1: 28.81, build: reveal },
        { t0: 28.81, t1: 31.9, build: gather },
        { t0: 31.9, t1: 99, build: farSea },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
