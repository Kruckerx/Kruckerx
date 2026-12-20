/* CENA 2 — os pedidos, sol todo dia, a seca, a vila brava (19.494 – 36.528 s) */
(function () {
  const C = window.Cartoon, T = C.Town, W = C.Serra, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.t2 = {
    T0: 19.494, dur: 36.528 - 19.494,
    build(svg) {
      E.defs(svg);
      const miniBook = p => { const b = g(p); el('rect', O({ x: -34, y: -24, width: 68, height: 48, rx: 6, fill: '#7a4526' }), b); el('circle', { cx: 0, cy: 0, r: 10, fill: '#d9a441' }, b); return b; };
      // Lia holding the notebook against her chest
      const liaBook = (Li, bk, x, s) => { const ly = Li.dims.shY + 70; const a = E.reach(Li, 1, -6, ly), b = E.reach(Li, -1, 6, ly); bk.setAttribute('transform', `translate(${x},${E.FY + ly * s}) scale(${s * 1.3})`); return { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: b.sh, el: b.el, hand: 0 } }; };
      const LINE = [[520, 0, 0.56], [650, 4, 0.55], [780, 6, 0.46], [900, 3, 0.53], [1030, 7, 0.55], [1150, 5, 0.57], [1280, 1, 0.52]];
      // E: everyone comes to ask
      function queue(G) {
        const V = E.valley(G);
        const Li = C.makeChar(V.L.chars, CAST.lia); const bk = miniBook(V.L.chars);
        const ppl = LINE.map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x, s, j }));
        return (tl, ta) => {
          V.cam(E.aim(C.lerp(760, 640, C.ease(tl / 3.3)), 1250, 1.15, 540, 980));
          V.update(ta);
          ppl.forEach(P => {
            const arrive = C.clamp((ta - 19.5 - P.j * 0.18) / 0.8, 0, 1), x = P.x + (1 - C.easeOut(arrive)) * 500;
            const w = C.walk((ta - 19.5) * 2.4 + P.j * 0.3, arrive < 1 ? 1 : 0);
            P.R.set(Object.assign({}, w, { x, y: E.FY, scale: P.s, turn: -0.4, look: [-0.8, 0], blink: C.blinkAt(ta, 30 + P.j), mouth: 'smile', browRaise: 0.3, bob: (w.bob || 0) + Math.sin(ta * 4 + P.j) * 2 }));
          });
          Li.set({ x: E.DOOR + 20, y: E.FY, scale: 0.52, turn: 0.35, look: [0.8, 0], blink: C.blinkAt(ta, 31), mouth: 'smile', wide: 0.3, browRaise: 0.5, arms: liaBook(Li, bk, E.DOOR + 20, 0.52) });
        };
      }
      // F: "Lia, desenha sol pra minha festa!"
      function ask(G) {
        const V = E.valley(G);
        const Li = C.makeChar(V.L.chars, CAST.lia); const bk = miniBook(V.L.chars);
        const M = C.makeChar(V.L.chars, CAST.town[0]);
        const back = LINE.slice(1, 4).map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x: x + 60, s, j }));
        return (tl, ta) => {
          V.cam(E.aim(470, 1255, 2.35 + tl * 0.03, 540, 900));
          V.update(ta);
          back.forEach(P => P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: -0.4, look: [-0.8, 0], blink: C.blinkAt(ta, 40 + P.j), mouth: 'smile' }));
          const tk = C.talk(S.words('v01'), ta);
          const ly = M.dims.shY + 90, a = E.reach(M, 1, -10, ly), b = E.reach(M, -1, -40, ly);
          M.set(Object.assign({ x: 560, y: E.FY, scale: 0.56, turn: -0.4, look: [-0.8, 0.2], blink: C.blinkAt(ta, 41), mouth: 'bigsmile', browRaise: 0.6, tilt: -5, bob: Math.sin(ta * 6) * 3,
            arms: { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: b.sh, el: b.el, hand: 0 } } }, tk || {}));
          const nod = C.smooth((ta - 24.4) / 0.3);
          Li.set({ x: E.DOOR + 40, y: E.FY, scale: 0.52, turn: 0.4, look: [0.8, -0.3], blink: C.blinkAt(ta, 42), mouth: nod > 0.5 ? 'bigsmile' : 'smile', nod: 10 * Math.sin(nod * Math.PI), browRaise: 0.4, arms: liaBook(Li, bk, E.DOOR + 40, 0.52) });
        };
      }
      // G1: insert — a sun on the page
      function drawSun(G) {
        const B = W.book(G);
        return (tl, ta) => {
          G.setAttribute('transform', `translate(540,780) scale(${1.16 + tl * 0.02}) translate(-540,-840)`);
          B.set({ cover: 1, draw: { sun: C.clamp((ta - 25.3) / 1.3, 0, 1) } });
        };
      }
      // G2: sun, sun and more sun — days fly by, it gets hotter
      function sunDays(G) {
        const V = E.valley(G);
        const fans = [[150, 2, 0.55], [880, 5, 0.55]].map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x, s, j }));
        return (tl, ta) => {
          V.cam(E.aim(620, 1300, 0.78 + tl * 0.03, 540, 1180));
          const p = (ta - 26.8) / 1.03, f = p - Math.floor(p);
          const sun = [-80 + 1240 * f, 820 - 620 * Math.sin(Math.PI * f)];
          const edge = 1 - Math.sin(Math.PI * f);
          const hot = E.story(ta).hot;
          V.update(ta, { sun, dusk: edge * 0.6 * (1 - hot), cloud: 0.12, hot });
          fans.forEach(P => {
            const fan = Math.sin(ta * 16 + P.j) * 25 * C.smooth((ta - 27.5) / 0.5);
            P.R.set({ x: P.x, y: E.FY, scale: P.s, turn: P.j ? -0.3 : 0.3, look: [0, -0.6], blink: C.blinkAt(ta, 50 + P.j), mouth: ta > 27.5 ? 'open' : 'smile', mouthOpen: 0.3, squint: 0.4, browWorry: 0.4 * C.smooth((ta - 27.5) / 1),
              arms: { L: { sh: -130 + fan, el: -60, hand: 0 } } });
          });
        };
      }
      // H1: the river dries up
      function river(G) {
        const V = E.valley(G);
        return (tl, ta) => {
          V.cam(E.aim(2300, 1420, 1.25 + tl * 0.06, 540, 900));
          V.update(ta, { sun: [700, 260] });
        };
      }
      // H2: the crops wither
      function fields(G) {
        const V = E.valley(G);
        return (tl, ta) => {
          V.cam(E.aim(920, 1077, 2.6 + tl * 0.06, 540, 960));
          V.update(ta, { sun: [700, 200] });
        };
      }
      // H3: Grandma's garden dies
      function garden(G) {
        const V = E.valley(G);
        const A = C.makeChar(V.L.chars, CAST.avo), Li = C.makeChar(V.L.chars, CAST.lia);
        return (tl, ta) => {
          V.cam(E.aim(820, 1280, 1.95 + tl * 0.04, 540, 950));
          V.update(ta, { sun: [820, 240] });
          const sad = C.smooth((ta - 32.6) / 0.8);
          A.set({ x: 960, y: E.FY, scale: 0.56, turn: -0.2, look: [-0.3, 0.9], blink: C.blinkAt(ta, 60), mouth: sad > 0.5 ? 'frown' : 'flat', browWorry: 0.9 * sad, nod: 12 * sad, tilt: -6 * sad });
          Li.set({ x: 640, y: E.FY, scale: 0.52, turn: 0.35, look: [0.6, 0.6], blink: C.blinkAt(ta, 61), mouth: sad > 0.5 ? 'frown' : 'flat', browWorry: 0.8 * sad, wide: 0.2, nod: 6 * sad });
        };
      }
      // I: "A culpa é desse caderno!"
      function angry(G) {
        const V = E.valley(G);
        const Li = C.makeChar(V.L.chars, CAST.lia); const bk = miniBook(V.L.chars);
        const ppl = LINE.slice(0, 5).map(([x, i, s], j) => ({ R: C.makeChar(V.L.chars, CAST.town[i]), x: x + 20, s, j, i }));
        return (tl, ta) => {
          const sh = C.shake(ta, 4 * C.smooth((ta - 35.4) / 0.2) * (1 - C.smooth((ta - 36.1) / 0.3)), 3);
          V.cam(E.aim(570 + sh.x, 1250 + sh.y, 1.55 + tl * 0.04, 540, 950));
          V.update(ta, { sun: [820, 240] });
          const tk = C.talk(S.words('v02'), ta);
          ppl.forEach(P => {
            const lead = P.j === 0;
            const pt = lead ? E.reach(P.R, -1, -190, P.R.dims.shY - 10) : null;
            P.R.set(Object.assign({ x: P.x, y: E.FY, scale: P.s, turn: -0.4, look: [-0.8, 0], blink: C.blinkAt(ta, 70 + P.j), mouth: 'frown', browAngry: 0.9, lean: lead ? -6 : 0, bob: Math.sin(ta * 9 + P.j) * 3,
              arms: lead ? { R: { sh: pt.sh, el: pt.el, hand: 0, fingers: [1, 0, 0, 0] } } : (P.j % 2 ? { L: { sh: -140 + Math.sin(ta * 10) * 15, el: -40, hand: 0 } } : undefined) }, lead ? (tk || {}) : {}));
          });
          const scared = C.smooth((ta - 35.3) / 0.3);
          Li.set({ x: E.DOOR + 40, y: E.FY, scale: 0.52, turn: 0.35, look: [0.8, 0], blink: C.blinkAt(ta, 72), mouth: scared > 0.5 ? 'scared' : 'flat', mouthOpen: 0.3, wide: 0.6 * scared, browWorry: 0.9 * scared, lean: -6 * scared, arms: liaBook(Li, bk, E.DOOR + 40, 0.52) });
        };
      }
      const run = C.shots(svg, [
        { t0: 19.494, t1: 22.789, build: queue },
        { t0: 22.789, t1: 25.271, build: ask },
        { t0: 25.271, t1: 26.8, build: drawSun },
        { t0: 26.8, t1: 29.884, build: sunDays },
        { t0: 29.884, t1: 31.18, build: river },
        { t0: 31.18, t1: 32.24, build: fields },
        { t0: 32.24, t1: 34.98, build: garden },
        { t0: 34.98, t1: 99, build: angry },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
