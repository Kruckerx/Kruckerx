# Trilha original (violão, piano, caixinha de música), ambiente (loja, rua, jardim, quarto) e efeitos do episódio "As Flores Mortas de Sexta-Feira".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/flores: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1212)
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
TEMA = [(0, 67), (1, 72), (2, 76, .9), (3.5, 74, .8), (4, 72), (5, 69), (6, 67, .9)]      # "ainda tem jeito"
PERDA = [(0, 76, .9), (1.5, 72, .7), (3, 71, .8), (5, 69, .8)]                            # o que ela esqueceu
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
# 1. a loja: curiosidade leve
violao(.3, ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.9, .42, until=16.2); mel(1.0, TEMA, .5, .32, **W); mel(8.9, [(0, 67), (1, 66, .7), (2, 63, .8)], .45, .3, **W)
pads(16.4, ['F', 'C'], 2.3, .24, bright=900); mel(17.0, TEMA, .55, .26, **W)
for k in range(28): place(mus, pizz([45, 52, 48, 52, 44, 52, 48, 52][k % 8] + 12, .42), 21.4 + k * .3)
mel(24.5, [(0, 72, .6), (.5, 71, .6), (1, 72, .6), (1.5, 66, .7)], .5, .3, **W)
# 2. seguindo o senhor; o portão; o jardim abre
for k in range(32): place(mus, pizz([45, 57, 52, 57, 41, 53, 48, 53][k % 8] + 12, .4), 31.0 + k * .28)
mel(33.0, PERDA, .5, .26, **W); riser(38.3, 2.2, .5)
pads(40.6, ['C', 'F', 'C', 'G', 'F', 'C', 'G', 'C'], 2.1, .34, bright=1700); parp(40.6, ['C', 'F', 'C', 'G', 'F', 'C', 'G', 'C'], 2.1, .34, pattern=(0, 1, 2, 3, 2, 1), until=57.2); mel(41.0, TEMA, .5, .5); mel(45.3, TEMA, .5, .36, **W); mel(53.4, [(0, 76), (1, 79), (2, 84, .8)], .45, .32, **W)
# 3. "como é o seu nome?": tudo para
place(mus, pad([45, 52, 60], 5.6, .26, att=1.6, bright=600), 60.2); fall_(62.0, .5)
bassn(63.6, ['Am', 'F', 'C', 'G'], 1.9, .4); parp(63.6, ['Am', 'F', 'C', 'G'], 1.9, .3, until=70.9); mel(64.0, PERDA, .55, .44); mel(67.6, PERDA, .5, .3, **W)
pads(71.0, ['F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.52, .32, bright=1300); parp(71.0, ['F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.52, .32, until=81.4); mel(72.9, TEMA, .5, .5); mel(77.4, TEMA, .48, .4, **W)
# 4. a sexta em que ele não veio
drone(81.8, 5.0, .9); mel(82.6, PERDA, .5, .26, **W)
for k in range(26): place(mus, pizz([45, 52, 57, 52, 44, 52, 56, 52][k % 8] + 12, .34 + .012 * k), 86.2 + k * .18)
riser(88.4, 2.4, .7)
place(mus, pad([53, 60, 69], 6.5, .3, att=1.6, bright=800), 91.0); bassn(91.4, ['F', 'C', 'Am', 'F', 'C', 'G'], 1.85, .34); mel(93.0, PERDA, .6, .34); mel(98.0, TEMA, .55, .34, **W)
pads(102.4, ['Am', 'F'], 2.4, .24, bright=700); mel(105.2, [(0, 67, .6), (1.4, 72, .6)], .8, .24, **W)
# 5. "esse aqui ainda tem jeito": o tema resolve
pads(109.8, ['F', 'G', 'C'], 1.4, .34, bright=1100); mel(111.0, TEMA, .45, .55); bassn(112.4, ['C'], 1.4, .4)
violao(114.3, ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.55, .44, until=BLACK); pads(114.3, ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'], 1.55, .24, bright=1400); mel(115.0, TEMA, .45, .42); mel(120.4, TEMA, .5, .36, **W)
mel(125.6, [(0, 67), (1, 72), (2, 76), (3, 79), (4, 84, .9)], .4, .5); place(mus, pad([48, 55, 64, 67], 2.5, .3, att=.1, bright=1200), BLACK + .1); mel(BLACK + .4, [(0, 72), (1, 76), (2, 84, .8)], .3, .4, **W)

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N)
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 240) * env([(0, 30.8, .6), (81.7, 86.3, .6), (90.9, 120.6, .5)]) * .5
amb += (lp(nz, 200) * .8 + bp(nz, 400, 1500) * .06) * env([(30.8, 40.7, 1), (86.3, 90.9, 1), (120.6, BLACK, .7)])
amb += bp(nz, 500, 2600) * env([(40.7, 63.4, 1), (70.9, 81.7, 1)], 2) * .07 * (1 + .5 * np.sin(2 * np.pi * .13 * np.arange(N) / SR))
r2 = np.random.default_rng(7)
def bird(t0, g):
    f0 = r2.uniform(2600, 4200)
    for i in range(r2.integers(2, 5)):
        q = tt(.09); place(amb, np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(np.pi * q / .09) * r2.choice([-1, 1])) / SR) * np.sin(np.pi * q / .09) * g, t0 + i * .13)
for a, b, g_, st in [(30.9, 40.5, .05, 1.5), (40.8, 63, .1, .8), (71.2, 81.5, .1, .9), (91, 114, .025, 2.4), (120.8, 128, .06, 1.2)]:
    t = a
    while t < b - .8: bird(t, g_); t += st * r2.uniform(.6, 1.5)
for a, b in [(82, 86), (91.4, 96), (103.8, 108.6)]:
    for t in np.arange(a + .3, b, 1.0):
        q = tt(.03); place(amb, bp(rng.standard_normal(len(q)), 2200, 5200) * np.exp(-q / .004) * .22, t)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
x = np.zeros(int(1.4 * SR)); place(x, bell(2100, 1, 1.4), 0); place(x, bell(2500, .7, 1.2), .13); place(x, bell(2100, .5, 1.0), .27); save('sininho.wav', x)
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.5); save('papel.wav', bp(rng.standard_normal(len(t)), 1800, 7000) * np.sin(np.pi * t / .5) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 11 * t))))
t = tt(.6); save('lixo.wav', lp(rng.standard_normal(len(t)), 2500) * np.exp(-t / .05) + sum(np.sin(2 * np.pi * f * t) for f in (310, 497, 742)) * np.exp(-t / .12) * .4)
t = tt(1.0); save('portao.wav', bp(np.sign(np.sin(2 * np.pi * np.cumsum(230 + 90 * np.sin(2 * np.pi * 1.1 * t)) / SR)), 600, 3000) * np.sin(np.pi * t))
t = tt(2.6); save('agua.wav', bp(rng.standard_normal(len(t)), 900, 5200) * np.sin(np.pi * t / 2.6) ** .5 * (.7 + .3 * lp(rng.standard_normal(len(t)), 30) * 8))
t = tt(.4); save('plim.wav', np.sin(2 * np.pi * 1320 * t) * np.exp(-t / .08))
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
