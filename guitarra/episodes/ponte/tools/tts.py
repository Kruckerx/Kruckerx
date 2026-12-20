# Narração do episódio "A Ponte que Só Aparecia com Chuva" (Kokoro, pt-BR). Rodar de episodes/ponte.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.05, "text": "Na minha cidade, um rio corta tudo ao meio. E não existe ponte nenhuma."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.05, "text": "Mas toda vez que chove, uma ponte de madeira aparece sobre a água. Quando a chuva para, ela some."},
  {"id": "n03", "voice": "pm_alex", "speed": 1.0, "text": "Ninguém tem coragem de atravessar."},
  {"id": "n04", "voice": "pm_alex", "speed": 1.05, "text": "Até o dia em que o Pipoca, o cachorro da Bia, fugiu para o outro lado, no meio da chuva."},
  {"id": "b01", "voice": "pf_dora", "speed": 1.1, "text": "Pipoca! Volta aqui!"},
  {"id": "s01", "voice": "pm_santa", "speed": 1.0, "text": "Menina, não vai! Quando a chuva acabar, a ponte some!"},
  {"id": "n05", "voice": "pm_alex", "speed": 1.0, "text": "Mas a Bia foi mesmo assim."},
  {"id": "n06", "voice": "pm_alex", "speed": 1.05, "text": "Do outro lado, numa casinha abandonada, ela encontrou o Pipoca. E, na parede, fotos antigas de um casal construindo aquela ponte."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.05, "text": "Então a chuva começou a diminuir. E a ponte começou a sumir, tábua por tábua."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.05, "text": "A Bia correu com o Pipoca no colo, e pulou na margem no último segundo."},
  {"id": "s02", "voice": "pm_santa", "speed": 0.95, "text": "Fui eu e a minha Rosa que construímos essa ponte. Ela dizia que a chuva sempre traz de volta quem a gente ama."},
  {"id": "n09", "voice": "pm_alex", "speed": 1.0, "text": "No dia seguinte, choveu de novo. E a Bia e o Seu Tonico atravessaram a ponte juntos, sem medo nenhum."},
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
