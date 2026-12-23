# Trilha original (pizzicato, piano, cordas), ambiente e efeitos do episódio "Quem Entra Chorando, Não Paga".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/taxi: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1717)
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
mus = np.zeros(N); vio = np.zeros(N)
CH = {'C': (48, 55, 64, 67), 'Am': (45, 52, 60, 64), 'F': (41, 53, 57, 60), 'G': (43, 50, 59, 62), 'Dm': (50, 57, 62, 65), 'Em': (40, 52, 55, 59), 'E': (40, 52, 56, 59)}
def violin(m, d, v=1.0, bad=0.0, up=1):
    t = tt(d + .12); f = mtof(m + (rng.uniform(-.75, .75) * bad)); vib = (1 - bad) * .011 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .35); wob = bad * (.03 * lp(rng.standard_normal(len(t)), 9) * 12 + .05 * np.exp(-t / .05) * up)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib + wob)) / SR; x = sum(np.sin(k * ph) / k ** (1.05 - .35 * bad) for k in range(1, 15) if k * f < 15000)
    x = x * .5 + bp(x, 380, 620) * .8 + bp(x, 1000, 1500) * .7 + bp(x, 2400, 3400) * (.5 + bad)
    n = bp(rng.standard_normal(len(t)), 1500, 7000); x += n * (.03 + bad * .5) * (1 + bad * np.sin(2 * np.pi * 31 * t))
    e = np.minimum(1, t / (.03 if bad else .07)) * np.minimum(1, (d + .12 - t).clip(0) / .12) * (1 if not bad else (.6 + .4 * np.sign(np.sin(2 * np.pi * rng.uniform(7, 13) * t))) * .8 + .2)
    return x * e * v * .2
TEMA = [(0, 67, 1), (1, 72, 1), (2, 76, 1.5), (3.5, 74, .5), (4, 72, 1), (5, 69, 1), (6, 72, 2), (8, 67, 1), (9, 72, 1), (10, 76, 1.5), (11.5, 77, .5), (12, 79, 1), (13, 76, 1), (14, 74, 2), (16, 81, 1.5), (17.5, 79, .5), (18, 76, 1), (19, 72, 1), (20, 74, 1.5), (21.5, 76, .5), (22, 74, 1), (23, 71, 1), (24, 72, 4)]
HARM = ['C', 'F', 'C', 'G', 'F', 'G', 'C']
def tema(t0, b, v, bad=0.0, i0=0, n=99, tr=0, until=1e9, buf=None):
    for k, (o, m, d) in enumerate(TEMA[i0:i0 + n]):
        t = t0 + (o - TEMA[i0][0]) * b
        if t < until: place(vio if buf is None else buf, violin(m + tr, min(d * b, until - t) * (.96 if not bad else .85), v, bad, 1 if k % 2 else -1), t)
def pno(t0, b, v, i0=0, n=99, tr=0, until=1e9, dec=1.6):
    for o, m, d in TEMA[i0:i0 + n]:
        t = t0 + (o - TEMA[i0][0]) * b
        if t < until: place(mus, piano(m + tr, v, dec), t)
def bossa(t0, b, v, h=HARM, until=1e9, pz=True):
    f = pizz if pz else (lambda m, q: piano(m, q, 1.2))
    for i, c in enumerate(h):
        for q, js, g in ((0, (0,), 1.1), (1, (2, 3), .5), (1.5, (1,), .55), (2, (0,), .9), (3, (2, 3), .55), (3.5, (2, 3), .35)):
            t = t0 + (i * 4 + q) * b
            if t >= until: return
            for j in js: place(mus, f(CH[c][j], v * g), t)
def pads(t0, h, d, v, bright=1200):
    for i, c in enumerate(h): place(mus, pad(CH[c], d + .6, v, att=d * .35, bright=bright), t0 + i * d)
def arp(t0, h, d, v, until=1e9):
    for i, c in enumerate(h):
        for q, j in enumerate((0, 2, 3, 2)):
            t = t0 + i * d + q * d / 4
            if t < until: place(mus, piano(CH[c][j], v * (1 if q == 0 else .6), 1.8), t)
def mbox(t0, b, v, i0=0, n=99, until=1e9, tr=12):
    for o, m, d in TEMA[i0:i0 + n]:
        t = t0 + (o - TEMA[i0][0]) * b
        if t < until: place(mus, musicbox(m + tr, v), t)
def surdo(t, v=1.0):
    q = tt(.5); place(mus, np.sin(2 * np.pi * np.cumsum(62 + 40 * np.exp(-q / .03)) / SR) * np.exp(-q / .16) * v * .5, t)
def caixa(t, v=1.0):
    q = tt(.14); place(mus, (bp(rng.standard_normal(len(q)), 1200, 6000) * np.exp(-q / .03) + np.sin(2 * np.pi * 190 * q) * np.exp(-q / .03) * .5) * v * .16, t)
def batuque(t0, t1, b, v):
    k = 0
    while t0 + k * b / 4 < t1:
        t = t0 + k * b / 4; m = k % 8
        if m in (0, 4): surdo(t, v * (1 if m == 4 else .6))
        if m in (0, 3, 5, 6): caixa(t, v * (.9 if m in (3, 6) else .5))
        k += 1
def cor(t, v=1.0, d=1.2): surdo(t, v); surdo(t + .26, v * .7)
def valsa2(t0, b, v, h, until=1e9):
    for i, c in enumerate(h):
        for q, js, g in ((0, (0,), 1.1), (1, (1, 2, 3), .42), (2, (1, 2, 3), .36)):
            t = t0 + (i * 3 + q) * b
            if t >= until: return
            for k in js: place(mus, piano(CH[c][k], v * g, 1.3), t)
MEL = [(0, 76, 2), (2, 74, 1), (3, 72, 2), (5, 69, 1), (6, 72, 2), (8, 74, 1), (9, 67, 3), (12, 76, 2), (14, 79, 1), (15, 77, 2), (17, 72, 1), (18, 74, 2), (20, 71, 1), (21, 72, 3)]
HV = ['C', 'Am', 'F', 'G', 'C', 'F', 'G', 'C']
def canto(t0, b, v, i0=0, n=99, tr=0, until=1e9, como='pno'):
    for o, m, d in MEL[i0:i0 + n]:
        t = t0 + (o - MEL[i0][0]) * b
        if t >= until: return
        if como == 'pno': place(mus, piano(m + tr, v, 1.8), t)
        elif como == 'caixinha': place(mus, musicbox(m + tr + 12, v), t)
        else: place(vio, violin(m + tr, min(d * b, until - t) * .96, v, 0, 1), t)
# 1. a regra
valsa2(.1, .36, .34, HV, until=8.4); canto(.1, .36, .42, until=8.2); place(mus, pizz(48, .9), 9.4); canto(10.9, .3, .36, 0, 10, until=15.0, como='caixinha'); pads(10.6, ['F', 'C'], 2.3, .22, 1000)
valsa2(15.5, .3, .32, ['G', 'C', 'F', 'G', 'C', 'F'], until=20.8); pads(21.3, ['F', 'C', 'G'], 2.0, .28, 1000); canto(21.6, .5, .28, 0, 8, until=27.2); arp(27.9, ['Am', 'F'], 2.2, .24, until=32.0)
# 2. vinte e dois reais
pads(32.6, ['Am', 'Em', 'F', 'Dm', 'E'], 1.9, .3, 750); canto(33.0, .62, .26, 0, 9, tr=-12, until=41.4); place(mus, piano(33, .8, 3.5), 42.0); pads(44.9, ['F', 'C'], 2.1, .32, 1200); canto(45.2, .42, .34, 11, 3, until=49.0)
# 3. qualquer lugar
arp(49.6, ['Am', 'F', 'Dm', 'E', 'Am'], 2.3, .26, until=61.0); pads(49.6, ['Am', 'F', 'Dm', 'E', 'Am'], 2.3, .2, 700); place(mus, piano(45, .6, 3), 61.3); pads(61.3, ['F'], 3.6, .22, 700)
valsa2(66.95, .34, .34, ['C', 'Am', 'F', 'G', 'C', 'F', 'G', 'C'], until=75.6); canto(66.95, .34, .4, until=75.6); canto(66.95, .34, .22, until=75.6, como='vio')
# 4. é caminho
pads(76.5, ['F', 'C'], 2.0, .36, 1300); canto(76.7, .55, .3, 0, 5, until=79.6); arp(79.8, ['Am', 'F', 'G'], 1.6, .24, until=84.4); pads(84.8, ['F', 'C', 'F', 'G', 'C'], 1.75, .3, 1100); canto(85.0, .5, .32, 0, 14, until=91.5, como='caixinha')
for i in range(8): place(mus, pizz([48, 55, 52, 55, 48, 60, 58, 55][i], .8), 91.8 + i * .29)
valsa2(94.4, .32, .36, ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'], until=102.4); canto(94.4, .32, .42, until=102.6); canto(94.4, .32, .24, until=102.6, como='vio')
# 5. vinte e dois anos depois
arp(103.6, ['Am', 'Em', 'F', 'Dm'], 1.75, .26, until=110.0); pads(103.6, ['Am', 'Em', 'F', 'Dm'], 1.75, .2, 700); canto(110.4, .62, .28, 0, 10, tr=-12, until=117.6); pads(110.2, ['Am', 'Em', 'F', 'Dm', 'E'], 1.75, .28, 750); place(mus, piano(45, .7, 3.5), 117.9); pads(118.2, ['Am'], 1.8, .22, 600)
place(mus, piano(41, .7, 3), 120.3); pads(120.3, ['F', 'C', 'Dm'], 2.7, .28, 900); canto(122.9, .56, .26, 0, 5, until=126.4); place(mus, piano(45, .5, 3), 128.9)
arp(131.2, ['F', 'C', 'F'], 2.1, .28, until=137.2); pads(131.2, ['F', 'C', 'F'], 2.1, .26, 1000); canto(133.4, .34, .36, 0, 9, until=137.4, como='caixinha')
pads(137.6, ['F', 'C', 'G'], 1.95, .34, 1200); canto(137.9, .56, .34, 0, 6, until=141.2); canto(140.6, .5, .4, 3, 4, until=143.2, como='vio')
VT = 143.4; valsa2(VT, .3, .4, HV, until=149.9); canto(VT, .3, .55, until=149.8, como='vio'); canto(VT, .3, .36, tr=12, until=149.8); pads(VT, HV, .9, .42, 1800)
pads(150.1, ['F'], 2.4, .28, 1000); mk = [60, 64, 67, 72, 76]
for i, m in enumerate(mk): place(mus, piano(m, .5, 2.4), 152.45 + i * .1)
pads(152.5, ['C', 'F'], 1.6, .42, 1700); canto(153.0, .4, .4, 9, 5, until=155.4, como='vio')
VF = 155.7; valsa2(VF, .34, .38, HV, until=BLACK + .6); canto(VF, .34, .44, until=BLACK + .3); canto(VF, .34, .3, until=BLACK, como='vio'); pads(VF, HV, 1.02, .34, 1700); place(mus, pad(CH['C'], 3, .34, att=.1, bright=1300), 164.0); canto(164.2, .28, .3, 9, 5, como='caixinha')
mus += vio * .9

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 300) * env([(0, 166, .1)])
# motor do carro
mt = lp(np.sign(np.sin(2 * np.pi * np.cumsum(46 + 3 * np.sin(2 * np.pi * .31 * tN)) / SR)) + .5 * nz, 170)
amb += mt * env([(0, 6.3, .16), (34.5, 41.7, .16), (41.7, 44.7, .08), (49.2, 51.6, .16), (54.3, 67.4, .07), (67.9, 72.7, .16), (72.7, 74.2, .06), (74.2, 76.2, .16), (91.7, 99.8, .16), (120, 122.7, .14), (131, 143.1, .06), (155.4, 163.4, .14)])
# chuva e mar
amb += (hp(nz, 1800) * .5 + bp(nz, 400, 1500) * .5) * env([(49.2, 67.9, .1), (67.9, 69.6, .05), (72.7, 76.2, .035), (112.75, 130.9, .1), (130.9, 143.1, .05)], 1.5)
amb += bp(nz, 250, 1400) * (.5 + .5 * np.sin(2 * np.pi * tN / 5.2)) ** 2 * env([(70.05, 71.3, .22), (71.3, 72.7, .08), (76.3, 91.6, .2)], 1.5)
for a, b in [(15.4, 27.3), (44.8, 49.1), (79, 91.6), (92, 94), (103, 109.6)]:
    for t in np.arange(a + .4, b - .3, 1.75):
        for k in range(3): q = tt(.09); place(amb, np.sin(2 * np.pi * np.cumsum(3000 + 900 * np.sin(2 * np.pi * 14 * q + k)) / SR) * np.sin(np.pi * q / .09) * .025, t + k * .11)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.25)
for i in range(3): r = rng.standard_normal(len(t)); save(f'palma{i}.wav', bp(r, 700 + i * 120, 3200 + i * 300) * np.exp(-t / .018) + .5 * bp(r, 400, 1200) * np.exp(-t / .04))
t = tt(.35); save('pop.wav', np.sin(2 * np.pi * np.cumsum(380 + 1100 * t) / SR) * np.exp(-t / .05))
t = tt(.7); save('moeda.wav', sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((2350, .12), (3890, .09), (5210, .05))) + sum((t > o) * np.sin(2 * np.pi * 3120 * t) * np.exp(-(t - o).clip(0) / .05) * .5 for o in (.16, .25)))
t = tt(.35); save('tapa.wav', np.sin(2 * np.pi * 120 * t) * np.exp(-t / .05) + bp(rng.standard_normal(len(t)), 600, 4500) * np.exp(-t / .02) * 1.2)
t = tt(.5); save('madeira.wav', np.sin(2 * np.pi * np.cumsum(330 - 160 * t) / SR) * np.exp(-t / .06) + np.where(t > .14, np.sin(2 * np.pi * 240 * t) * np.exp(-(t - .14).clip(0) / .05) * .6, 0) + bp(rng.standard_normal(len(t)), 800, 3000) * np.exp(-t / .015))
t = tt(.8); save('rodo.wav', bp(rng.standard_normal(len(t)), 500, 2600) * np.sin(np.pi * t / .8) ** 1.5)
t = tt(1.0); save('ding.wav', np.sin(2 * np.pi * 1318 * t) * np.exp(-t / .3) + .4 * np.sin(2 * np.pi * 2636 * t) * np.exp(-t / .15))
t = tt(.18); save('pagina.wav', bp(rng.standard_normal(len(t)), 1500, 7000) * np.sin(np.pi * t / .18) ** 2)
t = tt(.4); save('chave.wav', np.sin(2 * np.pi * 90 * t) * np.exp(-t / .08) * 1.3 + bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t / .01) + .1 * np.sign(np.sin(2 * np.pi * 120 * t)) * np.exp(-t / .15))
x = np.zeros(int(2.4 * SR)); q = tt(.05)
for k in range(70): place(x, bp(rng.standard_normal(len(q)), 1500, 6000) * np.exp(-q / .004) * rng.uniform(.4, 1), rng.uniform(0, 2.2) ** .9)
save('janelas.wav', x)
t = tt(3.0); x = np.zeros(int(3.2 * SR)); q = tt(.12)
for k in range(150): place(x, bp(rng.standard_normal(len(q)), 700, rng.uniform(2600, 4200)) * np.exp(-q / .018) * rng.uniform(.3, 1) * np.sin(np.pi * min(.99, k / 150 + .02)) ** .6, k / 150 * 3.0 + rng.uniform(-.05, .05))
save('aplauso.wav', reverb(x, 1.2, .25))
x = np.zeros(int(1.8 * SR))
for i, m in enumerate((84, 88, 91, 96)): place(x, musicbox(m, .8, .9), i * .07)
save('brilho.wav', reverb(x, 1.2, .4))

t = tt(.35); save('chute.wav', np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t / .02)) / SR) * np.exp(-t / .06) * 1.4 + bp(rng.standard_normal(len(t)), 500, 3000) * np.exp(-t / .012))
t = tt(.75); save('apito.wav', (np.sin(2 * np.pi * np.cumsum(2850 + 170 * np.sign(np.sin(2 * np.pi * 34 * t))) / SR) + .3 * bp(rng.standard_normal(len(t)), 2500, 6000)) * np.minimum(1, t / .02) * np.minimum(1, (.75 - t) / .05))
t = tt(.5); save('ovo.wav', bp(rng.standard_normal(len(t)), 1800, 7000) * np.exp(-t / .012) + lp(rng.standard_normal(len(t)), 700) * np.exp(-t / .05) * 1.5 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / .04))
t = tt(.6); save('pulo.wav', bp(rng.standard_normal(len(t)), 500, 2600) * np.sin(np.pi * t / .6) ** 2)
t = tt(3.2); save('gol.wav', sum(bp(rng.standard_normal(len(t)), a, b_) * g_ for a, b_, g_ in ((300, 600, 1.2), (650, 1150, 1.1), (1700, 2700, .4))) * np.minimum(1, t / .15) * np.exp(-(t - .8).clip(0) / 1.2))
t = tt(1.6); save('ooh.wav', sum(bp(rng.standard_normal(len(t)), a, b_) * g_ for a, b_, g_ in ((220, 420, 1.4), (450, 750, .7))) * np.minimum(1, t / .2) * np.exp(-(t - .4).clip(0) / .45))
t = tt(2.6); save('onibus.wav', lp(np.sign(np.sin(2 * np.pi * np.cumsum(62 - 14 * t / 2.6) / SR)), 320) * np.sin(np.pi * (t / 2.6) ** .7) + np.where(t > 2.0, hp(rng.standard_normal(len(t)), 3000) * np.exp(-(t - 2.0).clip(0) / .15) * .5, 0))
t = tt(.12); save('clique.wav', bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t / .004) + np.sin(2 * np.pi * 320 * t) * np.exp(-t / .015))
t = tt(.6); save('papel.wav', bp(rng.standard_normal(len(t)), 1800, 8000) * np.sin(np.pi * t / .6) ** 2 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 23 * t))))
x = np.zeros(int(1.6 * SR)); q = tt(.03)
for k in range(26): place(x, bp(rng.standard_normal(len(q)), 2500, 8000) * np.sin(np.pi * q / .03) * rng.uniform(.4, 1), k * .06 + rng.uniform(0, .02))
save('caneta.wav', x)
t = tt(.8); save('pneu.wav', (np.sin(2 * np.pi * np.cumsum(1150 + 160 * np.sin(2 * np.pi * 7 * t) - 300 * t) / SR) + .5 * bp(rng.standard_normal(len(t)), 900, 2600)) * np.sin(np.pi * t / .8) ** .7)
t = tt(.5); save('buzina.wav', lp(np.sign(np.sin(2 * np.pi * 415 * t)) + np.sign(np.sin(2 * np.pi * 523 * t)), 2600) * ((t < .13) | (t > .22)) * np.minimum(1, (.5 - t) / .03))
t = tt(1.0); save('coracao.wav', sum((t > o) * np.sin(2 * np.pi * 58 * t) * np.exp(-(t - o).clip(0) / .07) for o in (0, .24)))
# ---------------- write stems ----------------
def stem(name, x, peak):
    x = np.nan_to_num(x)
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
mus = reverb(mus, 2.2, 0.28, 3)
# a trilha abaixa um pouco enquanto alguém fala
T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';')); dk = np.zeros(N)
for l in T['lines']: dk[int((l['start'] - .1) * SR):int((l['start'] + l['dur'] + .1) * SR)] = 1
mus *= 1 - .36 * lp(dk, 2.5).clip(0, 1)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
