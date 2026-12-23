# Vozes do episódio "O Vizinho que Aplaudia" (Gemini TTS, pt-BR). Rodar de episodes/violino: python3 tools/tts.py [takes...]
# Narração em um bloco longo (entonação contínua), cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Mulher brasileira de 28 anos contando para uma amiga, na cozinha de casa, a história mais importante da vida dela. Voz próxima do microfone, íntima, calorosa, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Eu tocava violino muito mal. E, toda noite, alguém me aplaudia.',
 'Eu tinha nove anos. Meu irmão tapava o ouvido. O cachorro fugia. Até a professora perguntou se eu não preferia natação.',
 'Mas, no prédio da frente, no terceiro andar, morava um senhor. Eu terminava, ele levantava, e batia palma. De pé.',
 'Todo santo dia. Eu errava tudo, e ele aplaudia, como se fosse um teatro.',
 'Então, eu não parei. Por causa dele, eu não parei.',
 'Três anos depois, eu finalmente acertei uma música inteira. E fui lá agradecer.',
 'Bati na porta. Nada. Bati mais forte. Nada. Aí eu apertei a campainha, uma luz piscou lá dentro, e ele abriu.',
 'Eu falei: obrigada por me ouvir. Ele sorriu, pegou um caderninho, e escreveu:',
 'Desculpa, menina. Eu sou surdo.',
 'Três anos me aplaudindo. E ele nunca tinha ouvido uma nota.',
 'Eu escrevi embaixo: então, por que o senhor aplaudia? E ele respondeu:',
 'Porque eu via você errar, e começar de novo.',
 'Eu chorei ali mesmo, na porta. Aí, eu tive uma ideia. Enchi um balão, coloquei nas mãos dele, encostei o violino, e toquei.',
 'Ele fechou os olhos. Pela primeira vez, em quarenta anos, ele sentiu uma música.',
 'Ontem, eu toquei no Teatro Municipal. Duas mil pessoas. E ele, na primeira fila, com um balão no colo.',
 'Eu acertei cada nota. E, quando eu terminei, ninguém bateu palma.',
 'Ninguém. Duas mil pessoas levantaram as mãos, e balançaram no ar, em silêncio.',
 'É assim que os surdos aplaudem. E, dessa vez, quem chorou foi ele.']
P = '\n\n'
TAKES = {
 'nar': ('Sulafat', N + 'Começa rindo de si mesma, divertida; no meio fica surpresa e baixinha; depois com a voz embargada; termina quase sussurrando, sorrindo e emocionada.', P.join(T1)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
