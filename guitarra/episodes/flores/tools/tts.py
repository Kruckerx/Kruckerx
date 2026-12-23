# Vozes do episódio "As Flores Mortas de Sexta-Feira" (Gemini TTS, pt-BR). Rodar de episodes/flores: python3 tools/tts.py [takes...]
# Narração em blocos longos (entonação contínua), cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Homem brasileiro de 30 anos, dono de uma floricultura, contando para um amigo uma história real que mudou a vida dele. Voz próxima do microfone, calorosa, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Toda sexta-feira, um senhor entrava na minha floricultura e pedia sempre a mesma coisa: as flores mortas.',
 'Não as mais baratas. As mortas. As que eu ia jogar no lixo. E ele fazia questão de pagar.',
 'Eu achei que fosse pra um túmulo. Depois, achei que ele não batia bem. Até que, numa sexta, eu não aguentei, e fui atrás dele.',
 'Ele andou seis quarteirões, segurando aquelas flores como quem segura um bebê. Entrou por um portão verde. E eu olhei por cima do muro.']
T2 = ['Era o jardim mais bonito que eu já vi na minha vida. E, no meio dele, uma senhora com terra até os cotovelos.',
 'Eles eram casados há cinquenta e dois anos. Ela tinha esquecido o casamento, os filhos, o nome dele. Mas as mãos dela não esqueceram como se salva uma flor.',
 'Por isso, toda sexta, ele levava uma flor morta. Porque, por uma hora, ela voltava a ser ela.']
T3 = ['Até a sexta em que ele não veio. Nem na outra. Eu juntei todas as flores murchas da loja, e corri pro portão verde.',
 'Ele estava de cama, fraquinho. E ela, do lado, sem saber o nome dele, passava um paninho molhado na testa dele. Com a mesma paciência.',
 'Eu perguntei se ela sabia quem era aquele homem. Ela pensou, pensou, e respondeu:',
 'E tinha. Hoje, toda sexta-feira, quem entra na minha floricultura são os dois. E, na vitrine, tem uma placa que eu nunca mais tirei:',
 'Não jogue fora. Ainda tem jeito.']
O = ['Essa aqui tá bem ruinzinha. Perfeita.', 'Célia, olha o que eu achei. Será que ainda tem jeito?']
D = ['Claro que tem. É só ter paciência.', 'Que moço gentil. Como é o seu nome?', 'Não lembro, não. Mas esse aqui ainda tem jeito.']
P = '\n\n'
TAKES = {
 'b1': ('Achird', N + 'Começa intrigado e curioso, com um meio sorriso, criando mistério.', P.join(T1)),
 'b2': ('Achird', N + 'Encantado, depois terno, com a voz embargando devagar.', P.join(T2)),
 'b3': ('Achird', N + 'Preocupado e com pressa, depois emocionado e baixinho, e termina sorrindo, com calma.', P.join(T3)),
 'olavo': ('Algenib', 'Senhor brasileiro de 78 anos, voz idosa, gentil, baixa e um pouco rouca, natural. Pausa longa entre os dois parágrafos: o primeiro é satisfeito, o segundo é carinhoso, falando com a esposa.', P.join(O)),
 'celia': ('Gacrux', 'Senhora brasileira de 76 anos com Alzheimer, voz idosa, doce, fina, serena e sorridente, natural, falando devagar. Pausa longa entre os parágrafos.', P.join(D)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
