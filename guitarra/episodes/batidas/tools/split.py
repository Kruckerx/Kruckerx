# Corta os blocos de narração em falas, encurta pausas internas longas e trata o áudio. Rodar de episodes/batidas.
import json, subprocess, numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from tts import T1, T2, T3
C = [('n01', 'l_sul_b1', 0, 10.9, T1[0]), ('n02', 'l_sul_b1', 10.9, 20.5, T1[1]), ('n03', 'l_sul_b1', 20.5, 29.2, T1[2]), ('n04', 'l_sul_b1', 29.2, 99, T1[3]),
 ('p01', 'porteiro', 0, 99, 'Moça... nesse apartamento não mora ninguém, não.'),
 ('n05', 'l_sul_b2', 0, 10.25, T2[0]), ('n06', 'l_sul_b2', 10.25, 23.05, T2[1]), ('n07', 'l_sul_b2', 23.05, 99, T2[2]),
 ('n08', 'l_sul_b3', 0, 15.2, T3[0]), ('n09', 'l_sul_b3', 15.2, 23.9, T3[1]), ('k01', 'l_theo', 0, None, 'Você não respondeu. Aí eu chamei todo mundo.'),
 ('n10', 'l_sul_n10', 0, 99, T3[2]), ('k02', 'l_theo2', 0, 99, 'Três batidas é pra perguntar: tem alguém aí?'),
 ('n11', 'l_sul_b3', 36.15, 40.95, 'E duas batidas, eu descobri, quer dizer: tô aqui.'), ('n12', 'l_sul_b3', 40.95, 99, T3[3].split('tô aqui. ')[1])]
# o 'toc, toc, toc' lido pela voz soava 'toque': fica mudo (entre as frases) e entram as batidas de verdade
MUTE = {'n03': (3.30, 6.15)}
MAXP = {'n05': .5, 'n07': .5, 'n06': .7}
def segs(a, sr, pause, th=.012):
    h = int(sr * .01); e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]); out = []
    for i in np.where(e > max(th * 1.0, e.max() * .04))[0]:
        if out and i - out[-1][1] <= pause * 100: out[-1][1] = i
        else: out.append([i, i])
    return [(max(0, s * .01 - .04), e * .01 + .1) for s, e in out]
def run(c):
    lid, f, a0, a1, tx = c; a, sr = sf.read(f'voice/takes/{f}.wav'); a = a if a.ndim == 1 else a.mean(1)
    if f == 'l_theo':
        s = segs(a, sr, .2); g = max(range(1, len(s)), key=lambda i: s[i][0] - s[i - 1][1]); m = (s[g][0] + s[g - 1][1]) / 2; a0 = m if a0 is None else a0; a1 = m if a1 is None else a1
    a = a[int(a0 * sr):int(min(a1, len(a) / sr) * sr)]; s = segs(a, sr, .25); cap = MAXP.get(lid, .75); out = []
    for i, (x, y) in enumerate(s):
        p = a[int(x * sr):int(y * sr)].copy(); n = int(.012 * sr); p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
        if i: out.append(np.zeros(int(min(cap, max(0, x - s[i - 1][1])) * sr)))
        out.append(p)
    sf.write(f'voice/{lid}.wav', np.concatenate(out), sr)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', f'voice/{lid}.wav', '-af', 'aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000', '-ac', '1', f'assets/voice/{lid}.wav'], check=True)
    if lid in MUTE:
        b, r = sf.read(f'assets/voice/{lid}.wav'); m0, m1 = (int(v * r) for v in MUTE[lid]); b[m0:m1] = 0; sf.write(f'assets/voice/{lid}.wav', b, r)
    return lid, round(len(np.concatenate(out)) / sr, 2)
with ThreadPoolExecutor(4) as ex: print(list(ex.map(run, C)))
json.dump([{'id': c[0], 'take': c[1], 'text': c[4]} for c in C], open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
