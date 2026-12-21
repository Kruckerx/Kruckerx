/* CENA 3 — ele sumiu; anos de sinal vazio; 15 anos depois, o infarto; o hospital (46.87 – 72.6 s) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g, R = C.Rain;
  S.c3 = {
    T0: 46.87, dur: 72.6 - 46.87,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR;
      // J: the light turns green — and the boy isn't there
      function gone(G) {
        const V = E.avenue(G);
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorge); J.shadow.setAttribute('opacity', 0);
        const cs = { x: 330, y: E.ROAD, s: 1.5 }; car.set(cs); const [wx, wy] = car.win(cs);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(wx + 200, wy + 100, 1.7, 540, 800), E.aim(wx + 60, wy + 20, 2.5, 540, 800), C.ease(C.clamp((ta - 49.6) / 1.6, 0, 1))));
          V.lt.set(ta < 48.5 ? 'red' : 'green');
          const look = ta > 49.4;
          J.set(Object.assign(E.headAt(J, wx - 6 + (look ? 12 : 0), wy - 8, 0.8), { turn: look ? 0.75 : 0.5, look: look ? [0.9, 0.3] : [0.6, 0.4], blink: C.blinkAt(ta, 21), mouth: look ? 'frown' : 'smile', browWorry: look ? 0.9 : 0, browRaise: look ? 0.3 : 0, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
        };
      }
      // K: the empty curb, day after day
      function empty(G) {
        const V = E.avenue(G);
        const day = S.text(G, 540, 640, '', 90, '#ffe27a');
        const steps = [[51.9, 'NO OUTRO DIA'], [52.9, '1 SEMANA'], [53.7, '1 MÊS'], [54.5, '1 ANO']];
        const leaves = [0, 1, 2].map(i => { const lf = g(V.L.front); el('path', O({ d: 'M 0 -14 Q 14 0 0 14 Q -14 0 0 -14 Z', fill: ['#c98a3a', '#e0a040', '#a8642a'][i], 'stroke-width': 2.5 }), lf); return lf; });
        return (tl, ta) => {
          V.cam(E.aim(760, 1300, 1.5, 540, 960));
          const cur = steps.filter(s => ta >= s[0]).pop();
          day.textContent = cur ? cur[1] : '';
          V.lt.set(['green', 'yellow', 'red'][Math.floor(ta * 1.6) % 3]);
          leaves.forEach((lf, i) => { const x = ((ta * (120 + i * 40) + i * 400) % 1400) - 200, y = 1500 + Math.sin(ta * 2 + i) * 30 - i * 40; lf.setAttribute('transform', `translate(${x},${y}) rotate(${ta * 200 + i * 60})`); });
        };
      }
      // L: night, rain — "life had swallowed that boy"
      function rain(G) {
        const V = E.avenue(G, { night: true });
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorge); J.shadow.setAttribute('opacity', 0);
        const cs = { x: 330, y: E.ROAD, s: 1.5 }; car.set(cs); const [wx, wy] = car.win(cs);
        const rn = R.rain(g(G), 90, 7);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(wx + 180, wy + 60, 1.8, 540, 790), E.aim(wx + 60, wy + 10, 2.6, 540, 790), C.ease(tl / 6)));
          V.lt.set('red'); rn(ta, 1);
          J.set(Object.assign(E.headAt(J, wx + 4, wy - 4, 0.8), { turn: 0.6, look: [0.8, 0.6], blink: C.blinkAt(ta, 22), sleepy: 0.3, mouth: 'frown', browWorry: 1, tilt: 6, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
        };
      }
      // M: fifteen years later — driving, then the heart attack
      function attack(G) {
        const V = E.avenue(G, { mood: 'day' });
        const car = E.taxi(V.L.cabin, V.L.car, {}, V.L.driver);
        const J = C.makeChar(car.seat, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const yr = S.text(G, 540, 330, '15 ANOS DEPOIS', 80, '#fbf6ea');
        const red = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#e63946', opacity: 0, style: 'mix-blend-mode:multiply' }, G);
        return (tl, ta) => {
          const hit = C.smooth((ta - 66.1) / 0.25);
          const v = 260 * (1 - hit * 0.9), x = -200 + Math.min(tl, 4.5) * 260 * (1 - 0) + Math.max(0, tl - 4.5) * 20;
          const cs = { x: Math.min(x, 1000), y: E.ROAD, s: 1.4, t: ta, move: hit < 0.5 }; car.set(cs); const [wx, wy] = car.win(cs);
          const sh = hit * C.shake(ta, 10, 3).x;
          V.cam(Object.assign(E.aim(wx + 60, wy + 60, 2.0, 540, 800), { rot: hit * Math.sin(ta * 30) * 0.6 }));
          V.lt.set('green');
          J.set(Object.assign(E.headAt(J, wx - 6 + sh * 0.3, wy - 8, 0.8), { turn: hit > 0.5 ? 0.2 : 0.5, look: hit > 0.5 ? [0, -0.3] : [0.8, 0], blink: C.blinkAt(ta, 23), mouth: hit > 0.5 ? 'scared' : 'neutral', wide: hit * 0.6, browWorry: hit, squint: hit * 0.4, tilt: hit * -10,
            arms: { L: { sh: 10, el: 20, hand: 0 }, R: hit > 0.3 ? { sh: -40, el: -110, hand: 0 } : { sh: 0, el: 0, hand: 0 } } }));
          red.setAttribute('opacity', hit * (0.25 + 0.15 * Math.sin(ta * 9)));
          yr.setAttribute('opacity', C.smooth((tl - 0.1) / 0.3) * (1 - C.smooth((tl - 2.6) / 0.4)));
        };
      }
      // N: waking up in hospital, a young doctor holding his hand
      function wake(G) {
        const V = E.hospital(G);
        const J = C.makeChar(V.L.chars, CAST.jorgeOld); J.shadow.setAttribute('opacity', 0);
        const D = C.makeChar(V.L.chars2, CAST.doutor);
        const fade = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#000', opacity: 1 }, G);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(560, 1180, 2.6, 540, 900), E.aim(700, 1150, 1.55, 540, 790), C.ease(C.clamp((ta - 68.8) / 2.2, 0, 1))));
          V.update(ta, { rate: 0.9, bpm: '76' });
          fade.setAttribute('opacity', 1 - C.smooth((tl - 0.1) / 0.9));
          const open = ta > 67.4;
          J.set(Object.assign(E.headAt(J, E.BED[0], E.BED[1], 0.84), { turn: 0.2, look: open ? [0.6, -0.1] : [0, 0], blink: open ? C.blinkAt(ta, 24) : 1, sleepy: open ? 0.35 : 1, mouth: 'flat', tilt: -6, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }));
          D.set({ x: 920, y: FY + 20, scale: 0.95, turn: -0.5, look: [-0.8, 0.3], blink: C.blinkAt(ta, 25), mouth: 'smile', browWorry: 0.3, arms: { L: { sh: 0, el: 0, hand: 0 }, R: E.reach(D, -1, (660 - 920) / 0.95, (1300 - FY - 20) / 0.95) } });
        };
      }
      const run = C.shots(svg, [
        { t0: 46.87, t1: 51.9, build: gone },
        { t0: 51.9, t1: 55.5, build: empty },
        { t0: 55.5, t1: 61.7, build: rain },
        { t0: 61.7, t1: 66.6, build: attack },
        { t0: 66.6, t1: 99, build: wake },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + this.T0);
    },
  };
})();
