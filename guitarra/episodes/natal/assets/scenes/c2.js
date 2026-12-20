/* CENA 2 — de casa em casa; a última carta é para a dona Lurdes (21.358 – 39.632 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c2 = {
    T0: 21.358, dur: 39.632 - 21.358,
    build(svg) {
      E.defs(svg);
      const NIGHT = 0.45;
      // the dog scratching a door: small bob + front paw
      const scratch = (ta, t0, t1) => ta >= t0 && ta < t1 ? Math.sin(ta * 30) : 0;
      const holdLetter = (Rr, env, x, y, s, k) => { const ly = Rr.dims.shY + 85; const a = E.reach(Rr, 1, 8, ly), b = E.reach(Rr, -1, -8, ly); env.setAttribute('transform', `translate(${x},${y + (ly - 6) * s}) scale(${s * 1.25 * k})`); return { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: b.sh, el: b.el, hand: 0 } }; };
      // F: door to door
      function rounds(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const stops = [[4, 21.95, 22.55, 1], [5, 23.5, 24.1, 5], [6, 25.0, 25.55, 6]].map(([hi, a, b, ci]) => {
          const dx = E.door(hi);
          const glow = el('rect', O({ x: dx - 55, y: E.GY - 46 - 205, width: 110, height: 205, rx: 50, fill: '#ffe2a0', opacity: 0 }), V.L.props);
          const P = C.makeChar(V.L.props, CAST.town[ci]);
          const env = E.envelope(V.L.chars);
          return { dx, a, b, glow, P, env, ci };
        });
        const dogX = ta => {
          let x = 260 + (ta - 21.36) * 500;
          for (let i = 0; i < stops.length; i++) {
            const s = stops[i], target = s.dx + 70, prev = i ? stops[i - 1].dx + 70 : 260;
            const t0 = i ? stops[i - 1].b + 0.55 : 21.36;
            if (ta < s.a) return C.lerp(prev, target, C.smooth((ta - t0) / (s.a - t0)));
            x = target;
          }
          return x;
        };
        return (tl, ta) => {
          const x = dogX(ta);
          V.cam(E.aim(x - 50, 1250, 1.6, 540, 1150));
          V.update(ta, { night: NIGHT, snow: 0.4 });
          const moving = !stops.some(s => ta >= s.a && ta < s.b + 0.55);
          const sc = stops.map(s => scratch(ta, s.a, s.b)).reduce((p, q) => p + q, 0);
          D.set({ x, y: E.FY + 10, scale: 0.46, flip: !moving, run: moving ? 1 : 0, phase: ta * 3, t: ta, wag: true, bag: 1, tilt: sc * 6, bob: -Math.abs(sc) * 10, blink: C.blinkAt(ta, 9) > 0.5 ? 1 : 0 });
          stops.forEach((s, i) => {
            const open = C.smooth((ta - s.b - 0.1) / 0.3);
            s.glow.setAttribute('opacity', open);
            s.P.set({ x: s.dx, y: E.GY - 40, scale: 0.5, opacity: open, turn: 0.2, look: [0.3, 0.8], blink: C.blinkAt(ta, 20 + i), mouth: 'bigsmile', browRaise: 0.6, wide: 0.3,
              arms: { L: { sh: -140 + Math.sin(ta * 9) * 15, el: -30, hand: 0 } } });
            const drop = C.clamp((ta - s.b + 0.1) / 0.25, 0, 1);
            s.env.setAttribute('transform', `translate(${s.dx + 10},${E.FY - 10 - (1 - drop) * 30}) scale(${ta > s.b - 0.1 ? 0.7 : 0})`);
          });
        };
      }
      // G: the last house, where dona Lurdes lives alone
      function lastHouse(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const Lu = C.makeChar(V.L.props, CAST.lurdes);
        return (tl, ta) => {
          const k = C.ease((ta - 26.7) / 5);
          V.cam(E.mixCam(E.aim(E.LDOOR - 150, 1220, 0.95, 540, 1150), E.aim(E.LDOOR + 20, 1290, 1.7, 540, 1000), k));
          const open = C.smooth((ta - 31.55) / 0.35);
          V.update(ta, { night: 0.5, snow: 0.45, lurdesWin: 0.3 + open * 0.3, lurdesDoor: open });
          const x = C.lerp(E.LDOOR - 900, E.LDOOR + 80, C.smooth((ta - 26.7) / 3.4));
          const sc = scratch(ta, 30.4, 31.4);
          D.set({ x, y: E.FY + 10, scale: 0.46, flip: ta > 30.1, run: ta < 30.1 ? 1 : 0, phase: ta * 2.6, t: ta, wag: ta > 31.6, bag: 1, tilt: sc * 6, bob: -Math.abs(sc) * 10, blink: C.blinkAt(ta, 10) > 0.5 ? 1 : 0 });
          Lu.set({ x: E.LDOOR, y: E.GY - 40, scale: 0.52, opacity: open, turn: 0.1, look: [0.3, 0.9], blink: C.blinkAt(ta, 11), mouth: 'wow', mouthOpen: 0.4, wide: 0.5, browRaise: 0.6 });
        };
      }
      // H: "Uma carta... pra mim?"
      function forMe(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const Lu = C.makeChar(V.L.props, CAST.lurdes), env = E.envelope(V.L.props);
        return (tl, ta) => {
          V.cam(E.aim(E.LDOOR + 40, 1250, 2.35 + tl * 0.04, 540, 900));
          V.update(ta, { night: 0.5, snow: 0.45, lurdesWin: 0.6, lurdesDoor: 1 });
          const tk = C.talk(S.words('l01'), ta);
          const arms = holdLetter(Lu, env, E.LDOOR, E.GY - 40, 0.52, 1);
          Lu.set(Object.assign({ x: E.LDOOR, y: E.GY - 40, scale: 0.52, turn: 0.15, look: [0.1, 0.7], blink: C.blinkAt(ta, 12), mouth: 'wow', mouthOpen: 0.3, wide: 0.4, browRaise: 0.7, tilt: -5, arms }, tk || {}));
          D.set({ x: E.LDOOR + 190, y: E.FY + 10, scale: 0.46, flip: true, run: 0, t: ta, wag: true, mouth: 0.5, tongue: 1, tilt: -10 });
        };
      }
      // I1: the invitation
      function letter(G) {
        el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#2d2f63' }, G);
        const P = g(G);
        el('rect', O({ x: 150, y: 420, width: 780, height: 760, rx: 10, fill: '#fbf6ea', 'stroke-width': 5, transform: 'rotate(-3,540,800)' }), P);
        for (let k = 0; k < 11; k++) el('path', { d: `M 200 ${520 + k * 60} h 680`, stroke: '#d9c9a6', 'stroke-width': 2, transform: 'rotate(-3,540,800)' }, P);
        const hand = (y, txt, size, col) => { const t = el('text', { x: 230, y, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': size, fill: col || '#3b4a8a', transform: 'rotate(-3,540,800)' }, P); t.textContent = txt; return t; };
        const lines = [hand(560, 'Querida dona Lurdes,', 50), hand(680, 'Venha passar o Natal', 62), hand(760, 'com a gente!', 62), hand(900, 'Um abraço,', 46), hand(970, 'Tião e Pipoca', 52)];
        const paw = g(P, { transform: 'translate(760,1040) rotate(-10)' });
        el('ellipse', { cx: 0, cy: 10, rx: 30, ry: 24, fill: '#a0703f' }, paw);
        for (const [x, y] of [[-30, -26], [-10, -38], [12, -38], [32, -26]]) el('ellipse', { cx: x, cy: y, rx: 10, ry: 13, fill: '#a0703f' }, paw);
        return (tl, ta) => {
          P.setAttribute('transform', `translate(540,800) scale(${1.0 + tl * 0.03}) translate(-540,-800)`);
          lines.forEach((t, i) => t.setAttribute('opacity', C.smooth((ta - 34.85 - [0, 0.9, 1.4, 1.9, 1.9][i]) / 0.25)));
          paw.setAttribute('opacity', C.smooth((ta - 36.2) / 0.2));
        };
      }
      // I2: she hugs the letter
      function hug(G) {
        const V = E.street(G);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const Lu = C.makeChar(V.L.props, CAST.lurdes), env = E.envelope(V.L.props);
        const tear = el('path', O({ d: 'M 0 -12 Q 8 2 0 10 Q -8 2 0 -12 Z', fill: '#bfe3ff', 'stroke-width': 2 }), V.L.props);
        return (tl, ta) => {
          V.cam(E.aim(E.LDOOR + 60, 1250, 2.1 + tl * 0.04, 540, 900));
          V.update(ta, { night: 0.5, snow: 0.45, lurdesWin: 0.6, lurdesDoor: 1 });
          const ly = Lu.dims.shY + 70, a = E.reach(Lu, 1, -10, ly), b = E.reach(Lu, -1, 10, ly);
          env.setAttribute('transform', `translate(${E.LDOOR},${E.GY - 40 + ly * 0.52}) scale(0.6) rotate(-8)`);
          Lu.set({ x: E.LDOOR, y: E.GY - 40, scale: 0.52, turn: 0.1, look: [0.3, 0.6], blink: C.blinkAt(ta, 13), mouth: 'bigsmile', squint: 0.5, browWorry: 0.4, tilt: 8 * Math.sin(ta * 2),
            arms: { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: b.sh, el: b.el, hand: 0 } } });
          const hy = E.GY - 40 + (-(Lu.dims.legLen + 8 + Lu.dims.torsoH + 92) + 20) * 0.52, tk = (ta * 0.6) % 1;
          tear.setAttribute('transform', `translate(${E.LDOOR + 22},${hy + tk * 30}) scale(0.8)`); tear.setAttribute('opacity', ta > 37.6 ? 1 - tk : 0);
          const hop = Math.abs(Math.sin(ta * 6)) * 30;
          D.set({ x: E.LDOOR + 190, y: E.FY + 10 - hop, scale: 0.46, flip: true, run: 0, t: ta, wag: true, mouth: 0.6, tongue: 1 });
        };
      }
      const run = C.shots(svg, [
        { t0: 21.358, t1: 26.721, build: rounds },
        { t0: 26.721, t1: 32.427, build: lastHouse },
        { t0: 32.427, t1: 34.762, build: forMe },
        { t0: 34.762, t1: 37.0, build: letter },
        { t0: 37.0, t1: 99, build: hug },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
