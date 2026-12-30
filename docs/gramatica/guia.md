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
4. Rode as checagens da IA, que lê como um professor nativo e resolve o treino sem ver as respostas:
   `npx tsx scripts/grammar/check.ts facts <id>` e `npx tsx scripts/grammar/check.ts blind <id>`.
   Ela também erra: confirme cada apontamento numa referência antes de mudar o texto.
5. **Só com o texto fechado**, grave e envie: `npx tsx scripts/generate-lesson-audio.ts --write`, `npx tsx scripts/grammar/check.ts audio <id>` e `npx tsx scripts/upload-media.ts --write`.
6. Anote o dia da segunda leitura em `secondReadingAt` e atualize o mapa e o progresso: `npx tsx scripts/grammar/map.ts`.
7. Rode `npx tsx test-grammar-guide.ts`. Ele também compara cada artigo com o gênero do nome num léxico de 41 mil palavras.
8. Olhe todas as partes num celular pequeno (360×640) e no computador.

## Menu

Enquanto há poucos assuntos, “Gramática” só aparece no menu para a conta de administração, e os alunos chegam à página pelo botão do fim da lição. Para vê-la no menu com outra conta, abra `/grammar?menu=sim` uma vez em cada navegador (`?menu=nao` desfaz). Quando os Temas 1 a 15 estiverem completos, tire `adminOnly` da linha dela em `components/ui/navConfig.ts`.
