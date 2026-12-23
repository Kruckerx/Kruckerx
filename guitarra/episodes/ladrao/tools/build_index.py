"""Episódio "O Ladrão que Consertava": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/ladrao."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('c1', 0.0, 33.2), ('c2', 33.2, 25.6), ('c3', 58.8, 25.8), ('c4', 84.6, 24.1), ('c5', 108.7, TOTAL - 108.7)]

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
HL = {"ladrão","consertou","torneira","parado","nada","gritou","rádio","onze","relógio","cadeira","bicicleta","consertava","polícia","prende","quem","abajur","propósito","escondi","maçaneta","girou","velhinho","consertar","luz","acabando","gelou","roubei","trinta","preso","devolver","conserto","coragem","caixinha","mãe","perdoa","corda","música","vingança","aberta","quebrada","comida","telhado","dele","roubado"}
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
    cls = 'cap fala' if c['line'] in ('l01', 'l02', 'l03', 'l04') else 'cap'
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
STEPS = [('meia.wav', .1 + i * .31, .8) for i in range(5)] + [('passo.wav', 4.5 + i * .33, .3) for i in range(4)] + [('meia.wav', 19.0 + i * .33, .8) for i in range(8)] + [('passo.wav', 38.95 + i * .22, .4) for i in range(4)] + [('meia.wav', 45.3 + i * .45, .9) for i in range(7)] + [('passo.wav', 70.6 + i * .23, .4) for i in range(14)] + [('passo.wav', 76.1 + i * .45, .3) for i in range(4)] + [('passo.wav', 114.0 + i * .42, .3) for i in range(5)] + [('meia.wav', 133.6 + i * .16, .8) for i in range(20)]
SFX = [
    ('sfx-gota1', 'gota.wav', .6, .25, .6, 13), ('sfx-gota2', 'gota.wav', 1.27, .25, .6, 13), ('sfx-gota3', 'gota.wav', 1.95, .25, .6, 13), ('sfx-catraca1', 'catraca.wav', 2.1, .7, .45, 14), ('sfx-plim', 'brilho.wav', 3.2, 1.8, .2, 15),
    ('sfx-duvida', 'pop.wav', 10.5, .35, .5, 13), ('sfx-grito', 'grito.wav', 13.75, .6, .3, 14), ('sfx-pop1', 'pop.wav', 21.8, .35, .5, 13), ('sfx-pop2', 'pop.wav', 22.45, .35, .5, 13), ('sfx-pop3', 'pop.wav', 23.05, .35, .5, 13), ('sfx-catraca2', 'catraca.wav', 24.4, .7, .35, 14), ('sfx-catraca3', 'catraca.wav', 25.3, .7, .35, 14), ('sfx-papel', 'pop.wav', 28.2, .35, .35, 13),
    ('sfx-quebra', 'quebra.wav', 36.08, .6, .75, 13), *[(f'sfx-tique{i}', 'tique.wav', 40.95 + i * .5, .25, .6, 14) for i in range(4)], ('sfx-macaneta', 'macaneta.wav', 43.2, .5, .8, 13), ('sfx-range1', 'range.wav', 43.95, 1.4, .3, 14), ('sfx-catraca4', 'catraca.wav', 51.2, .7, .35, 14), ('sfx-catraca5', 'catraca.wav', 52.3, .7, .3, 14), ('sfx-luz', 'clique.wav', 54.07, .15, .9, 13),
    ('sfx-susto1', 'susto.wav', 67.2, 1.0, .4, 15), ('sfx-grade', 'grade.wav', 74.2, .8, .7, 13), ('sfx-corda1', 'catraca.wav', 100.65, .7, .5, 14), ('sfx-corda2', 'catraca.wav', 101.25, .6, .5, 13), ('sfx-abre', 'clique.wav', 102.0, .15, .6, 14), ('sfx-susto2', 'susto.wav', 110.9, 1.0, .35, 15), ('sfx-portas', 'brilho.wav', 115.9, 1.8, .22, 15),
    *[(f'sfx-pinga{i}', 'gota.wav', 122.75 + i * 1.111, .25, .55, 13) for i in range(3)], *[(f'sfx-martelo{i}', 'martelo.wav', t, .3, .5, 14) for i, t in enumerate((125.35, 125.6, 125.85, 126.1))], ('sfx-susto3', 'susto.wav', 126.2, 1.0, .4, 15), ('sfx-plim2', 'brilho.wav', 131.7, 1.8, .25, 15), ('sfx-fim', 'brilho.wav', BLACK + .1, 1.8, .3, 15),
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
    <!-- O LADRÃO QUE CONSERTAVA -->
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
