"""Episódio "A Janela no Muro": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/muro."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
LN = {l['id']: l for l in T['lines']}
def s_(k): return LN[k]['start']
def e_(k): return LN[k]['end']
def w_(k, i): return LN[k]['words'][i]['s']
def W_(k, q, n=0):
    """início da n-ésima palavra que começa com q"""
    import re
    return [w['s'] for l in T['lines'] if l['id'] == k for w in l['words'] if re.sub(r'[^\wÀ-ÿ-]', '', w['w'].lower()).startswith(q)][n]
_B = [0, s_('n06') - .6, s_('n10') - .7, s_('n14') - .8, s_('n17') - .8, TOTAL]
SCENES = [(f'c{i + 1}', round(_B[i], 2), round(round(_B[i + 1], 2) - round(_B[i], 2), 2)) for i in range(5)]

# ---------- scene sub-compositions ----------
for sid, t0, dur in SCENES:
    open(f'compositions/{sid}.html', 'w').write(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #000; }}
    #{sid}-svg {{ position: absolute; inset: 0; width: 100%; height: 100%; }}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920">
    <svg id="{sid}-svg" viewBox="0 0 1080 1920" data-layout-ignore></svg>
  </div>
  <script>
    (function () {{
      const svg = document.getElementById('{sid}-svg');
      const frame = window.Scenes.{sid}.build(svg);
      const tl = gsap.timeline({{ paused: true }});
      const clock = {{ t: 0 }};
      tl.to(clock, {{ t: {dur:.3f}, duration: {dur:.3f}, ease: 'none', onUpdate: () => frame(clock.t) }}, 0);
      frame(0);
      window.__timelines['{sid}'] = tl;
    }})();
  </script>
</template>
''')

# ---------- captions ----------
HL = {'noite', 'desenhava', 'janela', 'muro', 'manhã', 'apagava', 'branco', 'limpo', 'visita', 'mar', 'tinta', 'baleia', 'terceira', 'chapéu', 'ri', 'quarta', 'luz', 'mangueira', 'meia-noite', 'menina', 'nove', 'balde', 'lanterna', 'gritei', 'peguei', 'pra', 'cima', 'única', 'irmão', 'vê', 'hospital', 'terceiro', 'andar', 'vidro', 'menino', 'quatro', 'meses', 'cama', 'céu', 'só', 'rolo', 'apagando', 'pincel', 'gosta', 'foguete', 'circo', 'dinossauro', 'mal', 'papel', 'adorei', 'galinha', 'cirurgia', 'porta', 'sair', 'bate', 'semana', 'ninguém', 'duas', 'três', 'domingo', 'toc', 'ele', 'pintada', 'martelo', 'serrote', 'abriu', 'dentro', 'pedacinho', 'nunca', 'tranquei', 'correndo', 'ver'}
def key(w): return re.sub(r'[^\wÀ-ÿ]', '', w.lower())
def hlkey(w): return w.lower()
chunks = []
for ln in T['lines']:
    words = [dict(w) for w in ln['words']]
    cur = []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        brk = nxt is None or len(cur) >= 3 or sum(len(x['w']) + 1 for x in cur) >= 17 or re.search(r'[,.?!:…]$', w['w']) or (nxt and nxt['s'] - w['e'] > 0.3)
        FUNC = {'e', 'de', 'da', 'do', 'a', 'o', 'em', 'que', 'na', 'uma', 'um', 'para', 'pela', 'era', 'ele', 'mais', 'vai', 'havia', 'às', 'os', 'das', 'dos', 'do', 'nas', 'no', 'essa', 'aquela', 'seu', 'quem', 'minha', 'sobre'}
        if brk and nxt and len(cur) < 4 and sum(len(x['w']) + 1 for x in cur) < 14 and key(w['w']) in FUNC and not re.search(r'[,.?!:…]$', w['w']):
            brk = False
        if brk and len(cur) == 1 and nxt and len(key(w['w'])) <= 2:
            brk = False  # never leave a lone short word
        if brk and nxt and len(cur) > 1 and key(w['w']) in FUNC and not re.search(r'[,.?!:…]$', w['w']):
            chunks.append({'line': ln['id'], 'words': cur[:-1]}); cur = [w]; continue  # carry a dangling function word forward
        if brk:
            chunks.append({'line': ln['id'], 'words': cur}); cur = []
# long chunks: split before a function word ("Ninguém sabe | o motivo.")
FUNC2 = {'o', 'a', 'de', 'da', 'do', 'um', 'uma', 'os', 'as'}
out = []
for c in chunks:
    ws = c['words']
    if sum(len(x['w']) + 1 for x in ws) >= 20 and len(ws) >= 3:
        cut = next((i for i in range(len(ws) - 1, 0, -1) if key(ws[i]['w']) in FUNC2), None)
        if cut: out += [{'line': c['line'], 'words': ws[:cut]}, {'line': c['line'], 'words': ws[cut:]}]; continue
    out.append(c)
chunks = out
for c in chunks: c['s'] = c['words'][0]['s'] - 0.04
for i, c in enumerate(chunks):
    nxt = chunks[i + 1]['s'] - 0.04 if i + 1 < len(chunks) else BLACK
    c['end'] = min(nxt, max(min(c['words'][-1]['e'] + 0.6, BLACK - 0.8), c['words'][-1]['s'] + 0.26))
cap_html, cap_js = [], []
for i, c in enumerate(chunks):
    cls = 'cap fala' if c['line'][0] != 'n' else 'cap'
    spans = []
    for j, w in enumerate(c['words']):
        wid = f'w{i}_{j}'
        hl = ' hl' if hlkey(w['w']) in HL or key(w['w']) in {key(h) for h in HL} else ''
        spans.append(f'<span id="{wid}" class="wd{hl}">{html.escape(w["w"])}</span>')
        cap_js.append(f"tl.fromTo('#{wid}', {{ opacity: 0, y: 18, scale: {0.6 if hl else 0.88} }}, {{ opacity: 1, y: 0, scale: 1, duration: {0.2 if hl else 0.14}, ease: 'back.out({3 if hl else 2})' }}, {max(c['s'], min(w['s'], c['end'] - 0.24)):.3f});")
    cap_html.append(f'    <div id="c{i}" class="clip {cls}" data-start="{c["s"]:.3f}" data-duration="{c["end"] - c["s"]:.3f}" data-track-index="0">{" ".join(spans)}</div>')
open('compositions/legendas.html', 'w').write(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 130px; right: 210px; top: 1180px; text-align: center; font-family: 'Fredoka'; font-weight: 700; font-size: 66px; line-height: 1.1; color: #fff;
      -webkit-text-stroke: 15px #241510; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
    .cap .wd {{ display: inline-block; }}
    .cap .hl {{ color: #ffd23f; }}
    .cap.fala {{ color: #fff1d6; font-style: italic; }}
    .cap.fala .hl {{ color: #7fe0d6; }}
  </style>
  <div id="root" data-composition-id="legendas" data-width="1080" data-height="1920">
{chr(10).join(cap_html)}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      {(chr(10) + '      ').join(cap_js)}
      tl.set({{}}, {{}}, {TOTAL});
      window.__timelines['legendas'] = tl;
    }})();
  </script>
</template>
''')

# ---------- audio ----------
aud = []
for ln in T['lines']:
    aud.append(f'      <audio id="vo-{ln["id"]}" src="assets/voice/{ln["id"]}.wav" data-start="{ln["start"]:.3f}" data-duration="{ln["dur"]:.3f}" data-volume="1" data-track-index="10"></audio>')
aud.append(f'      <audio id="trilha" src="assets/music/trilha.wav" data-start="0" data-duration="{TOTAL}" data-volume="0.85" data-track-index="11"></audio>')
aud.append(f'      <audio id="ambiente" src="assets/music/ambiente.wav" data-start="0" data-duration="{TOTAL}" data-volume="1" data-track-index="12"></audio>')
STEPS = []
SFX = [
    ('sfx-des', 'pop.wav', W_('n01', 'desenhava') - .1, .35, .4, 13), ('sfx-rolo', 'rodo.wav', W_('n01', 'eu') - .3, 1.0, .35, 13), ('sfx-mar', 'pop.wav', s_('n03') - .3, .35, .35, 13), ('sfx-rolo2', 'rodo.wav', W_('n03', 'passei'), 1.0, .35, 13), ('sfx-bal', 'pop.wav', W_('n03', 'segunda') - .3, .35, .35, 13), ('sfx-cha', 'pop.wav', W_('n03', 'terceira') - .3, .35, .35, 13), ('sfx-rolo3', 'rodo.wav', W_('n04', 'passei'), 1.0, .35, 13), ('sfx-luz', 'clique.wav', W_('n05', 'luz'), .12, .7, 13),
    ('sfx-p1', 'passo.wav', s_('n06') + .3, .2, .4, 13), ('sfx-p2', 'passo.wav', s_('n06') + .85, .2, .4, 13), ('sfx-p3', 'passo.wav', s_('n06') + 1.4, .2, .4, 13), ('sfx-p4', 'passo.wav', s_('n06') + 1.95, .2, .4, 13), ('sfx-p5', 'passo.wav', s_('n06') + 2.5, .2, .4, 13), ('sfx-lant', 'clique.wav', W_('n06', 'lanterna'), .12, .7, 13), ('sfx-rolo4', 'rodo.wav', W_('n10', 'rolo') + .3, 1.0, .3, 13),
    ('sfx-larga', 'chute.wav', W_('n11', 'larguei') + .3, .35, .4, 13), ('sfx-d1', 'pop.wav', s_('n12') - .3, .35, .35, 13), ('sfx-d2', 'pop.wav', W_('n12', 'circo') - .2, .35, .35, 13), ('sfx-d3', 'pop.wav', W_('n12', 'dinossauro') - .2, .35, .35, 13), ('sfx-pap', 'papel.wav', W_('n12', 'papel'), .6, .4, 13), ('sfx-ri', 'risada.wav', e_('m01') - .1, 1.4, .16, 14), ('sfx-porta', 'pop.wav', W_('n13', 'porta') - 1, .35, .35, 13), ('sfx-escr', 'caneta.wav', W_('n13', 'escrevi'), 1.0, .35, 13),
    ('sfx-t1', 'madeira.wav', W_('n15', 'toc') - .05, .5, .75, 13), ('sfx-t2', 'madeira.wav', W_('n15', 'toc', 1) - .05, .5, .75, 14), ('sfx-t3', 'madeira.wav', W_('n15', 'toc', 2) - .05, .5, .75, 13), ('sfx-b1', 'madeira.wav', W_('n16', 'batendo'), .5, .5, 13), ('sfx-m1', 'madeira.wav', W_('n16', 'martelo') - .5, .5, .5, 13), ('sfx-m2', 'madeira.wav', W_('n16', 'martelo') + .1, .5, .5, 13), ('sfx-abre', 'chave.wav', W_('n16', 'abriu') - .5, .4, .5, 13), ('sfx-bri', 'brilho.wav', W_('n16', 'abriu') - .1, 1.8, .35, 15),
    ('sfx-n1', 'pop.wav', s_('n18') + .1, .35, .35, 13), ('sfx-c1', 'passo.wav', W_('n18', 'levanto') - .1, .2, .5, 13), ('sfx-c2', 'passo.wav', W_('n18', 'levanto') + .2, .2, .5, 13), ('sfx-c3', 'passo.wav', W_('n18', 'levanto') + .5, .2, .5, 13), ('sfx-c4', 'passo.wav', W_('n18', 'levanto') + .8, .2, .5, 13), ('sfx-cor', 'coracao.wav', e_('n18') + .3, 1.2, .3, 13), ('sfx-fim', 'pop.wav', BLACK + .2, .35, .3, 13),
] + [(f'passo-{i}', f, t, .3, v, 17 + i % 2) for i, (f, t, v) in enumerate(STEPS)]
SFX = [x if x[2] + x[3] <= TOTAL else (*x[:3], round(TOTAL - x[2], 2), *x[4:]) for x in SFX]
for sid, f, s, d, v, tr in SFX:
    fade = ''
    aud.append(f'      <audio id="{sid}" src="assets/sfx/{f}" data-start="{s:.2f}" data-duration="{d:.2f}" data-volume="{v}"{fade} data-track-index="{tr}"></audio>')

hosts = [f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{t0}" data-duration="{dur:.2f}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for sid, t0, dur in SCENES]
libs = ['lib/gsap.min.js', 'timing.js', 'cartoon.js', 'town.js', 'props.js', 'sets.js', 'rain.js', 'serra.js', 'cast.js', 'eplib.js'] + [f'scenes/c{i}.js' for i in range(1, 6)]
open('index.html', 'w').write(f'''<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
{chr(10).join(f'    <script src="assets/{l}"></script>' for l in libs)}
    <style>
      @font-face {{ font-family: 'Fredoka'; src: url('assets/fonts/fredoka-latin-700-normal.woff2') format('woff2'); font-weight: 700; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
    </style>
  </head>
  <body>
    <!-- A JANELA NO MURO -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join(hosts)}
      <div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="{TOTAL}" data-track-index="1" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 5"></div>
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines['main'] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print(len(chunks), 'caption chunks')
for c in chunks: print(f"{c['s']:6.2f}-{c['end']:6.2f}", ' '.join(w['w'] for w in c['words']))
