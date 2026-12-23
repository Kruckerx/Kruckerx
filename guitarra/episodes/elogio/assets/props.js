/* Guitar prop, guitar-playing pose, back view, close-up hands, camera + shot helpers. */
(function () {
  const C = window.Cartoon, O = C.O, el = C.el, g = C.g;

  // ---------- flat cartoon electric guitar. Local: body centre (0,0); neck runs toward -x; nut at x=-NUT ----------
  const NUT = 330, BODY_EDGE = -62;
  C.GUITAR = { NUT, BODY_EDGE };
  C.fretX = n => -NUT + (NUT - 0) * (1 - Math.pow(2, -n / 12)) * 0.98; // n=0 at nut
  C.makeGuitar = function (parent, o) {
    o = Object.assign({ color: '#c62f2f', guard: '#f4efe4', neck: '#e0b47a', board: '#4a2c1d', scale: 1 }, o);
    const G = g(parent);
    const body = `M 70 0 C 70 -46 40 -64 10 -58 C -14 -54 -24 -40 -44 -44 C -66 -48 -78 -40 -76 -22 C -74 -8 -60 -4 -60 0 C -60 4 -74 8 -76 22 C -78 40 -66 48 -44 44 C -24 40 -14 54 10 58 C 40 64 70 46 70 0 Z`;
    // neck + headstock
    el('rect', O({ x: -NUT - 4, y: -11, width: NUT - 40, height: 22, rx: 4, fill: o.neck }), G);
    el('path', O({ d: `M ${-NUT - 2} -12 L ${-NUT - 62} -20 Q ${-NUT - 72} -16 ${-NUT - 70} -2 L ${-NUT - 64} 16 L ${-NUT - 2} 12 Z`, fill: o.color }), G);
    for (let i = 0; i < 3; i++) for (const sy of [-1, 1]) el('circle', O({ cx: -NUT - 18 - i * 15, cy: sy * 17, r: 4.5, fill: '#d9d9d9', 'stroke-width': 2 }), G);
    el('rect', { x: -NUT, y: -9, width: NUT - 44, height: 18, fill: o.board }, G);
    for (let n = 1; n <= 17; n++) el('path', { d: `M ${C.fretX(n)} -9 V 9`, stroke: '#cfc8b8', 'stroke-width': 2 }, G);
    for (const n of [3, 5, 7, 9]) el('circle', { cx: (C.fretX(n) + C.fretX(n - 1)) / 2, cy: 0, r: 2.6, fill: '#efe7d4' }, G);
    el('rect', { x: -NUT - 3, y: -10, width: 5, height: 20, fill: '#f3ecd8' }, G);
    // body
    el('path', O({ d: body, fill: o.color }), G);
    el('path', { d: `M 60 -18 C 58 -40 36 -52 14 -48`, stroke: '#fff', 'stroke-width': 6, opacity: 0.3, fill: 'none', 'stroke-linecap': 'round' }, G);
    el('path', O({ d: `M 52 18 C 56 -10 40 -30 14 -30 C -6 -30 -20 -20 -40 -24 C -52 -26 -56 -16 -50 -8 L -36 2 C -30 16 -10 34 14 36 C 34 38 50 32 52 18 Z`, fill: o.guard, 'stroke-width': 3 }), G);
    for (const px of [-22, 2, 26]) el('rect', O({ x: px - 7, y: -18, width: 14, height: 36, rx: 3, fill: '#222', 'stroke-width': 2 }), G);
    el('rect', O({ x: 40, y: -14, width: 10, height: 28, rx: 2, fill: '#c9c9c9', 'stroke-width': 2 }), G);
    for (const [kx, ky] of [[32, 30], [44, 22], [20, 36]]) el('circle', O({ cx: kx, cy: ky, r: 6, fill: '#1f1f1f', 'stroke-width': 2 }), G);
    // strings
    const strings = g(G);
    for (let s = 0; s < 6; s++) { const y = -7.5 + s * 3; el('path', { d: `M ${-NUT} ${y} L 45 ${y * 1.3}`, stroke: '#f1ecdf', 'stroke-width': 1.3, opacity: 0.9 }, strings); }
    // strap peg + strap (drawn by user if needed)
    return {
      g: G, strings,
      fret(n, s) { const x = n <= 0 ? -NUT + 6 : (C.fretX(n) + C.fretX(n - 1)) / 2; return { x, y: -7.5 + (s === undefined ? 2.5 : s) * 3 }; },
      pick() { return { x: 8, y: 0 }; },
    };
  };
  // apply a 2D transform (translate+rotate+scale) to a point
  function tp(p, tx, ty, rot, sc) { const r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: tx + sc * (p.x * c - p.y * s), y: ty + sc * (p.x * s + p.y * c) }; }
  C.tp = tp;

  // Character holds/plays a guitar. st: { mode: 'play'|'hold'|'rest'|'raise', raise: 0..1, t (absolute film time), quiet }
  C.attachGuitar = function (R, opts) {
    const gu = C.makeGuitar(R.propG, opts);
    R.guitar = gu;
    // strap across the torso (behind guitar)
    R.strap = el('path', O({ d: '', fill: 'none', stroke: opts && opts.strap || '#3b2a22', 'stroke-width': 9 }), R.propG);
    R.propG.insertBefore(R.strap, gu.g);
    return gu;
  };
  // pose generator: returns partial state (arms) and positions the guitar
  C.guitarPose = function (R, P) {
    const D = R.dims, gu = R.guitar;
    const mode = P.mode || 'play';
    const k = P.raise === undefined ? 1 : P.raise; // 0 = hanging at side, 1 = playing position
    const sc = (P.gscale || 0.78);
    // playing placement
    const play = { x: 26, y: D.hipY - 26, rot: 24 };
    const hang = { x: 70, y: D.hipY + 40, rot: 78 };
    const gx = C.lerp(hang.x, play.x, k), gy = C.lerp(hang.y, play.y, k), rot = C.lerp(hang.rot, play.rot, k);
    gu.g.setAttribute('transform', `translate(${gx},${gy}) rotate(${rot}) scale(${sc})`);
    R.strap.setAttribute('d', k > 0.6 ? `M ${-D.torsoW / 2 + 10} ${D.neckY + 10} L ${D.torsoW / 2 - 6} ${D.hipY - 30}` : '');
    const sR = { x: -(D.torsoW / 2 + 1), y: D.shY }, sL = { x: D.torsoW / 2 + 1, y: D.shY };
    const st = P.song || { fret: 5, finger: -1, strum: 1, since: 9, string: 3 };
    let arms = {};
    const handOff = 8;
    if (k > 0.05) {
      // fretting hand (screen-left arm) on the neck
      const fp = gu.fret(mode === 'play' ? st.fret : 5, st.string);
      const tgt = tp({ x: fp.x, y: fp.y + 12 }, gx, gy, rot, sc);
      const ikR = C.ikDown(sR.x, sR.y, tgt.x, tgt.y, D.upLen, D.foLen + handOff, -1);
      // strumming hand
      const strumY = mode === 'play' ? (st.since < 0.25 ? C.lerp(-16, 14, C.easeOut(st.since / 0.12)) : 14 - Math.min(1, (st.since - 0.25) / 0.3) * 6) : 6;
      const pt = tp({ x: 6, y: strumY }, gx, gy, rot, sc);
      const ikL = C.ikDown(sL.x, sL.y, pt.x, pt.y, D.upLen, D.foLen + handOff, 1);
      const fingers = [0, 0, 0, 0];
      if (mode === 'play' && st.finger >= 0) fingers[st.finger] = 1;
      const armsPlay = { R: { sh: ikR.a1, el: ikR.a2, hand: -ikR.a1 - ikR.a2 + rot - 70, fingers }, L: { sh: ikL.a1, el: ikL.a2, hand: 20 } };
      if (k < 1) {
        // blend from hanging-with-neck-in-hand
        const hangArm = { R: { sh: -6, el: -6 }, L: { sh: -4, el: -24, hand: 0 } };
        arms = { R: mix(hangArm.R, armsPlay.R, k), L: mix(hangArm.L, armsPlay.L, k) };
        if (k > 0.5) arms.R.fingers = fingers;
      } else arms = armsPlay;
    } else {
      arms = { R: { sh: -6, el: -6 }, L: { sh: -4, el: -24 } };
    }
    return { arms };
  };
  function mix(a, b, k) { const o = {}; for (const key of ['sh', 'el', 'hand']) o[key] = C.lerp(a[key] || 0, b[key] || 0, k); return o; }

  // ---------- back view (for over-the-shoulder shots) ----------
  C.makeBack = function (parent, spec) {
    const S = spec, R = { spec: S };
    const root = g(parent); R.root = root;
    const body = g(root);
    const tw = 66;
    el('path', O({ d: `M -70 -20 Q -78 -150 -40 -176 Q 0 -190 40 -176 Q 78 -150 70 -20 Z`, fill: S.shirt }), body);
    el('path', { d: `M 20 -176 Q 70 -150 66 -20 L 40 -20 Q 46 -120 14 -170 Z`, fill: '#000', opacity: 0.12 }, body);
    if (S.extras && S.extras.includes('backpack')) {
      el('path', O({ d: `M -56 -150 Q -60 -60 -50 -40 Q 0 -30 50 -40 Q 60 -60 56 -150 Q 0 -172 -56 -150 Z`, fill: '#33363d' }), body);
      el('path', O({ d: `M -36 -110 h 72 v 40 q -36 10 -72 0 z`, fill: '#2a2c32', 'stroke-width': 3 }), body);
      el('path', { d: 'M -30 -90 h 60', stroke: '#c9c9c9', 'stroke-width': 3 }, body);
    }
    const head = g(body); R.head = head;
    el('path', O({ d: C.ellipsePath(0, -250, 82, 82), fill: S.skin }), head);
    for (const sx of [-1, 1]) el('path', O({ d: `M ${sx * 78} -258 q ${sx * 20} -6 ${sx * 18} 14 q ${-sx * 2} 18 ${-sx * 18} 12 z`, fill: S.skin }), head);
    el('path', O({ d: `M -86 -232 Q -96 -340 0 -338 Q 96 -340 86 -232 Q 60 -206 0 -210 Q -60 -206 -86 -232 Z`, fill: S.hair }), head);
    el('path', { d: 'M -40 -310 Q 0 -326 40 -306', stroke: C.shade(S.hair, 0.2), 'stroke-width': 5, fill: 'none', opacity: 0.5 }, head);
    R.set = st => { root.setAttribute('transform', `translate(${st.x || 0},${st.y || 0}) scale(${st.scale || 1})`); head.setAttribute('transform', `rotate(${st.tilt || 0},0,-180) translate(${st.headX || 0},0)`); body.setAttribute('transform', `translate(0,${st.bob || 0})`); };
    return R;
  };

  // ---------- extreme close-up: fretting hand on the neck ----------
  C.makeNeckCU = function (parent, o) {
    o = Object.assign({ skin: '#dba57f', sleeve: '#5f6e3d', board: '#4a2c1d', neck: '#e0b47a' }, o);
    const R = { o };
    const G = g(parent); R.g = G;
    // neck across the frame (horizontal), frets every ~150px (zoomed region frets 3..9)
    const W = 1600;
    el('rect', O({ x: -W / 2, y: -150, width: W, height: 300, fill: o.neck }), G);
    el('rect', { x: -W / 2, y: -120, width: W, height: 240, fill: o.board }, G);
    for (let i = 0; i < 40; i++) el('path', { d: `M ${-W / 2} ${-115 + i * 6} H ${W / 2}`, stroke: '#000', opacity: 0.05, 'stroke-width': 2 }, G);
    R.fretPos = [];
    for (let n = 0; n <= 10; n++) { const x = -720 + n * 165; R.fretPos.push(x); el('rect', O({ x: x - 7, y: -122, width: 14, height: 244, rx: 5, fill: '#d8d2c4', 'stroke-width': 3 }), G); }
    for (const n of [3, 5, 7, 9]) el('circle', O({ cx: -720 + (n - 0.5) * 165 - 165 * 0 , cy: 0, r: 14, fill: '#efe7d4', 'stroke-width': 2.5 }), G);
    R.strY = [];
    const strings = g(G);
    for (let s = 0; s < 6; s++) { const y = -100 + s * 40; R.strY.push(y); el('rect', { x: -W / 2, y: y - (5 - s * 0.5) / 2, width: W, height: 5 - s * 0.5, fill: '#efe9dc', stroke: '#7a6a55', 'stroke-width': 1 }, strings); }
    R.strings = strings;
    // hand: palm under the neck, 4 fingers arching over (top), thumb behind
    const hand = g(G); R.hand = hand;
    el('path', O({ d: 'M -260 380 Q -280 220 -170 160 L 170 160 Q 300 220 280 400 Z', fill: o.sleeve }), hand); // sleeve/wrist
    el('path', O({ d: 'M -200 250 Q -220 150 -130 120 L 150 120 Q 230 150 210 260 Q 0 300 -200 250 Z', fill: o.skin }), hand);
    R.fingers = [];
    for (let i = 0; i < 4; i++) {
      const fg = g(hand); const seg1 = g(fg), seg2 = g(seg1), seg3 = g(seg2);
      el('path', O({ d: C.limbPath(58, 110, 54), fill: o.skin }), seg1);
      el('path', O({ d: C.limbPath(54, 90, 50), fill: o.skin }), seg2);
      el('path', O({ d: C.limbPath(50, 70, 46), fill: o.skin }), seg3);
      el('path', { d: 'M -13 52 Q 0 62 13 52', stroke: C.shade(o.skin, -0.3), 'stroke-width': 3, fill: 'none' }, seg3);
      el('ellipse', { cx: 0, cy: 60, rx: 14, ry: 9, fill: '#f3d2c1', stroke: C.OUT, 'stroke-width': 2 }, seg3);
      R.fingers.push({ fg, seg1, seg2, seg3 });
    }
    R.set = st => {
      // st: { fret (1..9), string (0..5), finger (0..3), press 0..1, slide offset }
      const fret = st.fret || 5;
      const baseX = (R.fretPos[Math.max(1, Math.min(9, fret - 2))] + R.fretPos[Math.max(0, Math.min(8, fret - 3))]) / 2;
      hand.setAttribute('transform', `translate(${baseX - 120 + (st.slide || 0)},${0})`);
      R.fingers.forEach((F, i) => {
        const pressing = i === st.finger;
        const lift = pressing ? 1 - (st.press === undefined ? 1 : st.press) : 0.6 + 0.4 * Math.sin((st.t || 0) * 3 + i);
        const sy = R.strY[Math.min(5, (st.string || 2) + (pressing ? 0 : (i % 2)))];
        F.fg.setAttribute('transform', `translate(${-120 + i * 165 * 0.55 + 120},${160})`);
        // three segments arching up and over the strings toward target y
        const reach = 160 - sy; // distance up
        F.seg1.setAttribute('transform', `rotate(${180 - 10 + i * 2})`);
        F.seg2.setAttribute('transform', `translate(0,110) rotate(${-20 - lift * 25 - (reach - 200) * 0.06})`);
        F.seg3.setAttribute('transform', `translate(0,90) rotate(${-35 - lift * 30})`);
      });
      // vibrating string blur
      R.strings.setAttribute('transform', `translate(0,${(st.vib || 0) * Math.sin((st.t || 0) * 140) * 2})`);
    };
    return R;
  };

  // ---------- camera with parallax ----------
  // layers: [[group, depth], ...]; cam: {x, y, zoom, fx, fy, rot, shake}
  C.cam = function (layers, cam) {
    const fx = cam.fx === undefined ? 540 : cam.fx, fy = cam.fy === undefined ? 960 : cam.fy;
    for (const [G, d] of layers) {
      const sc = 1 + ((cam.zoom || 1) - 1) * d;
      const tx = -(cam.x || 0) * d, ty = -(cam.y || 0) * d;
      G.setAttribute('transform', `translate(${fx},${fy}) rotate(${(cam.rot || 0) * d}) scale(${sc}) translate(${-fx + tx},${-fy + ty})`);
    }
  };
  C.shake = function (t, amp, seed) { const r = C.rng(seed || 1); const a = r() * 10, b = r() * 10; return { x: amp * (Math.sin(t * 13 + a) + 0.5 * Math.sin(t * 29 + b)), y: amp * (Math.cos(t * 11 + b) + 0.5 * Math.sin(t * 23 + a)) }; };

  // ---------- shots: each shot owns a group; only the active one is displayed ----------
  C.shots = function (svg, list) {
    const shots = list.map(sh => { const G = g(svg, { display: 'none' }); const render = sh.build(G); return Object.assign({}, sh, { G, render }); });
    return function (t) {
      for (const sh of shots) {
        const on = t >= sh.t0 && t < sh.t1;
        sh.G.setAttribute('display', on ? 'inline' : 'none');
        if (on) sh.render(t - sh.t0, t);
      }
    };
  };
  // fade/flash overlay
  C.overlay = function (svg, color) { return el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: color || '#000', opacity: 0, 'pointer-events': 'none' }, svg); };
})();
