/* CENA 3 — Gabriel pega a guitarra e toca perfeitamente (19.6 – 32.0 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, el = C.el, g = C.g, O = C.O;
  S.s3 = {
    T0: 19.6, dur: 12.4,
    build(svg) {
      T.defs(svg);
      const T0 = this.T0, GRAB = 23.3, PLAY = 26.2;

      // ---------- A: puzzled outside the mercearia ----------
      function puzzled(G) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        const base = S.street(L, { houses: S.HOUSES, seed: 4, x0: -1100 });
        const gab = C.makeChar(L.near, CAST.gabriel);
        return (tl, ta) => {
          C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.5]], { x: C.lerp(-40, 0, tl / 1.7), y: 120, zoom: C.lerp(1.7, 1.85, tl / 1.7), fy: 700 });
          const k = C.key([[0, 0], [0.4, 1], [1.4, 1], [1.7, 0.6]], tl, C.ease);
          const scratch = Math.sin(tl * 22) * 8 * k;
          gab.set({ x: 540, y: base + 300, scale: 1.45, turn: C.key([[0, -0.5], [0.5, -0.5], [0.8, 0.2]], tl), look: [C.key([[0, -0.8], [0.5, -0.8], [0.8, 0.3]], tl), -0.2], blink: C.blinkAt(ta, 31), mouth: 'flat', browWorry: 0.6 * k, browRaise: 0.2, squint: 0.25 * k, tilt: 7 * k,
            arms: { L: { sh: C.lerp(-8, -158, k), el: C.lerp(6, -50 + scratch, k), hand: 20 * k }, R: { sh: 8, el: 6 } } });
        };
      }
      // ---------- B: walks to the music shop ----------
      function toShop(G) {
        const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
        const base = S.street(L, { houses: S.HOUSES.slice(2), seed: 4, x0: -700 });
        // music shop = 3rd house in this slice (x0 + 460 + 440)
        const gab = C.makeChar(L.near, CAST.gabriel);
        const shopX = -700 + 460 + 440 + 270;
        return (tl, ta) => {
          C.cam([[L.sky, 0.05], [L.far, 0.25], [L.mid, 0.8], [L.near, 1], [L.fg, 1.5]], { x: C.lerp(-150, 0, C.smooth(tl / 1.3)), zoom: 1.0, fy: 1200 });
          const w = C.walk(tl * 1.7, 1);
          const x = C.lerp(120, shopX - 40, C.clamp(tl / 1.2, 0, 1));
          const into = C.clamp((tl - 0.9) / 0.4, 0, 1);
          gab.set(Object.assign({ x, y: base + 60 - into * 30, scale: 1.05 - into * 0.12, turn: C.lerp(0.5, 0, into), look: [0.4, -0.3], blink: C.blinkAt(ta, 33), mouth: 'flat', browWorry: 0.3, opacity: 1 - C.clamp((tl - 1.15) / 0.15, 0, 1) }, w));
        };
      }
      // ---------- music shop interior ----------
      function shop(G) {
        const L = S.layers(G, ['bg', 'wall', 'gab', 'fg']);
        S.room(L.bg, { wall: '#7a3b3b', wall2: '#4a2c1d', floor: '#8a5a32', floorY: 1560 });
        // pegboard wall of guitars
        el('rect', O({ x: -300, y: 260, width: 1680, height: 900, rx: 10, fill: '#a9744a' }), L.bg);
        for (let x = -280; x < 1380; x += 40) for (let y = 280; y < 1140; y += 40) el('circle', { cx: x, cy: y, r: 4, fill: '#5a3a22', opacity: 0.6 }, L.bg);
        const wallG = [];
        for (let i = 0; i < 8; i++) {
          const gx = -180 + i * 190, gy = 1010;
          const gu = C.makeGuitar(L.wall, GUITARS[(i + 1) % 8]);
          gu.g.setAttribute('transform', `translate(${gx},${gy}) rotate(90) scale(0.95)`);
          el('rect', O({ x: gx - 20, y: gy - 404, width: 40, height: 14, rx: 6, fill: '#3b3b3b', 'stroke-width': 3 }), L.wall);
          wallG.push(gu);
        }
        const red = C.makeGuitar(L.wall, { color: '#c62f2f' }); // the one he takes (centre)
        red.g.setAttribute('transform', 'translate(540,1010) rotate(90) scale(0.95)');
        wallG[3].g.setAttribute('opacity', 0); wallG[4].g.setAttribute('opacity', 0);
        // amps + posters + sign
        for (const [ax, s] of [[-60, 1.2], [1130, 1.1]]) { const a = g(L.fg, { transform: `translate(${ax},1700) scale(${s})` }); el('rect', O({ x: -170, y: -300, width: 340, height: 300, rx: 16, fill: '#262326' }), a); el('rect', O({ x: -150, y: -280, width: 300, height: 200, rx: 10, fill: '#57504a', 'stroke-width': 3 }), a); for (let k = 0; k < 9; k++) el('path', { d: `M -150 ${-270 + k * 22} H 150`, stroke: '#3a3532', 'stroke-width': 4 }, a); el('rect', O({ x: -150, y: -66, width: 300, height: 46, rx: 6, fill: '#c9a34a', 'stroke-width': 3 }), a); for (let k = 0; k < 5; k++) el('circle', O({ cx: -110 + k * 55, cy: -43, r: 12, fill: '#1a1a1a', 'stroke-width': 2 }), a); }
        T.signBoard(L.bg, 540, 170, 560, 'LOJA DE MÚSICA ACORDE', '#f3c851');
        const gab = C.makeChar(L.gab, CAST.gabriel); C.attachGuitar(gab, { color: '#c62f2f' });
        return { L, gab, red };
      }
      function grab(G) {
        const { L, gab, red } = shop(G);
        return (tl, ta) => {
          C.cam([[L.bg, 0.8], [L.wall, 0.85], [L.gab, 1], [L.fg, 1.25]], { x: 0, y: C.lerp(0, 60, tl / 1.6), zoom: C.lerp(1.0, 1.12, C.smooth(tl / 1.6)), fy: 1000 });
          const taken = ta >= GRAB;
          red.g.setAttribute('opacity', taken ? 0 : 1);
          const reach = C.key([[GRAB - 0.6, 0], [GRAB - 0.05, 1], [GRAB + 0.3, 0.6]], ta, C.ease);
          const raise = C.key([[GRAB, 0], [GRAB + 0.7, 1]], ta, C.ease);
          let st = { x: 380 + raise * 60, y: 1860, scale: 1.6, turn: 0.35 * (1 - raise), look: [0.6 * (1 - raise), -0.8 + raise * 1.2], blink: C.blinkAt(ta, 34), mouth: taken ? 'O' : 'flat', mouthOpen: 0.2, browRaise: 0.5, nod: -6 * (1 - raise) };
          if (!taken) {
            gab.guitar.g.setAttribute('opacity', 0); gab.strap.setAttribute('opacity', 0);
            const D = gab.dims, ik = C.ikDown(D.torsoW / 2 + 1, D.shY, 95, D.shY - 150, D.upLen, D.foLen + 8, 1);
            st.arms = { R: { sh: 8, el: -6 }, L: { sh: C.lerp(-8, ik.a1, reach), el: C.lerp(6, ik.a2, reach) } };
          }
          else { gab.guitar.g.setAttribute('opacity', 1); gab.strap.setAttribute('opacity', 1); Object.assign(st, C.guitarPose(gab, { mode: 'hold', raise: C.lerp(0.45, 1, raise) })); }
          gab.set(st);
        };
      }
      // medium shot: holding / playing
      function play(G, o) {
        const { L, gab, red } = shop(G);
        red.g.setAttribute('opacity', 0);
        return (tl, ta) => {
          const z = o.zoom(tl);
          C.cam([[L.bg, 0.8], [L.wall, 0.85], [L.gab, 1], [L.fg, 1.25]], { x: o.x || 0, y: o.y(tl), zoom: z, fx: 540, fy: o.fy || 700 });
          const playing = ta >= PLAY && ta < 31.0;
          const pose = C.guitarPose(gab, { mode: playing ? 'play' : 'hold', song: Song.stateAt(ta, playing) });
          gab.set(Object.assign({ x: 540, y: 1860, scale: 1.6, blink: C.blinkAt(ta, 35) }, o.face(tl, ta), pose));
        };
      }
      function neck(G) {
        const L = S.layers(G, ['bg', 'n']);
        el('rect', { x: -200, y: -200, width: 1500, height: 2400, fill: '#5a2a2a' }, L.bg);
        el('circle', { cx: 300, cy: 500, r: 600, fill: 'url(#glowWarm)', opacity: 0.6 }, L.bg);
        const cu = C.makeNeckCU(L.n, { skin: CAST.gabriel.skin, sleeve: CAST.gabriel.skin });
        return (tl, ta) => {
          const st = Song.stateAt(ta);
          L.n.setAttribute('transform', `translate(540,780) rotate(-12) scale(${1.0 + tl * 0.05})`);
          cu.set({ fret: st.fret, string: st.string, finger: st.finger, press: C.clamp(st.since / 0.06, 0, 1), t: ta, vib: Math.max(0, 1 - st.since / 0.5), slide: 0 });
        };
      }

      const surprisedFace = (tl, ta) => { const k = C.easeOut((ta - PLAY) / 0.4); return { turn: 0, look: [0, 0.75 - 0.6 * k], mouth: k > 0.2 ? 'wow' : 'flat', mouthOpen: 0.5, wide: k, browRaise: 0.9 * k, pupil: 1 - 0.2 * k, tilt: Math.sin(ta * 5.2) * 2 }; };
      const run = C.shots(svg, [
        { t0: 19.6, t1: 21.3, build: puzzled },
        { t0: 21.3, t1: 22.6, build: toShop },
        { t0: 22.6, t1: 24.2, build: grab },
        { t0: 24.2, t1: 26.0, build: G => play(G, { zoom: t => 1.6 + t * 0.06, y: () => 485, face: (tl, ta) => ({ turn: 0.15, look: [0.2, 0.85], mouth: 'flat', browWorry: 0.5, browRaise: 0.3, tilt: 6, squint: 0.15 }) }) },
        { t0: 26.0, t1: 28.2, build: G => play(G, { zoom: t => 1.25 + t * 0.05, y: () => 540, fy: 900, face: surprisedFace }) },
        { t0: 28.2, t1: 29.7, build: neck },
        { t0: 29.7, t1: 31.2, build: G => play(G, { zoom: t => C.lerp(1.8, 2.4, C.smooth(t / 1.5)), y: () => 535, fy: 600, face: (tl, ta) => Object.assign(surprisedFace(tl, ta), { mouth: 'bigsmile', wide: 0.6, squint: 0 }) }) },
        { t0: 31.2, t1: 99, build: G => play(G, { zoom: t => 1.5, y: () => 500, face: (tl, ta) => ({ look: [0, 1], mouth: 'O', mouthOpen: 0.3, wide: 0.7, browWorry: 0.7, nod: 8, pupil: 0.75 }) }) },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + T0);
    },
  };
})();
