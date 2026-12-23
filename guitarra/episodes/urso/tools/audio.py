# Trilha original (assobio de ninar, piano, violão, caixinha de música), ambiente (festa, salão, fogo) e efeitos do episódio "O Urso que Ninguém Convidou".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/urso: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1414)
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
NINA = [(0, 67), (1, 72), (2, 76, .9), (3, 74), (5, 72, .8), (6, 69), (7, 72), (8, 71, .8), (9, 67, .9)]   # canção de ninar do pai (3/4)
NINA2 = [(0, 67), (1, 72), (2, 76, .9), (3, 79), (5, 77, .8), (6, 76), (7, 74), (8, 71, .8), (9, 72, .9)]
MENOR = [(0, 64), (1, 69), (2, 72, .9), (3, 71), (5, 69, .8), (6, 65), (7, 69), (8, 68, .8), (9, 64, .9)]
def whistle(t0, notes, beat, v=1.0, end=2.5, oct=12):
    ps = [n[0] * beat for n in notes] + [notes[-1][0] * beat + end * beat]; d = ps[-1] + .15; t = tt(d); f = np.zeros(len(t)); a = np.zeros(len(t))
    for i, n in enumerate(notes): k = (t >= ps[i]) & (t < ps[i + 1]); f[k] = mtof(n[1] + oct); u = (t[k] - ps[i]) / (ps[i + 1] - ps[i]); a[k] = np.minimum(1, u / .1) * np.minimum(1, (1 - u) / .14) * (.85 + .15 * np.sin(np.pi * u)) * (n[2] if len(n) > 2 else 1)
    f[f == 0] = f[f > 0][-1]; f = sosfilt(butter(1, 9, 'low', fs=SR, output='sos'), f - f[0]) + f[0]; f *= 1 + .009 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, t / .5); a = lp(a, 25, 1); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .05 * np.sin(2 * ph)) * a + bp(rng.standard_normal(len(t)), 1200, 4200) * a * .07; place(mus, reverb(x, 1.8, .3, 9) * v * .3, t0)
def valsa(t0, chords, beat, v=1.0, until=None, inst=None):
    for b, c in enumerate(chords):
        for k in range(3):
            t = t0 + (b * 3 + k) * beat
            if until and t >= until: return
            if k == 0: place(mus, piano(CH[c][0] - 12, v * 1.1, dec=1.6), t)
            else:
                for i, m in enumerate(CH[c]): place(mus, (inst or pizz)(m + 12, v * .5), t + i * .01)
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
# 1. toda festa
violao(.3, ['C', 'Am', 'F', 'G'], 1.45, .42, until=2.4); place(mus, trem([57, 60], .9, .6), 2.4); fall_(3.0, .45)
violao(3.9, ['C', 'F', 'G', 'C'], 1.2, .4, until=6.3); violao(6.4, ['C', 'Am', 'F', 'G', 'C', 'Am'], 1.35, .5, until=13.2); mel(6.5, NINA, .3, .34, **W); mel(9.8, NINA2, .3, .34, **W)
for k in range(8): place(mus, pizz([72, 76, 79, 76][k % 4], .5), 12.0 + k * .16)
place(mus, pad([53, 57, 64], 3.0, .22, att=.6, bright=800), 14.2)
parp(17.0, ['Am', 'F', 'C', 'E'], 2.05, .26, until=25.4); pads(17.0, ['Am', 'F', 'C', 'E'], 2.05, .2, bright=800); mel(22.8, MENOR[:5], .42, .28, **W); drone(25.4, 3.4, .7)
# 2. a foto
bassn(29.4, ['Am', 'F', 'C', 'G', 'F'], 2.1, .34); pads(29.4, ['Am', 'F', 'C', 'G', 'F'], 2.1, .24, bright=850); mel(30.6, MENOR, .5, .34); mel(35.6, NINA[:5], .52, .26, **W)
# 3. o palco: a música some
for k in range(26):
    t = 39.8 + k * .16
    if t < 43.9: place(mus, pizz([72, 76, 79, 76, 77, 81, 79, 74][k % 8], .5), t)
fall_(44.95, 1.0); drone(45.0, 5.3, .8, 32); pulse(45.4, 50.0, .95, .55)
whistle(52.55, NINA[:6], .42, 1.7, end=1.0); whistle(55.5, NINA[5:], .42, .2, end=3)
# 4. ele me fazia dormir
pads(57.2, ['Am', 'F'], 1.9, .26, bright=800); pulse(57.0, 59.4, .85, .4); valsa(61.2, ['C', 'F', 'C'], .44, .26, inst=mb); whistle(61.2, NINA, .44, .4, end=2)
# 5. tira a cabeça
drone(65.4, 8.2, .8); pulse(65.7, 71.0, .8, .45); fall_(72.75, .7); place(mus, pad([45, 52, 60], 4.2, .28, att=.6, bright=700), 73.4); mel(75.0, MENOR[:3], .5, .34); place(mus, pad([41, 48, 57], 3.6, .28, att=.4, bright=700), 77.2)
# 6. o incêndio
drone(80.3, 8.6, 1.3, 33); pulse(80.9, 88, .62, .7); riser(83.4, 2.0, .9); fall_(85.5, .8)
for k in range(14): place(mus, pizz([57, 60, 57, 63][k % 4], .4), 81.0 + k * .31)
pads(88.0, ['F', 'Dm'], 1.45, .3, bright=900); mel(89.4, MENOR[:4], .4, .32)
pads(90.9, ['Am'], 2.2, .2, bright=700); fall_(93.5, 1.0); place(mus, pad([44, 51, 56], 1.6, .3, att=.05, bright=700), 93.5)
bassn(95.3, ['F', 'C', 'G', 'C'], 1.7, .34); pads(95.3, ['F', 'C', 'G', 'C'], 1.7, .26, bright=1000); mel(97.4, NINA, .4, .36); mel(99.9, NINA[:3], .3, .3, **W)
# 7. achei você
place(mus, pad([45, 52, 57], 5.6, .24, att=1.4, bright=650), 102.2); pulse(103.6, 107.2, .95, .45); riser(105.0, 2.4, .6)
place(mus, pad([53, 60, 69], 2.8, .3, att=.3, bright=800), 107.6); mel(108.0, [(0, 72, .7), (2, 71, .6)], .45, .35)
valsa(111.5, ['C', 'F', 'G', 'C'], .46, .4, until=114); pads(111.4, ['C', 'F'], 1.4, .34, bright=1300); whistle(111.7, NINA[:5], .46, .3, end=1.4); mel(111.7, NINA[:5], .46, .4)
# 8. o casamento
bassn(113.8, ['C', 'G', 'Am', 'F'], 1.6, .4); pads(113.8, ['C', 'G', 'Am', 'F'], 1.6, .32, bright=1400); parp(113.8, ['C', 'G', 'Am', 'F'], 1.6, .34, until=120.1); mel(114.4, NINA2, .46, .42)
violao(120.4, ['C', 'Am', 'F'], 1.1, .42, until=122.6); place(mus, trem([60, 64], .8, .6), 122.6); fall_(123.3, .35)
valsa(124.3, ['F', 'C', 'G', 'C'], .44, .32, until=129.6); pads(124.3, ['F', 'C', 'G', 'C'], 1.32, .24, bright=1200); mel(124.6, NINA, .44, .34, **W); mel(127.6, NINA[:3], .4, .3)
place(mus, pad([53, 57, 64], 2.8, .28, att=.6, bright=1000), 129.7)
VT = 132.7
valsa(VT, ['C', 'F', 'G', 'C', 'C', 'F'], .42, .62, until=BLACK + .1); pads(VT, ['C', 'F', 'G', 'C', 'F'], 1.26, .36, bright=1500); whistle(VT, NINA[:6], .42, .75, end=1); mel(VT, NINA + [(p + 12, *r) for p, *r in NINA2[:2]], .42, .42); whistle(VT + 6 * .42, NINA[5:], .42, .6, end=3) if False else None
place(mus, pad([48, 55, 64, 67], 2.6, .3, att=.1, bright=1200), BLACK - .1); mel(BLACK + .1, [(0, 72), (1, 76), (2, 84, .8)], .35, .42, **W)

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
talk_ = sum(bp(np.roll(nz, 7777 * k), 250 + 110 * k, 700 + 230 * k) * (.55 + .45 * np.sin(2 * np.pi * (1.3 + .47 * k) * tN + k)) for k in range(5))
amb += talk_ * env([(0, 2.4, 1.0), (2.4, 6.2, .5), (6.2, 13.9, .7), (13.9, 16.4, .2), (39.5, 40.8, .5), (40.8, 44.8, .15), (45.0, 47.5, .25), (120.2, 122.5, .8), (122.5, 125, .35), (125, 129.4, .4), (129.4, 137, .22)]) * .8
fogo = lp(nz, 420) * 1.6 + hp(nz, 1500) * (lp(np.abs(rng.standard_normal(N)), 6) > .82) * .8
crk = np.zeros(N)
for t in np.sort(rng.uniform(80.4, 90.7, 130)): q = tt(.03); place(crk, bp(rng.standard_normal(len(q)), 900, 6000) * np.exp(-q / .006) * rng.uniform(.4, 1.6), t)
amb += (lp(nz, 420) * 2.2 * (.8 + .2 * np.sin(2 * np.pi * .9 * tN)) + crk) * env([(80.35, 88, 1.0), (88, 90.7, .6)], 8)
amb += lp(nz, 300) * env([(16.5, 28.8, .12), (28.9, 39.4, .1), (44.9, 60, .16), (65.3, 80.3, .16), (90.8, 95.1, .14), (95.2, 102, .1), (102, 113.3, .14), (113.4, 120.1, .16)])
for a, b in [(28.9, 32.6), (35.3, 39.4), (61.2, 65.2)]:
    for t in np.arange(a + .2, b - .3, .85):
        q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .03, t)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(.9); save('porta.wav', lp(rng.standard_normal(len(t)), 700) * np.exp(-t / .05) * 2 + np.sin(2 * np.pi * np.cumsum(260 + 160 * t + 30 * np.sin(2 * np.pi * 11 * t)) / SR) * np.sin(np.pi * t / .9) ** 2 * .25)
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.45); save('fofo.wav', lp(rng.standard_normal(len(t)), 500) * np.exp(-t / .09) + np.sin(2 * np.pi * 70 * t) * np.exp(-t / .08) * .6)
t = tt(.3); save('balao.wav', np.sin(2 * np.pi * np.cumsum(420 + 900 * t) / SR) * np.exp(-t / .07) + bp(rng.standard_normal(len(t)), 1500, 4000) * np.exp(-t / .03) * .3)
t = tt(1.0); save('susto.wav', reverb(sum(np.sin(2 * np.pi * mtof(m) * t) for m in (45, 51, 57)) * np.exp(-t / .3), 1.0, .4))
t = tt(.8); save('cortina.wav', bp(rng.standard_normal(len(t)), 900, 4500) * np.sin(np.pi * t / .8) * (.7 + .3 * np.sin(2 * np.pi * 26 * t)))
t = tt(.6); save('vupt.wav', bp(rng.standard_normal(len(t)), 500, 2600) * np.sin(np.pi * t / .6) ** 2)
x = np.zeros(int(2.4 * SR))
for q0 in np.sort(rng.uniform(0, 2.0, 170)): q = tt(.04); place(x, bp(rng.standard_normal(len(q)), 800, 3800) * np.exp(-q / .008) * rng.uniform(.3, 1), q0)
save('palmas.wav', reverb(x * np.minimum(1, np.arange(len(x)) / SR / .2) * np.minimum(1, (2.4 - np.arange(len(x)) / SR) / .8), 1.2, .3))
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
