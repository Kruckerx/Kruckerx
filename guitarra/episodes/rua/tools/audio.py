# Trilha original (pizzicato, piano, cordas), ambiente e efeitos do episódio "A Rua Atrasada".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/rua: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(2626)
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
MEL = [(0, 67, 1), (1, 69, 1), (2, 71, 1), (3, 74, 2), (5, 71, 1), (6, 72, 1.5), (7.5, 71, 0.5), (8, 69, 1), (9, 67, 3), (12, 64, 1), (13, 67, 1), (14, 69, 1), (15, 71, 2), (17, 74, 1), (18, 76, 1), (19, 74, 1), (20, 69, 1), (21, 67, 3)]
HV = ['G', 'G', 'C', 'G', 'Em', 'G', 'D', 'G']
def canto(t0, b, v, i0=0, n=99, tr=0, until=1e9, como='pno'):
    for o, m, d in MEL[i0:i0 + n]:
        t = t0 + (o - MEL[i0][0]) * b
        if t >= until: return
        if como == 'pno': place(mus, piano(m + tr, v, 1.8), t)
        elif como == 'caixinha': place(mus, musicbox(m + tr + 12, v), t)
        else: place(vio, violin(m + tr, min(d * b, until - t) * .96, v, 0, 1), t)
LN = {l['id']: l for l in P['lines']}
def s_(k): return LN[k]['start']
def e_(k): return LN[k]['end']
def w_(k, i): return LN[k]['words'][i]['s']
def pizzi(t0, b, v, h, until):
    for i, c in enumerate(h):
        for q, js in ((0, (0,)), (1, (2, 3)), (2, (2, 3))):
            t = t0 + (i * 3 + q) * b
            if t < until:
                for k in js: place(mus, pizz(CH[c][k] + 12 * (k > 0), v * (1 if q == 0 else .6)), t)
def travessa(t0, t1, v=.8, b=.21):
    """pizzicato de desenho animado: baixo pulando e contratempo"""
    B = [48, 55, 52, 55, 45, 52, 48, 52, 41, 48, 45, 48, 43, 50, 47, 50]; k = 0
    while t0 + k * b < t1:
        place(mus, pizz(B[(k // 2) % 16] if k % 2 == 0 else B[(k // 2) % 16] + 24, v * (1 if k % 2 == 0 else .45)), t0 + k * b); k += 1
def melpizz(t0, b, v, until, tr=0):
    for r in range(3):
        for o, m, d in MEL:
            t = t0 + (o + 24 * r) * b
            if t < until: place(mus, pizz(m + tr, v), t); place(mus, musicbox(m + 12 + tr, v * .5, .6), t)
def mist(t0, t1, v=.7, b=.3):
    """mistério: relógio de pizzicato em menor, caixinha de música solta"""
    B = [45, 52, 57, 52, 44, 52, 56, 52]; k = 0
    while t0 + k * b < t1:
        place(mus, pizz(B[k % 8], v * (1 if k % 4 == 0 else .6)), t0 + k * b)
        if k % 8 in (3, 6): place(mus, musicbox([76, 80][k % 8 == 6] + (12 if k % 16 > 8 else 0), v * .5, 1.2), t0 + k * b)
        k += 1
def baiao(t0, t1, v=.8, b=.2):
    """baixo de pizzicato em 3-3-2, contratempo agudo"""
    R_ = [48, 48, 53, 48, 53, 48, 55, 48]; k = 0
    while t0 + k * b < t1:
        r = R_[(k // 8) % 8]; q = k % 8
        if q in (0, 3, 6): place(mus, pizz(r - (0 if q == 0 else -7), v), t0 + k * b)
        if q in (2, 4, 7): place(mus, pizz(r + 16 + (q == 4) * 3, v * .42), t0 + k * b)
        k += 1
def melpizz(t0, b, v, until, tr=0):
    for r in range(4):
        for o, m, d in MEL:
            t = t0 + (o + 24 * r) * b
            if t < until: place(mus, pizz(m + tr, v), t); place(mus, musicbox(m + 12 + tr, v * .4, .5), t)
def W_(k, q, n=0):
    """início da n-ésima palavra que começa com q"""
    import re
    return [w['s'] for l in P['lines'] if l['id'] == k for w in l['words'] if re.sub(r'[^\wÀ-ÿ-]', '', w['w'].lower()).startswith(q)][n]
for k, v in {'D': [38, 50, 54, 57], 'Em': [40, 52, 55, 59], 'Bm': [47, 54, 59, 62], 'A': [45, 52, 57, 61], 'Gm': [43, 50, 55, 58], 'Bb': [46, 53, 58, 62], 'Cm': [48, 55, 60, 63], 'A7': [45, 52, 55, 61]}.items(): CH.setdefault(k, v)
# 1. a rua quieta, a cidade em festa
canto(.15, .4, .5, 0, 9, until=W_('n01', 'propósito') - .1, como='caixinha'); arp(.1, ['G', 'C'], 1.6, .24, until=W_('n01', 'propósito') - .1)
for k in range(5): place(mus, pizz([55, 59, 62, 67, 55][k], .6), W_('n01', 'propósito') + k * .16)
pads(s_('n02') - .4, ['G', 'D'], 1.7, .24, 900); arp(W_('n02', 'explodiu') - .3, ['G', 'C', 'D'], 1.2, .3, until=W_('n02', 'minha') - .5)
for k in range(48):
    t = s_('n03') - .4 + k * .3
    if t < s_('n04') - .7: place(mus, pizz([43, 50, 55, 50, 48, 52, 55, 52][k % 8], .55 if k % 2 == 0 else .3), t)
# 2. a corrida e a contagem
for k in range(80):
    t = s_('n04') - .5 + k * .2
    if t < s_('t01') - .1: place(mus, pizz([43, 55, 50, 55, 48, 60, 52, 60, 40, 55, 47, 55, 50, 62, 54, 62][k % 16], .6 if k % 2 == 0 else .3), t)
canto(W_('n04', 'subindo') - .1, .3, .3, 0, 12, until=s_('t01') - .2, como='caixinha'); trm = trem([62, 66, 69], e_('t01') - s_('t01') + .5, 1.6); place(mus, trm, s_('t01'))
valsa2(s_('n06') - .3, .26, .4, HV + HV, until=s_('n07') - .6); canto(s_('n06') - .3, .26, .42, until=s_('n07') - .6, como='caixinha')
# 3. o brinde sozinha
arp(s_('n07') - .3, ['G', 'Em'], 1.8, .24, until=W_('n07', 'teve') - .3); pads(W_('n07', 'teve') - .3, ['Em', 'C', 'Em', 'D'], 2.1, .27, 750); canto(W_('n07', 'ela', 1), .6, .3, 0, 10, tr=-12, until=s_('n08') - .5, como='vio')
arp(s_('n08') - .3, ['C', 'G', 'D', 'G'], 1.7, .25, until=e_('n08') + .4); canto(W_('n08', 'no') - .1, .4, .3, until=W_('n08', 'e') + .2, como='caixinha')
# 4. ela não veio
place(mus, piano(40, .5, 4), s_('n09')); pads(s_('n09'), ['Em', 'C', 'Em', 'D', 'Em', 'C'], 2.6, .24, 650)
for k, t in enumerate(np.arange(s_('n10') - .2, e_('n10') + .3, 1.5)): place(mus, piano([64, 59, 60, 55, 57, 54, 55, 52][k % 8], .28, 3), t)
pads(s_('n11') - .4, ['Em', 'C', 'G', 'D'], 2.4, .28, 700); canto(s_('n11') - .2, .66, .28, 0, 12, tr=-12, until=s_('n12') - .3, como='vio')
place(mus, musicbox(79, .5, 2), W_('n12', 'luz')); place(mus, musicbox(83, .5, 2), W_('n12', 'outra')); pads(W_('n12', 'luz') - .1, ['C', 'D', 'G'], 2.6, .3, 1000); arp(W_('n12', 'seu') - .1, ['C', 'D', 'G', 'D'], 1.5, .24, until=s_('n13') - .4)
# 5. quando chega todo mundo
pads(s_('n13') - .3, ['C', 'G', 'D', 'Em'], 2.2, .3, 1000); arp(s_('n13') - .3, ['C', 'G', 'D', 'Em'], 1.6, .22, until=s_('h02') - .2)
pads(s_('h02') - .2, ['C', 'D', 'G'], 2.2, .34, 1200); canto(W_('h02', 'o'), .42, .42, until=s_('n14') - .5, como='vio'); valsa2(e_('h02') - .1, .3, .3, HV, until=s_('n14') - .5)
arp(s_('n14') - .4, ['G', 'C', 'Em', 'D'], 1.6, .25, until=s_('n15') - .4); canto(s_('n14'), .46, .28, until=s_('n15') - .5, como='caixinha')
pads(s_('n15') - .3, ['Em', 'C', 'Em', 'D'], 2.4, .27, 750); place(mus, trem([62, 66, 69], 1.6, 1.4), s_('v01') - 1.5)
VF = s_('v01') + .05; canto(VF, .27, .56, until=BLACK + .1, como='vio'); canto(VF, .27, .44, tr=12, until=BLACK + .1); valsa2(VF, .27, .34, HV + HV, until=BLACK); pads(VF, ['G', 'C', 'D', 'G'], 1.5, .4, 1800); place(mus, pad([55, 59, 62, 67], 2.3, .36, att=.1, bright=1400), BLACK + .1); canto(BLACK + .15, .15, .36, 12, 9, como='caixinha')
mus += vio * .9

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N); tN = np.arange(N) / SR
def env(spans, sm=3):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 300) * env([(0, TOTAL, .1)])
# noite: grilos; conversa da festa
nt = [(W_('n02', 'minha') - .4, s_('n04')), (s_('n07') + 5, s_('n08')), (s_('n09') - .5, s_('n13')), (s_('n14') - .5, s_('v01'))]
amb += np.sin(2 * np.pi * 4200 * tN) * (np.sin(2 * np.pi * 21 * tN) > 0) * (np.sin(2 * np.pi * 1.3 * tN) > .2) * env([(a, b, .02) for a, b in nt], 1)
fest = [(s_('n06') - .4, W_('n07', 'teve') - .3), (e_('h02') - .1, s_('n14') - .6), (s_('v01') + 1, BLACK)]
bur = sum(bp(np.random.default_rng(90 + k).standard_normal(len(nz)), 260 + k * 90, 900 + k * 160) * (.5 + .5 * np.sin(2 * np.pi * (2.3 + k * .7) * tN + k)) ** 2 for k in range(4))
amb += bur * env([(a, b, .03) for a, b in fest], .4)
# fogos ao longe: baques graves com estalos
def baque(t, v):
    q = tt(1.1); place(amb, (np.sin(2 * np.pi * np.cumsum(70 * np.exp(-q / .25)) / SR) * np.exp(-q / .16) * 1.3 + lp(rng.standard_normal(len(q)), 700) * np.exp(-q / .2) * .7 + bp(rng.standard_normal(len(q)), 1500, 5000) * np.exp(-q / .3) * (rng.random(len(q)) > .985) * 3) * v, t)
for a, b, v in [(0, W_('n01', 'propósito') + .4, .05), (W_('n02', 'explodiu') - .4, W_('n02', 'minha') - .5, .13), (s_('n04') - .3, s_('n05') - .4, .045), (s_('n06') - .3, s_('n07') - .6, .09), (e_('h02'), s_('n14') - .7, .1), (e_('v01') + .1, BLACK + 1.6, .12)]:
    t = a
    while t < b: baque(t, v * rng.uniform(.6, 1)); t += rng.uniform(.22, .6)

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
x = np.zeros(int(1.3 * SR)); q = tt(.6)
for k in (0, .13, .42, .55): place(x, sum(np.sin(2 * np.pi * f * q) * a for f, a in ((2100, 1), (3370, .6), (5230, .3))) * np.exp(-q / .13), k)
save('campainha.wav', x)
x = np.zeros(int(.6 * SR))
for o in (0, .24): q = tt(.17); place(x, (lp(np.sign(np.sin(2 * np.pi * np.cumsum(520 - 1500 * (q - .05).clip(0)) / SR)), 2600) + .5 * bp(rng.standard_normal(len(q)), 700, 3000)) * np.sin(np.pi * (q / .17) ** .6), o)
save('latido.wav', x)
x = np.zeros(int(.9 * SR))
for k in range(7): q = tt(.05); place(x, lp(rng.standard_normal(len(q)), 1100) * np.exp(-q / .012), k * .12)
save('patas.wav', x)
x = np.zeros(int(.8 * SR))
for k in range(5): q = tt(.09); place(x, bp(rng.standard_normal(len(q)), 500, 2400) * np.sin(np.pi * q / .09), k * .15)
save('nham.wav', x)
t = tt(.7); save('rede.wav', bp(rng.standard_normal(len(t)), 400, 2200) * np.sin(np.pi * (t / .7) ** .5) * np.exp(-t / .3) + np.sin(2 * np.pi * 80 * t) * np.exp(-(t - .22).clip(0) / .06) * (t > .22))
x = np.zeros(int(1.4 * SR))
for k in range(26): q = tt(.05); place(x, bp(rng.standard_normal(len(q)), 1800, 5200) * np.exp(-q / .012) * rng.uniform(.3, 1), k * .05)
save('regar.wav', x)
t = tt(.9); save('folhas.wav', bp(rng.standard_normal(len(t)), 1200, 5200) * np.sin(np.pi * t / .9) ** 2)
x = np.zeros(int(2.4 * SR))
for v in range(6):
    f0 = rng.uniform(260, 430)
    for k in range(7):
        q = tt(.13); h = sum(np.sin(2 * np.pi * f0 * (1 - .05 * k) * n * q) / n for n in range(1, 7)); place(x, bp(h + .6 * rng.standard_normal(len(q)), 500, 3200) * np.sin(np.pi * q / .13) ** 1.5 * .3 * (1 - k * .1), .02 + v * .07 + k * rng.uniform(.2, .23))
save('risada.wav', x)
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
