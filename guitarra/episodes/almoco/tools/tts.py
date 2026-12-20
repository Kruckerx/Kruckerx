# Vozes do episódio "O Almoço Pago de Toda Sexta" (Gemini TTS, pt-BR). Rodar de episodes/almoco: python3 tools/tts.py [ids...]
# A chave do Gemini é lida de um arquivo fora do repositório (GEMINI_KEY_FILE); nunca é gravada aqui.
# O plano gratuito limita falas por dia e por modelo: a narradora usa um modelo, o seu Raimundo e o menino outro.
import json, os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
from gemini_gc import tts_gc
JU, RA, KID = 'Aoede', 'Enceladus', 'Leda'
M_JU, M_RA = 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'
NARR = 'Garçonete brasileira de 26 anos contando uma história real que a emocionou, voz natural e calorosa, sotaque brasileiro, ritmo de conversa com pausas naturais.'
VELHO = 'Fale como um senhor brasileiro de 80 anos, doente e fraco, com voz rouca e baixa, devagar e com carinho'
LINES = [
 ('j01', JU, M_JU, NARR + ' Tom intrigante, como quem conta um mistério.', 'No restaurante onde eu trabalho, toda sexta alguém deixava pago o almoço de um desconhecido. Há vinte anos. E ninguém nunca descobriu quem era.'),
 ('j02', JU, M_JU, NARR, 'O envelope aparecia no balcão antes da gente abrir. Dentro, o dinheiro certinho e um bilhete: para quem estiver com mais fome hoje.'),
 ('j03', JU, M_JU, NARR + ' Carinhosa.', 'Eu escolhia. Um pedreiro cansado, uma mãe com três filhos, um senhor contando moedas. E todos perguntavam a mesma coisa: quem pagou?'),
 ('j04', JU, M_JU, NARR + ' Divertida no começo, depois mais suave.', 'Eu desconfiava de todo mundo. Do gerente do banco, da dona da farmácia... Nunca pensei no seu Raimundo, o engraxate da praça, que almoçava só pão com café.'),
 ('j05', JU, M_JU, NARR + ' Preocupada, mais lenta, com uma pausa no meio.', 'Até que, numa sexta, o envelope não apareceu. E o seu Raimundo também não.'),
 ('j06', JU, M_JU, NARR + ' Emocionada, em voz baixa.', 'Fui até a casinha dele. Em cima da mesa, um caderno com vinte anos de sextas-feiras anotadas... e um envelope pronto.'),
 ('r01', RA, M_RA, VELHO, 'Eu tinha nove anos e estava com fome. A dona Rosa, que abriu aquele restaurante, pagou o meu almoço e disse: um dia, você paga o de alguém.'),
 ('r02', RA, M_RA, VELHO + ', pedindo um favor com a voz falhando', 'Eu prometi. Mas eu caí doente, minha filha... Leva o envelope pra mim?'),
 ('j07', JU, M_JU, NARR + ' Terna.', 'Naquela sexta, o almoço foi de um menino que entrou sozinho, de chinelo, olhando o cardápio sem coragem de pedir.'),
 ('k01', KID, M_RA, 'Fale como um menino brasileiro de 9 anos, tímido e surpreso', 'Moça... quem pagou?'),
 ('j08', JU, M_JU, NARR + ' Final emocionante, sorrindo, com pausa antes da última frase.', 'Eu só sorri. Hoje, toda sexta, o envelope ainda aparece no balcão. E um dia, aquele menino vai deixar o dele.'),
]
want = sys.argv[1:] or [l[0] for l in LINES]
for lid, v, m, st, text in LINES:
    if lid not in want or os.path.exists(f'voice/{lid}.wav'): continue
    if m == M_RA: tts_gc(st + ': ' + text, v, f'voice/{lid}.wav', model=m)  # este modelo só aceita a direção dentro do texto
    else: tts(text, v, st, f'voice/{lid}.wav', model=m)
    print(lid, 'ok', flush=True)
json.dump([{'id': l[0], 'voice': l[1], 'model': l[2], 'text': l[4]} for l in LINES], open('tools/voice_lines.json', 'w'), ensure_ascii=False, indent=1)
