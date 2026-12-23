"""Episódio "O Urso que Ninguém Convidou": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/urso."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('c1', 0.0, 28.9), ('c2', 28.9, 36.4), ('c3', 65.3, 15.1), ('c4', 80.4, 21.7), ('c5', 102.1, TOTAL - 102.1)]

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
HL = {"urso","ninguém","convidado","seis","sete","oito","balão","amarelo","palavra","buffet","pai","foto","viajando","perguntar","esqueci","travei","assobiar","gelei","assobio","conhecia","dormir","cabeça","não","chorar","assustar","fogo","tirou","arranhão","gritei","medo","nunca","grito","perto","tirei","achei","casamento","fantasia","porta","convidei","dança","festa","parei"}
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
    cls = 'cap fala' if c['line'] in ('k01', 'k02', 'k03', 'd01', 'd02') else 'cap'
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
STEPS = [('fofo.wav', 3.1 + i * .3, .4) for i in range(5)] + [('fofo.wav', 12.05 + i * .45, .5) for i in range(3)] + [('fofo.wav', 14.0 + i * .25, .35) for i in range(4)] + [('passo.wav', 65.6 + i * .295, .45) for i in range(15)] + [('passo.wav', 83.8 + i * .21, .5) for i in range(7)] + [('passo.wav', 86.0 + i * .31, .5) for i in range(6)] + [('passo.wav', 113.6 + i * .455, .3) for i in range(14)] + [('fofo.wav', 124.1 + i * .3, .45) for i in range(7)]
SFX = [
    ('sfx-porta1', 'porta.wav', 2.45, .9, .6, 13), ('sfx-balao1', 'balao.wav', 6.85, .3, .5, 14), ('sfx-balao2', 'balao.wav', 9.05, .3, .5, 14), ('sfx-balao3', 'balao.wav', 10.85, .3, .5, 14), ('sfx-porta2', 'porta.wav', 13.9, .9, .5, 13), ('sfx-susto1', 'susto.wav', 28.1, 1.0, .35, 15),
    ('sfx-foto', 'brilho.wav', 32.8, 1.8, .2, 15), ('sfx-cortina', 'cortina.wav', 39.7, .8, .5, 13), ('sfx-susto2', 'susto.wav', 44.85, 1.0, .5, 15), ('sfx-levanta', 'vupt.wav', 50.1, .6, .4, 13), ('sfx-susto3', 'susto.wav', 57.0, 1.0, .4, 15),
    ('sfx-luz', 'brilho.wav', 61.1, 1.8, .22, 15), ('sfx-queda', 'fofo.wav', 89.5, .45, .8, 14), ('sfx-susto4', 'susto.wav', 93.4, 1.0, .5, 15), ('sfx-veste', 'vupt.wav', 98.9, .6, .4, 13), ('sfx-veste2', 'fofo.wav', 99.8, .45, .6, 14),
    ('sfx-cadeira', 'passo.wav', 103.2, .3, .7, 14), ('sfx-tira', 'vupt.wav', 107.3, .6, .5, 13), ('sfx-cai', 'fofo.wav', 108.75, .45, .7, 14), ('sfx-abraco', 'fofo.wav', 112.45, .45, .4, 14), ('sfx-brilho2', 'brilho.wav', 112.5, 1.8, .3, 15),
    ('sfx-porta3', 'porta.wav', 122.45, .9, .65, 13), ('sfx-palmas', 'palmas.wav', 133.3, 2.4, .22, 14), ('sfx-fim', 'brilho.wav', BLACK + .1, 1.8, .35, 15),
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
    <!-- O URSO QUE NINGUÉM CONVIDOU -->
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
