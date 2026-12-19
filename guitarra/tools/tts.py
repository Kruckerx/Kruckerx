# Local narration with Kokoro (pt-BR voices). Writes assets/voice/<id>.wav and voice_lines.json
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/root/.cache/hyperframes/tts/models/kokoro-v1.0.onnx', '/root/.cache/hyperframes/tts/voices/voices-v1.0.bin')
lines = json.load(open('tools/script_lines.json'))
out = []
for ln in lines:
    v = ln['voice']
    if '+' in v:  # blended voice "a+b:w"
        a, rest = v.split('+'); b, w = rest.split(':'); w = float(w)
        v = K.get_voice_style(a) * (1 - w) + K.get_voice_style(b) * w
    audio, sr = K.create(ln['text'], voice=v, speed=ln.get('speed', 1.0), lang='pt-br')
    sf.write(f"assets/voice/{ln['id']}.wav", audio, sr)
    out.append({**ln, 'dur': round(len(audio) / sr, 3)})
    print(ln['id'], round(len(audio) / sr, 2), ln['text'][:50])
json.dump(out, open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
print('total', round(sum(o['dur'] for o in out), 2))
