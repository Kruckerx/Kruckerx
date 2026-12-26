# Gemini 3.8 flash TTS com os TAKES do episódio: python3 tools/tts38.py <take> [modelo]
import sys
sys.path.insert(0, 'tools'); sys.dont_write_bytecode = True
from tts import TAKES
from gemini_tts import tts
k = sys.argv[1]; v, st, tx = TAKES[k]
tts(tx, v, st, f'voice/takes/{k}.wav', *(sys.argv[2:3])); print(k, 'ok')
