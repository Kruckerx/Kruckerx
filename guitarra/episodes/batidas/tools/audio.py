# Trilha original (drone, piano, violão e caixinha de música), ambiente (quarto, relógio, rua, sirene) e efeitos do episódio "Três Batidas na Parede".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/batidas: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(1111)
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
HOOK = [(0, 69), (1.5, 72, .8), (3, 71, .9), (5, 64, .8)]          # motivo do mistério (lá menor)
HOME = [(0, 64), (1, 67), (2, 72, .9), (4, 71), (5, 67), (6, 69, .9)]  # o mesmo desenho, em maior: "tô aqui"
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
# 1. gancho: o quarto, a parede, o apartamento vazio
drone(1.2, 11.4, 1.0); mel(2.0, HOOK, .5, .34, inst=mb); mel(6.9, HOOK, .5, .28, inst=mb); fall_(8.0, .5)
place(mus, pad([45, 52, 60], 4.6, .2, att=1.2, bright=600), 8.1)
# 2. mudança: doce e só
parp(12.7, ['Am', 'F', 'C', 'G'], 1.25, .26, until=17.5); mel(14.9, [(0, 76, .6), (1, 74, .6), (2, 72, .7)], .55, .34)
drone(17.6, 7.6, .8); mel(19.2, HOOK, .4, .24, inst=mb)
# 3. ouvido na parede: quase nada, até as batidas
pulse(22.4, 25.0, 1.1, .7); riser(27.4, 2.6, .8)
# 4. correndo até o porteiro
for k in range(16): place(mus, pizz([45, 45, 48, 45, 50, 48, 45, 44][k % 8] + 12, .55), 30.0 + k * .2)
place(mus, pad([45, 48, 51], 4.2, .24, att=.4, bright=600), 33.4)
# 5. o apartamento vazio
drone(37.4, 9.8, 1.25, 32); pulse(40.6, 46.2, 1.15, .6); mel(41.0, HOOK, .7, .22, inst=mb); riser(44.8, 2.45, 1.1); fall_(47.3, 1.1)
# 6. ela bate de volta: silêncio de propósito entre 55,7 e 61
drone(48.7, 6.8, .7); mel(50.2, HOOK, .5, .26, inst=mb)
mel(61.75, HOME, .2, .4, inst=mb)
# 7. o segredo: vira ternura
violao(62.6, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'], 1.55, .38, until=75.0); pads(62.6, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'], 1.55, .22, bright=1000)
mel(63.0, HOME, .4, .36, inst=mb); mel(69.3, HOME, .5, .42); mel(73.1, [(0, 76, .6), (1, 74, .6), (2, 72, .7)], .5, .34, inst=mb)
# 8. a noite sem resposta
drone(75.4, 8.2, 1.3, 33); pulse(79.0, 90.0, .92, .75); fall_(81.95, 1.0); drone(83.0, 7.6, 1.1, 32)
riser(84.6, 5.6, 1.2)
for k, t in enumerate(np.arange(83.4, 90.1, .46)): place(mus, pizz([57, 56, 57, 60][k % 4], .3 + .02 * k), t)
# 9. a calçada
place(mus, pad([53, 60, 69], 8.2, .3, att=2.0, bright=900), 91.6); mel(93.6, [(0, 72, .6), (2, 76, .6), (4, 74, .6), (7, 69, .7)], .6, .36)
pads(99.2, ['F', 'C', 'G'], 1.5, .28, bright=900); mel(101.2, HOOK, .4, .28, inst=mb)
# 10. o Theo sozinho
parp(103.6, ['F', 'C', 'G', 'Am'], 1.45, .26, pattern=(0, 1, 2, 1), until=109.2); mel(104.2, HOME, .5, .34, inst=mb)
place(mus, pad([45, 52, 60], 3.6, .24, att=.4, bright=500), 109.4); mel(110.0, HOOK, .35, .26, inst=mb)
pads(112.9, ['F', 'G'], 1.35, .3, bright=1000)
# 11. "tô aqui": o motivo resolve
pads(115.6, ['Am', 'F', 'C', 'G', 'F', 'G'], 1.42, .3, bright=1100); mel(116.0, HOOK, .4, .26, inst=mb); mel(120.4, HOME, .45, .5); bassn(119.9, ['C', 'G', 'F'], 1.42, .4)
# 12. hoje, às dez: final aberto e quente
violao(124.2, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.42, .4, until=BLACK); pads(124.2, ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], 1.42, .24, bright=1300)
mel(125.0, HOME, .42, .4, inst=mb); mel(132.1, [(0, 72), (1, 76), (2, 79), (3, 84, .9), (5, 83), (6, 79), (7, 81, .9)], .42, .5); bassn(130.0, ['C', 'F', 'G', 'C'], 1.42, .42, until=BLACK)
place(mus, pad([48, 55, 64, 67], 2.5, .3, att=.1, bright=1200), BLACK + .1)

# ---------------- ambience ----------------
amb = np.zeros(N); nz = rng.standard_normal(N)
def env(spans, sm=6):
    e = np.zeros(N)
    for a, b, v in spans: e[int(a * SR):int(b * SR)] = v
    return lp(e, sm)
amb += lp(nz, 220) * env([(0, 30, .7), (30, 37.4, 1.0), (37.4, 48.5, .9), (48.5, 91, .6), (103.4, 115.4, .6), (125.3, 132, .5)]) * .5        # quarto à noite
RUA = env([(91, 103.4, 1), (115.4, 125.3, 1), (132.1, BLACK, .5)]); amb += (lp(nz, 180) * .9 + bp(nz, 300, 1200) * .06) * RUA                 # rua
for a, b in [(0, 7.6), (17.7, 25), (48.6, 61), (75.3, 81), (125.4, 128)]:                                                       # relógio
    for t in np.arange(a + .5, b, 1.0):
        q = tt(.03); place(amb, bp(rng.standard_normal(len(q)), 2200, 5200) * np.exp(-q / .004) * .22, t)
for a, b in [(91.6, 103), (115.6, 125), (132.3, BLACK)]:                                                                      # grilos
    for t in np.arange(a, b, .85):
        q = tt(.32); place(amb, np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 28 * q) > 0) * np.sin(np.pi * q / .32) * .02, t)
q = tt(5.2); f = 700 + 260 * np.sin(2 * np.pi * .55 * q); sir = lp(np.sin(2 * np.pi * np.cumsum(f) / SR), 1600) * np.sin(np.pi * q / 5.2) ** 1.4 * .16
place(amb, sir, 89.4); place(amb, sir * .25, 94.0)

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
import os
for f in os.listdir('assets/sfx'): os.remove(f'assets/sfx/{f}')
def toc(cut, body):
    t = tt(.55); r = np.random.default_rng(5)
    x = np.sin(2 * np.pi * (body + 60 * np.exp(-t / .008)) * t) * np.exp(-t / .055) + .55 * np.sin(2 * np.pi * body * 2.32 * t) * np.exp(-t / .03) + .3 * np.sin(2 * np.pi * body * 3.9 * t) * np.exp(-t / .014)
    x += lp(r.standard_normal(len(t)), 2600) * np.exp(-t / .006) * .9
    return reverb(lp(x, cut), .5, .22, 8)
save('toc.wav', toc(4200, 165)); save('toc_longe.wav', toc(900, 130))
t = tt(.4); save('caixa.wav', lp(rng.standard_normal(len(t)), 600) * np.exp(-t / .05) + np.sin(2 * np.pi * 90 * t) * np.exp(-t / .07))
t = tt(1.4); save('porta.wav', bp(np.sign(np.sin(2 * np.pi * np.cumsum(95 + 60 * np.sin(2 * np.pi * .9 * t) + 25 * np.sin(2 * np.pi * 3.1 * t)) / SR)), 500, 2600) * np.sin(np.pi * t / 1.4) ** .7)
t = tt(1.6); save('susto.wav', reverb(sum(np.sin(2 * np.pi * mtof(m) * t) for m in (45, 51, 57, 63)) * np.exp(-t / .4) + lp(rng.standard_normal(len(t)), 500) * np.exp(-t / .1) * 2, 1.2, .4))
t = tt(13.0); save('gas.wav', hp(rng.standard_normal(len(t)), 3500) * np.minimum(1, t / 1.2) * np.minimum(1, (13 - t) / 1.0) * (.8 + .2 * np.sin(2 * np.pi * 1.3 * t)))
t = tt(.7); save('queda.wav', np.sin(2 * np.pi * (60 + 40 * np.exp(-t / .03)) * t) * np.exp(-t / .13) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t / .08) * 1.5)
t = tt(.2); save('clique.wav', bp(rng.standard_normal(len(t)), 1200, 5000) * np.exp(-t / .006))
x = np.zeros(int(1.6 * SR))
for k, m in enumerate([84, 88, 91, 96, 100]): place(x, musicbox(m, 1.0, dec=.8), k * .05)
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
