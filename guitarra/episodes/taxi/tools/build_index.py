"""Episódio "Quem Entra Chorando, Não Paga": gera index.html, compositions/c1..c5.html e compositions/legendas.html. Rodar de episodes/taxi."""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('c1', 0.0, 32.25), ('c2', 32.25, 16.95), ('c3', 49.2, 27.1), ('c4', 76.3, 26.6), ('c5', 102.9, TOTAL - 102.9)]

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
HL = {"táxi","regra","chorando","paga","taxímetro","lenço","café","louca","falir","lágrima","bondade","contou","morreu","nenhuma","vinte","reais","dele","chuva","encharcada","qualquer","lugar","inteira","praia","ponte","queijo","nada","sol","emprego","casa","voltar","última","dirigir","frente","sabia","ensinou","madrugada","recomeçar","ninguém","vender","chave","chorou","amarelo","onde","quarenta","porta","comprado","ela","devolver","meu","mesma"}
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
    cls = 'cap fala' if c['line'] in ('a01', 'a02', 'a03', 't01', 'm01', 'm03') else 'cap'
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
STEPS = [('passo.wav', 112.85 + i * .5, .35) for i in range(5)]
SFX = [
    ('sfx-off1', 'clique.wav', 5.25, .12, .8, 13), ('sfx-off2', 'clique.wav', 9.35, .12, 1.0, 13), ('sfx-porta', 'madeira.wav', 10.75, .5, .5, 13), ('sfx-lenco', 'papel.wav', 12.4, .6, .3, 13), ('sfx-bala', 'pop.wav', 13.6, .35, .5, 13), ('sfx-bala2', 'pop.wav', 24.5, .35, .35, 13),
    ('sfx-reais', 'clique.wav', 41.75, .12, .7, 13), ('sfx-buzina', 'buzina.wav', 45.6, .5, .12, 13), ('sfx-off3', 'clique.wav', 66.9, .12, 1.0, 13), ('sfx-pao', 'papel.wav', 72.75, .6, .3, 13), ('sfx-bala3', 'pop.wav', 85.2, .35, .35, 13), ('sfx-pneu', 'pneu.wav', 92.35, .8, .22, 13), ('sfx-lixo', 'madeira.wav', 93.1, .5, .8, 14), ('sfx-buzina2', 'buzina.wav', 94.5, .5, .12, 13),
    *[(f'sfx-moeda{i}', 'moeda.wav', 100.1 + i * .42, .4, .22, 13) for i in range(5)], ('sfx-chave', 'chave.wav', 111.9, .4, .25, 13), ('sfx-freio', 'pneu.wav', 121.4, .6, .08, 13), ('sfx-porta2', 'chave.wav', 122.8, .4, .5, 13),
    ('sfx-off4', 'clique.wav', 132.1, .12, 1.0, 13), ('sfx-pl2', 'madeira.wav', 133.35, .5, .5, 13), ('sfx-len2', 'papel.wav', 134.7, .6, .3, 13), ('sfx-bal2', 'pop.wav', 136.0, .35, .5, 13),
    ('sfx-lona', 'papel.wav', 152.3, .6, .6, 13), ('sfx-bril', 'brilho.wav', 152.55, 1.8, .35, 14), ('sfx-off5', 'clique.wav', 158.7, .12, 1.0, 13), ('sfx-fim', 'brilho.wav', BLACK + .1, 1.8, .3, 15),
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
    <!-- QUEM ENTRA CHORANDO, NÃO PAGA -->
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
