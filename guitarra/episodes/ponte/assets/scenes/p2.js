/* CENA 2 — o Pipoca foge pela ponte, a Bia, o Seu Tonico, a travessia (15.31 – 29.75 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP;
  const dogX = ta => C.clamp(-160 + (ta - 16.0) * 560, -160, 1690);
  S.p2 = {
    T0: 15.31, dur: 14.44,
    build(svg) {
      T.defs(svg);
      const dogOn = (D, ta, sc) => { const x = dogX(ta); D.set({ x, y: E.groundY(x), scale: sc, run: x < 1690 ? 1 : 0, phase: ta * 3.4, t: ta, mouth: 0.5, tongue: 1, rot: x > 300 && x < 1500 ? -Math.cos(Math.PI * (x - 260) / 1280) * 8 : 0 }); D.root.setAttribute('opacity', ta > 19.9 ? 0 : 1); };
      // C: Pipoca dashes onto the bridge
      function dogRun(G) {
        const W = E.river(G); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          const x = dogX(ta);
          W.cam(E.aim(C.clamp(x, -20, 1100), E.BANK - 60, 2.3, 540, 1200));
          W.update(ta); dogOn(D, ta, 0.5);
        };
      }
      // D: Bia runs to the bank, the dog is already far across
      function biaRuns(G) {
        const W = E.river(G); const D = R.dog(W.L.chars); const B = C.makeChar(W.L.chars, CAST.bia);
        return (tl, ta) => {
          const k = C.smooth(tl / 1.9), x = C.lerp(-620, 200, k);
          W.cam(E.aim(C.lerp(-340, 330, C.smooth(tl / 2.3)), E.BANK - 110, 1.9, 540, 1020));
          W.update(ta); dogOn(D, ta, 0.5);
          const w = C.walk(tl * 2.8, k < 1 ? 1.4 : 0);
          B.set(Object.assign(w, { x, y: E.BANK, scale: 0.42, turn: 0.45, lean: k < 1 ? 9 : 0, look: [0.8, 0], blink: C.blinkAt(ta, 21), mouth: 'open', mouthOpen: 0.4, browWorry: 0.6, wide: 0.3 }));
        };
      }
      // E: Bia shouts (b01)
      function shout(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia);
        const words = S.words('b01');
        return (tl, ta) => {
          W.cam(E.aim(200, E.BANK - 150, 3.8 + tl * 0.1, 520, 820));
          W.update(ta);
          const hy = E.headY(B), cup = C.smooth(tl / 0.25);
          const a = E.reach(B, 1, 26, hy + 44), b = E.reach(B, -1, -26, hy + 44);
          const tk = C.talk(words, ta) || { mouth: 'open', mouthOpen: 0.3 };
          B.set(Object.assign({ x: 200, y: E.BANK, scale: 0.42, turn: 0.35, look: [0.9, -0.1], blink: 0, browWorry: 0.8, browRaise: 0.4, wide: 0.4, lean: 6, bob: Math.sin(ta * 14) * 2,
            arms: { L: { sh: C.lerp(-8, a.sh, cup), el: C.lerp(-10, a.el, cup), hand: 0 }, R: { sh: C.lerp(8, b.sh, cup), el: C.lerp(10, b.el, cup), hand: 0 } } }, tk));
        };
      }
      // F: Seu Tonico on his porch (s01)
      function tonico(G) {
        const W = E.river(G); const To = C.makeChar(W.L.chars, CAST.tonico); const U = R.umbrella(W.L.chars, '#2b2d33');
        const words = S.words('s01');
        return (tl, ta) => {
          W.cam(E.aim(-10, E.BANK - 250, 3.0 + tl * 0.05, 540, 800));
          W.update(ta);
          const reach = C.smooth((tl - 0.6) / 0.4) * (1 - C.smooth((tl - 2.9) / 0.4));
          const tk = C.talk(words, ta) || { mouth: 'frown' };
          E.withUmb(To, U, Object.assign({ x: -40, y: E.BANK - 26, scale: 0.55, turn: 0.4, look: [0.8, 0], blink: C.blinkAt(ta, 31), browWorry: 0.7, browRaise: 0.3, tilt: -3,
            arms: { L: { sh: C.lerp(-8, -75, reach), el: C.lerp(-10, -15, reach), hand: 20 * reach } } }, tk), { side: -1, lx: 30, ly: 70, rot: 6 });
        };
      }
      // G: Bia decides (n05)
      function decide(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia);
        return (tl, ta) => {
          W.cam(E.aim(250, E.BANK - 150, 3.4 - tl * 0.5, 520, 820));
          W.update(ta);
          const go = C.smooth((tl - 0.9) / 0.4), step = C.smooth((tl - 1.15) / 0.7);
          const w = C.walk(tl * 2.2, step > 0 && step < 1 ? 1 : 0);
          B.set(Object.assign(w, { x: 200 + step * 120, y: E.groundY(200 + step * 120), scale: 0.42, turn: C.lerp(0.2, 0.45, go), look: [C.lerp(-0.6, 0.9, go), 0], nod: go * 8, blink: C.blinkAt(ta, 23), mouth: go > 0.5 ? 'flat' : 'frown', browWorry: 0.6 * (1 - go), squint: 0.3 * go, lean: 4 * go }));
        };
      }
      // H: wide, Bia crossing in the rain
      function cross(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia);
        return (tl, ta) => {
          const x = 330 + tl * 420;
          W.cam(E.aim(x, R.deckY(x) - 90, 1.7, 520, 1000));
          W.update(ta);
          const w = C.walk(tl * 2.4, 1.2);
          B.set(Object.assign(w, { x, y: E.groundY(x), scale: 0.42, turn: 0.45, lean: 7, look: [0.8, 0], blink: C.blinkAt(ta, 24), mouth: 'flat', browWorry: 0.4, tilt: -Math.cos(Math.PI * (x - 260) / 1280) * 5 }));
        };
      }
      const run = C.shots(svg, [
        { t0: 15.31, t1: 17.7, build: dogRun },
        { t0: 17.7, t1: 20.22, build: biaRuns },
        { t0: 20.22, t1: 21.96, build: shout },
        { t0: 21.96, t1: 25.69, build: tonico },
        { t0: 25.69, t1: 27.55, build: decide },
        { t0: 27.55, t1: 99, build: cross },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
