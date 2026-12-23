# Currículo v5: auditoria e proposta de reestruturação (FR e EN)

Status: **aprovada e aplicada** (CURRICULUM_VERSION 5). O francês mudou depois na v6: veja curriculo-v6-frances.md. As lições estão em lib/curriculum/french.ts e english.ts, e a checagem automática está em scripts/validate-lesson-migration.ts.

## 1. Resumo

Auditei as 450 lições de francês e as 444 de inglês. Os dois currículos têm três tipos de problema:

1. **Temas que não combinam com as lições.** Os temas foram colados por cima de uma lista de gramática. Um exemplo é "Galeries Lafayette" com aulas de concordância de adjetivos. Além disso, temas parecidos se repetem: restaurante 2×, saúde 6×, Félicitations 2×, "Revisão Geral" e "Fechamento" ocupando metade de outro tema.
2. **Ordem errada.** Algumas lições usam uma estrutura antes de ela ser ensinada.
3. **Lacunas.** Algumas estruturas essenciais nunca são ensinadas, como no exemplo do passé composé com être.

A proposta é **reconstruir os dois currículos a partir de um programa gramatical do CEFR**, dentro de uma sequência única de 75 temas do mundo real, sem repetição. Cada tema tem 6 lições, e os dois idiomas ficam com 450 lições cada.

## 2. O que a auditoria encontrou

### 2.1 Francês: ordem errada

| Lição | Problema |
|---|---|
| 205 "Estrutura: cenário (imparfait)" | usa o imparfait 24 lições antes de ensinar como ele se forma (229) |
| 226 "Je voudrais / je pourrais" | usa o conditionnel 11 lições antes de ele ser ensinado (237) |
| 311, 321, 322 "je ne pense pas que…" | essa estrutura exige subjonctif, que só é formado na 327 |
| 158 → 168 | o passé composé com avoir aparece 10 lições antes do com être; a 159 já compara o PC com o passé récent sem o être |
| 334 plus-que-parfait | aparece no meio do subjonctif (B2), mas é conteúdo de B1 e é pré-requisito do "si" do passado (340) |
| 191 "Prendre para pedir" | o verbo prendre nunca foi conjugado |
| 324 "sortir, partir, quitter" | esses verbos são do grupo do être e só são conjugados na prática no B1 |

### 2.2 Francês: lacunas (nunca ensinadas)

- **Contrações au/aux/du/des** (à + le, de + le)
- **Preposições com países e cidades** (en France, au Brésil, aux États-Unis, à Paris)
- **Interrogativos Où e Quel/Quelle** (só há Quand, Comment, Pourquoi, Qui/Que, Combien)
- **Conjugação de prendre, dire, voir, savoir, partir/sortir e dormir** no presente
- **Verbos regulares em -er como regra** (hoje só aparecem verbo a verbo)
- **Números acima de 100**, preços e anos; **datas** (le 14 juillet)
- **Negações ne… rien / ne… personne**
- **Advérbios em -ment**
- **Concordância do particípio com être** explícita, e a negação/pergunta no passé composé
- **Pronomes possessivos** (le mien, la tienne)
- **Conditionnel passé** como forma própria (hoje só aparece dentro da "3ª condicional")
- **Futur simple × futur proche** (contraste)

### 2.3 Francês: repetições

- Félicitations: 112 e 292
- Pouvoir (je peux / je ne peux pas): 26 e 306
- Il faut / devoir: 126, 128, 130 e 308
- Sortir/partir/quitter/laisser: 280, 281 e 324
- Dar opinião: 311, 321, 322 e 332
- Futuro próximo: 25, 325 e 328
- Restaurante: 192 e 268
- Saúde/sintomas: 122, 173, 204, 209, 218, 221 e 269
- Discurso indireto: 293 e 342
- Partitivos: 53, 134 e 136
- Connaître: 174/175 e 316
- Imperativo: 155 e 277
- Concessivas: 395 e 444

### 2.4 Inglês: ordem errada

| Lição | Problema |
|---|---|
| 219 Present Continuous | ensinado no **fim do A2**, depois do past continuous (152). É conteúdo básico de A1 |
| 23 "To Do — auxiliar" | vem antes do simple present (44) e de sua negação (56) |
| 29 contáveis/incontáveis | vem antes do plural (37) |
| 246 → 309–315 | o present perfect é apresentado e só é praticado 60 lições depois |
| 323 "subjuntivo" (I suggest that he be) | aparece no B1, antes do present perfect continuous |

### 2.5 Inglês: lacunas (nunca ensinadas)

- **Adjetivos possessivos my, your, his, her** (só há its, our, their)
- **Advérbios de frequência** (always, usually, sometimes, never)
- **Interrogativos Where e Which**
- **Perguntas com Do/Does** no simple present
- **Preposições de tempo at/in/on** completas (só há in × on)
- **3ª condicional** (If I had known, I would have…): só existe a mista
- **Zero conditional**
- **Will × going to** (contraste)
- **Advérbios em -ly**, **too/enough**, **question words with prepositions**
- **Voz passiva** no present perfect e com modais
- **Indirect questions** (Could you tell me where…?)
- **Ago / for / since** no simple past × present perfect

### 2.6 Inglês: repetições

- Used to: 157 e 223
- Would like: 222 e 302
- Wanna/gonna: 226 e 379
- Britânico × americano: 211, 381 e 418 (três vezes, num curso de inglês americano)
- Concessivas: 389 e 438
- Congratulations: 101 e 287
- Have to: 118, 122 e 305

## 3. Princípios do novo currículo

1. **Uma sequência única de 75 temas do mundo real.** Os temas são os mesmos para FR e EN (a história em Paris e a história em Nova York avançam em paralelo), e nenhum assunto se repete. A gramática de cada idioma segue o seu próprio programa.
2. **O tema é a situação de vida, e a gramática serve ao tema.** Exemplo: o passé composé entra no tema "Meu fim de semana", porque é o que se usa para contar o fim de semana.
3. **Nada é usado antes de ser ensinado.** Cada lição só pode usar estruturas de lições anteriores. Fórmulas fixas (je voudrais, I'd like) podem aparecer cedo, mas como frase pronta e sem análise gramatical, que vem depois.
4. **Pares completos.** Toda estrutura com duas partes é ensinada inteira e em sequência: avoir + être, imparfait + PC, si + 3 tipos, por exemplo.
5. **Cobertura de vocabulário.** Cada tema traz um campo lexical novo (aeroporto, casa, comida, roupa, cidade, trabalho, saúde, banco, natureza, mídia, política…), sem repetir domínios.
6. **Revisão a cada 12 lições.** Os temas pares fecham com um checkpoint que revisa os 2 últimos temas, o mesmo ritmo de hoje.

### Modelo de um tema (6 lições)

| # | Tipo | Função |
|---|---|---|
| 1 | Diálogo | apresenta a situação e o vocabulário em contexto |
| 2 | Gramática | estrutura principal do tema |
| 3 | Vocabulário | campo lexical do tema |
| 4 | Gramática/Verbo | segunda estrutura ou conjugação |
| 5 | Pronúncia ou Expressões | som ou expressão do tema |
| 6 | Missão (temas ímpares) ou Checkpoint (temas pares) | produção ou revisão |

## 4. Nova sequência de temas

A coluna "Gramática FR" e a coluna "Gramática EN" mostram o que cada idioma ensina naquele tema.

### A1 (temas 1–20, 120 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 1 | Chegada ao aeroporto | cumprimentos, pronomes sujeito, être | cumprimentos, pronomes sujeito, to be (afirmativo) |
| 2 | Documentos e identidade | avoir, idade, nacionalidades, alfabeto, 0–20 | to be (negativo e perguntas), alfabeto, 0–20 |
| 3 | Do aeroporto ao centro | aller, contrações au/du, Où / Comment | possessivos my/your/his/her, Where / How |
| 4 | Check-in no hotel | artigos e gênero, il y a, 21–100 | a/an/the, plural, there is/are, 21–100 |
| 5 | O quarto e a casa | preposições de lugar, plural | preposições de lugar, this/that/these/those |
| 6 | Família | verbos regulares em -er, possessivos mon/ton/son… | simple present (I/you/we/they), 's |
| 7 | Rotina diária | verbos pronominais, horas | simple present (he/she/it), horas, advérbios de frequência |
| 8 | Café da manhã | partitivos du/de la/des, je voudrais (fórmula) | contáveis/incontáveis, some/any, I'd like (fórmula) |
| 9 | Feira e supermercado | quantidades, Combien, números até 1000, preços | How much/many, números grandes, preços |
| 10 | Roupas e compras | adjetivos (concordância e posição), demonstrativos | adjetivos (posição), perguntas com Do/Does |
| 11 | Calendário e datas | dias, meses, datas, preposições de tempo | datas, ordinais, at/in/on de tempo |
| 12 | Clima e estações | faire, il fait / il pleut | it's + clima, Which / What |
| 13 | Cidade e direções | imperativo, prendre, à côté de / en face de | imperativo, near / next to / across from |
| 14 | Trabalho e profissões | negação ne…pas, perguntas com est-ce que | negação don't/doesn't, object pronouns |
| 15 | Tempo livre e gostos | aimer + infinitivo, jouer à / faire de | like + -ing, can (habilidade) |
| 16 | Planos do fim de semana | futur proche, vouloir, pouvoir | going to, want to, can (pedidos) |
| 17 | Telefone e agora | être en train de, venir de, venir | present continuous (todas as formas) |
| 18 | Corpo e saúde básica | avoir mal à, corpo, emergências | it hurts, corpo, emergências |
| 19 | No restaurante | tu × vous, dire, savoir | present simple × continuous, would like |
| 20 | Fechamento A1: minha vida nova | países + preposições (en/au/aux), revisão | países e nacionalidades, revisão |

### A2 (temas 21–38, 108 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 21 | Meu fim de semana | passé composé com avoir (regulares) | past simple: was/were e regulares (-ed) |
| 22 | Uma viagem passada | **passé composé com être (Vandertramp) e concordância** | past simple: irregulares mais usados |
| 23 | Contar o que aconteceu | particípios irregulares, negação e perguntas no PC, pronominais no PC | past simple: negação, perguntas, ago |
| 24 | Infância e lembranças | imparfait: formação e hábitos | used to, past habits |
| 25 | Uma história completa | imparfait × passé composé | past continuous × past simple, when/while |
| 26 | Comparar e escolher | comparativo e superlativo, meilleur/mieux | comparativo e superlativo, as…as |
| 27 | Mudança de casa | verbos em -ir (finir) e -re (vendre), partir/sortir/dormir | possessive pronouns (mine, yours), quantifiers |
| 28 | Na estação de trem | pronomes COD (le, la, les) | phrasal verbs de viagem (get on, check in) |
| 29 | Presentes e favores | pronomes COI (lui, leur), tônicos | verbos com dois objetos, reflexive pronouns |
| 30 | Médico e farmácia | devoir, il faut | have to, must, should |
| 31 | Banco e correios | pronomes y e en | could you / would you, indirect questions simples |
| 32 | Experiências de vida | déjà, jamais, pas encore, ne…rien / ne…personne | present perfect: ever, never, just, already, yet |
| 33 | Notícias da semana | depuis, pendant, il y a | for, since, ago; present perfect × past simple |
| 34 | O escritório | futur simple (regulares e irregulares), futur × futur proche | will × going to, will para decisões |
| 35 | Tecnologia e celular | advérbios em -ment, savoir × connaître | advérbios em -ly, too / enough |
| 36 | Natureza e animais | relativos qui e que | relativos who / which / that |
| 37 | Festa e convite | conditionnel de cortesia (je voudrais, pourriez-vous) | aceitar e recusar, gerúndio × infinitivo básico |
| 38 | Fechamento A2: já me viro na cidade | revisão do passado e dos pronomes | revisão dos tempos verbais |

### B1 (temas 39–52, 84 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 39 | Entrevista de emprego | conditionnel présent completo | present perfect continuous |
| 40 | Aluguel e moradia | relativos où e dont | relativos where, whose; defining × non-defining |
| 41 | Metas e planos | si + présent (1ª condicional) | zero e 1ª conditional |
| 42 | E se…? | si + imparfait (2ª condicional) | 2ª conditional, I wish (presente) |
| 43 | O que me disseram | discurso indireto no presente | reported speech (statements) |
| 44 | Meio ambiente | voz passiva (presente e passado) | passive voice (present e past) |
| 45 | Redes sociais | pronomes demonstrativos celui/celle | gerund × infinitive (verbos de opinião) |
| 46 | Sentimentos e relações | subjonctif: formação, vontade e emoção | used to × be used to × get used to |
| 47 | Cinema e séries | gérondif (en + -ant) | so × such, question tags |
| 48 | Imprevistos de viagem | plus-que-parfait | past perfect |
| 49 | Consumo e reclamações | pronomes duplos (je le lui donne) | modais de dedução (must, might, can't) |
| 50 | Educação | subjonctif × indicativo (penser, croire) | reported questions |
| 51 | Saúde e bem-estar | pronomes possessivos (le mien), conselhos | had better, should have |
| 52 | Fechamento B1 | revisão | revisão |

### B2 (temas 53–64, 72 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 53 | Debates na sociedade | subjonctif: dúvida, concessão (bien que) | although, despite, in spite of |
| 54 | Ciência e tecnologia | voz passiva avançada, se faire | passive com modais e perfect, it is said that |
| 55 | Arrependimentos | conditionnel passé, si + plus-que-parfait (3ª) | 3ª conditional, wish + past perfect |
| 56 | Mercado de trabalho | futur antérieur | future continuous, future perfect |
| 57 | Negociação | discurso indireto no passado (concordância dos tempos) | reported commands e requests |
| 58 | Mídia e manchetes | nominalização, construções causativas (faire faire) | causative have/get something done |
| 59 | Viagem e culturas | relativos compostos (lequel, auquel, duquel) | relativas com preposição (in which, to whom) |
| 60 | Arte e criatividade | particípio presente × adjetivo verbal | participle clauses |
| 61 | Política e cidadania | condicionais mistas, infinitivo passado | mixed conditionals |
| 62 | Psicologia e comportamento | mise en relief (c'est… qui / ce que) | cleft sentences (What I need is…) |
| 63 | Humor e expressões idiomáticas | expressões idiomáticas, ne explétif | idioms, phrasal verbs avançados |
| 64 | Fechamento B2 | revisão | revisão |

### C1 (temas 65–70, 36 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 65 | Economia e finanças | subjonctif passé | inversion (Never have I…, Rarely…) |
| 66 | Ciência e ética | inversão estilística, hedging | subjunctive formal (I insist that he be), hedging |
| 67 | Comunicação profissional | registro soutenu × courant | registro formal × informal, ellipsis |
| 68 | Imprensa e direito | conectores de causa e consequência | conectores formais (hence, thus, whereas) |
| 69 | Literatura e cinema | passé simple (reconhecimento) | narrative tenses na literatura |
| 70 | Fechamento C1 | revisão | revisão |

### C2 (temas 71–75, 30 lições)

| # | Tema | Gramática FR | Gramática EN |
|---|---|---|---|
| 71 | Filosofia | subjonctif imparfait (reconhecimento) | estruturas latinas × phrasal verbs |
| 72 | Retórica e argumentação | plano dialético, conectores de persuasão | persuasão, sarcasmo, eufemismo |
| 73 | Literatura clássica | figuras de linguagem | figuras de linguagem |
| 74 | Variações da língua | francês no mundo, argot e verlan | inglês regional dos EUA, AmE × outras variedades (uma vez só) |
| 75 | Avaliação final C2 | apresentação e defesa oral | apresentação e defesa oral |

## 5. Como fica o progresso dos usuários

O progresso é salvo como "a última lição em que você parou" (frontier id). Os ids novos continuam com o nível dentro, mas com uma marca de versão (ex.: `fr-a1-v5-001`), para nunca se confundirem com os antigos. Uma tabela de migração leva cada id antigo para o **ponto equivalente no novo currículo**, pela gramática já estudada e não pela posição.

- Como funciona: cada tema novo tem uma "âncora", que é a posição do currículo antigo onde a gramática principal dele era ensinada. O usuário volta para o primeiro tema do seu nível que ele ainda não tinha alcançado. Temas com conteúdo que não existia antes usam a posição proporcional dentro do nível.
- Exemplo: quem estava na lição antiga 168 de FR (passé composé com être) vai para o tema 22 do novo currículo.
- Regra de segurança: **ninguém volta de nível.** Quem estava no B1 continua no B1.
- Se houver dúvida entre dois pontos, o usuário vai para o **mais cedo**, para não pular conteúdo que nunca viu.
- O conteúdo gerado das lições é guardado por usuário e é apagado na migração (o mecanismo já existe). As lições são geradas de novo na próxima vez que forem abertas.
- `CURRICULUM_VERSION` sobe para 5, e o aviso de "currículo atualizado" que já existe aparece para o usuário.

## 6. Próximos passos depois da sua aprovação

1. Detalhar as 450 lições de cada idioma (título, foco gramatical, tipo e personagens), tema por tema.
2. Rodar uma checagem automática de "nada é usado antes de ser ensinado" sobre o currículo novo.
3. Escrever a tabela de migração e os testes dela.
4. Atualizar o dashboard e os checkpoints e testar no navegador.
