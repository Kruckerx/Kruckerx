# Places every voice line on the film timeline and estimates word timings (energy-based).
import json, re, numpy as np, soundfile as sf
lines = {l['id']: l for l in json.load(open('tools/script_lines.json'))}
seq = [('n01', 0.30), ('n02', .15), ('n03', .15), ('n04', .55), ('n05', .15), ('m01', .2), ('n06', .45), ('n07', .12),
       ('n08', 4.0), ('n09', .18), ('n10', .18), ('n11', 1.6), ('n12', .15), ('r01', .8), ('n13', .6), ('r02', .2),
       ('n14', .7), ('n15', .9), ('n16', 1.5)]

def words_for(path, text):
    a, sr = sf.read(path)
    if a.ndim > 1: a = a.mean(1)
    hop = int(sr * 0.01)
    env = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    thr = max(env.max() * 0.06, 1e-4)
    voiced = env > thr
    # segments of voice separated by >= 120 ms of silence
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
    # map cumulative word weight onto voiced time only (silent gaps are skipped);
    # a punctuation pause adds extra weight so phrase ends tend to land on gaps
    W = [weight(w) + (0.8 if re.search(r'[,.?!:;]$', w) else 0) for w in toks]
    total_voiced = sum(e - s for s, e in segs)
    def voiced_to_time(v):
        for s, e in segs:
            if v <= e - s: return s + v
            v -= e - s
        return segs[-1][1]
    out = []; acc = 0; tot = sum(W)
    for w, k in zip(toks, W):
        v0 = acc / tot * total_voiced; acc += k; v1 = acc / tot * total_voiced
        t0 = voiced_to_time(v0 + 1e-4); t1 = voiced_to_time(v1 - 1e-4)
        out.append({'w': w, 's': round(t0, 3), 'e': round(max(t1, t0 + 0.08), 3)})
    return out

t = 0; plan = []
for i, (lid, gap) in enumerate(seq):
    p = f'assets/voice/final/{lid}.wav'
    a, sr = sf.read(p); dur = len(a) / sr
    start = gap if i == 0 else t + gap
    ws = words_for(p, lines[lid]['text'])
    plan.append({'id': lid, 'start': round(start, 3), 'dur': round(dur, 3), 'end': round(start + dur, 3), 'text': lines[lid]['text'],
                 'words': [{'w': w['w'], 's': round(start + w['s'], 3), 'e': round(start + w['e'], 3)} for w in ws]})
    t = start + dur
END_VO = t
plan_out = {'lines': plan, 'black': round(END_VO + 0.25, 2), 'lastNote': round(END_VO + 0.4, 2), 'total': round(END_VO + 2.6, 2)}
json.dump(plan_out, open('tools/plan.json', 'w'), ensure_ascii=False, indent=1)
open('assets/timing.js', 'w').write('window.TIMING = ' + json.dumps(plan_out, ensure_ascii=False) + ';\n')
for l in plan: print(l['id'], l['start'], l['end'], ' | ', ' '.join(f"{w['w']}@{w['s']}" for w in l['words'][:6]))
print('black', plan_out['black'], 'total', plan_out['total'])
