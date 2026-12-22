# Vozes do episódio "Três Batidas na Parede" (Gemini TTS, pt-BR). Rodar de episodes/batidas: python3 tools/tts.py [takes...]
# A narração é gravada em blocos longos (entonação contínua) e depois cortada em falas por tools/split.py.
# A chave do Gemini é lida de um arquivo fora do repositório (GEMINI_KEY_FILE); nunca é gravada aqui.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')  # a cota grátis é por modelo; TTS_MODEL troca o modelo, OUT o prefixo do arquivo
OUT = os.environ.get('OUT', '')
N = 'Mulher brasileira de 28 anos contando para uma amiga, de noite, uma história real que aconteceu com ela. Voz próxima do microfone, íntima, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
B1 = N + 'Suspense crescente: começa intrigada, depois assustada, quase sussurrando na hora das batidas.'
B2 = N + 'Começa sussurrando com medo, depois vai ficando terna e sorrindo.'
B3 = N + 'Tensa e ofegante no acidente, depois emocionada, com a voz embargada, e termina serena e sorrindo.'
T1 = ['Toda noite, às dez em ponto, alguém batia três vezes na minha parede. O problema é que o apartamento do lado estava vazio há dois anos.',
 'Eu tinha acabado de me mudar. Cidade nova, sozinha, sem conhecer ninguém. Na primeira noite, eu achei que era o cano.',
 'Na segunda, eu colei o ouvido na parede. Toc. Toc. Toc. Cano não conta até três.',
 'Desci correndo e chamei o seu Ademir, o porteiro.']
T2 = ['Ele abriu a porta. Tudo escuro, poeira no chão, nenhuma pegada. E aí, na nossa frente, a parede bateu.',
 'Naquela noite, eu fiz uma coisa que ninguém faz. Eu bati de volta. Três vezes. Silêncio. E então, bem baixinho, duas batidas.',
 'Virou o nosso segredo. Três batidas, e eu respondia duas. Eu não sabia quem era. Mas, pela primeira vez naquela cidade, alguém me dava boa noite.']
T3 = ['Até a noite em que eu não respondi. Vazamento de gás. Eu apaguei no chão da cozinha. E, do outro lado, alguém bateu três vezes. E de novo. E de novo.',
 'Eu acordei na calçada, com os bombeiros, o seu Ademir, e um menino de pijama que eu nunca tinha visto.',
 'O nome dele era Theo. Morava no apartamento de trás. A mãe trabalhava de noite, e ele ficava sozinho, com medo do escuro. O som atravessava o apartamento vazio.',
 'E duas batidas, eu descobri, quer dizer: tô aqui. Hoje, às dez em ponto, eu ainda escuto três batidas na parede. E nunca mais ninguém dormiu sozinho naquele prédio.']
TAKES = {
 'sul_n10': ('Sulafat', N + 'Terna, com a voz embargada de emoção, dicção clara.', T3[2]),
 'theo2': ('Leda', 'Menino brasileiro de 8 anos, tímido, voz infantil baixinha e sincera, natural, falando devagar e claro.', 'Três batidas é pra perguntar: tem alguém aí?'),
 'sul_b1': ('Sulafat', B1, '\n\n'.join(T1)), 'aoe_b1': ('Aoede', B1, '\n\n'.join(T1)),
 'sul_b2': ('Sulafat', B2, '\n\n'.join(T2)), 'sul_b3': ('Sulafat', B3, '\n\n'.join(T3)),
 'aoe_b2': ('Aoede', B2, '\n\n'.join(T2)), 'aoe_b3': ('Aoede', B3, '\n\n'.join(T3)),
 'porteiro': ('Algieba', 'Porteiro de prédio brasileiro, 60 anos, simpático, falando baixo e desconfiado, com um pouco de medo, natural, sotaque brasileiro.', 'Moça... nesse apartamento não mora ninguém, não.'),
 'theo': ('Leda', 'Menino brasileiro de 8 anos, tímido, voz infantil baixinha e sincera, quase chorando de alívio, natural. Pausa longa entre os dois parágrafos.', 'Você não respondeu. Aí eu chamei todo mundo.\n\nTrês batidas quer dizer: tem alguém aí?'),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
