/* CENA 1 — a cidade para às três; a relojoeira (0 – 17.4 s) */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, S = window.Scenes, E = window.EP, el = C.el, g = C.g;
  S.e1 = {
    T0: 0, dur: 17.4,
    build(svg) {
      T.defs(svg);
      const towerW = (ta, stop) => K.world(ta, stop);
      // A + B4: praça wide
      function pracaWide(push0, push1, x0) {
        return G => {
          const P = E.praca(G, { people: E.PRACA_PEOPLE(), pigeons: E.PIGEONS, t0: 0 });
          const Ls = [[P.L.sky, 0.1], [P.L.far, 0.4], [P.L.tower, 0.75], [P.L.ground, 1], [P.L.people, 1], [P.L.fg, 1.1]];
          return (tl, ta) => {
            const k = C.ease(tl / 6);
            C.cam(Ls, { x: 0, y: C.lerp(push0[1], push1[1], k), zoom: C.lerp(push0[0], push1[0], k), fx: 540, fy: 900 });
            P.tower.face.set(towerW(ta, E.STOP0).sec, { frozen: ta >= E.STOP0, t: ta });
            P.update(ta, { stop: E.STOP0 });
          };
        };
      }
      // B1: tower face ECU
      function towerECU(G) {
        const P = E.praca(G, { people: [], pigeons: [] });
        const Ls = [[P.L.sky, 0.3], [P.L.far, 0.6], [P.L.tower, 1], [P.L.ground, 1], [P.L.people, 1], [P.L.fg, 1]];
        return (tl, ta) => {
          const z = 4.2 + tl * 0.25;
          const cam = E.aim(540, 680, z, 540, 760); C.cam(Ls, cam);
          P.tower.face.set(K.world(ta, E.STOP0).sec, { frozen: true, t: ta });
        };
      }
      // B2: shop clocks frozen
      function shopClocks(G) {
        const R = E.shop(G);
        const Ls = Object.values(R.L).map(l => [l, 1]);
        R.lucia.set({ x: -900 }); R.caio.set({ x: -900 });
        return (tl, ta) => {
          C.cam(Ls, E.aim(560, 470, 1.9 + tl * 0.12, 540, 760));
          R.clocks(ta, 'frozen');
        };
      }
      // B3: wrist ECU of a passer-by
      function wristECU(G) {
        const W = E.wristShot(G, { skin: '#8a5a3c', sleeve: '#457b9d', strap: '#5a3a22', case: '#c9a24a', bg: ['#8fb58a', '#efe7d6'], x: 600, y: 860, rot: -8, s: 1.45, num: 'roman' });
        return (tl, ta) => W.update(ta, { sec: 15 * 3600, frozen: true }, { speed: 0.04, bob: Math.sin(ta * 2) * 4 });
      }
      // C: two neighbours shrug
      function shrug(G) {
        const P = E.praca(G, { people: [], pigeons: E.PIGEONS.slice(0, 2) });
        const Ls = [[P.L.sky, 0.2], [P.L.far, 0.45], [P.L.tower, 0.7], [P.L.ground, 0.9], [P.L.people, 1], [P.L.fg, 1]];
        const a = C.makeChar(P.L.fg, CAST.town[5]), b = C.makeChar(P.L.fg, CAST.town[10]);
        return (tl, ta) => {
          C.cam(Ls, { x: 0, y: 120, zoom: 1.35 + tl * 0.03, fx: 540, fy: 1000 });
          P.tower.face.set(15 * 3600, { frozen: true, t: ta });
          P.update(ta, {});
          const k1 = C.key([[0.35, 0], [0.6, 1], [1.4, 1], [1.7, 0.2]], tl, C.easeOut), k2 = C.key([[0.55, 0], [0.8, 1], [1.5, 1], [1.75, 0.2]], tl, C.easeOut);
          const sh = k => ({ L: { sh: C.lerp(-6, -42, k), el: C.lerp(-8, -95, k), hand: -60 * k }, R: { sh: C.lerp(6, 42, k), el: C.lerp(8, 95, k), hand: 60 * k } });
          a.set({ x: 270, y: 2050, scale: 1.25, turn: 0.45, look: [0.8, -0.1], blink: C.blinkAt(ta, 41), mouth: k1 > 0.3 ? 'flat' : 'smile', browRaise: 0.8 * k1, tilt: -5 * k1, arms: sh(k1), bob: -6 * k1 });
          b.set({ x: 820, y: 2060, scale: 1.3, turn: -0.45, look: [-0.8, -0.1], blink: C.blinkAt(ta, 43), mouth: k2 > 0.3 ? 'frown' : 'smile', browRaise: 0.7 * k2, browWorry: 0.3 * k2, tilt: 6 * k2, arms: sh(k2), bob: -6 * k2 });
        };
      }
      // D: relojoaria exterior
      function exterior(G) {
        const St = E.street(G, { x0: -1700 });
        const Ls = [[St.L.sky, 0.1], [St.L.far, 0.3], [St.L.mid, 1], [St.L.near, 1], [St.L.fg, 1.3]];
        return (tl, ta) => {
          const z = 1.15 + tl * 0.12;
          C.cam(Ls, E.aim(St.shopX + 120, St.base - 330, z, 540, 820));
          St.signFace.set(11 * 3600 + 24 * 60 + ta, {});
          St.tower.face.set(11 * 3600 + 24 * 60 + ta, {});
        };
      }
      // E: Dona Lúcia at the bench — looks up, "shh"
      function lucia(G) {
        const R = E.shop(G);
        const Ls = [[R.L.bg, 0.85], [R.L.clocks, 0.9], [R.L.back, 1], [R.L.bench, 1.05], [R.L.front, 1.1], [R.L.fg, 1.1]];
        R.caio.set({ x: -900 });
        const Lu = R.lucia, hy = Lu.hy;
        return (tl, ta) => {
          C.cam(Ls, E.aim(600, 940, 1.75 + tl * 0.05, 540, 720));
          R.clocks(ta, 'live');
          const up = C.key([[0, 0], [0.25, 1]], tl, C.ease);          // looks up from work
          const loupeOff = C.key([[0.3, 0], [0.6, 1]], tl, C.ease);
          const shh = C.key([[2.0, 0], [2.35, 1], [3.3, 1], [3.5, 1]], tl, C.easeOut);
          const work = (1 - up) * Math.sin(ta * 9) * 6;
          const armWork = { R: { sh: 30 + work, el: 70, hand: 0 }, L: { sh: -30 - work, el: -70, hand: 0 } };
          const lift = E.reach(Lu, -1, -40, hy - 70);                 // hand pushes the loupe up
          const fin = E.reach(Lu, 1, 4, hy + 66);
          const arms = {
            R: { sh: C.lerp(armWork.R.sh, C.lerp(lift.sh, 20, C.smooth((tl - 0.7) / 0.4)), loupeOff), el: C.lerp(armWork.R.el, C.lerp(lift.el, 40, C.smooth((tl - 0.7) / 0.4)), loupeOff) },
            L: { sh: C.lerp(armWork.L.sh, fin.sh, shh), el: C.lerp(armWork.L.el, fin.el, shh), hand: 0, fingers: shh > 0.8 ? [1, 0, 0, 0] : null },
          };
          R.loupe.setAttribute('transform', `translate(${-10 * loupeOff},${-70 * loupeOff})`);
          R.loupe.setAttribute('opacity', 1 - C.smooth((tl - 0.8) / 0.2));
          Lu.set({ x: 620, y: 1450, scale: 1.3, turn: C.lerp(0.15, 0, up), look: [0, C.lerp(0.8, 0, up)], nod: C.lerp(10, 0, up), blink: C.blinkAt(ta, 51), squint: 0.35 * shh,
            mouth: shh > 0.5 ? 'U' : 'smile', mouthOpen: 0.2, browRaise: 0.35 * up + 0.2 * shh, tilt: -4 * shh, arms });
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 5.85, build: pracaWide([1.0, 0], [1.12, -40], 0) },
        { t0: 5.85, t1: 6.5, build: towerECU },
        { t0: 6.5, t1: 7.2, build: shopClocks },
        { t0: 7.2, t1: 8.1, build: wristECU },
        { t0: 8.1, t1: 10.3, build: pracaWide([1.15, -20], [1.3, -60], 0) },
        { t0: 10.3, t1: 12.05, build: shrug },
        { t0: 12.05, t1: 13.9, build: exterior },
        { t0: 13.9, t1: 99, build: lucia },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
