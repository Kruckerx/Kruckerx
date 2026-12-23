# Vozes do episódio "O Urso que Ninguém Convidou" (Gemini TTS, pt-BR). Rodar de episodes/urso: python3 tools/tts.py [takes...]
# Narração em blocos longos (entonação contínua), cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Mulher brasileira de 25 anos contando para uma amiga uma história real da infância dela. Voz próxima do microfone, íntima, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Em toda festa da minha infância, aparecia um urso que ninguém tinha convidado.',
 'No meu aniversário de seis anos. No campeonato de queimada. Na festa junina. Ele chegava, me dava um balão amarelo, dançava, e ia embora. Sem falar uma palavra.',
 'Minha mãe dizia que era do buffet. Só que, no meu aniversário de sete, não teve buffet. Teve um bolo, eu, a minha mãe, e o urso.',
 'Eu não tinha pai. Quer dizer, eu tinha uma foto. Diziam que ele tava viajando. E eu parei de perguntar.',
 'Aí, com oito anos, na apresentação da escola, eu esqueci a música. Travei. Todo mundo me olhando. E, lá no fundo, o urso levantou, e começou a assobiar.',
 'Foi aí que eu gelei. Porque aquele assobio, eu conhecia. Era o assobio que me fazia dormir, quando eu era bem pequenininha.']
T2 = ['Eu desci do palco, atravessei o salão inteiro, e parei na frente dele.',
 'Ele fez que não. E, do meu lado, a minha mãe começou a chorar.',
 'Quando eu tinha três anos, a nossa casa pegou fogo. Ele entrou, e me tirou de lá. Eu saí sem um arranhão. Ele, não. E, no hospital, quando eu vi o rosto dele, eu gritei de medo.',
 'Ele nunca esqueceu aquele grito. Então, achou um jeito de ficar perto de mim, sem me assustar.',
 'Eu subi numa cadeira, segurei aquela cabeça de urso com as duas mãos, e tirei.',
 'Ontem foi o meu casamento. Eu entrei na igreja de braço dado com o meu pai. Sem fantasia nenhuma.',
 'Só que, no meio da festa, a porta abriu, e entrou um urso, com um balão amarelo. Esse, eu convidei.']
K = ['Mãe, quem é esse urso?', 'Tira a cabeça.', 'Oi, pai. Achei você.']
D = ['Filha, você vai se assustar.', 'Me concede essa dança?']
P = '\n\n'
TAKES = {
 'b1': ('Callirrhoe', N + 'Começa divertida e intrigada, rindo de leve da lembrança; vai ficando mais séria e termina arrepiada, quase sussurrando.', P.join(T1)),
 'b2': ('Callirrhoe', N + 'Começa tensa e baixinho, depois com a voz embargada, e termina feliz, sorrindo entre lágrimas.', P.join(T2)),
 'nina': ('Leda', 'Menina brasileira de 8 anos, voz infantil, aguda, natural. Pausa longa entre os parágrafos: o primeiro é curioso, o segundo é sério e corajoso, o terceiro é baixinho, emocionado e doce.', P.join(K)),
 'pai': ('Iapetus', 'Homem brasileiro de 40 anos, voz grave, rouca, tímida e muito carinhosa, natural, falando baixo. Pausa longa entre os dois parágrafos: o primeiro é com medo e a voz embargada, o segundo é brincalhão e emocionado.', P.join(D)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
