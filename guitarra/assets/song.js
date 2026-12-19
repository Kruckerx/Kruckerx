/* "A Canção" — the town melody. Shared by the animation (fingers/strumming) and the audio score (tools/music.py). */
(function () {
  const BPM = 100, BEAT = 60 / BPM;
  const PH = {
    A: [[0, .5, 64], [.5, .5, 69], [1, .5, 72], [1.5, .5, 71], [2, 1, 69], [3, .5, 64], [3.5, .5, 65], [4, .5, 64], [4.5, .5, 63], [5, .5, 64], [5.5, .5, 67], [6, 1, 65], [7, 1, 64]],
    B: [[0, .5, 64], [.5, .5, 69], [1, .5, 72], [1.5, .5, 71], [2, 1, 69], [3, .5, 64], [3.5, .5, 65], [4, .5, 64], [4.5, .5, 72], [5, .5, 71], [5.5, .5, 68], [6, 2, 69]],
    C: [[0, .5, 64], [.5, .5, 69], [1, .5, 72], [1.5, .5, 71], [2, 1, 69], [3, .5, 64], [3.5, .5, 65], [4, .5, 64], [4.5, .5, 63], [5, .5, 64], [5.5, .5, 70], [6, 2, 63]],
  };
  // absolute film times (s) where the melody is played on screen
  const PERFORMANCES = [
    { t: 0.0, phrases: 'AB', style: 'bright' },
    { t: 26.2, phrases: 'B', style: 'feature' },
    { t: 32.2, phrases: 'AC', style: 'dark' },
  ];
  const NOTES = [];
  for (const p of PERFORMANCES) [...p.phrases].forEach((k, i) => { for (const [b, d, m] of PH[k]) NOTES.push({ t: +(p.t + (i * 8 + b) * BEAT).toFixed(3), dur: +(d * BEAT).toFixed(3), midi: m, style: p.style }); });
  const OPEN = [40, 45, 50, 55, 59, 64];
  function pos(m) { let best = null; for (let s = 0; s < 6; s++) { const f = m - OPEN[s]; if (f < 1 || f > 12) continue; const c = Math.abs(f - 6); if (!best || c < best.c) best = { string: s, fret: f, c }; } return best || { string: 3, fret: 5 }; }
  NOTES.forEach(n => Object.assign(n, pos(n.midi)));
  function noteAt(t) { let cur = null; for (const n of NOTES) { if (n.t <= t + 1e-6) cur = n; else break; } return cur; }
  function playing(t) { for (const p of PERFORMANCES) { const end = p.t + p.phrases.length * 8 * BEAT; if (t >= p.t - 0.05 && t < end + 0.3) return true; } return false; }
  // guitar playing state at absolute time t: fret position, which finger presses, strum phase (0..1 since last onset)
  function stateAt(t, active) {
    const n = active === false ? null : noteAt(t);
    if (!n || !playing(t)) return { fret: 5, finger: -1, strum: 1, since: 9, string: 3 };
    const since = t - n.t;
    return { fret: n.fret, finger: (n.fret - 4 + 4) % 4, strum: Math.min(1, since / 0.12), since, string: n.string, midi: n.midi };
  }
  const api = { BPM, BEAT, PH, PERFORMANCES, NOTES, noteAt, playing, stateAt, LAST_NOTE: { t: 76.1, midi: 45 } };
  if (typeof window !== 'undefined') window.Song = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
