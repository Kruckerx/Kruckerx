"""Episódio "O Vizinho que Aplaudia": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/violino."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('c1', 0.0, 26.6), ('c2', 26.6, 18.0), ('c3', 44.6, 21.6), ('c4', 66.2, 38.0), ('c5', 104.2, TOTAL - 104.2)]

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
HL = {"violino","mal","aplaudia","nove","ouvido","fugia","natação","senhor","levantava","palma","pé","teatro","parei","acertei","nada","luz","obrigada","surdo","aplaudindo","nota","errar","novo","chorei","ideia","balão","toquei","sentiu","música","municipal","ninguém","silêncio","mãos","surdos","ele","quarenta"}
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
    cls = 'cap fala' if c['line'] in ('n09', 'n12') else 'cap'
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
PALM = [(3.6 + i * .285, .28) for i in range(12)] + [(23.75 + i * .285, .3) for i in range(10)] + [(26.65 + i * .285, .24) for i in range(8)] + [(30.25 + i * .285, .24) for i in range(11)]
STEPS = [('passo.wav', 42.5 + i * .22, .4) for i in range(10)] + [(f'palma{i % 3}.wav', t, v) for i, (t, v) in enumerate(PALM)]
SFX = [
    ('sfx-patas1', 'patas.wav', 11.3, .9, .45, 13), ('sfx-patas2', 'patas.wav', 12.2, .85, .3, 13), ('sfx-ganido', 'ganido.wav', 11.32, .35, .28, 14), ('sfx-nado', 'pop.wav', 15.3, .35, .5, 13), ('sfx-levanta', 'pop.wav', 23.1, .35, .35, 13), ('sfx-acerto', 'brilho.wav', 42.05, 1.8, .22, 15),
    *[(f'sfx-toque{i}', 'toque.wav', t, .13, v, 13) for i, (t, v) in enumerate([(45.2, .6), (45.45, .6), (45.7, .65), (47.6, .85), (47.8, .85), (48.0, .85), (48.25, .9), (48.5, .9)])], ('sfx-botao', 'clique.wav', 50.95, .15, .8, 13), ('sfx-pisca', 'pisca.wav', 52.35, 1.6, .12, 14), ('sfx-porta', 'porta.wav', 54.0, .9, .5, 13),
    ('sfx-lapis1', 'lapis.wav', 60.8, 1.25, .28, 13), ('sfx-lapis2', 'lapis.wav', 62.2, 1.4, .34, 14), ('sfx-lapis3', 'lapis.wav', 64.35, 1.1, .34, 14), ('sfx-lapis4', 'lapis.wav', 74.0, 1.15, .28, 13), ('sfx-lapis5', 'lapis.wav', 75.2, 1.1, .28, 14), ('sfx-lapis6', 'lapis.wav', 78.5, 1.4, .28, 13), ('sfx-lapis7', 'lapis.wav', 80.5, 1.2, .28, 14),
    ('sfx-ideia', 'ideia.wav', 86.45, .8, .35, 14), ('sfx-sopro', 'sopro.wav', 87.5, 1.2, .4, 13), ('sfx-borracha', 'borracha.wav', 88.75, .35, .3, 14), ('sfx-fim', 'brilho.wav', BLACK + .1, 1.8, .3, 15),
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
    <!-- O VIZINHO QUE APLAUDIA -->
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
