/* Relógios e objetos do episódio "O Relógio que Parava às Três" — mesmo traço chapado com contorno. */
(function () {
  const C = window.Cartoon, O = C.O, el = C.el, g = C.g;
  const K = (C.Clock = {});
  const H15 = 15 * 3600;            // 15:00:00 in seconds of the day

  // ---------- in-world time ----------
  // stopAt: film time where clocks hit 15:00:00 and stop. restartAt: film time they resume (from 15:00:00).
  K.world = function (t, stopAt, restartAt) {
    if (t < stopAt) return { sec: H15 - (stopAt - t), frozen: false };
    if (restartAt === undefined || t < restartAt) return { sec: H15, frozen: true, since: t - stopAt };
    return { sec: H15 + (t - restartAt), frozen: false, resumed: t - restartAt };
  };

  // ---------- hands ----------
  function hands(G, r, o) {
    const hc = o.hands || '#2a1b12';
    const hr = el('path', O({ d: `M ${-r * 0.05} ${r * 0.12} L ${-r * 0.06} ${-r * 0.42} Q 0 ${-r * 0.56} ${r * 0.06} ${-r * 0.42} L ${r * 0.05} ${r * 0.12} Z`, fill: hc, 'stroke-width': Math.max(2, r * 0.02) }), G);
    const mn = el('path', O({ d: `M ${-r * 0.035} ${r * 0.14} L ${-r * 0.04} ${-r * 0.66} Q 0 ${-r * 0.78} ${r * 0.04} ${-r * 0.66} L ${r * 0.035} ${r * 0.14} Z`, fill: hc, 'stroke-width': Math.max(2, r * 0.02) }), G);
    const sc = el('g', {}, G);
    if (o.second !== false) {
      el('path', { d: `M 0 ${r * 0.2} L 0 ${-r * 0.82}`, stroke: o.secCol || '#d33a2c', 'stroke-width': Math.max(2, r * 0.018), 'stroke-linecap': 'round' }, sc);
      el('circle', { cx: 0, cy: r * 0.16, r: r * 0.04, fill: o.secCol || '#d33a2c' }, sc);
    }
    el('circle', O({ cx: 0, cy: 0, r: r * 0.06, fill: o.pin || '#c9a24a', 'stroke-width': Math.max(2, r * 0.018) }), G);
    return { hr, mn, sc };
  }
  // sec: seconds of the day. st: {frozen, t} -> stuck second hand trembles
  function setHands(Hd, sec, st) {
    st = st || {};
    const s12 = ((sec % 43200) + 43200) % 43200;
    const whole = Math.floor(s12), frac = s12 - whole;
    const snap = st.frozen ? 0 : C.easeOut(C.clamp(frac / 0.12, 0, 1)) + (frac < 0.2 ? Math.sin(C.clamp(frac / 0.2, 0, 1) * Math.PI) * 0.08 : 0);
    const sAng = ((whole % 60) + snap) * 6 + (st.frozen ? Math.sin((st.t || 0) * 47) * 1.6 * (st.tremble === undefined ? 1 : st.tremble) : 0);
    const mAng = ((whole % 3600) + snap) / 3600 * 360;
    const hAng = s12 / 43200 * 360;
    Hd.hr.setAttribute('transform', `rotate(${hAng})`);
    Hd.mn.setAttribute('transform', `rotate(${mAng})`);
    Hd.sc.setAttribute('transform', `rotate(${sAng})`);
  }
  K.setHands = setHands;
  const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  // ---------- generic clock face ----------
  // o: {shape: round|oct|square|scallop, rim, face, num: roman|arabic|ticks|dots, hands, secCol, second:false, rimW}
  K.face = function (parent, x, y, r, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y})` });
    const rim = o.rim || '#8a5a32', face = o.face || '#f8f1dc', rw = o.rimW || r * 0.16;
    const R2 = r + rw;
    if (o.shape === 'oct') {
      let d = ''; for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; d += (i ? 'L' : 'M') + (Math.cos(a) * R2 * 1.04).toFixed(1) + ' ' + (Math.sin(a) * R2 * 1.04).toFixed(1); }
      el('path', O({ d: d + 'Z', fill: rim }), G);
    } else if (o.shape === 'square') el('rect', O({ x: -R2, y: -R2, width: R2 * 2, height: R2 * 2, rx: R2 * 0.18, fill: rim }), G);
    else if (o.shape === 'scallop') {
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el('circle', O({ cx: Math.cos(a) * R2 * 0.92, cy: Math.sin(a) * R2 * 0.92, r: R2 * 0.22, fill: rim }), G); }
      el('circle', { cx: 0, cy: 0, r: R2 * 0.95, fill: rim }, G);
    } else el('circle', O({ cx: 0, cy: 0, r: R2, fill: rim }), G);
    if (o.shape !== 'square' && o.shape !== 'oct') el('circle', { cx: -R2 * 0.12, cy: -R2 * 0.12, r: R2 * 0.92, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.18, 'stroke-width': rw * 0.3 }, G);
    el('circle', O({ cx: 0, cy: 0, r, fill: face, 'stroke-width': Math.max(2, r * 0.025) }), G);
    const num = o.num || 'ticks';
    const ink = o.ink || '#3b241a';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, big = i % 5 === 0;
      if (num === 'dots') { if (big) el('circle', { cx: Math.sin(a) * r * 0.82, cy: -Math.cos(a) * r * 0.82, r: r * (i % 15 === 0 ? 0.07 : 0.045), fill: ink }, G); continue; }
      const r0 = r * (big ? 0.84 : 0.9), r1 = r * 0.95;
      if (num === 'ticks' || !big || r < 40) el('path', { d: `M ${Math.sin(a) * r0} ${-Math.cos(a) * r0} L ${Math.sin(a) * r1} ${-Math.cos(a) * r1}`, stroke: ink, 'stroke-width': big ? r * 0.035 : r * 0.012, 'stroke-linecap': 'round' }, G);
    }
    if ((num === 'roman' || num === 'arabic') && r >= 40) for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180, rr = r * 0.72;
      const t = el('text', { x: Math.sin(a) * rr, y: -Math.cos(a) * rr + r * 0.07, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': r * (num === 'roman' ? 0.17 : 0.22), fill: ink }, G);
      t.textContent = num === 'roman' ? ROMAN[i] : String(i || 12);
    }
    if (o.label) { const t = el('text', { x: 0, y: r * 0.38, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': r * 0.1, fill: ink, opacity: 0.7 }, G); t.textContent = o.label; }
    const Hd = hands(G, r, o);
    // glass highlight
    el('path', { d: `M ${-r * 0.7} ${-r * 0.35} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.2} ${-r * 0.78}`, stroke: '#fff', 'stroke-opacity': 0.45, 'stroke-width': r * 0.06, fill: 'none', 'stroke-linecap': 'round' }, G);
    return { G, r, set: (sec, st) => setHands(Hd, sec, st) };
  };

  // ---------- grandfather clock (base at y) ----------
  K.grandfather = function (parent, x, y, s, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const wood = o.wood || '#7a4a2a', dk = C.shade(wood, -0.25);
    el('rect', O({ x: -130, y: -60, width: 260, height: 60, rx: 8, fill: dk }), G);
    el('rect', O({ x: -110, y: -640, width: 220, height: 590, rx: 10, fill: wood }), G);
    el('rect', O({ x: -70, y: -600, width: 140, height: 470, rx: 60, fill: '#2c1c14' }), G);
    const pend = g(G, { transform: 'translate(0,-590)' });
    el('rect', { x: -5, y: 0, width: 10, height: 360, fill: '#c9a24a' }, pend);
    el('circle', O({ cx: 0, cy: 380, r: 46, fill: '#e0b44c' }), pend);
    el('circle', { cx: -14, cy: 366, r: 14, fill: '#fff', opacity: 0.4 }, pend);
    el('rect', { x: -70, y: -600, width: 140, height: 470, rx: 60, fill: '#bfe3ff', opacity: 0.08 }, G);
    el('path', { d: 'M -40 -580 L -60 -200', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 10, 'stroke-linecap': 'round' }, G);
    el('rect', O({ x: -150, y: -940, width: 300, height: 310, rx: 16, fill: wood }), G);
    el('path', O({ d: 'M -170 -940 Q 0 -1080 170 -940 Z', fill: dk }), G);
    el('circle', O({ cx: 0, cy: -1020, r: 18, fill: '#e0b44c', 'stroke-width': 3 }), G);
    const face = K.face(G, 0, -790, 112, { rim: '#e0b44c', rimW: 16, num: 'roman', face: '#fbf3df' });
    return { G, face, setPend: a => pend.setAttribute('transform', `translate(0,-590) rotate(${a})`) };
  };

  // ---------- cuckoo clock (centre of face at x,y) ----------
  K.cuckoo = function (parent, x, y, s, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const wood = o.wood || '#8a5634';
    const pend = g(G);
    el('path', { d: 'M 0 120 V 330', stroke: '#3b241a', 'stroke-width': 4 }, pend);
    el('path', O({ d: 'M 0 300 l 26 26 l -26 26 l -26 -26 z', fill: '#e0b44c', 'stroke-width': 3 }), pend);
    for (const cx of [-50, 50]) { el('path', { d: `M ${cx} 120 V ${cx < 0 ? 260 : 220}`, stroke: '#3b241a', 'stroke-width': 3 }, G); el('rect', O({ x: cx - 14, y: cx < 0 ? 260 : 220, width: 28, height: 70, rx: 12, fill: '#6b3e22', 'stroke-width': 3 }), G); }
    el('path', O({ d: 'M -130 -40 L 0 -170 L 130 -40 L 130 130 L -130 130 Z', fill: wood }), G);
    el('path', O({ d: 'M -160 -30 L 0 -195 L 160 -30 L 140 -20 L 0 -160 L -140 -20 Z', fill: '#4f8a3a' }), G);
    for (let i = 0; i < 5; i++) el('path', O({ d: `M ${-100 + i * 50} 130 l 25 30 l 25 -30 z`, fill: C.shade(wood, -0.2), 'stroke-width': 3 }), G);
    el('rect', O({ x: -24, y: -130, width: 48, height: 44, rx: 4, fill: '#2c1c14', 'stroke-width': 3 }), G);
    const bird = el('g', {}, G);
    el('ellipse', O({ cx: 0, cy: -108, rx: 18, ry: 14, fill: '#f2c14e', 'stroke-width': 3 }), bird);
    el('path', O({ d: 'M 14 -110 l 16 4 l -16 4 z', fill: '#e07a2f', 'stroke-width': 2 }), bird);
    bird.setAttribute('opacity', 0);
    const face = K.face(G, 0, 10, 72, { rim: '#f1e4c8', rimW: 10, num: 'arabic', face: '#fff8e6' });
    return { G, face, bird, setPend: a => pend.setAttribute('transform', `rotate(${a},0,120)`) };
  };

  // ---------- town clock tower (base at y) ----------
  K.tower = function (parent, x, y, s, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const wall = o.wall || '#f3ead6', trim = o.trim || '#e0a24a';
    el('rect', O({ x: -190, y: -110, width: 380, height: 110, fill: C.shade(wall, -0.12) }), G);
    el('rect', O({ x: -160, y: -1180, width: 320, height: 1080, fill: wall }), G);
    for (const yy of [-420, -800]) el('rect', O({ x: -175, y: yy, width: 350, height: 28, fill: trim }), G);
    el('path', O({ d: 'M -60 -110 V -260 Q 0 -330 60 -260 V -110 Z', fill: '#6b3e22' }), G);
    for (const [wx, wy] of [[-70, -620], [70, -620]]) el('path', O({ d: `M ${wx - 30} ${wy + 70} V ${wy} Q ${wx} ${wy - 40} ${wx + 30} ${wy} V ${wy + 70} Z`, fill: '#3d5a80' }), G);
    // belfry
    el('rect', O({ x: -180, y: -1240, width: 360, height: 60, fill: trim }), G);
    el('rect', O({ x: -150, y: -1480, width: 300, height: 240, fill: wall }), G);
    el('path', O({ d: 'M -90 -1250 V -1400 Q 0 -1480 90 -1400 V -1250 Z', fill: '#2c2030' }), G);
    const bell = g(G, { transform: 'translate(0,-1410)' });
    el('path', O({ d: 'M -50 80 Q -48 0 0 -10 Q 48 0 50 80 Z', fill: '#e0b44c' }), bell);
    el('circle', O({ cx: 0, cy: 86, r: 12, fill: '#c9a24a', 'stroke-width': 3 }), bell);
    el('path', O({ d: 'M -200 -1480 L 0 -1760 L 200 -1480 Z', fill: '#c4573a' }), G);
    el('path', { d: 'M 0 -1760 V -1840', stroke: C.OUT, 'stroke-width': 6 }, G);
    el('path', O({ d: 'M 0 -1840 l 30 14 l -30 14 z', fill: '#e0b44c', 'stroke-width': 3 }), G);
    const face = K.face(G, 0, -1000, 125, { rim: trim, rimW: 22, num: 'roman', face: '#fbf3df' });
    return { G, face, bell };
  };

  // ---------- cartoon hand (mitten + thumb), fingers point -y at rot 0; wrist at (0,0) ----------
  K.hand = function (parent, skin, o) {
    o = o || {};
    const G = g(parent);
    const sk = C.shade(skin, -0.16);
    if (o.sleeve) el('path', O({ d: 'M -70 220 L -62 40 L 62 40 L 70 220 Z', fill: o.sleeve }), G);
    if (o.cuff) el('rect', O({ x: -68, y: 30, width: 136, height: 30, rx: 8, fill: o.cuff }), G);
    el('path', O({ d: 'M -52 40 L -56 -40 Q -60 -120 -40 -170 L 40 -170 Q 62 -120 56 -40 L 52 40 Z', fill: skin }), G);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const fg = g(G, { transform: `translate(${-36 + i * 24},-160)` });
      el('path', O({ d: `M -12 0 L -12 ${-60 - (i === 1 || i === 2 ? 14 : 0)} Q 0 ${-78 - (i === 1 || i === 2 ? 14 : 0)} 12 ${-60 - (i === 1 || i === 2 ? 14 : 0)} L 12 0 Z`, fill: skin, 'stroke-width': 3.5 }), fg);
      fingers.push(fg);
    }
    el('rect', { x: -48, y: -172, width: 96, height: 20, fill: skin }, G);
    const thumb = g(G, { transform: 'translate(-50,-60)' });
    el('path', O({ d: 'M 6 10 Q -40 -10 -52 -60 Q -56 -84 -36 -86 Q -20 -86 -16 -60 Q -8 -30 14 -24 Z', fill: skin, 'stroke-width': 3.5 }), thumb);
    el('path', { d: 'M -30 -120 Q 0 -110 30 -122', stroke: sk, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, G);
    return { G, fingers, thumb, curl: k => fingers.forEach((f, i) => f.setAttribute('transform', `translate(${-36 + i * 24},-160) scale(1,${1 - 0.55 * k})`)) };
  };

  // ---------- wristwatch close-up: forearm enters from the left, watch centred at (0,0) ----------
  K.wrist = function (parent, o) {
    const G = g(parent);
    const skin = o.skin, sk = C.shade(skin, -0.15);
    el('path', O({ d: 'M -1200 -150 L -60 -120 Q 120 -118 200 -110 L 200 120 Q 120 126 -60 128 L -1200 170 Z', fill: skin }), G);
    el('path', { d: 'M -1000 120 Q -500 100 -100 104', stroke: sk, 'stroke-width': 12, fill: 'none', opacity: 0.6 }, G);
    if (o.sleeve) el('path', O({ d: 'M -1300 -200 L -760 -180 Q -730 0 -760 210 L -1300 230 Z', fill: o.sleeve }), G);
    const hd = K.hand(G, skin); hd.G.setAttribute('transform', 'translate(250,0) rotate(90) scale(1.25)'); hd.curl(0.35);
    el('rect', O({ x: -95, y: -175, width: 190, height: 350, rx: 26, fill: o.strap || '#3f8f4a' }), G);
    for (let i = 0; i < 4; i++) el('circle', { cx: 0, cy: 120 + i * 0 - 0, r: 0, fill: 'none' }, G);
    el('path', { d: 'M -95 -130 H 95 M -95 130 H 95', stroke: '#000', 'stroke-opacity': 0.2, 'stroke-width': 6 }, G);
    el('rect', O({ x: 150, y: -24, width: 30, height: 48, rx: 8, fill: o.case || '#d8dde2' }), G);
    const face = K.face(G, 0, 0, 125, { rim: o.case || '#d8dde2', rimW: 26, num: o.num || 'arabic', face: o.face || '#fffbea', label: o.label });
    return { G, face, hand: hd };
  };

  // ---------- pocket watch: case centred at (0,0), radius r; lid hinged at the left ----------
  K.pocket = function (parent, o) {
    o = o || {};
    const r = o.r || 200, gold = o.gold || '#e2b24c', dk = C.shade(gold, -0.25), lt = C.shade(gold, 0.25);
    const G = g(parent);
    // chain + bow + crown
    const chain = el('path', { d: `M 0 ${-r - 70} C 80 ${-r - 240} 360 ${-r - 160} 520 ${-r - 330}`, stroke: dk, 'stroke-width': 14, fill: 'none', 'stroke-dasharray': '22 10', 'stroke-linecap': 'round' }, G);
    el('circle', O({ cx: 0, cy: -r - 70, r: 42, fill: 'none', stroke: gold, 'stroke-width': 16 }), G);
    el('circle', { cx: 0, cy: -r - 70, r: 42, fill: 'none', stroke: C.OUT, 'stroke-width': 4 }, G);
    const crown = g(G, { transform: `translate(0,${-r - 18})` });
    el('rect', O({ x: -34, y: -26, width: 68, height: 44, rx: 10, fill: gold }), crown);
    const knurl = g(crown);
    for (let i = -6; i <= 6; i++) el('path', { d: `M ${i * 9} -22 V 14`, stroke: dk, 'stroke-width': 4 }, knurl);
    el('rect', O({ x: -22, y: 14, width: 44, height: 16, fill: dk, 'stroke-width': 3 }), crown);
    const kclip = C.uid('kn');
    const cp = el('clipPath', { id: kclip }, G); el('rect', { x: -32, y: -24, width: 64, height: 40, rx: 9 }, cp);
    knurl.setAttribute('clip-path', `url(#${kclip})`);
    // case + dial
    el('circle', O({ cx: 0, cy: 0, r: r + 22, fill: gold, 'stroke-width': 5 }), G);
    el('circle', { cx: 0, cy: 0, r: r + 10, fill: 'none', stroke: dk, 'stroke-width': 6 }, G);
    const face = K.face(G, 0, 0, r * 0.92, { rim: lt, rimW: r * 0.06, num: 'roman', face: '#fbf1d8', ink: '#2a1b12', secCol: '#2a1b12' });
    // sub-seconds style dot
    // lid
    const lidG = g(G);
    const outer = g(lidG), inner = g(lidG);
    el('circle', O({ cx: 0, cy: 0, r: r + 22, fill: gold, 'stroke-width': 5 }), outer);
    el('circle', { cx: 0, cy: 0, r: r * 0.86, fill: 'none', stroke: dk, 'stroke-width': 5 }, outer);
    el('circle', { cx: 0, cy: 0, r: r * 0.7, fill: 'none', stroke: dk, 'stroke-width': 3, 'stroke-dasharray': '4 8' }, outer);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; el('path', { d: `M ${Math.cos(a) * r * 0.36} ${Math.sin(a) * r * 0.36} Q ${Math.cos(a + 0.4) * r * 0.62} ${Math.sin(a + 0.4) * r * 0.62} ${Math.cos(a + 0.15) * r * 0.82} ${Math.sin(a + 0.15) * r * 0.82}`, stroke: dk, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, outer); }
    el('circle', O({ cx: 0, cy: 0, r: r * 0.32, fill: lt, 'stroke-width': 4 }), outer);
    const mono = el('text', { x: 0, y: r * 0.11, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': r * 0.32, fill: dk }, outer); mono.textContent = o.mono || 'A';
    el('path', { d: `M ${-r * 0.6} ${-r * 0.5} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.1} ${-r * 0.85}`, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': r * 0.07, fill: 'none', 'stroke-linecap': 'round' }, outer);
    // inside of the lid (drawn mirrored so it reads correctly once flipped)
    const inn = g(inner, { transform: 'scale(-1,1)' });
    el('circle', O({ cx: 0, cy: 0, r: r + 22, fill: dk, 'stroke-width': 5 }), inn);
    el('circle', { cx: 0, cy: 0, r: r + 4, fill: gold }, inn);
    const ph = g(inn);
    const pid = C.uid('ph');
    const pc = el('clipPath', { id: pid }, inn); el('ellipse', { cx: 0, cy: -6, rx: r * 0.62, ry: r * 0.74 }, pc);
    el('ellipse', { cx: 0, cy: -6, rx: r * 0.62, ry: r * 0.74, fill: '#e9d2a8' }, ph);
    const pw = g(ph, { 'clip-path': `url(#${pid})` });
    el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, fill: '#dcc095' }, pw);
    if (o.portrait) { const R = C.makeChar(pw, o.portrait); const sc = r * 0.0042; R.set({ x: 0, y: -6 + (425 + 60) * sc, scale: sc, mouth: 'smile', look: [0, 0], turn: 0.08 }); R.shadow.setAttribute('opacity', 0); }
    el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, fill: '#a87a46', opacity: 0.3, style: 'mix-blend-mode:multiply' }, pw);
    el('ellipse', O({ cx: 0, cy: -6, rx: r * 0.62, ry: r * 0.74, fill: 'none', stroke: lt, 'stroke-width': 10 }), ph);
    el('ellipse', { cx: 0, cy: -6, rx: r * 0.62 + 6, ry: r * 0.74 + 6, fill: 'none', stroke: C.OUT, 'stroke-width': 3 }, ph);
    // hinge
    el('rect', O({ x: -r - 40, y: -36, width: 30, height: 72, rx: 10, fill: dk, 'stroke-width': 3 }), G);
    // k: 0 closed .. 1 fully open (lid swings to the left of the hinge)
    function setLid(k) {
      const c = Math.cos(Math.PI * C.clamp(k, 0, 1));
      lidG.setAttribute('transform', `translate(${-r - 25},0) scale(${c},1) translate(${r + 25},0)`);
      outer.setAttribute('display', c >= 0 ? 'inline' : 'none');
      inner.setAttribute('display', c < 0 ? 'inline' : 'none');
    }
    setLid(0);
    return { G, face, setLid, setCrown: a => knurl.setAttribute('transform', `translate(${((a % 18) + 18) % 18 - 9},0)`), crown, chain };
  };

  // ---------- pigeon (feet at 0,0, facing right) ----------
  K.pigeon = function (parent, x, y, s, o) {
    o = o || {};
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    const body = g(G), headG = g(body), wingG = g(body);
    const col = o.col || '#9aa3ad';
    for (const fx of [-8, 8]) el('path', { d: `M ${fx} -18 V 0 l 8 0`, stroke: '#d9735a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, G);
    el('path', O({ d: 'M -60 -40 L -84 -30 L -58 -22 Z', fill: C.shade(col, -0.2), 'stroke-width': 3 }), body);
    el('ellipse', O({ cx: -6, cy: -40, rx: 52, ry: 30, fill: col, 'stroke-width': 3.5 }), body);
    el('circle', O({ cx: 34, cy: -70, r: 20, fill: C.shade(col, -0.1), 'stroke-width': 3.5 }), headG);
    el('path', { d: 'M 18 -56 Q 30 -40 46 -54', stroke: '#6fbf9a', 'stroke-width': 7, fill: 'none', opacity: 0.8 }, headG);
    el('circle', { cx: 40, cy: -74, r: 4, fill: '#16100d' }, headG);
    el('path', O({ d: 'M 52 -72 l 14 4 l -14 4 z', fill: '#e8b04a', 'stroke-width': 2 }), headG);
    const wing = el('path', O({ d: 'M -40 -48 Q 0 -66 24 -44 Q -4 -30 -40 -36 Z', fill: C.shade(col, -0.12), 'stroke-width': 3 }), wingG);
    return {
      G, set: st => {
        G.setAttribute('transform', `translate(${st.x === undefined ? x : st.x},${st.y === undefined ? y : st.y}) scale(${s * (st.flip ? -1 : 1)},${s})`);
        headG.setAttribute('transform', `rotate(${(st.peck || 0) * 40},20,-50)`);
        const f = st.flap || 0;
        wing.setAttribute('d', f ? `M -30 -48 Q -10 ${-48 - 90 * f} 30 ${-60 - 60 * f} Q 10 -46 -30 -40 Z` : 'M -40 -48 Q 0 -66 24 -44 Q -4 -30 -40 -36 Z');
      },
    };
  };

  // ---------- fountain (base centre at x,y) ----------
  K.fountain = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('ellipse', O({ cx: 0, cy: -30, rx: 300, ry: 70, fill: '#cdbfa6' }), G);
    el('path', O({ d: 'M -300 -30 V -90 A 300 70 0 0 1 300 -90 V -30 A 300 70 0 0 1 -300 -30 Z', fill: '#e2d6bf' }), G);
    el('ellipse', O({ cx: 0, cy: -90, rx: 270, ry: 56, fill: '#7cc3d8' }), G);
    el('rect', O({ x: -30, y: -330, width: 60, height: 250, fill: '#e2d6bf' }), G);
    el('ellipse', O({ cx: 0, cy: -330, rx: 120, ry: 30, fill: '#7cc3d8', stroke: C.OUT }), G);
    const water = g(G);
    const arcs = [];
    for (const sx of [-1, 1]) for (const k of [0, 1]) arcs.push(el('path', { d: `M 0 -350 Q ${sx * (90 + k * 60)} ${-440 - k * 30} ${sx * (150 + k * 80)} -100`, stroke: '#bfe7f2', 'stroke-width': 10 - k * 3, fill: 'none', 'stroke-dasharray': '30 22', 'stroke-linecap': 'round' }, water));
    return { G, set: t => arcs.forEach((a, i) => a.setAttribute('stroke-dashoffset', -t * 120 - i * 13)) };
  };

  // ---------- Portuguese pavement (wavy black & white calçada) ----------
  K.calcada = function (parent, y, h) {
    const G = g(parent);
    el('rect', O({ x: -1600, y, width: 4300, height: h, fill: '#efe7d6' }), G);
    for (let k = 0; k < 10; k++) {
      const yy = y + 40 + k * k * 9 + k * 20, amp = 14 + k * 4, wl = 160 + k * 40;
      let d = `M -1600 ${yy}`; for (let xx = -1600; xx <= 2700; xx += wl / 2) d += ` q ${wl / 4} ${(Math.floor(xx / (wl / 2)) % 2 ? -1 : 1) * amp} ${wl / 2} 0`;
      el('path', { d, stroke: '#3a3330', 'stroke-width': 10 + k * 2.5, fill: 'none', opacity: 0.85 }, G);
    }
    el('rect', { x: -1600, y, width: 4300, height: 20, fill: '#000', opacity: 0.1 }, G);
    return G;
  };

  // ---------- streetlamp ----------
  K.lamppost = function (parent, x, y, s) {
    const G = g(parent, { transform: `translate(${x},${y}) scale(${s})` });
    el('rect', O({ x: -10, y: -520, width: 20, height: 520, fill: '#2f3a3a' }), G);
    el('rect', O({ x: -26, y: -40, width: 52, height: 40, rx: 6, fill: '#2f3a3a' }), G);
    el('path', O({ d: 'M -40 -520 L -28 -600 L 28 -600 L 40 -520 Z', fill: '#f6e7b5' }), G);
    el('path', O({ d: 'M -50 -600 L 0 -640 L 50 -600 Z', fill: '#2f3a3a' }), G);
    return G;
  };
})();
