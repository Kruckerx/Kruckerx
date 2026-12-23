# Gemini TTS via generateContent (modelos preview que não aceitam a Interactions API). Chave lida de arquivo, nunca impressa.
import json, sys, base64, urllib.request, urllib.error, time, os, wave
def tts_gc(prompt, voice, out, model='gemini-3.1-flash-tts-preview'):
    key = open(os.environ.get('GEMINI_KEY_FILE', '/tmp/claude-0/s/564765472894/scratchpad/.gk')).read().strip()
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    for attempt in range(6):
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try: r = json.load(urllib.request.urlopen(req, timeout=180)); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:400].replace(key, '[k]')
            if e.code in (429, 500, 503) and attempt < 5 and 'per day' not in msg: print('retry', e.code, msg[:160], file=sys.stderr); time.sleep(20 * (attempt + 1)); continue
            raise SystemExit(f'HTTP {e.code}: {msg}')
    p = r['candidates'][0]['content']['parts'][0]['inlineData']
    data = base64.b64decode(p['data'])
    w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data); w.close()
