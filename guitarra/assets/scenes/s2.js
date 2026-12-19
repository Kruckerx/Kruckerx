/* CENA 2 — o turista e o comerciante (9.35 – 19.6 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;
  S.s2 = {
    T0: 9.35, dur: 10.25,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0;
      const ask = S.words('n04').slice(-6);            // "perguntou onde ficava a escola de música."
      const zeW = S.words('m01');

      // ---------- A: Gabriel arrives ----------
      function arrive(G) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        const base = S.street(L, { houses: S.HOUSES, seed: 4 });
        const gab = C.makeChar(L.near, CAST.gabriel);
        const old = S.player(L.near, CAST.crowd[16], GUITARS[6]);
        T.tree(L.fg, 1350, base + 260, 1.15, false, '#e9c13c');
        T.bench(L.near, 1050, base + 95, 1);
        return (tl, ta) => {
          const camX = -200 + tl * 160;
          C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.5]], { x: camX, zoom: 1.12, fy: 1250 });
          const w = C.walk(tl * 1.6, 1);
          gab.set(Object.assign({ x: 200 + tl * 200, y: base + 140, scale: 1.3, turn: C.key([[0, 0.45], [1.0, 0.45], [1.3, -0.35], [1.9, 0.3]], tl), look: [C.key([[0, 0.5], [1.0, 0.5], [1.3, -0.8], [1.9, 0.5]], tl), -0.15], blink: C.blinkAt(ta, 11), mouth: 'smile', browRaise: 0.3 }, w));
          old.set(S.play(old, ta, { x: 1050, y: base + 120, scale: 1.05, blink: C.blinkAt(ta, 17), mouth: 'smile', turn: -0.3 }));
        };
      }

      // ---------- mercearia interior ----------
      function store(G) {
        const L = S.layers(G, ['bg', 'mid', 'ze', 'counter', 'gab', 'fg']);
        S.room(L.bg, { wall: '#f6e7c4', wall2: '#8fb58a', floorY: 1560, frames: [] });
        S.shelves(L.bg, -260, 1180, 1500, 5, 7);
        T.signBoard(L.bg, 540, 300, 520, 'MERCEARIA SÃO JOSÉ', '#f3c851');
        // hanging bananas + bulb
        el('path', { d: 'M 230 -100 V 330', stroke: C.OUT, 'stroke-width': 4 }, L.bg);
        for (let i = 0; i < 6; i++) el('path', O({ d: `M 230 330 q ${-60 + i * 22} 40 ${-40 + i * 16} 140 q 12 -50 ${14 - i * 4} -140 z`, fill: '#f2d14e', 'stroke-width': 3 }), L.bg);
        el('path', { d: 'M 820 -100 V 260', stroke: C.OUT, 'stroke-width': 4 }, L.bg);
        el('circle', { cx: 820, cy: 290, r: 160, fill: 'url(#glowWarm)' }, L.bg);
        el('circle', O({ cx: 820, cy: 290, r: 30, fill: '#ffe9a8', 'stroke-width': 3 }), L.bg);
        const ze = C.makeChar(L.ze, CAST.ze); C.attachGuitar(ze, GUITARS[1]);
        S.counter(L.counter, 380, 1560, 900, 360, '#a7683a');
        // register + scale + jars on the counter
        el('rect', O({ x: 1000, y: 1060, width: 190, height: 120, rx: 10, fill: '#5b6b7a' }), L.counter);
        el('rect', O({ x: 1020, y: 1010, width: 150, height: 60, rx: 6, fill: '#2a3540' }), L.counter);
        for (let i = 0; i < 3; i++) { el('rect', O({ x: 470 + i * 90, y: 1080, width: 70, height: 100, rx: 18, fill: '#dff1ef', opacity: 0.9 }), L.counter); el('rect', { x: 476 + i * 90, y: 1120, width: 58, height: 56, rx: 12, fill: ['#e8566b', '#f2c14e', '#6a994e'][i] }, L.counter); el('rect', O({ x: 478 + i * 90, y: 1066, width: 54, height: 20, rx: 4, fill: '#c4573a', 'stroke-width': 3 }), L.counter); }
        const gab = C.makeChar(L.gab, CAST.gabriel);
        return { L, ze, gab };
      }
      function zeHold(ta, extra) {
        const st = Song.stateAt(ta, false);
        return C.guitarPose(zeRig, { mode: 'hold', song: st });
      }
      let zeRig;
      function twoShot(G) {
        const { L, ze, gab } = store(G); zeRig = ze;
        return (tl, ta) => {
          C.cam([[L.bg, 0.7], [L.mid, 0.8], [L.ze, 0.9], [L.counter, 0.95], [L.gab, 1], [L.fg, 1.2]], { x: C.lerp(-20, 30, tl / 2.3), y: 230, zoom: C.lerp(1.0, 1.08, tl / 2.3), fy: 1000 });
          const tk = C.talk(ask, ta);
          const gest = C.key([[0, 0], [0.4, 1], [1.8, 1], [2.2, 0.2]], tl, C.ease);
          gab.set(Object.assign({ x: 250, y: 1840, scale: 1.75, turn: 0.55, look: [0.7, -0.25], blink: C.blinkAt(ta, 12), mouth: 'smile', browRaise: 0.35 + gest * 0.2, tilt: -3 * gest,
            arms: { R: { sh: -8, el: 6 }, L: { sh: C.lerp(-6, -30, gest), el: C.lerp(-10, -120, gest), hand: -40 * gest } } }, tk || {}));
          ze.set(Object.assign({ x: 760, y: 1440, scale: 1.45, turn: -0.4, look: [-0.6, 0.1], blink: C.blinkAt(ta, 21), mouth: 'smile', browRaise: 0.2 }, zeHold(ta)));
        };
      }
      // ---------- C: Zé laughs (n05) ----------
      function zeLaugh(G) {
        const { L, ze, gab } = store(G); zeRig = ze;
        return (tl, ta) => {
          C.cam([[L.bg, 0.7], [L.ze, 0.9], [L.counter, 0.95], [L.gab, 1]], { x: 230, y: -60, zoom: 1.45 + tl * 0.05, fx: 540, fy: 800 });
          const laugh = C.key([[0, 0], [0.2, 1], [1.2, 1], [1.6, 0.3]], tl);
          ze.set(Object.assign({ x: 760, y: 1440, scale: 1.45, turn: -0.25, look: [-0.5, 0], blink: 0, squint: laugh, mouth: laugh > 0.3 ? 'bigsmile' : 'smile', mouthOpen: 0.5, bob: -Math.abs(Math.sin(tl * 16)) * 6 * laugh, tilt: 4 * laugh, browRaise: 0.3 }, zeHold(ta)));
          gab.set({ x: -900, y: 0 });
        };
      }
      // ---------- D/F: Zé close-up talking ----------
      function zeTalk(G, shrugAt) {
        const { L, ze, gab } = store(G); zeRig = ze;
        return (tl, ta) => {
          C.cam([[L.bg, 0.7], [L.ze, 0.9], [L.counter, 0.95], [L.gab, 1]], { x: 220, y: 40, zoom: 2.05 + tl * 0.04, fx: 540, fy: 640 });
          const tk = C.talk(zeW, ta);
          const p = zeHold(ta);
          let shrug = 0;
          if (shrugAt) {
            shrug = C.key([[shrugAt - 0.2, 0], [shrugAt + 0.1, 1], [shrugAt + 1.1, 1], [shrugAt + 1.4, 0.6]], ta, C.easeOut);
            p.arms.L = { sh: C.lerp(p.arms.L.sh, -40, shrug), el: C.lerp(p.arms.L.el, -100, shrug), hand: -70 * shrug };
          }
          const escola = ta < 15.6 ? C.key([[15.2, 0], [15.3, 1], [15.6, 1]], ta) : 0;
          ze.set(Object.assign({ x: 760, y: 1440, scale: 1.45, turn: -0.2 + 0.1 * Math.sin(ta * 1.3), look: [-0.35, 0.05], blink: C.blinkAt(ta, 22), mouth: 'smile', browRaise: 0.6 * escola + 0.5 * shrug, squint: 0.3 * (1 - escola), tilt: 3 * Math.sin(ta * 2) + 6 * shrug, nod: Math.sin(ta * 7) * 3 - 8 * shrug }, p, tk || {}));
          gab.set({ x: -900, y: 0 });
        };
      }
      // ---------- E: Gabriel reaction ----------
      function gabReact(G) {
        const { L, ze, gab } = store(G); zeRig = ze;
        return (tl, ta) => {
          C.cam([[L.bg, 0.7], [L.ze, 0.9], [L.counter, 0.95], [L.gab, 1]], { x: -300, y: -80, zoom: 2.0 + tl * 0.25, fx: 540, fy: 700 });
          const k = C.easeOut(tl / 0.2);
          gab.set({ x: 250, y: 1840, scale: 1.75, turn: 0.45, look: [0.8, -0.3], blink: 0, wide: k, pupil: 0.8, mouth: 'O', mouthOpen: 0.4 * k, browRaise: 0.9 * k, tilt: -4 * k });
          ze.set(Object.assign({ x: 760, y: 1440, scale: 1.45, turn: -0.4 }, zeHold(ta)));
        };
      }

      const run = C.shots(svg, [
        { t0: 9.35, t1: 11.25, build: arrive },
        { t0: 11.25, t1: 13.55, build: twoShot },
        { t0: 13.55, t1: 15.15, build: zeLaugh },
        { t0: 15.15, t1: 17.5, build: G => zeTalk(G, 0) },
        { t0: 17.5, t1: 18.0, build: gabReact },
        { t0: 18.0, t1: 99, build: G => zeTalk(G, 18.45) },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + T0);
    },
  };
})();
