# Linha do tempo do episódio: posiciona cada fala e estima tempos de palavra (energia). Rodar de episodes/ligacao.
import json, re, numpy as np, soundfile as sf
lines = {l['id']: l for l in json.load(open('tools/voice_lines.json'))}
seq = [('b01', 1.0), ('b02', .8), ('a01', 1.4), ('b03', .5), ('a02', .4), ('b04', 1.0), ('b05', .8), ('b06', .7), ('b07', 1.2), ('l01', 2.2), ('l02', 1.0), ('l03', .7), ('a03', 1.6), ('b08', .7), ('b09', 1.6), ('b10', 1.0)]
       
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
    tv = sum(e - s for s, e in segs)
    def v2t(v):
        for s, e in segs:
            if v <= e - s: return s + v
            v -= e - s
        return segs[-1][1]
    out = []; acc = 0; tot = sum(W)
    for w, k in zip(toks, W):
        v0 = acc / tot * tv; acc += k; v1 = acc / tot * tv
        t0 = v2t(v0 + 1e-4); t1 = v2t(v1 - 1e-4)
        out.append({'w': w, 's': round(t0, 3), 'e': round(max(t1, t0 + 0.08), 3)})
    return out
t = 0; plan = []
for i, (lid, gap) in enumerate(seq):
    p = f'assets/voice/{lid}.wav'; a, sr = sf.read(p); dur = len(a) / sr
    start = gap if i == 0 else t + gap
    ws = words_for(p, lines[lid]['text'])
    plan.append({'id': lid, 'start': round(start, 3), 'dur': round(dur, 3), 'end': round(start + dur, 3), 'text': lines[lid]['text'],
                 'words': [{'w': w['w'], 's': round(start + w['s'], 3), 'e': round(start + w['e'], 3)} for w in ws]})
    t = start + dur
out = {'lines': plan, 'black': round(t + 1.5, 2), 'total': round(t + 4.2, 2)}
json.dump(out, open('tools/plan.json', 'w'), ensure_ascii=False, indent=1)
open('assets/timing.js', 'w').write('window.TIMING = ' + json.dumps(out, ensure_ascii=False) + ';\n')
for l in plan: print(l['id'], l['start'], l['end'], ' | ', ' '.join(f"{w['w']}@{w['s']}" for w in l['words']))
print('black', out['black'], 'total', out['total'])
