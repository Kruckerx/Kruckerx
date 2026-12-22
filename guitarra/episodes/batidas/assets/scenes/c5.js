/* CENA 5 — o Theo; o apartamento de trás; "tô aqui"; hoje, às dez em ponto */
(function () {
  const C = window.Cartoon, T = C.Town, S = window.Scenes, E = window.EP, O = C.O, el = C.el, g = C.g;
  const FY = E.FLOOR, K = E.K, TOT = window.TIMING.total, BLK = window.TIMING.black;
  S.c5 = {
    T0: 99.2, dur: TOT - 99.2,
    build(svg) {
      E.defs(svg);
      function side(G, mode) {
        const V = E.street(G), F = C.makeChar(V.L.chars, CAST.bombeiro), A = C.makeChar(V.L.chars, CAST.ademir), L = C.makeChar(V.L.chars, CAST.livia), H = C.makeChar(V.L.chars, CAST.theo); E.blanket(L, '#8fb0d6');
        const tr = E.tear(V.L.fx), tr2 = E.tear(V.L.fx), kn = E.knock(V.L.fx, 600, 1010, 1, { s: 0.6, col: '#7fe0d6' });
        return (tl, ta) => {
          V.update(ta);
          F.set({ x: 1010, y: FY - 40, scale: 0.95, turn: -0.4, look: [-0.7, 0], blink: C.blinkAt(ta, 31), mouth: 'smile', arms: E.HANG }); A.set({ x: 130, y: FY - 30, scale: 0.95, turn: 0.4, look: [0.7, 0], blink: C.blinkAt(ta, 32), mouth: 'smile', browWorry: 0.8, arms: { L: E.reach(A, 1, 14, A.dims.shY + 60), R: E.reach(A, -1, -14, A.dims.shY + 66) } });
          // Lívia ajoelhada, na altura do menino
          const kneel = { L: { hip: -8, knee: 98, foot: 8 }, R: { hip: 2, knee: 88, foot: 8 } };
          const ls = { x: 410, y: FY + 106, scale: 1.05, legs: kneel, turn: 0.45, look: [0.7, 0.05], blink: C.blinkAt(ta, 33), pale: 0.12 }, hs = { x: 676, y: FY + 30, scale: 1.15, turn: -0.45, look: [-0.7, -0.05], blink: C.blinkAt(ta, 34) };
          let c;
          if (mode === 'k1') { c = E.mixCam(E.aim(570, 1190, 1.7, 540, 800), E.aim(625, 1190, 2.3, 540, 800), C.ease(tl / 3.6));
            Object.assign(ls, { mouth: 'O', browWorry: 0.8, browRaise: 0.6, arms: { L: { sh: -12, el: -20, hand: 0 }, R: { sh: 10, el: 10, hand: 0 } } });
            Object.assign(hs, { mouth: 'frown', browWorry: 1, browRaise: 0.6, arms: { L: E.reach(H, 1, 18, H.dims.shY + 36), R: E.reach(H, -1, -18, H.dims.shY + 36) } }, C.talk(S.words('k01'), ta) || {}); tr.set(H, hs, ((ta - 100.6) / 2.2) % 1, -1); tr2.set(L, ls, ((ta - 101.8) / 2) % 1, 1); }
          else if (mode === 'k2') { const kk = C.smooth((ta - 115.9) / 0.4), h = Math.abs(Math.sin((ta - 115.9) * 6)); c = E.mixCam(E.aim(560, 1190, 1.8, 540, 800), E.aim(630, 1190, 2.2, 540, 800), C.ease(tl / 4));
            Object.assign(ls, { mouth: ta > 118.4 ? 'smile' : 'O', browWorry: 1, browRaise: 0.7, arms: { L: { sh: -12, el: -20, hand: 0 }, R: { sh: 10, el: 10, hand: 0 } } });
            Object.assign(hs, { mouth: 'smile', browRaise: 0.6, browWorry: 0.6, arms: { L: E.reach(H, 1, 24, H.dims.shY + 40), R: E.reach(H, -1, C.lerp(-20, -62, kk), H.dims.shY + C.lerp(40, 4, kk) - (ta < 117.1 ? h * 12 : 0)) } }, C.talk(S.words('k02'), ta) || {}); tr2.set(L, ls, ((ta - 117.4) / 2) % 1, 1); }
          else { const hug = C.ease((ta - 120.6) / 0.9), tap = E.hit(ta, K.ombro); ls.x = C.lerp(410, 446, hug); hs.x = C.lerp(676, 634, hug); hs.y = FY + 30; c = E.mixCam(E.aim(550, 1190, 1.7, 540, 800), E.aim(560, 1190, 2.15, 540, 800), C.ease(tl / 3.6));
            Object.assign(ls, { blink: ta > 121 ? 1 : 0, mouth: 'smile', browWorry: 0.8, browRaise: 0.4, tilt: 7 * hug, arms: { L: E.reach(L, 1, C.lerp(40, 118, hug) - tap * 10, L.dims.shY + 48), R: { sh: 10, el: 10, hand: 0 } } });
            Object.assign(hs, { blink: ta > 121.2 ? 1 : 0, mouth: 'smile', browWorry: 0.8, tilt: -12 * hug, arms: { L: { sh: -10, el: 10, hand: 0 }, R: E.reach(H, -1, C.lerp(-40, -96, hug), H.dims.shY + 20) } }); tr.set(H, hs, ((ta - 121.3) / 2) % 1, -1); tr2.set(L, ls, ((ta - 120.9) / 2) % 1, 1); }
          kn.set(ta, mode === 'hug' ? K.ombro : []); L.set(ls); H.set(hs); V.cam(c);
        };
      }
      function theo(G) {
        const V = E.floorCut(G), M = C.makeChar(V.L.chars, CAST.mae), H = C.makeChar(V.L.chars, CAST.theo), L = C.makeChar(V.L.chars, CAST.livia);
        const kn = E.knock(V.L.fx, E.W2 + 34, 1030, 1, { s: 0.7 }), wv = E.wave(V.L.fx, 1190); const dr = el('rect', O({ x: 2690, y: FY - 480, width: 180, height: 480, fill: '#ffd98a' }), V.L.props);
        return (tl, ta) => {
          const off = C.smooth((ta - 109.3) / 0.35), trav = C.clamp((ta - 112.75) / 2.0, 0, 1), up = E.on(ta, 111.7, 113.6, 0.35), hit = E.hit(ta, K.medo);
          let c = E.mixCam(E.aim(2430, 1140, 1.3, 540, 820), E.aim(2560, 1140, 1.45, 540, 810), C.ease((ta - 106) / 2)); c = E.mixCam(c, E.aim(2230, 1200, 2.1, 540, 800), C.ease((ta - 109.2) / 1.4)); const pan = C.ease((ta - 112.7) / 2.1); c = E.mixCam(c, E.aim(840, 1140, 1.35, 540, 820), pan); V.cam(c);
          V.update(ta, { dark: [0.02, 0.45, C.lerp(0, 0.5, off)], night: off * 0.8, boxes: 0, h: 22, m: 0 }); kn.set(ta, K.medo);
          const go = C.clamp((ta - 108.6) / 0.7, 0, 1); dr.setAttribute('opacity', ta > 107.6 && ta < 109.4 ? 1 : 0);
          M.set(Object.assign({}, go > 0 && go < 1 ? C.walk(tl * 1.8, 0.9) : {}, { opacity: 1 - C.smooth((ta - 109.1) / 0.25), x: C.lerp(2600, 2780, go), y: FY + 14, scale: 1.03, turn: go > 0 ? 0.4 : -0.4, look: [-0.7, 0.2], blink: C.blinkAt(ta, 41), mouth: 'smile', browWorry: 0.7, arms: { L: { sh: -12, el: -10, hand: 0 }, R: ta > 106.6 && ta < 108.6 ? { sh: 128 + Math.sin(ta * 9) * 9, el: 20, hand: 0 } : { sh: 10, el: 10, hand: 0 } } }));
          const hx = C.lerp(2250, 2120, C.smooth((ta - 111.2) / 0.7));
          H.set({ x: hx, y: FY - 26, scale: 1.12, turn: C.lerp(ta > 106 ? 0.5 : 0, -0.5, C.smooth((ta - 110.8) / 0.4)), look: [off > 0.5 ? Math.sin(ta * 4) * 0.8 : 0.7, 0], blink: C.blinkAt(ta, 42), wide: off * 0.5, mouth: off > 0.5 ? 'frown' : 'smile', browWorry: off, browRaise: 0.6 * off, bob: off * Math.sin(ta * 34) * 1.5,
            arms: { L: ta > 107 && ta < 109 ? { sh: -128 + Math.sin(ta * 9) * 9, el: -20, hand: 0 } : E.reach(H, 1, 18, H.dims.shY + 34), R: up > 0 ? E.reach(H, -1, C.lerp(-20, (2006 + (1 - hit) * 26 - hx) / 1.12, up), H.dims.shY + C.lerp(34, 6, up)) : E.reach(H, -1, -18, H.dims.shY + 34) } });
          wv(C.lerp(1990, 1010, trav), trav > 0 && trav < 1 ? 1 : 0);
          const hear = C.smooth((ta - 114.6) / 0.3); L.set({ x: 800, y: FY + 20, scale: 1.05, turn: 0.5 * hear, look: [0.9 * hear, 0], blink: C.blinkAt(ta, 43), browRaise: hear * 0.8, mouth: hear > 0.5 ? 'O' : 'smile', mouthOpen: 0.2, arms: { L: E.reach(L, 1, 24, L.dims.shY + 70), R: E.reach(L, -1, -14, L.dims.shY + 80) } });
        };
      }
      function today(G) {
        const V = E.floorCut(G), L = C.makeChar(V.L.chars, CAST.livia), H = C.makeChar(V.L.chars, CAST.theo), wv = E.wave(V.L.fx, 1130), wb = E.wave(V.L.fx, 1130);
        const kn = E.knock(V.L.fx, E.W1 - 14, 1010, -1, { s: 0.85 }), mine = E.knock(V.L.fx, E.W1 - 14, 1010, -1, { s: 0.85, col: '#7fe0d6' });
        return (tl, ta) => {
          const hr = C.smooth((ta - 130) / 0.25), hit = E.hit(ta, K.hojeR), up = E.on(ta, 130.75, 131.95, 0.3);
          V.cam(E.mixCam(E.aim(820, 1000, 2.0, 540, 640), E.aim(850, 1140, 1.75, 540, 800), C.ease((ta - 126.4) / 1.8)));
          V.update(ta, { dark: [0, 0.4, 0.5], boxes: 0, night: 1, h: ta < 126.3 ? 21 : 22, m: ta < 126.3 ? 59 + C.clamp((ta - 125.4) / 0.9, 0, 1) : 0 }); kn.set(ta, K.hoje); mine.set(ta, K.hojeR);
          L.set({ x: 850, y: FY + 20, scale: 1.05, turn: 0.45, look: [0.8, 0], blink: C.blinkAt(ta, 44), mouth: hr > 0.5 ? 'bigsmile' : 'smile', squint: 0.3, browRaise: 0.4 + hr * 0.4, arms: { L: E.reach(L, 1, C.lerp(30, (962 + hit * 32 - 850) / 1.05, up), L.dims.shY + C.lerp(76, 20, up)), R: E.reach(L, -1, -14, L.dims.shY + 84) } });
          H.set({ x: 2110, y: FY - 26, scale: 1.1, turn: -0.4, mouth: 'bigsmile', arms: E.HANG }); wv(0, 0); wb(0, 0);
        };
      }
      function facade(G) {
        const V = E.facade(G), ppl = [[4, CAST.livia, 0.55], [5, CAST.theo, 0.66], [1, CAST.mae, 0.55], [6, CAST.ademir, 0.55], [2, Object.assign({}, CAST.livia, { hair: '#d9d2c4', hairStyle: 'grandma', shirt: '#b59ac9', shirtStyle: 'cardigan', extras: ['glasses'] }), 0.55], [8, Object.assign({}, CAST.ademir, { extras: ['beard'], shirt: '#e07a5f', tie: undefined, skin: '#c98a5e', hair: '#2a1a14' }), 0.55], [0, Object.assign({}, CAST.theo, { hair: '#1a1310', skin: '#8a5a3c', hairStyle: 'braids', shirt: '#f2b134' }), 0.66], [10, Object.assign({}, CAST.livia, { hair: '#c0602b', hairStyle: 'ponytail', shirt: '#5c9a55' }), 0.55]].map(([i, sp, s]) => [i, E.winChar(V, i, sp, s)]);
        const ord = [5, 4, 8, 1, 2, 6, 0, 10, 3, 9, 7, 11, 12, 13, 14], ks = ord.slice(0, 8).map((i, n) => [E.knock(V.L.k, V.wins[i].x + 105, V.wins[i].y + 20, n % 2 ? -1 : 1, { n: 2, s: 0.62, col: n % 2 ? '#7fe0d6' : '#ffe27a', size: 70 }), n]);
        return (tl, ta) => {
          V.cam(E.mixCam(E.aim(690, 820, 1.75, 540, 830), E.aim(540, 960, 1.0, 540, 960), C.ease(tl / 2.6)));
          ord.forEach((i, n) => V.lit(i, tl > (n < 2 ? 0 : 0.35 + n * 0.17) ? 1 : 0)); ks.forEach(([k, n]) => k.set(tl, [0.4 + n * 0.32, 0.62 + n * 0.32]));
          ppl.forEach(([i, p], n) => { const st = E.headAt(p.R, p.cx, p.cy + 4, p.sc); p.R.set(Object.assign(st, { turn: Math.sin(ta * 0.8 + n) * 0.3, look: [Math.sin(ta + n) * 0.5, 0], blink: C.blinkAt(ta, 50 + n), mouth: 'bigsmile', squint: 0.2, tilt: Math.sin(ta * 2 + n) * 4, arms: { L: n % 2 ? E.HANG.L : { sh: -140 + Math.sin(ta * 8 + n) * 12, el: -15, hand: 0 }, R: E.HANG.R } })); });
        };
      }
      function end(G) { const K0 = E.card(G, ['três batidas', 'na parede']), r = S.text(G, 540, 1370, 'tô aqui.', 66, '#7fe0d6'), fd = E.fade(G);
        return (tl, ta) => { K0.kn.set(ta, K.fim); K0.ts.forEach((t, i) => t.setAttribute('opacity', C.smooth((tl - 0.05 - i * 0.12) / 0.25))); r.setAttribute('opacity', C.smooth((ta - 136.85) / 0.3)); fd(C.smooth((ta - (TOT - 0.35)) / 0.3)); }; }
      const run = C.shots(svg, [{ t0: 99.2, t1: 103.45, build: G => side(G, 'k1') }, { t0: 103.45, t1: 115.45, build: theo }, { t0: 115.45, t1: 119.8, build: G => side(G, 'k2') }, { t0: 119.8, t1: 125.35, build: G => side(G, 'hug') }, { t0: 125.35, t1: 132.1, build: today }, { t0: 132.1, t1: BLK, build: facade }, { t0: BLK, t1: 999, build: end }]);
      T.finish(svg, 'night');
      return tl => run(tl + this.T0);
    },
  };
})();
