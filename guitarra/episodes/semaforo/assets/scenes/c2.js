/* CENA 2 — "o que você quer ser?"; uma bala por dia; os livros velhos (25.58 – 46.87 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c2 = {
    T0: 25.58, dur: 46.87 - 25.58,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR;
      const talk = (id, ta) => C.talk(S.words(id), ta) || {};
      // shared: taxi at the light with Jorge in the window, Caio beside it
      function window_(G, o) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorge); J.shadow.setAttribute('opacity', 0);
        const K = C.makeChar(V.L.chars, CAST.caio);
        const cs = { x: 330, y: E.ROAD, s: 1.5 };
        car.set(cs); const [wx, wy] = car.win(cs);
        return { V, car, J, K, cs, wx, wy };
      }
      // F: he rolls the window down and asks
      function ask(G) {
        const W = window_(G); const { V, J, K, wx, wy } = W;
        E.inHand(K, -1, 'nb', 1.0); E.inHand(K, 1, 'box', 1.0);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(wx + 120, wy + 60, 2.0, 540, 770), E.aim(wx + 140, wy + 80, 2.4, 540, 770), C.ease(tl / 4.5)));
          V.lt.set('red');
          const asking = ta > 27.6;
          J.set(Object.assign(E.headAt(J, wx - 6 + (asking ? 14 : 0), wy - 8, 0.8), { turn: asking ? 0.7 : 0.5, look: [0.8, 0.5], blink: C.blinkAt(ta, 11), mouth: asking ? (Math.sin(ta * 16) > 0 ? 'open' : 'smile') : 'smile', mouthOpen: 0.4, browRaise: asking ? 0.6 : 0.2, tilt: asking ? 6 : 0,
            arms: { L: { sh: -10, el: -20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: wx + 250, y: FY - 70, scale: 0.92, turn: -0.4, look: asking ? [-0.6, -0.6] : [0.1, 0.6], blink: C.blinkAt(ta, 12), mouth: asking ? 'O' : 'neutral', browRaise: asking ? 0.7 : 0,
            arms: { L: { sh: 30, el: 95, hand: -20 }, R: { sh: -20, el: -70, hand: 0 } } });
        };
      }
      // G: "Médico, tio. Pra cuidar da minha vó."
      function dream(G) {
        const W = window_(G); const { V, J, K, wx, wy } = W;
        E.inHand(K, -1, 'nb', 1.0); E.inHand(K, 1, 'box', 1.0);
        const BX = 300, BY = 430, bub = g(G);
        el('circle', O({ cx: BX, cy: BY, r: 190, fill: '#f6d5a8', 'stroke-width': 6 }), bub);
        el('circle', O({ cx: BX + 150, cy: BY + 230, r: 30, fill: '#fbf6ea', 'stroke-width': 5 }), bub); el('circle', O({ cx: BX + 200, cy: BY + 300, r: 18, fill: '#fbf6ea', 'stroke-width': 4 }), bub);
        const cid = C.uid('bb'); const cp = el('clipPath', { id: cid }, bub); el('circle', { cx: BX, cy: BY, r: 186 }, cp);
        const inner = g(bub, { 'clip-path': `url(#${cid})` }); const Vo = C.makeChar(inner, CAST.vo);
        Vo.set({ x: BX, y: BY + 470, scale: 1.0, mouth: 'bigsmile', squint: 0.5, look: [0.2, 0], arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: -10, el: -20, hand: 0 } } });
        el('circle', { cx: BX, cy: BY, r: 190, fill: 'none', stroke: C.OUT, 'stroke-width': 7 }, bub);
        el('path', O({ d: 'M 0 12 q -30 -30 -15 -45 q 15 -12 15 8 q 0 -20 15 -8 q 15 15 -15 45 z', fill: '#e63946', 'stroke-width': 3, transform: `translate(${BX + 150},${BY + 150}) scale(1.6)` }), bub);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(wx + 250, 1110, 2.3, 540, 640), E.aim(wx + 250, 1110, 2.6, 540, 650), C.ease(tl / 3.9)));
          V.lt.set('red');
          J.set(Object.assign(E.headAt(J, wx + 8, wy - 8, 0.8), { turn: 0.7, look: [0.8, 0.5], blink: C.blinkAt(ta, 13), mouth: 'smile', browRaise: 0.5, arms: { L: { sh: -10, el: -20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          const proud = ta > 30.15;
          K.set(Object.assign({ x: wx + 250, y: FY - 70, scale: 0.92, turn: -0.25, look: [-0.4, -0.5], blink: C.blinkAt(ta, 14), mouth: 'bigsmile', squint: 0.25, browRaise: 0.4, tilt: proud ? -4 : 0,
            arms: { L: { sh: 30, el: 95, hand: -20 }, R: { sh: -20, el: -70, hand: 0 } } }, talk('m01', ta)));
          const b = C.easeOut(C.clamp((ta - 31.3) / 0.35, 0, 1));
          G.appendChild(bub); bub.setAttribute('opacity', b); bub.setAttribute('transform', `translate(${BX},${BY}) scale(${0.6 + 0.4 * b}) translate(${-BX},${-BY})`);
        };
      }
      let R;
      // H: one candy a day
      function daily(G) {
        const W = window_(G); const { V, J, K, wx, wy } = W;
        E.inHand(K, 1, 'box', 1.0);
        const coin = E.inHand(J, 1, 'coin', 1.0), cdy = E.inHand(J, 1, 'candy', 0.9), coinK = E.inHand(K, -1, 'coin', 1.0), cdyK = E.inHand(K, -1, 'candy', 0.9);
        const days = ['SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];
        const day = S.text(G, 540, 300, '', 84, '#ffe27a');
        return (tl, ta) => {
          V.cam(E.aim(wx + 140, wy + 90, 2.0, 540, 780));
          const laugh = ta < 35.4;
          // a cycle per day (from 35.4): give coin, get candy
          const c = Math.max(0, (ta - 35.4) / 0.5), i = Math.floor(c), ph = c - i;
          V.lt.set(laugh ? 'red' : (i % 2 ? 'red' : 'yellow'));
          day.textContent = laugh ? '' : days[Math.min(i, days.length - 1)];
          day.setAttribute('transform', `translate(540,300) scale(${1 + (ph < 0.2 ? (0.2 - ph) * 0.8 : 0)}) translate(-540,-300)`);
          const reach = laugh ? 0 : C.smooth(ph / 0.35) * (1 - C.smooth((ph - 0.75) / 0.25));
          const swap = !laugh && ph > 0.45;
          coin.show(!laugh && !swap ? 1 : 0); cdy.show(swap ? 1 : 0); coinK.show(swap ? 1 : 0); cdyK.show(!laugh && !swap ? 1 : 0);
          const H = E.headAt(J, wx - 6, wy - 8 + (laugh ? Math.sin(ta * 22) * 3 : 0), 0.8), kx = wx + 240, ky = FY - 70;
          const mt = E.meet(J, H, K, kx, ky, 0.92, E.meetPt(wx, wy), reach, reach);
          J.set(Object.assign(H, { turn: 0.55, look: [0.8, 0.5], blink: C.blinkAt(ta, 15), mouth: laugh ? 'bigsmile' : 'smile', squint: laugh ? 0.7 : 0.2, tilt: laugh ? -8 : 0, arms: { L: mt.j, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: kx, y: ky, scale: 0.92, turn: -0.4, look: [-0.6, -0.6], blink: C.blinkAt(ta, 16), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: 20, el: 70, hand: 0 }, R: mt.k } });
        };
      }
      // I: old books through the window, then a pile that grows on the curb
      function books(G) {
        const W = window_(G); const { V, J, K, wx, wy } = W;
        const bk = E.inHand(J, 1, 'book', 1.0), bkK = E.inHand(K, -1, 'book', 1.0);
        return (tl, ta) => {
          V.cam(E.aim(wx + 140, wy + 90, 2.0, 540, 780));
          V.lt.set('red');
          const reach = C.smooth((ta - 39.6) / 0.5), took = ta > 40.5;
          bk.show(took ? 0 : reach > 0.05 ? 1 : 0); bkK.show(took ? 1 : 0);
          const H = E.headAt(J, wx - 6, wy - 8, 0.8), kx = wx + 240, ky = FY - 70;
          const mt = E.meet(J, H, K, kx, ky, 0.92, E.meetPt(wx, wy), took ? 1 - C.smooth((ta - 40.5) / 0.4) : reach, took ? 0 : reach);
          J.set(Object.assign(H, { turn: 0.55, look: [0.8, 0.5], blink: C.blinkAt(ta, 17), mouth: 'smile', browRaise: 0.4, arms: { L: mt.j, R: { sh: 0, el: 0, hand: 0 } } }));
          K.set({ x: kx, y: ky, scale: 0.92, turn: -0.4, look: took ? [0.2, 0.6] : [-0.6, -0.6], blink: C.blinkAt(ta, 18), mouth: took ? 'wow' : 'O', wide: took ? 0.3 : 0, browRaise: 0.8,
            arms: { L: { sh: 20, el: 70, hand: 0 }, R: took ? { sh: -30, el: -100, hand: 30 } : mt.k } });
        };
      }
      function reading(G) {
        const V = E.avenue(G);
        const K = C.makeChar(V.L.chars, CAST.caio); K.shadow.setAttribute('opacity', 0);
        const bk = E.inHand(K, 1, 'nbOpen', 1.0); const st = E.stack(V.L.chars, 600, 1590, 7, 0.9);
        V.L.chars.insertBefore(st.G, K.root);
        const box = E.candyBox(V.L.chars, 1.0); box.setAttribute('transform', 'translate(930,1585)');
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(720, 1310, 1.7, 540, 920), E.aim(740, 1300, 2.0, 540, 780), C.ease(tl / 5)));
          const n = Math.min(7, Math.floor((ta - 41.3) / 0.55) + 1);
          V.lt.set(n % 2 ? 'green' : 'red');
          st.set(n);
          const done = ta > 45.0;
          K.set({ x: 780, y: FY + 40, scale: 0.9, legs: E.SEAT, turn: 0.45, look: done ? [-0.3, -0.2] : [0.2, 0.7], blink: C.blinkAt(ta, 19), mouth: done ? 'bigsmile' : 'neutral', squint: done ? 0.3 : 0.2,
            arms: { L: { sh: 30, el: 95, hand: -20 }, R: { sh: -30, el: -95 + (done ? 0 : Math.sin(ta * 5) * 10), hand: 0 } } });
        };
      }
      const run = C.shots(svg, [
        { t0: 25.58, t1: 30.1, build: ask },
        { t0: 30.1, t1: 33.95, build: dream },
        { t0: 33.95, t1: 38.4, build: daily },
        { t0: 38.4, t1: 41.2, build: books },
        { t0: 41.2, t1: 99, build: reading },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + this.T0);
    },
  };
})();
