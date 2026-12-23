# Vozes do episódio "O Sétimo Andar" (Gemini TTS, pt-BR). Rodar de episodes/setimo: python3 tools/gemini_tts_gc.py <take> gemini-2.5-flash-preview-tts
N = 'Narradora brasileira jovem, de 22 anos, contando uma história misteriosa e verdadeira da infância para uma amiga. Suspense no começo, encantada e comovida depois, natural, ritmo de conversa. Pausa longa entre os parágrafos.'
T1 = ['Toda noite, às três da manhã, o elevador do meu prédio parava no sétimo andar. O problema? O prédio só tem seis.',
 'Eu tinha onze anos, e morava no sexto. Toda noite, eu ouvia. O elevador subia, passava do meu andar, e continuava.',
 'Aí, vinham uns passos. Bem em cima da minha cama. E uma risada de criança.',
 'Eu contei pra minha mãe, e ela falou:',
 'Então eu perguntei pro porteiro, o seu Nilo. Ele deixou cair o café.',
 'Naquela noite, eu botei o despertador pras três. Entrei no elevador, e achei um botão escondido, atrás de um adesivo. Sem número nenhum.',
 'Eu apertei. A porta abriu. E eu não acreditei.']
T2 = ['Tinha um sol. No meio da noite. Feito de lâmpada. Tinha grama, tinha flor de papel. E, num balanço, uma menina.',
 'O seu Nilo estava empurrando ela. Ele olhou pra mim, e falou baixinho:',
 'Ela nunca tinha ido num parque. Nunca tinha visto um dia de sol. Então, toda noite, depois do trabalho, o pai dela fazia um.',
 'E ela veio correndo falar comigo:',
 'O seu Nilo me pediu pra não contar pra ninguém. Se o síndico descobrisse, ele perdia o emprego. Eu prometi.']
T3 = ['Mas eu quebrei a promessa.',
 'No aniversário dela, às três da manhã, o elevador subiu. Desceu. E subiu de novo. Eram os vizinhos. Os seis andares, inteiros. De chapéu, de boia, e de chinelo.',
 'O último a chegar foi o síndico. Todo mundo ficou em silêncio. Ele olhou pro sol de lâmpada, e falou:',
 'Meu prédio tem seis andares. Mas, hoje, no elevador, tem um botão novo. Com o número sete.',
 'E, toda noite, às três da manhã, faz sol.']
P = '\n\n'
TAKES = {
 'na1': ('Aoede', N, P.join(T1)),
 'na2': ('Aoede', N, P.join(T2)),
 'na3': ('Aoede', N, P.join(T3)),
 'nil': ('Alnilam', 'Porteiro brasileiro de 45 anos, simples e carinhoso. A primeira fala é nervosa, disfarçando mal. A segunda é baixinha, emocionada, falando da filha. Pausa longa entre os parágrafos.', P.join(['Sétimo andar? Que sétimo andar?', 'É a minha filha, a Luz. Ela tem uma doença rara. Se pegar sol, a pele dela queima.'])),
 'mae': ('Kore', 'Mãe brasileira de 38 anos, com sono, achando graça, carinhosa.', 'Filha, em cima da gente só tem telhado.'),
 'luz': ('Leda', 'Menina brasileira de 8 anos, voz de criança, animada, encantada, muito feliz.', 'Você é a primeira criança que eu conheço!'),
 'sin': ('Orus', 'Síndico brasileiro de 60 anos, sério, ranzinza, voz grossa, que no fundo está emocionado.', 'Tá faltando uma piscina.'),
}
# todas as gravações: gemini-2.5-flash-preview-tts (gratuito)
