# Corta os blocos em falas: escolhe, entre as pausas do áudio, as fronteiras que melhor batem com o tamanho dos parágrafos; encurta pausas longas; trata o áudio.
import json, subprocess, itertools, sys, numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from tts import TAKES
from takes_map import ORDER, IDS, CAP, CUTS
def segs(a, sr, pause):
    h = int(sr * .01); e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]); out = []
    for i in np.where(e > max(.012, e.max() * .04))[0]:
        if out and i - out[-1][1] <= pause * 100: out[-1][1] = i
        else: out.append([i, i])
    return [(max(0, s * .01 - .04), e * .01 + .1) for s, e in out if e - s >= 4]
def cuts(a, sr, paras):
    s = segs(a, sr, .3); n, m = len(paras), len(s); W = [len(p) for p in paras]; voiced = sum(y - x for x, y in s); ex = [w / sum(W) * voiced for w in W]
    D = [[1e9] * (m + 1) for _ in range(n + 1)]; B = {}; D[0][0] = 0
    for i in range(1, n + 1):
        for j in range(i, m + 1):
            for q in range(i - 1, j):
                d = sum(y - x for x, y in s[q:j]); gap = s[q][0] - s[q - 1][1] if q else 0
                c = D[i - 1][q] + (d - ex[i - 1]) ** 2 / ex[i - 1] - (min(gap, 2) * 2.0 if q else 0)
                if c < D[i][j]: D[i][j] = c; B[i, j] = q
    out = []; j = m
    for i in range(n, 0, -1): q = B[i, j]; out.append((s[q][0], s[j - 1][1])); j = q
    return out[::-1]
def fixed(a, sr, k):
    s = segs(a, sr, .17); b = [0] + CUTS[k] + [1e9]
    return [(min(x for x, y in s if x >= p), max(y for x, y in s if y <= q)) for p, q in zip(b, b[1:])]
def run(k):
    a, sr = sf.read(f'voice/takes/{k}.wav'); a = a if a.ndim == 1 else a.mean(1); res = []
    for lid, tx, (x0, x1) in zip(IDS[k], TAKES[k][2].split('\n\n'), fixed(a, sr, k) if k in CUTS else cuts(a, sr, TAKES[k][2].split('\n\n'))):
        b = a[int(x0 * sr):int(x1 * sr)]; s = segs(b, sr, .25); out = []
        for i, (x, y) in enumerate(s):
            p = b[int(x * sr):int(y * sr)].copy(); n = int(.012 * sr); p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
            if i: out.append(np.zeros(int(min(CAP.get(lid, .6), max(0, x - s[i - 1][1])) * sr)))
            out.append(p)
        sf.write(f'voice/{lid}.wav', np.concatenate(out), sr)
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', f'voice/{lid}.wav', '-af', 'aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000', '-ac', '1', f'assets/voice/{lid}.wav'], check=True)
        res.append((lid, round(x0, 2), round(x1, 2), round(len(np.concatenate(out)) / sr, 2)))
    return res
with ThreadPoolExecutor(4) as ex: [print(r) for r in ex.map(run, IDS)]
TX = {lid: tx for k in IDS for lid, tx in zip(IDS[k], TAKES[k][2].split('\n\n'))}
json.dump([{'id': i, 'text': TX[i]} for i in ORDER], open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
