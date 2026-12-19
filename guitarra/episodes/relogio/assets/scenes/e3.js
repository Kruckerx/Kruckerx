/* CENA 3 — a gaveta, o relógio do avô, a corda, tudo volta a andar (33.87 – 55.13 s) */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, S = window.Scenes, E = window.EP, el = C.el, g = C.g, O = C.O;
  const LX = 620, LY = 1450, LS = 1.3;
  const H15 = 15 * 3600;
  const LSKIN = CAST.lucia.skin, LSLEEVE = CAST.lucia.shirt;
  S.e3 = {
    T0: 33.87, dur: 55.13 - 33.87,
    build(svg) {
      T.defs(svg);
      function shopRig(G) {
        const R = E.shop(G);
        R.Ls = [[R.L.bg, 0.85], [R.L.clocks, 0.9], [R.L.back, 1], [R.L.bench, 1.02], [R.L.front, 1.08], [R.L.fg, 1.1]];
        return R;
      }
      // small pocket watch held by Lúcia in shop shots
      function heldWatch(R) {
        const P = K.pocket(R.L.back, { r: 200, portrait: CAST.avo });
        return (x, y, s, lid, wt, ta) => { P.G.setAttribute('transform', `translate(${x},${y}) scale(${s})`); P.setLid(lid); P.face.set(wt.sec, { frozen: wt.frozen, t: ta, tremble: 0 }); };
      }
      const pocketW = ta => K.world(ta, -1, 48.9);
      // M: she reaches into the drawer
      function drawer(G) {
        const R = shopRig(G);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(500, 1150, 1.45 + tl * 0.04, 540, 900));
          R.clocks(ta, 'story');
          const dn = C.key([[0.4, 0], [0.9, 1]], tl, C.ease);
          const a = E.reach(R.lucia, -1, -40, -60);
          R.lucia.set({ x: LX, y: LY, scale: LS, turn: C.lerp(-0.2, 0.2, dn), look: [0.3 * dn, C.lerp(0, 1, dn)], nod: 10 * dn, lean: -8 * dn, blink: C.blinkAt(ta, 53), mouth: 'smile', browRaise: 0.2,
            arms: { R: { sh: C.lerp(20, a.sh, dn), el: C.lerp(30, a.el, dn) }, L: { sh: -25, el: -60 } } });
          R.caio.set({ x: 260, y: 1840, scale: 1.45, turn: 0.4, look: [0.6, -0.4], blink: C.blinkAt(ta, 64), mouth: 'flat', browRaise: 0.4, browWorry: 0.3 });
        };
      }
      // N + O: drawer top view, lift, engraved lid, lid opens on the portrait
      function pocketCU(G, phase) {
        const bg = g(G);
        const W = g(G);
        // warm blurred backdrop (shop)
        const id = C.uid('pb'); const rg = el('radialGradient', { id, cx: '0.5', cy: '0.45', r: '0.8' }, bg);
        el('stop', { offset: 0, 'stop-color': '#c48a54' }, rg); el('stop', { offset: 1, 'stop-color': '#4a2e22' }, rg);
        el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: `url(#${id})` }, bg);
        for (const [x, y, r] of [[180, 300, 90], [900, 420, 70], [820, 1500, 110], [150, 1600, 80]]) el('circle', { cx: x, cy: y, r, fill: '#ffe4a0', opacity: 0.12 }, bg);
        // drawer interior (phase 'drawer' only)
        const dr = g(W);
        if (phase === 'drawer') {
          el('rect', O({ x: -60, y: 260, width: 1200, height: 1400, rx: 20, fill: '#7a4f2a' }), dr);
          el('rect', O({ x: 30, y: 340, width: 1020, height: 1240, rx: 14, fill: '#2f6b4a' }), dr);
          for (let i = 0; i < 18; i++) el('path', { d: `M 30 ${360 + i * 68} H 1050`, stroke: '#000', 'stroke-opacity': 0.06, 'stroke-width': 4 }, dr);
          // tools
          el('rect', O({ x: 120, y: 420, width: 40, height: 300, rx: 12, fill: '#d9483b' }), dr); el('rect', O({ x: 132, y: 720, width: 16, height: 180, fill: '#cfd6dc' }), dr);
          el('path', O({ d: 'M 880 1300 L 960 1000 L 975 1004 L 905 1305 Z', fill: '#cfd6dc' }), dr); el('path', O({ d: 'M 900 1300 L 1000 1010 L 1012 1016 L 918 1306 Z', fill: '#cfd6dc' }), dr);
          for (const [x, y, r] of [[200, 1350, 40], [300, 1450, 28], [850, 520, 34], [960, 620, 22]]) { el('circle', O({ cx: x, cy: y, r, fill: '#e0b44c', 'stroke-width': 3 }), dr); el('circle', { cx: x, cy: y, r: r * 0.35, fill: '#2f6b4a' }, dr); }
          el('path', { d: 'M -60 1660 H 1140', stroke: '#000', 'stroke-opacity': 0.3, 'stroke-width': 30 }, dr);
        }
        const hold = g(W);
        const P = K.pocket(hold, { r: 200, portrait: CAST.avo });
        // cupped hands (phase hold)
        const hL = K.hand(hold, LSKIN, { sleeve: LSLEEVE, cuff: '#f4efe4' }), hR = K.hand(hold, LSKIN, { sleeve: LSLEEVE, cuff: '#f4efe4' });
        hL.curl(0.45); hR.curl(0.45);
        hold.insertBefore(hL.G, P.G); hold.insertBefore(hR.G, P.G);
        // picking hand (phase drawer)
        const pick = K.hand(W, LSKIN, { sleeve: LSLEEVE, cuff: '#f4efe4' });
        const glint = el('rect', { x: -40, y: -400, width: 60, height: 800, fill: '#fff', opacity: 0, transform: 'rotate(30)' }, W);
        const gclip = C.uid('gl'); const gc = el('clipPath', { id: gclip }, W); el('circle', { cx: 0, cy: 0, r: 222 }, gc);
        const glintG = g(W, { 'clip-path': `url(#${gclip})` }); glintG.appendChild(glint);
        return (tl, ta) => {
          if (phase === 'drawer') {
            // hand comes down, grabs, lifts the watch toward camera
            const dn = C.key([[0.05, 0], [0.45, 1]], tl, C.ease), grab = C.key([[0.45, 0], [0.6, 1]], tl), up = C.key([[0.65, 0], [1.3, 1]], tl, C.ease);
            const ws = C.lerp(0.95, 1.6, up), wx = 540, wy = C.lerp(1010, 860, up);
            dr.setAttribute('transform', `translate(540,960) scale(${C.lerp(1, 1.5, up)}) translate(-540,-960) translate(0,${up * 500})`);
            dr.setAttribute('opacity', 1 - C.smooth((up - 0.6) / 0.4));
            hold.setAttribute('transform', `translate(${wx},${wy}) scale(${ws})`);
            hL.G.setAttribute('opacity', 0); hR.G.setAttribute('opacity', 0);
            P.setLid(0); P.face.set(H15, { frozen: true, t: ta, tremble: 0 });
            pick.curl(0.2 + 0.5 * grab);
            pick.G.setAttribute('transform', `translate(${wx + 40},${C.lerp(-300, wy - 180 * ws, dn) - 0})  rotate(180) scale(${1.5 * ws / 0.95 * 0.75})`);
          } else {
            pick.G.setAttribute('opacity', 0);
            dr.setAttribute('opacity', 0);
            // phase 'hold' (engraving) -> 'open' (lid opens, portrait)
            const open = phase === 'open' ? C.key([[0.15, 0], [0.75, 1]], tl, C.easeOut) : 0;
            const wx = C.lerp(540, 760, open), wy = 900, ws = C.lerp(1.55, 1.1, open);
            const breathe = Math.sin(ta * 1.3) * 6;
            hold.setAttribute('transform', `translate(${wx},${wy + breathe}) scale(${ws}) rotate(${Math.sin(ta * 0.9) * 1.5})`);
            hL.G.setAttribute('transform', 'translate(-150,390) rotate(28) scale(1.25)');
            hR.G.setAttribute('transform', 'translate(150,390) rotate(-28) scale(1.25)');
            P.setLid(open);
            P.face.set(H15, { frozen: true, t: ta, tremble: 0.3 });
            const z = phase === 'open' ? C.key([[1.7, 1], [3.2, 1.55]], tl, C.ease) : 1 + tl * 0.05;
            const fxp = phase === 'open' ? C.lerp(540, 300, C.key([[1.7, 0], [3.2, 1]], tl, C.ease)) : 540;
            W.setAttribute('transform', `translate(540,880) scale(${z}) translate(${-fxp},-880)`);
            glint.setAttribute('opacity', phase === 'hold' ? 0.35 : 0);
            glint.setAttribute('x', C.lerp(-500, 500, C.clamp((tl - 1.3) / 0.8, 0, 1)));
            glintG.setAttribute('transform', `translate(${wx},${wy + breathe}) scale(${ws})`);
          }
        };
      }
      // P: two-shot, the photo; Q: Lúcia close
      function photo(G, close) {
        const R = shopRig(G);
        const hw = heldWatch(R);
        return (tl, ta) => {
          if (close) C.cam(R.Ls, E.aim(620, 980, 2.1 + tl * 0.05, 540, 760));
          else C.cam(R.Ls, E.aim(470, 1140, 1.55 + tl * 0.04, 540, 900));
          R.clocks(ta, 'story');
          const sad = close ? 0.4 : C.key([[2.3, 0], [2.8, 1]], tl);
          const Lu = R.lucia;
          const tgt = [-10, -200];
          const aR = E.reach(Lu, -1, tgt[0] - 24, tgt[1] + 10), aL = E.reach(Lu, 1, tgt[0] + 24, tgt[1] + 10);
          Lu.set({ x: LX, y: LY, scale: LS, turn: close ? -0.15 : -0.1, look: close ? [-0.3, C.lerp(0.6, -0.1, C.key([[0.6, 0], [1.2, 1]], tl))] : [-0.2, 0.9], nod: 8, blink: C.blinkAt(ta, 55), sleepy: 0.45 * sad, mouth: 'smile', browWorry: 0.5 * sad, browRaise: 0.15,
            arms: { R: { sh: aR.sh, el: aR.el }, L: { sh: aL.sh, el: aL.el } } });
          hw(LX + tgt[0] * LS, LY + (tgt[1] - 30) * LS, 0.24, 1, { sec: H15, frozen: true }, ta);
          const lean = close ? 0 : C.key([[0.2, 0], [0.9, 1]], tl);
          R.caio.set({ x: C.lerp(260, 330, lean), y: 1840, scale: 1.45, lean: 6 * lean, turn: 0.45, look: [0.8, -0.6], blink: C.blinkAt(ta, 65), mouth: 'flat', browWorry: 0.45 * lean + 0.3 * sad, browRaise: 0.2, tilt: -4 * lean });
          if (close) R.caio.set({ x: -900 });
        };
      }
      // R: winding the crown
      function winding(G) {
        const bg = g(G);
        const id = C.uid('wb'); const rg = el('radialGradient', { id, cx: '0.5', cy: '0.4', r: '0.8' }, bg);
        el('stop', { offset: 0, 'stop-color': '#d39a5e' }, rg); el('stop', { offset: 1, 'stop-color': '#3e261c' }, rg);
        el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: `url(#${id})` }, bg);
        const W = g(G);
        const hB = K.hand(W, LSKIN, { sleeve: LSLEEVE, cuff: '#f4efe4' }); hB.curl(0.45);
        const P = K.pocket(W, { r: 200, portrait: CAST.avo });
        const hT = K.hand(W, LSKIN, { sleeve: LSLEEVE, cuff: '#f4efe4' }); hT.curl(0.75);
        const strokes = [0.25, 0.9, 1.55];
        return (tl, ta) => {
          let crown = 0, twist = 0;
          for (const s of strokes) { const k = C.clamp((tl - s) / 0.45, 0, 1); crown += C.ease(k) * 30; if (k > 0 && k < 1) twist = Math.sin(k * Math.PI); }
          W.setAttribute('transform', `translate(540,1080) scale(${1.35 + tl * 0.05})`);
          P.G.setAttribute('transform', 'translate(0,0)');
          P.setLid(1); P.setCrown(crown);
          P.face.set(pocketW(ta).sec, { frozen: pocketW(ta).frozen, t: ta, tremble: 0 });
          hB.G.setAttribute('transform', 'translate(60,330) rotate(-10) scale(1.3)');
          hT.G.setAttribute('transform', `translate(${30 + twist * 6},${-470 - twist * 4}) rotate(${172 + twist * 14}) scale(0.95)`);
        };
      }
      // S: the wall restarts one by one
      function wallRestart(G) {
        const R = shopRig(G);
        R.lucia.set({ x: -900 }); R.caio.set({ x: -900 });
        return (tl, ta) => { C.cam(R.Ls, E.aim(480, 560, 1.45 + tl * 0.05, 540, 820)); R.clocks(ta, 'story'); };
      }
      // T: praça comes back to life
      function pracaRestart(G) {
        const P = E.praca(G, { people: E.PRACA_PEOPLE(), pigeons: E.PIGEONS, t0: E.STOP - 5 });
        const Ls = [[P.L.sky, 0.1], [P.L.far, 0.4], [P.L.tower, 0.75], [P.L.ground, 1], [P.L.people, 1], [P.L.fg, 1.1]];
        return (tl, ta) => {
          C.cam(Ls, { x: 0, y: -20, zoom: 1.12 - tl * 0.03, fx: 540, fy: 900 });
          const w = K.world(ta, -1, 50.4);
          P.tower.face.set(w.sec, { frozen: w.frozen, t: ta });
          P.update(ta, { stop: E.STOP, resume: 50.55 });
        };
      }
      // U: Caio's watch ticks again
      function wristBack(G) {
        const W = E.wristShot(G, { skin: CAST.caio.skin, sleeve: CAST.caio.shirt, strap: '#3f8f4a', case: '#f2c230', bg: ['#ead6a8', '#c9a86a'], x: 560, y: 960, rot: -6, s: 1.45, seed: 5 });
        return (tl, ta) => W.update(ta, K.world(ta, -1, 51.55), { speed: 0, bob: 0 });
      }
      // V: Caio looks up at his grandmother, amazed
      function amazed(G) {
        const R = shopRig(G);
        const hw = heldWatch(R);
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(380, 1300, 1.75 + tl * 0.04, 540, 860));
          R.clocks(ta, 'story');
          const up = C.key([[0.2, 0], [0.6, 1]], tl, C.ease), smile = C.key([[1.2, 0], [1.6, 1]], tl);
          const Ca = R.caio, a = E.reach(Ca, 1, -4, Ca.hy + 140);
          Ca.set({ x: 260, y: 1840, scale: 1.45, turn: C.lerp(0.25, 0.5, up), look: [C.lerp(0.4, 0.7, up), C.lerp(1, -0.45, up)], nod: C.lerp(6, -4, up), blink: C.blinkAt(ta + 3, 66), wide: 0.35 * up * (1 - smile * 0.5), pupil: 1.1,
            mouth: smile > 0.5 ? 'bigsmile' : 'O', mouthOpen: 0.4, browRaise: 0.8 * up, arms: { L: { sh: C.lerp(a.sh, -10, up), el: C.lerp(a.el, -10, up) }, R: { sh: 10, el: 10 } } });
          const Lu = R.lucia, aR = E.reach(Lu, -1, -34, -190), aL = E.reach(Lu, 1, 14, -190);
          Lu.set({ x: LX, y: LY, scale: LS, turn: -0.35, look: [-0.7, 0.3], blink: C.blinkAt(ta, 56), mouth: 'smile', squint: 0.3, arms: { R: { sh: aR.sh, el: aR.el }, L: { sh: aL.sh, el: aL.el } } });
          hw(LX - 10 * LS, LY - 225 * LS, 0.24, 1, K.world(ta, -1, 48.9), ta);
        };
      }
      const run = C.shots(svg, [
        { t0: 33.87, t1: 35.6, build: drawer },
        { t0: 35.6, t1: 36.95, build: G => pocketCU(G, 'drawer') },
        { t0: 36.95, t1: 38.86, build: G => pocketCU(G, 'hold') },
        { t0: 38.86, t1: 42.1, build: G => pocketCU(G, 'open') },
        { t0: 42.1, t1: 45.2, build: G => photo(G, false) },
        { t0: 45.2, t1: 47.0, build: G => photo(G, true) },
        { t0: 47.0, t1: 49.18, build: winding },
        { t0: 49.18, t1: 50.3, build: wallRestart },
        { t0: 50.3, t1: 51.4, build: pracaRestart },
        { t0: 51.4, t1: 52.8, build: wristBack },
        { t0: 52.8, t1: 99, build: amazed },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + this.T0);
    },
  };
})();
