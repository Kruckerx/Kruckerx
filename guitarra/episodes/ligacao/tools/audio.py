# Trilha original (piano e caixinha de música), ambiente (cidade, casa, hospital) e efeitos do episódio "Ele Ligava Todo Dia às Sete".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/ligacao: python3 tools/audio.py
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

# ---------------- score (A minor / C major, piano + music box + pads) ----------------
mus = np.zeros(N)
CH = {'C': [48, 52, 55], 'Am': [45, 48, 52], 'F': [53, 57, 60], 'G': [43, 47, 50], 'Dm': [50, 53, 57], 'E': [52, 56, 59], 'Em': [52, 55, 59], 'Fm': [53, 56, 60]}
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
def pads(t0, chords, bar, v=1.0, bright=1400):
    for b, c in enumerate(chords): place(mus, pad(CH[c], bar + 0.6, v, bright=bright), t0 + b * bar)
def mel(t0, notes, beat, v=1.0, inst=None):
    inst = inst or piano
    for pos, m, *rest in notes: place(mus, inst(m, v * (rest[0] if rest else 1)), t0 + pos * beat)
# the motif ("sete horas"): E - D - C - (G)  —  76 74 72 67
MOT = [(0, 76), (1, 74), (2, 72, .9), (4, 67, .8)]
# 1. mystery: who calls at seven?
pads(0.3, ['Am', 'F'], 1.8, 0.28, bright=900)
mel(0.6, MOT, 0.5, 0.35, inst=lambda m, v: musicbox(m, v, dec=1.6))
# 2. alone in the big city
pads(7.3, ['Am', 'F', 'C'], 1.9, 0.3, bright=900)
mel(7.6, [(0, 69, .6), (2, 72, .5), (3, 71, .5), (4, 67, .5), (6, 69, .5)], 0.55, 0.5)
# 3. first call — hushed
pads(12.9, ['C', 'G', 'Am', 'F', 'C', 'G', 'Am'], 1.8, 0.2, bright=800)
# 4. every day — warming up (pizz + music box)
for k in range(10): place(mus, pizz([48, 55, 53, 60, 50, 57, 55, 62, 48, 55][k], 0.5), 25.6 + k * 0.7)
parp(25.6, ['C', 'F', 'G', 'C'], 1.75, 0.45, oct=24, pattern=(0, 2, 1, 3), until=32.6, inst=lambda m, v: musicbox(m, v, dec=1.2))
# 5. friendship — warm piano
bassn(32.6, ['F', 'C', 'G', 'Am', 'F', 'C', 'G', 'C'], 1.74, 0.6, until=46.5)
parp(32.6, ['F', 'C', 'G', 'Am', 'F', 'C', 'G', 'C'], 1.74, 0.42, oct=12, until=46.5)
mel(33.0, [(0, 72), (1, 74), (2, 76, .9), (4, 79), (5, 77), (6, 76, .9), (8, 74), (9, 72), (10, 74, .9), (12, 76), (14, 72, .9)], 0.58, 0.55)
pads(41.0, ['F', 'C', 'G'], 1.85, 0.28, bright=1300)
mel(41.3, MOT, 0.62, 0.5, inst=lambda m, v: musicbox(m, v, dec=2.0))
# 6. tuesday — the music thins to one low drone, then silence
place(mus, pad([45, 52], 3.4, 0.22, att=0.4, bright=500), 46.6)
# 7. the daughter answers — tension
place(mus, trem([50, 53, 57], 3.5, 0.35), 55.0); place(mus, trem([50, 53, 56], 3.8, 0.35), 58.6)
place(mus, piano(38, 0.8, dec=4), 55.9)
# 8. the photo — sad piano
bassn(63.4, ['Am', 'F', 'C', 'G'], 1.95, 0.55, until=71.3)
parp(63.4, ['Am', 'F', 'C', 'G'], 1.95, 0.32, oct=12, pattern=(0, 1, 2, 1), until=71.3)
mel(63.8, [(0, 76, .8), (1, 74, .7), (2, 72, .8), (4, 71, .7), (6, 69, .8)], 0.6, 0.45)
# 9. music stops at the photo; a single bell when she understands
place(mus, bell(mtof(76), 0.35, 4), 77.6)
place(mus, pad([45, 52, 57], 3.2, 0.18, att=1.2, bright=600), 77.7)
# 10. "Marta… você veio." — tender
pads(80.9, ['F', 'C', 'G', 'Am'], 1.95, 0.3, bright=1000)
mel(81.2, MOT, 0.75, 0.5)
mel(85.2, [(0, 72, .7), (1, 76, .7), (2, 79, .8), (4, 77, .7)], 0.55, 0.45, inst=lambda m, v: musicbox(m, v, dec=2.0))
# 11. a family — full and warm
bassn(88.6, ['C', 'G', 'Am', 'F'], 1.68, 0.65, until=95.3)
parp(88.6, ['C', 'G', 'Am', 'F'], 1.68, 0.45, oct=12, pattern=(0, 2, 1, 3, 2, 1), until=95.3)
pads(88.6, ['C', 'G', 'Am', 'F'], 1.68, 0.3, bright=1500)
mel(88.9, [(0, 79), (1, 77), (2, 76), (3, 74), (4, 76, .9), (6, 72)], 0.56, 0.5, inst=lambda m, v: musicbox(m, v, dec=2.0))
# 12. today, seven o'clock — the motif returns, then resolves
pads(95.3, ['F', 'G', 'Am', 'F', 'G'], 1.6, 0.28, bright=1200)
mel(95.6, MOT, 0.6, 0.5, inst=lambda m, v: musicbox(m, v, dec=2.0))
parp(98.4, ['F', 'G'], 1.6, 0.35, oct=12, until=101.6)
place(mus, pad([48, 55, 64, 67, 72], 4.0, 0.42, att=0.3, bright=1800), 101.6)
mel(101.6, [(0, 72), (0, 76, .8), (0, 79, .7), (2, 84, .6)], 0.5, 0.5)
place(mus, bell(mtof(84), 0.4, 4), 104.4)
pads(104.4, ['C'], 2.7, 0.3, bright=1400)

# ---------------- ambience ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
nz = rng.standard_normal(N)
APT = [(3.9, 12.9, 1.0), (12.9, 25.6, 0.5), (32.6, 53.0, 0.6), (54.9, 63.4, 0.4), (95.3, 98.4, 0.8), (100.6, BLACK, 0.4)]
HOUSE = [(12.9, 25.6, 0.6), (32.6, 41.0, 0.7), (88.6, 95.3, 1.0), (100.6, BLACK, 0.6)]
HOSP = [(54.9, 63.4, 0.5), (63.4, 71.3, 1.0), (75.9, 80.9, 1.0), (80.9, 88.6, 0.7)]
# big city: distant traffic rumble through the window
amb += lp(nz, 260) * (0.7 + 0.3 * np.sin(2 * np.pi * tg / 7.1)) * env(APT) * 0.9
def horn(t, v):
    tq = tt(0.5); place(amb, lp(np.sign(np.sin(2 * np.pi * 420 * tq)) + np.sign(np.sin(2 * np.pi * 530 * tq)), 1800) * np.sin(np.pi * tq / 0.5) * v * 0.02, t)
for t in [5.5, 10.2, 36.5, 44.0, 96.5]: horn(t, 1.0)
# hospital: air hum + distant murmur
amb += bp(nz, 100, 400) * env(HOSP) * 0.25 + np.sin(2 * np.pi * 120 * tg) * env(HOSP) * 0.01
def chirp(t, v, f0, r):
    d = 0.08 + r.random() * 0.06; tq = tt(d); f = f0 + 1800 * np.sin(np.pi * tq / d) ** 2 * (1 if r.random() < 0.5 else -0.4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tq / d) * v
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2600 + r.random() * 1600
        for k in range(1 + int(r.random() * 3)): place(amb, chirp(t, v * 0.06, f0, r), t + k * 0.13)
        t += 0.8 + r.random() * 1.6
birds(13.0, 25.4, 0.5, 1); birds(33.0, 40.8, 0.8, 2); birds(88.7, 95.2, 1.0, 3); birds(100.7, BLACK - 0.2, 0.5, 4)
# bem-te-vi call on "passarinho na janela"
def bemtevi(t, v):
    for k, (f, d) in enumerate([(2600, 0.09), (3400, 0.08), (2900, 0.16)]):
        tq = tt(d); place(amb, np.sin(2 * np.pi * np.cumsum(f + 600 * np.sin(np.pi * tq / d)) / SR) * np.sin(np.pi * tq / d) * v * 0.08, t + k * 0.14)
bemtevi(37.25, 1.0); bemtevi(90.5, 1.0)
# clock ticks while the phone stays silent
t = 46.6
while t < 53.0: tq = tt(0.03); place(amb, hp(rng.standard_normal(len(tq)), 2500) * np.exp(-tq / 0.006) * 0.35, t); t += 0.5
# heart monitor beeps (synced to the monitor line: one per 1/0.9 s)
t = 80.9 + 0.5 / 0.9
while t < 88.6: tq = tt(0.12); place(amb, np.sin(2 * np.pi * 1000 * tq) * np.minimum(1, (0.12 - tq) / 0.02) * 0.06, t); t += 1 / 0.9

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in os.listdir('assets/sfx'): os.remove(f'assets/sfx/{f}')
# modern ringtone: a soft marimba phrase, twice
def marimba(m, v=1.0):
    f = mtof(m); t = tt(0.5); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.12) * v
x = np.zeros(int(2.0 * SR))
for rep in range(2):
    for k, m in enumerate([76, 83, 79, 83]): place(x, marimba(m), rep * 1.0 + k * 0.13)
save('toque.wav', x + hp(rng.standard_normal(len(x)), 120) * 0)
# vibration buzz
t = tt(0.9); save('vibra.wav', lp(np.sign(np.sin(2 * np.pi * 170 * t)), 400) * (np.sin(2 * np.pi * 2.2 * t) > 0) * 1.0)
# outgoing call tone (tuuu …)
t = tt(2.2); x = np.sin(2 * np.pi * 425 * t) * (t < 1.0) * np.minimum(1, t / 0.02) * np.minimum(1, (1.0 - t).clip(0) / 0.02)
save('chamada.wav', x)
# call picked up: a soft click
t = tt(0.15); save('clique.wav', bp(rng.standard_normal(len(t)), 1000, 5000) * np.exp(-t / 0.01))
# cardboard box set down
t = tt(0.4); save('caixa.wav', lp(rng.standard_normal(len(t)), 600) * np.exp(-t / 0.05) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.06))
# old bell telephone ringing (end card)
t = tt(1.6); x = np.zeros(len(t))
for f in [1200, 1550]: x += np.sin(2 * np.pi * f * t) * (np.sign(np.sin(2 * np.pi * 20 * t)) * 0.5 + 0.5)
save('telefone.wav', reverb(x * np.exp(-np.maximum(t - 1.2, 0) / 0.1) * np.minimum(t / 0.01, 1), 0.8, 0.25))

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
