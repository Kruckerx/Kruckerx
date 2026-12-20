/* CENA 4 — a promessa; o envelope; o menino de chinelo; cartela (65.6 – fim) */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  S.c4 = {
    T0: 65.6, dur: window.TIMING.total - 65.6,
    build(svg) {
      E.defs(svg);
      const FY = E.FLOOR, JS = 0.82, RX = 320, RY = 1474;
      const talk = (id, ta) => C.talk(S.words(id), ta) || {};
      // O: he tells the story
      function tell(G) {
        const V = E.house(G);
        const Ra = C.makeChar(V.L.chars, CAST.raimundo), J = C.makeChar(V.L.chars, CAST.julia); Ra.shadow.setAttribute('opacity', 0);
        V.L.front.appendChild(J.root);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(470, 1170, 1.9, 540, 820), E.aim(430, 1160, 2.3, 540, 820), C.ease(tl / 9))); V.update(ta);
          Ra.set(Object.assign({ x: RX, y: RY, scale: 0.84, turn: 0.35, look: [0.6, -0.1], blink: C.blinkAt(ta, 31), sleepy: 0.35, mouth: 'smile', browWorry: 0.4, tilt: -8, arms: { L: { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }, talk('r01', ta)));
          J.set({ x: 640, y: FY + 60, scale: 0.86, turn: -0.4, look: [-0.7, -0.1], blink: C.blinkAt(ta, 32), mouth: 'neutral', browWorry: 0.8, arms: { L: { sh: 10, el: 20, hand: 0 }, R: E.reach(J, -1, (540 - 640) / 0.86, (1450 - FY - 60) / 0.86) } });
        };
      }
      // P: flashback — 2006… no, long before: a hungry boy and dona Rosa
      function past(G) {
        const V = E.restaurant(G, { tables: [[420, 320]], sepia: true });
        const K = C.makeChar(V.L.chars, CAST.raimundoKid), Ro = C.makeChar(V.L.chars, CAST.rosa); K.shadow.setAttribute('opacity', 0);
        const pl = E.plate(V.L.front, 420, FY - 220, 0.9);
        const yr = S.text(G, 540, 260, 'HÁ 70 ANOS', 70, '#fbf1d6');
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(520, 1200, 1.7, 540, 820), E.aim(500, 1220, 2.2, 540, 840), C.ease(tl / 7))); V.update(ta, { env: 0 });
          const served = ta > 75.3, pat = ta > 77.8;
          pl.setAttribute('opacity', C.smooth((ta - 75.3) / 0.25));
          K.set({ x: 420, y: FY - 60, scale: 0.84, legs: E.SEAT, turn: served ? 0.3 : 0, look: served ? [0.5, -0.5] : [0, 0.6], blink: C.blinkAt(ta, 33), mouth: served ? 'bigsmile' : 'frown', browWorry: served ? 0 : 1, wide: served ? 0.3 : 0, arms: { L: { sh: 20, el: 60, hand: 0 }, R: { sh: -20, el: -60, hand: 0 } } });
          Ro.set(Object.assign({ x: 680, y: FY + 20, scale: 0.84, turn: -0.4, look: [-0.6, 0.3], blink: C.blinkAt(ta, 34), mouth: 'bigsmile', squint: 0.3, tilt: 4,
            arms: { L: { sh: 10, el: 20, hand: 0 }, R: pat ? E.reach(Ro, -1, (450 - 680) / 0.84, (FY - 60 - 380 * 0.84 - FY - 20) / 0.84) : served ? { sh: 10, el: 20, hand: 0 } : E.reach(Ro, -1, (480 - 680) / 0.84, -280) } }, ta > 77.9 && ta < 81.0 ? { mouth: Math.sin(ta * 18) > 0 ? 'open' : 'smile', mouthOpen: 0.5 } : {}));
          yr.setAttribute('opacity', C.smooth((tl - 0.2) / 0.4) * (1 - C.smooth((tl - 2.6) / 0.4)));
        };
      }
      // Q: "Leva o envelope pra mim?"
      function give(G) {
        const V = E.house(G);
        const Ra = C.makeChar(V.L.chars, CAST.raimundo), J = C.makeChar(V.L.chars, CAST.julia); Ra.shadow.setAttribute('opacity', 0);
        V.L.front.appendChild(J.root); V.L.front.appendChild(Ra.root.parentNode === V.L.chars ? g(V.L.front) : g(V.L.front));
        const envR = E.inHand(Ra, 1, 'envelope', 1.0), envJ = E.inHand(J, -1, 'envelope', 1.0);
        const tr = E.tear(V.L.fx), tr2 = E.tear(V.L.fx);
        return (tl, ta) => {
          V.cam(E.aim(470, 1170, 2.2 + tl * 0.02, 540, 820)); V.update(ta, { env: 0 });
          const hold = C.smooth((ta - 88.6) / 0.6), took = ta > 90.4;
          envR.show(took ? 0 : hold); envJ.show(took ? 1 : 0);
          const sr = Object.assign({ x: RX, y: RY, scale: 0.84, turn: 0.35, look: [0.6, -0.1], blink: C.blinkAt(ta, 35), sleepy: 0.35, mouth: 'smile', browWorry: 0.7, tilt: -8,
            arms: { L: hold > 0 && !took ? { sh: C.lerp(0, -70, hold), el: C.lerp(0, -10, hold), hand: 0 } : { sh: 0, el: 0, hand: 0 }, R: { sh: 0, el: 0, hand: 0 } } }, talk('r02', ta));
          Ra.set(sr); tr2.set(Ra, sr, (ta - 85.6) / 3.2, 1);
          const sj = { x: 640, y: FY + 60, scale: 0.86, turn: -0.4, look: [-0.7, -0.1], blink: C.blinkAt(ta, 36), mouth: took ? 'smile' : 'frown', browWorry: 1, arms: { L: { sh: 10, el: 20, hand: 0 }, R: took ? { sh: -30, el: -100, hand: 0 } : hold > 0.5 ? E.reach(J, -1, (470 - 640) / 0.86, -330) : { sh: -10, el: -30, hand: 0 } } };
          J.set(sj); tr.set(J, sj, (ta - 89.4) / 2.6, -1);
        };
      }
      // R: a boy comes in alone, in flip-flops
      function boy(G) {
        const V = E.restaurant(G, {});
        const K = C.makeChar(V.L.chars, CAST.menino), J = C.makeChar(V.L.chars, CAST.julia);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(700, 1180, 1.25, 540, 820), E.aim(1000, 1180, 1.7, 540, 820), C.ease((ta - 96.5) / 2.0))); V.update(ta, { env: 0 });
          const k = C.clamp((ta - 92.4) / 4.6, 0, 1), x = C.lerp(-100, 1050, C.smooth(k));
          K.set(Object.assign({}, C.walk(ta * 1.6, k < 1 ? 0.8 : 0), { x, y: FY + 40, scale: 0.84, turn: k < 1 ? 0.5 : 0.1, look: k < 1 ? [0.4, 0] : [0.3, -0.9], blink: C.blinkAt(ta, 37), mouth: 'flat', browWorry: 0.8, tilt: k >= 1 ? -4 : 0,
            arms: k >= 1 ? { L: { sh: 12, el: 45, hand: 0 }, R: { sh: -12, el: -45, hand: 0 } } : undefined }));
          J.set({ x: 700, y: FY + 10, scale: JS, turn: 0.3, look: [C.clamp((x - 700) / 300, -1, 1) * 0.8, 0], blink: C.blinkAt(ta, 38), mouth: ta > 99.8 ? 'smile' : 'neutral', browRaise: 0.4, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: -10, el: -20, hand: 0 } } });
        };
      }
      // S: "Moça… quem pagou?"
      function ask(G) {
        const V = E.restaurant(G, { tables: [[540, 320]] });
        const K = C.makeChar(V.L.chars, CAST.menino); K.shadow.setAttribute('opacity', 0);
        E.plate(V.L.front, 540, FY - 222, 0.9);
        return (tl, ta) => {
          V.cam(E.aim(540, FY - 60 - 395 * 0.84, 2.8 + tl * 0.05, 540, 820)); V.update(ta, { env: 0 });
          K.set(Object.assign({ x: 540, y: FY - 60, scale: 0.84, legs: E.SEAT, turn: 0.25, look: [0.6, -0.5], blink: C.blinkAt(ta, 39), mouth: 'smile', browRaise: 0.8, wide: 0.3, arms: { L: { sh: 30, el: 70, hand: 0 }, R: { sh: -30, el: -70, hand: 0 } } }, talk('k01', ta)));
        };
      }
      // T: Júlia just smiles — finger on her lips
      function smile(G) {
        const V = E.restaurant(G, {});
        const J = C.makeChar(V.L.chars, CAST.julia);
        return (tl, ta) => {
          V.cam(E.aim(560, FY + 20 - 402 * JS, 2.8, 540, 820)); V.update(ta, { env: 0 });
          const sh = C.smooth((ta - 106.9) / 0.4);
          J.set({ x: 560, y: FY + 20, scale: JS, turn: -0.2, look: [-0.4, 0.3], blink: C.blinkAt(ta, 40), mouth: 'bigsmile', squint: 0.5, tilt: -5, arms: { L: { sh: 10, el: 20, hand: 0 }, R: { sh: C.lerp(-10, -20, sh), el: C.lerp(-20, -140, sh), hand: 0 } } });
        };
      }
      // U: every friday, the envelope is still on the counter
      function still(G) {
        const V = E.restaurant(G, {});
        return (tl, ta) => { V.cam(E.aim(E.ENV[0], E.ENV[1] - 20, 3.2 - tl * 0.12, 540, 760)); V.update(ta, { glow: 0.5 + 0.3 * C.smooth(tl / 1.5) }); };
      }
      // V: one day, that boy will leave his own — seu Raimundo is back at the square
      function future(G) {
        const V = E.square(G);
        const Ra = C.makeChar(V.L.chars, CAST.raimundo), K = C.makeChar(V.L.chars, CAST.menino); Ra.shadow.setAttribute('opacity', 0);
        E.inHand(K, 1, 'envelope', 1.0);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(830, E.GY - 280, 1.7, 540, 820), E.aim(850, E.GY - 280, 2.0, 540, 820), C.ease(tl / 4.6)));
          Ra.set({ x: 890, y: E.GY + 10, scale: 0.84, legs: E.SEAT, turn: -0.3, look: [-0.5, 0.2], blink: C.blinkAt(ta, 41), mouth: 'bigsmile', squint: 0.5, arms: { L: { sh: 30, el: 60, hand: 0 }, R: ta > 113.2 ? { sh: -20, el: -40, hand: 0 } : { sh: -30, el: -60, hand: 0 } } });
          K.set({ x: 690, y: E.GY + 20, scale: 0.84, turn: 0.4, look: [0.6, -0.4], blink: C.blinkAt(ta, 42), mouth: 'bigsmile', squint: 0.3, arms: { L: { sh: -60, el: -60, hand: 0 }, R: { sh: 10, el: 20, hand: 0 } } });
        };
      }
      function card(G) {
        const K = E.card(G, ['O ALMOÇO PAGO', 'DE TODA SEXTA']);
        const fade = C.overlay(G, '#000');
        return (tl) => {
          K.env.setAttribute('transform', `translate(${560 + Math.sin(tl * 2) * 6},${600 - C.easeOut(C.clamp(tl / 0.6, 0, 1)) * 60}) rotate(-8)`);
          K.ts.forEach((t, i) => { const k = C.easeOut(C.clamp((tl - 0.3 - i * 0.2) / 0.5, 0, 1)); t.setAttribute('opacity', k); t.setAttribute('transform', `translate(0,${(1 - k) * 40})`); });
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 65.6, t1: 74.6, build: tell },
        { t0: 74.6, t1: 81.9, build: past },
        { t0: 81.9, t1: 92.2, build: give },
        { t0: 92.2, t1: 102.5, build: boy },
        { t0: 102.5, t1: 106.1, build: ask },
        { t0: 106.1, t1: 108.9, build: smile },
        { t0: 108.9, t1: 111.25, build: still },
        { t0: 111.25, t1: window.TIMING.black, build: future },
        { t0: window.TIMING.black, t1: 999, build: card },
      ]);
      T.finish(svg, 'shop');
      return tl => run(tl + this.T0);
    },
  };
})();
