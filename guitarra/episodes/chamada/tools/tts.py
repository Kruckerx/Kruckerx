# Vozes do episódio "A Chamada" (Gemini TTS, pt-BR). Rodar de episodes/chamada: python3 tools/gemini_tts_gc.py <take> gemini-2.5-flash-preview-tts
N = 'Narradora brasileira de 25 anos contando uma história verdadeira da escola para uma amiga. Misteriosa e divertida no começo, emocionada depois, natural, ritmo de conversa. Pausa longa entre os parágrafos.'
T1 = ['Todo dia, a professora chamava um aluno que não existia. E esperava ele responder.',
 'Miguel. Silêncio. Ela contava até três, fazia um risquinho na chamada, e continuava.',
 'Eu era nova na escola. Perguntei pra menina do lado: quem é Miguel?',
 'Tinha até uma carteira pra ele. No fundo, do lado da janela. Ninguém podia sentar.',
 'Aí, um dia, eu tive a pior ideia da minha vida. Ela chamou: Miguel. E eu fiz uma voz grossa, e respondi:',
 'A turma inteira riu. A professora, não. Ela saiu da sala. E eu ouvi ela chorar no corredor.']
T2 = ['Eu fui pedir desculpa. Ela abriu a gaveta, e me mostrou uma foto.',
 'O pai dele tinha morrido. Ele foi trabalhar. Tinha doze anos.',
 'Isso fazia dez anos. Dez anos, chamando.',
 'Eu saí da escola com aquilo na cabeça. E foi aí, que eu vi. Do lado de fora, bem embaixo da janela, tinha um gari. Parado. Com a vassoura na mão.',
 'Todo dia, às sete, ele varria aquela calçada. E, todo dia, ele parava, pra ouvir o próprio nome.']
T3 = ['Eu não contei pra professora. Eu cheguei perto dele, e falei:',
 'No dia seguinte, sete horas. Ana. Presente. Bia. Presente. Miguel.',
 'Silêncio. Um. Dois. Três. Ela pegou a caneta.',
 'Ele estava na porta. De uniforme laranja, e uma mochila velha nas costas. A professora olhou pra ele, e só conseguiu dizer:',
 'Era o caderno de dez anos atrás. Com a lição feita.',
 'Hoje, a escola tem uma turma de noite, pra quem parou no meio. E, quando alguém falta, o professor vai buscar em casa.',
 'O nome dele é Miguel.']
P = '\n\n'
TAKES = {
 'na1': ('Laomedeia', N, P.join(T1)),
 'na2': ('Laomedeia', N, P.join(T2)),
 'na3': ('Laomedeia', N, P.join(T3)),
 'pro': ('Sulafat', 'Professora brasileira de 55 anos, voz doce e cansada, segurando o choro. A última fala sai tremida, meio rindo, meio chorando. Pausa longa entre os parágrafos.', P.join(['O Miguel sentava ali. Um dia, ele faltou. Depois, faltou de novo. E eu demorei um mês pra perguntar por quê.', 'Eu prometi que nunca mais ia deixar de chamar.', 'Você tá atrasado.'])),
 'mig': ('Achird', 'Rapaz brasileiro de 22 anos, tímido, voz baixa, emocionado. Pausa longa entre os parágrafos.', P.join(['Presente.', 'Eu trouxe a lição.'])),
 'dud': ('Leda', 'Menina brasileira de 10 anos. A primeira fala é um sussurro de segredo. A segunda é gritada, com voz grossa de brincadeira, imitando um homem. A terceira é tímida e carinhosa. Pausa longa entre os parágrafos.', P.join(['Shhh! É o fantasma.', 'Presente!', 'Moço, ela ainda guarda a sua carteira.'])),
}
