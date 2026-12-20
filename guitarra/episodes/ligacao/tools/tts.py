# Vozes do episódio "Ele Ligava Todo Dia às Sete" (Gemini TTS, pt-BR, vozes naturais). Rodar de episodes/ligacao.
# A chave do Gemini é lida de um arquivo fora do repositório (GEMINI_KEY_FILE); nunca é gravada aqui.
import json, sys, subprocess
sys.path.insert(0, 'tools')
from gemini_tts import tts
BIA = 'Sulafat'; ANT = 'Algenib'; LUC = 'Gacrux'
NARR = 'Moça brasileira de 24 anos narrando a própria história, voz natural e íntima, como quem conta um segredo para uma amiga; sotaque brasileiro, ritmo calmo com pausas naturais.'
lines = [
  {"id": "b01", "voice": BIA, "style": NARR + ' Tom levemente misterioso.', "text": "Todo dia, às sete da noite, um desconhecido me ligava procurando uma tal de Marta."},
  {"id": "b02", "voice": BIA, "style": NARR + ' Um pouco solitária.', "text": "Eu tinha acabado de me mudar pra cidade grande. Não conhecia ninguém."},
  {"id": "a01", "voice": ANT, "style": 'Senhor brasileiro de 82 anos ao telefone, voz doce, cansada e um pouco trêmula, falando devagar, cheio de carinho e esperança.', "text": "Alô? Marta? Sou eu, o Antônio."},
  {"id": "b03", "voice": BIA, "style": 'Moça brasileira de 24 anos ao telefone, sem graça e gentil, falando com um senhor desconhecido.', "text": "Desculpa, senhor... é engano."},
  {"id": "a02", "voice": ANT, "style": 'Senhor brasileiro de 82 anos, voz doce e trêmula, decepcionado mas educado, quase sussurrando.', "text": "Ah... perdão, minha filha."},
  {"id": "b04", "voice": BIA, "style": NARR + ' Ritmo crescente, divertida no final.', "text": "No dia seguinte, às sete em ponto, ele ligou de novo. E no outro. E no outro."},
  {"id": "b05", "voice": BIA, "style": NARR + ' Carinhosa, sorrindo enquanto fala.', "text": "Eu parei de corrigir. Ele me contava do bolo de fubá, do passarinho na janela... e perguntava do meu dia."},
  {"id": "b06", "voice": BIA, "style": NARR + ' Doce, emocionada, sorrindo.', "text": "Sem perceber, aquela ligação virou a melhor parte do meu dia."},
  {"id": "b07", "voice": BIA, "style": NARR + ' Tensa e preocupada, com uma pausa dramática antes do final.', "text": "Até que, numa terça, deu sete horas... e o telefone não tocou."},
  {"id": "l01", "voice": LUC, "style": 'Mulher brasileira de 50 anos ao telefone, com a voz embargada de choro, nervosa e cansada.', "text": "Alô? É a Marta? O meu pai está no hospital... ele só fala o seu nome."},
  {"id": "l02", "voice": LUC, "style": 'Mulher brasileira de 50 anos num corredor de hospital, falando baixo, triste e carinhosa.', "text": "A Marta era a minha mãe. Ela morreu faz dez anos. Esse número era dela."},
  {"id": "l03", "voice": LUC, "style": 'Mulher brasileira de 50 anos, emocionada, com a voz falhando e um pequeno sorriso triste no final.', "text": "Ele tem Alzheimer. Esqueceu todo mundo... menos das ligações das sete."},
  {"id": "a03", "voice": ANT, "style": 'Senhor brasileiro de 82 anos numa cama de hospital, voz fraca e rouca, mas com uma alegria enorme e emocionada.', "text": "Marta... você veio."},
  {"id": "b08", "voice": BIA, "style": 'Moça brasileira de 24 anos segurando a mão de um senhor no hospital, emocionada, segurando o choro, com muita ternura.', "text": "Vim, Antônio. Eu tô aqui."},
  {"id": "b09", "voice": BIA, "style": NARR + ' Aliviada e feliz, calorosa.', "text": "Ele voltou pra casa. E eu ganhei uma família, na cidade onde eu não conhecia ninguém."},
  {"id": "b10", "voice": BIA, "style": NARR + ' Final emocionante, sorrindo, com uma pausa antes das últimas palavras.', "text": "Hoje, às sete da noite, o telefone ainda toca. Só que agora... sou eu que ligo."},
]
only = sys.argv[1:]
try: prev = {l['id']: l for l in json.load(open('tools/voice_lines.json'))}
except Exception: prev = {}
out = []
for ln in lines:
    if (only and ln['id'] not in only) or (not only and ln['id'] in prev):
        out.append({**ln, 'dur': prev.get(ln['id'], {}).get('dur')}); continue
    tts(ln['text'], ln['voice'], ln['style'], f"voice/{ln['id']}.wav")
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f"voice/{ln['id']}.wav"]))
    out.append({**ln, 'dur': round(d, 3)}); print(ln['id'], out[-1]['dur'], flush=True)
    json.dump(out + [l for l in lines[len(out):] if l['id'] in prev and False], open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
json.dump(out, open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
