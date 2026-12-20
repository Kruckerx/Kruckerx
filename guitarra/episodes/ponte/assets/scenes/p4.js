/* CENA 4 — a fuga, o salto, o Seu Tonico, o dia seguinte (43.98 – 69.22 s) */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, el = C.el, g = C.g;
  const PX = E.plankX;
  // Bia's path during the escape
  function biaPath(ta) {
    if (ta < E.RUN0) { const k = C.smooth((ta - 43.98) / 0.42); return { x: C.lerp(1620, PX(20), k), y: C.lerp(E.BANK, R.deckY(PX(20)) - 8, k) - Math.sin(Math.PI * k) * 70, air: k > 0 && k < 1 }; }
    if (ta < E.JUMP) { const x = E.biaRunX(ta); return { x, y: R.deckY(x) - 8, air: false }; }
    const x0 = E.biaRunX(E.JUMP), k = C.clamp((ta - E.JUMP) / (E.LAND - E.JUMP), 0, 1);
    const x = C.lerp(x0, 130, k), y = C.lerp(R.deckY(x0) - 8, E.BANK, k) - Math.sin(Math.PI * k) * 150;
    return { x, y, air: k < 1, k };
  }
  S.p4 = {
    T0: 43.98, dur: 25.24,
    build(svg) {
      T.defs(svg);
      const biaCarry = (B, D, ta, extra) => {
        const p = biaPath(ta), w = C.walk(ta * 3.2, p.air ? 0 : 1.5);
        const st = Object.assign(w, { x: p.x, y: p.y, scale: 0.42, turn: -0.45, lean: p.air ? -4 : -10, look: [-0.8, 0], blink: 0, mouth: 'scared', wide: 0.5, browWorry: 0.9, tilt: p.air ? 6 : 0 }, extra || {});
        if (p.air) st.legs = { L: { hip: -30, knee: 40, foot: 0 }, R: { hip: 25, knee: 10, foot: 0 } };
        E.carry(B, D, st, 0.27, { t: ta, dir: -1, dx: -10, dog: { mouth: 0.2, tongue: 0, earUp: 1, wag: 0 } });
        return p;
      };
      // N: the run back, planks vanishing behind her
      function runBack(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          W.update(ta);
          const p = biaCarry(B, D, ta);
          W.cam(E.aim(p.x - 120, R.deckY(p.x) - 120, 1.75, 540, 980));
        };
      }
      // O: the jump (slow motion), landing on the bank
      function jump(G) {
        const W = E.river(G); const B = C.makeChar(W.L.chars, CAST.bia); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          W.update(ta);
          const p = biaCarry(B, D, ta, ta > E.LAND ? { mouth: 'open', mouthOpen: 0.4, wide: 0.2, browWorry: 0.5, bob: C.key([[E.LAND, 0], [E.LAND + 0.08, 30], [E.LAND + 0.5, 22]], ta) } : {});
          const sh = C.shake(ta, 14 * C.clamp(1 - (ta - E.LAND) / 0.35, 0, 1) * (ta > E.LAND ? 1 : 0), 4);
          const c = E.aim(240, E.BANK - 140, 2.0 + tl * 0.12, 540, 980);
          W.cam(Object.assign(c, { x: c.x + sh.x, y: c.y + sh.y }));
        };
      }
      // P: Seu Tonico helps her up; the sun comes out
      function help(G) {
        const W = E.river(G); const To = C.makeChar(W.L.chars, CAST.tonico); const B = C.makeChar(W.L.chars, CAST.bia); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          W.cam(E.aim(60, E.BANK - 190, 2.4, 540, 930));
          W.update(ta);
          const arrive = C.smooth(tl / 1.2), x = C.lerp(-330, -20, arrive), w = C.walk(tl * 2.4, arrive < 1 ? 1 : 0);
          const offer = C.smooth((tl - 1.0) / 0.4), up = C.smooth((tl - 1.5) / 0.6);
          To.set(Object.assign(w, { x, y: E.BANK, scale: 0.55, turn: 0.45, look: [0.7, 0.3], blink: C.blinkAt(ta, 44), mouth: 'smile', browWorry: 0.3 * (1 - up), nod: 6 * offer,
            arms: Object.assign({}, w.arms, { L: { sh: C.lerp(-8, -60, offer), el: C.lerp(-10, -20, offer), hand: 10 } }) }));
          E.carry(B, D, { x: 130, y: E.BANK, scale: 0.42, turn: C.lerp(-0.2, -0.35, up), look: [-0.7, -0.3 * up], bob: C.lerp(22, 0, up), blink: C.blinkAt(ta, 45), mouth: up > 0.5 ? 'smile' : 'open', mouthOpen: 0.3, browWorry: 0.4 * (1 - up), legs: { L: { hip: 20 * (1 - up), knee: 40 * (1 - up), foot: 0 }, R: { hip: -20 * (1 - up), knee: 40 * (1 - up), foot: 0 } } }, 0.27, { t: ta, dir: -1, dx: -10, dog: { wag: up > 0.5 ? 1 : 0, mouth: 0.4, tongue: 1 } });
        };
      }
      // Q1: Tonico close (s02)
      const s02 = S.words('s02');
      function tonicoClose(G) {
        const W = E.river(G); const To = C.makeChar(W.L.chars, CAST.tonico);
        return (tl, ta) => {
          W.cam(E.aim(-20, E.BANK - 230, 3.2 + tl * 0.06, 540, 800));
          W.update(ta);
          const wist = C.smooth((ta - 51.5) / 0.5);
          const tk = C.talk(s02, ta) || { mouth: 'smile' };
          To.set(Object.assign({ x: -20, y: E.BANK, scale: 0.55, turn: 0.3, look: [C.lerp(0.7, 0.2, wist), C.lerp(0.2, -0.6, wist)], blink: C.blinkAt(ta, 46), browWorry: 0.4 * wist, browRaise: 0.3 * wist, tilt: -4 * wist, sleepy: 0.2 * wist }, tk));
        };
      }
      // Q2: two-shot with rainbow (rest of s02)
      function twoShot(G) {
        const W = E.river(G); const To = C.makeChar(W.L.chars, CAST.tonico); const B = C.makeChar(W.L.chars, CAST.bia); const D = R.dog(W.L.chars);
        return (tl, ta) => {
          W.cam(E.aim(110, E.BANK - 230, 2.3 - tl * 0.08, 540, 930));
          W.update(ta);
          const tk = C.talk(s02, ta) || { mouth: 'smile' };
          To.set(Object.assign({ x: -10, y: E.BANK, scale: 0.55, turn: 0.4, look: [0.6, 0.25], blink: C.blinkAt(ta, 47), nod: Math.sin(ta * 2) * 2 }, tk));
          B.set({ x: 190, y: E.BANK, scale: 0.42, turn: -0.4, look: [-0.7, -0.4], blink: C.blinkAt(ta, 48), mouth: ta > 56.6 ? 'bigsmile' : 'smile', browRaise: 0.3, tilt: ta > 56.6 ? 5 : 0 });
          D.set({ x: 330, y: E.BANK, scale: 0.42, flip: true, t: ta, wag: 1, mouth: 0.4, tongue: 1, blink: C.blinkAt(ta, 9) });
        };
      }
      // R: the empty river in the sun
      function sunny(G) {
        const W = E.river(G);
        return (tl, ta) => { W.cam(E.aim(900, 1250, 0.8 + tl * 0.03, 540, 1150)); W.update(ta); };
      }
      // S: the next day — crossing together
      function together(G) {
        const W = E.river(G);
        const folk = [[-600, 3, 0.5], [-430, 6, 0.44], [-260, 1, 0.52], [-100, 5, 0.47]].map(([x, i, s], j) => ({ R: C.makeChar(W.L.chars, CAST.town[i]), U: R.umbrella(W.L.chars, E.UMBCOLS[(j * 3 + 2) % 8]), x, s, j }));
        const To = C.makeChar(W.L.chars, CAST.tonico), B = C.makeChar(W.L.chars, CAST.bia), D = R.dog(W.L.chars), U = R.umbrella(W.L.chars, '#2b2d33');
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          W.update(ta);
          const x = 190 + Math.max(0, ta - 59.6) * 150, w = C.walk((ta - 59.6) * 1.6, ta > 59.6 ? 1 : 0);
          const crane = C.ease((ta - 61.2) / 4.5);
          const a = E.aim(x + 60, R.deckY(x) - 150, 2.0, 540, 930), b = E.aim(820, 1150, 0.62, 540, 1000);
          W.cam({ x: C.lerp(a.x, b.x, crane), y: C.lerp(a.y, b.y, crane), zoom: C.lerp(a.zoom, b.zoom, crane), fx: 540, fy: 960 });
          folk.forEach(P => E.withUmb(P.R, P.U, { x: P.x, y: E.BANK, scale: P.s, turn: 0.4, look: [0.8, 0], blink: C.blinkAt(ta, 60 + P.j), mouth: 'bigsmile', browRaise: 0.4, arms: P.j === 2 ? { R: { sh: 150 + Math.sin(ta * 8) * 15, el: 30, hand: 0 } } : undefined }));
          const tx = x, bx = x + 120, dx = x + 240;
          E.withUmb(To, U, Object.assign({}, w, { x: tx, y: E.groundY(tx), scale: 0.55, turn: 0.45, look: [0.7, 0.2], blink: C.blinkAt(ta, 62), mouth: 'smile', tilt: -Math.cos(Math.PI * C.clamp((tx - 260) / 1280, 0, 1)) * 4 }), { us: 1.25, rot: 14, lx: 40, ly: 30 });
          B.set(Object.assign({}, C.walk((ta - 59.6) * 1.6 + 0.3, ta > 59.6 ? 1 : 0), { x: bx, y: E.groundY(bx), scale: 0.42, turn: 0.45, look: [-0.5, -0.3], blink: C.blinkAt(ta, 63), mouth: 'bigsmile', tilt: -Math.cos(Math.PI * C.clamp((bx - 260) / 1280, 0, 1)) * 4 }));
          D.set({ x: dx, y: E.groundY(dx), scale: 0.42, run: ta > 59.6 ? 0.5 : 0, phase: ta * 1.8, t: ta, wag: 1, mouth: 0.4, tongue: 1, rot: dx > 260 && dx < 1540 ? -Math.cos(Math.PI * (dx - 260) / 1280) * 8 : 0 });
          fade.setAttribute('opacity', C.smooth((ta - 65.9) / 0.6));
        };
      }
      // T: end card
      function card(G) {
        const K = E.card(G, ['A PONTE QUE', 'SÓ APARECIA', 'COM CHUVA']);
        const fade = C.overlay(G, '#000');
        return (tl, ta) => {
          K.rain(ta, 0.6);
          K.ts.forEach((t, i) => { const k = C.easeOut(C.clamp((tl - 0.3 - i * 0.18) / 0.5, 0, 1)); t.setAttribute('opacity', k); t.setAttribute('transform', `translate(0,${(1 - k) * 40})`); });
          K.br.setAttribute('opacity', C.smooth((tl - 0.1) / 0.6));
          fade.setAttribute('opacity', 1 - C.smooth(tl / 0.3));
        };
      }
      const run = C.shots(svg, [
        { t0: 43.98, t1: 46.26, build: runBack },
        { t0: 46.26, t1: 48.1, build: jump },
        { t0: 48.1, t1: 50.5, build: help },
        { t0: 50.5, t1: 54.2, build: tonicoClose },
        { t0: 54.2, t1: 57.39, build: twoShot },
        { t0: 57.39, t1: 58.99, build: sunny },
        { t0: 58.99, t1: 66.52, build: together },
        { t0: 66.52, t1: 99, build: card },
      ]);
      T.finish(svg, 'day');
      return tl => run(tl + this.T0);
    },
  };
})();
