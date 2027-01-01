# Guia da página de gramática

A lição mostra a regra em poucos minutos. A página de gramática explica com calma. O que está pronto e o que falta: [progresso](progresso.md). O que cada assunto ensina: [mapa](mapa.md).

## Regras fixas

1. **Ensinar certo vem antes de tudo.** Nenhuma regra, exceção ou exemplo entra só de memória.
2. **Poucos assuntos por vez.** Cada lote é pequeno e o dono avalia antes do próximo.
3. **Um assunto abre quando o aluno chega à lição dele** (`lessonId` em `lib/grammarGuide/map.ts`). Um par abre na última lição de que depende.
4. **Só usa o que já foi ensinado** até essa lição. Palavra ou estrutura nova vem com tradução, e nunca é cobrada no treino sem ter aparecido.
5. **Não contradiz a lição.** Leia o roteiro dela antes, e use a mesma regra e as mesmas traduções.
6. **Toda página avisa as exceções**, numa seção de id `excecoes`: não todas, só as que o aluno vai encontrar, com tradução. `{la mer}` é feminina e não termina em “e”.
7. **A lista não se limita às lições.** O objetivo é preparar para um intercâmbio. Um assunto sem lição entra no mapa com `extra(…)`, ligado à lição em que o aluno já tem vocabulário para ele. Não aparece em “Aprofundar”, porque a lição não o ensina.
8. O português segue o [guia das lições](../licoes/guia.md): falado, do Brasil, sem termo técnico. As falas do Tuca também.

## Texto claro

O aluno lê no celular, uma vez só, e precisa entender. Estas regras valem para todo assunto novo e para toda revisão.

1. **Um parágrafo, uma ideia.** No máximo 170 letras. Diga primeiro o que fazer e só depois o porquê.
2. **Cada parágrafo se entende sozinho.** Nada de “ao contrário”, “como acima” ou “a segunda exceção”.
3. **Três exemplos ou mais vão para uma tabela.** Nunca uma fila de palavras com tradução entre parênteses no meio do texto.
4. **Toda palavra francesa numa tabela tem tradução.** Escreva `{le lit} (a cama)`, e a tradução aparece embaixo, em letra menor. Se já existe uma coluna “Português”, ela basta. Só as tabelas de formas (conjugação, letras, números) usam `forms: true` e dispensam.
5. **Cada caso ganha um título curto** (bloco `heading`), que diz a regra ou a situação: “Sem verbo: só pas”. Não numere os casos dentro do texto.
6. **Use a palavra comum.** É “exceção”, não um apelido inventado. O nome da coluna diz o que há nela: “Masculinas”, “Exceções”.
7. **Sem estatística nem lista completa.** “Quase sempre” e as exceções que o aluno vai encontrar bastam.
8. **Diga como é, não só como não é.** Em vez de “não soa on”, “soa quase como me-siê”.

O teste recusa as falhas das regras 1, 3, 4 e 5. Para as outras, leia em voz alta, como quem está começando.

| Confuso | Claro |
|---|---|
| Existe um atalho famoso: “terminou em -e, é feminina”. Ele falha muito: de cada dez palavras com -e, umas quatro são masculinas. | Muita gente aprende que palavra com “e” no fim é feminina. Não confie nisso. Estas são masculinas: (tabela) |
| O final -eur se divide. Sensações e qualidades são femininas: la couleur (cor), la chaleur (calor)… | Título “Termina em -eur: depende do sentido” e uma tabela com sentido, gênero e exemplos. |

## O que tem uma página

`lib/grammarGuide/content/<id>.json`, com os campos de `lib/grammarGuide/schema.ts`:

- `summary`: a resposta para quem tem pressa.
- `sections`: partes curtas. Um guia começa pela ideia; um par começa por duas frases que só mudam no que se compara (`versus`). Quase sempre há uma tabela, exemplos e “Erros comuns”, com erros que um brasileiro comete de verdade.
- `practice`: de 6 a 10 frases, com uma única resposta certa para a tradução dada.
- `sources`: as referências consultadas e o que cada uma confirmou. No mínimo duas.
- Marcas: `{francês}`, `**forte**` e, dentro do francês, `[destaque]`.

## Passo a passo

1. Leia no mapa o que o assunto ensina e a lição que o abre.
2. **Pesquise antes de escrever.** Confira cada regra e cada exceção em pelo menos duas referências: Académie française, Office québécois de la langue française (Vitrine linguistique), dicionários e, para o ensino a estrangeiros, Lawless French. Se duas discordam, ensine o que é seguro e diga onde o uso varia.
3. Escreva o JSON e registre-o em `lib/grammarGuide/pages.ts`.
4. Confira o texto, gastando o mínimo do Gemini:
   - O Claude lê a página como um iniciante e resolve o treino sem olhar as respostas.
   - O Gemini 4 Carbon relê as regras uma vez por assunto, com o texto pronto: `npx tsx scripts/grammar/check.ts facts <id>`. Depois de corrigir, não repita a página inteira.
   - Ele também erra: confirme cada apontamento numa referência antes de mudar o texto.
   - `clear <id>` e `blind <id>` fazem as outras leituras com o Gemini. Use só se o dono pedir.
5. **O áudio é a última etapa.** O dono lê e aprova o texto antes de qualquer gravação.
   - Prefira uma frase que já foi gravada, nesta página ou numa lição. Numa revisão, mude o texto sem mudar o que a voz diz.
   - Rode `npx tsx scripts/generate-lesson-audio.ts` sem `--write` para ver quantos créditos vai gastar.
   - Grave uma vez com `--write` e envie com `npx tsx scripts/upload-media.ts --write`. Só regrave o que estiver mesmo errado.
   - Confira só os áudios novos, uma vez.
6. Anote o dia da segunda leitura em `secondReadingAt` e atualize o mapa e o progresso: `npx tsx scripts/grammar/map.ts`.
7. Rode `npx tsx test-grammar-guide.ts`. Ele também compara cada artigo com o gênero do nome num léxico de 41 mil palavras.
8. Olhe todas as partes num celular pequeno (360×640) e no computador.

## Menu

Enquanto há poucos assuntos, “Gramática” só aparece no menu para a conta de administração, e os alunos chegam à página pelo botão do fim da lição. Para vê-la no menu com outra conta, abra `/grammar?menu=sim` uma vez com ela (`?menu=nao` desfaz): a escolha fica salva na conta e vale no celular e no computador. Quando os Temas 1 a 15 estiverem completos, tire `adminOnly` da linha dela em `components/ui/navConfig.ts`.
