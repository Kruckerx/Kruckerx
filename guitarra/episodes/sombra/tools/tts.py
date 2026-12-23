# Vozes do episódio "O Menino que Vendia Sombra" (Gemini TTS, pt-BR). Rodar de episodes/sombra: python3 tools/gemini_tts_gc.py <take> gemini-2.5-flash-preview-tts
N = 'Narrador brasileiro de 40 anos, do interior, contando com carinho e humor uma história verdadeira da infância para um amigo. Divertido no começo, emocionado depois, natural, ritmo de conversa. Pausa longa entre os parágrafos.'
T1 = ['Um menino da minha rua vendia sombra. Dez centavos o minuto.',
 'O nome dele era Tico. Tinha nove anos, um guarda-sol maior que ele, e uma placa de papelão.',
 'E, olha, funcionava. Na minha cidade, fazia quarenta e dois graus. E não tinha uma árvore. Nenhuma.',
 'Todo mundo ria dele. O seu Abílio, dono da sorveteria, gritava da porta:',
 'No dia seguinte, o Tico levou um leque. Vinte centavos.',
 'Só que ninguém fazia a pergunta certa. Pra onde ia o dinheiro? Ele não comprava bala. Não comprava sorvete. Toda tarde, ele pegava as moedas, e sumia, pro lado do cemitério.',
 'Um dia, eu fui atrás.']
T2 = ['Atrás do muro, tinha cem latinhas de leite. E, em cada uma, uma mudinha de árvore.',
 'Ele regava uma por uma. E falou, sem olhar pra mim:',
 'Eu não soube o que dizer. Então, eu peguei o outro regador.',
 'No dia seguinte, éramos dois vendendo sombra. Depois, cinco. Depois, a escola inteira.',
 'E, de noite, a gente plantava. Uma árvore na frente de cada casa. Sem contar pra ninguém.',
 'A última, foi na porta da sorveteria.']
T3 = ['Isso faz trinta anos.',
 'Hoje, você atravessa a minha cidade inteira, sem pisar no sol.',
 'O seu Abílio ficou bem velhinho. Toda tarde, ele senta debaixo da árvore dele. E, semana passada, parou um homem ali, com um guarda-sol fechado na mão.',
 'O seu Abílio olhou pra árvore. Olhou pra ele. E botou a mão no bolso:',
 'E o Tico respondeu:',
 'Na praça, ainda tem a placa. A mesma, de papelão. Só que riscaram o preço. Agora, tá escrito: sombra, de graça.']
P = '\n\n'
TAKES = {
 'na1': ('Puck', N, P.join(T1)),
 'na2': ('Puck', N, P.join(T2)),
 'na3': ('Puck', N, P.join(T3)),
 'abi': ('Algieba', 'Dono de sorveteria brasileiro do interior. A primeira fala é gritada, debochada, aos 50 anos. A segunda é de velhinho, aos 80, baixinha, com a voz embargada e um sorriso. Pausa longa entre os parágrafos.', P.join(['Ô, menino! E amanhã, vai vender o quê? Vento?', 'Quanto é que eu te devo, menino?'])),
 'tic': ('Leda', 'Menino brasileiro de 9 anos, voz de criança, sério, triste, falando baixo.', 'Meu avô caiu trabalhando no sol. No enterro dele, não tinha uma sombra pra minha avó chorar.'),
 'ti2': ('Charon', 'Homem brasileiro de 39 anos, sorrindo, emocionado, voz mansa.', 'Dez centavos.'),
}
