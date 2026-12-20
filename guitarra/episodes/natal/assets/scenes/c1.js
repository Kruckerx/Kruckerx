/* CENA 1 — seu Tião e o Pipoca, o tombo no gelo, o Pipoca pega a bolsa (0 – 21.358 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FALL = 8.73, SC = 0.58;
  const tx = ta => -700 + Math.min(ta, FALL) * 110;   // seu Tião walking along the street
  const SIT_X = tx(FALL) - 30;
  S.c1 = {
    T0: 0, dur: 21.358,
    build(svg) {
      E.defs(svg);
      const bagOn = (Ti, bag, x, y, s) => bag.setAttribute('transform', `translate(${x + 78 * s},${y - 150 * s}) scale(${s * 0.9})`);
      // A + B: walking the round, then the slip
      function walk(G, mode) {
        const V = E.street(G);
        const wrap = g(V.L.chars), Ti = C.makeChar(wrap, CAST.tiao), bag = E.mailbag(wrap);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const envs = [0, 1, 2].map(() => E.envelope(V.L.chars));
        const puff = g(V.L.fg); const pr = C.rng(3); const puffs = [];
        for (let i = 0; i < 10; i++) puffs.push({ e: el('circle', O({ r: 20 + pr() * 20, fill: '#f6f9fc', 'stroke-width': 2.5 }), puff), a: Math.PI * (0.1 + pr() * 0.8), sp: 80 + pr() * 120 });
        return (tl, ta) => {
          const x = tx(ta);
          if (mode === 'a') V.cam(E.mixCam(E.aim(-400, 1300, 0.8, 540, 1420), E.aim(x + 120, 1290, 1.65, 540, 1000), C.ease(ta / 3.2)));
          else V.cam(E.aim(Math.min(x, SIT_X + 60) + 80 - 160 * C.smooth((ta - FALL) / 0.6), 1300, 1.6, 540, 1000));
          V.update(ta, { night: 0.25, snow: 0.35 });
          const walking = ta < FALL ? 1 : 0;
          const w = C.walk(ta * 1.6, walking);
          const fk = C.clamp((ta - FALL) / 0.45, 0, 1), fall = fk * fk;
          const ang = -84 * fall;
          wrap.setAttribute('transform', `translate(${x},${E.FY}) rotate(${ang}) translate(${-x},${-E.FY}) translate(${-40 * fall},${-20 * Math.sin(fk * Math.PI) + 30 * fall})`);
          const ouch = ta > FALL;
          Ti.set(Object.assign({}, w, { x, y: E.FY, scale: SC, turn: ouch ? 0.1 : 0.4, look: ouch ? [0, -0.6] : [0.7, 0.1], blink: C.blinkAt(ta, 3), mouth: ouch ? 'scared' : (ta > 4.4 && ta < 5.8 ? 'bigsmile' : 'smile'), mouthOpen: 0.6, wide: ouch ? 0.8 : 0, browWorry: ouch ? 0.9 : 0, browRaise: ouch ? 0 : 0.3,
            arms: ouch ? { L: { sh: -150, el: -30, hand: 0 }, R: { sh: 150, el: 30, hand: 0 } } : Object.assign({}, w.arms, { L: { sh: -20, el: -60, hand: 0 } }) }));
          bagOn(Ti, bag, x, E.FY, SC);
          bag.setAttribute('opacity', ta < FALL + 0.2 ? 1 : 0);
          // letters fly out of the bag
          envs.forEach((e, i) => {
            const k = C.clamp((ta - FALL - 0.1) / 0.8, 0, 1);
            const ex = x + 50 + (i - 1) * 140 * k + 40 * k, ey = E.FY - 120 - Math.sin(k * Math.PI) * (180 + i * 40) + k * 100;
            e.setAttribute('transform', `translate(${ex},${ey}) rotate(${k * (200 + i * 90)}) scale(${0.8 * (ta > FALL + 0.1 ? 1 : 0)})`);
          });
          // the dog
          const dx = mode === 'a' || ta < FALL + 0.4 ? x + 140 : C.lerp(x + 140, x - 120, C.smooth((ta - FALL - 0.5) / 0.6));
          const dRun = ta < FALL ? 1 : (ta > FALL + 0.5 && ta < FALL + 1.1 ? 1 : 0);
          const hop = ta > 4.5 && ta < 5.3 ? Math.abs(Math.sin((ta - 4.5) * 8)) * 40 : 0;
          D.set({ x: dx, y: E.FY + 10 - hop, scale: 0.42, flip: ta > FALL + 0.4 && ta < FALL + 1.1, run: dRun, phase: ta * 2.6, t: ta, wag: ta < FALL, mouth: ta > 4.5 && ta < 5.4 ? 0.6 : 0.3, tongue: ta < FALL, earUp: ta > FALL ? 1 : 0, blink: C.blinkAt(ta, 4) > 0.5 ? 1 : 0 });
          // snow puff on impact
          const pk = C.clamp((ta - FALL - 0.4) / 0.7, 0, 1);
          puffs.forEach(p => { p.e.setAttribute('cx', x - 120 + Math.cos(p.a) * p.sp * pk * 1.5); p.e.setAttribute('cy', E.FY - Math.sin(p.a) * p.sp * pk); p.e.setAttribute('opacity', pk > 0 ? 1 - pk : 0); });
        };
      }
      // C: sitting in the snow — "Ai, ai! E agora?"
      function lament(G) {
        const V = E.street(G);
        const Ti = C.makeChar(V.L.chars, CAST.tiao), bag = E.mailbag(V.L.chars);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        el('path', O({ d: `M ${SIT_X - 300} ${E.FY + 260} Q ${SIT_X - 220} ${E.FY + 20} ${SIT_X} ${E.FY + 40} Q ${SIT_X + 220} ${E.FY + 10} ${SIT_X + 320} ${E.FY + 260} Z`, fill: '#f6f9fc', 'stroke-width': 3.5 }), V.L.fg);
        return (tl, ta) => {
          V.cam(E.aim(SIT_X + 20, 1330, 2.15 + tl * 0.03, 540, 960));
          V.update(ta, { night: 0.3, snow: 0.4 });
          const tk = C.talk(S.words('t01'), ta);
          const head = ta > 11.7 && ta < 12.4, spread = ta > 12.4;
          Ti.set(Object.assign({ x: SIT_X, y: E.FY + 115, scale: SC, turn: 0.1, look: [0.4, -0.2], blink: C.blinkAt(ta, 5), mouth: 'frown', browWorry: 0.9, tilt: head ? -8 : 4,
            arms: head ? { R: { sh: 160, el: 120, hand: 0 }, L: { sh: -40, el: -60, hand: 0 } } : spread ? { L: { sh: -100, el: -20, hand: 0 }, R: { sh: 100, el: 20, hand: 0 } } : { L: { sh: -30, el: -60, hand: 0 }, R: { sh: 30, el: 60, hand: 0 } } }, tk || {}));
          bag.setAttribute('transform', `translate(${SIT_X + 190},${E.FY - 10}) scale(0.7)`);
          D.set({ x: SIT_X - 170, y: E.FY + 10, scale: 0.44, run: 0, t: ta, tilt: -12 + Math.sin(ta * 2) * 4, earUp: 0.6, tailDown: 0.6, blink: C.blinkAt(ta, 6) > 0.5 ? 1 : 0 });
        };
      }
      // D: Pipoca looks at the bag… grabs it… and runs
      function grab(G) {
        const V = E.street(G);
        const bag = E.mailbag(V.L.chars);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        const BX = SIT_X + 190;
        return (tl, ta) => {
          const run = C.clamp((ta - 18.6) / 1.2, 0, 1);
          const dx = C.lerp(BX - 230, BX - 150, C.smooth((ta - 16.9) / 0.4)) + run * run * 1400;
          V.cam(E.aim(BX - 60 + Math.max(0, run - 0.25) * 300, E.FY - 70, 3.1 - tl * 0.05, 540, 1000));
          V.update(ta, { night: 0.32, snow: 0.4 });
          const look = C.smooth((ta - 15.8) / 0.3), grabK = C.smooth((ta - 17.3) / 0.25), lift = C.smooth((ta - 17.7) / 0.3);
          bag.setAttribute('transform', `translate(${BX},${E.FY - 10}) scale(0.7)`);
          bag.setAttribute('opacity', grabK > 0.5 ? 0 : 1);
          D.set({ x: dx, y: E.FY + 10, scale: 0.6, run: ta > 18.6 ? 1 : 0, phase: ta * 3, t: ta, tilt: ta < 17.2 ? look * 22 : C.lerp(30, -6, lift), earUp: look * 0.8 * (1 - grabK), wag: lift > 0.5, bag: grabK > 0.5 ? 1 : 0, blink: C.blinkAt(ta, 7) > 0.5 ? 1 : 0 });
        };
      }
      // E: "Pipoca, volta aqui!"
      function callBack(G) {
        const V = E.street(G);
        const Ti = C.makeChar(V.L.chars, CAST.tiao);
        const D = R.dog(V.L.chars, { collar: '#c0392b' });
        el('path', O({ d: `M ${SIT_X - 300} ${E.FY + 260} Q ${SIT_X - 220} ${E.FY + 20} ${SIT_X} ${E.FY + 40} Q ${SIT_X + 220} ${E.FY + 10} ${SIT_X + 320} ${E.FY + 260} Z`, fill: '#f6f9fc', 'stroke-width': 3.5 }), V.L.fg);
        return (tl, ta) => {
          V.cam(E.aim(SIT_X + 120, 1300, 1.3, 330, 1000));
          V.update(ta, { night: 0.35, snow: 0.4 });
          const tk = C.talk(S.words('t02'), ta);
          const a = E.reach(Ti, 1, 200, Ti.dims.shY - 120);
          Ti.set(Object.assign({ x: SIT_X, y: E.FY + 115, scale: SC, turn: 0.4, look: [0.9, -0.2], blink: C.blinkAt(ta, 8), mouth: 'open', mouthOpen: 0.6, browWorry: 0.6, browRaise: 0.5, lean: 4,
            arms: { L: { sh: a.sh, el: a.el, hand: 0 }, R: { sh: 30, el: 60, hand: 0 } } }, tk || {}));
          D.set({ x: SIT_X + 600 + (ta - 19.88) * 380, y: E.FY + 10, scale: 0.4, run: 1, phase: ta * 3, t: ta, wag: true, bag: 1 });
        };
      }
      const run = C.shots(svg, [
        { t0: 0, t1: 6.621, build: G => walk(G, 'a') },
        { t0: 6.621, t1: 11.175, build: G => walk(G, 'b') },
        { t0: 11.175, t1: 14.518, build: lament },
        { t0: 14.518, t1: 19.884, build: grab },
        { t0: 19.884, t1: 99, build: callBack },
      ]);
      T.finish(svg, 'dusk');
      return tl => run(tl + this.T0);
    },
  };
})();
