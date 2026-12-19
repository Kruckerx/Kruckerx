# Trilha original, faixa de relógios (tique-taque), ambiente e efeitos do episódio "O Relógio que Parava às Três".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/relogio: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(303)
STOP0, STOP, RESTART, STOP9, BLACK = 4.95, 27.45, 49.2, 61.9, P['black']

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

# ---------------- score ----------------
mus = np.zeros(N)
CH = {'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'F': [53, 57, 60], 'A': [45, 49, 52], 'C': [48, 52, 55], 'Gm': [43, 46, 50], 'D': [50, 54, 57], 'Asus': [45, 50, 52]}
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
# intro: music box over the ticking, cut dead at the stop
arps(0.15, ['Dm', 'Bb'], BAR, 0.9, until=STOP0)
pads(0.15, ['Dm', 'Bb'], BAR, 0.35)
mus = gate(mus, 0, STOP0 + 0.02, 0.01) + 0  # hard stop
# frozen minute: a thin held D
place(mus, pad([62, 69], 5.4, 0.35, att=1.2, bright=2500), 5.0)
# n03: mystery walk
bass(10.3, ['Dm', 'Bb', 'Gm'], BAR, 0.8)
melody(10.3, [(0, 69), (1, 65), (2, 64), (3, 62), (4, 70, .8), (5, 69), (6, 67), (7, 65), (8, 67), (9, 65), (10, 64), (11, 62, .9)], BAR / 4, 0.8)
pads(10.3, ['Dm', 'Bb', 'Gm'], BAR, 0.3)
# running: lighter, quicker
arps(17.4, ['F', 'C', 'Dm', 'Bb'], BAR * 0.75, 0.75, until=23.3)
bass(17.4, ['F', 'C', 'Dm', 'Bb', 'F'], BAR * 0.75, 0.8, per=4, until=23.3)
# tension into the stop
place(mus, trem([69, 70, 74], 4.15, 1.2), 23.3)
place(mus, pad([45, 52, 57], 4.15, 0.5, att=3.5, bright=2200), 23.3)
for k in range(10): place(mus, pizz(45, 0.5 + k * 0.05), 23.35 + k * 0.41)
mus = gate(mus, 0, STOP + 0.01, 0.01) + gate(mus, 33.0, TOTAL, 0.5) * 0  # cut everything at the stop
# frozen minute: faint high shimmer
t = tt(6.2); place(mus, np.sin(2 * np.pi * 2349 * t) * 0.012 * np.minimum(1, t / 1.5) * np.minimum(1, (6.2 - t) / 1.0), 27.6)
# tender theme: the grandfather's watch
pads(33.87, ['Dm', 'Bb', 'F', 'C'], 3.2, 0.42, bright=1100)
melody(35.5, [(0, 74), (2, 72), (3, 70), (4, 69, .9), (8, 70), (10, 69), (11, 67), (12, 65, .9), (16, 69), (18, 67), (19, 65), (20, 64), (24, 65, .8)], 0.4, 0.75)
# winding: suspended chord swelling
place(mus, pad(CH['Asus'] + [62], 2.25, 0.6, att=2.0, bright=1800), 47.0)
# release: everything comes back
pads(RESTART, ['F', 'C', 'Dm', 'Bb'], BAR, 0.5, bright=2000)
arps(RESTART, ['F', 'C', 'Dm', 'Bb'], BAR, 0.9, until=55.0)
bass(RESTART, ['F', 'C', 'Dm', 'Bb'], BAR, 0.8, until=55.0)
place(mus, bell(mtof(77), 0.5, 4), RESTART)
# dialogue: soft
pads(55.1, ['Bb', 'F'], 2.65, 0.3, bright=900)
melody(56.9, [(0, 65, .6), (4, 69, .5), (8, 72, .5)], 0.45, 0.6)
# epilogue + end card (picardy D major)
pads(60.4, ['Dm', 'Bb', 'F'], BAR, 0.38)
arps(60.4, ['Dm', 'Bb', 'F'], BAR, 0.6, pattern=(0, 2, 3, 2), until=BLACK)
melody(61.6, [(0, 69), (1, 65), (2, 64), (3, 62), (4, 70, .8), (5, 69), (6, 67), (7, 65), (8, 69), (10, 72), (11, 74, .9)], BAR / 4, 0.7)
for k, m in enumerate([62, 66, 69, 74, 78]): place(mus, musicbox(m, 0.8, dec=2.5), BLACK + 0.05 + k * 0.09)
place(mus, pad(CH['D'], 2.7, 0.4, att=0.2, bright=1500), BLACK)
mus = reverb(mus, 2.2, 0.28, 3)

# ---------------- clocks (diegetic ticking) ----------------
clk = np.zeros(N)
def tick(f=2200, v=1.0, tock=False):
    n = int(0.06 * SR); t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 1500, 7000) * np.exp(-t / 0.004)
    tone = np.sin(2 * np.pi * (f * (0.78 if tock else 1)) * t) * np.exp(-t / 0.012)
    body = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.02) * 0.5
    return (nz * 0.6 + tone * 0.5 + body) * v * 0.25
def tickset(times, f, v, alt=True, jit=0.0):
    for k, t in enumerate(times):
        if 0 <= t < TOTAL: place(clk, tick(f, v, tock=alt and k % 2 == 1), t + jit)
def countdown(stop, t0, t1): return [stop - n for n in range(0, 200) if t0 <= stop - n < t1][::-1]
def countup(start, t0, t1): return [start + n for n in range(0, 200) if t0 <= start + n < t1]
# intro: tower + town; the last tick is a heavy clunk
tickset(countdown(STOP0, 0, STOP0), 1500, 0.8); tickset(countdown(STOP0, 0, STOP0), 2600, 0.35, jit=0.012)
place(clk, tick(900, 1.3, True), STOP0)
# Lúcia's shop, live clocks
for i, (f, v, j) in enumerate([(2400, .45, 0), (1800, .4, .21), (3100, .3, .47), (1300, .5, .66)]): tickset(countup(14.0 + j, 13.9, 17.4), f, v)
# street: far tower; wrist; shop crescendo; stop
tickset(countdown(STOP, 17.4, 21.3), 1400, 0.25)
tickset(countdown(STOP, 21.3, 23.3), 3600, 0.9, alt=False)
for i, (f, v) in enumerate([(2400, .5), (1800, .5), (3100, .4), (1300, .6), (2000, .45)]):
    ts = countdown(STOP, 23.3, STOP)
    for k, t in enumerate(ts): place(clk, tick(f, v * (0.6 + 0.6 * (t - 23.3) / 4.2), k % 2 == 1), t + i * 0.006)
place(clk, tick(700, 1.5, True), STOP); place(clk, tick(1100, 1.0, True), STOP + 0.004)
# pocket watch starts first, then the shop one by one, the tower, Caio's watch
tickset(countup(48.9, 48.9, 60.4), 4200, 0.35, alt=False)
for i in range(13):
    st = RESTART + (0.9 if i == 1 else 0.25 if i == 0 else 0.25 + i * 0.12)
    tickset(countup(st, st, 60.4), [1300, 1800, 2400, 3100, 2000, 2700, 1600][i % 7], 0.4 * (0.5 if 55.1 <= st else 1))
tickset(countup(50.4, 50.4, 51.4), 1400, 0.7)
tickset(countup(51.55, 51.4, 52.8), 3600, 0.9, alt=False)
clk = clk * 1.0
# soften shop ticking under the dialogue
e = np.ones(N); a, b = int(55.1 * SR), int(60.4 * SR); e[a:b] = 0.45; clk *= lp(e, 3)
# epilogue: tower ticks to 3 and stops
tickset(countdown(STOP9, 60.4, STOP9), 1500, 0.7); place(clk, tick(900, 1.8, True), STOP9)
# end card
tickset(countup(BLACK + 0.0, BLACK, TOTAL - 0.4), 2200, 0.5)
clk = reverb(clk, 0.8, 0.2, 5)

# ---------------- ambience ----------------
amb = np.zeros(N)
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2500 + r.random() * 2500; d = 0.06 + r.random() * 0.12; tq = tt(d)
        sw = f0 * (1 + 0.4 * np.sin(2 * np.pi * (6 + r.random() * 10) * tq))
        ch = np.sin(2 * np.pi * np.cumsum(sw) / SR) * np.sin(np.pi * tq / d) ** 2
        for k in range(1 + int(r.random() * 3)): place(amb, ch * v * 0.05, t + k * (d + 0.04))
        t += 0.25 + r.random() * 1.1
def air(t0, t1, v, f=(200, 1200), seed=2):
    n = int((t1 - t0) * SR); x = bp(np.random.default_rng(seed).standard_normal(n), *f) * v * 0.02
    x *= np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.15 * SR)); place(amb, x, t0)
for (a, b, k) in [(0, 4.95, 1), (4.95, 12.05, 0.35), (12.05, 13.9, 0.8), (17.4, 21.3, 0.8), (50.3, 51.4, 1), (60.4, BLACK, 0.9)]:
    birds(a, b, k, seed=int(a * 10)); air(a, b, 0.8 * k, seed=int(a * 7) + 1)
for (a, b) in [(6.5, 7.2), (13.9, 17.4), (23.3, 27.45), (27.6, 29.0), (30.7, 49.18), (49.18, 50.3), (52.8, 60.4)]:
    air(a, b, 0.5, (80, 500), seed=int(a * 3) + 9)

# ---------------- sfx ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
# running footsteps
def step(v=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 900) * np.exp(-t / 0.02) + np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.03)) * v
x = np.zeros(int(3.9 * SR))
for k in range(int(3.9 / 0.192)): place(x, step(0.8 + 0.2 * (k % 2)), k * 0.192)
save('correr.wav', x)
# drawer slide (wood)
t = tt(0.8); x = bp(rng.standard_normal(len(t)), 300, 1800) * np.sin(np.pi * t / 0.8) ** 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)); place(x, step(1.2), 0.66); save('gaveta.wav', x)
# metal clink + lid click with spring
def clink(f=3200, d=0.4):
    t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.05 * (1 / r))) for r in (1, 1.47, 2.09, 2.76)) * 0.25
save('pegar.wav', clink(2600, 0.5))
x = np.zeros(int(0.8 * SR)); place(x, clink(4200, 0.25), 0); place(x, lp(rng.standard_normal(int(0.05 * SR)), 4000), 0)
t = tt(0.5); place(x, np.sin(2 * np.pi * 900 * t * (1 + 0.3 * t)) * np.exp(-t / 0.12) * 0.3, 0.02); save('tampa.wav', x)
# winding ratchet: three strokes of clicks
x = np.zeros(int(2.2 * SR))
for s in (0.25, 0.9, 1.55):
    for k in range(9): place(x, tick(5200, 0.6 + 0.3 * (k % 2)) * 1.0, s + k * 0.05)
save('corda.wav', x)
# cuckoo
x = np.zeros(int(1.2 * SR))
for k, (m, st) in enumerate([(76, 0.0), (72, 0.32)]):
    t = tt(0.3); y = (np.sin(2 * np.pi * mtof(m) * t) + 0.3 * np.sin(2 * np.pi * 2 * mtof(m) * t)) * np.sin(np.pi * t / 0.3) ** 0.6; place(x, lp(y, 2500), st)
save('cuco.wav', reverb(x, 0.6, 0.2))
# tower bell
save('sino_torre.wav', reverb(bell(196, 1.0, 5.0), 2.0, 0.3))
# wings flutter
x = np.zeros(int(1.6 * SR))
for k in range(24): place(x, bp(rng.standard_normal(int(0.05 * SR)), 400, 3000) * np.hanning(int(0.05 * SR)) * (1 - k / 24), k * 0.06 + (k % 4) * 0.005)
save('asas.wav', x)

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
stem('trilha.wav', mus, 0.42)
stem('relogios.wav', clk, 0.85)
stem('ambiente.wav', amb, 0.25)
print('ok', TOTAL)
