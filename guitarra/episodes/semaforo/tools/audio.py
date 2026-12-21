# Trilha original (piano, violão e caixinha de música), ambiente (avenida, chuva, hospital) e efeitos do episódio "O Menino do Semáforo".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/semaforo: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1010)
BLACK = P['black']

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x * g
def reverb(x, dur=1.8, mix=0.25, seed=1):
    r = np.random.default_rng(seed); n = int(dur * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / (SR * dur / 6)); ir = lp(ir, 5000); ir /= np.abs(ir).sum() ** 0.5 * 8
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix * 6
def gate(buf, t0, t1, fade=0.03):
    """silence buf outside [t0,t1)"""
    e = np.zeros(len(buf)); a, b = int(t0 * SR), int(t1 * SR); e[a:b] = 1
    nf = int(fade * SR); e[a:a + nf] = np.linspace(0, 1, nf)[: len(e[a:a + nf])]; e[max(0, b - nf):b] = np.linspace(1, 0, nf)[: len(e[max(0, b - nf):b])]
    return buf * e

# ---------------- instruments ----------------
def musicbox(m, v=1.0, dec=1.4):
    f = mtof(m); t = tt(dec * 2.2)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.18 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 5) + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 9)
    e = np.exp(-t / (dec * 0.45)); e[:80] *= np.linspace(0, 1, 80)
    return x * e * v * 0.22
def pizz(m, v=1.0):
    f = mtof(m); n = int(0.9 * SR); Nd = max(2, int(SR / f))
    exc = rng.uniform(-1, 1, Nd); exc = lp(exc, 1500)
    y = np.zeros(n + Nd); y[:Nd] = exc
    for i in range(Nd + 1, n + Nd, Nd):
        j = min(n + Nd, i + Nd); y[i:j] = 0.985 * 0.5 * (y[i - Nd:j - Nd] + y[i - Nd - 1:j - Nd - 1])
    y = lp(y[:n], 1800) * np.exp(-np.arange(n) / (SR * 0.25))
    return y / (np.abs(y).max() + 1e-9) * v * 0.35
def pad(ms, d, v=1.0, att=0.8, bright=1400):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-0.08, 0.0, 0.07):
            f = mtof(m + det); x += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    x = lp(x, bright); e = np.minimum(1, t / att) * np.minimum(1, (d - t) / min(1.0, d * 0.4))
    return x * e / (len(ms) * 3) * v * 0.32
def bell(f0, v=1.0, d=5.0):
    t = tt(d); x = np.zeros(len(t))
    for r, a, dc in [(0.5, 0.6, 1.6), (1, 1, 1.2), (1.19, 0.5, 0.9), (1.56, 0.4, 0.7), (2, 0.5, 0.6), (2.74, 0.3, 0.4), (3.76, 0.2, 0.3)]:
        x += a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / (dc * d / 4))
    x[:60] *= np.linspace(0, 1, 60)
    return x * v * 0.18
def trem(ms, d, v=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * mtof(m) * t + k) for k, m in enumerate(ms))
    return lp(x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)), 3000) * np.minimum(1, t / d) ** 2 * v * 0.06




def piano(m, v=1.0, dec=2.2):
    f = mtof(m); t = tt(dec * 2.2)
    x = sum(a * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * k * 0.9 / dec) for k, a in [(1, 1.0), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06)])
    x *= np.exp(-t / dec) * np.minimum(t / 0.004, 1)
    return lp(x, 3800) * v * 0.32

# ---------------- score (C major / A minor: piano, "violão" pizz, music box) ----------------
mus = np.zeros(N)
CH = {'C': [48, 52, 55], 'Am': [45, 48, 52], 'F': [53, 57, 60], 'G': [43, 47, 50], 'Dm': [50, 53, 57], 'E': [52, 56, 59], 'Em': [52, 55, 59], 'G7': [43, 47, 53], 'A7': [45, 49, 55]}
def parp(t0, chords, bar, v=1.0, oct=12, pattern=(0, 1, 2, 3), until=None, inst=None):
    inst = inst or piano
    for b, c in enumerate(chords):
        ns = CH[c] + [CH[c][0] + 12]
        for k, idx in enumerate(pattern):
            t = t0 + b * bar + k * bar / len(pattern)
            if until and t >= until: return
            place(mus, inst(ns[idx] + oct, v * (1.0 if k == 0 else 0.7)), t)
def bassn(t0, chords, bar, v=1.0, until=None):
    for b, c in enumerate(chords):
        t = t0 + b * bar
        if until and t >= until: return
        place(mus, piano(CH[c][0] - 12, v * 1.2, dec=3.0), t)
def violao(t0, chords, bar, v=1.0, until=None):
    # bossa-ish: bass on 1 and 3, chord stabs syncopated
    for b, c in enumerate(chords):
        for pos, kind in [(0, 'b'), (0.375, 'c'), (0.5, 'b5'), (0.75, 'c'), (0.875, 'c')]:
            t = t0 + (b + pos) * bar
            if until and t >= until: return
            if kind == 'b': place(mus, pizz(CH[c][0] - 12, v), t)
            elif kind == 'b5': place(mus, pizz(CH[c][0] - 5, v * 0.8), t)
            else:
                for i, m in enumerate(CH[c]): place(mus, pizz(m + 12, v * 0.45), t + i * 0.012)
def pads(t0, chords, bar, v=1.0, bright=1400):
    for b, c in enumerate(chords): place(mus, pad(CH[c], bar + 0.6, v, bright=bright), t0 + b * bar)
def mel(t0, notes, beat, v=1.0, inst=None):
    inst = inst or piano
    for pos, m, *rest in notes: place(mus, inst(m, v * (rest[0] if rest else 1)), t0 + pos * beat)
mb = lambda m, v: musicbox(m, v, dec=1.8)
# motif "o menino do semáforo": E G A — G E D
MOT = [(0, 64), (1, 67), (2, 69, .9), (4, 67), (5, 64), (6, 62, .9)]
# 1. hook — two coins at the light
pads(0.2, ['C', 'Am'], 1.9, 0.24, bright=900)
mel(0.6, MOT, 0.4, 0.42, inst=mb)
# 2. flash-forward: hospital — tense, then hushed
place(mus, pad([45, 52, 57], 4.0, 0.3, att=0.2, bright=600), 3.85)
place(mus, pad([41, 48, 57, 64], 5.0, 0.26, att=1.2, bright=900), 7.4)
mel(8.8, [(0, 76, .6), (2, 74, .5), (4, 72, .6)], 0.5, 0.35, inst=mb)
# 3. the avenue at six — light bossa
violao(11.7, ['C', 'Am', 'Dm', 'G7', 'C', 'Am', 'Dm', 'G7'], 1.7, 0.42, until=25.5)
mel(17.0, [(0, 76), (1, 77), (2, 79, .9), (4, 76), (6, 72, .9), (8, 74), (9, 76), (10, 72, .9)], 0.42, 0.42, inst=mb)
# 4. "o que você quer ser?" — warm
pads(25.6, ['F', 'C', 'G', 'Am', 'F'], 1.75, 0.28, bright=1100)
parp(25.6, ['F', 'C', 'G', 'Am', 'F'], 1.75, 0.3, oct=12, until=33.9)
mel(31.3, [(0, 72, .8), (1, 74, .7), (2, 76, .9), (4, 79, .8)], 0.4, 0.45, inst=mb)
# 5. a candy a day, the old books — happy bossa
violao(33.95, ['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F'], 1.6, 0.5, until=46.8)
mel(35.4, [(0, 72), (1, 72), (2, 74), (3, 76), (5, 74), (6, 72), (7, 69), (9, 72, .9)], 0.5, 0.45)
mel(41.3, MOT, 0.5, 0.42, inst=mb)
# 6. gone — the light opens to nobody
place(mus, pad([45, 52], 4.6, 0.26, att=0.3, bright=500), 46.9)
place(mus, piano(45, 0.6, dec=4), 48.6); place(mus, piano(44, 0.5, dec=4), 51.9)
for k, m in enumerate([76, 74, 72, 69]): place(mus, musicbox(m, 0.3, dec=1.2), 52.0 + k * 0.85)
# 7. rain at night — sad
pads(55.5, ['Dm', 'Am', 'F', 'E'], 1.55, 0.3, bright=800)
mel(56.0, [(0, 69, .7), (1, 72, .7), (2, 76, .8), (4, 74, .7), (6, 69, .7)], 0.55, 0.42)
# 8. fifteen years later — driving, then the heart attack
violao(61.8, ['F', 'C', 'G'], 1.45, 0.35, until=66.1)
t = tt(1.6); place(mus, lp(np.sin(2 * np.pi * (60 - 25 * t) * t), 300) * np.exp(-t / 0.5) * 1.2, 66.1)
place(mus, pad([40, 47, 52], 2.5, 0.25, att=0.05, bright=500), 66.1)
# 9. waking up
place(mus, pad([48, 55, 64], 6.0, 0.24, att=1.5, bright=900), 66.8)
mel(69.2, [(0, 72, .5), (2, 76, .5), (4, 79, .6)], 0.6, 0.32, inst=mb)
# 10. "lembra de mim?" — tender
bassn(72.6, ['F', 'C', 'Dm', 'G'], 1.7, 0.42, until=79.3)
parp(72.6, ['F', 'C', 'Dm', 'G'], 1.7, 0.24, oct=12, pattern=(0, 1, 2, 1), until=79.3)
for k in range(10): place(mus, musicbox([84, 88, 91, 96][k % 4], 0.22, dec=0.9), 79.35 + k * 0.06)
mel(79.6, MOT, 0.32, 0.4, inst=mb)
# 11. it's him — the candy, the book
pads(81.6, ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G'], 1.4, 0.32, bright=1000)
mel(82.0, MOT, 0.55, 0.45)
mel(86.3, [(0, 76, .7), (1, 74, .7), (2, 72, .8), (4, 72, .8), (6, 69, .7), (7, 71, .7), (8, 72, .9)], 0.5, 0.42, inst=mb)
# 12. grandma, "you made me believe" — the big swell
pads(92.8, ['F', 'G', 'Em', 'Am', 'F', 'G', 'C'], 1.45, 0.36, bright=1300)
mel(93.0, [(0, 72), (1, 74), (2, 76, .9), (4, 79), (6, 77), (7, 76), (8, 74, .9), (10, 72), (12, 74), (14, 76, .9), (16, 72, .9)], 0.5, 0.5)
# 13. today — another boy; finale
violao(102.9, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.45, 0.45, until=BLACK)
bassn(102.9, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.45, 0.45, until=BLACK)
mel(103.2, MOT, 0.45, 0.5, inst=mb)
mel(108.4, [(0, 72), (1, 74), (2, 76), (3, 79, .9), (5, 77), (6, 76), (8, 72, .9)], 0.45, 0.5)
place(mus, pad([48, 55, 64, 67, 72], 4.0, 0.42, att=0.2, bright=1800), BLACK + 0.1)
place(mus, bell(mtof(84), 0.4, 4), BLACK + 0.4)

# ---------------- ambience ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
nz = rng.standard_normal(N)
STREET = [(0, 3.85, 1.0), (11.6, 46.87, 1.0), (46.87, 55.5, 0.8), (61.7, 66.4, 1.0), (79.35, 81.6, 0.5), (102.9, BLACK, 0.9)]
RAIN = [(55.5, 61.7, 1.0)]
HOSP = [(3.85, 11.6, 1.0), (66.6, 79.35, 1.0), (81.6, 83.0, 1.0), (96.6, 102.9, 1.0)]
# traffic rumble + idling engines
amb += lp(nz, 180) * env(STREET) * 0.9 + bp(nz, 300, 1500) * env(STREET) * 0.08
idle = lp(np.sign(np.sin(2 * np.pi * 31 * tg)) * 0.5 + 0.5 * np.sin(2 * np.pi * 62 * tg), 200)
amb += idle * env([(0, 3.85, 1), (25.58, 46.87, 1), (102.9, BLACK, 0.8)]) * 0.12
def whoosh(t, v, d=1.6):
    tq = tt(d); x = bp(rng.standard_normal(len(tq)), 200, 2500) * np.sin(np.pi * tq / d) ** 3
    place(amb, x * v * 0.35, t)
for t0, t1, v in STREET:
    t = t0 + 0.8
    while t < t1: whoosh(t, v); t += 2.2 + rng.random() * 2.5
def horn(t, v):
    tq = tt(0.35); x = (np.sign(np.sin(2 * np.pi * 420 * tq)) + np.sign(np.sin(2 * np.pi * 530 * tq))) * np.minimum(1, tq / 0.01) * np.minimum(1, (0.35 - tq) / 0.05)
    place(amb, lp(x, 2500) * v * 0.04, t)
for t in [14.2, 20.6, 38.9, 49.3, 105.6]: horn(t, 0.8)
# rain
amb += hp(nz, 1500) * env(RAIN, 3) * 0.35 + bp(nz, 300, 900) * env(RAIN, 3) * 0.2
# hospital: room tone + monitor beeps
amb += lp(nz, 400) * env(HOSP) * 0.08
def beeps(t0, t1, per, f=1000, v=1.0):
    t = t0
    while t < t1:
        tq = tt(0.12); place(amb, np.sin(2 * np.pi * f * tq) * np.minimum(1, tq / 0.005) * np.minimum(1, (0.12 - tq) / 0.02) * 0.05 * v, t); t += per
beeps(3.9, 6.5, 0.4, 1200, 1.2); beeps(6.6, 11.6, 0.8); beeps(66.8, 79.35, 0.8, v=0.7); beeps(81.6, 83.0, 0.68, v=0.7); beeps(96.6, 102.9, 0.75, v=0.6)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in os.listdir('assets/sfx'): os.remove(f'assets/sfx/{f}')
x = np.zeros(int(0.7 * SR)); r = np.random.default_rng(3)
for k in range(2):
    f = 4200 + r.random() * 2500; tq = tt(0.25); place(x, (np.sin(2 * np.pi * f * tq) + 0.5 * np.sin(2 * np.pi * f * 1.48 * tq)) * np.exp(-tq / 0.05), k * 0.14)
save('moeda.wav', x)
t = tt(0.5); save('papel.wav', bp(rng.standard_normal(len(t)), 1500, 8000) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** 3) * np.sin(np.pi * t / 0.5))
t = tt(0.3); save('livro.wav', lp(rng.standard_normal(len(t)), 700) * np.exp(-t / 0.04) + np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.06))
t = tt(0.6); save('vidro.wav', bp(rng.standard_normal(len(t)), 120, 900) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t))) * np.sin(np.pi * t / 0.6))
t = tt(1.2); save('freio.wav', bp(np.sin(2 * np.pi * (2400 + 300 * np.sin(2 * np.pi * 7 * t)) * t), 1500, 4000) * np.sin(np.pi * t / 1.2) ** 0.5 * np.exp(-t / 0.8))
t = tt(1.0); save('coracao.wav', sum(lp(np.sin(2 * np.pi * 55 * (t - o)) * (t > o) * np.exp(-np.maximum(t - o, 0) / 0.08), 200) * a for o, a in [(0, 1), (0.22, 0.7)]))
x = np.zeros(int(1.6 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=0.8), k * 0.05)
save('brilho.wav', reverb(x, 1.2, 0.4))
t = tt(0.4); save('pop.wav', np.sin(2 * np.pi * (500 + 900 * t / 0.4) * t) * np.exp(-t / 0.08))

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = np.nan_to_num(x)
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
mus = reverb(mus, 2.2, 0.28, 3)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
