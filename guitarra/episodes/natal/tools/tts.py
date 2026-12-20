# Narração do episódio "O Cachorro que Entregava Cartas" (Kokoro, pt-BR). Rodar de episodes/natal.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.0, "text": "Na minha vila, quem entrega as cartas é o seu Tião. E o Pipoca vai sempre junto."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.0, "text": "Mas na véspera de Natal, o seu Tião escorregou no gelo e torceu o pé."},
  {"id": "t01", "voice": "pm_santa", "speed": 1.0, "text": "Ai, ai! E agora? Hoje é o dia mais importante do ano!"},
  {"id": "n03", "voice": "pm_alex", "speed": 1.0, "text": "O Pipoca olhou para a bolsa de cartas. Pegou com a boca. E saiu correndo."},
  {"id": "t02", "voice": "pm_santa", "speed": 1.0, "text": "Pipoca, volta aqui!"},
  {"id": "n04", "voice": "pm_alex", "speed": 1.0, "text": "De casa em casa, ele arranhava a porta e deixava uma carta."},
  {"id": "n05", "voice": "pm_alex", "speed": 1.05, "text": "A última era para a dona Lurdes, que morava sozinha e não recebia nada fazia anos."},
  {"id": "l01", "voice": "pf_dora", "speed": 0.9, "text": "Uma carta... pra mim?"},
  {"id": "n06", "voice": "pm_alex", "speed": 1.0, "text": "Era um convite do seu Tião: venha passar o Natal com a gente."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.0, "text": "Mas na volta, começou a nevar forte. E o Pipoca se perdeu no escuro."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.05, "text": "Quando a vila viu o seu Tião procurando de muleta, todo mundo pegou uma lanterna."},
  {"id": "v01", "voice": "pm_santa", "speed": 1.0, "text": "Pipoca! Pipoca!"},
  {"id": "n09", "voice": "pm_alex", "speed": 1.0, "text": "Até que um latido respondeu, lá do fundo da praça."},
  {"id": "n10", "voice": "pm_alex", "speed": 1.0, "text": "Naquela noite, a ceia foi na casa do seu Tião. E a mesa nunca esteve tão cheia."},
  {"id": "l02", "voice": "pf_dora", "speed": 0.92, "text": "Obrigada, Pipoca. Esse foi o melhor Natal da minha vida."},
  {"id": "n11", "voice": "pm_alex", "speed": 1.0, "text": "E desde então, todo ano, o Pipoca entrega um convite a mais."},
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
