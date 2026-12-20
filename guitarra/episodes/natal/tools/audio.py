# Trilha original (natalina), ambiente (vento, nevasca, lareira, conversa) e efeitos do episódio "O Cachorro que Entregava Cartas".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/natal: python3 tools/audio.py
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




# ---------------- score (C major / A minor, music box + pizz + pads + sleigh bells) ----------------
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
def jingle(v=1.0, seed=0):
    r = np.random.default_rng(seed); n = int(0.25 * SR); x = np.zeros(n)
    for k in range(5):
        f = 5200 + r.random() * 2500; tq = tt(0.2)
        place(x, np.sin(2 * np.pi * f * tq) * np.exp(-tq / 0.04) * (0.5 + r.random() * 0.5), r.random() * 0.03)
    x += hp(r.standard_normal(n), 6000) * np.exp(-tt(0.25) / 0.03) * 0.4
    return x * v * 0.12
def sleigh(t0, t1, beat, v=1.0):
    t, k = t0, 0
    while t < t1: place(mus, jingle(v * (1 if k % 2 == 0 else 0.6), k), t); t += beat; k += 1
BAR = 2.2
# the village and its postman: jolly carol
pads(0.2, ['C', 'Am', 'F', 'G'], BAR, 0.3, bright=1400)
arps(0.4, ['C', 'Am', 'F', 'G'], BAR, 0.55, until=8.7)
bass(0.4, ['C', 'Am', 'F', 'G'], BAR, 0.5, until=8.7)
sleigh(0.4, 8.7, BAR / 4, 0.9)
melody(1.2, [(0, 76), (1, 76), (2, 76, .9), (4, 76), (5, 76), (6, 76, .9), (8, 76), (9, 79), (10, 72), (11, 74), (12, 76, 1.0)], BAR / 4, 0.55)
# the fall: slide down, then a sad lament
for k, m in enumerate([84, 81, 77, 74, 71, 67]): place(mus, musicbox(m, 0.45, dec=0.6), 8.5 + k * 0.05)
place(mus, pad([45, 52, 57], 6.3, 0.4, att=0.6, bright=800), 9.2)
melody(9.6, [(0, 69, .5), (2, 67, .5), (3, 65, .5), (4, 64, .6), (8, 69, .45), (10, 72, .5), (12, 71, .5)], 0.38, 0.5)
# Pipoca's idea: sneaky pizz, then he runs
for k in range(6): place(mus, pizz([45, 48, 52, 48, 45, 52][k], 0.6), 15.4 + k * 0.32)
place(mus, bell(mtof(84), 0.4, 2.5), 17.4)
bass(17.6, ['C', 'G', 'C', 'G'], 0.9, 0.6, per=4, until=21.3)
arps(17.6, ['C', 'G', 'C', 'G'], 0.9, 0.55, pattern=(0, 2, 1, 3), until=21.3)
sleigh(19.0, 21.3, 0.225, 0.8)
# the rounds: bouncy march with bells
bass(21.4, ['C', 'F', 'G', 'C', 'F', 'G'], 0.9, 0.65, per=4, until=26.6)
arps(21.4, ['C', 'F', 'G', 'C', 'F', 'G'], 0.9, 0.5, pattern=(0, 2, 1, 3), until=26.6)
sleigh(21.4, 26.6, 0.225, 0.8)
# dona Lurdes, alone: tender
pads(26.7, ['Am', 'F', 'C', 'G'], 1.6, 0.38, bright=900)
melody(27.0, [(0, 72, .5), (2, 71, .5), (4, 69, .5), (6, 67, .5), (8, 69, .55)], 0.5, 0.5)
place(mus, bell(mtof(79), 0.4, 3), 31.55)
# the letter, the hug: warm swell
pads(32.4, ['F', 'C', 'G', 'C'], 1.8, 0.45, bright=1600)
melody(34.8, [(0, 72), (1, 74), (2, 76), (4, 79, .9), (6, 77), (7, 76), (8, 74, .9), (10, 72)], 0.36, 0.55)
sparkle(37.0, 0.45)
# the blizzard: minor, tremolo, tension
pads(39.6, ['Am', 'Dm', 'E', 'Am'], 1.27, 0.45, bright=700)
place(mus, trem([57, 58, 64], 4.8, 0.9), 39.7)
for k in range(6): place(mus, pizz(33 + [0, 0, -2, 0, -4, -5][k], 0.7), 40.2 + k * 0.7)
for k, m in enumerate([76, 75, 74, 72, 71]): place(mus, musicbox(m, 0.4, dec=1.4), 42.4 + k * 0.4)
# the search: lonely, then the whole village comes out — building
pads(44.7, ['Am', 'F'], 1.1, 0.4, bright=900)
bass(46.9, ['F', 'G', 'Am', 'F', 'G'], 0.9, 0.65, per=2, until=51.3)
arps(47.3, ['F', 'G', 'Am', 'F', 'G'], 0.9, 0.5, pattern=(0, 2, 3, 2), until=51.3)
place(mus, trem([65, 69, 72], 2.6, 0.7), 48.6)
# the bark: hush... then joy
place(mus, pad([48, 55, 64], 2.2, 0.3, att=0.4, bright=1200), 51.4)
for k, m in enumerate([72, 76, 79, 84, 88, 91]): place(mus, musicbox(m, 0.5), 53.4 + k * 0.1)
place(mus, bell(mtof(72), 0.55, 4), 53.4)
arps(53.6, ['C', 'G'], 0.95, 0.7, until=55.5)
sleigh(53.6, 55.5, 0.24, 1.0)
# the dinner: jolly carol, full
pads(55.53, ['C', 'Am', 'F', 'G'], 1.34, 0.45, bright=2000)
arps(55.53, ['C', 'Am', 'F', 'G'], 1.34, 0.7, until=60.8)
bass(55.53, ['C', 'Am', 'F', 'G'], 1.34, 0.65, until=60.8)
sleigh(55.53, 60.8, 0.335, 0.9)
melody(55.7, [(0, 76), (1, 76), (2, 76, .9), (4, 76), (5, 76), (6, 76, .9), (8, 76), (9, 79), (10, 72), (11, 74), (12, 76, 1.0)], 0.335, 0.6)
# "obrigada, Pipoca": tender
pads(60.89, ['F', 'C', 'G', 'C'], 0.95, 0.4, bright=1200)
melody(61.0, [(0, 72, .5), (2, 76, .5), (4, 79, .5), (6, 77, .5), (8, 76, .55)], 0.4, 0.5)
# next Christmas: finale
pads(64.45, ['C', 'F', 'G', 'C', 'F', 'G'], 1.0, 0.42, bright=1800)
arps(64.45, ['C', 'F', 'G', 'C', 'F', 'G'], 1.0, 0.7, until=BLACK)
bass(64.45, ['C', 'F', 'G', 'C', 'F', 'G'], 1.0, 0.6, until=BLACK)
sleigh(64.45, BLACK - 0.3, 0.25, 0.9)
melody(64.6, [(0, 76), (1, 77), (2, 79), (4, 84, .9), (6, 81), (7, 79), (8, 76, .9), (10, 79), (12, 84, 1.0)], 0.4, 0.6)
for k, m in enumerate([60, 64, 67, 72, 76]): place(mus, musicbox(m + 12, 0.8, dec=2.5), BLACK + 0.05 + k * 0.09)
place(mus, bell(mtof(72), 0.5, 3), BLACK + 0.05)
place(mus, pad(CH['C'], 2.7, 0.4, att=0.2, bright=1500), BLACK)
mus = reverb(mus, 2.0, 0.25, 3)

# ---------------- ambience ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
nz = rng.standard_normal(N)
# winter air outdoors; howling blizzard
outdoor = env([(0, 39.63, 0.6), (39.63, 44.7, 1.6), (44.7, 49.5, 1.2), (49.5, 51.4, 0.8), (51.4, 55.53, 0.45), (64.45, BLACK, 0.5)])
amb += bp(nz, 200, 1400) * (0.5 + 0.3 * np.sin(2 * np.pi * tg / 4.1)) * outdoor * 0.28
howl = np.sin(2 * np.pi * np.cumsum(420 + 160 * np.sin(2 * np.pi * tg * 0.23) + 60 * np.sin(2 * np.pi * tg * 0.61)) / SR)
amb += bp(howl * (0.6 + 0.4 * np.sin(2 * np.pi * tg * 0.4)) + bp(rng.standard_normal(N), 600, 1600) * 0.6, 300, 1800) * env([(39.63, 46.9, 1), (46.9, 49.5, 0.5)], 2) * 0.22
# indoors: fireplace crackle + table chatter
r = np.random.default_rng(12)
for k in range(120):
    t = 55.53 + r.random() * 9.0; d = 0.004 + r.random() * 0.01
    place(amb, hp(r.standard_normal(int(d * SR)), 2000) * (0.2 + r.random() * 0.6) * 0.18, t)
def murmur(t0, t1, v, seed):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        d = 0.4 + r.random() * 0.6; tq = tt(d); f = 140 + r.random() * 140 + 30 * np.sin(2 * np.pi * (2 + r.random() * 3) * tq)
        place(amb, bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 1800) * np.sin(np.pi * tq / d) * v, t); t += 0.15 + r.random() * 0.25
murmur(55.6, 60.7, 0.05, 5); murmur(60.9, 64.4, 0.02, 6)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in ['giz.wav', 'livro.wav', 'brilho.wav', 'multidao.wav', 'gotas.wav', 'trovao.wav']:
    if os.path.exists(f'assets/sfx/{f}'): os.remove(f'assets/sfx/{f}')
# dog bark (two "au")
def woof(f0=520, d=0.16, seed=1):
    r = np.random.default_rng(seed); tq = tt(d); f = f0 * (1 + 0.25 * np.sin(np.pi * tq / d)) * np.exp(-tq * 1.5)
    ph = 2 * np.pi * np.cumsum(f) / SR; src = sum(np.sin(k * ph) / k for k in range(1, 12)) + r.standard_normal(len(tq)) * 0.5
    y = bp(src, 500, 1500) + 0.6 * bp(src, 1800, 3200)
    return y * np.sin(np.pi * tq / d) ** 0.5
x = np.zeros(int(0.8 * SR)); place(x, woof(540, 0.17, 1), 0.0); place(x, woof(500, 0.2, 2), 0.32)
save('latido.wav', reverb(x, 0.5, 0.15))
# a single happy yip (finale/card)
save('latido1.wav', reverb(woof(620, 0.14, 3), 0.4, 0.15))
# slip on ice + thud
t = tt(1.0); f = 900 - 600 * t
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - 0.2) / 0.15) ** 2) * 0.4 + bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-((t - 0.2) / 0.12) ** 2) * 0.5
place(x, np.sin(2 * np.pi * 80 * tt(0.3)) * np.exp(-tt(0.3) / 0.07) + lp(rng.standard_normal(int(0.3 * SR)), 700) * np.exp(-tt(0.3) / 0.05), 0.42)
save('tombo.wav', reverb(x, 0.6, 0.2))
# claws scratching a door
x = np.zeros(int(1.0 * SR)); r = np.random.default_rng(4)
for k in range(6):
    d = 0.09 + r.random() * 0.05; tq = tt(d)
    place(x, bp(r.standard_normal(len(tq)), 2000, 7000) * np.sin(np.pi * tq / d) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * tq))), k * 0.16)
save('arranhar.wav', x)
# door opening (creak + soft knock of the latch)
t = tt(0.9); f = 300 + 150 * np.sin(np.pi * t / 0.9)
x = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * rng.random(len(t))), 400, 2500) * np.sin(np.pi * t / 0.9) * 0.3
place(x, np.sin(2 * np.pi * 160 * tt(0.15)) * np.exp(-tt(0.15) / 0.03), 0.0)
save('porta.wav', reverb(x, 0.6, 0.25))
# paper / envelope
t = tt(0.5); x = bp(rng.standard_normal(len(t)), 1500, 8000) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** 3) * np.sin(np.pi * t / 0.5)
save('papel.wav', x)
# sleigh bells shake
x = np.zeros(int(1.2 * SR))
for k in range(8): place(x, jingle(1.0, 40 + k) / 0.12, k * 0.11)
save('sinos.wav', reverb(x, 1.0, 0.3))
# magic sparkle (the letter, the reunion)
x = np.zeros(int(1.6 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=0.8), k * 0.05)
save('brilho.wav', reverb(x, 1.2, 0.4))

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = np.nan_to_num(x)
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
