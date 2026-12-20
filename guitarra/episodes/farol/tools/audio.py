# Trilha original, mar/tempestade e efeitos do episódio "O Farol que Acendia Sozinho".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/farol: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(404)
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



def smooth(k): k = min(1, max(0, k)); return k * k * (3 - 2 * k)
def stormK(t): return 0 if t < 34 else smooth((t - 34) / 2.2) if t < 57 else 1 - smooth((t - 57) / 3)
FLASHES = [36.75, 37.05, 41.2, 43.0, 47.6, 54.0]

# ---------------- score (D minor / F major, music box + strings) ----------------
mus = np.zeros(N)
CH = {'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'F': [53, 57, 60], 'C': [48, 52, 55], 'Gm': [43, 46, 50], 'A': [45, 49, 52], 'Asus': [45, 50, 52], 'D': [50, 54, 57]}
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
BAR = 2.4
# dusk: lullaby by the sea
pads(0.2, ['Dm', 'Bb', 'F'], BAR, 0.3, bright=1100)
melody(0.6, [(0, 69), (1, 70), (2, 69), (3, 65), (4, 67, .8), (6, 69), (7, 72), (8, 70, .9), (10, 69, .8)], BAR / 4, 0.6)
# the light turns on by itself: shimmer
place(mus, bell(mtof(81), 0.45, 4), 8.8)
for k, m in enumerate([69, 72, 76, 81, 84]): place(mus, musicbox(m, 0.5), 8.8 + k * 0.07)
# the fishermen's fear: low mystery
bass(10.6, ['Dm', 'Gm', 'A', 'Dm'], BAR * 0.8, 0.7)
pads(10.6, ['Dm', 'Gm', 'A'], BAR * 0.8, 0.3, bright=900)
melody(10.7, [(0, 62), (1, 65), (2, 64), (3, 61), (4, 62, .8)], 0.48, 0.55)
# Davi: curious, bouncy
arps(15.3, ['F', 'C', 'Dm', 'Bb'], BAR * 0.6, 0.7, until=19.7)
bass(15.3, ['F', 'C', 'Dm', 'Bb'], BAR * 0.6, 0.6, per=4, until=19.7)
# climbing: rising pizz steps
for k in range(10): place(mus, pizz(50 + [0, 2, 3, 5, 7, 8, 10, 12, 14, 15][k], 0.6), 19.75 + k * 0.13)
place(mus, pad([50, 57, 62], 2.2, 0.4, att=0.5, bright=1800), 21.0)
# wonder: fireflies
pads(23.15, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'F'], 1.4, 0.35, bright=1600)
for k in range(30): place(mus, musicbox([81, 84, 86, 88, 89, 91][k % 6] - (12 if k % 5 == 0 else 0), 0.35), 25.1 + k * 0.17 + (k % 3) * 0.03)
melody(29.0, [(0, 77), (1, 76), (2, 74), (3, 72), (4, 74), (6, 77), (7, 81, .9)], 0.4, 0.65)
# storm: dark, tremolo, drums
place(mus, pad([38, 45, 50], 6.0, 0.6, att=1.5, bright=800), 34.2)
place(mus, trem([62, 63, 69], 6.0, 1.0), 34.6)
for k in range(6): place(mus, pizz(38, 0.9), 40.9 + k * 0.5)
place(mus, trem([57, 58, 62], 3.2, 0.8), 40.9)
# calm / hope
place(mus, pad(CH['F'], 2.3, 0.35, att=0.6, bright=1200), 44.08)
melody(44.2, [(0, 72, .5), (2, 74, .5), (3, 76, .5)], 0.35, 0.6)
# relight: building
bass(46.37, ['Dm', 'Bb', 'F', 'C'], 1.5, 0.6)
arps(47.9, ['Dm', 'Bb', 'F', 'C'], 1.5, 0.6, pattern=(0, 2, 3, 2), until=53.8)
for k in range(12): place(mus, musicbox(74 + [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 22][k], 0.4), 49.9 + k * 0.21)
# triumph: lighthouse blazes, boat home
pads(53.78, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.85, 0.5, bright=2200)
arps(53.78, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.85, 0.85, until=59.0)
bass(53.78, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.85, 0.8, until=59.0)
place(mus, bell(mtof(77), 0.5, 4), 54.3)
# reunion: tender
pads(59.19, ['Bb', 'F', 'C'], 1.8, 0.35, bright=1000)
melody(59.4, [(0, 77, .6), (2, 76, .5), (4, 72, .5), (8, 74, .6), (10, 77, .6)], 0.4, 0.6)
# finale
pads(64.54, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.6 * 2, 0.42, bright=1800)
arps(64.54, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.6 * 2, 0.75, until=BLACK)
melody(64.6, [(0, 69), (1, 70), (2, 69), (3, 65), (4, 67, .8), (6, 69), (7, 72), (8, 77, .9), (10, 76), (11, 77, .9)], BAR * 0.6 * 2 / 4, 0.7)
for k, m in enumerate([65, 69, 72, 77, 81]): place(mus, musicbox(m + 12, 0.8, dec=2.5), BLACK + 0.05 + k * 0.09)
place(mus, pad(CH['F'], 2.7, 0.4, att=0.2, bright=1500), BLACK)
mus = reverb(mus, 2.2, 0.28, 3)

# ---------------- ambience: waves, crickets, storm ----------------
amb = np.zeros(N); tg = np.arange(N) / SR
nz = rng.standard_normal(N)
st = np.array([stormK(t) for t in tg[::441]]); st = np.repeat(st, 441)[:N]; st = np.clip(lp(np.pad(st, (0, N - len(st))), 4), 0, 1)
swell = 0.55 + 0.45 * np.sin(2 * np.pi * tg / 6.5) ** 2
waves = lp(nz, 700) * swell * (0.5 + st * 1.2)
rain = (bp(nz, 500, 9000) * 0.6) * st
wind = bp(rng.standard_normal(N), 200, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * tg / 3.1)) * st * 0.9
# indoor (lantern room / stairs) muffles everything
indoor = np.zeros(N)
for a, b in [(19.75, 33.0), (37.4, 40.89), (44.08, 53.78)]: indoor[int(a * SR):int(b * SR)] = 1
indoor = lp(indoor, 6)
outdoor = waves * 0.6 + rain + wind
amb += outdoor * (1 - indoor) + lp(outdoor, 500) * indoor * 0.9
# window open: wind blasts in
op = ((tg >= 37.75) & (tg < 46.9)).astype(float); op = lp(op, 8)
amb += bp(rng.standard_normal(N), 300, 4000) * op * indoor * 0.5
def crickets(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f = 4200 + r.random() * 600; d = 0.05; tq = tt(d)
        ch = np.sin(2 * np.pi * f * tq) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * tq))) * np.sin(np.pi * tq / d)
        for k in range(3): place(amb, ch * v * 0.06, t + k * 0.07)
        t += 0.5 + r.random() * 0.9
crickets(3.0, 19.7, 0.8, 1); crickets(59.2, BLACK, 0.8, 2)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(3.2); x = lp(rng.standard_normal(len(t)), 220) * np.exp(-t / 0.9) * (1 + 2 * np.exp(-t / 0.05)) + bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t / 0.08) * 0.5
save('trovao.wav', reverb(x, 2.0, 0.35, 7))
t = tt(1.2); f = 300 + 140 * np.sin(np.pi * t / 1.2) + 40 * np.sin(2 * np.pi * 6 * t)
x = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * rng.random(len(t))), 250, 3000) * np.sin(np.pi * t / 1.2) ** 0.7
save('porta.wav', reverb(x, 0.8, 0.3))
def knock(v=1.0, f=150):
    n = int(0.14 * SR); tq = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tq) * np.exp(-tq / 0.03) + bp(rng.standard_normal(n), 800, 3500) * np.exp(-tq / 0.01) * 0.7) * v
x = np.zeros(int(1.4 * SR))
for k in range(10): place(x, knock(0.8 + 0.2 * (k % 2), 140 + (k % 3) * 10), k * 0.13)
save('escada.wav', reverb(x, 0.9, 0.35))
t = tt(0.9); x = bp(rng.standard_normal(len(t)), 200, 1500) * np.exp(-t / 0.12) + np.sin(2 * np.pi * 80 * t) * np.exp(-t / 0.08)
save('janela.wav', reverb(x, 0.8, 0.3))
t = tt(1.6); x = bp(rng.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * t / 1.6) ** 1.5
save('vento.wav', x)
# match strike + flame whoosh
x = np.zeros(int(1.2 * SR)); t = tt(0.25)
place(x, bp(rng.standard_normal(len(t)), 2000, 8000) * np.exp(-t / 0.08), 0)
t = tt(0.9); place(x, lp(rng.standard_normal(len(t)), 1200) * np.sin(np.pi * t / 0.9) * 0.6, 0.15)
save('fosforo.wav', x)
# lighthouse "switching on": soft magical swell
t = tt(1.5); x = sum(np.sin(2 * np.pi * mtof(m) * t) for m in (69, 76, 81)) * np.minimum(1, t / 0.1) * np.exp(-t / 0.6)
save('acende.wav', reverb(x, 1.2, 0.4))
# boat horn
t = tt(1.4); x = (np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sin(2 * np.pi * 220 * t)) ; x = lp(x, 900) * np.minimum(1, t / 0.08) * np.minimum(1, (1.4 - t) / 0.2)
save('buzina.wav', reverb(x, 1.5, 0.35))

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
