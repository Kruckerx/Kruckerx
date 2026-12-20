# Trilha original, ambiente (pássaros, cigarras, chuva, rio) e efeitos do episódio "A Menina que Desenhava o Tempo".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/tempo: python3 tools/audio.py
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




# ---------------- score (C major / A minor, music box + pizz + pads) ----------------
mus = np.zeros(N)
CH = {'C': [48, 52, 55], 'Am': [45, 48, 52], 'F': [53, 57, 60], 'G': [43, 47, 50], 'Dm': [50, 53, 57], 'E': [52, 56, 59], 'Em': [52, 55, 59], 'Fm': [53, 56, 60]}
def arps(t0, chords, bar, v=1.0, oct=24, pattern=(0, 1, 2, 3, 2, 1, 0, 2), until=None):
    for b, c in enumerate(chords):
        ns = CH[c] + [CH[c][0] + 12]
        for k, idx in enumerate(pattern):
            t = t0 + b * bar + k * bar / len(pattern)
            if until and t >= until: return
            place(mus, musicbox(ns[idx] + oct, v * (1.0 if k % 4 == 0 else 0.7)), t)
def bass(t0, chords, bar, v=1.0, per=2, until=None):
    for b, c in enumerate(chords):
        for k in range(per):
            t = t0 + b * bar + k * bar / per
            if until and t >= until: return
            place(mus, pizz(CH[c][0] - 12 + (7 if k % 2 else 0), v), t)
def pads(t0, chords, bar, v=1.0, bright=1400):
    for b, c in enumerate(chords): place(mus, pad(CH[c], bar + 0.6, v, bright=bright), t0 + b * bar)
def melody(t0, notes, beat, v=1.0):
    for pos, m, *rest in notes: place(mus, musicbox(m, v * (rest[0] if rest else 1), dec=2.0), t0 + pos * beat)
def sparkle(t0, v=0.5, up=True):
    for k, m in enumerate([72, 76, 79, 84, 88] if up else [88, 84, 79, 76, 72]): place(mus, musicbox(m, v), t0 + k * 0.06)
BAR = 2.2
# birthday on the mountain: warm, cheerful
pads(0.2, ['C', 'Am', 'F', 'G'], BAR, 0.3, bright=1300)
arps(0.4, ['C', 'Am', 'F', 'G'], BAR, 0.55, until=9.5)
bass(0.4, ['C', 'Am', 'F', 'G'], BAR, 0.5, until=9.5)
melody(1.2, [(0, 76), (1, 77), (2, 79), (4, 76, .8), (6, 74), (7, 72), (8, 74, .9), (10, 76, .8), (12, 79), (13, 81), (14, 79, .9)], BAR / 4, 0.55)
sparkle(4.9, 0.4)
# the old notebook / the rule: magical mystery
place(mus, pad([45, 52, 57, 60], 4.8, 0.45, att=1.0, bright=1000), 9.4)
place(mus, bell(mtof(76), 0.4, 4), 12.05)
melody(9.8, [(0, 69, .6), (1, 72, .6), (2, 76, .6), (3, 74, .6), (5, 71, .5), (6, 72, .6)], 0.5, 0.55)
# snow! sparkling joy
for k in range(14): place(mus, musicbox([84, 88, 91, 93, 96, 91, 88][k % 7], 0.38), 15.25 + k * 0.12)
place(mus, bell(mtof(84), 0.45, 3), 15.25)
arps(15.6, ['C', 'F', 'G', 'C'], BAR * 0.5, 0.65, until=19.5)
bass(15.6, ['C', 'F', 'G', 'C'], BAR * 0.5, 0.55, per=4, until=19.5)
# the requests: bouncy march
bass(19.5, ['C', 'G', 'Am', 'F', 'C', 'G'], BAR * 0.45, 0.6, per=4, until=25.2)
arps(19.5, ['C', 'G', 'Am', 'F', 'C', 'G'], BAR * 0.45, 0.5, pattern=(0, 2, 1, 3), until=25.2)
# sun, sun and more sun: bright, getting faster and hotter
pads(25.3, ['C', 'F', 'C', 'G'], 1.15, 0.35, bright=2200)
arps(25.3, ['C', 'F', 'C', 'G', 'C'], 1.0, 0.6, until=27.0)
arps(27.0, ['C', 'F', 'G', 'C'], 0.72, 0.6, until=29.85)
for t0 in (26.36, 27.42, 27.67, 28.33): sparkle(t0, 0.28)
place(mus, trem([67, 72, 79], 3.0, 0.7), 27.0)
# drought: minor, sparse, falling
pads(29.9, ['Am', 'Dm', 'E', 'Am'], 1.3, 0.4, bright=900)
for k, m in enumerate([76, 74, 72, 71, 69, 68]): place(mus, musicbox(m, 0.5, dec=2.2), 30.5 + k * 0.42)
for k in range(5): place(mus, pizz(33 + [0, -2, -4, -5, -7][k], 0.6), 31.2 + k * 0.6)
# angry village: tension
place(mus, trem([57, 58, 64], 1.8, 1.0), 34.9)
for k in range(4): place(mus, pizz(40, 0.9), 35.0 + k * 0.35)
# night, sorry / grandma's advice: tender
pads(36.6, ['Am', 'F', 'C', 'G', 'Am', 'F'], 1.5, 0.38, bright=1000)
melody(37.4, [(0, 69, .5), (2, 67, .5), (4, 65, .5), (6, 64, .5)], 0.45, 0.5)
melody(40.6, [(0, 72, .5), (2, 71, .5), (4, 69, .5), (6, 72, .5), (8, 76, .6)], 0.4, 0.55)
sparkle(43.86, 0.5)
place(mus, bell(mtof(79), 0.45, 3), 43.9)
# determined: building up while she draws
bass(45.3, ['F', 'G', 'Am', 'F', 'G', 'C'], 1.0, 0.6, per=2, until=51.2)
arps(46.3, ['F', 'G', 'Am', 'F', 'G'], 1.0, 0.55, pattern=(0, 2, 3, 2), until=51.2)
for k in range(10): place(mus, musicbox(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][k], 0.4), 48.5 + k * 0.2)
sparkle(50.5, 0.5)
# rain all night: soft, peaceful
pads(51.2, ['F', 'C', 'G'], 1.1, 0.35, bright=900)
# morning: everything comes back — joy
pads(54.29, ['C', 'G', 'Am', 'F', 'C', 'G'], BAR * 0.8, 0.45, bright=2000)
arps(54.29, ['C', 'G', 'Am', 'F', 'C', 'G'], BAR * 0.8, 0.75, until=60.5)
bass(54.29, ['C', 'G', 'Am', 'F', 'C', 'G'], BAR * 0.8, 0.7, until=60.5)
place(mus, bell(mtof(72), 0.5, 4), 57.15)
for k, m in enumerate([72, 76, 79, 84, 88, 91]): place(mus, musicbox(m, 0.5), 57.2 + k * 0.12)
melody(57.6, [(0, 79), (1, 81), (2, 79), (3, 76), (4, 77, .8), (6, 79), (8, 84, .9)], 0.36, 0.6)
# finale: the village decides together
pads(60.5, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.42, bright=1800)
arps(60.5, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.7, until=BLACK)
bass(60.5, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.6, until=BLACK)
melody(60.7, [(0, 76), (1, 77), (2, 79), (4, 76, .8), (6, 74), (7, 72), (8, 74, .9), (10, 76), (12, 79), (14, 84, .9)], 0.36, 0.65)
for k, m in enumerate([60, 64, 67, 72, 76]): place(mus, musicbox(m + 12, 0.8, dec=2.5), BLACK + 0.05 + k * 0.09)
place(mus, pad(CH['C'], 2.7, 0.4, att=0.2, bright=1500), BLACK)
mus = reverb(mus, 2.0, 0.25, 3)

# ---------------- ambience ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
nz = rng.standard_normal(N)
# soft mountain breeze outdoors
outdoor = env([(0, 9.64, 1), (9.64, 14.1, 0.7), (15.25, 36.53, 1), (51.23, 52.6, 1), (54.29, 70, 1)])
amb += bp(nz, 200, 1200) * (0.5 + 0.3 * np.sin(2 * np.pi * tg / 5.3)) * outdoor * 0.25
# snow: hushed wind
amb += bp(rng.standard_normal(N), 400, 2500) * env([(15.25, 19.49, 1)]) * 0.35
# river water
river = bp(rng.standard_normal(N), 600, 5000) * (0.6 + 0.4 * np.sin(2 * np.pi * tg * 1.7))
amb += river * env([(29.88, 30.6, 0.9), (30.6, 31.18, 0.15), (54.29, 54.9, 0.3), (54.9, 55.9, 1)], 4) * 0.6
# rain: heavy outside, muffled at the window
rainN = bp(rng.standard_normal(N), 500, 9000)
amb += rainN * env([(51.23, 52.6, 0.9)], 4) + lp(rainN, 1200) * env([(52.6, 54.29, 0.9)], 4) * 0.9
def chirp(t, v, f0, r):
    d = 0.08 + r.random() * 0.06; tq = tt(d); f = f0 + 1800 * np.sin(np.pi * tq / d) ** 2 * (1 if r.random() < 0.5 else -0.4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tq / d) * v
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2600 + r.random() * 1600
        for k in range(1 + int(r.random() * 3)): place(amb, chirp(t, v * 0.06, f0, r), t + k * 0.13)
        t += 0.6 + r.random() * 1.4
birds(0.5, 9.6, 1.0, 1); birds(19.5, 27.0, 0.9, 2); birds(54.6, BLACK, 1.0, 3)
def crickets(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f = 4200 + r.random() * 600; d = 0.05; tq = tt(d)
        ch = np.sin(2 * np.pi * f * tq) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * tq))) * np.sin(np.pi * tq / d)
        for k in range(3): place(amb, ch * v * 0.05, t + k * 0.07)
        t += 0.5 + r.random() * 0.9
crickets(36.6, 51.2, 0.6, 4)
# cicadas in the heat
cic = np.sin(2 * np.pi * 5200 * tg) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * tg))) * (0.6 + 0.4 * np.sin(2 * np.pi * tg * 0.7))
amb += bp(cic, 3000, 8000) * env([(26.8, 29.88, 0.5), (29.88, 34.98, 1)], 3) * 0.12

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in ['acende.wav', 'buzina.wav', 'escada.wav', 'fosforo.wav', 'janela.wav', 'vento.wav']:
    if os.path.exists(f'assets/sfx/{f}'): os.remove(f'assets/sfx/{f}')
# crayon scratching on paper (1.3 s)
x = np.zeros(int(1.3 * SR))
r = np.random.default_rng(9); t = 0.0
while t < 1.2:
    d = 0.08 + r.random() * 0.12; tq = tt(d)
    place(x, bp(r.standard_normal(len(tq)), 1500, 7000) * np.sin(np.pi * tq / d) ** 0.6 * (0.5 + r.random() * 0.5), t); t += d * 0.9
save('giz.wav', x)
# book cover opening: leather creak + soft thud
t = tt(0.9); x = bp(rng.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * np.minimum(t / 0.5, 1)) * 0.4
place(x, np.sin(2 * np.pi * 90 * tt(0.2)) * np.exp(-tt(0.2) / 0.05) + lp(rng.standard_normal(int(0.2 * SR)), 900) * np.exp(-tt(0.2) / 0.04), 0.55)
save('livro.wav', reverb(x, 0.6, 0.25))
# magic sparkle
x = np.zeros(int(1.6 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=0.8), k * 0.05)
save('brilho.wav', reverb(x, 1.2, 0.4))
# door bursting open
t = tt(0.6); x = np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.06) + bp(rng.standard_normal(len(t)), 300, 3000) * np.exp(-t / 0.04)
save('porta.wav', reverb(x, 0.6, 0.25))
# soft distant thunder
t = tt(3.2); x = lp(rng.standard_normal(len(t)), 200) * np.exp(-t / 1.0) * (1 + 1.5 * np.exp(-t / 0.08))
save('trovao.wav', reverb(x, 2.0, 0.35, 7))
# angry crowd murmur
x = np.zeros(int(1.6 * SR)); r = np.random.default_rng(3)
for k in range(9):
    d = 0.4 + r.random() * 0.6; tq = tt(d); f = 140 + r.random() * 120 + 30 * np.sin(2 * np.pi * (2 + r.random() * 3) * tq)
    v = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 1800) * np.sin(np.pi * tq / d) * 0.5
    place(x, v, r.random() * 1.0)
save('multidao.wav', reverb(x, 0.8, 0.3))
# water drops (garden sprouting)
x = np.zeros(int(0.9 * SR))
for k, f in enumerate([1200, 1500, 1000, 1700]): tq = tt(0.12); place(x, np.sin(2 * np.pi * (f + 900 * tq / 0.12) * tq) * np.exp(-tq / 0.03), k * 0.18)
save('gotas.wav', x)

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = np.nan_to_num(x)
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
