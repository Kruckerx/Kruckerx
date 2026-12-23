# Vozes do episódio "O Goleiro que Deixou a Bola Entrar" (Gemini TTS, pt-BR). Rodar de episodes/goleiro: python3 tools/tts.py [takes...]
# Cada personagem em uma gravação, cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Mulher brasileira de 26 anos contando para uma amiga, em voz baixa, a história do pai dela. Voz próxima do microfone, íntima, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Ritmo de conversa, sem arrastar. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Meu pai era goleiro. E, na final mais importante da vida dele, ele deixou a bola entrar. De propósito.',
 'A cidade inteira estava lá. Zero a zero. Último minuto. E pênalti pro outro time.',
 'Quem ia bater era um menino de dezesseis anos. Magrinho, tremendo, com a chuteira furada.',
 'Meu pai nunca tinha perdido um pênalti. Nunca. Ele foi até a bola, olhou pro menino, e o menino falou alguma coisa. Ninguém ouviu.',
 'O juiz apitou. O menino bateu fraco, no meio. Meu pai pulou pro lado, e ficou olhando a bola passar.',
 'A gente perdeu. Naquela noite, jogaram ovo na nossa casa.',
 'Meu pai perdeu o time. Perdeu o emprego. Perdeu os amigos. Eu perguntei mil vezes: pai, por quê? E ele só dizia:',
 'Passaram doze anos. Eu confesso: eu também tinha vergonha dele.',
 'Até que, num domingo, o Brasil ganhou a Copa. E o camisa dez, o cara mais famoso do mundo, pegou o microfone, chorando, e falou:',
 'Eu olhei pra televisão. Era ele. O menino da chuteira furada. E ele contou o que tinha falado, naquele dia:',
 'Eu olhei pro meu pai. Ele estava no sofá, quietinho, limpando os óculos.',
 'Um mês depois, parou um ônibus na nossa rua. Era a seleção inteira. E a cidade toda foi pro campinho.',
 'O camisa dez colocou a bola na marca do pênalti. E entregou um par de luvas pro meu pai.',
 'Sessenta anos. O joelho ruim. Todo mundo em silêncio. O craque correu, e bateu fraquinho, no meio.',
 'E meu pai pegou.',
 'A mesma cidade que jogou ovo na nossa casa carregou ele nos ombros.',
 'Depois, eu perguntei pro camisa dez: você errou de propósito? Ele riu, e respondeu:']
PAI = ['Um dia você entende, filha.']
CRA = ['Esse gol não é meu. É de um goleiro que perdeu tudo por minha causa.',
 'Um dia você entende.']
MEN = ['Moço, meu pai tá na arquibancada. Ele tá muito doente. E ele nunca me viu fazer um gol.']
P = '\n\n'
TAKES = {
 'nar': ('Aoede', N + 'Começa intrigante e tensa, como quem conta um lance de futebol; no meio fica triste e envergonhada; depois surpresa e emocionada; termina sorrindo, com a voz embargada.', P.join(T1)),
 'pai': ('Rasalgethi', 'Homem brasileiro de 48 anos, humilde, voz grave e cansada, com muito carinho e um sorriso triste, falando baixinho com a filha.', P.join(PAI)),
 'cra': ('Umbriel', 'Jogador de futebol brasileiro de 28 anos. Primeira frase: chorando, emocionado, voz falhando, falando no microfone depois do jogo. Pausa longa e silenciosa. Segunda frase: sorrindo, com carinho, tranquilo.', P.join(CRA)),
  'cr2': ('Umbriel', 'Homem brasileiro de 28 anos, sorrindo, com carinho, tranquilo, articulando bem cada palavra.', 'Um dia, você entende.'),
 'men': ('Leda', 'Menino brasileiro de quinze anos, tímido, nervoso, sussurrando com a voz tremendo, quase chorando.', P.join(MEN)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
