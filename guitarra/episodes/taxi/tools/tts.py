# Vozes do episódio "Quem Entra Chorando, Não Paga" (Gemini TTS, pt-BR). Rodar de episodes/taxi: python3 tools/gemini_tts_gc.py <take>
import os, sys
sys.path.insert(0, 'tools')
N = 'Narrador brasileiro de 28 anos contando a história do avô para um amigo, com carinho e naturalidade, em ritmo de conversa. Pausa longa entre os parágrafos.'
T1 = ['Meu avô tinha um táxi, e uma regra: quem entra chorando, não paga.',
 'Entrou chorando? Ele desligava o taxímetro, abria o porta-luvas, e tirava uma caixinha de lenço e uma bala de café.',
 'Minha mãe ficava louca. Pai, assim o senhor vai falir! E ele falava:',
 'Eu achava que era só bondade. Até o dia em que ele me contou.',
 'Na noite em que a minha avó morreu, ele voltou do hospital de táxi. Chorando. O motorista não olhou pra trás nenhuma vez. Só falou:',
 'Um mês depois, meu avô comprou o táxi dele.',
 'Aí, numa noite de chuva, entrou uma moça. Encharcada. Chorando tanto, que nem conseguia falar. Ele perguntou: pra onde? E ela só disse:',
 'Meu avô desligou o taxímetro, e dirigiu a noite inteira. Passou pela praia, passou pela ponte, comprou pão de queijo. E não perguntou nada.',
 'Quando o sol nasceu, ela contou. Tinha reprovado pela terceira vez, e ia desistir de ser médica.',
 'Ele deu a última bala de café pra ela, e falou:',
 'Não era caminho.',
 'Quinze anos depois, numa madrugada, o coração do meu avô falhou.',
 'O hospital mais perto era particular. Operaram ele correndo. Seis horas. E ele viveu.',
 'Aí, veio o envelope com a conta. A gente ia ter que vender o táxi, e não pagava nem a metade. Minha mãe abriu, tremendo.',
 'Dentro, tinha uma bala de café. E a conta, zerada, com uma frase escrita à mão:',
 'A médica estava na porta. Foi ela que operou o meu avô.',
 'Meu avô, que nunca chorava na frente de ninguém, chorou. E eu saí correndo, pra buscar a caixinha de lenço.',
 'Hoje, o táxi é meu. E a regra continua a mesma.']
AVO = ['Filha, lágrima já custa caro demais.', 'Então, eu te deixo na faculdade. É caminho.']
MOT = ['São vinte e dois reais.']
MOC = ['Pra qualquer lugar.', 'Quem entra chorando, não paga.', 'O senhor me deixou na faculdade. Era caminho.']
P = '\n\n'
TAKES = {
 'na1': ('Achird', N, P.join(T1[:9])),
 'na2': ('Achird', N, P.join(T1[9:])),
 'avo': ('Algenib', 'Senhor brasileiro de 68 anos, taxista, carinhoso, voz grave e rouca, calmo, com um sorriso. Pausa longa entre as frases.', P.join(AVO)),
 'mot': ('Charon', 'Motorista de táxi brasileiro de 45 anos, seco, cansado, indiferente, sem emoção.', P.join(MOT)),
 'moc': ('Despina', 'Mulher brasileira, voz doce, emocionada, com nó na garganta, falando baixinho. Pausa longa entre as frases.', P.join(MOC)),
}
