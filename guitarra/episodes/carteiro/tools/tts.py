# Vozes do episódio "O Carteiro que Mentia" (Gemini TTS, pt-BR). Rodar de episodes/carteiro: python3 tools/gemini_tts_gc.py <take> gemini-2.5-flash-preview-tts
import os, sys
sys.path.insert(0, 'tools')
N = 'Narradora brasileira de 30 anos contando uma lembrança de infância para uma amiga, com carinho, humor e naturalidade, em ritmo de conversa. Pausa longa entre os parágrafos.'
T1 = ['O carteiro da minha rua mentiu pra uma velhinha durante dez anos. E só eu descobri.',
 'Todo dia, às dez da manhã, a dona Cida esperava no portão. E todo dia, ela fazia a mesma pergunta:',
 'O filho dela, o Tonho, tinha ido trabalhar num navio. E nunca mais deu notícia. O carteiro, o seu Zeca, baixava a cabeça, e respondia:',
 'Foram três anos assim. Até que, numa manhã, ela não apareceu no portão. Tinha parado de comer. Tinha desistido de esperar.',
 'No dia seguinte, o seu Zeca chegou correndo, sacudindo um envelope.',
 'Ela disse que não enxergava mais as letrinhas, e pediu pra ele ler. E ele leu: mãe, aqui faz frio, mas eu tô bem. Come direitinho, tá? Um beijo do seu filho.',
 'Ela abraçou a carta, e foi fazer um bolo. E, toda sexta-feira, chegava uma carta nova. De Portugal, do Japão, até do Polo Norte. Com o desenho de um pinguim. Que nem existe lá.',
 'Só que eu tinha nove anos, e reparava em tudo. O carimbo era sempre da nossa cidade. E o seu Zeca vivia com o dedo sujo de tinta.']
T2 = ['Uma noite, eu olhei pela janela dele, e vi. Era ele que escrevia as cartas. Ele levou um susto, e me pediu:',
 'Eu nunca contei. E, toda sexta, a dona Cida entregava um pedaço de bolo pra ele, e falava:',
 'O seu Zeca comia calado. Ele cresceu num orfanato. Nunca teve mãe. E nunca, na vida, tinha recebido uma carta.',
 'Dez anos. Quinhentas cartas. Até que, numa sexta, ele chegou, e o portão estava fechado. A dona Cida tinha ido embora, dormindo, com noventa anos.',
 'Em cima da mesa, ela deixou uma caixa, com todas as cartas. E, por cima, um envelope. Com o nome dele.',
 'Era a primeira carta da vida do seu Zeca. Ele abriu, tremendo. E leu:',
 'E, no final, ela assinou:',
 'O carteiro da minha rua mentiu pra uma velhinha durante dez anos. E ela mentiu pra ele também.',
 'Foi a mentira mais bonita que eu já vi.']
CID = ['Chegou carta do meu filho?',
 'Esse bolo é pro Tonho. Mas come você, meu filho, que até chegar lá, estraga.',
 'Zeca, o meu Tonho nunca aprendeu a escrever. Eu soube desde a primeira carta.',
 'E eu enxergo muito bem. Só queria que você ficasse mais um pouquinho.',
 'Eu passei a vida esperando um filho no portão. E ele vinha toda sexta-feira, de bicicleta.',
 'Com amor, sua mãe.']
ZEC = ['Hoje não, dona Cida. Quem sabe amanhã.', 'Dona Cida! Chegou! É do Tonho!', 'Não conta pra ela, não. É a única coisa que ela espera.']
P = '\n\n'
TAKES = {
 'na1': ('Sulafat', N, P.join(T1)),
 'nb1': ('Sulafat', N, P.join(T2[:4])),
 'nb2': ('Sulafat', N, P.join(T2[4:])),
 'cid': ('Gacrux', 'Senhora brasileira de 85 anos, voz idosa, doce e carinhosa, falando devagar. As duas primeiras falas são do dia a dia; as outras são uma carta de despedida, ditas baixinho, com ternura e um sorriso. Pausa longa entre os parágrafos.', P.join(CID)),
 'zec': ('Iapetus', 'Carteiro brasileiro de 40 anos, simples, tímido e gentil. A primeira fala é triste, a segunda é alegre e sem fôlego, a terceira é um pedido sussurrado. Pausa longa entre os parágrafos.', P.join(ZEC)),
 'ze1': ('Iapetus', 'Carteiro brasileiro de 40 anos, simples e gentil. A primeira fala é triste e baixa. A segunda é alegre, gritada de longe, sem fôlego. Pausa longa entre as duas.', P.join(ZEC[:2])),
}
# todas as gravações: gemini-2.5-flash-preview-tts (gratuito)
