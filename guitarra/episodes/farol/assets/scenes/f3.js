/* CENA 3 — a tempestade, a luz apaga, o barco no mar, o Davi acende a lanterna (35.09 – 53.78 s) */
(function () {
  const C = window.Cartoon, T = C.Town, F = C.Sea, S = window.Scenes, E = window.EP;
  S.f3 = {
    T0: 35.09, dur: 18.69,
    build(svg) {
      T.defs(svg); F.glowDefs(svg);
      const room = G => { const R = E.lanternRoom(G); const D = C.makeChar(R.L.chars, CAST.davi); const torch = E.torch(R.L.chars); return { R, D, torch }; };
      // J: the storm hits the coast
      function storm(G) {
        const W = E.coast(G);
        return (tl, ta) => {
          const sh = C.shake(ta, 6 * E.flash(ta), 3);
          const c = E.aim(900, 1050, 0.62 + tl * 0.03, 540, 1150);
          W.cam(Object.assign(c, { x: c.x + sh.x, y: c.y + sh.y }));
          W.update(ta);
        };
      }
      // K: the wind bursts the window, fireflies are blown away, the light goes out
      function blown(G) {
        const { R, D } = room(G);
        return (tl, ta) => {
          const open = C.smooth((ta - 37.75) / 0.25), sc = C.smooth((ta - 37.95) / 1.4);
          const sh = C.shake(ta, 10 * (open - C.smooth((ta - 38.6) / 0.6)), 7);
          const c = E.aim(560, 1000, 0.95, 540, 980); C.cam(R.Ls, Object.assign(c, { x: c.x + sh.x, y: c.y + sh.y }));
          const lit = E.lightK(ta);
          R.update(ta, { lens: lit * (1 - 0.5 * sc), dark: 0.6 * (1 - lit), open });
          R.ff({ cx: 540, cy: 820, rx: 160, ry: 210, t: ta, count: 1, size: 1.4, scatter: sc, wind: [-1, -0.25], alpha: 1 - C.smooth((ta - 39.2) / 0.5) });
          const cover = C.smooth((ta - 37.9) / 0.3);
          const a = E.reach(D, 1, 40, E.headY(D) + 20), b = E.reach(D, -1, -40, E.headY(D) + 20);
          D.set({ x: 820 - 30 * cover, y: 1660, scale: 1.25, turn: -0.3, look: [0.8, 0], blink: 0, mouth: cover > 0.5 ? 'scared' : 'smile', squint: 0.7 * cover, browWorry: 0.8 * cover, lean: -8 * cover,
            arms: { L: { sh: C.lerp(-10, a.sh, cover), el: C.lerp(-20, a.el, cover) }, R: { sh: C.lerp(10, b.sh, cover), el: C.lerp(20, b.el, cover) } } });
        };
      }
      // L: the father's boat in the storm, no light anywhere
      function boatStorm(G) {
        const W = E.coast(G);
        const b = F.boat(W.L.boats); const P = C.makeChar(b.crew, CAST.pai);
        return (tl, ta) => {
          const bb = E.bob(ta, 1);
          const x = 2400, y = E.SHORE + 120 + bb.dy;
          W.cam(E.aim(x - 40, E.SHORE - 120, 1.5, 540, 1000));
          W.update(ta, { roughMul: 1.3 });
          P.set({ x: -60, y: -90, scale: 0.5, turn: -0.35, look: [-0.9, 0.1], blink: C.blinkAt(ta, 41), mouth: 'frown', browWorry: 0.9, wide: 0.5, arms: { L: { sh: -40, el: -60 }, R: { sh: 40, el: 60 } } });
          b.set({ x, y, s: 0.95, rot: bb.rot, lamp: 0.0 });
        };
      }
      // M: "Calma, eu vou ajudar vocês!" — a few frightened fireflies left on the floor
      function calm(G) {
        const { R, D, torch } = room(G);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(640, 1420, 2.0, 540, 1050));
          R.update(ta, { lens: 0, dark: 0.55, open: 1 });
          R.ff({ cx: 470, cy: 1560, rx: 90, ry: 40, t: ta, count: 0.12, size: 1.2, swirl: 0.3 });
          const tk = C.talk(S.words('d02'), ta) || { mouth: 'smile' };
          D.set(Object.assign({ x: 720, y: 1700, scale: 1.25, turn: -0.4, look: [-0.8, 0.6], nod: 10, blink: C.blinkAt(ta, 42), browRaise: 0.3, browWorry: 0.3, lean: 10,
            arms: { R: { sh: 60, el: 30, hand: 0 } } }, tk));
          torch(720 - 80, 1700 + D.dims.shY * 1.25 + 40, 160, 380, 1);
        };
      }
      // N: shut the window, light the old lantern, fireflies come back one by one
      function relight(G) {
        const { R, D } = room(G);
        return (tl, ta) => {
          const z = ta < 49.5 ? 1.25 : C.lerp(1.25, 0.95, C.smooth((ta - 49.5) / 3));
          C.cam(R.Ls, E.aim(C.lerp(820, 520, C.smooth((ta - 47.1) / 0.7)), 1050, z, 540, 1000));
          const open = 1 - C.smooth((ta - 46.9) / 0.4), lamp = C.smooth((ta - 47.9) / 0.4);
          const back = C.clamp((ta - 49.9) / 2.6, 0, 1);
          R.update(ta, { lens: Math.max(lamp * 0.35, back), lamp, dark: 0.55 * (1 - lamp * 0.6) * (1 - back), open });
          R.ff({ cx: 540, cy: 820, rx: 160, ry: 210, t: ta, count: back, size: 1.4, scatter: 1 - C.smooth((ta - 49.9) / 2.8), wind: [1.1, -0.2] });
          // Davi: pushes the window shut (to the right), then reaches up to the lamp (left)
          const xs = C.key([[46.37, 900], [46.9, 930], [47.6, 345], [49.0, 345], [49.8, 400]], ta);
          const reachR = C.smooth((ta - 46.6) / 0.3) * (1 - C.smooth((ta - 47.2) / 0.3));
          const reachL = C.smooth((ta - 47.6) / 0.3) * (1 - C.smooth((ta - 48.6) / 0.4));
          const walking = (ta > 47.1 && ta < 47.6) || (ta > 49.0 && ta < 49.8);
          const w = C.walk(ta * 2.4, walking ? 1 : 0);
          const pushA = E.reach(D, 1, 90, D.dims.shY + 20), upA = E.reach(D, -1, (180 - 345) / 1.25, (1110 + 126 - 1660) / 1.25);
          const face = ta < 47.3 ? 0.45 : ta < 49.0 ? -0.4 : -0.2;
          D.set(Object.assign(w, { x: xs, y: 1660, scale: 1.25, turn: face, look: [face * 2, ta > 49.9 ? -0.5 : -0.1], blink: C.blinkAt(ta, 43), mouth: back > 0.3 ? 'bigsmile' : 'flat', squint: 0.25 * back, browRaise: 0.3 + 0.4 * back, lean: 6 * reachR,
            arms: Object.assign({}, w.arms, reachR > 0.01 ? { L: { sh: C.lerp(-8, pushA.sh, reachR), el: C.lerp(-10, pushA.el, reachR) } } : {}, reachL > 0.01 ? { R: { sh: C.lerp(8, upA.sh, reachL), el: C.lerp(10, upA.el, reachL), hand: 0 } } : {}) }));
        };
      }
      const run = C.shots(svg, [
        { t0: 35.09, t1: 37.4, build: storm },
        { t0: 37.4, t1: 40.89, build: blown },
        { t0: 40.89, t1: 44.08, build: boatStorm },
        { t0: 44.08, t1: 46.37, build: calm },
        { t0: 46.37, t1: 99, build: relight },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
