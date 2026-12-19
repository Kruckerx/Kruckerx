"""Generate index.html (root: scenes + audio), compositions/s1..s6.html and compositions/legendas.html
from assets/timing.js + the scene table. Run from the project folder: python3 tools/build_index.py"""
import json, re, html

T = json.loads(open('assets/timing.js').read().split('=', 1)[1].strip().rstrip(';'))
TOTAL, BLACK = T['total'], T['black']
SCENES = [('s1', 0.0, 9.35), ('s2', 9.35, 10.25), ('s3', 19.6, 12.4), ('s4', 32.0, 9.6), ('s5', 41.6, 14.0), ('s6', 55.6, TOTAL - 55.6)]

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
HL = {'guitarra', 'guitarras', 'ninguém', 'escola', 'música', 'nasce', 'sabendo', 'perfeita', 'mesma', 'melodia', '1987',
      'rádio', 'abandonada', 'última', 'nota', 'verdade', 'parada', 'único', 'tocando', 'estranho', 'gabriel', 'janela'}
def key(w): return re.sub(r'[^\wÀ-ÿ]', '', w.lower())
chunks = []
for ln in T['lines']:
    words = [dict(w) for w in ln['words']]
    # "mil novecentos e oitenta e sete." -> "1987."
    for i, w in enumerate(words):
        if key(w['w']) == 'mil' and ln['id'] == 'n11':
            j = next(k for k in range(i, len(words)) if key(words[k]['w']) == 'sete')
            words[i:j + 1] = [{'w': '1987.', 's': w['s'], 'e': words[j]['e']}]
            break
    cur = []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        brk = nxt is None or len(cur) >= 3 or re.search(r'[,.?!:…]$', w['w']) or (nxt and nxt['s'] - w['e'] > 0.3)
        FUNC = {'e', 'de', 'da', 'do', 'a', 'o', 'em', 'que', 'na', 'uma', 'um', 'para', 'pela', 'era', 'ele', 'mais', 'vai', 'havia'}
        if brk and nxt and len(cur) < 4 and key(w['w']) in FUNC and not re.search(r'[,.?!:…]$', w['w']):
            brk = False
        if brk and len(cur) == 1 and nxt and len(key(w['w'])) <= 2 and not re.search(r'[,.?!:]$', w['w']):
            brk = False  # never leave a lone short word
        if brk:
            chunks.append({'line': ln['id'], 'words': cur}); cur = []
for c in chunks: c['s'] = c['words'][0]['s'] - 0.04
for i, c in enumerate(chunks):
    nxt = chunks[i + 1]['s'] - 0.04 if i + 1 < len(chunks) else BLACK
    c['end'] = min(nxt, c['words'][-1]['e'] + 0.6, BLACK)
cap_html, cap_js = [], []
for i, c in enumerate(chunks):
    cls = 'cap radio' if c['line'].startswith('r') else 'cap'
    spans = []
    for j, w in enumerate(c['words']):
        wid = f'w{i}_{j}'
        hl = ' hl' if key(w['w']) in HL else ''
        spans.append(f'<span id="{wid}" class="wd{hl}">{html.escape(w["w"])}</span>')
        cap_js.append(f"tl.fromTo('#{wid}', {{ opacity: 0, y: 18, scale: {0.6 if hl else 0.88} }}, {{ opacity: 1, y: 0, scale: 1, duration: {0.2 if hl else 0.14}, ease: 'back.out({3 if hl else 2})' }}, {w['s']:.3f});")
    cap_html.append(f'    <div id="c{i}" class="clip {cls}" data-start="{c["s"]:.3f}" data-duration="{c["end"] - c["s"]:.3f}" data-track-index="0">{" ".join(spans)}</div>')
open('compositions/legendas.html', 'w').write(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 120px; right: 192px; top: 1060px; text-align: center; font-family: 'Fredoka'; font-weight: 700; font-size: 70px; line-height: 1.1; color: #fff;
      -webkit-text-stroke: 15px #241510; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,0.35); }}
    .cap .wd {{ display: inline-block; }}
    .cap .hl {{ color: #ffd23f; }}
    .cap.radio {{ color: #cfe8ff; font-style: italic; }}
    .cap.radio .hl {{ color: #ff6b5a; }}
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
    aud.append(f'      <audio id="vo-{ln["id"]}" src="assets/voice/final/{ln["id"]}.wav" data-start="{ln["start"]:.3f}" data-duration="{ln["dur"]:.3f}" data-volume="1" data-track-index="10"></audio>')
aud.append(f'      <audio id="trilha" src="assets/music/trilha.wav" data-start="0" data-duration="{TOTAL}" data-volume="1" data-track-index="11"></audio>')
aud.append(f'      <audio id="ambiente" src="assets/music/ambiente.wav" data-start="0" data-duration="{TOTAL}" data-volume="1" data-track-index="12"></audio>')
SFX = [  # id, file, start, duration, volume, track
    ('sfx-passos1', 'passos_dia.wav', 9.40, 1.85, 0.7, 13),
    ('sfx-passos2', 'passos_dia.wav', 21.30, 1.25, 0.7, 13),
    ('sfx-sino', 'sino_porta.wav', 22.35, 1.6, 0.8, 14),
    ('sfx-whoosh1', 'whoosh-short.mp3', 31.85, 0.57, 0.5, 14),
    ('sfx-whoosh2', 'whoosh-short.mp3', 36.50, 0.57, 0.45, 14),
    ('sfx-whoosh3', 'whoosh-cinematic.mp3', 40.0, 3.0, 0.35, 15),
    ('sfx-passos3', 'passos_noite.wav', 41.70, 3.5, 0.8, 13),
    ('sfx-porta', 'porta_rangendo.wav', 44.95, 1.9, 0.8, 14),
    ('sfx-clique', 'clique_gravador.wav', 49.98, 0.5, 1.0, 14),
    ('sfx-fita', 'fita_rodando.wav', 50.05, 12.0, 0.6, 16),
    ('sfx-chiado', 'chiado_radio.wav', 50.10, 5.6, 0.55, 17),
    ('sfx-zumbido', 'zumbido_lampada.wav', 46.0, 14.0, 0.35, 18),
    ('sfx-riser', 'riser.mp3', 57.55, 10.0, 0.3, 15),
    ('sfx-impacto1', 'impact-bass-1.mp3', 63.35, 2.1, 0.75, 19),
    ('sfx-guitarras', 'guitarras_levantando.wav', 70.40, 1.6, 1.0, 19),
    ('sfx-impacto2', 'impact-bass-1.mp3', 75.95, 2.1, 0.55, 19),
]
for sid, f, s, d, v, tr in SFX:
    fade = ' data-fade-out="0.4"' if f in ('riser.mp3', 'fita_rodando.wav', 'zumbido_lampada.wav', 'whoosh-cinematic.mp3') else ''
    aud.append(f'      <audio id="{sid}" src="assets/sfx/{f}" data-start="{s:.2f}" data-duration="{d:.2f}" data-volume="{v}"{fade} data-track-index="{tr}"></audio>')

hosts = [f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{t0}" data-duration="{dur:.2f}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for sid, t0, dur in SCENES]
libs = ['lib/gsap.min.js', 'timing.js', 'song.js', 'cartoon.js', 'town.js', 'props.js', 'cast.js', 'sets.js'] + [f'scenes/s{i}.js' for i in range(1, 7)]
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
    <!-- NA MINHA CIDADE TODO MUNDO SABE TOCAR GUITARRA E NINGUÉM SABE POR QUÊ -->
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
