// "A Canção" — the town melody. Shared by the 3D engine (finger/pick animation) and the audio synth.
export const BPM = 100;
export const BEAT = 60 / BPM; // 0.6 s
// phrase = 8 beats: [beat, durBeats, midi]
export const PHRASE_A = [
  [0, 0.5, 64], [0.5, 0.5, 69], [1, 0.5, 72], [1.5, 0.5, 71], [2, 1, 69], [3, 0.5, 64], [3.5, 0.5, 65],
  [4, 0.5, 64], [4.5, 0.5, 63], [5, 0.5, 64], [5.5, 0.5, 67], [6, 1, 65], [7, 1, 64],
];
export const PHRASE_B = [
  [0, 0.5, 64], [0.5, 0.5, 69], [1, 0.5, 72], [1.5, 0.5, 71], [2, 1, 69], [3, 0.5, 64], [3.5, 0.5, 65],
  [4, 0.5, 64], [4.5, 0.5, 72], [5, 0.5, 71], [5.5, 0.5, 68], [6, 2, 69],
];
// unresolved ending (montage / radio)
export const PHRASE_C = [
  [0, 0.5, 64], [0.5, 0.5, 69], [1, 0.5, 72], [1.5, 0.5, 71], [2, 1, 69], [3, 0.5, 64], [3.5, 0.5, 65],
  [4, 0.5, 64], [4.5, 0.5, 63], [5, 0.5, 64], [5.5, 0.5, 70], [6, 2, 63],
];
const PH = { A: PHRASE_A, B: PHRASE_B, C: PHRASE_C };
// absolute-time performances of the melody (seconds) — everyone plays exactly this
export const PERFORMANCES = [
  { t: 0.0, phrases: 'AB', style: 'bright' },
  { t: 27.7, phrases: 'B', style: 'feature' },
  { t: 34.4, phrases: 'AC', style: 'dark' },
];
export const LAST_NOTE = { t: 78.3, midi: 45 };

export function allNotes() {
  const out = [];
  for (const p of PERFORMANCES) {
    [...p.phrases].forEach((k, i) => {
      for (const [b, d, m] of PH[k]) out.push({ t: p.t + (i * 8 + b) * BEAT, dur: d * BEAT, midi: m, style: p.style });
    });
  }
  return out;
}
export const NOTES = allNotes();
// the note sounding at time t (or the last one played within `hold` s)
export function noteAt(t) {
  let cur = null;
  for (const n of NOTES) { if (n.t <= t) cur = n; else break; }
  return cur;
}
export function playing(t) {
  for (const p of PERFORMANCES) { const end = p.t + p.phrases.length * 8 * BEAT; if (t >= p.t - 0.05 && t < end + 0.2) return true; }
  return false;
}
