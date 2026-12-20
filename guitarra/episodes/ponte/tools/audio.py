# Trilha original, chuva e efeitos do episódio "A Ponte que Só Aparecia com Chuva".
# Tudo sintetizado aqui (numpy/scipy), determinístico. Rodar de episodes/ponte: python3 tools/audio.py
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(404)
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


# ---------------- story curves (mirror of assets/eplib.js) ----------------
def smooth(k): k = min(1, max(0, k)); return k * k * (3 - 2 * k)
def key(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * smooth((t - a) / (b - a))
    return keys[-1][1]
def rainK(t):
    if t < 5.9: return 0
    if t < 11.4: return key([(5.9, 0), (6.8, 1), (9.5, 1), (10.4, 0)], t)
    if t < 37.1: return 1
    if t < 48.6: return key([(37.1, 1), (41.5, .55), (46.6, .3), (47.6, .12), (48.6, 0)], t)
    if t < 58.98: return 0
    return 0.55
BX0, BX1, BN = 260, 1540, 24
W = (BX1 - BX0) / BN
PX = lambda i: BX0 + i * W + W / 2
RUN0, RUNV, JUMP, LAND = 44.4, 560, 46.3, 47.35
def vanishAt(i):
    if i >= 21: return 41.8 + (23 - i) * 0.5
    return min(RUN0 + (PX(20) - PX(i)) / RUNV + 0.06, 46.45 + (2 - min(i, 2)) * 0.12)

# ---------------- score (A minor -> C major) ----------------
mus = np.zeros(N)
CH = {'Am': [45, 48, 52], 'F': [41, 45, 48], 'C': [48, 52, 55], 'G': [43, 47, 50], 'Dm': [50, 53, 57], 'E': [40, 44, 47], 'Esus': [40, 45, 47], 'Em': [40, 43, 47]}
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
# intro: a quiet music box by the river
arps(0.2, ['Am', 'F'], BAR, 0.75, pattern=(0, 2, 3, 2))
pads(0.2, ['Am', 'F'], BAR, 0.3)
# rain: hush, then the bridge rises (pentatonic chimes), then it fades (falling chimes)
place(mus, pad([57, 64], 5.0, 0.35, att=1.5, bright=2200), 5.6)
PENTA = [69, 72, 74, 76, 79, 81, 84, 86]
for i in range(BN): place(mus, musicbox(PENTA[i % 8] + (12 if i >= 16 else 0) - (0 if i < 8 else 0), 0.45), 6.9 + i * 0.06)
place(mus, bell(mtof(81), 0.35, 3), 8.45)
for i in range(BN): place(mus, musicbox(PENTA[7 - (i % 8)] - 12 * (i // 8), 0.28), 9.8 + i * 0.03)
# nobody dares: mystery walk
bass(11.57, ['Am', 'F', 'Dm', 'E'], BAR * 0.8, 0.7)
melody(11.57, [(0, 69), (1, 72), (2, 71), (3, 69), (4, 65, .8), (5, 64), (6, 65), (7, 64), (8, 62), (10, 64, .9)], BAR * 0.8 / 4, 0.7)
pads(11.57, ['Am', 'F', 'Dm', 'E'], BAR * 0.8, 0.28)
# Pipoca runs: quick ostinato
arps(15.31, ['Am', 'F', 'C', 'G', 'Am'], BAR * 0.6, 0.7, until=21.9)
bass(15.31, ['Am', 'F', 'C', 'G', 'Am'], BAR * 0.6, 0.8, per=4, until=21.9)
# Tonico's warning: low held tension
place(mus, pad([33, 40, 45], 3.8, 0.55, att=0.4, bright=900), 21.96)
place(mus, trem([64, 65, 69], 3.8, 0.9), 21.96)
# decision + crossing: steady, brave
pads(25.69, ['Am', 'F', 'C', 'G'], 1.6, 0.4, bright=1800)
for k in range(10): place(mus, pizz(45 + (7 if k % 2 else 0), 0.7), 25.69 + k * 0.4)
melody(27.55, [(0, 76), (1, 74), (2, 72), (3, 71), (4, 72, .9)], 0.42, 0.6)
# the cabin: tender mystery; photos: warm theme
pads(29.75, ['Am', 'F'], 2.2, 0.35, bright=1000)
melody(32.75, [(0, 76), (1, 79), (2, 81, .9)], 0.2, 0.7)
pads(34.4, ['C', 'G', 'Am'], 1.0, 0.45, bright=1300)
melody(34.45, [(0, 72), (2, 74), (3, 76), (4, 79, .9), (6, 76), (7, 74), (8, 72, .8)], 0.3, 0.75)
# the rain thins: suspense swell; planks vanish (falling chimes at each plank)
place(mus, pad(CH['Esus'] + [52], 5.4, 0.5, att=4.5, bright=2000), 37.11)
place(mus, trem([64, 69, 71], 5.4, 1.0), 38.5)
for i in range(BN): place(mus, musicbox(PENTA[(i * 3) % 8] - 12, 0.35), vanishAt(i))
# the run: fast ostinato, cut at the jump
arps(43.98, ['Am', 'F', 'G', 'E'], BAR * 0.5, 0.8, until=JUMP)
bass(43.98, ['Am', 'F', 'G', 'E'], BAR * 0.5, 0.9, per=4, until=JUMP)
mus = gate(mus, 0, JUMP + 0.02, 0.02) + gate(mus, 48.0, TOTAL, 0.05)
# slow motion: one long suspended note
place(mus, pad([64, 69, 71], LAND - JUMP + 0.4, 0.6, att=0.3, bright=2600), JUMP)
# relief and Tonico's story
pads(48.1, ['C', 'G'], 1.2, 0.3, bright=1200)
pads(50.5, ['F', 'C', 'Am', 'G', 'F', 'C'], 1.15, 0.35, bright=1000)
melody(50.6, [(0, 72, .6), (2, 76, .6), (4, 79, .5), (8, 77, .6), (10, 76, .5), (12, 72, .5), (16, 74, .5), (18, 72, .5)], 0.38, 0.6)
# the next day: warm, full
pads(57.39, ['C', 'G', 'Am', 'F', 'C', 'G', 'C'], BAR * 0.75, 0.42, bright=1800)
arps(58.99, ['C', 'G', 'Am', 'F', 'C'], BAR * 0.75, 0.8, until=BLACK)
bass(58.99, ['C', 'G', 'Am', 'F', 'C'], BAR * 0.75, 0.7, until=BLACK)
melody(59.0, [(0, 72), (1, 76), (2, 79), (3, 76), (4, 77, .8), (5, 76), (6, 74), (7, 72), (8, 74), (10, 76), (11, 79, .9), (12, 84, .8)], BAR * 0.75 / 4 * 2, 0.7)
for k, m in enumerate([60, 64, 67, 72, 76]): place(mus, musicbox(m + 12, 0.8, dec=2.5), BLACK + 0.05 + k * 0.09)
place(mus, pad(CH['C'], 2.7, 0.4, att=0.2, bright=1500), BLACK)
place(mus, bell(mtof(84), 0.3, 3), BLACK + 0.5)
mus = reverb(mus, 2.2, 0.28, 3)

# ---------------- ambience: rain follows the story; birds when it's dry ----------------
amb = np.zeros(N)
nz = rng.standard_normal(N)
rain = bp(nz, 400, 9000) * 0.7 + lp(nz, 400) * 0.6
drops = np.zeros(N)
for _ in range(int(TOTAL * 40)):
    i = rng.integers(0, N - 2000); drops[i:i + 400] += np.sin(2 * np.pi * rng.uniform(1500, 4500) * np.arange(400) / SR) * np.exp(-np.arange(400) / 60) * rng.uniform(0.2, 1)
rain = rain + drops * 0.6
tgrid = np.arange(N) / SR
env = np.array([rainK(t) for t in tgrid[::441]]); env = np.repeat(env, 441)[:N]; env = np.clip(lp(np.pad(env, (0, N - len(env))), 4), 0, 1)
inside = ((tgrid >= 31.9) & (tgrid < 38.51)).astype(float); inside = lp(inside, 6)
r_out = rain * env ** 0.8; r_in = lp(rain, 700) * env * 1.4
amb += r_out * (1 - inside) + r_in * inside
def birds(t0, t1, v=1.0, seed=1):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = 2500 + r.random() * 2500; d = 0.06 + r.random() * 0.12; tq = tt(d)
        sw = f0 * (1 + 0.4 * np.sin(2 * np.pi * (6 + r.random() * 10) * tq))
        ch = np.sin(2 * np.pi * np.cumsum(sw) / SR) * np.sin(np.pi * tq / d) ** 2
        for k in range(1 + int(r.random() * 3)): place(amb, ch * v * 0.5, t + k * (d + 0.04))
        t += 0.3 + r.random() * 1.1
birds(0.2, 5.6, 0.8, 1); birds(48.8, 58.9, 0.9, 2)
# river murmur under everything outdoors
river = lp(rng.standard_normal(N), 300) * 0.25 * (1 - inside * 0.8)
amb += river

# ---------------- sfx files ----------------
def save(name, x, sr=SR):
    x = x / (np.abs(x).max() + 1e-9) * 0.9; sf.write(f'assets/sfx/{name}', x.astype(np.float32), sr)
# thunder
t = tt(3.2); x = lp(rng.standard_normal(len(t)), 220) * np.exp(-t / 0.9) * (1 + 2 * np.exp(-t / 0.05)) + bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t / 0.08) * 0.5
save('trovao.wav', reverb(x, 2.0, 0.35, 7))
# bark (Pipoca): two yaps
def bark(f=620):
    d = 0.16; t = tt(d); f_t = f * (1.25 - 0.45 * t / d)
    tone = np.sin(2 * np.pi * np.cumsum(f_t) / SR) + 0.6 * np.sin(2 * np.pi * 2 * np.cumsum(f_t) / SR) + 0.3 * np.sin(2 * np.pi * 3 * np.cumsum(f_t) / SR)
    y = bp(tone + rng.standard_normal(len(t)) * 0.4, 400, 3500) * np.sin(np.pi * t / d) ** 0.5
    return y
x = np.zeros(int(0.7 * SR)); place(x, bark(640), 0); place(x, bark(700), 0.26); save('latido.wav', reverb(x, 0.4, 0.15))
x = np.zeros(int(0.5 * SR)); place(x, bark(820) * 0.8, 0); place(x, bark(880) * 0.6, 0.16); save('latido_feliz.wav', x)
# footsteps on wooden planks (hollow knocks)
def knock(v=1.0, f=180):
    n = int(0.14 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.035) + bp(rng.standard_normal(n), 600, 2500) * np.exp(-t / 0.012) * 0.6) * v
x = np.zeros(int(2.3 * SR))
for k in range(int(2.2 / 0.21)): place(x, knock(0.8 + 0.2 * (k % 2), 170 + (k % 3) * 15), k * 0.21)
save('passos_madeira.wav', x)
x = np.zeros(int(2.0 * SR))
for k in range(int(1.9 / 0.14)): place(x, knock(0.9 + 0.1 * (k % 2), 190 + (k % 3) * 12), k * 0.14)
save('corrida_madeira.wav', x)
# door creak
t = tt(1.1); f = 380 + 160 * np.sin(np.pi * t / 1.1) + 40 * np.sin(2 * np.pi * 7 * t)
x = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * rng.random(len(t))), 300, 3000) * np.sin(np.pi * t / 1.1) ** 0.7
save('porta.wav', reverb(x, 0.6, 0.2))
# landing thud on grass
t = tt(0.6); x = lp(rng.standard_normal(len(t)), 500) * np.exp(-t / 0.06) + np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.09) * 1.2
save('queda.wav', x)

# ---------------- write stems ----------------
def stem(name, x, peak):
    x = x / (np.abs(x).max() + 1e-9) * peak
    x = x[: int(TOTAL * SR)]
    sf.write(f'assets/music/{name}', np.stack([x, x], 1).astype(np.float32), SR)
stem('trilha.wav', mus, 0.42)
stem('ambiente.wav', amb, 0.3)
print('ok', TOTAL)
