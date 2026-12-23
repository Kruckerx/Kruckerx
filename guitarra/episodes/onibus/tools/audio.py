# Trilha original (drone, piano, violão, caixinha de música), ambiente (motor, chuva, noite) e efeitos do episódio "O Ônibus que Parava pra Ninguém".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/onibus: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1313)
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
TEMA = [(0, 69), (1.5, 72, .8), (3, 71, .8), (4.5, 64, .8)]                     # o ponto vazio (menor)
CASA = [(0, 64), (1, 67), (2, 72, .9), (3.5, 71, .8), (5, 67), (6, 72, .9)]      # o mesmo gesto, em maior: alguém esperou
def drone(t0, d, v=1.0, m=33):
    t = tt(d); x = sum(np.sin(2 * np.pi * mtof(m + dt) * t) for dt in (-.06, .05, 12.04)) + .5 * np.sin(2 * np.pi * mtof(m + 7) * t)
    place(mus, lp(x * (0.75 + 0.25 * np.sin(2 * np.pi * .17 * t)), 420) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.2) * v * .11, t0)
def pulse(t0, t1, per, v=1.0):
    t = t0
    while t < t1:
        q = tt(.5); place(mus, np.sin(2 * np.pi * (48 + 40 * np.exp(-q / .03)) * q) * np.exp(-q / .11) * v * .55, t); place(mus, np.sin(2 * np.pi * (44 + 30 * np.exp(-q / .03)) * q) * np.exp(-q / .1) * v * .35, t + .22); t += per
def riser(t0, d, v=1.0):
    t = tt(d); place(mus, bp(rng.standard_normal(len(t)), 300, 3000) * (t / d) ** 3 * v * .16, t0); place(mus, trem([57, 58, 64], d, 1.0) * v, t0)
def fall_(t0, v=1.0):
    t = tt(2.2); place(mus, lp(np.sin(2 * np.pi * np.cumsum(70 - 14 * t) / SR), 260) * np.exp(-t / .7) * v * .8, t0)
W = dict(inst=mb)
W = dict(inst=mb)
CNT = [w['s'] for w in next(l for l in P['lines'] if l['id'] == 'n07')['words'][:7]] + [98.0]
def tick(t0, v=1.0, f=900):
    q = tt(.12); place(mus, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 2.7 * q)) * np.exp(-q / .018) * v * .3, t0)
# 1. o ponto onde não tinha ninguém
drone(.2, 16.2, 1.1); mel(1.6, TEMA, .55, .34, **W); mel(8.4, TEMA, .55, .28, **W); fall_(4.4, .5)
for i, t in enumerate([10.3, 10.75, 11.2, 11.7]): tick(t, .8)
violao(16.5, ['Am', 'E'], 1.9, .34, until=20.2)
for t in (20.7, 21.9, 23.0): tick(t, .9)
place(mus, pad([45, 52, 60], 4.8, .26, att=1.2, bright=600), 21.0)
# 2. fantasma
drone(26.0, 9.2, 1.25, 32); mel(27.2, [(0, 81, .6), (1, 80, .6), (2, 81, .6), (3, 75, .7)], .5, .26, **W); riser(29.6, 2.4, .7); fall_(32.2, 1.0); pulse(32.4, 35, .9, .6)
drone(35.4, 10.8, .9); mel(38.4, TEMA, .6, .24, **W); fall_(40.0, .7); pulse(42.6, 45.8, 1.05, .5)
# 3. o retrovisor
bassn(46.8, ['Am', 'F', 'Dm', 'E'], 1.95, .36); pads(46.8, ['Am', 'F', 'Dm', 'E'], 1.95, .24, bright=800); mel(48.8, TEMA, .5, .4); fall_(54.0, .6)
pads(54.9, ['F', 'C', 'E'], 1.9, .28, bright=900); mel(56.2, TEMA, .6, .42)
parp(61.0, ['Am', 'F', 'C', 'G', 'F'], 2.1, .28, until=71.4); pads(61.0, ['Am', 'F', 'C', 'G', 'F'], 2.1, .22, bright=900); mel(63.4, TEMA, .6, .32, **W); mel(68.2, CASA[:4], .6, .32)
place(mus, pad([53, 57, 64], 5, .28, att=1.0, bright=700), 71.6); mel(72.6, TEMA, .55, .3, **W)
# 4. a tempestade e a contagem
drone(76.3, 12.2, 1.2, 33); pulse(79.8, 88, 1.0, .55)
for k in range(8): place(mus, pizz([57, 60, 57, 63][k % 4], .5), 82.8 + k * .26)
for i, t in enumerate(CNT): tick(t, .7 + .05 * i, 800 + 45 * i); place(mus, pad([45 + i // 2, 52 + i // 2], 1.5, .16 + .02 * i, att=.2, bright=600 + 90 * i), t)
pulse(92.2, 98.4, .8, .7); riser(94.6, 4.6, 1.2)
# 5. "espera!"
for k in range(20): place(mus, pizz([45, 57, 60, 57, 44, 56, 59, 56][k % 8] + 12, .55), 100.8 + k * .19)
pulse(100.8, 104.6, .5, .6); pads(105.4, ['F', 'G'], 1.8, .3, bright=1200); mel(106.6, CASA, .42, .4, **W)
violao(115.3, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.25, .5, until=123.2); bassn(115.3, ['C', 'G', 'Am', 'F', 'C', 'G'], 1.25, .4); mel(119.0, CASA, .3, .46)
for k in range(32): place(mus, pizz([60, 64, 67, 72][k % 4], .4), 119.0 + k * .13)
# 6. era ela
pads(123.6, ['C', 'F'], 1.8, .28, bright=1000); place(mus, pad([53, 60, 69], 4.6, .3, att=1.4, bright=700), 127.6); fall_(130.2, .6); mel(131.9, TEMA, .55, .4)
pads(134.6, ['F', 'G', 'C'], 1.35, .36, bright=1300); mel(135.4, CASA, .42, .55); bassn(135.4, ['F', 'C'], 1.6, .4)
# 7. hoje
parp(138.4, ['C', 'Am', 'F', 'G'], 1.6, .3, until=144.6); pads(138.4, ['C', 'Am', 'F', 'G'], 1.6, .26, bright=1200); mel(139.4, CASA, .5, .38, **W)
pads(144.8, ['F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.68, .28, bright=1300); parp(144.8, ['F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.68, .28, until=BLACK); mel(146.4, CASA, .5, .42)
for i, t in enumerate([149.0, 149.45, 149.9, 150.35, 150.8, 151.4, 152.1, 152.9, 153.9]): tick(t, .5)
mel(152.6, CASA, .5, .5); place(mus, pad([48, 55, 64, 67], 2.6, .3, att=.1, bright=1200), BLACK + .1); mel(BLACK + .3, [(0, 72), (1, 76), (2, 84, .8)], .35, .42, **W)

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
mot = lp(sum(np.sign(np.sin(2 * np.pi * f * tN)) * v for f, v in ((41, 1), (55.3, .5), (82.7, .35))), 260) * (.8 + .2 * np.sin(2 * np.pi * 7.3 * tN))
amb += mot * env([(0, 4, .5), (4, 13.8, .16), (13.8, 16.4, .5), (16.4, 26, .16), (26, 30, .34), (30, 35.3, .14), (35.3, 40.4, .34), (40.4, 48.7, .13), (52, 58, .3), (60.5, 71.6, .1), (71.6, 80, .3), (80, 104.7, .15), (104.7, 118.9, .14), (118.9, 123.3, .75), (138.2, 147, .3), (147, BLACK, .14)]) * .5
amb += (hp(nz, 1400) * .5 + lp(nz, 500) * 1.1) * env([(48.75, 52, .5), (52, 54.9, .35), (54.9, 60.4, 1), (76.2, 82.8, 1.1), (82.8, 92.2, .4), (92.2, 94.9, 1.1), (94.9, 100.8, .45), (100.8, 104.7, 1.1), (104.7, 118.9, .4), (118.9, 123.3, .9), (123.3, 138, .4)]) * .4
for a, b in [(0, 7.5), (13.2, 16.4), (30, 34), (144.6, 148.6), (151.4, TOTAL)]:
    for t in np.arange(a + .2, b - .3, .85):
        q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .03, t)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(.9); save('porta.wav', hp(rng.standard_normal(len(t)), 2200) * np.exp(-t / .16) + np.where(t > .55, lp(rng.standard_normal(len(t)), 500) * np.exp(-(t - .55).clip(0) / .05), 0) * 2.5)
t = tt(1.4); save('freio.wav', bp(rng.standard_normal(len(t)), 2400, 5200) * np.sin(np.pi * t / 1.4) ** 2 * .5 + np.sin(2 * np.pi * np.cumsum(2500 - 500 * t) / SR) * np.sin(np.pi * t / 1.4) ** 3 * .3)
t = tt(4.0); save('trovao.wav', lp(rng.standard_normal(len(t)), 160) * np.exp(-t / 1.1) * (1 + .7 * np.sin(2 * np.pi * 2.3 * t)) * 3 + bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t / .12) * .7)
t = tt(3.0); save('vento.wav', bp(rng.standard_normal(len(t)), 250, 900) * np.sin(np.pi * t / 3) * (.7 + .3 * np.sin(2 * np.pi * 1.3 * t)))
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.3); save('poca.wav', bp(rng.standard_normal(len(t)), 700, 5000) * np.exp(-t / .06) + np.sin(2 * np.pi * 90 * t) * np.exp(-t / .04) * .6)
t = tt(4.2); save('acelera.wav', lp(np.sign(np.sin(2 * np.pi * np.cumsum(50 + 75 * (1 - np.exp(-t / 1.4))) / SR)), 420) * np.minimum(1, t / .2) * np.minimum(1, (4.2 - t) / .6))
t = tt(.55); save('buzina.wav', lp(sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (311, 392)), 2200) * np.minimum(1, t / .02) * np.minimum(1, (.55 - t) / .06))
t = tt(1.0); save('susto.wav', reverb(sum(np.sin(2 * np.pi * mtof(m) * t) for m in (45, 51, 57)) * np.exp(-t / .3), 1.0, .4))
t = tt(1.4); vz = sum(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.sin(2 * np.pi * r * t))) / SR)), 900) for f, r in ((130, 3.1), (155, 2.3), (210, 3.7), (175, 4.1))); save('reclama.wav', bp(vz, 300, 1400) * np.sin(np.pi * t / 1.4) ** .6)
x = np.zeros(int(1.8 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=.8), k * .06)
save('brilho.wav', reverb(x, 1.2, .4))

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
