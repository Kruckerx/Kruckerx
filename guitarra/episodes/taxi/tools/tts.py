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
 'Quando o sol nasceu, ela contou. Tinha perdido o emprego, tinha perdido a casa, e não tinha pra onde voltar.',
 'Ele deu a última bala de café pra ela, e falou:',
 'Ela não sabia.',
 'Mas ele ensinou. E ela dirigiu aquele táxi um ano inteiro, de madrugada, até juntar dinheiro pra recomeçar a vida.',
 'Vinte e dois anos depois, quase ninguém mais pegava táxi. E o meu avô teve que vender o dele.',
 'No último dia, ele entregou a chave, e foi embora a pé, na chuva. E ele, que nunca chorava na frente de ninguém, chorou.',
 'Aí, um carro amarelo parou do lado dele. A motorista abriu a porta, e perguntou: pra onde? Meu avô só conseguiu dizer:',
 'Ela desligou o taxímetro, abriu o porta-luvas, e tirou uma caixinha de lenço e uma bala de café.',
 'Ela tinha quarenta táxis. E, na porta de cada um, estava escrita a regra do meu avô.',
 'E sabe quem tinha comprado o táxi dele? Ela. Pra devolver.',
 'Hoje, o táxi é meu. E a regra continua a mesma.']
AVO = ['Filha, lágrima já custa caro demais.']
AV2 = ['Você sabe dirigir? Então, senta aqui na frente.', 'Pra qualquer lugar.']
MOT = ['São vinte e dois reais.']
MOC = ['Quem entra chorando, não paga. Foi o senhor que me ensinou.']
P = '\n\n'
TAKES = {
 'na1': ('Achird', N, P.join(T1[:8])),
 'na2': ('Achird', N, P.join(T1[8:])),
 'avo': ('Algenib', 'Senhor brasileiro de 68 anos, taxista, carinhoso, voz grave e rouca, calmo, com um sorriso. Pausa longa entre as frases.', P.join(AVO)),
 'mo1': ('Despina', 'Mulher brasileira jovem, exausta de tanto chorar, voz baixa e trêmula, dizendo ao taxista para onde quer ir: qualquer lugar serve.', 'Pra qualquer lugar, moço. Qualquer lugar.'),
 'av2': ('Algenib', 'Senhor brasileiro, taxista, carinhoso, voz grave e rouca. A primeira frase é animada e gentil. A segunda é dita anos depois, chorando baixinho. Pausa longa entre as duas.', P.join(AV2)),
 'mot': ('Charon', 'Motorista de táxi brasileiro de 45 anos, seco, cansado, indiferente, sem emoção.', P.join(MOT)),
 'moc': ('Despina', 'Mulher brasileira, de 45 anos, voz doce, sorrindo, emocionada.', P.join(MOC)),
}

# como cada gravação foi feita (todas gratuitas): narração em gemini-2.5-flash-preview-tts; personagens em gemini-3.1-flash-tts-preview
