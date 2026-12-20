/* Cartoon 2D rig + illustration helpers (SVG). Deterministic: every frame is set from time only.
   Style: flat vector, thin dark-brown outlines, big round heads, big round eyes, soft cel shading. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = (window.Cartoon = window.Cartoon || {});
  C.OUT = '#3b241a';
  C.SW = 4;

  // ---------- tiny utils ----------
  C.el = function (tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  C.g = (parent, attrs) => C.el('g', attrs, parent);
  C.rng = function (seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  C.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  C.lerp = (a, b, k) => a + (b - a) * k;
  C.smooth = k => { k = C.clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  C.ease = k => { k = C.clamp(k, 0, 1); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  C.easeOut = k => 1 - Math.pow(1 - C.clamp(k, 0, 1), 3);
  // keyframes: [[t, value], ...] with smooth easing between
  C.key = function (keys, t, ease) {
    ease = ease || C.ease;
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
        const k = ease((t - t0) / (t1 - t0));
        if (typeof v0 === 'number') return C.lerp(v0, v1, k);
        if (Array.isArray(v0)) return v0.map((v, j) => C.lerp(v, v1[j], k));
        return k < 0.5 ? v0 : v1;
      }
    }
    return keys[keys.length - 1][1];
  };
  C.shade = function (hex, k) { // k<0 darker, k>0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  };
  const O = (extra) => Object.assign({ stroke: C.OUT, 'stroke-width': C.SW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, extra || {});
  C.O = O;
  let uid = 0; C.uid = p => (p || 'c') + (++uid);

  // rounded capsule (limb) from (0,0) down to (0,len)
  function limbPath(w, len, w2) {
    w2 = w2 === undefined ? w : w2;
    const a = w / 2, b = w2 / 2;
    return `M ${-a} 0 L ${-b} ${len} A ${b} ${b} 0 0 0 ${b} ${len} L ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
  }
  C.limbPath = limbPath;

  // 2-bone IK in 2D (angles in degrees, 0 = pointing down +y). Returns {a1, a2} where a2 is relative.
  // 2-bone IK in 2D. Angle convention: 0 = pointing down (+y); svg rotate(deg). Returns {a1, a2(relative)}.
  C.ik = function (sx, sy, tx, ty, l1, l2, bend) {
    let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy);
    const md = (l1 + l2) * 0.999; if (d > md) { dx *= md / d; dy *= md / d; d = md; }
    const mn = Math.abs(l1 - l2) + 1; if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
    const base = Math.atan2(dx, dy);
    const A = Math.acos(C.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const phi1 = base + (bend || 1) * A;
    const ex = sx + l1 * Math.sin(phi1), ey = sy + l1 * Math.cos(phi1);
    const phi2 = Math.atan2(sx + dx - ex, sy + dy - ey);
    const deg = 180 / Math.PI;
    return { a1: -phi1 * deg, a2: -(phi2 - phi1) * deg };
  };
  // IK choosing the elbow that hangs lower (natural for arms); prefer outward when nearly level
  C.ikDown = function (sx, sy, tx, ty, l1, l2, out) {
    const a = C.ik(sx, sy, tx, ty, l1, l2, 1), b = C.ik(sx, sy, tx, ty, l1, l2, -1);
    const ey = s => sy + l1 * Math.cos(-s.a1 * Math.PI / 180), ex = s => sx + l1 * Math.sin(-s.a1 * Math.PI / 180);
    const score = s => ey(s) + (out ? out * (ex(s) - sx) * 0.6 : 0);
    return score(a) >= score(b) ? a : b;
  };
  // ---------- CHARACTER ----------
  // spec: see SPEC in compositions. Coordinates: feet at (0,0), up is -y. Total ~ 560 tall at scale 1.
  C.makeChar = function (parent, spec) {
    const S = Object.assign({
      skin: '#e0a87e', hair: '#3a2318', iris: '#6b4a2e', shirt: '#5f6e3d', pants: '#3e5680', shoes: '#2e2a2a',
      face: 'round', hairStyle: 'short', shirtStyle: 'tee', body: 1, height: 1, headScale: 1, extras: [],
    }, spec);
    const skinS = C.shade(S.skin, -0.16), shirtS = C.shade(S.shirt, -0.2), pantsS = C.shade(S.pants, -0.2), hairS = C.shade(S.hair, -0.25), hairL = C.shade(S.hair, 0.18);
    const id = C.uid('ch');
    const R = {};
    const root = C.g(parent, { id: S.id || id });
    R.shadow = C.el('ellipse', { cx: 0, cy: 6, rx: 95 * S.body, ry: 16, fill: '#2a1a10', opacity: 0.22 }, root);
    const flipG = C.g(root);
    const bodyG = C.g(flipG);
    R.root = root; R.flipG = flipG; R.spec = S;
    const H = S.height, Wb = S.body;
    const legLen = 150 * H, hipY = -legLen - 8, torsoH = 175 * H, shY = hipY - torsoH + 18, neckY = hipY - torsoH;
    const torsoW = 128 * Wb, armW = 30 * Math.min(1.15, Wb), upLen = 78 * H, foLen = 74 * H;
    R.dims = { legLen, hipY, torsoH, shY, neckY, torsoW, upLen, foLen };

    // back hair (long styles) drawn behind everything
    const backHairG = C.g(bodyG);

    // legs
    const mkLeg = (side) => {
      const hip = C.g(bodyG); const knee = C.g(hip); const footG = C.g(knee);
      const half = legLen / 2;
      C.el('path', O({ d: limbPath(46 * Wb, half + 6), fill: S.pants }), hip);
      C.el('path', O({ d: limbPath(44 * Wb, half - 4, 42 * Wb), fill: S.pants }), knee);
      C.el('path', { d: `M ${side * 6} 6 L ${side * 6} ${half - 8}`, stroke: pantsS, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.55 }, knee);
      // shoe: rounded, toes slightly outward
      C.el('path', O({ d: `M -26 -6 Q -28 14 -16 16 L 24 16 Q 34 14 30 -2 Q 20 -16 0 -14 Q -22 -14 -26 -6 Z`, fill: S.shoes, transform: `translate(${side * 3},0)` }), footG);
      C.el('path', { d: 'M -16 10 L 20 10', stroke: C.shade(S.shoes, 0.35), 'stroke-width': 3, 'stroke-linecap': 'round' }, footG);
      return { hip, knee, footG, half };
    };
    R.legR = mkLeg(-1); R.legL = mkLeg(1);

    // back arm (character's left when facing camera is screen right) — both arms drawn in front of torso edges for this style
    const mkArm = (side) => {
      const sh = C.g(bodyG); const el = C.g(sh); const hand = C.g(el);
      const sleeve = S.shirtStyle === 'tank' ? null : S.shirtStyle === 'long' || S.shirtStyle === 'plaid' || S.shirtStyle === 'hoodie' || S.shirtStyle === 'cardigan' || S.shirtStyle === 'jacket';
      C.el('path', O({ d: limbPath(armW, upLen + 4), fill: S.shirtStyle === 'tank' ? S.skin : S.shirt }), sh);
      if (!sleeve && S.shirtStyle !== 'tank') C.el('path', O({ d: limbPath(armW - 4, upLen * 0.45, armW - 6), fill: S.skin, transform: `translate(0,${upLen * 0.55})`, 'stroke-width': 0 }), sh);
      if (!sleeve && S.shirtStyle !== 'tank') C.el('path', { d: `M ${-armW / 2 - 1} ${upLen * 0.55} L ${armW / 2 + 1} ${upLen * 0.55}`, stroke: C.OUT, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, sh);
      if (!sleeve && S.shirtStyle !== 'tank') C.el('path', { d: `M ${-armW / 2} ${upLen * 0.55} L ${-armW / 2} ${upLen + 2} M ${armW / 2} ${upLen * 0.55} L ${armW / 2} ${upLen + 2}`, stroke: C.OUT, 'stroke-width': C.SW, 'stroke-linecap': 'round' }, sh);
      C.el('path', O({ d: limbPath(armW - 3, foLen, armW - 7), fill: sleeve ? S.shirt : S.skin }), el);
      if (sleeve) C.el('path', O({ d: `M ${-armW / 2 + 1} ${foLen - 8} L ${armW / 2 - 1} ${foLen - 8}`, fill: 'none', 'stroke-width': 3 }), el);
      // hand: mitten circle + thumb
      const handShape = C.g(hand);
      C.el('circle', O({ cx: 0, cy: 6, r: 17 * Math.min(1.1, Wb), fill: S.skin }), handShape);
      const thumb = C.el('path', O({ d: `M ${side * 8} -2 q ${side * 14} -2 ${side * 14} 9 q 0 8 ${-side * 9} 6`, fill: S.skin }), handShape);
      R['thumb' + (side > 0 ? 'L' : 'R')] = thumb;
      // finger nubs (for guitar fretting) hidden by default
      const fingers = C.g(hand, { opacity: 0 });
      const fn = [];
      for (let i = 0; i < 4; i++) fn.push(C.el('path', O({ d: limbPath(9, 18), fill: S.skin, 'stroke-width': 3, transform: `translate(${-12 + i * 8},${12})` }), fingers));
      return { sh, el, hand, handShape, fingers, fn };
    };
    // torso
    const torsoG = C.g(bodyG);
    R.torso = torsoG;
    const tw = torsoW / 2, tb = 12;
    const torsoPath = S.shirtStyle === 'dress'
      ? `M ${-tw + 8} ${neckY + 6} Q 0 ${neckY - 6} ${tw - 8} ${neckY + 6} Q ${tw + 6} ${neckY + 20} ${tw + 2} ${neckY + 60} L ${tw + 26} ${hipY + 40} Q 0 ${hipY + 52} ${-tw - 26} ${hipY + 40} L ${-tw - 2} ${neckY + 60} Q ${-tw - 6} ${neckY + 20} ${-tw + 8} ${neckY + 6} Z`
      : `M ${-tw + 8} ${neckY + 6} Q 0 ${neckY - 6} ${tw - 8} ${neckY + 6} Q ${tw + 4} ${neckY + 18} ${tw} ${neckY + 50} L ${tw - 4} ${hipY + tb} Q 0 ${hipY + tb + 8} ${-tw + 4} ${hipY + tb} L ${-tw} ${neckY + 50} Q ${-tw - 4} ${neckY + 18} ${-tw + 8} ${neckY + 6} Z`;
    const torsoClip = C.uid('tc');
    const cp = C.el('clipPath', { id: torsoClip }, torsoG); C.el('path', { d: torsoPath }, cp);
    C.el('path', { d: torsoPath, fill: S.shirt }, torsoG);
    const deco = C.g(torsoG, { 'clip-path': `url(#${torsoClip})` });
    // patterns
    if (S.shirtStyle === 'plaid') {
      for (let i = -6; i <= 6; i++) {
        C.el('rect', { x: i * 22 - 4, y: neckY - 10, width: 8, height: torsoH + 40, fill: C.shade(S.shirt, -0.35), opacity: 0.55 }, deco);
        C.el('rect', { x: -tw - 30, y: neckY + 10 + (i + 6) * 22, width: torsoW + 60, height: 8, fill: C.shade(S.shirt, -0.35), opacity: 0.45 }, deco);
      }
    }
    if (S.shirtStyle === 'stripes') for (let i = 0; i < 10; i++) C.el('rect', { x: -tw - 20, y: neckY + 18 + i * 22, width: torsoW + 40, height: 9, fill: S.stripe || '#fff', opacity: 0.85 }, deco);
    // cel shade on right side
    C.el('path', { d: `M ${tw * 0.45} ${neckY} Q ${tw * 0.7} ${(neckY + hipY) / 2} ${tw * 0.4} ${hipY + 20} L ${tw + 40} ${hipY + 30} L ${tw + 40} ${neckY} Z`, fill: '#000', opacity: 0.12 }, deco);
    if (S.shirtStyle === 'button' || S.shirtStyle === 'plaid' || S.shirtStyle === 'dress') {
      C.el('path', { d: `M 0 ${neckY + 4} L 0 ${hipY + 8}`, stroke: C.OUT, 'stroke-width': 2.5, opacity: 0.6 }, deco);
      for (let i = 0; i < 4; i++) C.el('circle', { cx: 5, cy: neckY + 30 + i * 32, r: 3.5, fill: S.button || '#e8c766', stroke: C.OUT, 'stroke-width': 1.5 }, deco);
      C.el('path', O({ d: `M -22 ${neckY + 2} L 0 ${neckY + 22} L 22 ${neckY + 2}`, fill: 'none', 'stroke-width': 3 }), deco);
    }
    if (S.shirtStyle === 'tee' || S.shirtStyle === 'long') C.el('path', O({ d: `M -24 ${neckY + 1} Q 0 ${neckY + 22} 24 ${neckY + 1}`, fill: 'none', 'stroke-width': 3 }), deco);
    if (S.shirtStyle === 'hoodie') { C.el('path', O({ d: `M -30 ${neckY + 2} Q 0 ${neckY + 30} 30 ${neckY + 2}`, fill: 'none', 'stroke-width': 3 }), deco); C.el('path', { d: `M -8 ${neckY + 22} l -2 40 M 8 ${neckY + 22} l 2 40`, stroke: '#eee', 'stroke-width': 3 }, deco); C.el('path', O({ d: `M -40 ${hipY - 40} h 80 l -6 40 h -68 z`, fill: 'none', 'stroke-width': 2.5 }), deco); }
    if (S.badge) C.el('path', { d: star(0, (neckY + hipY) / 2 - 10, 16, 7), fill: S.badge, stroke: C.OUT, 'stroke-width': 2 }, deco);
    if (S.apron) { C.el('path', O({ d: `M -42 ${neckY + 30} h 84 l 8 ${hipY - neckY + 10} h -100 z`, fill: S.apron, 'stroke-width': 3 }), deco); C.el('rect', O({ x: -14, y: hipY - 50, width: 28, height: 20, rx: 5, fill: '#f0a868', 'stroke-width': 2.5 }), deco); }
    if (S.overall) { C.el('path', O({ d: `M -40 ${hipY - 70} h 80 v 90 h -80 z`, fill: S.overall, 'stroke-width': 3 }), deco); C.el('path', { d: `M -30 ${neckY + 4} L -26 ${hipY - 70} M 30 ${neckY + 4} L 26 ${hipY - 70}`, stroke: S.overall, 'stroke-width': 10 }, deco); }
    if (S.shirtStyle === 'cardigan') { C.el('path', { d: `M -10 ${neckY + 6} L -18 ${hipY + 10} M 10 ${neckY + 6} L 18 ${hipY + 10}`, stroke: C.OUT, 'stroke-width': 3 }, deco); C.el('path', { d: `M -10 ${neckY + 6} L 10 ${neckY + 6} L 18 ${hipY + 10} L -18 ${hipY + 10} Z`, fill: S.under || '#f3ead8' }, deco); }
    if (S.shirtStyle === 'jacket') { C.el('path', { d: `M -14 ${neckY + 4} L 0 ${hipY + 10} L 14 ${neckY + 4} Z`, fill: S.under || '#e9e2d2', stroke: C.OUT, 'stroke-width': 2.5 }, deco); }
    // belt line
    if (S.extras.includes('scarf')) {
      C.el('path', O({ d: `M ${-tw * 0.7} ${neckY - 6} Q 0 ${neckY + 26} ${tw * 0.7} ${neckY - 6} L ${tw * 0.72} ${neckY + 18} Q 0 ${neckY + 50} ${-tw * 0.72} ${neckY + 18} Z`, fill: S.scarf || '#2f8a57', 'stroke-width': 3 }), deco);
      C.el('path', O({ d: `M ${tw * 0.25} ${neckY + 24} L ${tw * 0.5} ${neckY + 110} L ${tw * 0.18} ${neckY + 112} L ${tw * 0.05} ${neckY + 30} Z`, fill: S.scarf || '#2f8a57', 'stroke-width': 3 }), deco);
      for (const k of [0, 1]) C.el('path', { d: `M ${tw * (0.3 + k * 0.05)} ${neckY + 70 + k * 20} l ${tw * 0.2} 0`, stroke: '#fff', 'stroke-width': 4, opacity: 0.5 }, deco);
    }
    if (S.shirtStyle !== 'dress') C.el('path', { d: `M ${-tw + 4} ${hipY + 2} Q 0 ${hipY + 10} ${tw - 4} ${hipY + 2}`, stroke: '#000', 'stroke-width': 3, opacity: 0.25, fill: 'none' }, deco);
    C.el('path', O({ d: torsoPath, fill: 'none' }), torsoG);
    // backpack straps
    if (S.extras.includes('backpack')) {
      C.el('path', O({ d: `M ${-tw + 16} ${neckY + 8} Q ${-tw + 10} ${neckY + 50} ${-tw + 14} ${neckY + 96} L ${-tw + 28} ${neckY + 96} Q ${-tw + 24} ${neckY + 50} ${-tw + 32} ${neckY + 8} Z`, fill: S.strap || '#2b2d33', 'stroke-width': 3 }), torsoG);
      C.el('path', O({ d: `M ${tw - 16} ${neckY + 8} Q ${tw - 10} ${neckY + 50} ${tw - 14} ${neckY + 96} L ${tw - 28} ${neckY + 96} Q ${tw - 24} ${neckY + 50} ${tw - 32} ${neckY + 8} Z`, fill: S.strap || '#2b2d33', 'stroke-width': 3 }), torsoG);
      // pack body visible behind shoulders
      const bp = C.el('path', O({ d: `M ${-tw - 6} ${neckY + 14} Q ${-tw - 16} ${neckY + 80} ${-tw - 4} ${hipY - 6} L ${-tw + 4} ${hipY - 6} L ${-tw + 4} ${neckY + 14} Z`, fill: S.bag || '#33363d', 'stroke-width': 3 }), bodyG);
      bodyG.insertBefore(bp, bodyG.firstChild);
      const bp2 = C.el('path', O({ d: `M ${tw + 6} ${neckY + 14} Q ${tw + 16} ${neckY + 80} ${tw + 4} ${hipY - 6} L ${tw - 4} ${hipY - 6} L ${tw - 4} ${neckY + 14} Z`, fill: S.bag || '#33363d', 'stroke-width': 3 }), bodyG);
      bodyG.insertBefore(bp2, bodyG.firstChild);
    }
    R.armR = mkArm(-1); R.armL = mkArm(1);
    // prop layer (guitar sits in front of torso, behind hands) – hands are moved above it later
    R.propG = C.g(bodyG);
    bodyG.insertBefore(R.propG, R.armR.sh);
    R.frontProp = C.g(bodyG); // in front of everything (e.g. guitar when needed)

    // neck + head
    const headPivot = C.g(bodyG);
    const neckG = C.el('path', O({ d: `M -14 ${neckY - 26} L -14 ${neckY + 8} Q 0 ${neckY + 16} 14 ${neckY + 8} L 14 ${neckY - 26} Z`, fill: S.skin }), headPivot);
    C.el('path', { d: `M -12 ${neckY - 4} Q 0 ${neckY + 6} 12 ${neckY - 4}`, stroke: skinS, 'stroke-width': 6, fill: 'none', opacity: 0.8 }, headPivot);
    headPivot.insertBefore(neckG, headPivot.firstChild);
    bodyG.insertBefore(headPivot, R.propG); // head under arms so raised arms read in front
    const head = C.g(headPivot);
    R.headPivot = headPivot; R.head = head;
    const hs = S.headScale;
    const hy = neckY - 92 * hs; // head centre
    R.headCY = hy;
    const hr = 90 * hs;
    let headPath;
    if (S.face === 'oval') headPath = ellipsePath(0, hy, hr * 0.92, hr * 1.06);
    else if (S.face === 'square') headPath = `M ${-hr} ${hy - 10} Q ${-hr} ${hy - hr} 0 ${hy - hr} Q ${hr} ${hy - hr} ${hr} ${hy - 10} Q ${hr} ${hy + hr * 0.75} 0 ${hy + hr * 0.92} Q ${-hr} ${hy + hr * 0.75} ${-hr} ${hy - 10} Z`;
    else if (S.face === 'wide') headPath = ellipsePath(0, hy, hr * 1.06, hr * 0.95);
    else headPath = ellipsePath(0, hy, hr, hr * 0.98);
    // back hair for long styles
    const hb = C.g(head);
    if (S.hairStyle === 'long' || S.hairStyle === 'ponytail' || S.hairStyle === 'long_straight') {
      const len = S.hairStyle === 'ponytail' ? 0 : (S.hairLen || 150);
      if (len) C.el('path', O({ d: `M ${-hr - 8} ${hy - 20} Q ${-hr - 24} ${hy + len * 0.6} ${-hr + 6} ${hy + len} Q 0 ${hy + len + 14} ${hr - 6} ${hy + len} Q ${hr + 24} ${hy + len * 0.6} ${hr + 8} ${hy - 20} Z`, fill: S.hair }), hb);
      if (len) C.el('path', { d: `M ${hr * 0.3} ${hy + 20} Q ${hr * 0.9} ${hy + len * 0.6} ${hr * 0.5} ${hy + len - 4}`, stroke: hairS, 'stroke-width': 6, fill: 'none', opacity: 0.6 }, hb);
    }
    if (S.hairStyle === 'ponytail') C.el('path', O({ d: `M ${hr * 0.6} ${hy - hr * 0.6} Q ${hr * 1.5} ${hy - hr * 0.5} ${hr * 1.25} ${hy + hr * 0.6} Q ${hr * 1.1} ${hy + 10} ${hr * 0.5} ${hy - hr * 0.3} Z`, fill: S.hair }), hb);
    if (S.hairStyle === 'braids') for (const sx of [-1, 1]) {
      const bx = sx * hr * 0.92;
      for (let i = 0; i < 6; i++) C.el('ellipse', O({ cx: bx + sx * (6 + i * 3), cy: hy + 10 + i * 26, rx: 17 - i * 0.8, ry: 18, fill: S.hair, 'stroke-width': 3 }), hb);
      C.el('rect', O({ x: bx + sx * 24 - 10, y: hy + 160, width: 20, height: 12, rx: 5, fill: S.tie || '#e63946', 'stroke-width': 2.5 }), hb);
      C.el('path', O({ d: `M ${bx + sx * 24 - 12} ${hy + 172} L ${bx + sx * 24} ${hy + 200} L ${bx + sx * 24 + 12} ${hy + 172} Z`, fill: S.hair, 'stroke-width': 2.5 }), hb);
    }
    if (S.hairStyle === 'bun') C.el('circle', O({ cx: hr * 0.55, cy: hy - hr * 0.85, r: hr * 0.32, fill: S.hair }), hb);
    if (S.hairStyle === 'grandma') { C.el('circle', O({ cx: 0, cy: hy - hr * 0.95, r: hr * 0.36, fill: S.hair }), hb); }
    if (S.extras.includes('hood')) C.el('path', O({ d: `M ${-hr * 1.2} ${hy + hr * 0.5} Q ${-hr * 1.32} ${hy - hr * 1.3} 0 ${hy - hr * 1.28} Q ${hr * 1.32} ${hy - hr * 1.3} ${hr * 1.2} ${hy + hr * 0.5} Q ${hr * 0.9} ${hy + hr * 1.05} 0 ${hy + hr * 1.1} Q ${-hr * 0.9} ${hy + hr * 1.05} ${-hr * 1.2} ${hy + hr * 0.5} Z`, fill: C.shade(S.hood, -0.12) }), hb);
    // ears
    const earL = C.el('path', O({ d: `M ${hr - 6} ${hy - 6} q 22 -6 20 14 q -2 18 -20 12 z`, fill: S.skin }), head);
    const earR = C.el('path', O({ d: `M ${-hr + 6} ${hy - 6} q -22 -6 -20 14 q 2 18 20 12 z`, fill: S.skin }), head);
    R.ears = [earL, earR];
    const headClip = C.uid('hc');
    const hcp = C.el('clipPath', { id: headClip }, head); C.el('path', { d: headPath }, hcp);
    C.el('path', { d: headPath, fill: S.skin }, head);
    const faceShade = C.g(head, { 'clip-path': `url(#${headClip})` });
    R.faceShade = C.el('ellipse', { cx: hr * 0.95, cy: hy + 10, rx: hr * 0.42, ry: hr * 1.25, fill: skinS, opacity: 0.32 }, faceShade);
    C.el('ellipse', { cx: 0, cy: hy + hr * 1.05, rx: hr * 0.9, ry: hr * 0.35, fill: skinS, opacity: 0.35 }, faceShade);
    // pale overlay (eerie)
    R.pale = C.el('path', { d: headPath, fill: '#9aa3a6', opacity: 0 }, head);
    C.el('path', O({ d: headPath, fill: 'none' }), head);
    // face group (features shift with head turn)
    const face = C.g(head);
    R.face = face;
    const eyeY = hy + 4 * hs, eyeDX = 34 * hs, er = 25 * hs * (S.eyeScale || 1);
    R.eyes = [];
    for (const sx of [-1, 1]) {
      const eg = C.g(face, { transform: `translate(${sx * eyeDX},${eyeY})` });
      const clipId = C.uid('ec');
      const ecp = C.el('clipPath', { id: clipId }, eg); C.el('circle', { cx: 0, cy: 0, r: er }, ecp);
      const white = C.el('circle', { cx: 0, cy: 0, r: er, fill: '#fbf7ef' }, eg);
      const inner = C.g(eg, { 'clip-path': `url(#${clipId})` });
      const pupG = C.g(inner);
      const iris = C.el('circle', { cx: 0, cy: 0, r: er * 0.6, fill: S.iris, stroke: C.shade(S.iris, -0.45), 'stroke-width': 2.5 }, pupG);
      const pupil = C.el('circle', { cx: 0, cy: 0, r: er * 0.32, fill: '#16100d' }, pupG);
      C.el('circle', { cx: -er * 0.2, cy: -er * 0.22, r: er * 0.15, fill: '#fff' }, pupG);
      C.el('circle', { cx: er * 0.18, cy: er * 0.2, r: er * 0.07, fill: '#fff', opacity: 0.85 }, pupG);
      // lids
      const lid = C.el('rect', { x: -er - 2, y: -er * 3, width: er * 2 + 4, height: er * 2, fill: S.skin }, inner);
      const lidLine = C.el('path', { d: `M ${-er} 0 L ${er} 0`, stroke: C.OUT, 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0 }, eg);
      const lowLid = C.el('rect', { x: -er - 2, y: er, width: er * 2 + 4, height: er * 2, fill: S.skin }, inner);
      C.el('circle', O({ cx: 0, cy: 0, r: er, fill: 'none', 'stroke-width': 4.5 }), eg);
      R.eyes.push({ g: eg, pupG, lid, lowLid, lidLine, er, sx, iris, pupil, white });
    }
    if (S.extras.includes('glasses')) {
      const gl = C.g(face);
      for (const sx of [-1, 1]) C.el('circle', { cx: sx * eyeDX, cy: eyeY, r: er + 8, fill: 'none', stroke: '#6d4b33', 'stroke-width': 4 }, gl);
      C.el('path', { d: `M ${-eyeDX + er + 8} ${eyeY - 2} Q 0 ${eyeY - 10} ${eyeDX - er - 8} ${eyeY - 2}`, stroke: '#6d4b33', 'stroke-width': 4, fill: 'none' }, gl);
    }
    // brows
    R.brows = [];
    for (const sx of [-1, 1]) {
      const b = C.el('path', { d: `M -14 0 Q 0 -6 14 0`, stroke: S.brow || C.shade(S.hair, -0.1), 'stroke-width': 6 * hs, 'stroke-linecap': 'round', fill: 'none' }, face);
      R.brows.push({ el: b, sx, x: sx * eyeDX, y: eyeY - er - 16 * hs });
    }
    // nose
    C.el('path', { d: `M -5 ${hy + 34 * hs} Q 0 ${hy + 40 * hs} 6 ${hy + 34 * hs}`, stroke: C.shade(S.skin, -0.35), 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' }, face);
    // cheeks
    if (!S.noBlush) for (const sx of [-1, 1]) C.el('ellipse', { cx: sx * (eyeDX + 14), cy: hy + 40 * hs, rx: 13, ry: 7, fill: '#e2796a', opacity: 0.28 }, face);
    if (S.freckles) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) C.el('circle', { cx: sx * (eyeDX + 4 + i * 7), cy: hy + 34 * hs + (i % 2) * 5, r: 2, fill: '#a5643f', opacity: 0.6 }, face);
    // mouth
    R.mouthG = C.g(face, { transform: `translate(0,${hy + 58 * hs})` });
    R.mouth = C.el('path', O({ d: '', fill: '#6e2a22', 'stroke-width': 3.5 }), R.mouthG);
    R.teeth = C.el('path', { d: '', fill: '#fff' }, R.mouthG);
    if (S.extras.includes('mustache')) C.el('path', O({ d: `M -26 ${hy + 50 * hs} Q -14 ${hy + 40 * hs} 0 ${hy + 46 * hs} Q 14 ${hy + 40 * hs} 26 ${hy + 50 * hs} Q 14 ${hy + 56 * hs} 0 ${hy + 50 * hs} Q -14 ${hy + 56 * hs} -26 ${hy + 50 * hs} Z`, fill: S.hair, 'stroke-width': 2.5 }), face);
    if (S.extras.includes('beard')) C.el('path', O({ d: `M ${-hr * 0.85} ${hy + 10} Q ${-hr * 0.8} ${hy + hr * 1.05} 0 ${hy + hr * 1.12} Q ${hr * 0.8} ${hy + hr * 1.05} ${hr * 0.85} ${hy + 10} Q ${hr * 0.5} ${hy + hr * 0.75} 0 ${hy + hr * 0.62} Q ${-hr * 0.5} ${hy + hr * 0.75} ${-hr * 0.85} ${hy + 10} Z`, fill: S.hair, 'stroke-width': 3, opacity: 0.95 }), face);
    if (S.extras.includes('stubble')) C.el('path', { d: `M ${-hr * 0.7} ${hy + 30} Q 0 ${hy + hr * 1.25} ${hr * 0.7} ${hy + 30} Q 0 ${hy + hr * 0.9} ${-hr * 0.7} ${hy + 30} Z`, fill: S.hair, opacity: 0.18 }, face);
    // front hair
    const hf = C.g(head);
    R.hairFront = hf;
    drawHair(hf, S, hr, hy, hairS, hairL);
    if (S.extras.includes('hood')) {
      const cy = hy + hr * 0.2, R1 = hr * 1.18, R2 = hr * 0.96;
      C.el('path', O({ d: `M ${-R1} ${cy} A ${R1} ${R1 * 1.05} 0 0 1 ${R1} ${cy} L ${R2} ${cy - 6} A ${R2} ${R2 * 0.92} 0 0 0 ${-R2} ${cy - 6} Z`, fill: S.hood }), hf);
    }
    if (S.extras.includes('cap')) {
      C.el('path', O({ d: `M ${-hr - 4} ${hy - hr * 0.35} Q ${-hr} ${hy - hr * 1.15} 0 ${hy - hr * 1.12} Q ${hr} ${hy - hr * 1.15} ${hr + 4} ${hy - hr * 0.35} Z`, fill: S.capColor || '#c0392b' }), hf);
      C.el('path', O({ d: `M ${-hr * 0.2} ${hy - hr * 0.4} Q ${hr * 0.8} ${hy - hr * 0.62} ${hr * 1.55} ${hy - hr * 0.38} Q ${hr * 0.9} ${hy - hr * 0.25} ${-hr * 0.2} ${hy - hr * 0.4} Z`, fill: C.shade(S.capColor || '#c0392b', -0.2) }), hf);
    }
    R.hy = hy; R.hr = hr; R.bodyG = bodyG;
    R.set = st => poseChar(R, st || {});
    R.set({});
    return R;
  };

  function ellipsePath(cx, cy, rx, ry) { return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`; }
  function star(cx, cy, r1, r2) { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) + ' '; } return d + 'Z'; }
  C.star = star; C.ellipsePath = ellipsePath;

  function drawHair(g, S, hr, hy, hairS, hairL) {
    const st = S.hairStyle, col = S.hair;
    const P = (d, f) => C.el('path', O({ d, fill: f || col }), g);
    const hl = d => C.el('path', { d, stroke: hairL, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.55 }, g);
    if (st === 'bald') { P(`M ${-hr - 2} ${hy + 4} Q ${-hr - 6} ${hy - hr * 0.45} ${-hr * 0.72} ${hy - hr * 0.55} L ${-hr * 0.66} ${hy + 4} Z`); P(`M ${hr + 2} ${hy + 4} Q ${hr + 6} ${hy - hr * 0.45} ${hr * 0.72} ${hy - hr * 0.55} L ${hr * 0.66} ${hy + 4} Z`); return; }
    if (st === 'short' || st === 'messy') {
      // swoopy fringe like the reference dad/son
      P(`M ${-hr - 4} ${hy + 6} Q ${-hr - 14} ${hy - hr * 1.05} ${-hr * 0.1} ${hy - hr * 1.12} Q ${hr * 0.95} ${hy - hr * 1.12} ${hr + 6} ${hy - hr * 0.1} Q ${hr + 4} ${hy + 10} ${hr - 6} ${hy + 8} Q ${hr * 0.86} ${hy - hr * 0.4} ${hr * 0.55} ${hy - hr * 0.52} Q ${hr * 0.15} ${hy - hr * 0.3} ${-hr * 0.35} ${hy - hr * 0.5} Q ${-hr * 0.72} ${hy - hr * 0.35} ${-hr * 0.82} ${hy + 8} Z`);
      if (st === 'messy') { P(`M ${-hr * 0.55} ${hy - hr * 0.98} q 6 -22 30 -18 q -4 14 -16 22 z`); P(`M ${-hr * 0.05} ${hy - hr * 1.08} q 14 -20 34 -8 q -10 10 -26 14 z`); P(`M ${-hr * 0.42} ${hy - hr * 0.5} q 26 18 54 -6 q -6 -6 -14 -4 q -14 12 -40 10 z`); }
      hl(`M ${-hr * 0.55} ${hy - hr * 0.85} Q ${-hr * 0.1} ${hy - hr * 1.02} ${hr * 0.35} ${hy - hr * 0.9}`);
      return;
    }
    if (st === 'curly') {
      const r = C.rng(S.seed || 5);
      for (let i = 0; i < 16; i++) { const a = Math.PI * (1.0 + i / 15), x = Math.cos(a) * hr * 0.95, y = hy + Math.sin(a) * hr * 1.0; C.el('circle', O({ cx: x, cy: y, r: 22 + r() * 10, fill: col }), g); }
      C.el('ellipse', { cx: 0, cy: hy - hr * 0.72, rx: hr * 0.9, ry: hr * 0.35, fill: col }, g);
      return;
    }
    if (st === 'long' || st === 'long_straight' || st === 'ponytail' || st === 'bun' || st === 'braids') {
      // center-part bangs framing the face (reference mom/daughter)
      P(`M ${-hr - 6} ${hy + 40} Q ${-hr - 16} ${hy - hr * 1.1} 0 ${hy - hr * 1.1} Q ${hr + 16} ${hy - hr * 1.1} ${hr + 6} ${hy + 40} Q ${hr - 4} ${hy + 46} ${hr - 12} ${hy + 30} Q ${hr * 0.85} ${hy - hr * 0.5} ${hr * 0.08} ${hy - hr * 0.62} L 0 ${hy - hr * 0.7} L ${-hr * 0.08} ${hy - hr * 0.62} Q ${-hr * 0.85} ${hy - hr * 0.5} ${-hr + 12} ${hy + 30} Q ${-hr + 4} ${hy + 46} ${-hr - 6} ${hy + 40} Z`);
      hl(`M ${-hr * 0.7} ${hy - hr * 0.6} Q ${-hr * 0.4} ${hy - hr * 0.95} ${-hr * 0.05} ${hy - hr * 0.95}`);
      return;
    }
    if (st === 'grandma') {
      P(`M ${-hr - 6} ${hy + 10} Q ${-hr - 14} ${hy - hr * 1.12} 0 ${hy - hr * 1.12} Q ${hr + 14} ${hy - hr * 1.12} ${hr + 6} ${hy + 10} Q ${hr * 0.6} ${hy - hr * 0.62} 0 ${hy - hr * 0.6} Q ${-hr * 0.6} ${hy - hr * 0.62} ${-hr - 6} ${hy + 10} Z`);
      for (let i = -3; i <= 3; i++) hl(`M ${i * 18} ${hy - hr * 1.05} q 6 18 0 34`);
      return;
    }
    if (st === 'buzz') { P(`M ${-hr} ${hy - 4} Q ${-hr - 4} ${hy - hr * 1.04} 0 ${hy - hr * 1.06} Q ${hr + 4} ${hy - hr * 1.04} ${hr} ${hy - 4} Q ${hr * 0.8} ${hy - hr * 0.62} 0 ${hy - hr * 0.66} Q ${-hr * 0.8} ${hy - hr * 0.62} ${-hr} ${hy - 4} Z`); return; }
  }

  // ---- mouth shapes ----
  const MOUTHS = {
    smile: (w) => ({ d: `M ${-w} -4 Q 0 ${w * 0.7} ${w} -4`, fill: 'none' }),
    bigsmile: (w) => ({ d: `M ${-w * 1.1} -6 Q 0 -2 ${w * 1.1} -6 Q ${w * 0.9} ${w * 1.1} 0 ${w * 1.15} Q ${-w * 0.9} ${w * 1.1} ${-w * 1.1} -6 Z`, teeth: `M ${-w * 0.9} -4 Q 0 0 ${w * 0.9} -4 L ${w * 0.8} 4 Q 0 8 ${-w * 0.8} 4 Z` }),
    neutral: (w) => ({ d: `M ${-w * 0.7} 0 Q 0 3 ${w * 0.7} 0`, fill: 'none' }),
    frown: (w) => ({ d: `M ${-w * 0.8} 6 Q 0 -6 ${w * 0.8} 6`, fill: 'none' }),
    flat: (w) => ({ d: `M ${-w * 0.6} 2 L ${w * 0.6} 2`, fill: 'none' }),
    // talking visemes: open amount k
    open: (w, k) => ({ d: `M ${-w * 0.8} -2 Q 0 ${-3 - k * 2} ${w * 0.8} -2 Q ${w * 0.7} ${4 + k * 22} 0 ${6 + k * 24} Q ${-w * 0.7} ${4 + k * 22} ${-w * 0.8} -2 Z`, teeth: k > 0.3 ? `M ${-w * 0.6} -1 Q 0 -3 ${w * 0.6} -1 L ${w * 0.5} 4 Q 0 5 ${-w * 0.5} 4 Z` : '' }),
    O: (w, k) => ({ d: ellipsePath(0, 6, w * 0.38, 7 + k * 12) }),
    E: (w, k) => ({ d: `M ${-w * 0.9} -2 Q 0 -4 ${w * 0.9} -2 Q ${w * 0.8} ${6 + k * 10} 0 ${8 + k * 10} Q ${-w * 0.8} ${6 + k * 10} ${-w * 0.9} -2 Z`, teeth: `M ${-w * 0.7} -1 Q 0 -3 ${w * 0.7} -1 L ${w * 0.6} 4 Q 0 5 ${-w * 0.6} 4 Z` }),
    U: (w, k) => ({ d: ellipsePath(0, 4, w * 0.28, 5 + k * 6) }),
    M: (w) => ({ d: `M ${-w * 0.55} 2 Q 0 0 ${w * 0.55} 2`, fill: 'none' }),
    wow: (w, k) => ({ d: ellipsePath(0, 10, w * 0.45, 12 + k * 10) }),
    scared: (w, k) => ({ d: `M ${-w * 0.8} 4 Q 0 -6 ${w * 0.8} 4 Q ${w * 0.7} ${14 + k * 10} 0 ${14 + k * 12} Q ${-w * 0.7} ${14 + k * 10} ${-w * 0.8} 4 Z`, teeth: `M ${-w * 0.6} 2 Q 0 -3 ${w * 0.6} 2 L ${w * 0.5} 6 Q 0 3 ${-w * 0.5} 6 Z` }),
  };

  function poseChar(R, st) {
    const S = R.spec;
    const x = st.x || 0, y = st.y || 0, sc = st.scale || 1, flip = st.flip ? -1 : 1;
    R.root.setAttribute('transform', `translate(${x},${y}) scale(${sc * flip},${sc})${st.rot ? ` rotate(${st.rot})` : ''}`);
    R.root.setAttribute('opacity', st.opacity === undefined ? 1 : st.opacity);
    const D = R.dims;
    const bob = st.bob || 0, lean = st.lean || 0, squash = st.squash || 0;
    R.bodyG.setAttribute('transform', `translate(0,${bob}) rotate(${lean},0,${D.hipY}) scale(${1 + squash * 0.5},${1 - squash})`);
    // legs
    const legs = st.legs || {};
    const setLeg = (L, side, p) => {
      p = p || {};
      const hx = side * 22 * S.body;
      L.hip.setAttribute('transform', `translate(${hx},${D.hipY - 4}) rotate(${p.hip || 0})`);
      L.knee.setAttribute('transform', `translate(0,${L.half}) rotate(${p.knee || 0})`);
      L.footG.setAttribute('transform', `translate(0,${L.half - 2}) rotate(${p.foot || 0})`);
    };
    setLeg(R.legL, 1, legs.L); setLeg(R.legR, -1, legs.R);
    // arms: angles degrees; 0 = down. L arm at screen right (+x)
    const arms = st.arms || {};
    const setArm = (A, side, p) => {
      p = p || {};
      const sx = side * (D.torsoW / 2 + 1);
      A.sh.setAttribute('transform', `translate(${sx},${D.shY}) rotate(${p.sh === undefined ? side * -8 : p.sh})`);
      A.el.setAttribute('transform', `translate(0,${D.upLen}) rotate(${p.el === undefined ? side * 6 : p.el})`);
      A.hand.setAttribute('transform', `translate(0,${D.foLen}) rotate(${p.hand || 0})`);
      A.fingers.setAttribute('opacity', p.fingers ? 1 : 0);
      if (p.fingers) A.fn.forEach((f, i) => f.setAttribute('transform', `translate(${-12 + i * 8},${8 + (p.fingers[i] || 0) * 6}) scale(1,${0.8 + (p.fingers[i] || 0) * 0.3})`));
    };
    setArm(R.armL, 1, arms.L); setArm(R.armR, -1, arms.R);
    // head
    const turn = st.turn || 0, tilt = st.tilt || 0, nod = st.nod || 0;
    R.headPivot.setAttribute('transform', `rotate(${tilt},0,${D.neckY}) translate(${turn * 4},${nod})`);
    R.face.setAttribute('transform', `translate(${turn * R.hr * 0.32},${(st.look ? st.look[1] : 0) * 4 + nod * 0.3})`);
    R.hairFront.setAttribute('transform', `translate(${turn * R.hr * 0.12},0)`);
    R.ears[0].setAttribute('transform', `translate(${-Math.max(0, turn) * 18 + Math.max(0, -turn) * 6},0)`);
    R.ears[1].setAttribute('transform', `translate(${-Math.min(0, turn) * 18 + Math.min(0, turn) * 6},0)`);
    R.ears[0].setAttribute('opacity', turn > 0.6 ? 0 : 1); R.ears[1].setAttribute('opacity', turn < -0.6 ? 0 : 1);
    R.faceShade.setAttribute('cx', R.hr * (0.95 - turn * 0.6));
    // eyes
    const blink = C.clamp(st.blink || 0, 0, 1), wide = st.wide || 0, squint = st.squint || 0;
    const lk = st.look || [0, 0];
    R.eyes.forEach(E => {
      const near = turn * E.sx; // far eye squashes
      const sxk = 1 - Math.max(0, near) * 0.25;
      E.g.setAttribute('transform', `translate(${E.sx * 34 * S.headScale * (1 - Math.abs(turn) * 0.1)},${R.hy + 4 * S.headScale}) scale(${sxk * (1 + wide * 0.12)},${1 + wide * 0.12})`);
      E.pupG.setAttribute('transform', `translate(${C.clamp(lk[0], -1, 1) * E.er * 0.38},${C.clamp(lk[1], -1, 1) * E.er * 0.32}) scale(${(st.pupil || 1)})`);
      const lidK = Math.max(blink, squint * 0.45, st.sleepy || 0);
      E.lid.setAttribute('y', -E.er * 3 + E.er * 2 * lidK * 1.0 + (lidK > 0.98 ? E.er : 0) - (wide ? E.er * 0.1 * wide : 0));
      E.lidLine.setAttribute('opacity', blink > 0.9 ? 1 : 0);
      E.lowLid.setAttribute('y', E.er - squint * E.er * 0.5);
      if (st.empty) { E.iris.setAttribute('fill', '#dfe3e6'); E.pupil.setAttribute('fill', '#c3c9cd'); } else { E.iris.setAttribute('fill', S.iris); E.pupil.setAttribute('fill', '#16100d'); }
    });
    // brows: raise (+) worry (inner up) angry (-)
    const raise = st.browRaise || 0, worry = st.browWorry || 0, angry = st.browAngry || 0;
    R.brows.forEach(B => {
      const inner = -B.sx; // inner end direction
      const yIn = -raise * 10 - worry * 12 + angry * 8, yOut = -raise * 10 + worry * 2 - angry * 4;
      const ax = B.x + turn * R.hr * 0.32 * 0, ay = B.y;
      const xi = ax + inner * 15, xo = ax - inner * 15;
      B.el.setAttribute('d', `M ${xo} ${ay + yOut} Q ${ax} ${ay - 7 + (yIn + yOut) / 2} ${xi} ${ay + yIn}`);
    });
    // mouth
    const mw = 18 * S.headScale;
    const mk = st.mouth || 'smile', mo = st.mouthOpen || 0;
    const m = MOUTHS[mk] ? MOUTHS[mk](mw, mo) : MOUTHS.smile(mw);
    R.mouth.setAttribute('d', m.d);
    R.mouth.setAttribute('fill', m.fill === 'none' ? 'none' : '#6e2a22');
    R.teeth.setAttribute('d', m.teeth || '');
    R.mouthG.setAttribute('transform', `translate(${turn * 6},${R.hy + 58 * S.headScale})`);
    R.pale.setAttribute('opacity', st.pale || 0);
  }

  // ---- walk cycle (phase in cycles) ----
  C.walk = function (ph, amt) {
    amt = amt === undefined ? 1 : amt;
    const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
    const leg = a => ({ hip: a * 13 * amt, knee: Math.max(0, -Math.sin((ph + (a > 0 ? 0 : 0.5)) * Math.PI * 2 - 0.6)) * 22 * amt, foot: -a * 6 * amt });
    return {
      legs: { L: leg(s), R: leg(-s) },
      arms: { L: { sh: -s * 22 * amt - 6, el: -10 }, R: { sh: s * 22 * amt + 6, el: 10 } },
      bob: -Math.abs(c) * 10 * amt,
      lean: 2 * amt,
    };
  };
  // natural blink schedule: returns 0..1 eyelid at time t (seeded)
  C.blinkAt = function (t, seed) {
    const r = C.rng(seed || 7); let tt = r() * 1.5;
    while (tt < t + 1) { const d = t - tt; if (d >= 0 && d < 0.16) return d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.1; tt += 2.2 + r() * 2.6; }
    return 0;
  };
  // speech: words [{w,s,e}] -> mouth state at t
  C.talk = function (words, t, opts) {
    opts = opts || {};
    for (const W of words) {
      if (t >= W.s && t < W.e) {
        const letters = W.w.toLowerCase().replace(/[^a-záéíóúâêôãõàç]/g, '');
        if (!letters.length) return null;
        const k = (t - W.s) / (W.e - W.s);
        const idx = Math.min(letters.length - 1, Math.floor(k * letters.length));
        const ch = letters[idx];
        const wob = 0.6 + 0.4 * Math.abs(Math.sin((t - W.s) * 22));
        if ('aáàâã'.includes(ch)) return { mouth: 'open', mouthOpen: 0.85 * wob };
        if ('eéê'.includes(ch)) return { mouth: 'E', mouthOpen: 0.5 * wob };
        if ('ií'.includes(ch)) return { mouth: 'E', mouthOpen: 0.15 };
        if ('oóôõ'.includes(ch)) return { mouth: 'O', mouthOpen: 0.7 * wob };
        if ('uú'.includes(ch)) return { mouth: 'U', mouthOpen: 0.6 };
        if ('mbp'.includes(ch)) return { mouth: 'M' };
        if ('fv'.includes(ch)) return { mouth: 'E', mouthOpen: 0.05 };
        return { mouth: 'open', mouthOpen: 0.3 * wob };
      }
    }
    return null;
  };
})();
