# Narração do episódio "O Relógio que Parava às Três" (Kokoro, pt-BR). Não mexe nos arquivos do primeiro curta.
import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = [
  {"id": "n01", "voice": "pm_alex", "speed": 1.05, "text": "Todo dia, às três da tarde, todos os relógios da cidade param."},
  {"id": "n02", "voice": "pm_alex", "speed": 1.05, "text": "Os da praça, os das lojas, até os de pulso. Por um minuto inteiro, nada anda."},
  {"id": "n03", "voice": "pm_alex", "speed": 1.05, "text": "Ninguém sabe o motivo. A Dona Lúcia, a relojoeira, diz que é a cidade pedindo um minuto de silêncio."},
  {"id": "n04", "voice": "pm_alex", "speed": 1.05, "text": "Naquela tarde, o neto dela, Caio, chegou correndo da escola. Faltava um minuto para as três."},
  {"id": "n05", "voice": "pm_alex", "speed": 1.0, "text": "Quando o ponteiro chegou nas três, tudo parou. Até o relógio do Caio."},
  {"id": "n06", "voice": "pm_alex", "speed": 1.0, "text": "A Dona Lúcia abriu uma gaveta e tirou um relógio antigo, de tampa gravada."},
  {"id": "n07", "voice": "pm_alex", "speed": 1.0, "text": "Era do avô do Caio, o primeiro relojoeiro da cidade. Ele parou às três da tarde, no dia em que o avô partiu."},
  {"id": "n08", "voice": "pm_alex", "speed": 1.0, "text": "Ela deu corda nele, devagar. E, um por um, todos os relógios da cidade voltaram a andar."},
  {"id": "c01", "voice": "pf_dora", "speed": 1.15, "text": "Vó, quem parou tudo?"},
  {"id": "l01", "voice": "pf_dora", "speed": 0.92, "text": "Ninguém, meu filho. É a cidade lembrando dele."},
  {"id": "n09", "voice": "pm_alex", "speed": 1.0, "text": "E desde então, todo dia às três, o Caio também para. Só pra ouvir o silêncio."},
]
out = []
import sys
only = sys.argv[1:]
prev = {l['id']: l for l in json.load(open('episodes/relogio/tools/voice_lines.json'))}
for ln in lines:
    if only and ln['id'] not in only:
        out.append({**ln, 'dur': prev[ln['id']]['dur']}); continue
    audio, sr = K.create(ln['text'], voice=ln['voice'], speed=ln['speed'], lang='pt-br')
    sf.write(f"episodes/relogio/voice/{ln['id']}.wav", audio, sr)
    out.append({**ln, 'dur': round(len(audio) / sr, 3)})
    print(ln['id'], out[-1]['dur'], ln['text'][:40])
json.dump(out, open('episodes/relogio/tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
