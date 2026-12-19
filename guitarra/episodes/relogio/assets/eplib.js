/* Cenários e utilidades do episódio: praça com torre do relógio, rua, relojoaria por dentro. */
(function () {
  const C = window.Cartoon, T = C.Town, K = C.Clock, O = C.O, el = C.el, g = C.g;
  const S = window.Scenes;
  const E = (window.EP = {});

  // ---- story clock moments (absolute film time) ----
  E.STOP0 = 4.95;       // intro: the town clocks hit 15:00 and stop
  E.STOP = 27.45;       // "Quando o ponteiro chegou nas três"
  E.RESTART = 49.2;     // "um por um" — clocks restart one by one
  E.STOP9 = 61.9;       // epilogue: another day, 15:00 again

  // arm reach in a character's local coords (feet origin, before scale). side 1 = screen-right arm (L)
  E.reach = function (R, side, lx, ly) {
    const D = R.dims, sx = side * (D.torsoW / 2 + 1);
    const k = C.ikDown(sx, D.shY, lx, ly, D.upLen, D.foLen + 8, side);
    return { sh: k.a1, el: k.a2 };
  };
  // Caio always wears his yellow watch on the screen-right forearm
  E.caio = function (parent) {
    const R = C.makeChar(parent, CAST.caio);
    const f = R.dims.foLen;
    el('rect', O({ x: -15, y: f - 30, width: 30, height: 24, rx: 5, fill: '#3f8f4a', 'stroke-width': 2.5 }), R.armL.el);
    el('circle', O({ cx: 0, cy: f - 18, r: 11, fill: '#f2c230', 'stroke-width': 2.5 }), R.armL.el);
    el('circle', { cx: 0, cy: f - 18, r: 6, fill: '#fffbea' }, R.armL.el);
    // happy closed eyes (^ ^) for long holds
    const hs = R.spec.headScale, shut = g(R.face, { opacity: 0 });
    for (const sx of [-1, 1]) el('path', { d: `M ${sx * 34 * hs - 20} ${R.hy + 10} Q ${sx * 34 * hs} ${R.hy - 14} ${sx * 34 * hs + 20} ${R.hy + 10}`, stroke: C.OUT, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, shut);
    R.shut = on => { shut.setAttribute('opacity', on ? 1 : 0); R.eyes.forEach(E => E.g.setAttribute('opacity', on ? 0 : 1)); };
    return R;
  };
  // head centre of a character in its local coords
  E.headY = R => { const D = R.dims; return -(D.legLen + 8 + D.torsoH + 92 * R.spec.headScale); };
  // camera so that world point (wx, wy) lands at screen (sx, sy) at zoom z (single depth-1 layer)
  E.aim = (wx, wy, z, sx, sy) => ({ x: wx - 540 - (sx - 540) / z, y: wy - 960 - (sy - 960) / z, zoom: z, fx: 540, fy: 960 });

  E.HOUSES = [
    { w: 440, h: 600, color: '#f2c14e', roof: 'tile', seed: 11 },
    { w: 500, h: 760, color: '#e99a8c', floors: 2, seed: 12, balcony: true },
    { w: 480, h: 620, color: '#9bcfb0', shop: true, sign: 'PADARIA PÃO QUENTE', awning: ['#2e86ab', '#f6efe2'], seed: 13 },
    { w: 460, h: 600, color: '#b59ac9', roof: 'tile', seed: 14, doorAt: 1 },
    { w: 540, h: 640, color: '#f3ead6', shop: true, sign: 'RELOJOARIA', signColor: '#2f8f8a', awning: ['#2f8f8a', '#f6efe2'], seed: 15 },
    { w: 440, h: 580, color: '#d97b4f', seed: 16, roof: 'tile' },
    { w: 500, h: 780, color: '#6fa8c7', floors: 2, seed: 17, balcony: true },
    { w: 460, h: 600, color: '#e4d36b', shop: true, sign: 'FARMÁCIA', awning: ['#6a994e', '#f6efe2'], seed: 18 },
  ];
  // x of the relojoaria in a street drawn from x0
  E.shopX = x0 => x0 + E.HOUSES.slice(0, 4).reduce((a, h) => a + h.w, 0);

  function sunSky(L, pal) {
    T.sky(L.sky, pal, 1080, 1920);
    el('circle', { cx: 860, cy: 380, r: 170, fill: 'url(#glowWarm)' }, L.sky);
    el('circle', O({ cx: 860, cy: 380, r: 62, fill: '#fff3cf', 'stroke-width': 3 }), L.sky);
    T.cloud(L.sky, 160, 270, 1.1); T.cloud(L.sky, 640, 170, 0.8); T.cloud(L.sky, 1300, 300, 1);
  }

  // ---------- PRAÇA ----------
  // people: [{spec, x, vx, y}] with x at time o.t0; returns update(ta, {stop, resume})
  E.praca = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'tower', 'ground', 'people', 'fg']);
    const pal = T.PAL.day;
    sunSky(L, pal);
    T.hills(L.far, pal, 1060, 21);
    const hg = g(L.far, { transform: 'translate(540,1255) scale(0.55) translate(-540,-1360)' });
    let x = -1500; for (const h of E.HOUSES) { T.house(hg, x, 1360, h); x += h.w; }
    const tower = K.tower(L.tower, 540, 1300, 0.62);
    K.calcada(L.ground, 1270, 800);
    T.tree(L.ground, 70, 1350, 1.1, false, '#e9c13c');
    T.tree(L.ground, 1010, 1350, 1.1, false, '#b06bb5');
    T.bench(L.ground, 220, 1400, 0.8); T.bench(L.ground, 860, 1400, 0.8);
    K.lamppost(L.ground, 360, 1390, 0.75); K.lamppost(L.ground, 720, 1390, 0.75);
    const fountain = K.fountain(L.people, 540, 1560, 0.42);
    const people = (o.people || []).map((p, i) => Object.assign({ R: C.makeChar(L.people, p.spec), i }, p));
    people.sort((a, b) => a.y - b.y).forEach(p => L.people.appendChild(p.R.root));
    const pigeons = (o.pigeons || []).map(([px, py, s, fl, ft], i) => Object.assign(K.pigeon(L.fg, px, py, s), { px, py, fl, ft: ft || 0, i }));
    const t0 = o.t0 || 0;
    function update(ta, st) {
      st = st || {};
      fountain.set(ta);
      const stop = st.stop === undefined ? 1e9 : st.stop, resume = st.resume === undefined ? 1e9 : st.resume;
      for (const p of people) {
        let tau, amt, look = 0;
        const ts = stop + (p.lag || 0) * 0.15;
        if (ta < ts) { tau = ta; amt = 1; }
        else if (ta < resume) { tau = ts + 0.22 * C.easeOut((ta - ts) / 0.5); amt = 1 - C.clamp((ta - ts) / 0.4, 0, 1); look = C.smooth((ta - ts - 0.2) / 0.6); }
        else { const base = ts + 0.22; tau = base + (ta - resume); amt = C.clamp((ta - resume) / 0.3, 0, 1); look = 1 - C.smooth((ta - resume) / 0.4); }
        if (p.still) amt = 0;
        const px = p.x + p.vx * (tau - t0);
        const sc = 0.3 + (p.y - 1330) * 0.0011;
        const w = C.walk(tau * 1.5 + p.i * 0.37, amt);
        const dir = p.vx >= 0 ? 1 : -1;
        const toTower = C.clamp((540 - px) / 300, -1, 1) * 0.6;
        p.R.set(Object.assign({}, w, {
          x: px, y: p.y, scale: sc, flip: false,
          turn: C.lerp(dir * 0.5, toTower, look), look: [C.lerp(dir * 0.6, toTower, look), C.lerp(0, -1, look)], tilt: -6 * look * dir,
          blink: C.blinkAt(ta, 30 + p.i), mouth: look > 0.5 ? 'O' : 'smile', mouthOpen: 0.15 * look, browRaise: 0.4 * look,
        }, p.extra ? p.extra(ta, look) : {}));
      }
      for (const pg of pigeons) {
        if (pg.fl && ta > pg.ft) { const d = ta - pg.ft; pg.set({ x: pg.px + d * 380 * pg.fl, y: pg.py - d * 420 - d * d * 60, flap: Math.abs(Math.sin(ta * 18 + pg.i)), flip: pg.fl < 0 }); }
        else { const ph = (ta * 0.8 + pg.i * 0.43) % 1; pg.set({ peck: ph < 0.25 ? Math.sin(ph / 0.25 * Math.PI) : 0, flip: pg.i % 2 === 1, x: pg.px + Math.floor(ta * 0.8 + pg.i * 0.43) * 6 * (pg.i % 2 ? -1 : 1) }); }
      }
    }
    return { L, tower, fountain, people, pigeons, update };
  };
  // [spec, x at t=5s, vx, y, lag]
  E.PRACA_PEOPLE = () => [[0, 130, 70, 1700, 0], [1, 900, -60, 1610, 2], [4, 400, 85, 1830, 1], [3, 740, -45, 1480, 3], [8, 960, -75, 1780, 4], [6, 250, 40, 1470, 2], [11, 660, -55, 1590, 5]]
    .map(([i, x, vx, y, lag]) => ({ spec: CAST.town[i], x: x - 5 * vx, vx, y, lag }));
  E.PIGEONS = [[180, 1880, 0.7], [300, 1905, 0.62], [820, 1870, 0.66], [940, 1900, 0.72]];

  // ---------- STREET ----------
  E.street = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['sky', 'far', 'mid', 'near', 'fg']);
    const base = S.street(L, { houses: E.HOUSES, seed: 7, church: false, x0: o.x0 || -760, poles: o.poles || [-900, 1000, 2000] });
    const tw = K.tower(L.far, 1150, 1060, 0.33);
    // hanging clock sign at the relojoaria
    const sx = E.shopX(o.x0 || -760) + 270;
    const sign = g(L.mid);
    el('path', { d: `M ${sx + 262} ${base - 520} h -90`, stroke: C.OUT, 'stroke-width': 10 }, sign);
    el('path', { d: `M ${sx + 190} ${base - 520} v 30`, stroke: C.OUT, 'stroke-width': 5 }, sign);
    const sf = K.face(sign, sx + 190, base - 420, 64, { rim: '#2f8f8a', rimW: 14, num: 'roman' });
    return { L, base, tower: tw, signFace: sf, shopX: sx };
  };

  // ---------- RELOJOARIA (interior) ----------
  E.FACES = [
    [330, 250, 70, { rim: '#c4573a', num: 'arabic' }],
    [790, 240, 55, { shape: 'oct', rim: '#2d5f8a', num: 'arabic' }],
    [300, 520, 58, { shape: 'square', rim: '#4f8a3a' }],
    [480, 610, 84, { shape: 'scallop', rim: '#e0b44c', num: 'roman' }],
    [700, 560, 50, { rim: '#8e5572', num: 'dots' }],
    [290, 810, 46, { rim: '#2f3a3a' }],
    [560, 880, 52, { shape: 'oct', rim: '#d97b4f', num: 'dots' }],
    [790, 860, 42, { rim: '#6fa8c7' }],
    [960, 230, 46, { rim: '#e0b44c', num: 'roman' }],
    [150, 330, 50, { shape: 'scallop', rim: '#b59ac9' }],
  ];
  E.shop = function (G, o) {
    o = o || {};
    const L = S.layers(G, ['bg', 'clocks', 'back', 'bench', 'front', 'fg']);
    S.room(L.bg, { wall: '#ead6a8', wall2: '#7a4f3a', floor: '#9a6a44', floorY: 1560, pattern: '#c9a86a', window: { x: 930, y: 640, w: 200, h: 300, view: 'day', curtain: '#2f8f8a' } });
    // ceiling bulb
    el('path', { d: 'M 620 -200 V 60', stroke: C.OUT, 'stroke-width': 4 }, L.bg);
    el('circle', { cx: 620, cy: 90, r: 200, fill: 'url(#glowWarm)', opacity: 0.8 }, L.bg);
    el('circle', O({ cx: 620, cy: 90, r: 26, fill: '#ffe9a8', 'stroke-width': 3 }), L.bg);
    // small shelf
    el('rect', O({ x: 220, y: 1010, width: 640, height: 18, fill: '#6b3e22', 'stroke-width': 3 }), L.bg);
    const gf = K.grandfather(L.clocks, 100, 1560, 0.9);
    const ck = K.cuckoo(L.clocks, 600, 300, 0.62);
    const faces = E.FACES.map(([x, y, r, op]) => K.face(L.clocks, x, y, r, op));
    // mini clocks on the shelf
    for (const [x, r, col] of [[300, 30, '#c4573a'], [420, 26, '#2d5f8a'], [760, 32, '#4f8a3a']]) {
      el('rect', O({ x: x - r - 6, y: 1010 - r * 2.4, width: r * 2 + 12, height: r * 2.4, rx: 10, fill: col, 'stroke-width': 3 }), L.clocks);
      faces.push(K.face(L.clocks, x, 1010 - r * 1.3, r * 0.8, { rim: '#f1e4c8', rimW: 4, second: false }));
    }
    const all = [gf.face, ck.face].concat(faces);
    // Lúcia behind the bench
    const lucia = C.makeChar(L.back, CAST.lucia);
    // loupe on her right eye (screen-left), toggled
    const loupe = g(lucia.face);
    el('circle', { cx: -34 * lucia.spec.headScale, cy: lucia.hy + 4, r: 44, fill: '#9fd0e6', opacity: 0.35 }, loupe);
    el('circle', { cx: -34 * lucia.spec.headScale, cy: lucia.hy + 4, r: 44, fill: 'none', stroke: '#2a2626', 'stroke-width': 14 }, loupe);
    el('circle', { cx: -34 * lucia.spec.headScale, cy: lucia.hy + 4, r: 51, fill: 'none', stroke: C.OUT, 'stroke-width': 3 }, loupe);
    el('path', { d: `M ${-34 * lucia.spec.headScale - 36} ${lucia.hy - 22} A 40 40 0 0 1 ${-34 * lucia.spec.headScale - 6} ${lucia.hy - 34}`, stroke: '#fff', 'stroke-width': 6, fill: 'none', opacity: 0.7, 'stroke-linecap': 'round' }, loupe);
    loupe.setAttribute('opacity', 0);
    // bench
    const bench = g(L.bench);
    el('rect', O({ x: 200, y: 1230, width: 900, height: 330, fill: '#8a5634' }), bench);
    el('rect', O({ x: 180, y: 1204, width: 940, height: 30, rx: 6, fill: '#c48a54' }), bench);
    for (const dx of [240, 820]) el('rect', { x: dx, y: 1290, width: 180, height: 220, rx: 8, fill: 'none', stroke: '#000', 'stroke-opacity': 0.2, 'stroke-width': 5 }, bench);
    const drawer = g(bench);
    el('rect', O({ x: 470, y: 1270, width: 300, height: 110, rx: 8, fill: '#9c6a3c' }), drawer);
    el('circle', O({ cx: 620, cy: 1325, r: 16, fill: '#e0b44c', 'stroke-width': 3 }), drawer);
    // bench props: lamp, tray of parts, small open watch, loupe stand
    const lamp = g(bench);
    el('circle', { cx: 960, cy: 1150, r: 220, fill: 'url(#glowWarm)', opacity: 0.7 }, lamp);
    el('rect', O({ x: 920, y: 1180, width: 90, height: 26, rx: 8, fill: '#c9a24a' }), lamp);
    el('path', { d: 'M 965 1185 L 990 1060', stroke: C.OUT, 'stroke-width': 12 }, lamp);
    el('path', { d: 'M 965 1185 L 990 1060', stroke: '#c9a24a', 'stroke-width': 6 }, lamp);
    el('path', O({ d: 'M 930 1030 Q 990 1000 1050 1030 L 1060 1066 L 920 1066 Z', fill: '#2f7a5d' }), lamp);
    el('rect', O({ x: 300, y: 1176, width: 180, height: 30, rx: 6, fill: '#3a352f' }), bench);
    const gears = [];
    for (const [gx, gy, gr] of [[340, 1166, 16], [380, 1160, 22], [430, 1168, 12], [800, 1170, 18]]) {
      const gg = g(bench, { transform: `translate(${gx},${gy})` });
      for (let i = 0; i < 8; i++) el('rect', { x: -4, y: -gr - 6, width: 8, height: 10, fill: '#c9a24a', stroke: C.OUT, 'stroke-width': 2, transform: `rotate(${i * 45})` }, gg);
      el('circle', O({ cx: 0, cy: 0, r: gr, fill: '#e0b44c', 'stroke-width': 3 }), gg); el('circle', { cx: 0, cy: 0, r: gr * 0.35, fill: '#8a5634' }, gg);
      gears.push(gg);
    }
    const mini = K.face(bench, 860, 1176, 26, { rim: '#d8dde2', rimW: 6, second: false });
    // Caio in front
    const caio = E.caio(L.front);
    function clocks(ta, mode) {
      // mode: 'live' (always running), 'story' (stop at E.STOP, restart one by one at E.RESTART), or {sec}
      all.forEach((f, i) => {
        let w;
        if (mode === 'live') w = { sec: 11 * 3600 + 24 * 60 + ta + i * 7, frozen: false };
        else if (mode === 'frozen') w = { sec: 15 * 3600, frozen: true };
        else w = K.world(ta, E.STOP + (i % 3) * 0.0, E.RESTART + (i === 1 ? 0.9 : i === 0 ? 0.25 : 0.25 + i * 0.12));
        f.set(w.sec, { frozen: w.frozen, t: ta, tremble: 0.6 });
      });
      const wg = mode === 'live' ? { sec: ta, frozen: false } : mode === 'frozen' ? { sec: 15 * 3600, frozen: true } : K.world(ta, E.STOP, E.RESTART + 0.25);
      gf.setPend(14 * Math.cos(Math.PI * wg.sec));
      const wc = mode === 'live' ? { sec: ta + 0.3, frozen: false } : mode === 'frozen' ? { sec: 15 * 3600, frozen: true } : K.world(ta, E.STOP, E.RESTART + 0.9);
      ck.setPend(18 * Math.cos(Math.PI * wc.sec * 1.5));
      gears.forEach((gg, i) => { const gx = [340, 380, 430, 800][i], gy = [1166, 1160, 1168, 1170][i]; const run = mode === 'live' || !wg.frozen; gg.setAttribute('transform', `translate(${gx},${gy}) rotate(${(i % 2 ? -1 : 1) * (run ? wg.sec : E.STOP) * 40})`); });
      ck.bird.setAttribute('opacity', mode === 'story' && ta > E.RESTART + 0.9 && ta < E.RESTART + 1.6 ? 1 : 0);
      ck.bird.setAttribute('transform', `translate(0,${mode === 'story' ? Math.sin(C.clamp((ta - E.RESTART - 0.9) / 0.7, 0, 1) * Math.PI) * 30 : 0})`);
      mini.set(mode === 'live' ? 11 * 3600 + 24 * 60 + ta : wg.sec, { frozen: wg.frozen, t: ta });
      return wg;
    }
    return { L, gf, ck, faces: all, lucia, caio, loupe, drawer, bench, clocks };
  };

  // ---------- wristwatch insert ----------
  // o: {skin, sleeve, strap, case, bg:[c1,c2], x, y, rot, s}
  E.wristShot = function (G, o) {
    const bgG = g(G);
    const id = C.uid('wb'); const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 1 }, bgG);
    el('stop', { offset: 0, 'stop-color': o.bg[0] }, lg); el('stop', { offset: 1, 'stop-color': o.bg[1] }, lg);
    el('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: `url(#${id})` }, bgG);
    const streaks = [];
    const r = C.rng(o.seed || 4);
    for (let i = 0; i < 14; i++) streaks.push({ e: el('rect', { x: 0, y: r() * 1920, width: 200 + r() * 400, height: 30 + r() * 60, rx: 30, fill: '#fff', opacity: 0.08 + r() * 0.1 }, bgG), sp: 600 + r() * 900, ph: r() * 2000 });
    const holder = g(G);
    const w = K.wrist(holder, o);
    const tapper = o.tap ? K.hand(G, o.skin, { sleeve: o.tapSleeve || o.sleeve }) : null;
    return {
      w, update(ta, wt, st) {
        st = st || {};
        streaks.forEach(s => s.e.setAttribute('x', 1200 - ((ta * s.sp * (st.speed === undefined ? 1 : st.speed) + s.ph) % 2400)));
        const bob = st.bob || 0;
        holder.setAttribute('transform', `translate(${o.x || 600},${(o.y || 920) + bob}) rotate(${(o.rot || -10) + (st.rot || 0)}) scale(${o.s || 1.35})`);
        w.face.set(wt.sec, { frozen: wt.frozen, t: ta });
        if (tapper) {
          const k = st.tap || 0;
          tapper.G.setAttribute('transform', `translate(${860 - k * 120},${560 + k * 170}) rotate(-140) scale(1.2)`);
          tapper.curl(0.7);
          tapper.G.setAttribute('opacity', st.tapOn ? 1 : 0);
        }
      },
    };
  };

  // ---------- title / end card ----------
  E.card = function (G, lines) {
    el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#1d1712' }, G);
    const f = K.face(G, 540, 760, 150, { rim: '#e0b44c', rimW: 22, num: 'roman', face: '#fbf3df' });
    const t1 = S.text(G, 540, 1100, lines[0], 92, '#ffd23f');
    const t2 = S.text(G, 540, 1210, lines[1], 92, '#ffd23f');
    return { f, t1, t2 };
  };
})();
