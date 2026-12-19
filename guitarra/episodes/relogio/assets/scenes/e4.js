/* CENA 4 — a pergunta, a resposta, o epílogo na praça (55.13 – 70.32 s) */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, S = window.Scenes, E = window.EP, el = C.el, g = C.g;
  const LX = 620, LY = 1450, LS = 1.3;
  const H15 = 15 * 3600;
  S.e4 = {
    T0: 55.13, dur: window.TIMING.total - 55.13,
    build(svg) {
      T.defs(svg);
      const BLACK = window.TIMING.black;
      function shopRig(G) {
        const R = E.shop(G);
        R.Ls = [[R.L.bg, 0.85], [R.L.clocks, 0.9], [R.L.back, 1], [R.L.bench, 1.02], [R.L.front, 1.08], [R.L.fg, 1.1]];
        R.P = K.pocket(R.L.back, { r: 200, portrait: CAST.avo });
        return R;
      }
      const live = ta => K.world(ta, -1, 48.9);
      function holdWatch(R, ta, lid) {
        const Lu = R.lucia, aR = E.reach(Lu, -1, -34, -190), aL = E.reach(Lu, 1, 14, -190);
        R.P.G.setAttribute('transform', `translate(${LX - 10 * LS},${LY - 225 * LS}) scale(0.24)`);
        R.P.setLid(lid); R.P.face.set(live(ta).sec, { t: ta });
        return { R: { sh: aR.sh, el: aR.el }, L: { sh: aL.sh, el: aL.el } };
      }
      // W: Caio asks
      function ask(G) {
        const R = shopRig(G);
        const words = S.words('c01');
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(300, 1300, 2.0 + tl * 0.05, 520, 820));
          R.clocks(ta, 'story');
          const tk = C.talk(words, ta);
          R.caio.set(Object.assign({ x: 260, y: 1840, scale: 1.45, turn: 0.45, look: [0.75, -0.45], blink: C.blinkAt(ta, 67), mouth: 'smile', browRaise: 0.5, browWorry: 0.35, tilt: -5 }, tk || {}));
          R.lucia.set({ x: LX, y: LY, scale: LS, turn: -0.35, look: [-0.7, 0.3], mouth: 'smile', arms: holdWatch(R, ta, 1) });
        };
      }
      // X: Lúcia answers
      function answer(G) {
        const R = shopRig(G);
        const words = S.words('l01');
        return (tl, ta) => {
          C.cam(R.Ls, E.aim(620, 1010, 2.0 + tl * 0.04, 540, 740));
          R.clocks(ta, 'story');
          const tk = C.talk(words, ta);
          const down = C.key([[0.0, 0], [0.3, 0], [1.1, 1], [2.0, 1], [2.5, 0]], tl, C.ease);
          const close = C.key([[3.0, 1], [3.4, 0]], tl, C.ease);
          R.lucia.set(Object.assign({ x: LX, y: LY, scale: LS, turn: C.lerp(-0.35, -0.1, down), look: [C.lerp(-0.7, -0.1, down), C.lerp(0.25, 0.9, down)], nod: 8 * down, blink: C.blinkAt(ta, 57), sleepy: 0.3 * down, mouth: 'smile',
            browWorry: 0.35, browRaise: 0.1, tilt: -4 + 3 * down, arms: holdWatch(R, ta, close) }, tk || {}));
          R.caio.set({ x: -900 });
        };
      }
      // Y + Z: another day in the praça; Caio stops too
      function epilogue(G) {
        const pigeons = E.PIGEONS.map(([x, y, s], i) => [x, y, s, i % 2 ? -1 : 1, 64.6 + i * 0.12]);
        const P = E.praca(G, { people: E.PRACA_PEOPLE(), pigeons, t0: E.STOP9 - 5 });
        const Ls = [[P.L.sky, 0.15], [P.L.far, 0.4], [P.L.tower, 0.8], [P.L.ground, 1], [P.L.people, 1], [P.L.fg, 1.05]];
        const caio = E.caio(P.L.fg);
        P.L.fg.insertBefore(caio.root, P.L.fg.firstChild);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          const crane = C.key([[3.9, 0], [7.0, 1]], tl, C.ease);
          const a = { x: 0, y: 40, zoom: 1.0 + tl * 0.015 }, b = E.aim(540, 680, 2.3, 540, 820);
          C.cam(Ls, { x: C.lerp(a.x, b.x, crane), y: C.lerp(a.y, b.y, crane), zoom: C.lerp(a.zoom, b.zoom, crane), fx: 540, fy: 960 });
          const w = K.world(ta, E.STOP9);
          P.tower.face.set(w.sec, { frozen: w.frozen, t: ta });
          P.update(ta, { stop: E.STOP9 });
          // Caio walks in, stops in the middle, closes his eyes and smiles
          const k = C.easeOut(C.clamp(tl / 1.3, 0, 1));
          const stand = C.key([[1.1, 0], [1.4, 1]], tl);
          const wlk = C.walk(tl * 1.6, 1 - stand);
          const eyes = C.key([[2.9, 0], [3.2, 1]], tl);
          const lookUp = C.key([[1.5, 0], [1.9, 1], [2.7, 1], [3.0, 0.2]], tl, C.ease);
          caio.set(Object.assign(wlk, { x: C.lerp(-160, 560, k), y: 2010, scale: 1.6, turn: C.lerp(0.45, 0, stand), look: [C.lerp(0.6, 0, stand), -0.9 * lookUp], tilt: -4 * lookUp, blink: C.blinkAt(ta, 68), mouth: eyes > 0.5 ? 'bigsmile' : 'smile', mouthOpen: 0.1, browRaise: 0.3 }));
          caio.shut(eyes > 0.5);
          fade.setAttribute('opacity', C.smooth((ta - (BLACK - 0.6)) / 0.6));
        };
      }
      // end card
      function card(G) {
        const cd = E.card(G, ['O RELÓGIO QUE', 'PARAVA ÀS TRÊS']);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          cd.f.set(H15 + tl, {});
          const k = C.easeOut(C.clamp((tl - 0.1) / 0.5, 0, 1));
          cd.t1.setAttribute('opacity', k); cd.t2.setAttribute('opacity', C.easeOut(C.clamp((tl - 0.3) / 0.5, 0, 1)));
          cd.f.G.setAttribute('transform', `translate(540,760) scale(${0.85 + 0.15 * k})`);
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.4) + C.smooth((ta - (window.TIMING.total - 0.5)) / 0.5));
        };
      }
      const run = C.shots(svg, [
        { t0: 55.13, t1: 56.75, build: ask },
        { t0: 56.75, t1: 60.4, build: answer },
        { t0: 60.4, t1: BLACK, build: epilogue },
        { t0: BLACK, t1: 999, build: card },
      ]);
      const fin = T.finish(svg, 'day');
      return tl => { run(tl + this.T0); fin.setAttribute('opacity', tl + this.T0 < BLACK ? 1 : 0.5); };
    },
  };
})();
