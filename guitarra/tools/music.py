# Original score + ambience + synthesized SFX for "Na minha cidade todo mundo sabe tocar guitarra".
# Everything is synthesized here (Karplus-Strong guitar, pads, noise-based foley). Deterministic (seeded).
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
P = json.load(open('tools/plan.json'))
NOTES = json.load(open('tools/notes.json'))
TOTAL = P['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(87)
BEAT = 0.6

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env_adsr(n, a=0.005, r=0.2):
    e = np.ones(n); na = max(1, int(a * SR)); nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    if buf.ndim == 2 and x.ndim == 1: x = np.stack([x, x], 1)
    buf[i:i + len(x)] += x * g

def ks(freq, dur, bright=0.6, decay=0.996, seed=0):
    """Karplus-Strong plucked string, block-vectorized, at 2x rate for tuning accuracy."""
    sr2 = SR * 2
    n = int(dur * sr2); Nd = max(2, int(round(sr2 / freq)))
    r = np.random.default_rng(seed)
    exc = r.uniform(-1, 1, Nd)
    k = max(1, int((1 - bright) * 6))
    for _ in range(k): exc = 0.5 * (exc + np.roll(exc, 1))
    y = np.zeros(n + Nd + 2); y[:Nd] = exc
    i = Nd + 1
    while i < len(y):
        j = min(len(y), i + Nd)
        y[i:j] = decay * 0.5 * (y[i - Nd:j - Nd] + y[i - Nd - 1:j - Nd - 1])
        i = j
    y = y[:n]
    y = y[::2]
    return y / (np.abs(y).max() + 1e-9)

def guitar_note(m, dur, style='bright', seed=0):
    f = mtof(m)
    d = dur + 1.4
    if style == 'feature': x = ks(f, d, bright=0.75, decay=0.9975, seed=seed)
    elif style == 'dark': x = ks(f, d, bright=0.45, decay=0.996, seed=seed)
    else: x = ks(f, d, bright=0.7, decay=0.9965, seed=seed)
    # pickup comb + body
    dl = int(SR * 0.0011); x = x + 0.35 * np.concatenate([np.zeros(dl), x[:-dl]])
    x = lp(x, 5200 if style != 'dark' else 2600)
    x = np.tanh(1.6 * x) / np.tanh(1.6)
    # damp after note length (fret released)
    e = np.ones(len(x)); rel = int((dur + 0.08) * SR)
    if rel < len(x): e[rel:] = np.exp(-np.arange(len(x) - rel) / (SR * 0.18))
    return x * e

def reverb_ir(sec=2.2, damp=3500, seed=1):
    r = np.random.default_rng(seed); n = int(sec * SR)
    t = np.arange(n) / SR
    ir = np.stack([r.standard_normal(n), r.standard_normal(n)], 1) * np.exp(-t * 3.2 / sec)[:, None]
    ir[:, 0] = lp(ir[:, 0], damp); ir[:, 1] = lp(ir[:, 1], damp)
    ir[: int(0.012 * SR)] = 0
    return ir / np.abs(ir).sum(0).max() * 6

def verb(x, mix=0.25, sec=2.2, damp=3500):
    if x.ndim == 1: x = np.stack([x, x], 1)
    ir = reverb_ir(sec, damp)
    wet = np.stack([fftconvolve(x[:, 0], ir[:, 0])[:len(x)], fftconvolve(x[:, 1], ir[:, 1])[:len(x)]], 1)
    return x * (1 - mix) + wet * mix

def pad(midis, dur, bright=900, detune=0.004, seed=0):
    t = np.arange(int(dur * SR)) / SR; out = np.zeros(len(t))
    for m in midis:
        for dd in (-detune, 0, detune):
            f = mtof(m) * (1 + dd)
            out += ((t * f) % 1.0 * 2 - 1)
    out = lp(out, bright, 2) / (len(midis) * 3)
    a = min(len(t), int(1.2 * SR)); out[:a] *= np.linspace(0, 1, a); out[-a:] *= np.linspace(1, 0, a)
    return out

def stereo(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], 1)

music = np.zeros((N, 2)); amb = np.zeros((N, 2))
S = {l['id']: l for l in P['lines']}

# ---------- melody performances ----------
mel = np.zeros((N, 2))
for i, n in enumerate(NOTES):
    st = n['style']
    x = guitar_note(n['midi'], n['dur'], st, seed=i)
    g = {'bright': 0.42, 'feature': 0.55, 'dark': 0.38}[st]
    place(mel, stereo(x, -0.1), n['t'], g)
    if st == 'dark':  # eerie double an octave below, slightly late and detuned
        y = guitar_note(n['midi'] - 12, n['dur'], 'dark', seed=100 + i)
        place(mel, stereo(y, 0.3), n['t'] + 0.012, 0.22)
music += verb(mel, 0.28, 2.4)

# ---------- S1 bright accompaniment (0 .. 9.35): bass, shaker, snaps, soft kick ----------
bass_line = {'A': [(0, 45), (2, 45), (4, 40), (6, 38), (7, 40)], 'B': [(0, 45), (2, 45), (4, 40), (6, 45)], 'C': [(0, 45), (2, 45), (4, 40), (6, 39)]}
def bass_phr(t0, k, gain=0.32, bright=0.5):
    for b, m in bass_line[k]:
        x = ks(mtof(m), 1.4, bright=bright, decay=0.997, seed=int(b * 10 + m))
        x = lp(x, 900) * env_adsr(len(x), 0.004, 0.3)
        place(music, stereo(x, 0.0), t0 + b * BEAT, gain)
for i, k in enumerate('AB'): bass_phr(i * 8 * BEAT, k)
for k in range(32):  # shaker 8ths
    t = k * BEAT / 2
    nz = hp(rng.standard_normal(int(0.07 * SR)), 5000) * np.exp(-np.linspace(0, 7, int(0.07 * SR)))
    place(music, stereo(nz, 0.4), t, 0.05 if k % 2 else 0.08)
for k in range(16):
    t = k * BEAT
    if k % 2 == 1:  # finger snap
        nz = bp(rng.standard_normal(int(0.05 * SR)), 1500, 4000) * np.exp(-np.linspace(0, 9, int(0.05 * SR)))
        place(music, stereo(nz, -0.3), t, 0.22)
    else:
        tt = np.arange(int(0.25 * SR)) / SR
        kick = np.sin(2 * np.pi * (50 + 60 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 12)
        place(music, stereo(kick), t, 0.28)

# ---------- S2 dialogue bed: soft arpeggio (9.35 .. 19.6) ----------
arp = [57, 60, 64, 60, 53, 57, 60, 57, 52, 56, 59, 56, 57, 60, 64, 69]
t = 9.4; i = 0
while t < 19.4:
    x = guitar_note(arp[i % len(arp)], 0.5, 'dark', seed=300 + i) * 0.5
    place(music, stereo(x, 0.35), t, 0.16)
    t += BEAT / 2 * 1.0; i += 1
music[int(9.4 * SR):int(19.8 * SR)] += stereo(pad([45, 52, 57], 10.4, 700), 0)[: int(19.8 * SR) - int(9.4 * SR)] * 0.06

# ---------- S3 shop (19.6 .. 32.2): warm pad, small riser into the feature ----------
seg = pad([45, 52, 60, 64], 6.8, 1100, seed=2)
place(music, stereo(seg), 19.6, 0.07)
seg = pad([45, 57, 64, 69], 6.2, 1500, seed=3)
place(music, stereo(seg), 26.0, 0.07)
for i, k in enumerate('B'): bass_phr(26.2, k, 0.22, 0.4)
# shimmer swell on reaction (31.0 .. 32.2)
tt = np.arange(int(1.6 * SR)) / SR
sh = sum(np.sin(2 * np.pi * mtof(m) * tt) for m in (81, 88, 93)) * np.sin(np.pi * tt / 1.6) ** 2
place(music, stereo(sh * 0.05, 0), 30.8, 1)

# ---------- S4 montage (32.2 .. 41.8): pulse bass, ticking, rising drone ----------
for i, k in enumerate('AC'): bass_phr(32.2 + i * 8 * BEAT, k, 0.30, 0.35)
for k in range(32):
    t = 32.2 + k * BEAT / 2
    tick = hp(rng.standard_normal(int(0.02 * SR)), 3000) * np.exp(-np.linspace(0, 8, int(0.02 * SR)))
    place(music, stereo(tick, 0.5 if k % 2 else -0.5), t, 0.10)
dur = 41.8 - 32.2; tt = np.arange(int(dur * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + 0.6 * np.sin(2 * np.pi * 58.27 * tt) + 0.3 * np.sin(2 * np.pi * 110 * tt)) * (tt / dur) ** 2
place(music, stereo(lp(drone, 400)), 32.2, 0.12)
# dissonant swell as Gabriel realises (40.2 .. 41.9)
seg = pad([51, 57, 63, 64], 1.9, 1400, detune=0.012); seg *= np.linspace(0.2, 1, len(seg)) ** 2
place(music, stereo(seg), 40.1, 0.11)

# ---------- S5 night (41.6 .. 55.6): low cluster drone; faint warped melody under the tape ----------
seg = pad([33, 34, 45], 55.9 - 41.6, 380, detune=0.006, seed=7)
place(music, stereo(seg), 41.6, 0.10)
tape = np.zeros((N, 2))
for i, n in enumerate([x for x in NOTES if x['style'] == 'bright']):
    t = 50.0 + n['t'] * 1.08
    if t > 55.4: break
    x = guitar_note(n['midi'], n['dur'] * 1.08, 'dark', seed=500 + i)
    place(tape, stereo(x), t, 0.12)
tape[:, 0] = bp(tape[:, 0], 400, 2500); tape[:, 1] = bp(tape[:, 1], 400, 2500)
music += tape

# ---------- S6 (55.6 .. 67.6): heartbeat + music-box melody slowed + tremolo strings; HARD CUT 67.55 ----------
def heartbeat(t0, t1, bpm0, bpm1, gain):
    t = t0
    while t < t1:
        k = (t - t0) / (t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * k
        for off, g in ((0, 1.0), (0.18, 0.7)):
            tt = np.arange(int(0.3 * SR)) / SR
            b = np.sin(2 * np.pi * (48 + 20 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
            place(music, stereo(b), t + off, gain * g)
        t += 60 / bpm
heartbeat(55.7, 67.4, 62, 104, 0.33)
bell = np.zeros((N, 2))
for i, n in enumerate([x for x in NOTES if x['style'] == 'bright'][:13]):
    t = 55.8 + n['t'] * 1.55
    if t > 67.3: break
    tt = np.arange(int(1.6 * SR)) / SR; f = mtof(n['midi'] + 12)
    b = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 3.2)
    place(bell, stereo(b, 0.2 * (-1) ** i), t, 0.10)
music += verb(bell, 0.45, 3.0, 5000)
dur = 67.55 - 57.5; tt = np.arange(int(dur * SR)) / SR
strings = sum(np.sin(2 * np.pi * mtof(m) * tt + 0.3 * np.sin(2 * np.pi * 5.5 * tt)) for m in (76, 77, 83))
strings *= (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt)) * (tt / dur) ** 1.5
place(music, stereo(strings), 57.5, 0.035)
cut = int(67.55 * SR)
fade = int(0.015 * SR)
music[cut - fade:cut] *= np.linspace(1, 0, fade)[:, None]
music[cut:int(71.6 * SR)] = 0

# ---------- 71.7 .. 75.95: low rumble + rising tone, cut at black ----------
dur = P['black'] - 71.6; tt = np.arange(int(dur * SR)) / SR
rum = lp(rng.standard_normal(len(tt)), 120) * 3 * (tt / dur)
tone = np.sin(2 * np.pi * (220 + 220 * (tt / dur) ** 2) * tt) * (tt / dur) ** 3 * 0.25
place(music, stereo(rum + tone), 71.6, 0.30)
heartbeat(71.8, P['black'] - 0.2, 96, 150, 0.36)
cb = int(P['black'] * SR); music[cb:] = 0

# ---------- final single note (the "last note") ----------
x = ks(mtof(45), 3.0, bright=0.8, decay=0.9985, seed=999)
x = np.tanh(2.5 * lp(x, 3000)) * 0.9
fin = np.zeros((int(3.2 * SR), 2)); fin[:len(x)] += stereo(x)
fin = verb(fin, 0.45, 3.0)
place(music, fin, P['lastNote'], 0.55)

# ---------- ducking under the voices ----------
vo = np.zeros(N)
for l in P['lines']:
    a, sr = sf.read(f"assets/voice/final/{l['id']}.wav")
    if a.ndim > 1: a = a.mean(1)
    place(vo, np.abs(a), l['start'])
envv = lp(vo, 4) ; envv = envv / (envv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(envv * 4, 0, 1)
music *= duck[:, None]

# ---------- ambience ----------
def birds(t0, t1, gain):
    t = t0; r = np.random.default_rng(3)
    while t < t1:
        n = int(0.09 * SR); tt = np.arange(n) / SR
        f0 = 2800 + r.uniform(0, 1800)
        ch = np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 18 * tt)) * tt) * np.sin(np.pi * tt / tt[-1]) ** 2
        for rep in range(r.integers(1, 4)): place(amb, stereo(ch, r.uniform(-0.8, 0.8)), t + rep * 0.12, gain)
        t += r.uniform(0.6, 2.2)
def town(t0, t1, gain):
    n = int((t1 - t0) * SR)
    x = lp(rng.standard_normal(n), 700) * 0.6 + bp(rng.standard_normal(n), 300, 1200) * 0.3
    a = int(0.5 * SR); x[:a] *= np.linspace(0, 1, a); x[-a:] *= np.linspace(1, 0, a)
    place(amb, np.stack([x, np.roll(x, 2000)], 1), t0, gain)
town(0, 21.4, 0.05); birds(0.3, 21.0, 0.05)
town(21.4, 32.2, 0.025)                 # inside the shop
town(32.2, 41.6, 0.035); birds(32.4, 41.4, 0.035)
# night: wind + crickets
n = int((67.55 - 41.6) * SR); tt = np.arange(n) / SR
wind = lp(rng.standard_normal(n), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt)) * 1.8
cr = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 28 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt) > 0)
a = int(0.6 * SR); wind[:a] *= np.linspace(0, 1, a)
place(amb, stereo(wind * 0.05 + cr * 0.010, 0), 41.6)
ce = int(67.55 * SR); amb[ce:] *= 0.0
tt = np.arange(int((P['black'] - 67.55) * SR)) / SR
hum = np.sin(2 * np.pi * 60 * tt) * 0.004 + lp(rng.standard_normal(len(tt)), 200) * 0.01
place(amb, stereo(hum), 67.55)

# ---------- one-shot SFX (written separately, placed in HyperFrames) ----------
def save(name, x):
    x = np.asarray(x); x = x / max(1.0, np.abs(x).max() / 0.95)
    sf.write(f'assets/sfx/{name}.wav', x, SR)
def footsteps(count, interval, gain=1.0, seed=5):
    r = np.random.default_rng(seed); out = np.zeros(int((count * interval + 0.5) * SR))
    for k in range(count):
        n = int(0.12 * SR); tt = np.arange(n) / SR
        st = lp(r.standard_normal(n), 900) * np.exp(-tt * 40) + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 50) * 0.6
        place(out, st * (0.8 + 0.2 * r.random()), k * interval)
    return out * gain
save('passos_dia', footsteps(9, 0.32, 0.8))
save('passos_noite', footsteps(16, 0.42, 1.0, 6))
# shop door bell
tt = np.arange(int(1.6 * SR)) / SR
bell = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in ((2093, 3), (2637, 4), (3136, 5)))
bell2 = np.concatenate([np.zeros(int(0.09 * SR)), bell])[: len(bell)]
save('sino_porta', (bell + 0.7 * bell2) * 0.3)
# door creak: friction = band-passed noise modulated by a slow irregular pitch sweep
n = int(1.9 * SR); tt = np.arange(n) / SR
f = 220 + 160 * np.sin(2 * np.pi * 0.6 * tt) + 40 * np.sin(2 * np.pi * 7 * tt)
ph = np.cumsum(f) / SR
cre = np.sign(np.sin(2 * np.pi * ph)) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * tt)) * np.sin(np.pi * tt / tt[-1])
cre = bp(cre, 300, 2200) + 0.2 * lp(rng.standard_normal(n), 200)
save('porta_rangendo', cre * 0.6)
# radio static burst (+ tuning sweep)
n = int(5.6 * SR); tt = np.arange(n) / SR
st = bp(rng.standard_normal(n), 800, 6000) * (0.55 + 0.45 * np.sin(2 * np.pi * 1.3 * tt) ** 2)
sweep = np.sin(2 * np.pi * np.cumsum(900 + 700 * np.sin(2 * np.pi * 0.7 * tt)) / SR) * np.exp(-tt * 1.5) * 0.3
crack = (rng.random(n) > 0.9993) * rng.uniform(-1, 1, n)
e = np.ones(n); e[: int(0.6 * SR)] = 1.0; e[int(0.6 * SR):] = 0.35
save('chiado_radio', (st * 0.35 + sweep + crack * 0.8) * e)
# tape machine: button click + motor whirr + hiss
n = int(0.5 * SR); tt = np.arange(n) / SR
clk = hp(rng.standard_normal(n), 2000) * np.exp(-tt * 120) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 60) * 0.5
save('clique_gravador', clk)
n = int(12.0 * SR); tt = np.arange(n) / SR
motor = lp(rng.standard_normal(n), 300) * 0.4 + np.sin(2 * np.pi * 50 * tt) * 0.05 + hp(rng.standard_normal(n), 5000) * 0.08
motor[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
save('fita_rodando', motor)
# electrical buzz of the old lamp
n = int(14 * SR); tt = np.arange(n) / SR
save('zumbido_lampada', (np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.08 + np.sin(2 * np.pi * 240 * tt) * 0.05) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * tt)))
# many guitars raised at once: cloth + strings resonating
n = int(1.6 * SR); tt = np.arange(n) / SR
cloth = bp(rng.standard_normal(n), 500, 3000) * np.sin(np.pi * np.clip(tt / 0.7, 0, 1)) ** 2
reso = np.zeros(n)
for i, m in enumerate((40, 45, 50, 55, 59, 64)):
    x = ks(mtof(m), 1.6, 0.3, 0.998, seed=700 + i)[:n]
    reso[: len(x)] += x * 0.08
thump = np.sin(2 * np.pi * 45 * tt) * np.exp(-np.clip(tt - 0.6, 0, None) * 10) * (tt > 0.6)
save('guitarras_levantando', cloth * 0.5 + reso * (tt > 0.55) + thump * 0.7)

# ---------- write beds ----------
def norm_save(path, x, peak=0.89):
    m = np.abs(x).max()
    if m > peak: x = x * (peak / m)
    sf.write(path, x[: int(TOTAL * SR)], SR)
import os
os.makedirs('assets/music', exist_ok=True)
norm_save('assets/music/trilha.wav', music)
norm_save('assets/music/ambiente.wav', amb, 0.6)
print('ok', TOTAL, 'music peak', float(np.abs(music).max()), 'amb peak', float(np.abs(amb).max()))
