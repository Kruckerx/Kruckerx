# Vozes do episódio "O Menino do Semáforo" (Gemini TTS, pt-BR). Rodar de episodes/semaforo: python3 tools/tts.py [ids...]
# A chave do Gemini é lida de um arquivo fora do repositório (GEMINI_KEY_FILE); nunca é gravada aqui.
import json, os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
from gemini_gc import tts_gc
JO, KID, DOC = 'Algenib', 'Leda', 'Achird'
M_JO, M_GC = 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'
NARR = 'Taxista brasileiro de 62 anos contando uma história real que mudou a vida dele, voz grave e calorosa, sotaque brasileiro, ritmo de conversa com pausas naturais.'
LINES = [
 ('n01', JO, M_JO, NARR + ' Tom de gancho, intrigante.', 'Eu dei dois reais pra um menino no semáforo. Quinze anos depois, esse menino salvou a minha vida. E eu só descobri no último segundo.'),
 ('n02', JO, M_JO, NARR, 'Todo dia, às seis da tarde, ele vendia bala no sinal da avenida. Mas entre um carro e outro, ele fazia uma coisa que ninguém fazia: abria um caderno e estudava.'),
 ('n03', JO, M_JO, NARR + ' Curioso.', 'Um dia, eu baixei o vidro e perguntei o que ele queria ser.'),
 ('m01', KID, M_GC, 'Fale como um menino brasileiro de 10 anos, sorrindo, decidido e orgulhoso', 'Médico, tio. Pra cuidar da minha vó.'),
 ('n04', JO, M_JO, NARR + ' Carinhoso.', 'Eu ri, mas de orgulho. Comecei a comprar uma bala todo dia. Depois, levei pra ele os meus livros velhos, de quando eu sonhei em estudar. Ele leu todos.'),
 ('n05', JO, M_JO, NARR + ' Triste, mais lento, com pausas.', 'Até que um dia o sinal abriu, e ele não estava lá. Nem no outro dia. Nunca mais. Eu achei que a vida tinha engolido aquele menino.'),
 ('n06', JO, M_JO, NARR + ' Tenso no começo, depois em voz baixa.', 'Quinze anos depois, eu passei mal no meio de uma corrida. Infarto. Acordei no hospital, com um médico jovem segurando a minha mão.'),
 ('d01', DOC, M_GC, 'Fale como um jovem médico brasileiro de 25 anos, emocionado, com a voz calma e carinhosa, sorrindo', 'Calma, tio. Agora quem cuida do senhor sou eu. Lembra de mim? Do sinal da avenida?'),
 ('n07', JO, M_JO, NARR + ' Emocionado, quase chorando.', 'Era ele. No bolso do jaleco, uma bala de hortelã. E na mesa dele, o meu livro velho, todo rabiscado.'),
 ('d02', DOC, M_GC, 'Fale como um jovem médico brasileiro, com a voz embargada de emoção, devagar', 'A minha vó viu eu me formar. Mas foi o senhor que me fez acreditar.'),
 ('n08', JO, M_JO, NARR + ' Final emocionante e sereno, com pausa antes da última frase.', 'Hoje, eu ainda paro naquele sinal toda tarde. Tem outro menino lá, com um caderno aberto. E eu sempre compro uma bala.'),
]
want = sys.argv[1:] or [l[0] for l in LINES]
for lid, v, m, st, text in LINES:
    if lid not in want or os.path.exists(f'voice/{lid}.wav'): continue
    if m == M_GC: tts_gc(st + ': ' + text, v, f'voice/{lid}.wav', model=m)  # este modelo só aceita a direção dentro do texto
    else: tts(text, v, st, f'voice/{lid}.wav', model=m)
    print(lid, 'ok', flush=True)
json.dump([{'id': l[0], 'voice': l[1], 'model': l[2], 'text': l[4]} for l in LINES], open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
