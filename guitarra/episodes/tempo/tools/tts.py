# Narração do episódio "A Menina que Desenhava o Tempo" (Kokoro, pt-BR). Rodar de episodes/tempo.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.0, "text": "Lá no alto da serra, mora a Lia. No aniversário dela, a avó deu um presente estranho."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.0, "text": "Um caderno velho, com capa de couro."},
  {"id": "a01", "voice": "pf_dora", "speed": 0.95, "text": "Tudo o que você desenhar aqui, vira o tempo de amanhã."},
  {"id": "n03", "voice": "pm_alex", "speed": 1.0, "text": "A Lia desenhou neve. E na manhã seguinte, a vila acordou toda branca!"},
  {"id": "n04", "voice": "pm_alex", "speed": 1.0, "text": "Depois disso, todo mundo vinha fazer pedido."},
  {"id": "v01", "voice": "pm_santa", "speed": 1.05, "text": "Lia, desenha sol pra minha festa!"},
  {"id": "n05", "voice": "pm_alex", "speed": 1.0, "text": "E a Lia desenhava sol. Todo dia: sol, sol, e mais sol."},
  {"id": "n06", "voice": "pm_alex", "speed": 1.0, "text": "Até que o rio secou. As plantações murcharam. E a horta da avó morreu."},
  {"id": "v02", "voice": "pm_santa", "speed": 1.05, "text": "A culpa é desse caderno!"},
  {"id": "d01", "voice": "pf_dora", "speed": 1.0, "text": "Desculpa, vó. Eu só queria agradar todo mundo."},
  {"id": "a02", "voice": "pf_dora", "speed": 0.95, "text": "O tempo precisa de tudo um pouco, minha filha. Até da chuva."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.05, "text": "Naquela noite, a Lia desenhou nuvens bem gordas, e a chuva mais caprichada da vida dela."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.0, "text": "E choveu. A noite inteira."},
  {"id": "n09", "voice": "pm_alex", "speed": 1.05, "text": "De manhã, o rio voltou a correr, a horta brotou, e um arco-íris enorme apareceu sobre a vila."},
  {"id": "n10", "voice": "pm_alex", "speed": 1.0, "text": "Desde então, o caderno fica na praça. E a vila decide junto o tempo de cada dia."},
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
