# Trilha original (verão + Natal), ambiente (cigarras, pássaros, neve, grilos, vizinhos) e efeitos do episódio "O Boneco de Neve que Esperava".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/boneco: python3 tools/audio.py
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
# summer street: warm, lazy
pads(0.2, ['C', 'F'], 1.4, 0.3, bright=1600)
for k in range(4): place(mus, pizz([48, 55, 53, 52][k], 0.5), 0.3 + k * 0.7)
# it snows! wonder
place(mus, bell(mtof(84), 0.5, 4), 3.0)
for k in range(16): place(mus, musicbox([84, 88, 91, 96, 91, 88, 86, 84][k % 8], 0.4), 3.1 + k * 0.14)
place(mus, pad([48, 55, 64, 67], 4.3, 0.4, att=0.8, bright=1800), 3.0)
melody(4.6, [(0, 76), (1, 79), (2, 84, .9), (4, 83), (5, 79), (6, 76, .9)], 0.36, 0.5)
# building Floco: bouncy
bass(7.2, ['C', 'F', 'G', 'C'], 1.15, 0.6, per=4, until=11.8)
arps(7.2, ['C', 'F', 'G', 'C'], 1.15, 0.55, pattern=(0, 2, 1, 3), until=11.8)
sleigh(7.2, 11.8, 0.2875, 0.8)
sparkle(11.0, 0.45)
# the promise: tender
pads(11.8, ['F', 'C', 'G', 'C'], 1.07, 0.38, bright=1200)
melody(12.0, [(0, 72, .5), (2, 74, .5), (4, 76, .55), (6, 79, .6), (8, 77, .5), (10, 76, .55)], 0.36, 0.5)
place(mus, bell(mtof(79), 0.45, 3), 14.35)
# leaving: bittersweet
pads(16.07, ['Am', 'F', 'C', 'G'], 1.2, 0.38, bright=900)
melody(16.4, [(0, 69, .5), (2, 72, .5), (4, 71, .5), (6, 67, .5), (8, 69, .45)], 0.5, 0.5)
# the sun is back: heat, melting (falling)
place(mus, trem([60, 64, 67], 1.6, 0.6), 20.9)
place(mus, bell(mtof(72), 0.4, 2), 21.2)
for k, m in enumerate([84, 83, 81, 79, 77, 76, 74, 72]): place(mus, musicbox(m, 0.4, dec=1.0), 22.3 + k * 0.3)
pads(22.2, ['Am', 'E'], 1.4, 0.35, bright=800)
# dona Cida: curious, then worried
for k in range(6): place(mus, pizz([45, 48, 52, 50, 48, 45][k], 0.55), 25.0 + k * 0.4)
place(mus, pad([45, 52, 57, 60], 3.0, 0.38, att=0.6, bright=900), 27.3)
place(mus, trem([57, 60, 64], 2.6, 0.8), 30.3)
for k in range(3): place(mus, pizz(40, 0.8), 30.6 + k * 0.5)
# the whole street helps: march, building
bass(33.07, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.0, 0.65, per=4, until=41.1)
arps(33.07, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.0, 0.55, pattern=(0, 2, 1, 3), until=41.1)
sleigh(35.0, 41.1, 0.25, 0.7)
sparkle(34.1, 0.35); sparkle(36.3, 0.45); sparkle(40.6, 0.45)
# day and night: a little waltz, softer at night
for d, (t0, t1) in enumerate([(41.16, 42.3), (42.3, 43.6), (43.6, 44.7), (44.7, 45.8), (45.8, 46.5)]):
    nightp = d % 2 == 1
    arps(t0, ['C', 'F'] if not nightp else ['Am', 'F'], 0.6, 0.35 if nightp else 0.55, pattern=(0, 1, 2), until=t1)
    place(mus, pad(CH['Am'] if nightp else CH['C'], t1 - t0 + 0.3, 0.3, bright=700 if nightp else 1500), t0)
# the car comes back: anticipation
bass(46.5, ['F', 'G', 'F', 'G'], 0.85, 0.6, per=4, until=49.9)
place(mus, trem([65, 69, 72, 77], 3.4, 0.8), 46.6)
place(mus, bell(mtof(84), 0.5, 3), 50.0)
for k, m in enumerate([72, 76, 79, 84, 88, 91]): place(mus, musicbox(m, 0.45), 50.1 + k * 0.1)
# the whole street: big joy
pads(51.97, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.1, 0.45, bright=2000)
arps(51.97, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.1, 0.75, until=58.6)
bass(51.97, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.1, 0.7, until=58.6)
sleigh(51.97, 58.6, 0.275, 0.9)
melody(52.3, [(0, 76), (1, 77), (2, 79), (4, 84, .9), (6, 81), (7, 79), (8, 76, .9), (10, 79), (12, 84, 1.0)], 0.4, 0.6)
# the snow never came back: wistful
place(mus, pad([53, 57, 60, 64], 2.2, 0.4, att=0.4, bright=1000), 58.65)
melody(58.8, [(0, 72, .5), (2, 71, .5), (4, 69, .5)], 0.4, 0.5)
# every December: warm finale
pads(60.45, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.42, bright=1800)
arps(60.45, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.7, until=BLACK)
bass(60.45, ['F', 'G', 'C', 'Am', 'F', 'G'], 1.1, 0.6, until=BLACK)
sleigh(60.45, BLACK - 0.3, 0.275, 0.8)
melody(60.6, [(0, 76), (1, 76), (2, 76, .9), (4, 76), (5, 76), (6, 76, .9), (8, 76), (9, 79), (10, 72), (11, 74), (12, 76, 1.0)], 0.4, 0.6)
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
# soft breeze outdoors all the time; hushed when it snows
amb += bp(nz, 200, 1200) * (0.5 + 0.3 * np.sin(2 * np.pi * tg / 5.3)) * env([(0, 3.2, 0.6), (3.2, 20.9, 1.0), (20.9, BLACK, 0.5)]) * 0.22
# summer cicadas (sunny daytime)
cic = np.sin(2 * np.pi * 5200 * tg) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * tg))) * (0.6 + 0.4 * np.sin(2 * np.pi * tg * 0.7))
amb += bp(cic, 3000, 8000) * env([(0, 3.0, 0.8), (21.5, 33.0, 1.0), (33.0, 42.2, 0.6), (43.6, 44.6, 0.6), (46.0, 51.9, 0.7), (58.6, 60.4, 1.0)], 3) * 0.1
def chirp(t, v, f0, r):
    d = 0.08 + r.random() * 0.06; tq = tt(d); f = f0 + 1800 * np.sin(np.pi * tq / d) ** 2 * (1 if r.random() < 0.5 else -0.4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tq / d) * v
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2600 + r.random() * 1600
        for k in range(1 + int(r.random() * 3)): place(amb, chirp(t, v * 0.06, f0, r), t + k * 0.13)
        t += 0.6 + r.random() * 1.4
birds(0.3, 3.0, 1.0, 1); birds(33.1, 41.1, 0.8, 2); birds(60.5, BLACK, 1.0, 3)
def crickets(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f = 4200 + r.random() * 600; d = 0.05; tq = tt(d)
        ch = np.sin(2 * np.pi * f * tq) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * tq))) * np.sin(np.pi * tq / d)
        for k in range(3): place(amb, ch * v * 0.05, t + k * 0.07)
        t += 0.4 + r.random() * 0.6
crickets(42.4, 43.7, 0.8, 4); crickets(44.8, 45.9, 0.8, 5)
def murmur(t0, t1, v, seed):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        d = 0.4 + r.random() * 0.6; tq = tt(d); f = 140 + r.random() * 160 + 30 * np.sin(2 * np.pi * (2 + r.random() * 3) * tq)
        place(amb, bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 1800) * np.sin(np.pi * tq / d) * v, t); t += 0.15 + r.random() * 0.25
murmur(52.0, 58.6, 0.04, 5); murmur(60.5, BLACK, 0.035, 6)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in ['tombo.wav', 'arranhar.wav', 'porta.wav', 'papel.wav', 'latido.wav', 'latido1.wav']:
    if os.path.exists(f'assets/sfx/{f}'): os.remove(f'assets/sfx/{f}')
# car passing (engine hum with doppler-ish sweep)
t = tt(3.0); f = 70 + 15 * np.sin(np.pi * t / 3.0)
x = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR)) * np.sin(np.pi * t / 3.0) ** 1.5
x = lp(x, 600) + bp(rng.standard_normal(len(t)), 300, 2000) * np.sin(np.pi * t / 3.0) ** 2 * 0.3
save('carro.wav', x)
# car door slam
t = tt(0.5); x = np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.05) + bp(rng.standard_normal(len(t)), 200, 2500) * np.exp(-t / 0.03)
save('portacarro.wav', reverb(x, 0.4, 0.2))
# snow crunch / pat
def crunch(d=0.18, seed=1):
    r = np.random.default_rng(seed); tq = tt(d)
    return bp(r.standard_normal(len(tq)), 800, 6000) * (np.abs(np.sin(2 * np.pi * 40 * tq)) ** 4 + 0.3) * np.exp(-tq / (d / 3))
x = np.zeros(int(1.2 * SR))
for k in range(5): place(x, crunch(0.18, k), k * 0.22)
save('neve.wav', x)
# ice cubes clinking
x = np.zeros(int(1.0 * SR)); r = np.random.default_rng(8)
for k in range(9):
    f = 2500 + r.random() * 3000; tq = tt(0.15)
    place(x, (np.sin(2 * np.pi * f * tq) + 0.5 * np.sin(2 * np.pi * f * 2.7 * tq)) * np.exp(-tq / 0.03), r.random() * 0.6)
save('gelo.wav', reverb(x, 0.5, 0.2))
# parasol opening: whoosh + fabric pop
t = tt(0.7); x = bp(rng.standard_normal(len(t)), 300, 3000) * np.sin(np.pi * np.minimum(t / 0.45, 1)) * 0.6
place(x, lp(rng.standard_normal(int(0.12 * SR)), 1200) * np.exp(-tt(0.12) / 0.02) * 1.5, 0.42)
save('guardasol.wav', x)
# a drip
t = tt(0.25); save('gota.wav', np.sin(2 * np.pi * (900 + 1400 * t / 0.25) * t) * np.exp(-t / 0.04))
# paper
t = tt(0.5); x = bp(rng.standard_normal(len(t)), 1500, 8000) * (np.abs(np.sin(2 * np.pi * 7 * t)) ** 3) * np.sin(np.pi * t / 0.5)
save('papel.wav', x)
# neighbours cheering
x = np.zeros(int(2.2 * SR)); r = np.random.default_rng(13)
for k in range(14):
    d = 0.5 + r.random() * 0.8; tq = tt(d); f = 220 + r.random() * 260 + 80 * np.sin(np.pi * tq / d)
    place(x, bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 400, 2600) * np.sin(np.pi * tq / d) * 0.5, r.random() * 0.8)
for k in range(40): place(x, hp(r.standard_normal(int(0.02 * SR)), 1500) * 0.6, 0.3 + r.random() * 1.7)
save('vivas.wav', reverb(x, 0.8, 0.3))
# sleigh bells shake
x = np.zeros(int(1.2 * SR))
for k in range(8): place(x, jingle(1.0, 40 + k) / 0.12, k * 0.11)
save('sinos.wav', reverb(x, 1.0, 0.3))
# magic sparkle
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
