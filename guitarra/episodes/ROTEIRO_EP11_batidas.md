# Ep. 11: Três Batidas na Parede (2:18)

**Personagens:** Lívia (narradora), seu Ademir (porteiro), Theo (8 anos), a mãe dele, bombeiro.

**Começo.** Toda noite, às dez em ponto, alguém bate três vezes na parede da Lívia, que acabou de se mudar. O apartamento do lado está vazio há dois anos. O porteiro abre a porta: poeira, nenhuma pegada, e a parede bate na frente dos dois.

**Meio.** Ela bate de volta, três vezes, e recebe duas. Vira o boa-noite dela na cidade nova. Até a noite em que ela não responde: vazamento de gás. Do outro lado, as batidas insistem.

**Fim.** Ela acorda na calçada. Quem batia era o Theo, do apartamento de trás, sozinho e com medo do escuro; o som atravessava o apartamento vazio. "Três batidas é pra perguntar: tem alguém aí?" Duas batidas: "tô aqui". O final repete a abertura: às dez em ponto, a parede bate.

## Texto
- **Lívia:** Toda noite, às dez em ponto, alguém batia três vezes na minha parede. O problema é que o apartamento do lado estava vazio há dois anos.
- **Lívia:** Eu tinha acabado de me mudar. Cidade nova, sozinha, sem conhecer ninguém. Na primeira noite, eu achei que era o cano.
- **Lívia:** Na segunda, eu colei o ouvido na parede. Toc. Toc. Toc. Cano não conta até três.
- **Lívia:** Desci correndo e chamei o seu Ademir, o porteiro.
- **Seu Ademir:** Moça... nesse apartamento não mora ninguém, não.
- **Lívia:** Ele abriu a porta. Tudo escuro, poeira no chão, nenhuma pegada. E aí, na nossa frente, a parede bateu.
- **Lívia:** Naquela noite, eu fiz uma coisa que ninguém faz. Eu bati de volta. Três vezes. Silêncio. E então, bem baixinho, duas batidas.
- **Lívia:** Virou o nosso segredo. Três batidas, e eu respondia duas. Eu não sabia quem era. Mas, pela primeira vez naquela cidade, alguém me dava boa noite.
- **Lívia:** Até a noite em que eu não respondi. Vazamento de gás. Eu apaguei no chão da cozinha. E, do outro lado, alguém bateu três vezes. E de novo. E de novo.
- **Lívia:** Eu acordei na calçada, com os bombeiros, o seu Ademir, e um menino de pijama que eu nunca tinha visto.
- **Theo:** Você não respondeu. Aí eu chamei todo mundo.
- **Lívia:** O nome dele era Theo. Morava no apartamento de trás. A mãe trabalhava de noite, e ele ficava sozinho, com medo do escuro. O som atravessava o apartamento vazio.
- **Theo:** Três batidas é pra perguntar: tem alguém aí?
- **Lívia:** E duas batidas, eu descobri, quer dizer: tô aqui.
- **Lívia:** Hoje, às dez em ponto, eu ainda escuto três batidas na parede. E nunca mais ninguém dormiu sozinho naquele prédio.

## Produção
- Vozes: Gemini TTS (grátis). Lívia: Sulafat. Seu Ademir: Algieba. Theo: Leda. Narração gravada em blocos longos (`tools/tts.py`) e cortada por `tools/split.py`. Lívia e Theo: `gemini-3.8-flash-lite-tts` (a cota diária do `flash-tts` acabou); seu Ademir: `gemini-3.8-flash-tts`.
- Refazer: `split.py` → `plan.py` → `audio.py` → `build_index.py`. Os tempos das batidas ficam em `assets/knocks.js`.
