# Trilha original (pizzicato, piano, cordas), ambiente e efeitos do episódio "Vende-se Elogio".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/elogio: python3 tools/audio.py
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
B_ = .3
# 1. a barraquinha
bossa(.1, B_, .6, until=16.4); pno(.1, B_, .4, 0, 9, tr=12, until=7.2); pno(9.7, B_, .34, 9, 6, tr=12, until=13.6)
for t, m in ((15.35, 72), (15.55, 71), (15.75, 70), (15.95, 69)): place(mus, pizz(m, .5), t)
pads(16.7, ['Am', 'F', 'Dm'], 1.65, .28, 900); arp(16.7, ['Am', 'F', 'Dm'], 1.65, .26, until=21.6); mbox(24.0, .24, .4, 0, 7, until=26.6); bossa(26.9, B_, .5, ['C', 'F', 'C', 'G', 'F', 'G', 'C'], until=34.4); pno(27.0, B_, .34, 0, 15, tr=12, until=34.0)
# 2. a fila e o homem de terno
bossa(34.7, .27, .62, ['F', 'C', 'G', 'C', 'F', 'G'], until=41.6); mbox(34.7, .27, .4, 15, 9, until=41.4); pads(41.9, ['F', 'C'], 2.1, .3, 1100); mbox(44.6, .26, .34, 0, 5)
for i in range(9): place(mus, pizz([40, 40, 47, 40, 40, 46, 40, 40, 45][i], .8), 46.7 + i * .52)
place(mus, pad((40, 47, 52), 5.0, .3, att=.8, bright=600), 46.7); place(mus, trem((64, 67, 70), 2.0, .5), 49.6); place(mus, pizz(33, 1.0), 52.32)
for i in range(6): place(mus, pizz([40, 47, 46, 45, 44, 43][i], .65), 54.9 + i * .55)
place(mus, pad((45, 52, 59), 4.0, .22, att=1.0, bright=700), 58.7); arp(62.4, ['F'], 1.8, .24)
# 3. esse é de graça
pads(64.5, ['F', 'C', 'Dm', 'G'], 1.75, .3, 1000); mbox(64.7, .44, .26, 0, 9, until=69.2); place(mus, piano(45, .7, 3), 70.4); arp(71.8, ['Am', 'F', 'C', 'G', 'Am', 'F'], 2.05, .3, until=83.6); pads(71.8, ['Am', 'F', 'C', 'G', 'Am', 'F'], 2.05, .2, 800)
# 4. dona Célia
pno(86.3, .62, .3, 0, 7, tr=-12, until=92.2); pads(85.9, ['Am', 'Em', 'F', 'Dm', 'E'], 1.65, .28, 850); arp(94.2, ['Am', 'F', 'E'], 1.65, .28, until=99.0); tema(95.3, .55, .2, 0, 0, 3, tr=-12)
pads(99.6, ['F', 'C', 'G'], 2.0, .3, 1000); mbox(100.0, .5, .36, 0, 9, until=105.2); place(mus, pad((45, 52, 57, 60), 6.2, .3, att=1.2, bright=800), 105.5); pno(107.6, .62, .28, 0, 5, tr=-12)
# 5. o prédio
arp(112.0, ['Am', 'F', 'Am', 'F'], 2.4, .22, until=121.4); place(mus, trem((60, 64, 67, 72), 2.0, .9), 121.9)
for i, c in enumerate(['F', 'G', 'C']): place(mus, pad([m + 12 * (j > 1) for j, m in enumerate(CH[c])], 3.4, .34 + i * .08, att=.9, bright=1200 + 300 * i), 124.1 + i * 2.5)
arp(124.2, ['F', 'G'], 2.5, .3, until=129.0)
VT = 131.7; tema(VT, .5, .55, 0, 0, 23, until=148.0); pads(VT, HARM + ['F'], 2.0, .52, 1800); arp(VT, HARM + ['F'], 2.0, .36, until=148.0); pno(VT, .5, .3, 0, 23, tr=12, until=147)
pads(148.2, ['F', 'C', 'G', 'C'], 1.25, .34, 1200); mbox(151.0, .3, .4, 0, 5)
bossa(153.1, B_, .62, ['C', 'F', 'C', 'G', 'F', 'G', 'C', 'F', 'C', 'G', 'F', 'G', 'C'], until=167.6); pno(153.1, B_, .36, 0, 14, tr=12, until=158.5); mbox(159.7, B_, .3, 15, 8)
VF = 167.7; bossa(VF, .28, .7, ['F', 'G', 'C'], until=BLACK); pads(VF, ['F', 'G', 'C'], 1.12, .4, 1700); tema(VF, .28, .4, 0, 15, 8, until=171.2); pno(VF, .28, .42, 15, 8, tr=12); place(mus, pad(CH['C'], 3, .34, att=.1, bright=1300), 171.1); mbox(BLACK + .1, .22, .5, 0, 3)
mus += vio * .9

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 300) * env([(0, 85.6, .24), (85.7, 99.2, .3), (99.3, 107.7, .22), (107.75, 111.6, .3), (111.7, 153, .14), (153, 171.3, .24)])
for a, b in [(0, 21.6), (27, 49), (55, 74), (153, 171)]:
    for t in np.arange(a + .4, b - .3, 1.45):
        for j in range(3): q = tt(.09); place(amb, np.sin(2 * np.pi * np.cumsum(3000 + 900 * np.sin(2 * np.pi * 14 * q + j)) / SR) * np.sin(np.pi * q / .09) * .03, t + j * .11)
for t in np.arange(111.9, 123.8, .85):
    q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .03, t)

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
