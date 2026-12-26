# Alinha os trechos de fala de uma gravação com as frases do roteiro (programação dinâmica por sílabas) e sugere CUTS. Uso: python3 tools/align.py take
import sys, re; sys.path.insert(0, 'tools')
import soundfile as sf, numpy as np
from tts import TAKES
def align(k):
    a, sr = sf.read(f'voice/takes/{k}.wav'); a = a if a.ndim == 1 else a.mean(1); h = int(sr * .01); e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)]); out = []
    for i in np.where(e > max(.012, e.max() * .04))[0]:
        if out and i - out[-1][1] <= 22: out[-1][1] = i
        else: out.append([i, i])
    S = [(s * .01, x * .01) for s, x in out if x - s >= 4]; ph = [(p, q.strip()) for p, t in enumerate(TAKES[k][2].split('\n\n')) for q in re.findall(r'[^,.?:!]+[,.?:!]', t)]
    syl = lambda t: len(re.findall(r'[aeiouáéíóúâêôãõà]+', t.lower())) + .8
    W = [syl(q) for _, q in ph]; r = sum(y - x for x, y in S) / sum(W); n, m = len(ph), len(S); D = [[1e9] * (n + 1) for _ in range(m + 1)]; B = {}; D[0][0] = 0
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            for x, y in [(1, q) for q in range(1, min(j, 6) + 1)] + [(q, 1) for q in range(2, min(i, 4) + 1)]:
                if D[i - x][j - y] >= 1e9: continue
                ex = sum(W[j - y:j]) * r; d = sum(v - u for u, v in S[i - x:i]); gap = S[i - x][0] - S[i - x - 1][1] if i - x else 0; nw = j - y > 0 and ph[j - y][0] != ph[j - y - 1][0]
                c = D[i - x][j - y] + (d - ex) ** 2 / (ex + .15) + .15 * (x - 1) + .05 * (y - 1) + 5 * sum(ph[q][0] != ph[q - 1][0] for q in range(j - y + 1, j)) + .25 * sum(ph[q][1][-1] in '.?:' for q in range(j - y, j - 1)) + (max(0, .75 - gap) * 1.2 if nw else 0)
                if c < D[i][j]: D[i][j] = c; B[i, j] = (x, y)
    g = []; i, j = m, n
    while i: x, y = B[i, j]; g.append((S[i - x][0], S[i - 1][1], ph[j - y][0], ' '.join(q for _, q in ph[j - y:j]))); i -= x; j -= y
    return g[::-1]
if __name__ == '__main__':
    g = align(sys.argv[1])
    for z in g: print(f'{z[0]:.2f}-{z[1]:.2f} {z[2] + 1:02d} {z[3]}')
    print('CUTS', [round((p[1] + q[0]) / 2, 2) for p, q in zip(g, g[1:]) if p[2] != q[2]])
