# Vozes do episódio "O Ladrão que Consertava" (Gemini TTS, pt-BR). Rodar de episodes/ladrao: python3 tools/tts.py [takes...]
# Narração em um bloco longo (entonação contínua), cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Homem brasileiro de 35 anos contando para um amigo, na mesa de um bar, uma história real e inacreditável que aconteceu com ele. Voz próxima do microfone, íntima, natural, sotaque brasileiro, com respiração e hesitações humanas, ritmo ágil, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Um ladrão entrou na minha casa, e consertou a torneira.',
 'É sério. Eu acordei, a porta tava aberta, e a torneira, que pingava há dois anos, tinha parado.',
 'Não faltava nada. Aí, a vizinha gritou. Tinham entrado lá também. E consertado o rádio do marido dela.',
 'Em um mês, foram onze casas. Relógio, cadeira, bicicleta. Ele entrava de noite, consertava uma coisa, e ia embora.',
 'A polícia não sabia nem o que escrever. Como é que se prende um homem por consertar uma torneira?',
 'Só que eu queria saber quem era. Então, eu quebrei um abajur de propósito, deixei na mesa, e me escondi atrás do sofá.',
 'Duas e quinze da manhã. A maçaneta girou.',
 'Entrou um velhinho. De meia, pra não fazer barulho. Ele sentou, botou os óculos, e começou a consertar.',
 'Eu acendi a luz.',
 'Eu perguntei por que ele fazia aquilo. Ele olhou pra minha sala, e falou uma coisa que me gelou.',
 'Trinta anos atrás, ele tinha roubado a rua inteira. Foi preso. Cumpriu tudo. E, quando saiu, não tinha mais nada pra devolver.',
 'Aí, ele tirou do bolso a única coisa que nunca teve coragem de vender.',
 'A caixinha de música da minha mãe. Ela procurou aquilo a vida toda.',
 'Eu não chamei a polícia. Eu dei corda. E ouvi, de novo, a música que a minha mãe cantava pra mim.',
 'No dia seguinte, eu contei pra rua. Eu achei que eles iam querer vingança.',
 'Naquela noite, as onze casas deixaram a porta aberta. Com uma coisa quebrada em cima da mesa, e um prato de comida do lado.',
 'E ontem, de madrugada, entraram na casa dele. Ele acordou assustado. Não faltava nada.',
 'Só que o telhado, que pingava há dois anos, tinha parado.']
L = ['Calma, moço. Eu já tô acabando.', 'Eu conheço essa casa. Eu roubei ela, faz trinta anos.', 'Então, eu conserto. É o que dá pra devolver.', 'Demorou pra consertar. Me perdoa.']
P = '\n\n'
TAKES = {
 'nar': ('Achird', N + 'Começa rindo, incrédulo e divertido; no meio fica tenso, quase sussurrando; depois se emociona, com a voz embargada; termina baixinho, sorrindo.', P.join(T1)),
 'lad': ('Algenib', 'Senhor brasileiro de 75 anos, voz rouca, cansada, baixa, humilde e muito gentil, natural, com respiração. Pausa longa entre os parágrafos: o primeiro é calmo e educado; o segundo é envergonhado; o terceiro é simples e triste; o quarto é com a voz embargada.', P.join(L)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
