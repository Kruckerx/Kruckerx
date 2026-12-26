"""Episódio "Reprovada Dezessete Vezes": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/nair."""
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
_B = [0, s_('n05') - .6, s_('n09') - .6, s_('n11') - .9, s_('n13') - .9, TOTAL]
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
HL = {'nair', 'reprovou', 'reprovada', 'dezessete', 'vezes', 'propósito', 'examinador', 'quinta', 'cinto', 'bala', 'derrubava', 'cone', 'mesmo', 'feliz', 'décima', 'bolo', 'segunda', 'cachecol', 'ré', 'olhando', 'pena', 'volto', 'ladeira', 'freio', 'não', 'segura', 'reduziu', 'cachorro', 'bicicleta', 'casamento', 'rodou', 'parou', 'vaga', 'dois', 'caminhões', 'inteiro', 'quem', 'caminhão', 'trinta', 'oito', 'brasil', 'marido', 'morreu', 'vendeu', 'banco', 'vazio', 'obrigado', 'lado', 'passar', 'quinta', 'aprovada', 'despedida', 'contrato', 'instrutora', 'procurada', 'fila', 'ninguém', 'aluno'}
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
    ('sfx-cone', 'chute.wav', W_('n01', 'reprovou') - .08, .35, .6, 13), ('sfx-carimbo', 'tapa.wav', W_('n01', 'reprovou') + .25, .35, .6, 14), ('sfx-pisca', 'pop.wav', W_('n01', 'propósito'), .35, .35, 13), ('sfx-cinto', 'clique.wav', W_('n02', 'botava') + .2, .12, .6, 13), ('sfx-bala', 'papel.wav', W_('n02', 'dava'), .5, .35, 13), ('sfx-cone2', 'chute.wav', W_('n02', 'cone') - .12, .35, .6, 13),
    ('sfx-bolo', 'pop.wav', W_('n04', 'trouxe'), .35, .4, 13), ('sfx-cach', 'pulo.wav', W_('n04', 'cachecol') - .3, .6, .25, 13), ('sfx-cone3', 'chute.wav', W_('n04', 'ré') - .12, .35, .6, 13), ('sfx-pe', 'madeira.wav', W_('n05', 'pisei'), .5, .5, 13), ('sfx-pe2', 'clique.wav', W_('n05', 'não') - .1, .12, .6, 13), ('sfx-pe3', 'clique.wav', W_('n05', 'não') + .15, .12, .6, 13), ('sfx-pe4', 'clique.wav', W_('n05', 'não') + .4, .12, .6, 13),
    ('sfx-buz', 'buzina.wav', W_('n07', 'desviou') - .1, .5, .3, 14), ('sfx-au', 'latido.wav', W_('n07', 'cachorro') + .1, .6, .45, 13), ('sfx-trim', 'campainha.wav', W_('n07', 'bicicleta') + .1, 1.0, .22, 15), ('sfx-uh', 'ooh.wav', W_('n07', 'casamento') + .1, 1.4, .4, 13), ('sfx-pneu', 'pneu.wav', W_('n07', 'puxou'), .8, .4, 14), ('sfx-pneu2', 'pneu.wav', W_('n07', 'carro'), .8, .45, 15), ('sfx-pneu3', 'pneu.wav', W_('n07', 'rodou') + .1, .8, .4, 14), ('sfx-para', 'chave.wav', W_('n07', 'parou') + .05, .4, .5, 13), ('sfx-int', 'ding.wav', W_('n08', 'inteiro') + .3, .8, .3, 13),
    ('sfx-escr', 'caneta.wav', W_('n11', 'escrevi') - .4, 1.0, .4, 13), ('sfx-carimbo2', 'tapa.wav', W_('n11', 'aprovada') + .1, .35, .6, 14), ('sfx-vira', 'papel.wav', W_('n12', 'virei') - .05, .6, .5, 13), ('sfx-contr', 'brilho.wav', W_('n12', 'contrato'), 1.8, .32, 15), ('sfx-cone4', 'chute.wav', W_('n14', 'cone') - .12, .35, .6, 13), ('sfx-ri', 'risada.wav', e_('a01') + .1, 2.2, .22, 14), ('sfx-fim', 'chute.wav', BLACK + .75, .35, .4, 13),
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
    <!-- REPROVADA DEZESSETE VEZES -->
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
