# Narração do episódio "O Farol que Acendia Sozinho" (Kokoro, pt-BR). Rodar de episodes/farol.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.0, "text": "Na minha vila, tem um farol abandonado. Faz vinte anos que ninguém mora lá."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.0, "text": "Mas toda noite, quando escurece, a luz dele acende sozinha."},
  {"id": "n03", "voice": "pm_alex", "speed": 1.0, "text": "Os pescadores dizem que é assombração. E ninguém chega perto."},
  {"id": "n04", "voice": "pm_alex", "speed": 1.05, "text": "Até que o Davi, o menino mais curioso da vila, resolveu subir."},
  {"id": "d01", "voice": "pf_dora", "speed": 1.0, "text": "Tem alguém aí?"},
  {"id": "n05", "voice": "pm_alex", "speed": 1.0, "text": "Lá em cima, não tinha ninguém. Só milhares de vaga-lumes, morando dentro da lente gigante."},
  {"id": "n06", "voice": "pm_alex", "speed": 1.05, "text": "Eles se juntavam toda noite, e a lente fazia o brilho deles chegar longe no mar."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.05, "text": "Naquela mesma noite, veio uma tempestade. O vento espantou os vaga-lumes, e a luz apagou."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.0, "text": "E o barco do pai do Davi ainda estava no mar."},
  {"id": "d02", "voice": "pf_dora", "speed": 1.05, "text": "Calma, eu vou ajudar vocês!"},
  {"id": "n09", "voice": "pm_alex", "speed": 1.05, "text": "O Davi fechou as janelas e acendeu a velha lanterna do farol. Um por um, os vaga-lumes voltaram para a luz."},
  {"id": "n10", "voice": "pm_alex", "speed": 1.0, "text": "O farol brilhou mais forte do que nunca. E o barco achou o caminho de casa."},
  {"id": "p01", "voice": "pm_santa", "speed": 1.0, "text": "Filho! Foi você que acendeu o farol?"},
  {"id": "d03", "voice": "pf_dora", "speed": 1.0, "text": "Não fui só eu, pai."},
  {"id": "n11", "voice": "pm_alex", "speed": 1.0, "text": "Desde então, a vila inteira cuida do farol. E os vaga-lumes nunca mais ficaram sozinhos."},
]
only = sys.argv[1:]
try: prev = {l['id']: l for l in json.load(open('tools/voice_lines.json'))}
except Exception: prev = {}
out = []
for ln in lines:
    if only and ln['id'] not in only and ln['id'] in prev:
        out.append({**ln, 'dur': prev[ln['id']]['dur']}); continue
    audio, sr = K.create(ln['text'], voice=ln['voice'], speed=ln['speed'], lang='pt-br')
    sf.write(f"voice/{ln['id']}.wav", audio, sr)
    out.append({**ln, 'dur': round(len(audio) / sr, 3)}); print(ln['id'], out[-1]['dur'])
json.dump(out, open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
