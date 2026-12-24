# Vozes do episódio "Eu Fiz o Papai Noel Chorar" (Gemini TTS, pt-BR). Rodar de episodes/noel.
N = 'Narrador brasileiro de 28 anos contando uma lembrança de Natal para um amigo. Começa com um sorriso, fica emocionado depois. Natural, ritmo de conversa, sem voz de locutor. Pausa longa entre os parágrafos.'
T1 = ['Na véspera de Natal, eu fiz o Papai Noel do shopping chorar. Na frente de todo mundo.',
 'Eu tinha oito anos. E tinha uma raiva: todo Natal, o meu pai sumia.',
 'Às seis da tarde, ele pegava uma sacola, me dava um beijo, e falava:',
 'Nunca voltava. Eu dormia no sofá, do lado do prato dele.',
 'Só que, naquele ano, eu entrei escondido no mesmo ônibus.']
T2 = ['Ele desceu no shopping, e entrou por uma portinha, nos fundos.',
 'Dez minutos depois, saiu de lá o Papai Noel. Com o sapato do meu pai. Remendado com fita.',
 'Eu não chorei. Eu entrei na fila. Duas horas de fila.',
 'Quando chegou a minha vez, ele ficou branco. Mas tava todo mundo olhando. Então ele engoliu seco, e fez a voz:']
T3 = ['A barba dele começou a tremer. Ele tentou falar, e não saiu nada.',
 'Aí, a menina que estava atrás de mim saiu da fila. E falou:',
 'Depois, saiu o menino de trás. Depois, as gêmeas. Um por um, a fila inteira foi pra casa.',
 'Naquela noite, meu pai voltou pra casa de gorro e tudo. E a gente jantou junto.',
 'Isso faz vinte anos. Hoje, quem veste a roupa sou eu.',
 'E, todo ano, o último da fila é sempre o mesmo senhor. Eu pergunto o que ele quer de Natal, e ele responde:']
P = '\n\n'
TAKES = {
 'na1': ('Iapetus', N, P.join(T1)),
 'na2': ('Iapetus', N, P.join(T2)),
 'na3': ('Iapetus', N, P.join(T3[:3])),
 'na4': ('Iapetus', N, P.join(T3[3:])),
 'pai': ('Orus', 'Pai brasileiro de 40 anos. A primeira fala é carinhosa e culpada. A segunda é ele imitando o Papai Noel, voz grossa e alegre, mas tremendo por dentro. Pausa longa entre os parágrafos.', P.join(['Filho, eu volto antes de você dormir.', 'Ho, ho, ho! E você, menino? O que você quer de Natal?'])),
 'men': ('Zephyr', 'Menino brasileiro de 8 anos, voz de criança, baixinho, sério, quase chorando.', 'Eu queria que o meu pai jantasse comigo.'),
 'gir': ('Leda', 'Menina brasileira de 6 anos, voz de criança pequena, doce e decidida.', 'Eu não quero mais nada, Papai Noel. Pode ir pra casa.'),
 'vel': ('Algieba', 'Senhor brasileiro de 65 anos, voz rouca, carinhosa, sorrindo.', 'Nada, meu filho. Vim te buscar pra jantar.'),
}
