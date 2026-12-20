/* CENA 3 — gelo, guarda-sol, neve da sombra, o revezamento de dia e de noite (33.074 – 46.505 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c3 = {
    T0: 33.074, dur: 46.505 - 33.074,
    build(svg) {
      E.defs(svg);
      const SC = 0.58, PX = E.FLOCO + 170;
      const day = { snowSky: 0, sun: 1, cover: 0, patch: 1, heat: 0.4, snow: 0, sunX: 1200, sunY: 260 };
      const meltAt = ta => ta < 39.6 ? 0.5 : C.lerp(0.5, 0.18, C.smooth((ta - 39.6) / 1.4));
      const carry = (Rr, obj, x, s, side, dy) => { const a = E.reach(Rr, side, side * 70, Rr.dims.shY + 150); obj.setAttribute('transform', `translate(${x + side * 70 * s},${E.FY + (Rr.dims.shY + 150 + (dy || 60)) * s}) scale(${s * 1.3})`); return side > 0 ? { L: { sh: a.sh, el: a.el, hand: 0 } } : { R: { sh: a.sh, el: a.el, hand: 0 } }; };
      // H: ice from the bakery
      function ice(G) {
        const V = E.street(G);
        const F = E.snowman(V.L.props), Ci = C.makeChar(V.L.chars, CAST.cida), bk = E.bucket(V.L.chars, '#9bcfb0', 'ice');
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO - 150, 1260, 1.5, 540, 1100));
          V.update(ta, day);
          const k = C.clamp((ta - 33.1) / 0.9, 0, 1), x = C.lerp(E.FLOCO - 620, E.FLOCO - 190, C.smooth(k)), w = C.walk(ta * 2.2, k < 1 ? 1 : 0);
          const pour = C.smooth((ta - 34.0) / 0.35);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: meltAt(ta), drip: 1, ice: C.smooth((ta - 34.15) / 0.4), look: [-0.6, 0.2], mood: C.lerp(-0.6, 0.2, pour), brow: 1 - pour, blink: C.blinkAt(ta, 31) > 0.5 });
          const arms = carry(Ci, bk, x, SC, 1, pour * -60);
          bk.setAttribute('transform', bk.getAttribute('transform') + ` rotate(${pour * 70})`);
          Ci.set(Object.assign({}, w, { x, y: E.FY, scale: SC, turn: 0.4, look: [0.6, 0.3], blink: C.blinkAt(ta, 32), mouth: 'flat', browWorry: 0.4, lean: 6 * pour, arms: Object.assign({}, w.arms, arms) }));
        };
      }
      // I: seu Jorge and the beach parasol
      function parasol(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props), J = C.makeChar(V.L.chars, CAST.jorge);
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO + 60, 1200, 1.3, 540, 1100));
          V.update(ta, day);
          const k = C.clamp((ta - 34.7) / 1.3, 0, 1), x = C.lerp(E.door(5) + 150, PX + 120, C.smooth(k)), w = C.walk(ta * 2, k < 1 ? 1 : 0);
          const op = C.easeOut(C.clamp((ta - 36.25) / 0.45, 0, 1));
          const px = k < 1 ? x - 60 : PX, py = k < 1 ? E.FY - 40 : E.FY + 10;
          pa.set({ x: px, y: py, s: 0.78, open: op, rot: k < 1 ? -20 : C.lerp(-8, -4, op) });
          const shade = C.smooth((ta - 36.4) / 0.5);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: meltAt(ta), drip: 1 - shade, ice: 1, look: [0.6 * (1 - shade), -0.6 * shade], mood: C.lerp(0.1, 0.9, shade), brow: 0, blink: C.blinkAt(ta, 33) > 0.5 });
          J.set(Object.assign({}, w, { x, y: E.FY, scale: SC, turn: -0.35, look: [-0.6, op > 0.5 ? -0.4 : 0], blink: C.blinkAt(ta, 34), mouth: op > 0.5 ? 'bigsmile' : 'smile', browRaise: 0.3,
            arms: k < 1 ? Object.assign({}, w.arms, { R: { sh: 40, el: 60, hand: 0 } }) : { R: { sh: C.lerp(40, 150, op), el: 30 * (1 - op), hand: 0 } } }));
        };
      }
      // J1: the children scoop the snow left in the shade
      function shadeSnow(G) {
        const V = E.street(G);
        const kids = [[3, -150, 1], [6, 170, -1]].map(([ci, dx, side], j) => ({ R: C.makeChar(V.L.chars, CAST.town[ci]), b: E.bucket(V.L.chars, ['#f2c14e', '#e07a5f'][j], 'snow'), dx, side, j }));
        return (tl, ta) => {
          V.cam(E.aim(E.SHADE, 1260, 1.6, 540, 1100));
          V.update(ta, day);
          kids.forEach(K => {
            const dig = Math.max(0, Math.sin(ta * 7 + K.j * 2)), x = E.SHADE + K.dx;
            const arms = carry(K.R, K.b, x, 0.55, K.side, 20);
            K.R.set({ x, y: E.FY, scale: 0.55, turn: K.side * 0.4, look: [K.side * 0.4, 0.6], blink: C.blinkAt(ta, 35 + K.j), mouth: 'bigsmile', squint: 0.2, lean: 10, nod: 10,
              arms: Object.assign({ [K.side > 0 ? 'R' : 'L']: { sh: K.side * (-30 + dig * 40), el: K.side * -40, hand: 0 } }, arms) });
          });
        };
      }
      // J2: …and pat it back onto Floco
      function patch(G) {
        const V = E.street(G);
        const pa = E.parasol(V.L.props), F = E.snowman(V.L.props);
        const kids = [[3, -170, 1], [6, 190, -1]].map(([ci, dx, side], j) => ({ R: C.makeChar(V.L.chars, CAST.town[ci]), dx, side, j }));
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO, 1240, 1.6, 540, 930));
          V.update(ta, day);
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          const m = meltAt(ta);
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: m, drip: 0, ice: 1, look: [0, -0.3], mood: 1, mouthOpen: 0.5, blink: C.blinkAt(ta, 36) > 0.5 });
          kids.forEach(K => {
            const pat = Math.max(0, Math.sin(ta * 9 + K.j * 1.6));
            K.R.set({ x: E.FLOCO + K.dx, y: E.FY, scale: 0.55, turn: K.side * 0.45, look: [K.side * 0.6, -0.2], blink: C.blinkAt(ta, 37 + K.j), mouth: 'bigsmile', squint: 0.3,
              arms: { [K.side > 0 ? 'L' : 'R']: { sh: K.side * (-90 - pat * 30), el: K.side * -30, hand: 0 }, [K.side > 0 ? 'R' : 'L']: { sh: K.side * (-60 - pat * 20), el: K.side * -40, hand: 0 } } });
          });
        };
      }
      // K: day and night, the whole street takes turns
      function shifts(G) {
        const V = E.street(G);
        const chair = E.chair(V.L.props, '#2a9d8f'), pa = E.parasol(V.L.props), F = E.snowman(V.L.props);
        const guards = [['cida', 41.1, 42.5, 1], ['jorge', 42.5, 43.7, 1], ['k3', 43.7, 44.9, 1], ['cida', 44.9, 45.9, 1], ['jorge', 45.9, 99, 1]].map(([who, a, b], j) => ({ R: C.makeChar(V.L.chars, who === 'k3' ? CAST.town[3] : CAST[who]), a, b, j, s: who === 'k3' ? 0.55 : SC }));
        const lan = E.lantern(V.L.chars);
        const labels = ['DIA 1', 'DIA 2', 'DIA 3'].map(t => S.text(G, 540, 330, t, 92, '#fff3b0'));
        return (tl, ta) => {
          V.cam(E.aim(E.FLOCO + 40, 1200, 1.25 + tl * 0.02, 540, 900));
          const nk = Math.max(C.smooth((ta - 42.2) / 0.4) * (1 - C.smooth((ta - 43.5) / 0.4)), C.smooth((ta - 44.6) / 0.4) * (1 - C.smooth((ta - 45.7) / 0.4)));
          V.update(ta, Object.assign({}, day, { night: nk, heat: 0.4 * (1 - nk), sunX: C.lerp(1000, 1500, ((ta - 41.1) / 1.4) % 1), sunY: 380 }));
          chair.setAttribute('transform', `translate(${E.FLOCO - 260},${E.FY}) scale(0.62)`);
          pa.set({ x: PX, y: E.FY + 10, s: 0.78, open: 1, rot: -4 });
          F.set({ x: E.FLOCO, y: E.FY, s: 0.62, stage: 5, t: ta, melt: 0.18, ice: 1, look: [-0.5, 0], mood: 1, blink: C.blinkAt(ta, 38) > 0.5 });
          let lanOn = 0;
          guards.forEach(P => {
            const on = C.smooth((ta - P.a) / 0.2) * (1 - C.smooth((ta - P.b) / 0.2));
            const night = nk > 0.5, x = E.FLOCO - 200;
            const arms = night ? (() => { const a = E.reach(P.R, 1, 95, P.R.dims.shY - 20); lanOn = Math.max(lanOn, on); lan.setAttribute('transform', `translate(${x + 95 * P.s},${E.FY + (P.R.dims.shY - 20) * P.s}) scale(${P.s * 1.5})`); return { L: { sh: a.sh, el: a.el, hand: 0 } }; })() : { L: { sh: -140 + Math.sin(ta * 10) * 20, el: -60, hand: 0 } };
            P.R.set({ x, y: E.FY, scale: P.s, opacity: on, turn: 0.35, look: [0.6, -0.1], blink: C.blinkAt(ta, 40 + P.j), mouth: night ? 'smile' : 'bigsmile', squint: night ? 0.3 : 0.1, arms });
          });
          lan.setAttribute('opacity', lanOn * nk);
          labels.forEach((t, i) => { const a = [41.15, 43.55, 45.85][i], b = [43.35, 45.65, 99][i]; t.setAttribute('opacity', C.smooth((ta - a) / 0.25) * (1 - C.smooth((ta - b) / 0.25))); });
        };
      }
      const run = C.shots(svg, [
        { t0: 33.074, t1: 34.75, build: ice },
        { t0: 34.75, t1: 37.572, build: parasol },
        { t0: 37.572, t1: 39.4, build: shadeSnow },
        { t0: 39.4, t1: 41.158, build: patch },
        { t0: 41.158, t1: 99, build: shifts },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
