/* CENA 3 — a nevasca, o Pipoca perdido, a vila com lanternas, o reencontro (39.632 – 55.529 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c3 = {
    T0: 39.632, dur: 55.529 - 39.632,
    build(svg) {
      E.defs(svg);
      const SC = 0.58;
      // a villager holding a lantern up
      const withLantern = (Rr, lan, x, y, s, side, up) => {
        const ly = Rr.dims.shY + C.lerp(90, -30, up), lx = side * 95;
        const a = E.reach(Rr, side, lx, ly);
        lan.setAttribute('transform', `translate(${x + lx * s},${y + ly * s}) scale(${s * 1.5})`);
        return side > 0 ? { L: { sh: a.sh, el: a.el, hand: 0 } } : { R: { sh: a.sh, el: a.el, hand: 0 } };
      };
      const crutchOn = (Ti, cr, x, y) => { cr.setAttribute('transform', `translate(${x - 95 * SC},${y}) rotate(4) scale(${SC * 0.98})`); const a = E.reach(Ti, -1, -90, -170); return { R: { sh: a.sh, el: a.el, hand: 0 } }; };
      // J: the blizzard — Pipoca is lost
      function lost(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        return (tl, ta) => {
          const x = 3250 - Math.min(ta - 39.6, 2.4) * 120 + Math.max(0, ta - 42.6) * 0;
          V.cam(E.aim(x - 20, E.FY - 120, 2.0 + tl * 0.05, 540, 1000));
          V.update(ta, { night: 1, snow: 1, wind: true, fog: 0.25 + 0.25 * C.smooth((ta - 41.2) / 1.5) });
          const looking = ta > 42.1;
          D.set({ x, y: E.FY + 10, scale: 0.55, flip: looking ? Math.sin(ta * 2.2) > 0 : true, run: looking ? 0 : 0.6, phase: ta * 1.8, t: ta, earUp: 0.2, tailDown: 1, tilt: looking ? Math.sin(ta * 3) * 10 : 8, bag: 0, blink: C.blinkAt(ta, 15) > 0.5 ? 1 : 0, mouth: ta > 43.0 && ta < 43.6 ? 0.3 : 0 });
        };
      }
      // K1: seu Tião on a crutch, searching
      function searching(G) {
        const V = E.street(G);
        const Ti = C.makeChar(V.L.chars, CAST.tiao), cr = E.crutch(V.L.chars), lan = E.lantern(V.L.chars);
        return (tl, ta) => {
          const x = -640 + (ta - 44.7) * 70;
          V.cam(E.aim(x + 20, 1270, 2.2, 540, 940));
          V.update(ta, { night: 1, snow: 0.8, wind: true, fog: 0.2 });
          const limp = Math.abs(Math.sin(ta * 3.2));
          Ti.set({ x, y: E.FY, scale: SC, turn: Math.sin(ta * 1.4) * 0.4, look: [Math.sin(ta * 1.4) * 0.8, -0.1], blink: C.blinkAt(ta, 16), mouth: 'frown', browWorry: 0.9, bob: -limp * 8, lean: 4 - limp * 3,
            arms: Object.assign(crutchOn(Ti, cr, x, E.FY), withLantern(Ti, lan, x, E.FY, SC, 1, 0.4)), legs: { L: { hip: limp * 8, knee: limp * 10 }, R: { hip: 0, knee: 0 } } });
        };
      }
      // K2 + L: the village comes out with lanterns, calling
      function village(G, mode) {
        const V = E.street(G);
        const Ti = C.makeChar(V.L.chars, CAST.tiao), cr = E.crutch(V.L.chars);
        const doors = [0, 2, 3, 4];
        const folk = [[0, 0, -1], [1, 2, -1], [2, 6, 1], [3, 7, 1], [4, 4, 1], [5, 3, 1]].map(([j, ci, side]) => {
          const hi = doors[j % doors.length];
          return { R: C.makeChar(V.L.chars, CAST.town[ci]), lan: E.lantern(V.L.chars), j, side, from: E.door(hi), to: [-480, -350, -230, 30, 150, 270][j], s: CAST.town[ci].height < 0.85 ? 0.5 : 0.55 };
        });
        const Lu = C.makeChar(V.L.chars, CAST.lurdes), lanL = E.lantern(V.L.chars);
        const TX = -110;
        return (tl, ta) => {
          if (mode === 'k') V.cam(E.mixCam(E.aim(-100, 1220, 0.95, 540, 1150), E.aim(-50, 1260, 1.2, 540, 1050), C.ease((ta - 46.9) / 2.6)));
          else V.cam(E.aim(-50 + Math.sin(tl) * 10, 1260, 1.3 + tl * 0.05, 540, 1000));
          V.update(ta, { night: 1, snow: 0.6, wind: mode === 'k', fog: 0.08 });
          Ti.set({ x: TX, y: E.FY, scale: SC, turn: 0.1, look: [0.3, -0.2], blink: C.blinkAt(ta, 17), mouth: mode === 'l' ? 'open' : 'frown', mouthOpen: 0.5, browWorry: 0.7, arms: crutchOn(Ti, cr, TX, E.FY) });
          folk.forEach(P => {
            const k = mode === 'k' ? C.clamp((ta - 47.3 - P.j * 0.2) / 1.4, 0, 1) : 1;
            const x = C.lerp(P.from, P.to, C.smooth(k)), mv = k > 0 && k < 1;
            const w = C.walk(ta * 1.8 + P.j * 0.3, mv ? 1 : 0);
            const up = mode === 'l' ? 1 : C.smooth((ta - 48.3 - P.j * 0.1) / 0.4);
            const call = mode === 'l' ? C.talk(S.words('v01'), ta - P.j * 0.03) : null;
            P.R.set(Object.assign({}, w, { x, y: E.FY, scale: P.s, opacity: mode === 'k' ? C.smooth((ta - 47.2 - P.j * 0.2) / 0.3) : 1, turn: mode === 'l' ? 0.3 : (x > P.to ? -0.4 : 0.4), look: mode === 'l' ? [0.6, -0.1] : [0.3, -0.1], blink: C.blinkAt(ta, 30 + P.j), mouth: 'flat', browWorry: 0.5, browRaise: 0.3,
              arms: Object.assign({}, w.arms, withLantern(P.R, P.lan, x, E.FY, P.s, P.side, up)) }, call || {}));
            P.lan.setAttribute('opacity', P.R.root.getAttribute('opacity') || 1);
          });
          // dona Lurdes arrives with her lantern too
          const lk = mode === 'k' ? C.clamp((ta - 48.2) / 1.3, 0, 1) : 1, lx = C.lerp(800, 390, C.smooth(lk));
          const lw = C.walk(ta * 1.6, lk > 0 && lk < 1 ? 1 : 0);
          Lu.set(Object.assign({}, lw, { x: lx, y: E.FY, scale: 0.52, opacity: mode === 'k' ? C.smooth((ta - 48.2) / 0.3) : 1, turn: mode === 'l' ? 0.2 : -0.4, look: [mode === 'l' ? 0.6 : -0.6, -0.1], blink: C.blinkAt(ta, 40), mouth: mode === 'l' ? 'open' : 'flat', mouthOpen: 0.5, browWorry: 0.6,
            arms: Object.assign({}, lw.arms, withLantern(Lu, lanL, lx, E.FY, 0.52, 1, 1)) }));
          lanL.setAttribute('opacity', mode === 'k' ? C.smooth((ta - 48.2) / 0.3) : 1);
        };
      }
      // M: a bark from the square — Pipoca under the Christmas tree
      function found(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const Ti = C.makeChar(V.L.chars, CAST.tiao), cr = E.crutch(V.L.chars);
        const folk = [[0, -1, 3120], [2, 1, 3260], [6, 1, 3880], [7, 1, 4020], [4, 1, 4150]].map(([ci, side, to], j) => ({ R: C.makeChar(V.L.chars, CAST.town[ci]), lan: E.lantern(V.L.chars), side, to, j, s: CAST.town[ci].height < 0.85 ? 0.5 : 0.55 }));
        const Lu = C.makeChar(V.L.chars, CAST.lurdes), lanL = E.lantern(V.L.chars);
        const TX = E.TREE - 230;
        return (tl, ta) => {
          const k = C.ease((ta - 51.4) / 2.0);
          V.cam(E.mixCam(E.aim(E.TREE + 60, 1150, 0.95, 540, 1250), E.aim(E.TREE - 90, 1270, 1.7, 540, 980), C.ease((ta - 53.2) / 1.8)));
          V.update(ta, { night: 1, snow: 0.35, fog: 0 });
          const arrive = C.clamp((ta - 51.4) / 1.8, 0, 1);
          folk.forEach(P => {
            const x = C.lerp(P.to - 900, P.to, C.smooth(arrive));
            const w = C.walk(ta * 1.8 + P.j * 0.3, arrive < 1 ? 1 : 0);
            P.R.set(Object.assign({}, w, { x, y: E.FY, scale: P.s, turn: x < E.TREE ? 0.35 : -0.35, look: [x < E.TREE ? 0.6 : -0.6, 0.2], blink: C.blinkAt(ta, 50 + P.j), mouth: arrive > 0.9 ? 'bigsmile' : 'flat', browRaise: 0.5,
              arms: Object.assign({}, w.arms, withLantern(P.R, P.lan, x, E.FY, P.s, P.side, 1)) }));
          });
          const tx = C.lerp(TX - 900, TX, C.smooth(arrive));
          const lean = C.smooth((ta - 54.0) / 0.4);
          Ti.set({ x: tx, y: E.FY, scale: SC, turn: 0.35, look: [0.7, 0.6], blink: C.blinkAt(ta, 55), mouth: ta > 53.5 ? 'bigsmile' : 'open', mouthOpen: 0.5, browRaise: 0.6, lean: 8 * lean, nod: 12 * lean,
            arms: lean > 0.1 ? Object.assign(crutchOn(Ti, cr, tx, E.FY), { L: { sh: C.lerp(-20, -60, lean), el: -50, hand: 0 } }) : crutchOn(Ti, cr, tx, E.FY) });
          const lux = C.lerp(TX - 1200, TX - 200, C.smooth(arrive));
          Lu.set({ x: lux, y: E.FY, scale: 0.52, turn: 0.35, look: [0.7, 0.4], blink: C.blinkAt(ta, 56), mouth: 'bigsmile', browRaise: 0.5, arms: withLantern(Lu, lanL, lux, E.FY, 0.52, 1, 1) });
          // the dog: under the tree, hears them, runs and jumps at seu Tião
          const go = C.clamp((ta - 53.4) / 0.6, 0, 1), dx = C.lerp(E.TREE + 60, tx + 130, C.smooth(go));
          const jump = ta > 54.0 ? Math.abs(Math.sin((ta - 54.0) * 5)) * 60 : 0;
          D.set({ x: dx, y: E.FY + 10 - jump, scale: 0.5, flip: true, run: go > 0 && go < 1 ? 1 : 0, phase: ta * 3, t: ta, wag: ta > 52.1, earUp: ta > 52.0 ? 0.9 : 0, tailDown: ta < 52.0 ? 1 : 0, mouth: (ta > 52.05 && ta < 52.35) || (ta > 52.55 && ta < 52.8) ? 0.8 : (ta > 54 ? 0.5 : 0), tongue: ta > 54, blink: C.blinkAt(ta, 57) > 0.5 ? 1 : 0 });
        };
      }
      const run = C.shots(svg, [
        { t0: 39.632, t1: 44.706, build: lost },
        { t0: 44.706, t1: 46.9, build: searching },
        { t0: 46.9, t1: 49.537, build: G => village(G, 'k') },
        { t0: 49.537, t1: 51.385, build: G => village(G, 'l') },
        { t0: 51.385, t1: 99, build: found },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
