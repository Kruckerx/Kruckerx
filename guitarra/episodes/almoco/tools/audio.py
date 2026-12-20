# Trilha original (piano e caixinha de música), ambiente (restaurante, praça, casinha) e efeitos do episódio "O Almoço Pago de Toda Sexta".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/almoco: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(505)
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
# motif "toda sexta": G A C — B A G
MOT = [(0, 67), (1, 69), (2, 72, .9), (4, 71), (5, 69), (6, 67, .9)]
# 1. the mystery
pads(0.2, ['Am', 'F', 'C', 'G', 'Am', 'F'], 1.8, 0.26, bright=900)
mel(0.5, MOT, 0.42, 0.42, inst=mb)
for k in range(28): place(mus, musicbox(84 if k % 2 else 79, 0.18), 6.4 + k * 0.05)  # years flying by
# 2. the envelope, the note — light bossa
violao(11.1, ['C', 'Am', 'Dm', 'G7', 'C', 'Am'], 1.7, 0.45, until=22.0)
mel(17.2, [(0, 76), (1, 77), (2, 79, .9), (4, 76), (6, 72, .9)], 0.42, 0.45, inst=mb)
# 3. who gets lunch — warm
violao(22.05, ['F', 'G7', 'C', 'Am', 'Dm', 'G7'], 1.75, 0.5, until=32.9)
mel(22.3, [(0, 72), (1, 74), (2, 76, .9), (4, 79), (6, 77), (7, 76), (8, 74, .9), (10, 72), (12, 74), (14, 67, .8)], 0.44, 0.5)
# 4. the suspects — sneaky staccato
for k in range(12): place(mus, pizz([45, 48, 52, 51, 50, 48, 47, 45][k % 8] - 12, 0.6), 32.9 + k * 0.48)
for k in range(6): place(mus, musicbox([76, 75, 76, 79, 76, 72][k], 0.35, dec=0.6), 33.4 + k * 0.96)
place(mus, bell(mtof(84), 0.3, 2), 38.6)
# 5. seu Raimundo — gentle
pads(38.85, ['F', 'C', 'G', 'C'], 1.95, 0.3, bright=1200)
parp(38.85, ['F', 'C', 'G', 'C'], 1.95, 0.35, oct=12, until=46.6)
mel(40.8, [(0, 72, .8), (1, 71, .7), (2, 72, .8), (4, 67, .7)], 0.5, 0.45)
# 6. the friday with no envelope
place(mus, pad([45, 52], 4.0, 0.25, att=0.3, bright=500), 46.7)
place(mus, piano(45, 0.6, dec=4), 49.8); place(mus, piano(44, 0.5, dec=4), 52.2)
# 7. his house, the notebook — sad, then a glimmer
pads(54.4, ['Dm', 'Am', 'F', 'E', 'Am', 'F'], 1.85, 0.3, bright=800)
mel(58.2, [(0, 69, .7), (1, 72, .7), (2, 76, .8), (4, 74, .7), (6, 72, .7)], 0.55, 0.45)
place(mus, bell(mtof(79), 0.35, 4), 62.6)
# 8. the promise — tender piano under his voice
bassn(65.6, ['F', 'C', 'Dm', 'G'], 2.25, 0.45, until=74.6)
parp(65.6, ['F', 'C', 'Dm', 'G'], 2.25, 0.25, oct=12, pattern=(0, 1, 2, 1), until=74.6)
# 9. flashback — old music box waltz, slightly wobbly
tpos = 74.8
for m, d in [(72, 1), (76, 1), (79, 1), (77, 2), (76, 1), (74, 3), (72, 1), (76, 1), (79, 1), (84, 2), (79, 1), (76, 3)]:
    place(mus, musicbox(m + 0.15 * np.sin(tpos * 3), 0.45, dec=1.6), tpos); tpos += d * 0.38
pads(74.6, ['C', 'F', 'G', 'C'], 1.8, 0.22, bright=900)
# 10. "leva o envelope pra mim?" — emotional
pads(81.9, ['Am', 'F', 'C', 'G', 'Am', 'F'], 1.7, 0.32, bright=1000)
mel(82.4, MOT, 0.6, 0.45)
mel(88.6, [(0, 76, .7), (1, 74, .7), (2, 72, .8), (4, 72, .8)], 0.55, 0.45, inst=mb)
# 11. the boy in flip-flops — hope
violao(92.2, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.7, 0.35, until=102.4)
mel(96.0, [(0, 72, .6), (2, 74, .6), (4, 76, .7)], 0.45, 0.4, inst=mb)
# 12. "quem pagou?" — a held breath, then the finale
place(mus, pad([48, 55, 64], 3.6, 0.25, att=0.8, bright=1200), 102.5)
violao(106.1, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.6, 0.5, until=115.5)
bassn(106.1, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.6, 0.5, until=115.5)
mel(106.4, MOT, 0.5, 0.5, inst=mb)
mel(110.0, [(0, 72), (1, 74), (2, 76), (3, 79, .9), (5, 77), (6, 76), (8, 72, .9)], 0.45, 0.5)
place(mus, pad([48, 55, 64, 67, 72], 4.0, 0.42, att=0.2, bright=1800), 115.6)
place(mus, bell(mtof(84), 0.4, 4), 115.9)

# ---------------- ambience ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
nz = rng.standard_normal(N)
REST = [(0, 5.4, 1.0), (8.05, 11.1, 0.5), (22.05, 32.9, 1.0), (92.2, 102.5, 0.5), (102.5, 108.9, 0.4)]
SQUARE = [(38.85, 46.7, 1.0), (51.0, 54.4, 0.7), (111.25, BLACK, 0.9)]
HOUSE = [(54.4, 58.1, 1.0), (62.5, 74.6, 0.8), (81.9, 92.2, 0.8)]
def murmur(t0, t1, v, seed):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        d = 0.4 + r.random() * 0.6; tq = tt(d); f = 140 + r.random() * 160 + 30 * np.sin(2 * np.pi * (2 + r.random() * 3) * tq)
        place(amb, bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 1800) * np.sin(np.pi * tq / d) * v, t); t += 0.15 + r.random() * 0.25
for i, (a, b, v) in enumerate(REST): murmur(a, b, 0.03 * v, 10 + i)
def clink(t, v):
    tq = tt(0.2); f = 3000 + rng.random() * 2500; place(amb, (np.sin(2 * np.pi * f * tq) + 0.4 * np.sin(2 * np.pi * f * 2.6 * tq)) * np.exp(-tq / 0.03) * v * 0.05, t)
for a, b, v in REST:
    t = a + 0.3
    while t < b: clink(t, v); t += 0.7 + rng.random() * 1.6
# outdoor breeze + traffic far away
amb += bp(nz, 200, 1200) * env(SQUARE) * 0.18 + lp(nz, 200) * env(SQUARE) * 0.5
def chirp(t, v, f0, r):
    d = 0.08 + r.random() * 0.06; tq = tt(d); f = f0 + 1800 * np.sin(np.pi * tq / d) ** 2 * (1 if r.random() < 0.5 else -0.4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tq / d) * v
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2600 + r.random() * 1600
        for k in range(1 + int(r.random() * 3)): place(amb, chirp(t, v * 0.06, f0, r), t + k * 0.13)
        t += 0.8 + r.random() * 1.6
for i, (a, b, v) in enumerate(SQUARE): birds(a, b, v, 20 + i)
for i, (a, b, v) in enumerate(HOUSE): birds(a, b, 0.35 * v, 30 + i)
# a wall clock ticking in his little house
for a, b, v in HOUSE:
    t = a
    while t < b: tq = tt(0.03); place(amb, hp(rng.standard_normal(len(tq)), 2500) * np.exp(-tq / 0.006) * 0.12 * v, t); t += 1.0
# flashback: old-record crackle
amb += hp(nz, 3000) * (rng.random(N) < 0.0008) * env([(74.6, 81.9, 1.0)], 30) * 2.0 + lp(nz, 900) * env([(74.6, 81.9, 1.0)]) * 0.05

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in os.listdir('assets/sfx'): os.remove(f'assets/sfx/{f}')
t = tt(0.5); save('papel.wav', bp(rng.standard_normal(len(t)), 1500, 8000) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** 3) * np.sin(np.pi * t / 0.5))
t = tt(0.6); x = sum((np.sin(2 * np.pi * f * t)) * np.exp(-t / dd) for f, dd in [(1800, 0.12), (2950, 0.08), (4200, 0.05)]); save('prato.wav', reverb(x, 0.4, 0.2))
x = np.zeros(int(0.9 * SR)); r = np.random.default_rng(3)
for k in range(6):
    f = 4000 + r.random() * 3000; tq = tt(0.12); place(x, np.sin(2 * np.pi * f * tq) * np.exp(-tq / 0.03), k * 0.12 + r.random() * 0.04)
save('moedas.wav', x)
t = tt(1.4); save('sino.wav', reverb(sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.5) for f in [2100, 2630, 3150]), 0.8, 0.3))
t = tt(0.12); save('alfinete.wav', bp(rng.standard_normal(len(t)), 800, 4000) * np.exp(-t / 0.015) + np.sin(2 * np.pi * 600 * t) * np.exp(-t / 0.02))
t = tt(1.2); f = 300 + 200 * np.sin(np.pi * t / 1.2); save('porta.wav', bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3, 300, 2500) * np.sin(np.pi * t / 1.2) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)))
x = np.zeros(int(1.6 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=0.8), k * 0.05)
save('brilho.wav', reverb(x, 1.2, 0.4))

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
