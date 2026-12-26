# Gemini TTS (3.8, Interactions API) -> wav. key read from scratchpad file, never printed.
import json,sys,base64,urllib.request,urllib.error,time
def tts(text, voice, style, out, model='gemini-3.8-flash-tts', mime='audio/wav'):
    key=open(__import__('os').environ.get('GEMINI_KEY_FILE','/tmp/claude-0/s/564765472894/scratchpad/.gk')).read().strip()
    content={"type":"text","text":text}
    if style: content["annotations"]=[{"type":"speech_metadata","style":style}]
    body={"model":model,"input":[{"type":"user_input","content":[content]}],"response_format":{"type":"audio","mime_type":mime},"generation_config":{"speech_config":[{"voice":voice}]},"store":False}
    for attempt in range(6):
        req=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":key})
        try: r=json.load(urllib.request.urlopen(req,timeout=180)); break
        except urllib.error.HTTPError as e:
            msg=e.read().decode()[:400].replace(key,'[k]')
            if e.code in (429,500,503) and attempt<5 and "per day" not in msg: print('retry',e.code,msg[:160],file=sys.stderr); time.sleep(20*(attempt+1)); continue
            raise SystemExit(f'HTTP {e.code}: {msg}')
    a=[p for s in r.get('steps',[]) if s.get('type')=='model_output' for p in s.get('content',[]) if p.get('type')=='audio']
    data=base64.b64decode(a[0]['data'])
    if data[:4]!=b'RIFF':  # raw 16-bit PCM 24 kHz mono -> wav
        import wave
        w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data); w.close(); return
    open(out,'wb').write(data)
if __name__=='__main__':
    tts(*sys.argv[1:5])
