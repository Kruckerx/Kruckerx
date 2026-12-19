/* CENA 1 — a cidade onde todo mundo toca (0 – 9.35 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;
  S.s1 = {
    T0: 0, dur: 9.35,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0;

      // ---------- A: aerial descent over the town ----------
      function aerial(G) {
        const L = S.layers(G, ['sky', 'far', 'r1', 'r2', 'r3', 'fg']);
        const pal = T.PAL.day;
        T.sky(L.sky, pal, 1080, 1920);
        el('circle', { cx: 760, cy: 380, r: 220, fill: 'url(#glowWarm)' }, L.sky);
        el('circle', O({ cx: 760, cy: 380, r: 70, fill: '#fff3cf', 'stroke-width': 3 }), L.sky);
        T.cloud(L.sky, 180, 250, 1.2); T.cloud(L.sky, 900, 520, 0.9); T.cloud(L.sky, 420, 640, 0.7);
        T.hills(L.far, pal, 900, 5);
        const r1 = g(L.r1, { transform: 'translate(0,1060) scale(0.34)' });
        let x = -1400; for (let i = 0; i < 16; i++) { const h = S.HOUSES[(i * 3) % 8]; T.house(r1, x, 0, Object.assign({}, h, { sign: null, awning: null, seed: 20 + i })); x += h.w; }
        T.church(L.r1, 540, 1062, 0.62);
        const r2 = g(L.r2, { transform: 'translate(0,1290) scale(0.45)' });
        x = -1200; for (let i = 0; i < 10; i++) { const h = S.HOUSES[(i * 5 + 1) % 8]; T.house(r2, x, 0, Object.assign({}, h, { seed: 40 + i })); x += h.w; }
        T.ground(r2, 0, false, 2);
        // praça strip with tiny musicians
        const r3 = g(L.r3, { transform: 'translate(0,1560) scale(0.62)' });
        x = -900; for (let i = 0; i < 6; i++) { const h = S.HOUSES[(i * 7 + 2) % 8]; T.house(r3, x, 0, Object.assign({}, h, { seed: 60 + i })); x += h.w; }
        T.ground(r3, 0, false, 7);
        const tiny = [];
        [[-120, 0], [330, 4], [760, 9], [1180, 14], [1560, 19]].forEach(([px, ci], i) => {
          const R = S.player(r3, CAST.crowd[ci], GUITARS[i % 8]); tiny.push([R, px]);
        });
        T.tree(L.fg, -40, 1980, 1.6, false); T.tree(L.fg, 1160, 2000, 1.5, false, '#e9c13c');
        return (tl, ta) => {
          const k = C.smooth(tl / 3.0);
          C.cam([[L.sky, 0.1], [L.far, 0.3], [L.r1, 0.6], [L.r2, 0.8], [L.r3, 1], [L.fg, 1.3]], { x: C.lerp(-60, 40, k), y: C.lerp(-420, 160, k), zoom: C.lerp(1.0, 1.35, k), fy: 1300 });
          tiny.forEach(([R, px], i) => R.set(S.play(R, ta + i * 0.05, { x: px, y: 150, scale: 1, blink: C.blinkAt(ta, 30 + i), mouth: 'smile', turn: (i % 3 - 1) * 0.3 })));
        };
      }

      // ---------- street with the violeiro (B and E) ----------
      function violeiro(G, closeUp) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        const base = S.street(L, { houses: S.HOUSES.slice(1), x0: -820, seed: 6, churchX: 300 });
        const R = S.player(L.near, CAST.violeiro, GUITARS[2]);
        // a dog and a passer-by for life
        const by = C.makeChar(L.near, CAST.crowd[6]);
        T.tree(L.fg, 1250, base + 300, 1.3, false, '#e98bb0');
        return (tl, ta) => {
          if (!closeUp) {
            C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.4]], { x: C.lerp(-40, 40, tl / 1.8), zoom: C.lerp(1.05, 1.15, tl / 1.8), fy: 1100 });
            R.set(S.play(R, ta, { x: 520, y: base + 240, scale: 1.75, blink: C.blinkAt(ta, 3), mouth: 'bigsmile', turn: 0.15, look: [0.2, 0.3], browRaise: 0.2 }));
            const w = C.walk(ta * 1.5, 1);
            by.set(Object.assign({ x: -120 + tl * 150, y: base + 110, scale: 1.0, turn: 0.6, blink: C.blinkAt(ta, 8), mouth: 'smile' }, w));
          } else {
            // shrug: stops playing, shoulders up, brows up
            const k = C.key([[0, 0], [0.25, 1], [0.8, 1], [0.95, 0.7]], tl, C.easeOut);
            C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.4]], { x: -20, y: 170, zoom: 1.9 + tl * 0.08, fx: 540, fy: 700 });
            const p = C.guitarPose(R, { mode: 'hold', song: Song.stateAt(ta, false) });
            p.arms.L = { sh: C.lerp(p.arms.L.sh, -35, k), el: C.lerp(p.arms.L.el, -95, k), hand: C.lerp(20, -70, k) };
            R.set(Object.assign({ x: 520, y: base + 240, scale: 1.75, blink: C.blinkAt(ta, 4), turn: 0.05, look: [0, -0.1], mouth: k > 0.3 ? 'flat' : 'smile', browRaise: k * 0.9, tilt: -6 * k, nod: -10 * k, squash: -0.03 * k }, p));
            by.set({ x: -900, y: 0 });
          }
        };
      }

      // ---------- C: vovó tocando na janela ----------
      function vovo(G) {
        const L = S.layers(G, ['in', 'wall', 'fg']);
        S.room(L.in, { wall: '#f3d9a8', wall2: '#c98d5a', floorY: 1700, pattern: '#d9a35a', frames: [[300, 620, 170, 210, '#bfe0e6'], [780, 560, 150, 150, '#f6d6a8']] });
        S.lamp(L.in, 860, 1300, 1, true);
        const R = S.player(L.in, CAST.vovo, GUITARS[3]);
        // facade with window hole (evenodd)
        const wx = 160, wy = 360, ww = 760, wh = 1020;
        el('path', O({ d: `M -400 -200 H 1480 V 2200 H -400 Z M ${wx} ${wy} V ${wy + wh} H ${wx + ww} V ${wy} Z`, fill: '#e4b84a', 'fill-rule': 'evenodd' }), L.wall);
        for (let i = 0; i < 14; i++) el('ellipse', { cx: (i * 173) % 1300 - 100, cy: 200 + (i * 331) % 1700, rx: 40, ry: 18, fill: '#000', opacity: 0.05 }, L.wall);
        // shutters
        for (const s of [-1, 1]) { const sx = s < 0 ? wx - 210 : wx + ww + 10; el('rect', O({ x: sx, y: wy, width: 200, height: wh, rx: 6, fill: '#2f7a5d' }), L.wall); for (let k = 0; k < 14; k++) el('path', { d: `M ${sx + 14} ${wy + 40 + k * 70} h 172`, stroke: '#1e5340', 'stroke-width': 8 }, L.wall); }
        el('rect', O({ x: wx - 30, y: wy - 40, width: ww + 60, height: 40, fill: '#fbf3e1' }), L.wall);
        el('rect', O({ x: wx - 50, y: wy + wh, width: ww + 100, height: 46, fill: '#fbf3e1' }), L.wall);
        // flower box
        el('rect', O({ x: wx - 20, y: wy + wh + 46, width: ww + 40, height: 90, rx: 10, fill: '#c4573a' }), L.fg);
        for (let i = 0; i < 12; i++) { const fx = wx + 10 + i * (ww / 11.5); el('circle', O({ cx: fx, cy: wy + wh + 30 - (i % 3) * 18, r: 30, fill: '#4a8446' }), L.fg); el('circle', O({ cx: fx + 10, cy: wy + wh + 10 - (i % 2) * 24, r: 16, fill: ['#e8566b', '#f2c14e', '#fff', '#b59ac9'][i % 4], 'stroke-width': 3 }), L.fg); }
        return (tl, ta) => {
          C.cam([[L.in, 0.7], [L.wall, 1], [L.fg, 1.15]], { x: C.lerp(30, -30, tl / 1.8), zoom: C.lerp(1.0, 1.1, tl / 1.8), fy: 900 });
          R.set(S.play(R, ta, { x: 560, y: 1600, scale: 1.95, blink: C.blinkAt(ta, 5), mouth: 'smile', turn: -0.2, look: [-0.1, 0.5], squint: 0.4, sleepy: 0.15 }));
        };
      }

      // ---------- D: menina na sala ----------
      function menina(G) {
        const L = S.layers(G, ['bg', 'mid', 'ch', 'fg']);
        S.room(L.bg, { wall: '#9fcfc4', wall2: '#5f9a8c', floorY: 1480, window: { x: 820, y: 640, w: 300, h: 380, view: 'day', curtain: '#f2b134' }, frames: [[220, 560, 200, 160, null, 'guitar']] });
        S.sofa(L.mid, 470, 1470, 1.25, '#d9483b');
        S.plant(L.mid, 1000, 1500, 1.2);
        S.lamp(L.mid, 90, 1480, 1.1, false);
        el('ellipse', O({ cx: 540, cy: 1660, rx: 520, ry: 90, fill: '#f2e3c4', 'stroke-width': 3 }), L.mid);
        const R = S.player(L.ch, CAST.menina, GUITARS[4]);
        return (tl, ta) => {
          C.cam([[L.bg, 0.6], [L.mid, 0.85], [L.ch, 1], [L.fg, 1.2]], { x: C.lerp(-50, 20, tl / 1.8), zoom: C.lerp(1.12, 1.0, C.smooth(tl / 1.8)), fy: 1100 });
          R.set(S.play(R, ta, { x: 540, y: 1660, scale: 2.35, blink: C.blinkAt(ta, 6), mouth: 'bigsmile', turn: 0.1, look: [0.1, 0.45], browRaise: 0.3 }));
        };
      }

      const run = C.shots(svg, [
        { t0: 0, t1: 3.0, build: aerial },
        { t0: 3.0, t1: 4.8, build: G => violeiro(G, false) },
        { t0: 4.8, t1: 6.6, build: vovo },
        { t0: 6.6, t1: 8.4, build: menina },
        { t0: 8.4, t1: 99, build: G => violeiro(G, true) },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + T0);
    },
  };
})();
