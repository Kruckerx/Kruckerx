/* CENA 4 — "Marta… você veio." / a família / agora sou eu que ligo / cartela (80.9 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const SIT = { L: { hip: -84, knee: 84, foot: 0 }, R: { hip: -78, knee: 80, foot: 0 } };
  S.c4 = {
    T0: 80.9, dur: window.TIMING.total - 80.9,
    build(svg) {
      E.defs(svg);
      const BX = 330, SEAT = E.FLOOR + 25, AX = 560, AY = 1464;
      function room(G, two) {
        const Hs = E.hospital(G, 'room');
        const A = C.makeChar(Hs.L.chars, CAST.antonio); A.shadow.setAttribute('opacity', 0);
        const B = C.makeChar(Hs.L.chars, CAST.bia); const tr = E.tear(Hs.L.fx), ta2 = E.tear(Hs.L.fx);
        // Bia stands in front of the blanket
        Hs.L.front.appendChild(B.root);
        const wa = S.words('a03'), wb = S.words('b08');
        return (tl, ta) => {
          Hs.cam(two ? E.aim(450, 1190, 1.75 + tl * 0.02, 540, 840) : E.aim(AX, 1130, 2.6 + tl * 0.04, 540, 820)); Hs.update(ta);
          const open = C.smooth((ta - 81.0) / 0.5);
          const sa = Object.assign({ x: AX, y: AY, scale: 0.85, turn: -0.35, look: [-0.6, 0], blink: open < 1 ? 1 - open : C.blinkAt(ta, 41), sleepy: 0.5 * (1 - open) + 0.2, mouth: 'smile', browRaise: 0.4 * open, tilt: 8, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }, C.talk(wa, ta) || {});
          A.set(sa); ta2.set(A, sa, (ta - 82.6) / 3.2, -1);
          const sb = Object.assign({ x: 310, y: E.FLOOR + 40, scale: 0.86, turn: 0.35, look: [0.6, 0.15], blink: C.blinkAt(ta, 42), mouth: ta > 87.4 ? 'smile' : 'frown', browWorry: 0.8, lean: 6,
            arms: { L: E.reach(B, 1, (450 - 310) / 0.86, (1320 - E.FLOOR - 40) / 0.86), R: { sh: -10, el: -30, hand: 0 } } }, C.talk(wb, ta) || {});
          B.set(sb); tr.set(B, sb, (ta - 85.4) / 3.0, 1);
        };
      }
      const face = G => room(G, false), both = G => room(G, true);
      // L: weeks later — bolo de fubá at seu Antônio's, Lúcia too, the bird at the window
      function family(G) {
        const H = E.house(G); E.cake(H.L.back, 760, E.FLOOR - 300, 0.6);
        const Lu = C.makeChar(H.L.chars, CAST.lucia), A = C.makeChar(H.L.chars, CAST.antonio), B = C.makeChar(H.L.chars, CAST.bia);
        return (tl, ta) => {
          H.cam(E.mixCam(E.aim(470, 1180, 1.05, 540, 780), E.aim(470, 1210, 1.25, 540, 800), C.ease(tl / 6.7))); H.update(ta, { m: 0 });
          const laugh = Math.abs(Math.sin(ta * 3)) > 0.5;
          Lu.set({ x: 180, y: E.FLOOR, scale: 0.82, turn: 0.3, look: [0.5, 0], blink: C.blinkAt(ta, 43), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: 20, el: 60, hand: 0 }, R: { sh: -10, el: -20, hand: 0 } } });
          A.set({ x: 400, y: E.FLOOR, scale: 0.8, turn: 0.1, look: [0.3, 0], blink: C.blinkAt(ta, 44), mouth: laugh ? 'bigsmile' : 'smile', squint: 0.4, nod: laugh ? 4 : 0, arms: { L: { sh: -70, el: -40, hand: 0 }, R: { sh: 10, el: 20, hand: 0 } } });
          B.set({ x: 610, y: E.FLOOR, scale: 0.8, turn: -0.3, look: [-0.5, 0], blink: C.blinkAt(ta, 45), mouth: 'bigsmile', squint: 0.4, tilt: Math.sin(ta * 2) * 3, arms: { L: { sh: -20, el: -30, hand: 0 }, R: { sh: 70, el: 40, hand: 0 } } });
        };
      }
      // M1: today, seven o'clock — her flat is a home now; she picks up the phone
      function seven(G) {
        const V = E.apartment(G);
        const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(330, 900, 1.25, 540, 700), E.aim(BX + 40, SEAT - 330, 1.9, 540, 820), C.ease(tl / 3.0))); V.update(ta, { h: 19, m: 0, boxes: 0, photo: 1 });
          const up = C.smooth((tl - 1.2) / 0.6);
          B.set({ x: BX, y: SEAT, scale: 0.8, turn: 0.15, look: [-0.2, C.lerp(0.5, 0.2, up)], blink: C.blinkAt(ta, 46), mouth: 'bigsmile', squint: 0.35, legs: SIT,
            arms: { R: { sh: C.lerp(-12, -40, up), el: C.lerp(-45, -110, up), hand: -60 }, L: { sh: 12, el: 45, hand: 0 } } });
        };
      }
      function dial(G) {
        const P = E.phoneUI(G);
        return (tl, ta) => P.set({ t: ta, ring: false, s: 0.82 + tl * 0.03, rot: -2, time: '19:00', name: 'Seu Antônio ♥', sub: 'chamando...', buttons: 'out' });
      }
      // M3: split — seu Antônio answers, beaming / Bia smiling
      function answer(G) {
        const SP = E.split(G);
        const H = E.house(SP.top); const A = C.makeChar(H.L.chars, CAST.antonio); E.handPhone(A, 1, 'handset');
        const V = E.apartment(SP.bot); const B = C.makeChar(V.L.chars, CAST.bia); B.shadow.setAttribute('opacity', 0); E.handPhone(B, -1, 'cell');
        return (tl, ta) => {
          H.cam(E.aim(600, E.FLOOR - 330, 2.0 + tl * 0.02, 540, 470)); H.update(ta, { lift: null });
          V.cam(E.aim(BX + 20, SEAT - 330, 2.0 + tl * 0.02, 540, 1640)); V.update(ta, { h: 19, m: 0, boxes: 0, photo: 1 });
          const hi = ta > 101.3 && ta < 102.2;
          A.set({ x: 600, y: E.FLOOR, scale: 0.8, turn: -0.25, look: [-0.3, 0.1], blink: C.blinkAt(ta, 47), mouth: hi ? 'open' : 'bigsmile', mouthOpen: 0.6, squint: 0.4, browRaise: 0.7, tilt: 4, arms: { L: E.EAR(1), R: { sh: -60, el: -60, hand: 0 } } });
          B.set({ x: BX, y: SEAT, scale: 0.8, turn: 0.2, look: [0.3, -0.1], blink: C.blinkAt(ta, 48), mouth: 'bigsmile', squint: 0.5, tilt: -4, legs: SIT, arms: { R: E.EAR(-1), L: { sh: 12, el: 45, hand: 0 } } });
        };
      }
      function card(G) {
        const K = E.card(G, ['ELE LIGAVA', 'TODO DIA ÀS SETE']);
        K.ph.G.parentNode.setAttribute('transform', 'translate(540,1000) scale(1.7)');
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.cl.set(19, 0);
          const ring = tl > 0.6 && tl < 2.2 ? 1 : 0;
          K.ph.G.setAttribute('transform', `rotate(${ring * Math.sin(tl * 60) * 3})`);
          K.ph.hs.setAttribute('transform', `translate(0,${-ring * Math.abs(Math.sin(tl * 30)) * 8})`);
          K.ts.forEach((t, i) => { const k = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', k); t.setAttribute('transform', `translate(0,${(1 - k) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 80.9, t1: 84.9, build: face },
        { t0: 84.9, t1: 88.6, build: both },
        { t0: 88.6, t1: 95.3, build: family },
        { t0: 95.3, t1: 98.4, build: seven },
        { t0: 98.4, t1: 100.6, build: dial },
        { t0: 100.6, t1: window.TIMING.black, build: answer },
        { t0: window.TIMING.black, t1: 999, build: card },
      ]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
