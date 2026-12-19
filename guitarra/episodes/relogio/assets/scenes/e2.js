/* CENA 2 — Caio chega correndo; às três tudo para (17.4 – 33.87 s) */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, S = window.Scenes, E = window.EP, el = C.el, g = C.g;
  const LX = 620, LY = 1450, LS = 1.3;            // Lúcia behind the bench
  S.e2 = {
    T0: 17.4, dur: 33.87 - 17.4,
    build(svg) {
      T.defs(svg);
      const caioW = ta => K.world(ta, E.STOP);
      // F: Caio runs down the street
      function run(G) {
        const St = E.street(G, { x0: -760 });
        const Ls = [[St.L.sky, 0.1], [St.L.far, 0.3], [St.L.mid, 0.85], [St.L.near, 1], [St.L.fg, 1.3]];
        const caio = E.caio(St.L.near);
        return (tl, ta) => {
          const x = -150 + tl * 520;
          C.cam(Ls, { x: x - 420, y: 40, zoom: 1.15, fy: 1250 });
          const w = C.walk(tl * 2.6, 1.5);
          caio.set(Object.assign(w, { x, y: St.base + 170, scale: 1.35, lean: 9, turn: 0.45, look: [0.7, 0], blink: C.blinkAt(ta, 61), mouth: 'open', mouthOpen: 0.35 + 0.15 * Math.sin(ta * 10), browRaise: 0.3, bob: w.bob * 1.6 }));
          St.signFace.set(caioW(ta).sec, {}); St.tower.face.set(caioW(ta).sec, {});
        };
      }
      // G: wristwatch, 14:59:5x
      function wristRun(G) {
        const W = E.wristShot(G, { skin: CAST.caio.skin, sleeve: CAST.caio.shirt, strap: '#3f8f4a', case: '#f2c230', bg: ['#f2c14e', '#e99a8c'], x: 580, y: 880, rot: -14, s: 1.4, seed: 9 });
        return (tl, ta) => W.update(ta, caioW(ta), { bob: Math.sin(ta * Math.PI * 2.6) * 26, rot: Math.sin(ta * Math.PI * 2.6) * 3 });
      }
      // shop helper
      function shopRig(G) {
        const R = E.shop(G);
        R.Ls = [[R.L.bg, 0.85], [R.L.clocks, 0.9], [R.L.back, 1], [R.L.bench, 1.02], [R.L.front, 1.08], [R.L.fg, 1.1]];
        return R;
      }
      const luciaWork = (R, ta, up, extra) => {
        const work = (1 - up) * Math.sin(ta * 9) * 6;
        R.loupe.setAttribute('opacity', 0);
        R.lucia.set(Object.assign({ x: LX, y: LY, scale: LS, turn: C.lerp(0.15, -0.3, up), look: [C.lerp(0, -0.7, up), C.lerp(0.8, 0, up)], nod: C.lerp(10, 0, up), blink: C.blinkAt(ta, 51), mouth: 'smile', browRaise: 0.3 * up,
          arms: { R: { sh: 30 + work, el: 70 }, L: { sh: -30 - work, el: -70 } } }, extra || {}));
      };
      // H: Caio bursts in
      function burst(G) {
        const R = shopRig(G);
        return (tl, ta) => {
          C.cam(R.Ls, { x: -40, y: 260, zoom: 1.12, fx: 540, fy: 1100 });
          R.clocks(ta, 'story');
          const k = C.easeOut(C.clamp(tl / 0.7, 0, 1));
          const x = C.lerp(-260, 260, k);
          const w = C.walk(tl * 2.6, 1.5 * (1 - k) + 0.05);
          const pant = k > 0.95 ? Math.sin(ta * 9) : 0;
          R.caio.set(Object.assign(w, { x, y: 1840, scale: 1.45, lean: 9 * (1 - k) + 6 * Math.max(0, pant) * 0.4, turn: 0.4, look: [0.5, -0.2], blink: C.blinkAt(ta, 62), mouth: 'open', mouthOpen: 0.5 + 0.2 * pant, browRaise: 0.4, bob: w.bob + 4 * pant,
            arms: k > 0.9 ? { L: { sh: -10, el: -10 }, R: { sh: 10, el: 10 } } : w.arms }));
          luciaWork(R, ta, C.key([[0.4, 0], [0.8, 1]], tl));
        };
      }
      // I: the clock wall, seconds sweep up to twelve, then stop
      function wall(G) {
        const R = shopRig(G);
        R.lucia.set({ x: -900 }); R.caio.set({ x: -900 });
        return (tl, ta) => {
          const z = C.lerp(2.0, 2.9, C.ease(tl / 2.0));
          const sh = ta > E.STOP && ta < E.STOP + 0.15 ? C.shake(ta, 6, 3) : { x: 0, y: 0 };
          C.cam(R.Ls, Object.assign(E.aim(470, 560, z, 540 + sh.x, 760 + sh.y)));
          R.clocks(ta, 'story');
        };
      }
      // J: wide, everything still; K1: Caio checks his wrist; L: the silent minute
      function wide(G) {
        const R = shopRig(G);
        return (tl, ta) => {
          C.cam(R.Ls, { x: -20, y: 200, zoom: 1.08, fx: 540, fy: 1100 });
          R.clocks(ta, 'story');
          R.caio.set({ x: 260, y: 1840, scale: 1.45, turn: 0.1, look: [0.2, -1], tilt: -5, blink: 0, wide: 0.6, mouth: 'O', mouthOpen: 0.3, browRaise: 0.8 });
          luciaWork(R, ta, 1, { look: [0, -1], turn: 0, tilt: 3, mouth: 'smile' });
        };
      }
      function wristLook(G) {
        const R = shopRig(G);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(330, 1340, 1.9, 540, 900));
          R.clocks(ta, 'story');
          const up = C.easeOut(C.clamp(tl / 0.35, 0, 1));
          const Ca = R.caio, hy = Ca.hy;
          const a = E.reach(Ca, 1, -4, hy + 140);
          Ca.set({ x: 260, y: 1840, scale: 1.45, turn: 0.25, look: [0.5, 1], nod: 6 * up, blink: 0, wide: 0.5 * up, mouth: 'O', mouthOpen: 0.25, browRaise: 0.6, browWorry: 0.3 * up,
            arms: { L: { sh: C.lerp(-10, a.sh, up), el: C.lerp(-10, a.el, up), hand: 0 }, R: { sh: 10, el: 10 } } });
          luciaWork(R, ta, 1);
        };
      }
      // K2: watch stuck at 15:00:00, tapped
      function wristStuck(G) {
        const W = E.wristShot(G, { skin: CAST.caio.skin, sleeve: CAST.caio.shirt, strap: '#3f8f4a', case: '#f2c230', bg: ['#ead6a8', '#c9a86a'], x: 560, y: 960, rot: -6, s: 1.45, tap: true, seed: 5 });
        return (tl, ta) => {
          const tp = (tl > 0.5 ? Math.max(0, Math.sin((tl - 0.5) * Math.PI * 3.2)) : 0);
          W.update(ta, caioW(ta), { speed: 0, tap: tl > 0.3 ? 0.6 + 0.4 * tp : C.easeOut(tl / 0.3) * 0.6, tapOn: true, bob: tp * 6 });
        };
      }
      function silence(G) {
        const R = shopRig(G);
        const dust = S.dust(R.L.fg, 26, [300, 300, 700, 1100], 12);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(470, 1180, 1.35 + tl * 0.07, 540, 1000));
          R.clocks(ta, 'story');
          dust(E.STOP + 0.4);                     // even the dust hangs still
          const lookL = C.key([[0.2, 0], [0.5, 1], [1.1, 1], [1.4, -1], [2.0, -1], [2.3, 0.6]], tl);
          const shake = tl < 0.9 ? Math.sin(tl * 30) * (1 - tl / 0.9) : 0;
          const a = E.reach(R.caio, 1, -4 + shake * 8, R.caio.hy + 140);
          R.caio.set({ x: 260, y: 1840, scale: 1.45, turn: 0.35 * lookL, look: [0.7 * lookL, -0.4], blink: C.blinkAt(ta, 63), mouth: 'frown', browWorry: 0.7, browRaise: 0.2, tilt: 3 * lookL,
            arms: { L: { sh: a.sh, el: a.el, hand: shake * 20 }, R: { sh: 10, el: 10 } } });
          const calm = C.key([[1.6, 0], [2.2, 1]], tl);
          luciaWork(R, ta, 1, { look: [-0.6, 0.2], turn: -0.3, sleepy: 0.85 * calm, blink: calm > 0.5 ? 0 : C.blinkAt(ta, 52), mouth: 'smile', nod: 4 * calm, tilt: -3 * calm });
        };
      }
      const runShots = C.shots(svg, [
        { t0: 17.4, t1: 21.3, build: run },
        { t0: 21.3, t1: 23.3, build: wristRun },
        { t0: 23.3, t1: 25.6, build: burst },
        { t0: 25.6, t1: 27.6, build: wall },
        { t0: 27.6, t1: 28.25, build: wide },
        { t0: 28.25, t1: 29.0, build: wristLook },
        { t0: 29.0, t1: 30.7, build: wristStuck },
        { t0: 30.7, t1: 99, build: silence },
      ]);
      T.finish(svg, 'shop');
      return tl => runShots(tl + this.T0);
    },
  };
})();
