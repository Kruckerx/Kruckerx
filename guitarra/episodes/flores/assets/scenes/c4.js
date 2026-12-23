/* CENA 4 — as sextas sem ele; a corrida; o quarto */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {};
  S.c4 = { T0: 81.7, dur: 27.0, build(svg) {
    E.defs(svg);
    function wait(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi), rain = R.rain ? null : null; void rain; const dim = E.nite(V.L.fx, 0);
      return (tl, ta) => { const s2 = ta > 84.7; V.day.textContent = s2 ? '21' : '14'; dim.setAttribute('opacity', C.lerp(0.05, 0.3, C.smooth((ta - 84.5) / 0.5))); V.update(ta);
        let c = E.mixCam(E.aim(300, 1150, 1.35, 540, 800), E.aim(560, 1130, 1.3, 540, 800), E.k(ta, 82.2, 1.6)); c = E.mixCam(c, E.aim(960, 960, 1.75, 540, 780), E.k(ta, 84.2, 0.8)); V.cam(c);
        D.set({ x: 830, y: FY, scale: 1, turn: -0.5, look: [-0.9, 0], blink: B(ta, 31), mouth: 'frown', browWorry: 1, browRaise: 0.5, tilt: s2 ? 6 : 0, arms: { L: { sh: -8, el: -8, hand: 0 }, R: s2 ? E.reach(D, -1, -24, D.dims.shY - 18) : { sh: 8, el: 8, hand: 0 } } }); };
    }
    function run(G) {
      const V = E.street(G), D = C.makeChar(V.L.chars, CAST.davi), h = E.hold(D, 1), b = E.bunch(h.G, 9, 51, { spread: 13, h: 130 }); b.G.setAttribute('transform', 'translate(10,40) scale(1.1)'); b.set(0.05); const ps = []; for (let i = 0; i < 12; i++) ps.push([el('ellipse', { rx: 11, ry: 6, fill: ['#a5835c', '#8f6f4e', '#c47a7a'][i % 3] }, V.L.fx), C.rng(33 + i)()]);
      return (tl, ta) => { const x = 700 + tl * 390, wk = C.walk(tl * 2.7, 1.9); V.gate(C.smooth((ta - 90.2) / 0.4)); V.cam(E.mixCam(E.aim(x - 20, 1160, 1.35, 540, 800), E.aim(x + 40, 1150, 1.6, 540, 800), tl / 4.6));
        const L = E.reach(D, 1, 40, D.dims.shY + 118), Rr = E.reach(D, -1, 20, D.dims.shY + 112); h.up(L, 32 + Math.sin(ta * 14) * 5);
        D.set(Object.assign({}, wk, { x, y: FY - 20, scale: 1.0, turn: 0.55, lean: 9, look: [0.8, 0], blink: B(ta, 32), mouth: 'open', mouthOpen: 0.4 + 0.2 * Math.sin(ta * 11), browWorry: 1, browRaise: 0.4, arms: { L, R: Rr } }));
        ps.forEach(([p, r], i) => { const k = (ta * 0.8 + r + i / 12) % 1; p.setAttribute('transform', `translate(${x - 40 - k * 340},${1230 + r * 60 + k * 230 + Math.sin(k * 9 + i) * 24}) rotate(${k * 500})`); p.setAttribute('opacity', Math.sin(k * Math.PI)); }); };
    }
    function care(G) {
      const V = E.sick(G), M = V.M, D = C.makeChar(V.L.chars, CAST.davi);
      return (tl, ta) => { let c = E.mixCam(E.aim(330, 1190, 2.0, 540, 800), E.aim(470, 1170, 1.35, 540, 800), E.k(ta, 93.4, 1.8)); c = E.mixCam(c, E.aim(430, 1165, 1.95, 540, 800), E.k(ta, 96.4, 3)); V.cam(c);
        V.bed({ turn: 0.25, look: [0.5, 0.1], sleepy: 0.55, blink: B(ta, 33), mouth: ta > 99.8 ? 'smile' : 'flat', browWorry: 0.8, tilt: -5 });
        const ms = { x: 555, y: C.lerp(FY + 40, FY + 4, E.k(ta, 96.4, 0.8)), scale: 1.05 }, w = E.k(ta, 96.6, 0.8), sw = Math.sin(ta * 2.6) * 26, a = E.at(M, ms, -1, C.lerp(530, 385 + sw, w), C.lerp(1420, 1080, w)); V.h.up(a, 0); V.cl.setAttribute('transform', `translate(${-34 * w},${-26 * w})`);
        M.set(Object.assign(ms, { lean: -5 * w, turn: -0.5, look: [-0.7, 0.2], blink: B(ta, 34), mouth: 'smile', browWorry: 0.6, browRaise: 0.4, arms: { L: E.reach(M, 1, -4, M.dims.shY + 78), R: a } }));
        D.set({ opacity: 0, x: 1200, y: FY }); };
    }
    function ask(G) {
      const V = E.sick(G), M = V.M, D = C.makeChar(V.L.chars2, CAST.davi), h = E.hold(D, -1), b = E.bunch(h.G, 7, 51); b.set(0.05); const dots = [0, 1, 2].map(i => el('circle', O({ cx: 0, cy: 0, r: 13, fill: '#fff', 'stroke-width': 4 }), V.L.fx));
      return (tl, ta) => { V.cam(E.mixCam(E.aim(720, 1140, 1.5, 540, 800), E.aim(590, 1185, 2.15, 540, 800), E.k(ta, 104.4, 1.3))); V.bed({ turn: 0.3, look: [0.8, 0], sleepy: 0.35, blink: B(ta, 35), mouth: 'flat', browWorry: 0.7 }); V.cl.setAttribute('opacity', 0);
        const th = C.smooth((ta - 104.9) / 0.4), ms = { x: 580, y: FY + 40, scale: 1.05 }, ds = { x: 880, y: FY + 50, scale: 1.02 }, a = E.at(D, ds, -1, 800, 1420); h.up(a, -8);
        M.set(Object.assign(ms, { turn: C.lerp(0.4, -0.35, C.smooth((ta - 104.7) / 0.5)), look: th > 0.5 ? [Math.sin((ta - 105) * 1.6) * 0.8, -0.7] : [0.6, -0.1], blink: B(ta, 36), mouth: 'flat', browRaise: 0.6, browWorry: th * 0.6, tilt: th * 7, arms: { L: th > 0 ? E.reach(M, 1, C.lerp(60, 26, th), C.lerp(M.dims.hipY, M.dims.shY - 12, th)) : { sh: -8, el: 8, hand: 0 }, R: E.at(M, ms, -1, 505, 1330) } }));
        D.set(Object.assign(ds, { turn: -0.5, look: [-0.7, 0.2], blink: B(ta, 37), mouth: ta < 104.9 ? 'open' : 'flat', mouthOpen: ta < 104.9 ? 0.25 + 0.25 * Math.sin(ta * 12) : 0, browWorry: 1, browRaise: 0.5, arms: { L: { sh: -8, el: -8, hand: 0 }, R: a } }));
        dots.forEach((d, i) => { const k = C.smooth((ta - 105.4 - i * 0.5) / 0.25) * (1 - C.smooth((ta - 108.0) / 0.3)); d.setAttribute('transform', `translate(${640 + i * 40},${1010 - Math.abs(Math.sin(ta * 3 - i * 0.6)) * 10}) scale(${k})`); }); };
    }
    const rn = C.shots(svg, [{ t0: 81.7, t1: 86.3, build: wait }, { t0: 86.3, t1: 90.9, build: run }, { t0: 90.9, t1: 102.4, build: care }, { t0: 102.4, t1: 999, build: ask }]);
    T.finish(svg, 'shop'); return tl => rn(tl + this.T0);
  } };
})();
