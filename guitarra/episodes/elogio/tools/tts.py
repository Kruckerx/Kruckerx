# Vozes do episódio "Vende-se Elogio" (Gemini TTS, pt-BR). Rodar de episodes/elogio: python3 tools/tts.py [takes...]
# Cada personagem em uma gravação, cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Rapaz brasileiro de 25 anos contando para um amigo, numa conversa de bar, a história do irmão mais novo, com muito carinho e orgulho. Voz próxima do microfone, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['Meu irmão montou uma barraquinha na rua pra vender elogio. Um real cada.',
 'Ele tinha sete anos. Uma mesinha, uma placa torta, e um cofrinho de porco.',
 'No primeiro dia, todo mundo riu. Aí, uma moça, indo pro trabalho, com cara de choro, colocou um real na mesa.',
 'Ela riu. Riu tanto que chorou. E, no dia seguinte, voltou com três amigas.',
 'Em uma semana, tinha fila. O padeiro, o guarda, até o carteiro.',
 'Aí apareceu um homem de terno. Dono do prédio mais alto da cidade. Jogou uma nota de cem na mesa, e falou:',
 'Meu irmão olhou pra ele. Olhou bastante. E devolveu o dinheiro.',
 'O homem ficou parado. Sentou na calçada, de terno e tudo. E ficou uns dez minutos sem falar nada.',
 'Depois, ele perguntou: pra que uma criança precisa de tanto dinheiro? E meu irmão contou.',
 'Nossa mãe limpava aquele prédio. O prédio dele. Vinte andares, todo dia, fazia nove anos.',
 'E, em nove anos, ninguém nunca tinha dado bom dia pra ela.',
 'O homem abaixou a cabeça. Porque ele passava por ela todo santo dia.',
 'Na segunda-feira, minha mãe saiu de casa às cinco da manhã, como sempre. Cansada, de cabeça baixa. Quando ela virou a esquina, ela parou.',
 'O prédio inteiro estava aceso. E as janelas, juntas, escreviam: bom dia, Célia.',
 'Na porta, estava todo mundo. A moça, o padeiro, o guarda, o carteiro. E o homem de terno, segurando a porta pra ela.',
 'Hoje, naquela rua, ninguém passa por ninguém sem dar bom dia.',
 'E meu irmão fechou a barraquinha. Disse que não dava mais pra cobrar por uma coisa que todo mundo estava dando de graça.']
KID = ['Seu cabelo parece que dormiu feliz.',
 'O senhor tem cara de quem guarda o último pedaço pros outros.',
 'Esse é de graça. O senhor tá com cara de quem faz tempo que ninguém abraça.',
 'Eu quero comprar um bom dia pra ela. Um bem grandão. Quanto custa?']
HOM = ['Quero ver você achar um elogio pra mim.',
 'Bom dia, dona Célia. Desculpa a demora.']
P = '\n\n'
TAKES = {
 'nar': ('Zubenelgenubi', N + 'Começa divertido, achando graça; no meio fica sério e baixinho; termina emocionado, com a voz quase falhando, sorrindo.', P.join(T1)),
 'kid': ('Leda', 'Menino brasileiro de sete anos, muito sincero, doce e direto, falando com adultos. Voz de criança, natural, sem exagero de desenho animado. Faz uma pausa longa e silenciosa entre um parágrafo e outro. A última frase é tímida e esperançosa.', P.join(KID)),
 'hom': ('Algieba', 'Homem brasileiro de 55 anos, empresário. Primeira frase: arrogante, debochado, com um meio riso. Pausa longa e silenciosa. Segunda frase: humilde, voz embargada, baixinha, arrependido.', P.join(HOM)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
