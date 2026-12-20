# Narração do episódio "O Boneco de Neve que Esperava" (Kokoro, pt-BR). Rodar de episodes/boneco.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.0, "text": "No meu bairro nunca nevava. Até que, numa manhã de dezembro, caiu neve pela primeira vez."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.0, "text": "O Davi correu pra rua e fez o boneco de neve mais bonito do mundo."},
  {"id": "d01", "voice": "pf_dora", "speed": 1.0, "text": "Seu nome é Floco! Eu volto antes de você derreter. Prometo!"},
  {"id": "n03", "voice": "pm_alex", "speed": 1.0, "text": "Mas no dia seguinte, a família do Davi precisou viajar."},
  {"id": "n04", "voice": "pm_alex", "speed": 1.0, "text": "E o sol voltou. Forte. E o Floco começou a derreter."},
  {"id": "n05", "voice": "pm_alex", "speed": 1.0, "text": "Foi aí que a dona Cida, da padaria, achou um bilhete no cachecol."},
  {"id": "c01", "voice": "pf_dora", "speed": 0.95, "text": "Volto logo, Floco... Ah, não! Ele não pode derreter!"},
  {"id": "n06", "voice": "pm_alex", "speed": 1.0, "text": "Ela trouxe gelo da padaria. O seu Jorge trouxe um guarda-sol."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.0, "text": "As crianças juntaram a neve que sobrou na sombra."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.0, "text": "E o bairro inteiro se revezou, de dia e de noite, cuidando do Floco."},
  {"id": "n09", "voice": "pm_alex", "speed": 1.0, "text": "Três dias depois, o carro do Davi virou a esquina."},
  {"id": "d02", "voice": "pf_dora", "speed": 1.0, "text": "O Floco... ainda tá aqui!"},
  {"id": "n10", "voice": "pm_alex", "speed": 1.0, "text": "E em volta dele, estava o bairro inteiro."},
  {"id": "d03", "voice": "pf_dora", "speed": 1.0, "text": "Vocês cuidaram dele pra mim? Obrigado, gente!"},
  {"id": "n11", "voice": "pm_alex", "speed": 1.0, "text": "A neve nunca mais voltou. Mas todo dezembro, o bairro se junta para lembrar da promessa que todo mundo ajudou a cumprir."},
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
