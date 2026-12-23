# Trilha original (pizzicato de assalto, piano, valsa da caixinha de música), ambiente (noite, rua, goteira) e efeitos do episódio "O Ladrão que Consertava".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/ladrao: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1515)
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
CX = [(0, 76), (1, 79), (2, 84, .9), (3, 83), (4, 79, .8), (6, 81), (7, 77), (8, 74, .9), (9, 79)]          # a caixinha da mãe (valsa)
CX2 = [(0, 76), (1, 79), (2, 84, .9), (3, 86), (4, 83, .8), (6, 84), (7, 79), (8, 76, .9), (9, 72)]
TRISTE = [(0, 69), (1.5, 72, .8), (3, 71), (4, 67, .8), (6, 65), (7.5, 69, .8), (9, 64)]
WALK = [45, 48, 51, 52, 45, 55, 52, 48, 50, 53, 56, 57, 52, 56, 50, 47]
def snap(t0, v=1.0): q = tt(.09); place(mus, bp(rng.standard_normal(len(q)), 1400, 3600) * np.exp(-q / .012) * v * .34, t0)
def assalto(t0, t1, b=.27, v=1.0, mel_=True):
    k = 0
    while t0 + k * b < t1:
        t = t0 + k * b; place(mus, pizz(WALK[k % 16] - 12, v * 1.1), t)
        if k % 2: snap(t, v)
        if mel_ and k % 8 in (3, 6): place(mus, pizz([69, 72, 75, 74][(k // 4) % 4], v * .7), t + b * .5)
        k += 1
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
# 1. o ladrão que não rouba
assalto(.15, 2.6, .27, .8); mel(3.2, [(0, 81), (1, 84), (2, 88, .8)], .12, .4, **W)
violao(4.5, ['C', 'A7', 'Dm', 'G7'], 1.7, .34, until=11.3); mel(10.4, [(0, 76), (1, 75), (2, 76)], .16, .3)
violao(11.5, ['Am', 'E'], .95, .34, until=13.3); violao(16.1, ['C', 'F', 'G', 'C'], .7, .5, until=18.8)
assalto(18.95, 27.25, .26, .85); assalto(27.7, 32.6, .32, .5, False)
# 2. a armadilha
assalto(33.4, 35.9, .3, .6); assalto(36.9, 40.6, .3, .6); drone(40.9, 5.0, .9); pulse(41.2, 45.0, .8, .5); riser(43.0, 1.6, .5)
assalto(45.5, 50.8, .36, .5, False); mel(50.9, [(0, 76), (1, 79), (2, 84, .8)], .5, .3); place(mus, pad([53, 57, 64], 3.0, .2, att=.8, bright=800), 50.9); fall_(54.1, .5)
place(mus, pad([48, 55, 64], 3.6, .22, att=.5, bright=900), 55.2)
# 3. trinta anos
bassn(59.0, ['Am', 'F', 'E'], 1.95, .34); pads(59.0, ['Am', 'F', 'E'], 1.95, .24, bright=800); drone(64.6, 6.0, 1.0); fall_(67.3, .8); mel(68.0, TRISTE[:4], .45, .3)
assalto(70.6, 74.0, .24, .8); fall_(74.1, 1.0); drone(74.2, 2.4, .9)
bassn(76.1, ['Am', 'F'], 1.7, .34); mel(76.3, TRISTE, .38, .4); pads(79.6, ['F', 'C', 'G'], 1.65, .28, bright=950); mel(80.6, CX[:5], .46, .3)
# 4. a caixinha
pads(84.8, ['Dm', 'Am', 'F', 'C', 'G'], 1.95, .27, bright=850); bassn(84.8, ['Dm', 'Am', 'F', 'C', 'G'], 1.95, .32); mel(86.0, TRISTE, .5, .36); mel(90.4, CX[:4], .5, .22, **W)
pads(94.7, ['Am', 'F', 'C'], 2.1, .26, bright=850); mel(95.6, TRISTE[:5], .55, .32); 
VB = 102.3
for i in range(9): place(mus, mb([76, 79, 84][i % 3] - 12, .1), 100.7 + i * .13)
mel(VB, CX, .46, .95, **W); mel(VB + 12 * .46, CX2[:4], .46, .6, **W); pads(105.4, ['F', 'C', 'G'], 1.4, .34, bright=1300); valsa(105.98, ['F', 'C'], .46, .3)
# 5. a rua responde
violao(109.0, ['C', 'F'], 1.0, .36, until=111.0); drone(110.9, 2.7, .8); fall_(110.95, .6)
pads(113.7, ['F', 'C', 'G', 'C'], 1.95, .32, bright=1300); valsa(114.2, ['F', 'C', 'G', 'C', 'F', 'G'], .43, .3, until=121.8); mel(114.2, CX, .43, .42, **W); mel(118.1, CX2, .4, .4)
place(mus, pad([45, 52, 60], 3.8, .2, att=1.0, bright=700), 122.4); fall_(126.25, .7); drone(126.3, 3.0, .7); mel(130.1, CX[:5], .42, .34, **W)
VF = 132.5
valsa(VF, ['C', 'F', 'G', 'C'], .43, .6, until=BLACK + .1); pads(VF, ['C', 'F', 'G', 'C'], 1.29, .36, bright=1500); mel(VF, CX2, .43, .6, **W); mel(VF, CX2, .43, .36)
place(mus, pad([48, 55, 64, 67], 2.6, .3, att=.1, bright=1200), BLACK - .1); mel(BLACK + .1, [(0, 79), (1, 84), (2, 88, .8)], .3, .5, **W)

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 300) * env([(0, 4.3, .2), (4.3, 11.4, .1), (13.2, 16, .24), (16, 18.9, .1), (18.9, 21.7, .2), (24, 33.2, .12), (33.2, 59, .14), (59, 70.4, .1), (70.5, 74, .22), (74, 76, .26), (76, 79.4, .24), (79.4, 101.9, .1), (106.4, 108.7, .1), (108.7, 113.6, .26), (113.6, 122.4, .2), (122.4, 133.5, .16), (133.5, 138, .24)])
for a, b in [(0, 4.2), (18.9, 27.2), (40.9, 53.2), (70.5, 74), (113.6, 122.3), (122.4, 133.4), (133.5, 137.6)]:
    for t in np.arange(a + .2, b - .3, .85):
        q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .03, t)
for a, b in [(7.7, 11.2), (13.2, 16), (76, 79.3), (108.7, 113.4)]:
    for t in np.arange(a + .3, b - .3, 1.15):
        for j in range(3): q = tt(.09); place(amb, np.sin(2 * np.pi * np.cumsum(3000 + 900 * np.sin(2 * np.pi * 14 * q + j)) / SR) * np.sin(np.pi * q / .09) * .035, t + j * .11)
amb += bp(nz, 900, 5000) * env([(16, 16.5, .3)])

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
t = tt(.9); save('porta.wav', lp(rng.standard_normal(len(t)), 700) * np.exp(-t / .05) * 2 + np.sin(2 * np.pi * np.cumsum(260 + 160 * t + 30 * np.sin(2 * np.pi * 11 * t)) / SR) * np.sin(np.pi * t / .9) ** 2 * .25)
t = tt(1.4); save('range.wav', bp(np.sign(np.sin(2 * np.pi * np.cumsum(70 + 55 * np.sin(np.pi * t / 1.4) + 9 * np.sin(2 * np.pi * 7 * t)) / SR)), 500, 2600) * np.sin(np.pi * t / 1.4) ** 2)
t = tt(.3); save('passo.wav', lp(rng.standard_normal(len(t)), 900) * np.exp(-t / .03) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / .05))
t = tt(.3); save('meia.wav', lp(rng.standard_normal(len(t)), 420) * np.exp(-t / .06))
t = tt(.25); save('gota.wav', np.sin(2 * np.pi * np.cumsum(620 + 1500 * t) / SR) * np.exp(-t / .035))
t = tt(.12); x = np.zeros(int(.7 * SR))
for k in range(9): place(x, bp(rng.standard_normal(len(t)), 1800, 6000) * np.exp(-t / .008), k * .07)
save('catraca.wav', x)
t = tt(.6); save('quebra.wav', bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t / .07) + np.sin(2 * np.pi * 160 * t) * np.exp(-t / .05) + .4 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t / .12))
t = tt(.3); save('martelo.wav', np.sin(2 * np.pi * 210 * t) * np.exp(-t / .04) + bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t / .015))
t = tt(.15); save('clique.wav', bp(rng.standard_normal(len(t)), 1200, 6000) * np.exp(-t / .007) + np.where(t > .05, bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-(t - .05).clip(0) / .008), 0) * .6)
t = tt(.5); save('macaneta.wav', bp(rng.standard_normal(len(t)), 1000, 4500) * (np.exp(-t / .02) + np.exp(-np.abs(t - .3) / .015) * 1.4) + .3 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t / .06))
t = tt(.25); save('tique.wav', (np.sin(2 * np.pi * 1300 * t) + .5 * np.sin(2 * np.pi * 3500 * t)) * np.exp(-t / .012))
t = tt(.8); save('grade.wav', sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((140, .25), (347, .2), (811, .14), (1490, .1))) + lp(rng.standard_normal(len(t)), 1200) * np.exp(-t / .03) * 2)
t = tt(.6); gr = sum(np.sin(2 * np.pi * np.cumsum(k * (620 + 330 * np.sin(np.pi * t / .6) + 14 * np.sin(2 * np.pi * 7 * t))) / SR) / k for k in (1, 2, 3, 4)); save('grito.wav', bp(gr, 700, 3200) * np.sin(np.pi * t / .6) ** .6)
t = tt(1.0); save('susto.wav', reverb(sum(np.sin(2 * np.pi * mtof(m) * t) for m in (45, 51, 57)) * np.exp(-t / .3), 1.0, .4))
t = tt(.35); save('pop.wav', np.sin(2 * np.pi * np.cumsum(380 + 1100 * t) / SR) * np.exp(-t / .05))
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
