# Trilha original (violino desafinado que aprende, piano, pizzicato), som abafado do balão, silêncio do teatro, ambiente e efeitos do episódio "O Vizinho que Aplaudia".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/violino: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1616)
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
TEMA = [(0, 76, 2), (2, 79, 1), (3, 84, 2), (5, 83, 1), (6, 81, 2), (8, 79, 1), (9, 76, 3), (12, 77, 2), (14, 81, 1), (15, 79, 2), (17, 76, 1), (18, 74, 2), (20, 71, 1), (21, 72, 3)]
HARM = ['C', 'Am', 'F', 'C', 'F', 'C', 'G', 'C']
def tema(t0, b, v, bad=0.0, i0=0, n=99, tr=0, until=1e9, buf=None):
    for k, (o, m, d) in enumerate(TEMA[i0:i0 + n]):
        t = t0 + (o - TEMA[i0][0]) * b
        if t < until: place(vio if buf is None else buf, violin(m + tr, min(d * b, until - t) * (.96 if not bad else .85), v, bad, 1 if k % 2 else -1), t)
def pno(t0, b, v, i0=0, n=99, tr=0, until=1e9, dec=1.6):
    for o, m, d in TEMA[i0:i0 + n]:
        t = t0 + (o - TEMA[i0][0]) * b
        if t < until: place(mus, piano(m + tr, v, dec), t)
def valsa(t0, b, v, h=HARM, until=1e9, pz=True):
    for i, c in enumerate(h):
        for q in range(3):
            t = t0 + (i * 3 + q) * b
            if t >= until: return
            for m in ([CH[c][0]] if q == 0 else CH[c][2:]): place(mus, pizz(m, v * (1.1 if q == 0 else .5)) if pz else piano(m, v * (.8 if q == 0 else .35), 1.4), t)
def pads(t0, h, d, v, bright=1200):
    for i, c in enumerate(h): place(mus, pad(CH[c], d + .6, v, att=d * .35, bright=bright), t0 + i * d)
def arp(t0, h, d, v, until=1e9):
    for i, c in enumerate(h):
        for q, j in enumerate((0, 2, 3, 2)):
            t = t0 + i * d + q * d / 4
            if t < until: place(mus, piano(CH[c][j], v * (1 if q == 0 else .6), 1.8), t)
# 1. muito mal
tema(.05, .32, .85, .8, 0, 5, until=1.55); tema(1.55, .34, .3, .9, 5, 6, until=3.5); valsa(3.6, .3, .5, ['C', 'F', 'G', 'C'], until=7.0)
valsa(7.5, .27, .42, ['C', 'G'], until=9.1); tema(9.2, .3, .34, .9, 0, 9, until=13.0); valsa(13.2, .27, .4, ['F', 'C', 'G', 'C'], until=16.3)
pads(16.6, ['Am', 'F', 'C'], 1.55, .26); arp(16.6, ['Am', 'F', 'C'], 1.55, .3, until=21.2); tema(21.3, .25, .5, .8, 0, 3, until=22.05); valsa(23.1, .29, .55, ['C', 'F', 'G', 'C'], until=26.5)
# 2. todo santo dia
valsa(26.65, .29, .5, ['F', 'C', 'G'], until=28.8); tema(28.88, .28, .36, .8, 4, 5, until=30.15); valsa(30.25, .29, .5, ['F', 'C', 'G', 'C'], until=33.4); pads(33.5, ['Am', 'F'], 1.1, .3); tema(35.75, .42, .34, .38, 0, 5, until=38.2); arp(35.7, ['C', 'F'], 1.26, .24, until=38.2)
tema(38.6, .29, .44, 0, 0, 9, until=42.05); valsa(38.6, .29, .4, until=42.1); valsa(42.5, .26, .55, ['F', 'G', 'C'], until=44.7)
# 3. a porta
for t in (46.95, 49.75): place(mus, pizz(45, .7), t); place(mus, pizz(44, .6), t + .22)
place(mus, trem((69, 72, 76), 1.8, .8), 52.2); pads(54.2, ['F', 'C', 'G', 'C'], 1.9, .28, 1300); pno(54.4, .36, .3, 0, 9, until=60.5); place(mus, pad((45, 52, 57), 2.6, .22, att=.8, bright=700), 61.6)
place(mus, piano(45, .8, 3.0), 64.62); place(mus, pad((45, 52, 60, 64), 4.0, .24, att=1.4, bright=700), 64.7)
# 4. porque eu via você errar e começar de novo
pno(67.0, .55, .26, 0, 7, tr=-12, until=72.0); pads(68.9, ['Am', 'F'], 1.7, .24, 800); arp(72.2, ['Dm', 'Am', 'E'], 1.6, .26, until=76.9); pads(76.8, ['F', 'C', 'G', 'C'], 1.55, .32, 1100); pno(78.9, .4, .36, 0, 8); arp(82.6, ['F', 'C'], 1.5, .26, until=85.4); place(mus, trem((72, 76, 79), .9, .7), 85.6); valsa(86.6, .27, .45, ['F', 'C', 'G', 'C', 'F'], until=90.6)
# 5. o balão: ouve-se claro, depois como ele sente (abafado, no peito)
VB = 92.85; tmp = np.zeros(N); tema(VB, .46, .95, 0, 0, 14, buf=tmp); tema(VB + 24 * .46, .46, .8, 0, 0, 3, until=104.15, buf=tmp)
k = np.clip((np.arange(N) / SR - 95.3) / 1.0, 0, 1); dark = lp(lp(tmp, 330), 330) * 2.3; vio += tmp * (1 - k) + dark * k
for i, c in enumerate(HARM):
    t = VB + i * 1.38
    if t < 104: q = tt(1.5); f = mtof(CH[c][0] - 12 if CH[c][0] > 44 else CH[c][0]); place(mus, np.sin(2 * np.pi * f * q) * (1 + .5 * np.sin(2 * np.pi * 7 * q)) * np.sin(np.pi * q / 1.5) * (.16 if t > 95 else .05), t); place(mus, pad(CH[c], 1.9, .3, att=.5, bright=1300 if t < 95 else 480), t)
# 6. o teatro
hall = np.zeros(N); tema(104.3, .6, .42, 0, 0, 14, until=118.6, buf=hall); g = np.interp(np.arange(N) / SR, [0, 104.9, 105.2, 113.7, 114.1, 116.3, 116.7], [1.5, 1.5, .9, .9, 2.1, 2.1, 1.0]); hall *= g; vio += reverb(hall, 2.6, .35, 5)
pads(104.3, HARM, 1.8, .38, 1700); arp(104.3, HARM, 1.8, .22, until=118.4)
# silêncio (118.9 a 124) e o mar de mãos
pads(124.6, ['F', 'C'], 1.8, .22, 700); pno(125.0, .46, .22, 0, 5, until=128.0)
VF = 128.2; pads(VF, ['F', 'C', 'G', 'C'], 1.6, .5, 1700); arp(VF, ['F', 'C', 'G', 'C'], 1.6, .36); pno(VF, .53, .4, 7, 7, until=134.4)
tema(134.6, .5, .5, 0, 7, 7); pads(134.6, ['F', 'C', 'G', 'C'], 1.5, .48, 1700); arp(134.6, ['F', 'C', 'G'], 1.5, .32); place(mus, pad(CH['C'], 3.2, .34, att=.2, bright=1300), 140.6); pno(BLACK + .1, .34, .4, 0, 3)
mus += vio * .9

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 300) * env([(0, 7, .12), (7.1, 16.4, .12), (16.5, 42.4, .1), (42.5, 44.6, .3), (44.6, 62, .12), (66.2, 82.4, .05), (82.6, 95, .1), (104.2, 118.8, .12), (118.8, 124, .04), (128, 140, .06)])
for t in np.arange(16.6, 21.2, .9):
    q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .03, t)
# mãos balançando no ar: só um sopro de tecido
fl = bp(nz, 700, 4200) * (.6 + .4 * np.sin(2 * np.pi * 4.8 * tN)); amb += fl * env([(124.2, 134.0, .1), (134.0, 140.2, .06)], 2)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.25)
for i in range(3): r = rng.standard_normal(len(t)); save(f'palma{i}.wav', bp(r, 700 + i * 120, 3200 + i * 300) * np.exp(-t / .018) + .5 * bp(r, 400, 1200) * np.exp(-t / .04))
x = np.zeros(int(.9 * SR)); q = tt(.12)
for k in range(9): place(x, bp(rng.standard_normal(len(q)), 1500, 5000) * np.exp(-q / .012), k * .09)
save('patas.wav', x)
t = tt(.35); au = sum(np.sin(2 * np.pi * np.cumsum(k * (520 - 500 * t) * (1 + .05 * np.sin(2 * np.pi * 60 * t))) / SR) / k for k in range(1, 8)); save('ganido.wav', bp(au, 500, 2800) * np.sin(np.pi * t / .35) ** .7)
t = tt(.35); save('pop.wav', np.sin(2 * np.pi * np.cumsum(380 + 1100 * t) / SR) * np.exp(-t / .05))
t = tt(.3); save('toque.wav', np.sin(2 * np.pi * 165 * t) * np.exp(-t / .045) + lp(rng.standard_normal(len(t)), 1300) * np.exp(-t / .012) * 1.2)
t = tt(.15); save('clique.wav', bp(rng.standard_normal(len(t)), 1200, 6000) * np.exp(-t / .007))
t = tt(1.6); save('pisca.wav', bp(np.sign(np.sin(2 * np.pi * 120 * t)), 200, 1800) * (np.sin(t * 11) > 0) * .6)
t = tt(.9); save('porta.wav', lp(rng.standard_normal(len(t)), 700) * np.exp(-t / .05) * 2 + np.sin(2 * np.pi * np.cumsum(260 + 160 * t + 30 * np.sin(2 * np.pi * 11 * t)) / SR) * np.sin(np.pi * t / .9) ** 2 * .25)
t = tt(1.4); wr = np.abs(np.sin(2 * np.pi * 3.6 * t)) * (lp(rng.standard_normal(len(t)), 8) > -.004); save('lapis.wav', bp(rng.standard_normal(len(t)), 1800, 6500) * wr * np.sin(np.pi * t / 1.4) ** .3)
t = tt(1.2); save('sopro.wav', bp(rng.standard_normal(len(t)), 500, 3500) * np.sin(np.pi * t / 1.2) ** .6 * (1 + .3 * np.sin(2 * np.pi * 14 * t)))
t = tt(.35); save('borracha.wav', bp(np.sign(np.sin(2 * np.pi * np.cumsum(420 + 600 * t + 60 * np.sin(2 * np.pi * 24 * t)) / SR)), 600, 3000) * np.sin(np.pi * t / .35) ** 2)
t = tt(.8); save('ideia.wav', reverb(sum(np.sin(2 * np.pi * mtof(m) * t) * np.exp(-((t - i * .07).clip(0)) / .25) * (t > i * .07) for i, m in enumerate((79, 84, 88))), .8, .3))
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
