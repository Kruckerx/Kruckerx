# Vozes do episódio "O Cachorro que Roubava o Pé Esquerdo" (Gemini TTS, pt-BR). Rodar de episodes/cachorro: python3 tools/gemini_tts_gc.py <take> gemini-2.5-flash-preview-tts
N = 'Narrador brasileiro jovem, de 25 anos, contando uma história engraçada e verdadeira da infância para os amigos. Divertido no começo, comovido depois, natural, ritmo de conversa animado. Pausa longa entre os parágrafos.'
T1 = ['Um cachorro roubava sapato na minha rua. Mas só o pé esquerdo.',
 'Começou com o chinelo do meu pai. Depois, foi a bota do padeiro. Aí, foi o salto alto da minha tia.',
 'Ninguém entendia. Que cachorro é esse, que escolhe o pé?',
 'Meu pai montou uma armadilha. Com rede, com sino, e com uma salsicha. O cachorro comeu a salsicha, e levou o outro chinelo esquerdo.',
 'A rua inteira queria pegar ele. Aí, numa noite de muito frio, eu resolvi seguir.',
 'Ele atravessou a praça, passou por baixo da ponte, com a chuteira do meu irmão na boca. E entrou num barraquinho de madeira.',
 'Lá dentro, tinha um senhor, sentado numa caixa. Ele só tinha uma perna. A esquerda.']
T2 = ['O pé dele estava descalço, tremendo de frio. E o cachorro botou a chuteira, bem devagar, do lado do pé dele.',
 'Num canto, tinha trinta sapatos. Todos limpos, engraxados. E, em cada um, um papelzinho: devolver.',
 'Só que ele não conseguia andar até a nossa rua.',
 'Eu voltei pra casa, e contei tudo. Ninguém falou nada. Meu pai ficou olhando pro chinelo que sobrou.',
 'Na manhã seguinte, em cada porta da rua, tinha um sapato. Só o pé esquerdo. Com uma meia quentinha dentro.',
 'O cachorro não sabia nem por onde começar.']
T3 = ['A gente foi buscar o seu Olavo. E descobriu que ele tinha sido sapateiro a vida inteira. Até perder a perna, e a oficina.',
 'Então a rua se juntou, e montou uma oficina pra ele. E, na placa da porta, ele escreveu:',
 'Já faz um ano. E o Pirata continua roubando sapato na minha rua.',
 'Só que, agora, é o pé direito.',
 'É que a perna nova do seu Olavo chegou.']
P = '\n\n'
TAKES = {
 'na1': ('Puck', N, P.join(T1)),
 'na2': ('Puck', N, P.join(T2)),
 'na3': ('Puck', N, P.join(T3)),
 'ola': ('Algieba', 'Senhor brasileiro de 70 anos, humilde, voz rouca e carinhosa, falando com o cachorro dele com ternura. A segunda fala é orgulhosa e emocionada. Pausa longa entre os parágrafos.', P.join(['De novo, Pirata? Eu já falei, meu filho. Não pode pegar o que é dos outros.', 'Sapataria Pé Esquerdo. Aqui, ninguém anda sozinho.'])),
 'tia': ('Autonoe', 'Mulher brasileira de 50 anos, dramática e engraçada, gritando indignada para a rua.', 'Meu sapato! Era importado!'),
}
# todas as gravações: gemini-2.5-flash-preview-tts (gratuito)
