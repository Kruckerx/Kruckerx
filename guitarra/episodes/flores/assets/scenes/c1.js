/* CENA 1 — o senhor que comprava flores mortas */
(function () {
  const C = window.Cartoon, T = C.Town, R = C.Rain, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, B = C.blinkAt, talk = (id, ta) => C.talk(S.words(id), ta) || {};
  S.c1 = { T0: 0, dur: 30.8, build(svg) {
    E.defs(svg);
    function enter(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi), O1 = C.makeChar(V.L.chars2, CAST.olavo);
      return (tl, ta) => {
        const w = C.clamp((ta - 0.2) / 3.4, 0, 1), wk = w < 1 ? C.walk(tl * 1.5, 0.75) : {}, pt = C.smooth((ta - 6.4) / 0.6), door = C.smooth((ta + 0.1) / 0.4) * (1 - C.smooth((ta - 1.8) / 0.6));
        let c = E.mixCam(E.aim(260, 1130, 1.55, 540, 800), E.aim(560, 1130, 1.25, 540, 810), E.k(ta, 1.0, 2.6)); c = E.mixCam(c, E.aim(470, 1290, 2.1, 540, 830), E.k(ta, 6.9, 1.2)); V.cam(c);
        V.update(ta, { door, ring: 1 - C.smooth((ta - 0.6) / 1.2) });
        const os = { x: C.lerp(150, 330, C.smooth(w)), y: FY + 40, scale: 1.02 };
        O1.set(Object.assign({}, wk, os, { turn: 0.5, look: [0.6, pt * 0.8], blink: B(ta, 1), mouth: 'smile', browRaise: 0.3 + pt * 0.3, arms: w < 1 ? wk.arms : { L: pt > 0 ? E.at(O1, os, 1, C.lerp(400, 430, pt), C.lerp(1420, 1330, pt)) : { sh: -8, el: -14, hand: 0 }, R: { sh: 8, el: -8, hand: 0 } } }));
        const sh = C.smooth((ta - 7.3) / 0.4); D.set({ x: 830, y: FY, scale: 1.0, turn: -0.45, look: [-0.7, sh * 0.4], blink: B(ta, 2), mouth: sh > 0.5 ? 'O' : 'smile', browRaise: sh * 0.9, arms: E.HANG });
      };
    }
    function trash(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi), O1 = C.makeChar(V.L.chars2, CAST.olavo), hb = E.hold(D, -1), bq = E.bunch(hb.G, 4, 31, { paper: false }), fly = E.bunch(V.L.chars, 4, 31, { paper: false }), hc = E.hold(O1, 1), nt = g(hc.G, { transform: 'translate(10,-30)' });
      el('rect', O({ x: -46, y: -26, width: 92, height: 48, rx: 5, fill: '#9bd0a5', 'stroke-width': 4 }), nt); S.text(nt, 0, 14, '20', 34, '#2f6b45', { stroke: 'none' }); const ch = g(V.L.fx, { transform: 'translate(520,890) rotate(-6)' }); el('rect', O({ x: -120, y: -44, width: 240, height: 88, rx: 12, fill: '#ffd23f' }), ch); S.text(ch, 0, 20, 'PROMOÇÃO', 44, '#c0392b', { stroke: 'none' }); const xx = el('path', { d: 'M -120 -50 L 120 50 M 120 -50 L -120 50', stroke: '#c0392b', 'stroke-width': 16, 'stroke-linecap': 'round' }, ch);
      return (tl, ta) => {
        let c = E.mixCam(E.aim(560, 960, 1.6, 540, 640), E.aim(520, 1230, 1.6, 540, 760), E.k(ta, 10.2, 0.9)); c = E.mixCam(c, E.aim(570, 1140, 1.35, 540, 800), E.k(ta, 13.3, 1.0)); V.cam(c); V.update(ta);
        ch.setAttribute('opacity', 1 - C.smooth((ta - 10.7) / 0.3)); xx.setAttribute('opacity', ta > 9.75 ? 1 : 0);
        const ds = { x: 700, y: FY, scale: 1.0 }, th = C.clamp((ta - 12.4) / 0.6, 0, 1), up = E.on(ta, 11.0, 13.2, 0.5), arm = up > 0 ? E.at(D, ds, -1, C.lerp(640, 575, up), C.lerp(1360, 1330, up)) : { sh: 8, el: 8, hand: 0 };
        hb.up(arm, -8); bq.set(0); hb.G.setAttribute('opacity', ta > 10.6 && th <= 0 ? 1 : 0); fly.set(0); fly.G.setAttribute('opacity', th > 0 && th < 1 ? 1 : 0); fly.G.setAttribute('transform', `translate(${C.lerp(575, 455, th)},${1330 + 100 * th * th - 60 * Math.sin(th * Math.PI)}) rotate(${-120 * th})`);
        const pay = C.smooth((ta - 14.5) / 0.5), os = { x: 330, y: FY + 40, scale: 1.02 }, la = pay > 0 ? E.at(O1, os, 1, C.lerp(400, 510, pay), C.lerp(1400, 1270, pay)) : { sh: -8, el: -14, hand: 0 }; hc.up(la, 0); nt.setAttribute('opacity', pay > 0.1 ? 1 : 0);
        O1.set(Object.assign(os, { turn: 0.5, look: [0.7, ta < 13 ? 0.6 : 0], blink: B(ta, 3), mouth: pay > 0.4 ? 'bigsmile' : 'smile', browRaise: 0.3, arms: { L: la, R: { sh: 8, el: -8, hand: 0 } } }));
        D.set(Object.assign(ds, { turn: -0.45, look: [-0.6, ta < 13.2 ? 0.5 : 0.1], blink: B(ta, 4), mouth: pay > 0.5 ? 'O' : 'neutral', browRaise: 0.4 + pay * 0.6, browWorry: pay * 0.5, arms: { L: { sh: -8, el: -8, hand: 0 }, R: arm } }));
      };
    }
    function rose(G) {
      const V = E.shop(G), O1 = C.makeChar(V.L.chars2, CAST.olavo), D = C.makeChar(V.L.chars, CAST.davi), h = E.hold(O1, 1), f = E.flower(h.G, { type: 'rosa', h: 150, dir: 1 }); f.set(0);
      return (tl, ta) => {
        V.cam(E.mixCam(E.aim(420, 1140, 1.9, 540, 800), E.aim(410, 1150, 2.4, 540, 800), C.ease(tl / 4))); V.update(ta);
        const os = { x: 350, y: FY + 40, scale: 1.02 }, up = C.smooth((ta - 16.3) / 0.5), a = E.at(O1, os, 1, C.lerp(420, 478, up), C.lerp(1400, 1290, up)), ok = ta > 19.7; h.up(a, Math.sin(ta * 2) * 7);
        O1.set(Object.assign(os, { turn: 0.45, look: [0.8, 0.25], squint: ok ? 0.5 : 0.25, blink: B(ta, 5), mouth: ok ? 'bigsmile' : 'smile', browRaise: 0.5, tilt: 4 * Math.sin(ta * 1.4), arms: { L: a, R: { sh: 8, el: -8, hand: 0 } } }, talk('o01', ta))); D.set({ x: 830, y: FY, scale: 1, turn: -0.5, look: [-0.8, 0], blink: B(ta, 6), mouth: 'flat', browRaise: 0.6, browWorry: 0.6, arms: E.HANG });
      };
    }
    function think(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi), bb = g(V.L.fx); for (const [x, y, r] of [[720, 985, 14], [690, 950, 24]]) el('circle', O({ cx: x, cy: y, r, fill: '#fff' }), bb); el('path', O({ d: 'M 470 900 q -70 -10 -56 -76 q -40 -70 40 -96 q 20 -70 100 -46 q 60 -50 120 4 q 80 -10 76 66 q 50 50 -14 98 q -20 60 -90 40 q -80 50 -176 10 Z', fill: '#fff' }), bb);
      const tb = g(bb, { transform: 'translate(585,880)' }); el('path', O({ d: 'M -60 0 L -60 -90 Q -60 -140 0 -140 Q 60 -140 60 -90 L 60 0 Z', fill: '#aab4c6' }), tb); S.text(tb, 0, -70, 'R.I.P.', 34, '#5a6478', { stroke: 'none' }); el('path', { d: 'M -100 0 H 100', stroke: '#4f9a4a', 'stroke-width': 10 }, tb); const tf = E.flower(g(tb, { transform: 'translate(84,0)' }), { h: 70 }); tf.set(0.1);
      const lo = g(bb), sp = el('path', { d: 'M 0 0 q 14 -14 22 6 q 4 26 -26 28 q -36 -4 -32 -40 q 10 -44 56 -36 q 46 16 36 66', stroke: '#b15be0', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round' }, lo), q = S.text(bb, 650, 850, '?', 120, '#e07a5f');
      return (tl, ta) => {
        V.cam(E.mixCam(E.aim(760, 1130, 1.6, 600, 830), E.aim(760, 1130, 1.75, 600, 830), tl / 5.6)); V.update(ta); const p = C.easeOut((ta - 21.5) / 0.4), two = C.smooth((ta - 24.4) / 0.25); bb.setAttribute('transform', `translate(760,1000) scale(${p}) translate(-760,-1000)`); tb.setAttribute('opacity', 1 - two); lo.setAttribute('opacity', two); q.setAttribute('opacity', two); sp.setAttribute('transform', `translate(545,815) rotate(${ta * 90}) scale(1.1)`);
        D.set({ x: 830, y: FY, scale: 1, turn: -0.35, look: [-0.6, -0.7], blink: B(ta, 7), mouth: two > 0.5 ? 'flat' : 'frown', browRaise: 0.5, browWorry: 0.7, tilt: -5, arms: { L: { sh: -8, el: -8, hand: 0 }, R: E.reach(D, -1, -16, D.dims.shY - 22) } });
      };
    }
    function leave(G) {
      const V = E.shop(G), D = C.makeChar(V.L.chars, CAST.davi);
      return (tl, ta) => { const w = C.clamp(tl / 2.0, 0, 1), wk = w < 1 ? C.walk(tl * 2.4, 1.1) : {}, tg = ta > 29.4, ds = { x: C.lerp(560, 330, C.smooth(w)), y: FY + 30, scale: 1.02 };
        V.cam(E.mixCam(E.aim(430, 1130, 1.4, 540, 800), E.aim(230, 1120, 1.9, 540, 800), E.k(ta, 28.4, 1.3))); V.update(ta, { door: C.smooth((ta - 30.2) / 0.4), tag: tg ? 'VOLTO JÁ' : 0, ring: ta > 30.2 ? 1 : 0 });
        D.set(Object.assign({}, wk, ds, { turn: -0.5, look: [-0.7, 0], blink: B(ta, 8), mouth: 'smile', browRaise: 0.3, squint: 0.3, arms: w < 1 ? wk.arms : { L: { sh: -8, el: 14, hand: 0 }, R: E.at(D, ds, -1, 215, 1140) } })); };
    }
    const run = C.shots(svg, [{ t0: 0, t1: 9.15, build: enter }, { t0: 9.15, t1: 16.35, build: trash }, { t0: 16.35, t1: 21.3, build: rose }, { t0: 21.3, t1: 27.0, build: think }, { t0: 27.0, t1: 999, build: leave }]);
    T.finish(svg, 'shop'); return tl => run(tl + this.T0);
  } };
})();
