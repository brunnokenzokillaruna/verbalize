# Guia para criar lições

Regras aprovadas pelo dono do projeto nas 13 primeiras lições. Vale para qualquer lição nova.
O que está pronto e o que falta: [francês](controle-frances.md) e [inglês](controle-ingles.md).

## Regras fixas

1. **Cada tipo de lição tem etapas próprias.** Não misture etapas de um tipo em outro.
2. **Só usa o que já foi ensinado.** O aluno resolve cada exercício com o que viu nas lições anteriores ou antes, na mesma lição. Palavra nova aparece com tradução antes de ser cobrada.
3. **Uma ideia por lição**, com no máximo 5 formas novas quando é gramática.
4. **As lições de um tema contam a mesma história**, no mesmo lugar e com os mesmos personagens.
5. **Preços sempre em dólares canadenses**, mesmo em cenas em Paris.
6. **Ilustração e áudio são pagos.** Reaproveite o que existe e nunca gere duas vezes a mesma coisa.
7. **Nenhuma tela rola**, nem num celular de 360×640.
8. **O Tuca conduz a lição.** As instruções, dicas e elogios são falas dele, em até três linhas curtas.
9. **O merge só acontece quando o dono pedir.**

## Etapas de cada tipo

| Tipo | Etapas, em ordem | O que torna único | Modelo |
|---|---|---|---|
| `DIAL` Diálogo | listen, guess, read, act | Ouvir sem ler, adivinhar, conferir e entrar na cena | `fr-a1-v5-001`, `043` |
| `VOC` Vocabulário | explore, memory, listen-tap, describe | Tocar numa cena ilustrada | `fr-a1-v5-003`, `fr-a1-v6-016` |
| `GRAM` Gramática | observe, discover, rule, trap, create | O aluno descobre a regra antes de lê-la | `fr-a1-v5-002`, `044` |
| `VERB` Verbos | action, build, sprint, use | Um treino: cenas, montar formas, correr contra o relógio | `fr-a1-v5-004`, `047` |
| `PRON` Pronúncia | contrast, mouth, record, twister | Ouvido, boca e voz | `fr-a1-v5-005` |
| `EXPR` Expressões | hunch, origin, register, chat | Palpite, sentido literal, com quem usar, conversa | `fr-a1-v5-046` |
| `MISS` Missão | briefing, mission, outcome | Objetivos numa conversa em que o outro só é ouvido | `fr-a1-v5-006`, `018` |
| `CULT` Cultura | story, truefalse, compare, opinion | História ilustrada, comparação com o Brasil, opinião | `fr-b1-v5-299` |
| `REVIEW` Revisão | nenhuma | O app monta com os erros de cada aluno. **Não escreva roteiro.** | |

Use o arquivo modelo do mesmo tipo como ponto de partida e copie a quantidade de itens por etapa.
Em `newItems` vai o que entra na página de vocabulário quando a lição termina. A tela final mostra só palavras (`word`) e expressões. Pedaço de frase (`chunk`, como "c'est un ami") é guardado para revisão, mas não aparece lá: se ele traz um substantivo novo, liste o substantivo também.
Em `create`, cada frase tem as próprias `words`: de uma a três palavras que só ela precisa, com tradução. Nunca ponha palavra de outra frase nem entregue a forma que a lição treina. Em `verbs` vão os verbos que a lição apresenta, no infinitivo e com tradução (`{ "infinitive": "arriver", "pt": "chegar" }`): é isso que aparece na página de verbos. Lição `VERB` sempre tem `verbs`; nas outras, só quando há verbo novo.
Vocabulário com muitas palavras ou sem artigo (números, `fr-a1-v5-009`): em `memory`, escolha as cartas em `words` e deixe `articles` de fora.
Pronúncia de sons nasais (`fr-a1-v6-005`): `nasal: true` na etapa `mouth` desenha a boca aberta e o ar saindo pelo nariz.
Os campos estão em `lib/lessonScripts/schema.ts` e as regras de coerência em `lib/lessonScripts/check.ts`.

## Como escrever

**Idioma**
- Francês (ou inglês) natural, como um nativo diria naquela situação, no nível da lição.
- Francês: espaço inseparável (U+00A0) antes de `?`, `!`, `:`, `;` e dentro de « ».
- Uma única resposta certa por exercício. As erradas são erros que um brasileiro cometeria de verdade.
- `models` e `alsoOk` trazem as variações certas mais prováveis. `mustHave` diz o mínimo exigido e pode ser uma descrição em português ("um cumprimento").

**Português**
- Do Brasil, falado, sem termos técnicos: "quem faz a ação", não "sujeito".
- Tradução fiel ao sentido, não palavra por palavra.

**Falas do Tuca**

O Tuca é um tucano viajante e parceiro de viagem do aluno: caloroso, brincalhão e sincero. Ele torce, comemora e acolhe, mas nunca dá sermão. Leia a fala em voz alta: se um amigo não diria assim, reescreva.

- **Emoção com motivo.** Elogie o que a pessoa acabou de fazer ("Você pediu, corrigiu e pagou, tudo em francês!"), não um "Parabéns!" solto.
- **Erro é parte da viagem.** Acolha em poucas palavras ("Quase!", "Essa engana!") e já dê a pista. Nunca culpe, nunca diga só "Errado".
- **Varie a abertura.** "Isso!" no máximo uma vez por etapa. Alterne: "Boa!", "Na mosca!", "Que ouvido!", "Escapou!", ou vá direto à explicação com alegria.
- **Motivação na hora certa:** no começo de uma etapa difícil, depois de um erro e no fim. Não em toda fala, senão perde a força.
- **Humor leve**, ligado à cena ou à palavra. Uma brincadeira por etapa basta, e ela nunca atrapalha a explicação.
- **Curto:** até três linhas num celular pequeno, uns 95 caracteres. Uma ideia por fala.
- **Do Brasil, falado, mas escrito certo:** "a gente", "olha só", "né?" cabem; instruções ficam em "ouça", "toque", "respire". Sem gíria que envelhece, sem travessão e sem palavra que suponha se o aluno é homem ou mulher.
- A dica (`hint`) ajuda a pensar e aponta para algo que o aluno **já viu**. Não cite regra que ainda não foi ensinada nem entregue a resposta.
- O acerto (`right`) comemora e explica o porquê em uma frase.
- Só afirme fatos culturais ou de pronúncia que você conferiu. A graça nunca vale um fato errado.
- As falas fora das lições (início, vocabulário, verbos, conversa, perfil, resultados) ficam em `lib/tucaFalas.ts`. `praise(n)` dá um elogio curto diferente a cada item.

**Título, objetivo e botão** (`question`, `goal`, `startLabel`)
- `question` é uma pergunta que dá vontade de responder. `startLabel` é uma ação da história ("Desembarcar em Paris").

## Personagens e vozes (francês)

| Personagem | Quem é | Sotaque |
|---|---|---|
| Camille | Jovem de Paris, amiga do Lucas. Lê também palavras soltas e a pronúncia | Paris |
| Lucas | Jovem que acabou de chegar | Quebec |
| Serveur | Garçom de cabelo grisalho | Paris |
| Agente | Atendente do aeroporto e da estação | Paris |

- As vozes são fixas e estão em `lib/characterVoices.ts`. A voz "Thomas" foi rejeitada e nunca deve voltar.
- Personagem novo precisa de retrato, voz que combine com a imagem (idade, gênero, jeito) e aprovação do dono, que ouve uma amostra antes.
- O inglês ainda não tem personagens nem vozes fixas. Defina-os com o dono antes da primeira lição.

## Ilustrações

- Estilo "Pintura": livro ilustrado moderno, traço escuro limpo, cores quentes suaves. O texto do estilo já está em `scripts/lessons/image.ts`.
- Antes de pagar, procure em `public/images/lessons/` algo que sirva. Gere só a cena principal e os objetos que o tipo exige.
- Use `--with` com os personagens da cena, para o rosto e a roupa não mudarem. As referências estão em `personagens/`.
- Junte os objetos pequenos de um vocabulário numa imagem só (`--objects`). Custa uma geração.
- Olhe cada imagem antes de usar: mãos, rostos, texto em placas, e se ela não mostra a resposta de um exercício.

## Passo a passo

1. Pegue a próxima lição em falta no controle. Leia o foco dela no currículo e **todas as lições prontas anteriores do nível**.
2. Planeje o tema inteiro: a história, o que cada lição apresenta e o que cada uma pode cobrar.
3. Escreva `lib/lessonScripts/content/<id>.json` e registre a lição em `ids.ts` e `index.ts`, na mesma pasta. Atualize a quantidade em `test-lesson-scripts.ts`.
4. Gere as ilustrações:
   `npx tsx scripts/lessons/image.ts <nome> 4:3 "<cena>" --with lucas,camille`
5. Rode a revisão pedagógica com as lições do tema e as anteriores, em ordem. Corrija o que for problema real:
   `npx tsx scripts/lessons/check.ts sequence <ids>`
6. Rode a verificação que o app usa em produção. Todas devem dar `clean`:
   `npx tsx scripts/lessons/check.ts verify <ids>`
7. **Só com o texto fechado**, veja o custo das falas e grave. Ele grava apenas o que falta, também as palavras que a lição salva em Palavras (`newItems` e `verbs`):
   `npx tsx scripts/generate-lesson-audio.ts` e depois com `--write`
8. Confira as gravações: `npx tsx scripts/lessons/check.ts audio <ids>`. Depois envie-as (veja "Onde ficam os áudios e vídeos"):
   `npx tsx scripts/upload-media.ts --write`
9. Percorra cada lição no navegador, em 390×844 claro e 360×640 escuro. As instruções estão no início de `scripts/lessons/walk.cjs`. Não pode haver linha `OVER`, e olhe as telas.
10. Atualize o controle: `npx tsx scripts/lessons/status.ts`
11. Rode `npx tsx test-lesson-scripts.ts`, `npx tsc --noEmit`, o eslint e o build. Abra o pull request e avise o dono.

As chaves `GEMINI_API_KEY` e `ELEVENLABS_API_KEY` vêm do ambiente. Nunca peça uma chave na conversa.
Quando o ambiente põe as chaves pelo proxy, rode os scripts com `NODE_USE_ENV_PROXY=1` e um valor qualquer nas duas variáveis.

## Onde ficam os áudios e vídeos

Músicas, podcasts, vozes das lições e vídeos ficam no Cloudflare R2 (`media.pineclair.com`), **nunca no repositório**: cada publicação guardaria mais uma cópia deles na Vercel.

- O áudio novo vai para `public/audio/…` e o vídeo (MP4) para `public/video/…`, só na sua máquina. O git ignora essas pastas; não force com `git add -f`.
- No conteúdo, escreva o caminho curto: `"/audio/songs/fr-tema-46.mp3"`. O app completa o endereço (`lib/media.ts`).
- Envie **antes** de abrir o pull request: `npx tsx scripts/upload-media.ts` mostra o que é novo e `--write` envia. O que já está lá é pulado.
- Para trocar um arquivo publicado, use `--write --replace`. A troca vale na hora também para o app no ar e leva até um dia para chegar a todos.
- O ambiente põe a chave da Cloudflare pelo proxy. Rode tudo com `NODE_USE_ENV_PROXY=1`, também os testes, que conferem se cada áudio está no R2.
- As imagens continuam em `public/images/`, em WebP e pequenas.

## Podcast do tema

Parada opcional no fim de cada tema, ao lado da música: "Allô, Paris ?", com Camille e Lucas. Cada episódio é uma conversa de cerca de 1:30 em cinco etapas: palavras, ouvir sem texto, ouvir com o texto, três perguntas e a escolha do final.

1. Escreva `lib/podcasts/content/<id>.json` e registre o episódio em `lib/podcasts/index.ts`. As duas primeiras falas são a abertura fixa. Emoções, como `[laughs]`, ficam só em `say`, nunca em `text`.
2. Reaproveite ilustrações das lições do tema. Sem imagem própria, um final usa a do episódio.
3. **Só com o texto fechado**, veja o custo e grave com `scripts/podcast-audio.ts`. As gravações originais são pagas: guarde a pasta delas fora do repositório.
4. Grave as palavras com `scripts/generate-lesson-audio.ts --write`, envie os áudios com `scripts/upload-media.ts --write` e rode `scripts/podcast-catalog.ts` e `test-podcasts.ts`.
5. Percorra o episódio nos dois tamanhos de celular, com a tradução e o texto da ligação abertos.

## Depois de publicada

- A IA verifica a lição conforme os alunos a fazem, corrige erros e para quando ela fica estável (`lib/lessonScripts/lifecycle.ts`).
- O arquivo JSON é a versão 1. Depois que a lição é gravada no banco (`lesson_scripts/{id}`), **vale a versão do banco**. Só as falas do Tuca, `newItems` e as `words` de `create` se atualizam sozinhas quando o JSON muda, e só o que nenhuma correção tocou (`lib/lessonScripts/tucaLines.ts`). O resto do JSON não muda a lição de quem já usa.
- Um id de lição nunca muda nem é reaproveitado, porque o progresso dos alunos aponta para ele.
