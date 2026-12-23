# Linha do tempo do episódio: posiciona cada fala e estima tempos de palavra (energia). Rodar de episodes/taxi.
import json, re, numpy as np, soundfile as sf
lines = {l['id']: l for l in json.load(open('tools/voice_lines.json'))}
seq = [('n01', 0.4), ('n02', 0.85), ('c01', 0.5), ('n03', 0.85), ('z01', 0.6), ('n04', 0.95), ('n05', 0.85), ('z02', 0.4), ('n06', 1.02), ('n07', 0.85), ('n08', 0.9), ('n09', 1.0), ('z03', 0.6), ('n10', 0.95), ('c02', 0.6), ('n11', 0.8), ('n12', 1.25), ('n13', 1.2), ('n14', 1.02), ('c03', 0.85), ('c04', 1.1), ('c05', 1.19), ('n15', 0.85), ('c06', 0.68), ('n16', 1.5), ('n17', 0.94)]
       
def words_for(path, text):
    a, sr = sf.read(path)
    if a.ndim > 1: a = a.mean(1)
    hop = int(sr * 0.01)
    env = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    thr = max(env.max() * 0.06, 1e-4); voiced = env > thr
    segs, cur, sil = [], None, 0
    for i, v in enumerate(voiced):
        if v:
            if cur is None: cur = [i, i]
            cur[1] = i; sil = 0
        else:
            sil += 1
            if cur and sil >= 12: segs.append(cur); cur = None
    if cur: segs.append(cur)
    segs = [(s * 0.01, (e + 1) * 0.01) for s, e in segs]
    toks = text.split()
    def weight(w):
        w = re.sub(r'[^\wáéíóúâêôãõàç]', '', w.lower()); return 0.6 + len(re.findall(r'[aeiouáéíóúâêôãõà]', w)) * 1.0 + len(w) * 0.12
    W = [weight(w) + (0.8 if re.search(r'[,.?!:;]$', w) else 0) for w in toks]
    tot = sum(W); tv = sum(e - s for s, e in segs)
    ph, cur = [], []
    for i, w in enumerate(toks):
        cur.append(i)
        if re.search(r'[,.?!:;]$', w) or i == len(toks) - 1: ph.append(cur); cur = []
    # programação dinâmica: casa grupos de trechos com grupos de frases (1 trecho = n frases, ou n trechos = 1 frase)
    ex = [sum(W[i] for i in p) / tot * tv for p in ph]; n, m = len(ph), len(segs); INF = 1e9
    D = [[INF] * (n + 1) for _ in range(m + 1)]; B = {}; D[0][0] = 0
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            for a, b in [(1, k) for k in range(1, j + 1)] + [(k, 1) for k in range(2, i + 1)]:
                if a > i or b > j or D[i - a][j - b] >= INF: continue
                e = sum(ex[j - b:j]); d = sum(y - x for x, y in segs[i - a:i])
                c = D[i - a][j - b] + (d - e) ** 2 / (e + .2) + .08 * (b - 1) + .12 * (a - 1)
                if c < D[i][j]: D[i][j] = c; B[i, j] = (a, b)
    groups = []; i, j = m, n
    while i: a, b = B[i, j]; groups.append((segs[i - a:i], ph[j - b:j])); i -= a; j -= b
    out = []
    for sg, ps in groups[::-1]:
        ids = [k for p in ps for k in p]; tw = sum(W[k] for k in ids); acc = 0; d = sum(y - x for x, y in sg)
        def at(v):
            for x, y in sg:
                if v <= y - x: return x + v
                v -= y - x
            return sg[-1][1]
        for k in ids:
            t0 = at(acc / tw * d + 1e-3); acc += W[k]; t1 = at(acc / tw * d - 1e-3)
            out.append({'w': toks[k], 's': round(t0, 3), 'e': round(max(t1, t0 + .08), 3)})
    return out
t = 0; plan = []
for i, (lid, gap) in enumerate(seq):
    p = f'assets/voice/{lid}.wav'; a, sr = sf.read(p); dur = len(a) / sr
    start = gap if i == 0 else t + gap
    ws = words_for(p, lines[lid]['text'])
    plan.append({'id': lid, 'start': round(start, 3), 'dur': round(dur, 3), 'end': round(start + dur, 3), 'text': lines[lid]['text'],
                 'words': [{'w': w['w'], 's': round(start + w['s'], 3), 'e': round(start + w['e'], 3)} for w in ws]})
    t = start + dur
out = {'lines': plan, 'black': round(t + 3.0, 2), 'total': round(t + 5.4, 2)}
json.dump(out, open('tools/plan.json', 'w'), ensure_ascii=False, indent=1)
open('assets/timing.js', 'w').write('window.TIMING = ' + json.dumps(out, ensure_ascii=False) + ';\n')
for l in plan: print(l['id'], l['start'], l['end'], ' | ', ' '.join(f"{w['w']}@{w['s']}" for w in l['words']))
print('black', out['black'], 'total', out['total'])
