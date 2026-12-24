# Alternativa: Gemini 3.1 flash TTS (preview) pela API generateContent; o estilo vai no texto. Chave lida de fora do repositório.
import sys, os, json, base64, wave, urllib.request, urllib.error
sys.path.insert(0, 'tools')
from tts import TAKES
def run(k, model='gemini-3.1-flash-tts-preview'):
    key = open(os.environ.get('GEMINI_KEY_FILE', '/tmp/claude-0/s/564765472894/scratchpad/.gk')).read().strip(); v, st, tx = TAKES[k]
    body = {'contents': [{'parts': [{'text': f'Leia em voz alta, em português do Brasil, só o texto depois dos dois pontos. Interpretação: {st}\nTexto:\n{tx}'}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': v}}}}}
    try: r = json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': key}), timeout=280))
    except urllib.error.HTTPError as e: raise SystemExit(f'HTTP {e.code}: ' + e.read().decode()[:3000].replace(key, '[k]'))
    c0 = r['candidates'][0]
    if not c0.get('content'): raise SystemExit('vazio: ' + str(c0.get('finishReason')))
    d = base64.b64decode(r['candidates'][0].get('content', {}).get('parts', [None])[0]['inlineData']['data']); w = wave.open(f'voice/takes/{k}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(d); w.close(); print(k, 'ok')
if __name__ == '__main__': run(*sys.argv[1:3])
