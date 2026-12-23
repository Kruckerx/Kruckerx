"""Episódio "O Cachorro que Roubava o Pé Esquerdo": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/cachorro."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('c1', 0.0, 21.66), ('c2', 21.66, 18.29), ('c3', 39.95, 35.51), ('c4', 75.46, 33.74), ('c5', 109.2, round(TOTAL - 109.2, 2))]
LN = {l['id']: l for l in T['lines']}
def s_(k): return LN[k]['start']
def e_(k): return LN[k]['end']
def w_(k, i): return LN[k]['words'][i]['s']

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
HL = {"cachorro","sapato","esquerdo","direito","chinelo","bota","salto","importado","ninguém","pé","armadilha","rede","sino","salsicha","frio","seguir","ponte","chuteira","barraquinho","senhor","perna","esquerda","descalço","devagar","pirata","filho","outros","trinta","engraxados","devolver","rua","nada","sobrou","porta","meia","quentinha","começar","olavo","sapateiro","oficina","placa","sapataria","sozinho","roubando","agora","nova","chegou"}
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
    ('sfx-pt1', 'patas.wav', .1, .9, .5, 13), ('sfx-pt2', 'patas.wav', 1.0, .9, .5, 13), ('sfx-lat1', 'latido.wav', 2.2, .6, .2, 14), ('sfx-puxa', 'pulo.wav', w_('n01', 10) + .1, .6, .4, 13),
    ('sfx-pt3', 'patas.wav', s_('n02') + .55, .9, .5, 13), ('sfx-pt4', 'patas.wav', w_('n02', 7) + .9, .9, .5, 13), ('sfx-pt5', 'patas.wav', w_('n02', 12) + .9, .9, .5, 13),
    *[(f'sfx-int{i}', 'pop.wav', s_('n03') - .35 + 1.4 + i * .18, .35, .3, 13 + i % 2) for i in range(3)],
    ('sfx-arma', 'papel.wav', w_('n04', 5) - .1, .6, .4, 13), ('sfx-sino', 'ding.wav', w_('n04', 7), 1.0, .3, 13), ('sfx-sals', 'pop.wav', w_('n04', 11), .35, .45, 13), ('sfx-nham', 'nham.wav', w_('n04', 15), .8, .5, 13), ('sfx-rede', 'rede.wav', w_('n04', 18) - .12, .7, .7, 14), ('sfx-pt6', 'patas.wav', w_('n04', 23) - .1, .9, .5, 13),
    ('sfx-pt7', 'patas.wav', s_('n05') - .4, .9, .5, 13), ('sfx-lat2', 'latido.wav', s_('n05') + .9, .6, .2, 14), ('sfx-abre', 'madeira.wav', w_('n06', 14) - .2, .5, .4, 13), ('sfx-bota', 'tapa.wav', w_('n08', 17) + .2, .35, .25, 13),
    ('sfx-bil', 'papel.wav', w_('n09', 7) - .25, .6, .35, 13), ('sfx-escr', 'caneta.wav', w_('n09', 13) - .1, 1.0, .3, 13), *[(f'sfx-porta{i}', 'pop.wav', s_('n12') - .4 + i * .28, .35, .3, 13 + i % 2) for i in range(6)], ('sfx-lat3', 'latido.wav', s_('n13') - .2, .6, .3, 13), ('sfx-lat4', 'latido.wav', e_('n13') + .15, .6, .3, 13),
    *[(f'sfx-mart{i}', 'madeira.wav', w_('n14', 7) + .1 + i * .52, .3, .3, 13 + i % 2) for i in range(4)], *[(f'sfx-obra{i}', 'madeira.wav', s_('n15') - .2 + i * .36, .3, .4, 13 + i % 2) for i in range(9)], ('sfx-loja', 'brilho.wav', w_('n15', 6) + .1, 1.8, .22, 15), ('sfx-pano', 'papel.wav', w_('o02', 0) - .1, .6, .5, 13), ('sfx-palmas', 'aplauso.wav', w_('o02', 4), 3.0, .16, 14),
    ('sfx-pt8', 'patas.wav', s_('n16') - .5, .9, .5, 13), ('sfx-pt9', 'patas.wav', s_('n16') + .5, .9, .5, 13), ('sfx-puxa2', 'pulo.wav', w_('n17', 5), .6, .4, 13), ('sfx-lat5', 'latido.wav', e_('n18') + .3, .6, .25, 13), ('sfx-fim', 'brilho.wav', BLACK + .1, 1.8, .3, 15),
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
    <!-- O CACHORRO QUE ROUBAVA O PÉ ESQUERDO -->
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
