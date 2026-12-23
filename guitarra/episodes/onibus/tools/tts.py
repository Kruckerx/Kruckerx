# Vozes do episódio "O Ônibus que Parava pra Ninguém" (Gemini TTS, pt-BR). Rodar de episodes/onibus: python3 tools/tts.py [takes...]
# Narração em blocos longos (entonação contínua), cortada em falas por tools/split.py. Chave lida de fora do repositório.
import os, sys
sys.path.insert(0, 'tools')
from gemini_tts import tts
M = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')
OUT = os.environ.get('OUT', '')
N = 'Mulher brasileira de 28 anos contando para uma amiga uma história real que mudou a vida dela. Voz próxima do microfone, íntima, natural, sotaque brasileiro, com respiração e hesitações humanas, nada de locução de rádio. Faz uma pausa longa e silenciosa entre um parágrafo e outro. '
T1 = ['O último ônibus da noite sempre parava num ponto onde não tinha ninguém. Nunca.',
 'O motorista abria a porta, contava até dez, fechava, e ia embora. Todo santo dia.',
 'Diziam que ele via fantasma. Que alguém tinha morrido ali. Eu voltava do trabalho naquele ônibus, e morria de medo daquele ponto.',
 'Até que, uma noite, só sobrou eu. Ele parou. Abriu a porta. Entrou um vento gelado. E eu perguntei quem ele tava esperando.']
T2 = ['E no dia seguinte, ela entrou no ônibus dele, sentou, e contou. Sem gritar, sem xingar. Ele disse que foi isso que mais doeu.',
 'Na outra noite, caía o mundo. Ele parou, abriu a porta, e o ônibus inteiro reclamou. Só que, dessa vez, eu contei junto com ele.',
 'Um. Dois. Três. Quatro. Cinco. Seis. Sete. E, no oito, alguém gritou lá do escuro.']
T3 = ['O ônibus inteiro ficou mudo. Aí, justo o homem que mais reclamava, levantou e gritou:',
 'Ele não parou em mais nenhum ponto. E ninguém reclamou.',
 'Na porta do hospital, uma enfermeira veio correndo ajudar. Ela olhou pro motorista. E ele ficou branco. Porque, onze anos depois, era ela.',
 'Seu Jair se aposentou no ano passado. Hoje, quem dirige o último ônibus da noite sou eu.',
 'E, naquele ponto onde não tem ninguém, eu abro a porta, e conto até dez. Porque, às vezes, tem alguém correndo. A gente é que ainda não viu.']
J = ['Oito. Nove. Dez. Agora sim.', 'Faz onze anos. Eu vi uma moça correndo, pelo retrovisor. Eu tava atrasado. E não esperei.', 'Ela tava indo pro hospital, se despedir da mãe. E não deu tempo.', 'Dez segundos, minha filha. Era só dez segundos.']
Q = ['Ô, motorista! Não tem ninguém aí, não!', 'Tá esperando o quê, motorista? Toca pro hospital!']
H = ['Espera! Espera, por favor!', 'Minha filha tá nascendo!']
P = '\n\n'
TAKES = {
 'b1': ('Vindemiatrix', N + 'Começa em tom de mistério, quase cochichando, com um arrepio.', P.join(T1)),
 'b2': ('Vindemiatrix', N + 'Tocada e baixinho no primeiro parágrafo, depois tensa. No último, conta os números devagar, com expectativa crescente.', P.join(T2)),
 'b3': ('Vindemiatrix', N + 'Empolgada e surpresa, depois com a voz embargada, e termina serena, com um sorriso.', P.join(T3)),
 'jair': ('Schedar', 'Motorista de ônibus brasileiro de 62 anos, voz grave, cansada, simples e bondosa, natural, falando baixo e devagar. Pausa longa entre os parágrafos. O primeiro é uma contagem calma; os outros são uma lembrança que dói, com a voz embargada.', P.join(J)),
 'enf': ('Despina', 'Enfermeira brasileira de 36 anos, emocionada, voz baixa e doce, quase chorando e sorrindo, natural.', 'Dessa vez, o senhor esperou.'),
 'pass': ('Fenrir', 'Homem brasileiro de 50 anos, ranzinza e impaciente, gritando do fundo do ônibus, natural. Pausa longa entre os dois parágrafos: o primeiro é uma reclamação, o segundo é urgente e empolgado.', P.join(Q)),
 'pai': ('Puck', 'Homem brasileiro de 27 anos, desesperado, sem fôlego de tanto correr na chuva, natural. Pausa longa entre os dois parágrafos: o primeiro é gritado de longe, o segundo é ofegante, chorando de alegria e medo.', P.join(H)),
}
if __name__ == '__main__':
    for k in sys.argv[1:]:
        if os.path.exists(f'voice/takes/{OUT}{k}.wav'): continue
        v, st, tx = TAKES[k]; tts(tx, v, st, f'voice/takes/{OUT}{k}.wav', model=M); print(k, 'ok', flush=True)
