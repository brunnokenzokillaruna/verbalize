import type { LessonDefinition } from "@/types";

/**
 * French curriculum v6: 87 themes × 6 lessons (docs/curriculo-v6-frances.md).
 * v6 = the 75 themes of v5 plus 12 inserted ones (`v6` in the id). Lessons that
 * packed several topics were split: one idea and at most 5 new forms per lesson.
 * Each theme is one real-life situation; slot 6 is a mission (odd themes) or a
 * training session on the last 12 lessons (even themes).
 *
 * v5 ids never change: learners' progress points at them.
 */
export const FRENCH_LESSONS: LessonDefinition[] = [
  {
    "id": "fr-a1-v5-001",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Bonjour, Paris!",
    "grammarFocus": "Cumprimentos e despedidas: bonjour, bonsoir, salut, au revoir, à bientôt",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-002",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Quem é quem",
    "grammarFocus": "Pronomes sujeito: je, tu, il, elle, on, nous, vous, ils, elles",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-003",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "As placas do aeroporto",
    "grammarFocus": "Vocabulário do aeroporto: arrivées, départs, bagages, sortie, porte",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-004",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Je suis",
    "grammarFocus": "Être no presente",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-005",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "Os sons do francês",
    "grammarFocus": "Vogais e combinações: ou, u, ai, au, eau",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-006",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Me apresentando no desembarque",
    "grammarFocus": "Cumprimentar, dizer o nome e a nacionalidade (je m'appelle, je suis brésilien, como fórmulas)",
    "theme": "Tema 1: Chegada ao aeroporto",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pousa em Paris; Camille te recebe no aeroporto Charles de Gaulle."
  },
  {
    "id": "fr-a1-v5-007",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Na imigração",
    "grammarFocus": "Nacionalidade no masculino e no feminino: brésilien, brésilienne",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-008",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "J'ai 28 ans",
    "grammarFocus": "Avoir no presente e a idade (avoir… ans)",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-009",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Números de 0 a 20",
    "grammarFocus": "Números de 0 a 20",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-010",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Je ne suis pas",
    "grammarFocus": "Negação básica: ne… pas (je ne suis pas, je n'ai pas)",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-011",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "Como se escreve?",
    "grammarFocus": "Soletrar o nome com o alfabeto francês",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-012",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 1 e 2",
    "grammarFocus": "Lições 1–11: ouvir, produzir e falar",
    "theme": "Tema 2: Documentos e identidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na imigração e no balcão de informações, você mostra seus documentos."
  },
  {
    "id": "fr-a1-v5-013",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Como chego ao centro?",
    "grammarFocus": "Pedir informação: Où est…? Comment aller à…?",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-014",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Je vais à Paris",
    "grammarFocus": "Aller no presente",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-015",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Au, à la, aux",
    "grammarFocus": "Contrações com à: au, à la, à l', aux",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-016",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Os transportes",
    "grammarFocus": "Vocabulário de transporte: le métro, le RER, le bus, le taxi, le billet",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-017",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Du, de la, des",
    "grammarFocus": "Contrações com de: du, de la, de l', des (la gare du Nord, le quai des trains)",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-018",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Comprar o bilhete do RER",
    "grammarFocus": "Pedir um bilhete e perguntar onde fica a plataforma",
    "theme": "Tema 3: Do aeroporto ao centro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille te ensina a ir do aeroporto até o centro de Paris."
  },
  {
    "id": "fr-a1-v5-019",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "J'ai une réservation",
    "grammarFocus": "Diálogo de check-in: réservation, nom, chambre, clé",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v5-020",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Un, une, des",
    "grammarFocus": "Artigos indefinidos: un, une, des",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v5-021",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Números de 21 a 69",
    "grammarFocus": "Números de 21 a 69",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v5-022",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Il y a",
    "grammarFocus": "Il y a e il n'y a pas de: o que tem e o que não tem no hotel",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v5-023",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Le, la, les",
    "grammarFocus": "Artigos definidos: le, la, l', les",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v5-024",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 3 e 4",
    "grammarFocus": "Lições 13–23: ouvir, produzir e falar",
    "theme": "Tema 4: Check-in no hotel",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você chega ao hotel e faz o check-in."
  },
  {
    "id": "fr-a1-v6-001",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Voici Camille",
    "grammarFocus": "Apresentar alguém: voici, je te présente",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-002",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "C'est un ami",
    "grammarFocus": "Identificar pessoas e coisas: c'est, ce sont",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-003",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Qual é o seu número?",
    "grammarFocus": "Números de 70 a 100 e o número de telefone",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-004",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Qu'est-ce que c'est?",
    "grammarFocus": "Perguntar o que é e quem é: qu'est-ce que c'est, qui est-ce",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-005",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "Sons nasais",
    "grammarFocus": "Sons nasais: an/en, in, on, un",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-006",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Festa no corredor",
    "grammarFocus": "Apresentar duas pessoas e trocar telefones",
    "theme": "Tema 5: Conhecendo os vizinhos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille apresenta você aos vizinhos do prédio."
  },
  {
    "id": "fr-a1-v6-007",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Tu as faim?",
    "grammarFocus": "Dizer do que você precisa ao chegar em casa",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v6-008",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "J'ai faim, j'ai froid",
    "grammarFocus": "Expressões com avoir: faim, soif, froid, chaud, sommeil",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v6-009",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Objetos do dia a dia",
    "grammarFocus": "Vocabulário: la clé, le sac, le chargeur, le parapluie",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v6-010",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Le ou la?",
    "grammarFocus": "Terminações que mostram o gênero: -age, -ment, -tion, -té",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v6-011",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "Letras mudas",
    "grammarFocus": "Consoantes finais mudas e o e mudo",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v6-012",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 5 e 6",
    "grammarFocus": "Lições 25–35: ouvir, produzir e falar",
    "theme": "Tema 6: Fome, sede e frio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Primeira noite em casa: falta comida, aquecimento e quase tudo."
  },
  {
    "id": "fr-a1-v5-025",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Visitando o apartamento",
    "grammarFocus": "Descrever um apartamento",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-026",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Cômodos e móveis",
    "grammarFocus": "Vocabulário da casa: cômodos e móveis",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-027",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Dans, sur, sous",
    "grammarFocus": "Preposições de lugar: dans, sur, sous, devant, derrière",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-028",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Les chambres",
    "grammarFocus": "Plural dos substantivos: -s, -x, -aux",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-029",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "A liaison",
    "grammarFocus": "Ligação entre palavras: les‿amis, un‿appartement",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-030",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Descrever sua casa",
    "grammarFocus": "Descrever o seu apartamento para um amigo",
    "theme": "Tema 7: A casa por dentro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra o apartamento onde você vai morar."
  },
  {
    "id": "fr-a1-v5-031",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Fotos da família",
    "grammarFocus": "Mostrar fotos e apresentar a família",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-032",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "A família",
    "grammarFocus": "Vocabulário da família imediata e estendida",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-033",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Verbos em -er",
    "grammarFocus": "Verbos regulares em -er no presente: parler, habiter, travailler, aimer",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-034",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Mon, ma, mes",
    "grammarFocus": "Adjetivos possessivos singulares: mon/ma/mes, ton/ta/tes, son/sa/ses",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-035",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Notre, votre, leur",
    "grammarFocus": "Adjetivos possessivos plurais: notre/nos, votre/vos, leur/leurs",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-036",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 7 e 8",
    "grammarFocus": "Lições 37–47: ouvir, produzir e falar",
    "theme": "Tema 8: Família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você mostra fotos da sua família para Camille."
  },
  {
    "id": "fr-a1-v5-037",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Um dia normal",
    "grammarFocus": "A rotina de manhã à noite",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-038",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Que horas são?",
    "grammarFocus": "Horas: il est… heures, et quart, et demie, moins le quart",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-039",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Je me lève",
    "grammarFocus": "Verbos pronominais no presente: se lever, se laver, s'habiller, se coucher",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-040",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Toujours, souvent, jamais",
    "grammarFocus": "Advérbios de frequência: toujours, souvent, parfois, ne… jamais",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-041",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "J'achète, je préfère",
    "grammarFocus": "Verbos em que o acento muda: acheter, préférer",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-042",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Minha rotina",
    "grammarFocus": "Contar sua rotina com horários",
    "theme": "Tema 9: Rotina diária",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille como é o seu dia em Paris."
  },
  {
    "id": "fr-a1-v5-043",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "No café da esquina",
    "grammarFocus": "Diálogo no café: pedir e pagar",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v5-044",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Du pain, de la confiture",
    "grammarFocus": "Partitivos: du, de la, de l', des",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v5-045",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Comidas e bebidas",
    "grammarFocus": "Vocabulário do café da manhã e de bebidas",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v5-046",
    "language": "fr",
    "level": "A1",
    "tag": "EXPR",
    "uiTitle": "Je voudrais…",
    "grammarFocus": "Fórmulas de pedido educado: je voudrais, s'il vous plaît, l'addition",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v5-047",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Prendre",
    "grammarFocus": "Prendre no presente",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v5-048",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 9 e 10",
    "grammarFocus": "Lições 49–59: ouvir, produzir e falar",
    "theme": "Tema 10: Café da manhã",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês tomam café da manhã num café do bairro."
  },
  {
    "id": "fr-a1-v6-013",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "O que tem na geladeira?",
    "grammarFocus": "Decidir o jantar com o que tem em casa",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-014",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Boire",
    "grammarFocus": "Boire no presente",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-015",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Pas de viande",
    "grammarFocus": "Pas de depois da negação: pas de pain, pas d'eau",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-016",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Na cozinha",
    "grammarFocus": "Vocabulário: la casserole, le four, l'huile, le sel",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-017",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Nous mangeons",
    "grammarFocus": "Verbos em -ger e -cer: manger, commencer",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-018",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Preparar o jantar",
    "grammarFocus": "Combinar o cardápio e dividir as tarefas",
    "theme": "Tema 11: Cozinhar em casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille preparam o jantar com o que há na cozinha."
  },
  {
    "id": "fr-a1-v6-019",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Entre, fais comme chez toi",
    "grammarFocus": "Receber e ser recebido em casa",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v6-020",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Moi, toi, lui",
    "grammarFocus": "Pronomes tônicos: moi, toi, lui, elle, nous, vous, eux",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v6-021",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Chez moi",
    "grammarFocus": "Chez + pessoa: chez moi, chez Camille, chez le médecin",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v6-022",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Mettre",
    "grammarFocus": "Mettre no presente: mettre la table, mettre un pull",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v6-023",
    "language": "fr",
    "level": "A1",
    "tag": "EXPR",
    "uiTitle": "Moi aussi, moi non plus",
    "grammarFocus": "Concordar e discordar: moi aussi, moi non plus, moi si",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v6-024",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 11 e 12",
    "grammarFocus": "Lições 61–71: ouvir, produzir e falar",
    "theme": "Tema 12: Visitar um amigo",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille convida você para um jantar na casa dela."
  },
  {
    "id": "fr-a1-v5-049",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Na feira",
    "grammarFocus": "Diálogo na feira: perguntar o preço e a quantidade",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-050",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Frutas e legumes",
    "grammarFocus": "Vocabulário de frutas, legumes e embalagens",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-051",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Combien?",
    "grammarFocus": "Combien e medidas: un kilo de, une bouteille de, un paquet de",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-052",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Números até 1000 e preços",
    "grammarFocus": "Números de 100 a 1000 e preços em dólares canadenses",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-053",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Vouloir",
    "grammarFocus": "Vouloir no presente",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-054",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "A lista de compras",
    "grammarFocus": "Comprar tudo da lista na feira",
    "theme": "Tema 13: Feira e supermercado",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você faz as compras da semana na feira e no supermercado."
  },
  {
    "id": "fr-a1-v5-055",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Na loja de roupas",
    "grammarFocus": "Diálogo na loja: tamanho, cor e provador",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v5-056",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Roupas e cores",
    "grammarFocus": "Vocabulário de roupas e cores",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v5-057",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Un pull noir",
    "grammarFocus": "Adjetivos: concordância em gênero e número",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v5-058",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Une petite robe noire",
    "grammarFocus": "Lugar do adjetivo: depois do nome; antes dele, petit, grand, bon, beau",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v5-059",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Ce, cet, cette, ces",
    "grammarFocus": "Adjetivos demonstrativos: ce, cet, cette, ces",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v5-060",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 13 e 14",
    "grammarFocus": "Lições 73–83: ouvir, produzir e falar",
    "theme": "Tema 14: Roupas e compras",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você vai às compras numa loja de departamento."
  },
  {
    "id": "fr-a1-v6-025",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Como ele é?",
    "grammarFocus": "Descrever alguém para um amigo",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-026",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Aparência e personalidade",
    "grammarFocus": "Vocabulário: brun, blond, mince, timide, drôle",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-027",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Heureux, heureuse",
    "grammarFocus": "Femininos em -euse e -ive: heureux, sportif",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-028",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Blanc, blanche",
    "grammarFocus": "Femininos irregulares: blanche, longue, gentille",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-029",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Un bel homme",
    "grammarFocus": "Três formas no singular: beau, nouveau, vieux (bel, nouvel, vieil)",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-030",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Quem é quem na foto",
    "grammarFocus": "Descrever uma pessoa até o amigo adivinhar",
    "theme": "Tema 15: Aparência e personalidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Camille mostra fotos do grupo de amigos e você tenta adivinhar quem é quem."
  },
  {
    "id": "fr-a1-v6-031",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "C'est trop cher!",
    "grammarFocus": "Pechinchar numa feira de antiguidades",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v6-032",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Très ou beaucoup?",
    "grammarFocus": "Intensidade: très, beaucoup",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v6-033",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Trop de, assez de",
    "grammarFocus": "Quantidade: un peu de, assez de, beaucoup de, trop de",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v6-034",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Payer, essayer",
    "grammarFocus": "Verbos em -yer: payer, essayer, envoyer",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v6-035",
    "language": "fr",
    "level": "A1",
    "tag": "EXPR",
    "uiTitle": "Comme c'est beau!",
    "grammarFocus": "Exclamações: quel…!, comme c'est…!, qu'est-ce que c'est…!",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v6-036",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 15 e 16",
    "grammarFocus": "Lições 85–95: ouvir, produzir e falar",
    "theme": "Tema 16: Passeio no mercado de pulgas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês procuram objetos antigos e boas ofertas numa feira de antiguidades."
  },
  {
    "id": "fr-a1-v5-061",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Marcar um encontro",
    "grammarFocus": "Combinar um encontro com os dias da semana",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-062",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Os meses",
    "grammarFocus": "Meses do ano",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-063",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Le 14 juillet",
    "grammarFocus": "Datas: le + número + mês",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-064",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Quel jour?",
    "grammarFocus": "Interrogativos quel, quelle, quels, quelles",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-065",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Hier, aujourd'hui, demain",
    "grammarFocus": "Marcadores de tempo: hier, aujourd'hui, demain, la semaine prochaine",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-066",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Minha agenda",
    "grammarFocus": "Organizar a agenda da semana com Camille",
    "theme": "Tema 17: Calendário e datas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você e Camille combinam encontros e datas."
  },
  {
    "id": "fr-a1-v5-067",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Que tempo faz?",
    "grammarFocus": "O tempo em cada estação: en été, en automne, en hiver, au printemps",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-068",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Faire",
    "grammarFocus": "Faire no presente e expressões: faire les courses, faire du sport",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-069",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Il fait beau",
    "grammarFocus": "Clima: il fait beau, froid, chaud; il pleut, il neige",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-070",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Est-ce que…?",
    "grammarFocus": "Perguntas sim/não com est-ce que e com entonação",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-071",
    "language": "fr",
    "level": "A1",
    "tag": "PRON",
    "uiTitle": "O R francês",
    "grammarFocus": "O som do R francês",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-072",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 17 e 18",
    "grammarFocus": "Lições 97–107: ouvir, produzir e falar",
    "theme": "Tema 18: Clima e estações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "O tempo em Paris muda e vocês planejam passeios."
  },
  {
    "id": "fr-a1-v5-073",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Pedindo direções",
    "grammarFocus": "Pedir e dar direções na rua",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-074",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Lugares da cidade",
    "grammarFocus": "Vocabulário da cidade: la boulangerie, la pharmacie, la mairie, le musée",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-075",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Tournez à gauche",
    "grammarFocus": "Imperativo afirmativo: tourne, tournez, allons",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-076",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "À côté de, en face de",
    "grammarFocus": "Preposições de lugar com de: près de, loin de, à côté de, en face de",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-077",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "La deuxième rue",
    "grammarFocus": "Números ordinais: premier, deuxième, troisième",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-078",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Guiar um turista",
    "grammarFocus": "Explicar o caminho até um lugar do bairro",
    "theme": "Tema 19: Cidade e direções",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você explora o bairro e aprende a se orientar."
  },
  {
    "id": "fr-a1-v5-079",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "O que você faz?",
    "grammarFocus": "Falar da profissão",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-080",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Profissões",
    "grammarFocus": "Vocabulário de profissões e locais de trabalho (masculino e feminino)",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-081",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Qui? Qu'est-ce que?",
    "grammarFocus": "Perguntar por pessoas e coisas: qui, qu'est-ce que, quoi",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-082",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Quand? Comment?",
    "grammarFocus": "Perguntar com quand, comment e où + est-ce que",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-083",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Je viens du Brésil",
    "grammarFocus": "Venir no presente e a origem (je viens du Brésil, de São Paulo)",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-084",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 19 e 20",
    "grammarFocus": "Lições 109–119: ouvir, produzir e falar",
    "theme": "Tema 20: Trabalho e profissões",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conhece os colegas do seu novo trabalho."
  },
  {
    "id": "fr-a1-v5-085",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "O que você gosta de fazer?",
    "grammarFocus": "Gostos e hobbies",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-086",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "J'aime nager",
    "grammarFocus": "Aimer, adorer, détester + infinitivo e + artigo definido",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-087",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Hobbies e esportes",
    "grammarFocus": "Vocabulário de hobbies e esportes",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-088",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Jouer au foot, faire du vélo",
    "grammarFocus": "Jouer à / jouer de / faire de",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-089",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Pouvoir",
    "grammarFocus": "Pouvoir no presente: capacidade e permissão",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-090",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Encontrar um parceiro de hobby",
    "grammarFocus": "Descobrir hobbies em comum",
    "theme": "Tema 21: Tempo livre e gostos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta o que gosta de fazer no tempo livre."
  },
  {
    "id": "fr-a1-v5-091",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Qual é o plano?",
    "grammarFocus": "Combinar programa do fim de semana",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-092",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Je vais visiter",
    "grammarFocus": "Futur proche: aller + infinitivo (afirmativo e negativo)",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-093",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Sortir, partir, dormir",
    "grammarFocus": "Sortir, partir e dormir no presente",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-094",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Programas na cidade",
    "grammarFocus": "Vocabulário de lazer: le cinéma, le concert, l'exposition",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-095",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "On y va?",
    "grammarFocus": "On no lugar de nous no francês falado",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-096",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 21 e 22",
    "grammarFocus": "Lições 121–131: ouvir, produzir e falar",
    "theme": "Tema 22: Planos do fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês combinam o que fazer no fim de semana."
  },
  {
    "id": "fr-a1-v5-097",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Ao telefone",
    "grammarFocus": "Diálogo ao telefone: Allô? C'est de la part de qui?",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-098",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Je suis en train de",
    "grammarFocus": "Être en train de + infinitivo: ação em andamento",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-099",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Je viens d'arriver",
    "grammarFocus": "Passado recente: venir de + infinitivo",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-100",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Dire",
    "grammarFocus": "Dire no presente",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-101",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Celular e mensagens",
    "grammarFocus": "Vocabulário de telefone e mensagens",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-102",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Deixar um recado",
    "grammarFocus": "Ligar e deixar um recado",
    "theme": "Tema 23: Telefone e mensagens",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você liga, manda mensagens e conta o que está fazendo."
  },
  {
    "id": "fr-a1-v5-103",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Não estou bem",
    "grammarFocus": "Dizer que não se sente bem",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v5-104",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "O corpo",
    "grammarFocus": "Vocabulário do corpo humano",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v5-105",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "J'ai mal à la tête",
    "grammarFocus": "Avoir mal à + contrações: au ventre, à la tête, aux dents",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v5-106",
    "language": "fr",
    "level": "A1",
    "tag": "EXPR",
    "uiTitle": "Au secours!",
    "grammarFocus": "Frases de emergência: Au secours! Appelez une ambulance!",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v5-107",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Savoir",
    "grammarFocus": "Savoir no presente: je sais, je ne sais pas",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v5-108",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 23 e 24",
    "grammarFocus": "Lições 133–143: ouvir, produzir e falar",
    "theme": "Tema 24: Corpo e saúde básica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você não se sente bem e precisa explicar o que tem."
  },
  {
    "id": "fr-a1-v6-037",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Primeira aula",
    "grammarFocus": "Se inscrever num curso",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-038",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Lire, écrire",
    "grammarFocus": "Lire e écrire no presente",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-039",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Je dois étudier",
    "grammarFocus": "Devoir no presente: obrigação",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-040",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Na sala de aula",
    "grammarFocus": "Vocabulário: le cahier, le stylo, le devoir, la leçon",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-041",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Le lundi, le matin",
    "grammarFocus": "Dia único × hábito: lundi, le lundi, le matin",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-042",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Montar a rotina de estudo",
    "grammarFocus": "Combinar horários e tarefas do curso",
    "theme": "Tema 25: Aula de francês",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você começa um curso de francês no bairro."
  },
  {
    "id": "fr-a1-v6-043",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Por que Paris?",
    "grammarFocus": "Conversar com alguém novo",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v6-044",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Pourquoi? Parce que…",
    "grammarFocus": "Perguntar e explicar o motivo: pourquoi, parce que",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v6-045",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Pour apprendre",
    "grammarFocus": "Dizer o objetivo: pour + infinitivo",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v6-046",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Voir, croire",
    "grammarFocus": "Voir e croire no presente: je vois, je crois que",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v6-047",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Avez-vous…?",
    "grammarFocus": "Pergunta com inversão: avez-vous, êtes-vous, voulez-vous",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v6-048",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 25 e 26",
    "grammarFocus": "Lições 145–155: ouvir, produzir e falar",
    "theme": "Tema 26: Fazer amigos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Num café, Camille apresenta colegas curiosos sobre a sua vida."
  },
  {
    "id": "fr-a1-v5-109",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Une table pour deux",
    "grammarFocus": "Diálogo no restaurante: reservar, pedir e pagar",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-110",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "Tu ou vous?",
    "grammarFocus": "Tu × vous: quando usar cada um",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-111",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "O cardápio",
    "grammarFocus": "Vocabulário do cardápio: entrée, plat, dessert, cuisson",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-112",
    "language": "fr",
    "level": "A1",
    "tag": "VERB",
    "uiTitle": "Apprendre, comprendre",
    "grammarFocus": "A família de prendre: apprendre, comprendre",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-113",
    "language": "fr",
    "level": "A1",
    "tag": "EXPR",
    "uiTitle": "C'est délicieux!",
    "grammarFocus": "Elogiar e reclamar com educação: c'est délicieux, il manque…",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-114",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Jantar completo",
    "grammarFocus": "Pedir um jantar completo e pagar a conta",
    "theme": "Tema 27: No restaurante",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês jantam num bistrô para comemorar."
  },
  {
    "id": "fr-a1-v5-115",
    "language": "fr",
    "level": "A1",
    "tag": "DIAL",
    "uiTitle": "Um mês em Paris",
    "grammarFocus": "Contar a nova vida no presente e com o futur proche",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a1-v5-116",
    "language": "fr",
    "level": "A1",
    "tag": "GRAM",
    "uiTitle": "En France, au Brésil",
    "grammarFocus": "Preposições com países e cidades: en, au, aux, à",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a1-v5-117",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Países e nacionalidades",
    "grammarFocus": "Vocabulário de países e nacionalidades",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a1-v5-118",
    "language": "fr",
    "level": "A1",
    "tag": "VOC",
    "uiTitle": "Mille dollars",
    "grammarFocus": "Números acima de 1000: anos, aluguel e salário",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a1-v5-119",
    "language": "fr",
    "level": "A1",
    "tag": "MISS",
    "uiTitle": "Apresentação final A1",
    "grammarFocus": "Apresentar-se, sua rotina e seus planos",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a1-v5-120",
    "language": "fr",
    "level": "A1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 27 e 28",
    "grammarFocus": "Lições 157–167: ouvir, produzir e falar",
    "theme": "Tema 28: Fechamento A1: minha vida nova",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um mês depois, você conta como está a nova vida em Paris."
  },
  {
    "id": "fr-a2-v5-121",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "O que você fez?",
    "grammarFocus": "Contar o fim de semana",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-122",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "J'ai visité",
    "grammarFocus": "Passé composé com avoir: formação com particípio em -é",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-123",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Atividades do fim de semana",
    "grammarFocus": "Vocabulário de lazer e de tarefas de casa",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-124",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "J'ai fait, j'ai pris",
    "grammarFocus": "Particípios irregulares: fait, pris, mis, dit, écrit",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-125",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Le week-end dernier",
    "grammarFocus": "Marcadores do passado: hier, la semaine dernière, il y a deux jours",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-126",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Contar o fim de semana",
    "grammarFocus": "Contar cinco coisas que você fez",
    "theme": "Tema 29: Meu fim de semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Na segunda-feira, você conta para Camille o que fez no fim de semana."
  },
  {
    "id": "fr-a2-v5-127",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Fomos a Lyon",
    "grammarFocus": "Contar uma viagem",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v5-128",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je suis allé",
    "grammarFocus": "Passé composé com être: aller, venir, arriver, partir, sortir",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v5-129",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Elle est partie",
    "grammarFocus": "Concordância do particípio com être: allé, allée, allés, allées",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v5-130",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Avoir ou être?",
    "grammarFocus": "Escolher o auxiliar: avoir × être no passé composé",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v5-131",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Viagem e hospedagem",
    "grammarFocus": "Vocabulário de viagem: le séjour, la gare, l'auberge, visiter",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v5-132",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 29 e 30",
    "grammarFocus": "Lições 169–179: ouvir, produzir e falar",
    "theme": "Tema 30: Uma viagem passada",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta para Camille a viagem que fez para Lyon."
  },
  {
    "id": "fr-a2-v6-049",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Perdi minha mochila",
    "grammarFocus": "Explicar o que perdeu e onde",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-050",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "J'ai eu, j'ai vu",
    "grammarFocus": "Particípios irregulares: eu, été, vu, lu, bu",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-051",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Tu as vu mon sac?",
    "grammarFocus": "Perguntas no passé composé",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-052",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Cor, forma e material",
    "grammarFocus": "Vocabulário: en cuir, en métal, rond, carré",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-053",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "C'est à moi",
    "grammarFocus": "De quem é: c'est à moi, c'est à Camille",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-054",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "No balcão de achados",
    "grammarFocus": "Descrever o objeto e provar que é seu",
    "theme": "Tema 31: Achados e perdidos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você perdeu a mochila no metrô e vai ao balcão de achados e perdidos."
  },
  {
    "id": "fr-a2-v6-055",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Onde sua avó nasceu?",
    "grammarFocus": "Contar a história da família",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v6-056",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je suis né, je suis resté",
    "grammarFocus": "Passé composé com être: naître, rester, tomber, monter, descendre",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v6-057",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Un autre, le même",
    "grammarFocus": "Indefinidos: quelques, un autre, le même",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v6-058",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Fases da vida",
    "grammarFocus": "Vocabulário: la naissance, le mariage, la retraite",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v6-059",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Avant de partir",
    "grammarFocus": "Ordem das ações: avant de + infinitivo",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v6-060",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 31 e 32",
    "grammarFocus": "Lições 181–191: ouvir, produzir e falar",
    "theme": "Tema 32: Histórias de família",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês contam a história das duas famílias."
  },
  {
    "id": "fr-a2-v5-133",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Você não vai acreditar",
    "grammarFocus": "Contar um acontecimento",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-134",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je n'ai pas vu",
    "grammarFocus": "Negação no passé composé: ne… pas",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-135",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je me suis levé",
    "grammarFocus": "Verbos pronominais no passé composé",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-136",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "D'abord, puis, après",
    "grammarFocus": "Conectores de narrativa: d'abord, puis, ensuite, après, finalement",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-137",
    "language": "fr",
    "level": "A2",
    "tag": "PRON",
    "uiTitle": "Je parle ou j'ai parlé?",
    "grammarFocus": "Distinguir de ouvido o presente e o passé composé",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-138",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Relatar um imprevisto",
    "grammarFocus": "Contar algo que deu errado",
    "theme": "Tema 33: Contar o que aconteceu",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Um dia cheio de imprevistos vira uma boa história."
  },
  {
    "id": "fr-a2-v5-139",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Quando eu era criança",
    "grammarFocus": "Lembranças de infância",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-140",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je jouais",
    "grammarFocus": "Imparfait: formação (radical de nous + -ais, -ait…) e être (j'étais)",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-141",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Chaque été",
    "grammarFocus": "Imparfait para hábitos e descrições no passado: chaque été, d'habitude",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-142",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Escola e brincadeiras",
    "grammarFocus": "Vocabulário de infância: l'école, la récré, le jouet, la maîtresse",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-143",
    "language": "fr",
    "level": "A2",
    "tag": "EXPR",
    "uiTitle": "Avant, maintenant",
    "grammarFocus": "Contraste entre o passado e o presente: avant × maintenant",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-144",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 33 e 34",
    "grammarFocus": "Lições 193–203: ouvir, produzir e falar",
    "theme": "Tema 34: Infância e lembranças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês trocam lembranças de infância no Brasil e na França."
  },
  {
    "id": "fr-a2-v5-145",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Il faisait nuit quand…",
    "grammarFocus": "Contar uma história com cenário e acontecimentos",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-146",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Imparfait ou passé composé?",
    "grammarFocus": "Imparfait (cenário, descrição) × passé composé (ação, evento)",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-147",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Soudain, pendant que",
    "grammarFocus": "Gatilhos de cada tempo: pendant que, quand, tout à coup, soudain",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-148",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Sentimentos",
    "grammarFocus": "Vocabulário de emoções: content, déçu, surpris, inquiet",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-149",
    "language": "fr",
    "level": "A2",
    "tag": "PRON",
    "uiTitle": "Je sais pas",
    "grammarFocus": "Francês falado: a queda do ne e as formas t'as, t'es",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-150",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Contar uma história",
    "grammarFocus": "Narrar um episódio com cenário e acontecimentos",
    "theme": "Tema 35: Uma história completa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você aprende a contar uma história com cenário e ação."
  },
  {
    "id": "fr-a2-v5-151",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Lequel tu préfères?",
    "grammarFocus": "Escolher entre produtos: lequel, laquelle",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-152",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Plus cher que",
    "grammarFocus": "Comparativo: plus… que, moins… que, aussi… que",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-153",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Le plus cher",
    "grammarFocus": "Superlativo: le plus, le moins",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-154",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Meilleur ou mieux?",
    "grammarFocus": "Bon, meilleur × bien, mieux",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-155",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Compras online",
    "grammarFocus": "Vocabulário de compras online: la livraison, le panier, le retour",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-156",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 35 e 36",
    "grammarFocus": "Lições 205–215: ouvir, produzir e falar",
    "theme": "Tema 36: Comparar e escolher",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam produtos para comprar pela internet."
  },
  {
    "id": "fr-a2-v5-157",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "O dia da mudança",
    "grammarFocus": "Organizar uma mudança",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-158",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Finir, choisir",
    "grammarFocus": "Verbos em -ir do 2º grupo: presente e particípio (fini, choisi)",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-159",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Vendre, attendre",
    "grammarFocus": "Verbos em -re: presente e particípio (vendu, attendu)",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-160",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Mudança e bairro",
    "grammarFocus": "Vocabulário: déménager, le carton, le voisin, le quartier",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-161",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Tout, toute, tous",
    "grammarFocus": "Tout como adjetivo: tout, toute, tous, toutes",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-162",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Anunciar o apartamento antigo",
    "grammarFocus": "Descrever e anunciar um apartamento",
    "theme": "Tema 37: Mudança de casa",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você se muda para um apartamento maior em outro bairro."
  },
  {
    "id": "fr-a2-v5-163",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Na estação",
    "grammarFocus": "Comprar a passagem e achar o trem",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-164",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je le prends",
    "grammarFocus": "Pronomes COD: le, la, l', les",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-165",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je l'ai prise",
    "grammarFocus": "COD no passé composé: posição e concordância",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-166",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Trem e viagem",
    "grammarFocus": "Vocabulário: le quai, la voie, le retard, l'aller-retour",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-167",
    "language": "fr",
    "level": "A2",
    "tag": "PRON",
    "uiTitle": "Avisos da estação",
    "grammarFocus": "Compreender avisos e anúncios de estação",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-168",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 37 e 38",
    "grammarFocus": "Lições 217–227: ouvir, produzir e falar",
    "theme": "Tema 38: Na estação de trem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você viaja de trem para o interior da França."
  },
  {
    "id": "fr-a2-v5-169",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Um presente para Camille",
    "grammarFocus": "Escolher e dar um presente",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-170",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je lui donne",
    "grammarFocus": "Pronomes COI: me, te, lui, nous, vous, leur",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-171",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Le ou lui?",
    "grammarFocus": "COD × COI e os verbos com à (téléphoner à, parler à, demander à)",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-172",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Presentes e ocasiões",
    "grammarFocus": "Vocabulário de presentes e de festas",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-173",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Offrir, ouvrir",
    "grammarFocus": "Offrir e ouvrir: presente e particípio (offert, ouvert)",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-174",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Pedir um favor",
    "grammarFocus": "Pedir e oferecer favores",
    "theme": "Tema 39: Presentes e favores",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "É aniversário de Camille e você prepara uma surpresa."
  },
  {
    "id": "fr-a2-v5-175",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "No consultório",
    "grammarFocus": "Consulta médica",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-176",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Reposez-vous",
    "grammarFocus": "Imperativo dos verbos pronominais: repose-toi, asseyez-vous",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-177",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Il faut",
    "grammarFocus": "Il faut + infinitivo e il ne faut pas",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-178",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Sintomas e remédios",
    "grammarFocus": "Vocabulário: la fièvre, la toux, l'ordonnance, le comprimé",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-179",
    "language": "fr",
    "level": "A2",
    "tag": "EXPR",
    "uiTitle": "Il vaut mieux",
    "grammarFocus": "Dar conselhos: il vaut mieux, tu devrais (como fórmula)",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-180",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 39 e 40",
    "grammarFocus": "Lições 229–239: ouvir, produzir e falar",
    "theme": "Tema 40: Médico e farmácia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você pega uma gripe e vai ao médico e à farmácia."
  },
  {
    "id": "fr-a2-v5-181",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Abrir uma conta",
    "grammarFocus": "Diálogo no banco",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-182",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "J'y vais",
    "grammarFocus": "Pronome y: lugares e complementos com à",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-183",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "J'en ai deux",
    "grammarFocus": "Pronome en: quantidades e complementos com de",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-184",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Banco e correios",
    "grammarFocus": "Vocabulário: le compte, la carte, le virement, le colis",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-185",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je n'ai plus d'argent",
    "grammarFocus": "Negações: ne… plus, ne… que",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-186",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Enviar um pacote",
    "grammarFocus": "Resolver uma tarefa nos correios",
    "theme": "Tema 41: Banco e correios",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você abre uma conta e manda um pacote para o Brasil."
  },
  {
    "id": "fr-a2-v5-187",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Você já…?",
    "grammarFocus": "Experiências de vida",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-188",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Déjà, jamais, pas encore",
    "grammarFocus": "Advérbios com passé composé: déjà, jamais, pas encore, toujours",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-189",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Ne… rien, ne… personne",
    "grammarFocus": "Negações: ne… rien, ne… personne",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-190",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Aventuras",
    "grammarFocus": "Vocabulário de experiências e aventuras",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-191",
    "language": "fr",
    "level": "A2",
    "tag": "EXPR",
    "uiTitle": "Quelqu'un, quelque chose",
    "grammarFocus": "Indefinidos: quelqu'un, quelque chose, quelque part",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-192",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 41 e 42",
    "grammarFocus": "Lições 241–251: ouvir, produzir e falar",
    "theme": "Tema 42: Experiências de vida",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês comparam as experiências mais marcantes da vida."
  },
  {
    "id": "fr-a2-v5-193",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Desde quando?",
    "grammarFocus": "Contar novidades",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-194",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Depuis",
    "grammarFocus": "Depuis + presente: ação que ainda continua",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-195",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Pendant, il y a",
    "grammarFocus": "Pendant (duração) e il y a (há tempo atrás)",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-196",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Notícias do dia a dia",
    "grammarFocus": "Vocabulário de acontecimentos e notícias do dia a dia",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-197",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Dans deux jours",
    "grammarFocus": "Tempo: dans, en, à partir de, jusqu'à",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-198",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Contar as novidades",
    "grammarFocus": "Atualizar um amigo sobre a sua semana",
    "theme": "Tema 43: Notícias da semana",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você conta as novidades para um amigo que mora longe."
  },
  {
    "id": "fr-a2-v5-199",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Reunião de segunda",
    "grammarFocus": "Planejar a semana no trabalho",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-200",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je travaillerai",
    "grammarFocus": "Futur simple: verbos regulares",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-201",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je serai, j'irai",
    "grammarFocus": "Futur simple: irregulares (être, avoir, aller, faire)",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-202",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Futur simple ou futur proche?",
    "grammarFocus": "Futur simple × futur proche",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-203",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "O escritório",
    "grammarFocus": "Vocabulário do escritório e de reuniões",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-204",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 43 e 44",
    "grammarFocus": "Lições 253–263: ouvir, produzir e falar",
    "theme": "Tema 44: O escritório",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza a semana de trabalho com a equipe."
  },
  {
    "id": "fr-a2-v5-205",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Meu celular quebrou",
    "grammarFocus": "Resolver um problema técnico",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-206",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Rapidement",
    "grammarFocus": "Advérbios em -ment",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-207",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Savoir ou connaître?",
    "grammarFocus": "Connaître no presente e o contraste savoir × connaître",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-208",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Tecnologia",
    "grammarFocus": "Vocabulário: le téléchargement, le mot de passe, l'appli",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-209",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Ne touche pas!",
    "grammarFocus": "Imperativo negativo: ne touche pas, ne t'inquiète pas",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-210",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Ensinar a usar um app",
    "grammarFocus": "Dar instruções passo a passo",
    "theme": "Tema 45: Tecnologia e celular",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Seu celular dá problema e você precisa resolver."
  },
  {
    "id": "fr-a2-v5-211",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Trilha nos Alpes",
    "grammarFocus": "Um passeio na natureza",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-212",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Qui e que",
    "grammarFocus": "Pronomes relativos qui e que",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-213",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Natureza e animais",
    "grammarFocus": "Vocabulário de natureza e animais",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-214",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "C'est ou il est?",
    "grammarFocus": "C'est × il est",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-215",
    "language": "fr",
    "level": "A2",
    "tag": "VERB",
    "uiTitle": "Je pourrai, je viendrai",
    "grammarFocus": "Futur simple: irregulares (pouvoir, venir, voir, devoir)",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-216",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 45 e 46",
    "grammarFocus": "Lições 265–275: ouvir, produzir e falar",
    "theme": "Tema 46: Natureza e animais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Vocês fazem uma trilha nos Alpes."
  },
  {
    "id": "fr-a2-v5-217",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Você vem à festa?",
    "grammarFocus": "Convidar e responder",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-218",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Pourriez-vous…?",
    "grammarFocus": "Formas de cortesia: je voudrais, j'aimerais, pourriez-vous (como fórmulas fixas)",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-219",
    "language": "fr",
    "level": "A2",
    "tag": "VOC",
    "uiTitle": "Festas e celebrações",
    "grammarFocus": "Vocabulário de festas e datas comemorativas",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-220",
    "language": "fr",
    "level": "A2",
    "tag": "EXPR",
    "uiTitle": "Félicitations!",
    "grammarFocus": "Parabenizar e desejar: félicitations, bon anniversaire, meilleurs vœux",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-221",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Essayer de, commencer à",
    "grammarFocus": "Verbos com preposição + infinitivo: commencer à, essayer de, oublier de",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-222",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Organizar a festa",
    "grammarFocus": "Convidar e organizar uma festa",
    "theme": "Tema 47: Festa e convite",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você organiza uma festa no seu apartamento novo."
  },
  {
    "id": "fr-a2-v5-223",
    "language": "fr",
    "level": "A2",
    "tag": "DIAL",
    "uiTitle": "Um dia resolvendo tudo",
    "grammarFocus": "Um dia inteiro resolvendo coisas na cidade",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-a2-v5-224",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Revisão do passado",
    "grammarFocus": "Passé composé (avoir e être) × imparfait",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-a2-v5-225",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Je vais le faire",
    "grammarFocus": "Lugar do pronome com dois verbos: je vais le faire, je peux y aller",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-a2-v5-226",
    "language": "fr",
    "level": "A2",
    "tag": "GRAM",
    "uiTitle": "Plus de monde",
    "grammarFocus": "Comparar quantidades: plus de, moins de, autant de",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-a2-v5-227",
    "language": "fr",
    "level": "A2",
    "tag": "MISS",
    "uiTitle": "Missão final A2",
    "grammarFocus": "Contar uma experiência e fazer planos",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-a2-v5-228",
    "language": "fr",
    "level": "A2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 47 e 48",
    "grammarFocus": "Lições 277–287: ouvir, produzir e falar",
    "theme": "Tema 48: Fechamento A2: já me viro na cidade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Camille"
    },
    "arcSummary": "Você passa um dia inteiro resolvendo coisas sozinho em Paris."
  },
  {
    "id": "fr-b1-v5-229",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "A entrevista",
    "grammarFocus": "Entrevista de emprego",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-230",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "Je travaillerais",
    "grammarFocus": "Conditionnel présent: formação (radical do futuro + terminações do imparfait)",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-231",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Conselho e desejo",
    "grammarFocus": "Conditionnel para dar conselho e dizer um desejo",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-232",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Currículo e carreira",
    "grammarFocus": "Vocabulário: le CV, l'expérience, les compétences, le poste",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-233",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Je suis capable de",
    "grammarFocus": "Expressões para entrevista: je suis capable de, j'ai l'habitude de",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-234",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Responder a uma entrevista",
    "grammarFocus": "Apresentar sua trajetória profissional",
    "theme": "Tema 49: Entrevista de emprego",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você se candidata a uma vaga; Julien, um colega, te ajuda a se preparar."
  },
  {
    "id": "fr-b1-v5-235",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Visita com o proprietário",
    "grammarFocus": "Diálogo com o proprietário",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-236",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Le quartier où",
    "grammarFocus": "Pronome relativo où (lugar e tempo)",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-237",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Dont",
    "grammarFocus": "Pronome relativo dont",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-238",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Contrato de aluguel",
    "grammarFocus": "Vocabulário: le bail, la caution, les charges, le propriétaire",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-239",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Qui, que, où, dont",
    "grammarFocus": "Contraste entre os relativos simples",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-240",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 49 e 50",
    "grammarFocus": "Lições 289–299: ouvir, produzir e falar",
    "theme": "Tema 50: Aluguel e moradia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você procura um apartamento para alugar sozinho."
  },
  {
    "id": "fr-b1-v5-241",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Meus objetivos",
    "grammarFocus": "Metas para o ano",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-242",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Si j'ai le temps",
    "grammarFocus": "Frase condicional real: si + presente, futuro ou imperativo",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-243",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Dès que j'aurai…",
    "grammarFocus": "Quand, dès que, lorsque + futur simple",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-244",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Metas e hábitos",
    "grammarFocus": "Vocabulário de metas, estudo e saúde",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-245",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "J'ai l'intention de",
    "grammarFocus": "Expressões de intenção: compter, avoir l'intention de, envisager de",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-246",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Plano de cinco anos",
    "grammarFocus": "Apresentar seus planos com condições",
    "theme": "Tema 51: Metas e planos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Julien e você definem metas para o próximo ano."
  },
  {
    "id": "fr-b1-v5-247",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Se eu ganhasse na loteria",
    "grammarFocus": "Situações imaginárias",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-248",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Si j'avais…",
    "grammarFocus": "Frase condicional hipotética: si + imparfait, conditionnel présent",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-249",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Real ou hipotético?",
    "grammarFocus": "Si + presente × si + imparfait",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-250",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Sonhos e desejos",
    "grammarFocus": "Vocabulário de sonhos e aspirações",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-251",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "À ta place",
    "grammarFocus": "Dar conselhos: à ta place, je…; si j'étais toi",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-252",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 51 e 52",
    "grammarFocus": "Lições 301–311: ouvir, produzir e falar",
    "theme": "Tema 52: E se…?",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No bar depois do trabalho, vocês imaginam outras vidas."
  },
  {
    "id": "fr-b1-v5-253",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Fofoca no escritório",
    "grammarFocus": "Repassar recados",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-254",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Il dit que",
    "grammarFocus": "Discurso indireto no presente: dire que",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-255",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Il demande si",
    "grammarFocus": "Perguntas indiretas: demander si, demander ce que, demander où",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-256",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Verbos de fala",
    "grammarFocus": "Verbos introdutores: expliquer, répondre, ajouter, affirmer",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-257",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Il paraît que",
    "grammarFocus": "Relatar boatos: il paraît que, on m'a dit que",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-258",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Passar um recado",
    "grammarFocus": "Transmitir uma mensagem telefônica",
    "theme": "Tema 53: O que me disseram",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "No escritório, os recados e as fofocas circulam."
  },
  {
    "id": "fr-b1-v5-259",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Um bairro mais verde",
    "grammarFocus": "Reciclagem e ecologia no bairro",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-260",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "La voix passive",
    "grammarFocus": "Voz passiva: être + particípio no presente e no passé composé",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-261",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Grâce à, à cause de",
    "grammarFocus": "Causa: grâce à (boa), à cause de (ruim)",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-262",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Meio ambiente",
    "grammarFocus": "Vocabulário: le recyclage, les déchets, le réchauffement climatique",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-263",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "On recycle",
    "grammarFocus": "Alternativa à passiva: on + verbo",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-264",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 53 e 54",
    "grammarFocus": "Lições 313–323: ouvir, produzir e falar",
    "theme": "Tema 54: Meio ambiente",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "O bairro lança um projeto de reciclagem e você participa."
  },
  {
    "id": "fr-b1-v5-265",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "O post viralizou",
    "grammarFocus": "Redes sociais",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-266",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Celui, celle, ceux",
    "grammarFocus": "Pronomes demonstrativos: celui, celle, ceux, celles (+ qui, que, de)",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-267",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Celui-ci, celui-là",
    "grammarFocus": "Demonstrativos com -ci e -là",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-268",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Internet e redes",
    "grammarFocus": "Vocabulário: partager, publier, un abonné, le fil d'actualité",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-269",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "À mon avis",
    "grammarFocus": "Dar opinião: à mon avis, je trouve que, selon moi",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-270",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Comentar uma polêmica",
    "grammarFocus": "Opinar sobre um post",
    "theme": "Tema 55: Redes sociais",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um post seu viraliza e gera discussão."
  },
  {
    "id": "fr-b1-v5-271",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Quero que você venha",
    "grammarFocus": "Pedidos e sentimentos entre amigos",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-272",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "Que je parle",
    "grammarFocus": "Subjonctif présent: formação dos verbos regulares",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-273",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "Que je sois",
    "grammarFocus": "Subjonctif présent: irregulares (être, avoir, aller, faire)",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-274",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Il faut que",
    "grammarFocus": "Subjonctif depois de vontade e necessidade: vouloir que, il faut que",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-275",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Je suis content que",
    "grammarFocus": "Subjonctif depois de emoções: être content que, avoir peur que, regretter que",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-276",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 55 e 56",
    "grammarFocus": "Lições 325–335: ouvir, produzir e falar",
    "theme": "Tema 56: Sentimentos e relações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Amizades, saudades e pedidos entre amigos."
  },
  {
    "id": "fr-b1-v5-277",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Você viu esse filme?",
    "grammarFocus": "Comentar filmes e séries",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-278",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "En regardant",
    "grammarFocus": "Gérondif: en + particípio presente (simultaneidade e modo)",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-279",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Cinema e séries",
    "grammarFocus": "Vocabulário: le scénario, la bande-annonce, le personnage, l'épisode",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-280",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Si, tellement, tant",
    "grammarFocus": "Intensidade: si, tellement, tant",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-281",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Ça m'a plu, tu me manques",
    "grammarFocus": "Verbos que invertem a frase: plaire, manquer",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-282",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Recomendar uma série",
    "grammarFocus": "Escrever uma crítica curta",
    "theme": "Tema 57: Cinema e séries",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Vocês discutem filmes e séries franceses."
  },
  {
    "id": "fr-b1-v5-283",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Perdi o voo",
    "grammarFocus": "Resolver imprevistos de viagem",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-284",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "J'avais réservé",
    "grammarFocus": "Plus-que-parfait: formação e uso",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-285",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Os três tempos do passado",
    "grammarFocus": "Passé composé, imparfait e plus-que-parfait na mesma narrativa",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-286",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Problemas de viagem",
    "grammarFocus": "Vocabulário: l'annulation, la correspondance, le remboursement",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-287",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Même si, au lieu de",
    "grammarFocus": "Contraste: même si, au lieu de",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-288",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 57 e 58",
    "grammarFocus": "Lições 337–347: ouvir, produzir e falar",
    "theme": "Tema 58: Imprevistos de viagem",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Uma viagem de trabalho dá errado do começo ao fim."
  },
  {
    "id": "fr-b1-v5-289",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Quero um reembolso",
    "grammarFocus": "Reclamar numa loja",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-290",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Il me le rend",
    "grammarFocus": "Pronomes duplos: a ordem me le, te la, nous les",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-291",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Donne-le-moi",
    "grammarFocus": "Pronomes duplos no imperativo",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-292",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Direitos do consumidor",
    "grammarFocus": "Vocabulário: la garantie, le ticket de caisse, échanger, rembourser",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-293",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Reclamar com educação",
    "grammarFocus": "Fórmulas de reclamação formal",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-294",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Escrever uma reclamação",
    "grammarFocus": "E-mail de reclamação",
    "theme": "Tema 59: Consumo e reclamações",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Um produto chega com defeito e você reclama."
  },
  {
    "id": "fr-b1-v5-295",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Escolhendo um curso",
    "grammarFocus": "Estudos e cursos",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v5-296",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Je pense que / je ne pense pas que",
    "grammarFocus": "Indicativo × subjonctif com verbos de opinião",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v5-297",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Pour que, avant que",
    "grammarFocus": "Conjunções com subjonctif: pour que, avant que, à condition que",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v5-298",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Estudos",
    "grammarFocus": "Vocabulário: l'inscription, le diplôme, la licence, le master",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v5-299",
    "language": "fr",
    "level": "B1",
    "tag": "CULT",
    "uiTitle": "O sistema escolar francês",
    "grammarFocus": "École, collège, lycée e o bac",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v5-300",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 59 e 60",
    "grammarFocus": "Lições 349–359: ouvir, produzir e falar",
    "theme": "Tema 60: Educação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você pensa em fazer um curso numa universidade francesa."
  },
  {
    "id": "fr-b1-v6-061",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Barulho de madrugada",
    "grammarFocus": "Conversar com o vizinho sobre um problema",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-062",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Je veux que tu partes",
    "grammarFocus": "Subjonctif × infinitivo: je veux partir, je veux que tu partes",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-063",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "Que je puisse",
    "grammarFocus": "Subjonctif présent: irregulares (pouvoir, savoir, vouloir, venir)",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-064",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "O prédio",
    "grammarFocus": "Vocabulário: le palier, le syndic, le bruit, le gardien",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-065",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Je le lui ai dit",
    "grammarFocus": "Pronomes duplos: le lui, la leur, lui en",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-066",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Resolver com o vizinho",
    "grammarFocus": "Pedir uma mudança sem brigar",
    "theme": "Tema 61: Vida em condomínio",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Barulho no prédio: você e Julien resolvem o problema com um vizinho."
  },
  {
    "id": "fr-b1-v6-067",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Na locadora",
    "grammarFocus": "Alugar e devolver um carro",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v6-068",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Na estrada",
    "grammarFocus": "Vocabulário: le permis, l'essence, le péage, l'autoroute",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v6-069",
    "language": "fr",
    "level": "B1",
    "tag": "VERB",
    "uiTitle": "J'ai sorti la voiture",
    "grammarFocus": "Verbos com avoir e com être: sortir, monter, passer",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v6-070",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Je pense à lui, j'y pense",
    "grammarFocus": "Pessoa × coisa: penser à lui, y penser, en parler",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v6-071",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Ni… ni, aucun",
    "grammarFocus": "Negações: ni… ni, aucun",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v6-072",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 61 e 62",
    "grammarFocus": "Lições 361–371: ouvir, produzir e falar",
    "theme": "Tema 62: Alugar um carro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você e Julien alugam um carro para viajar no feriado."
  },
  {
    "id": "fr-b1-v5-301",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Cuidar de si",
    "grammarFocus": "Hábitos saudáveis",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-302",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Le mien, la tienne",
    "grammarFocus": "Pronomes possessivos: le mien, le tien, le sien",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-303",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Chacun, plusieurs",
    "grammarFocus": "Indefinidos: chaque, chacun, plusieurs, certains",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-304",
    "language": "fr",
    "level": "B1",
    "tag": "VOC",
    "uiTitle": "Bem-estar",
    "grammarFocus": "Vocabulário: le sommeil, le stress, la méditation",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-305",
    "language": "fr",
    "level": "B1",
    "tag": "CULT",
    "uiTitle": "O sistema de saúde francês",
    "grammarFocus": "Carte Vitale, médecin traitant, mutuelle",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-306",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Conselhos de bem-estar",
    "grammarFocus": "Dar e pedir conselhos de saúde",
    "theme": "Tema 63: Saúde e bem-estar",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Você muda hábitos para viver melhor."
  },
  {
    "id": "fr-b1-v5-307",
    "language": "fr",
    "level": "B1",
    "tag": "DIAL",
    "uiTitle": "Um ano na França",
    "grammarFocus": "Balanço de um ano",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b1-v5-308",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Comme, puisque, car",
    "grammarFocus": "Conectores de causa: comme, puisque, car",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b1-v5-309",
    "language": "fr",
    "level": "B1",
    "tag": "GRAM",
    "uiTitle": "Revisão do subjonctif",
    "grammarFocus": "Revisão do subjonctif: vontade, emoção, opinião e conjunções",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b1-v5-310",
    "language": "fr",
    "level": "B1",
    "tag": "EXPR",
    "uiTitle": "Donc, pourtant, alors que",
    "grammarFocus": "Conectores de consequência e contraste: donc, pourtant, alors que",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b1-v5-311",
    "language": "fr",
    "level": "B1",
    "tag": "MISS",
    "uiTitle": "Missão final B1",
    "grammarFocus": "Argumentar e narrar com nuance",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b1-v5-312",
    "language": "fr",
    "level": "B1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 63 e 64",
    "grammarFocus": "Lições 373–383: ouvir, produzir e falar",
    "theme": "Tema 64: Fechamento B1: me explico com nuance",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Julien"
    },
    "arcSummary": "Depois de um ano, você faz um balanço da vida na França."
  },
  {
    "id": "fr-b2-v5-313",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "O debate na TV",
    "grammarFocus": "Debate sobre um tema social",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-314",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Bien que",
    "grammarFocus": "Concessão com subjonctif: bien que, quoique",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-315",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Je doute que",
    "grammarFocus": "Subjonctif depois de dúvida e possibilidade: douter que, il est possible que, je ne crois pas que",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-316",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Sociedade",
    "grammarFocus": "Vocabulário: l'inégalité, la réforme, le citoyen",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-317",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Certes… mais",
    "grammarFocus": "Concessão: certes, il est vrai que, malgré",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-318",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Defender um ponto de vista",
    "grammarFocus": "Tese, concessão e conclusão",
    "theme": "Tema 65: Debates na sociedade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène, uma jornalista, te convida para um debate."
  },
  {
    "id": "fr-b2-v5-319",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "A nova descoberta",
    "grammarFocus": "Comentar uma descoberta científica",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-320",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Sera construit",
    "grammarFocus": "Voz passiva no futuro e com modais",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-321",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Ça se vend bien",
    "grammarFocus": "Passiva pronominal: se vendre, se faire, se dire",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-322",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Ciência",
    "grammarFocus": "Vocabulário científico: la recherche, l'expérience, la découverte",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-323",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Découvrir → la découverte",
    "grammarFocus": "Nominalização: do verbo ao substantivo",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-324",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 65 e 66",
    "grammarFocus": "Lições 385–395: ouvir, produzir e falar",
    "theme": "Tema 66: Ciência e tecnologia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês comentam uma descoberta científica recente."
  },
  {
    "id": "fr-b2-v5-325",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Eu deveria ter…",
    "grammarFocus": "Arrependimentos",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-326",
    "language": "fr",
    "level": "B2",
    "tag": "VERB",
    "uiTitle": "J'aurais dû",
    "grammarFocus": "Conditionnel passé: formação e uso",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-327",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Si j'avais su",
    "grammarFocus": "Si + plus-que-parfait, conditionnel passé",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-328",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Os três tipos de si",
    "grammarFocus": "Os três tipos de frase com si",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-329",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Si seulement",
    "grammarFocus": "Expressões de arrependimento: j'aurais aimé, tant pis, si seulement",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-330",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "A escolha que mudou tudo",
    "grammarFocus": "Narrar uma decisão e imaginar outro caminho",
    "theme": "Tema 67: Arrependimentos",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène fala das escolhas que mudaram a vida dela."
  },
  {
    "id": "fr-b2-v5-331",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "O futuro da profissão",
    "grammarFocus": "Carreira e futuro",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-332",
    "language": "fr",
    "level": "B2",
    "tag": "VERB",
    "uiTitle": "J'aurai fini",
    "grammarFocus": "Futur antérieur: formação e uso",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-333",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Quand j'aurai fini",
    "grammarFocus": "Futur antérieur com quand, dès que, après que",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-334",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Mercado de trabalho",
    "grammarFocus": "Vocabulário: le chômage, l'embauche, le télétravail",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-335",
    "language": "fr",
    "level": "B2",
    "tag": "VERB",
    "uiTitle": "Après avoir fini",
    "grammarFocus": "Infinitivo passado: après avoir fait, après être parti",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-336",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 67 e 68",
    "grammarFocus": "Lições 397–407: ouvir, produzir e falar",
    "theme": "Tema 68: Mercado de trabalho",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você pensa no futuro da sua carreira."
  },
  {
    "id": "fr-b2-v5-337",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Fechar o acordo",
    "grammarFocus": "Negociação com um cliente",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-338",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Il a dit qu'il viendrait",
    "grammarFocus": "Discurso indireto no passado: concordância dos tempos",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-339",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Il m'a demandé de…",
    "grammarFocus": "Ordens e pedidos no discurso indireto",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-340",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Negócios",
    "grammarFocus": "Vocabulário: le devis, le contrat, la remise, l'échéance",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-341",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "On pourrait envisager",
    "grammarFocus": "Expressões de negociação: on pourrait envisager, sous réserve de",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-342",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Negociar um prazo",
    "grammarFocus": "Negociar condições por e-mail",
    "theme": "Tema 69: Negociação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você negocia um contrato com um cliente difícil."
  },
  {
    "id": "fr-b2-v5-343",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Você leu a manchete?",
    "grammarFocus": "Comentar notícias",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-344",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Se faire couper les cheveux",
    "grammarFocus": "Mandar fazer: faire réparer, se faire couper",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-345",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Manchetes nominais",
    "grammarFocus": "Estilo de manchete: nominalização e passiva",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-346",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Imprensa",
    "grammarFocus": "Vocabulário: le journal, l'éditorial, la source, le fait divers",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-347",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Selon les sources",
    "grammarFocus": "Relatar com distância: selon, d'après, il semblerait que",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-348",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 69 e 70",
    "grammarFocus": "Lições 409–419: ouvir, produzir e falar",
    "theme": "Tema 70: Mídia e manchetes",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te mostra como uma notícia é construída."
  },
  {
    "id": "fr-b2-v5-349",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Choque cultural",
    "grammarFocus": "Diferenças culturais",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-350",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Lequel, laquelle",
    "grammarFocus": "Relativos compostos com preposição: avec lequel, pour laquelle",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-351",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Auquel, duquel",
    "grammarFocus": "Auquel, duquel, à côté duquel",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-352",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Culturas e costumes",
    "grammarFocus": "Vocabulário de culturas e tradições",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-353",
    "language": "fr",
    "level": "B2",
    "tag": "CULT",
    "uiTitle": "A francofonia",
    "grammarFocus": "O francês no Québec, na Bélgica e na África",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-354",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Comparar culturas",
    "grammarFocus": "Comparar costumes do Brasil e da França",
    "theme": "Tema 71: Viagens e culturas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Uma viagem pela francofonia mostra outras culturas."
  },
  {
    "id": "fr-b2-v5-355",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "No museu",
    "grammarFocus": "Visita a uma exposição",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-356",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Fatigant ou fatiguant?",
    "grammarFocus": "Particípio presente × adjetivo verbal",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-357",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Arte",
    "grammarFocus": "Vocabulário: le tableau, l'œuvre, le peintre, la sculpture",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-358",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Ayant fini",
    "grammarFocus": "Particípio composto: ayant fait, étant parti",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-359",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Descrever uma obra",
    "grammarFocus": "Expressões para descrever e interpretar uma obra",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-360",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 71 e 72",
    "grammarFocus": "Lições 421–431: ouvir, produzir e falar",
    "theme": "Tema 72: Arte e criatividade",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Vocês visitam uma exposição no Centre Pompidou."
  },
  {
    "id": "fr-b2-v5-361",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Eleições",
    "grammarFocus": "Conversa sobre eleições",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-362",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Condicionais mistas",
    "grammarFocus": "Si + plus-que-parfait com conditionnel présent",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-363",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Política",
    "grammarFocus": "Vocabulário: le vote, le gouvernement, l'élu, le droit",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-364",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Cependant, en revanche",
    "grammarFocus": "Conectores de oposição: cependant, toutefois, en revanche, néanmoins",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-365",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "D'une part… d'autre part",
    "grammarFocus": "Estruturar argumentos: d'une part… d'autre part, d'ailleurs",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-366",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Um discurso curto",
    "grammarFocus": "Propor uma melhoria para o bairro",
    "theme": "Tema 73: Política e cidadania",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "É época de eleições na França."
  },
  {
    "id": "fr-b2-v5-367",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Por que fazemos isso?",
    "grammarFocus": "Hábitos e comportamento",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-368",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "C'est lui qui",
    "grammarFocus": "Mise en relief: c'est… qui, c'est… que",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-369",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Ce qui, ce que, ce dont",
    "grammarFocus": "Relativos neutros: ce qui, ce que, ce dont",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-370",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Psicologia",
    "grammarFocus": "Vocabulário: la motivation, l'angoisse, le comportement",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-371",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Avant qu'il ne parte",
    "grammarFocus": "Ne explétif: avant qu'il ne parte, j'ai peur qu'il ne pleuve",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-372",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 73 e 74",
    "grammarFocus": "Lições 433–443: ouvir, produzir e falar",
    "theme": "Tema 74: Psicologia e comportamento",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Por que fazemos o que fazemos?"
  },
  {
    "id": "fr-b2-v5-373",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Não leve a sério!",
    "grammarFocus": "Piadas e mal-entendidos",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-374",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Poser un lapin",
    "grammarFocus": "Expressões idiomáticas com animais: poser un lapin, avoir un chat dans la gorge",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-375",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Les carottes sont cuites",
    "grammarFocus": "Expressões idiomáticas com comida: les carottes sont cuites, raconter des salades",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-376",
    "language": "fr",
    "level": "B2",
    "tag": "VOC",
    "uiTitle": "Bouquin, boulot, bagnole",
    "grammarFocus": "Registro familiar × padrão no vocabulário",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-377",
    "language": "fr",
    "level": "B2",
    "tag": "PRON",
    "uiTitle": "Compte, conte, comte",
    "grammarFocus": "Homófonos e trocadilhos: compte, conte, comte; mer, mère, maire",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-378",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Explicar uma expressão",
    "grammarFocus": "Explicar uma expressão francesa para um brasileiro",
    "theme": "Tema 75: Humor e expressões idiomáticas",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Piadas e expressões que só um francês entende."
  },
  {
    "id": "fr-b2-v5-379",
    "language": "fr",
    "level": "B2",
    "tag": "DIAL",
    "uiTitle": "Mesa-redonda",
    "grammarFocus": "Debate com vários pontos de vista",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-b2-v5-380",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Revisão dos modos",
    "grammarFocus": "Subjonctif × indicativo",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-b2-v5-381",
    "language": "fr",
    "level": "B2",
    "tag": "GRAM",
    "uiTitle": "Revisão dos tempos compostos",
    "grammarFocus": "Plus-que-parfait, futur antérieur, conditionnel passé",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-b2-v5-382",
    "language": "fr",
    "level": "B2",
    "tag": "EXPR",
    "uiTitle": "Do familiar ao formal",
    "grammarFocus": "Passar do registro familiar ao formal",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-b2-v5-383",
    "language": "fr",
    "level": "B2",
    "tag": "MISS",
    "uiTitle": "Missão final B2",
    "grammarFocus": "Ensaio argumentativo curto",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-b2-v5-384",
    "language": "fr",
    "level": "B2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 75 e 76",
    "grammarFocus": "Lições 445–455: ouvir, produzir e falar",
    "theme": "Tema 76: Fechamento B2: registro sob controle",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de uma mesa-redonda."
  },
  {
    "id": "fr-c1-v5-385",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "A crise",
    "grammarFocus": "Economia e consumo",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-386",
    "language": "fr",
    "level": "C1",
    "tag": "VERB",
    "uiTitle": "Qu'il ait fait",
    "grammarFocus": "Subjonctif passé: formação e uso",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-387",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Anterioridade com subjonctif",
    "grammarFocus": "Subjonctif passé × subjonctif présent",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-388",
    "language": "fr",
    "level": "C1",
    "tag": "VOC",
    "uiTitle": "Economia",
    "grammarFocus": "Vocabulário: l'inflation, la croissance, le pouvoir d'achat",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-389",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Si bien que",
    "grammarFocus": "Causa e consequência: en raison de, d'où, si bien que, faute de",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-390",
    "language": "fr",
    "level": "C1",
    "tag": "MISS",
    "uiTitle": "Analisar um gráfico",
    "grammarFocus": "Comentar dados econômicos",
    "theme": "Tema 77: Economia e finanças",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène te chama para analisar a economia francesa."
  },
  {
    "id": "fr-c1-v5-391",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "Os limites da ciência",
    "grammarFocus": "Debate ético",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-392",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Peut-être viendra-t-il",
    "grammarFocus": "Inversão estilística: peut-être, sans doute, aussi + inversão",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-393",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Il semblerait que",
    "grammarFocus": "Atenuar uma afirmação: il semblerait que, dans une certaine mesure",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-394",
    "language": "fr",
    "level": "C1",
    "tag": "VOC",
    "uiTitle": "Ética",
    "grammarFocus": "Vocabulário de ética e bioética",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-395",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Quoi qu'il en soit",
    "grammarFocus": "Concessão avançada: quoi que, qui que, où que, si… que",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-396",
    "language": "fr",
    "level": "C1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 77 e 78",
    "grammarFocus": "Lições 457–467: ouvir, produzir e falar",
    "theme": "Tema 78: Ciência e ética",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Um debate sobre os limites da ciência."
  },
  {
    "id": "fr-c1-v5-397",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "Reunião formal",
    "grammarFocus": "Abrir, discordar e fechar uma reunião",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-398",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Soutenu, courant, familier",
    "grammarFocus": "Os registros: soutenu × courant × familier",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-399",
    "language": "fr",
    "level": "C1",
    "tag": "VOC",
    "uiTitle": "Mundo corporativo",
    "grammarFocus": "Vocabulário: la stratégie, l'enjeu, la feuille de route",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-400",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Veuillez agréer",
    "grammarFocus": "Fórmulas de e-mail e de carta formal",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-401",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Autrement dit",
    "grammarFocus": "Reformular e resumir: autrement dit, en d'autres termes, bref",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-402",
    "language": "fr",
    "level": "C1",
    "tag": "MISS",
    "uiTitle": "Apresentar um projeto",
    "grammarFocus": "Apresentar um projeto profissional",
    "theme": "Tema 79: Comunicação profissional",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você conduz reuniões e apresentações formais."
  },
  {
    "id": "fr-c1-v5-403",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "O julgamento",
    "grammarFocus": "Um caso na justiça",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-404",
    "language": "fr",
    "level": "C1",
    "tag": "VOC",
    "uiTitle": "Direito",
    "grammarFocus": "Vocabulário jurídico: le tribunal, la plainte, l'avocat",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-405",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Sous réserve de",
    "grammarFocus": "Estruturas de textos jurídicos: sous réserve de, nonobstant, en vertu de",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-406",
    "language": "fr",
    "level": "C1",
    "tag": "CULT",
    "uiTitle": "Leitura de imprensa",
    "grammarFocus": "Ler a imprensa: manchete, fato e viés",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-407",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Marcadores de posição",
    "grammarFocus": "Marcadores de posicionamento e de crítica",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-408",
    "language": "fr",
    "level": "C1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 79 e 80",
    "grammarFocus": "Lições 469–479: ouvir, produzir e falar",
    "theme": "Tema 80: Imprensa e direito",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Hélène cobre um julgamento e você acompanha."
  },
  {
    "id": "fr-c1-v5-409",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "Clube do livro",
    "grammarFocus": "Discutir um romance",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-410",
    "language": "fr",
    "level": "C1",
    "tag": "VERB",
    "uiTitle": "Il fut, il alla",
    "grammarFocus": "Passé simple: reconhecimento na leitura",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-411",
    "language": "fr",
    "level": "C1",
    "tag": "CULT",
    "uiTitle": "O romance francês",
    "grammarFocus": "Um trecho narrado no passé simple",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-412",
    "language": "fr",
    "level": "C1",
    "tag": "VOC",
    "uiTitle": "Análise literária",
    "grammarFocus": "Vocabulário: le narrateur, l'intrigue, le style",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-413",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Le resto, l'appart",
    "grammarFocus": "Francês falado: truncamento (resto, appart) e verlan básico",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-414",
    "language": "fr",
    "level": "C1",
    "tag": "MISS",
    "uiTitle": "Uma resenha",
    "grammarFocus": "Resenhar um livro ou um filme",
    "theme": "Tema 81: Literatura e cinema",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você entra num clube do livro em Paris."
  },
  {
    "id": "fr-c1-v5-415",
    "language": "fr",
    "level": "C1",
    "tag": "DIAL",
    "uiTitle": "Debate formal",
    "grammarFocus": "Debate estruturado",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c1-v5-416",
    "language": "fr",
    "level": "C1",
    "tag": "GRAM",
    "uiTitle": "Revisão de estilo",
    "grammarFocus": "Inversão, mise en relief e subjonctif passé",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c1-v5-417",
    "language": "fr",
    "level": "C1",
    "tag": "EXPR",
    "uiTitle": "Argumentação superior",
    "grammarFocus": "Conexão e lógica na argumentação",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c1-v5-418",
    "language": "fr",
    "level": "C1",
    "tag": "CULT",
    "uiTitle": "O que você consegue fazer no C1",
    "grammarFocus": "Tudo o que você já consegue fazer em francês no nível C1",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c1-v5-419",
    "language": "fr",
    "level": "C1",
    "tag": "MISS",
    "uiTitle": "Missão final C1",
    "grammarFocus": "Apresentação argumentativa",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c1-v5-420",
    "language": "fr",
    "level": "C1",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 81 e 82",
    "grammarFocus": "Lições 481–491: ouvir, produzir e falar",
    "theme": "Tema 82: Fechamento C1: argumentação e registro",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você participa de um debate formal estruturado."
  },
  {
    "id": "fr-c2-v5-421",
    "language": "fr",
    "level": "C2",
    "tag": "DIAL",
    "uiTitle": "Filosofia no café",
    "grammarFocus": "Discussão filosófica",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-422",
    "language": "fr",
    "level": "C2",
    "tag": "VERB",
    "uiTitle": "Qu'il fût",
    "grammarFocus": "Subjonctif imparfait e plus-que-parfait: reconhecimento literário",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-423",
    "language": "fr",
    "level": "C2",
    "tag": "VOC",
    "uiTitle": "Filosofia",
    "grammarFocus": "Campos lexicais da filosofia e da ética",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-424",
    "language": "fr",
    "level": "C2",
    "tag": "CULT",
    "uiTitle": "Sartre e Camus",
    "grammarFocus": "O existencialismo",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-425",
    "language": "fr",
    "level": "C2",
    "tag": "EXPR",
    "uiTitle": "Densidade abstrata",
    "grammarFocus": "Nominalização abstrata e densidade de estilo",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-426",
    "language": "fr",
    "level": "C2",
    "tag": "MISS",
    "uiTitle": "Defender uma tese",
    "grammarFocus": "Uma tese filosófica curta",
    "theme": "Tema 83: Filosofia",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Conversas filosóficas num café de Saint-Germain."
  },
  {
    "id": "fr-c2-v5-427",
    "language": "fr",
    "level": "C2",
    "tag": "DIAL",
    "uiTitle": "A arte de convencer",
    "grammarFocus": "Discurso persuasivo",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-428",
    "language": "fr",
    "level": "C2",
    "tag": "GRAM",
    "uiTitle": "Plano dialético",
    "grammarFocus": "Tese, antítese e síntese",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-429",
    "language": "fr",
    "level": "C2",
    "tag": "EXPR",
    "uiTitle": "Conectores de persuasão",
    "grammarFocus": "Conectores de alto nível para persuadir",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-430",
    "language": "fr",
    "level": "C2",
    "tag": "GRAM",
    "uiTitle": "Ce livre, je l'adore",
    "grammarFocus": "Ênfase e deslocamento: deslocamento à esquerda e à direita",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-431",
    "language": "fr",
    "level": "C2",
    "tag": "CULT",
    "uiTitle": "O debate cartesiano",
    "grammarFocus": "A argumentação cartesiana no debate francês",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-432",
    "language": "fr",
    "level": "C2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 83 e 84",
    "grammarFocus": "Lições 493–503: ouvir, produzir e falar",
    "theme": "Tema 84: Retórica e argumentação",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A arte de convencer em francês."
  },
  {
    "id": "fr-c2-v5-433",
    "language": "fr",
    "level": "C2",
    "tag": "DIAL",
    "uiTitle": "Comentário de texto",
    "grammarFocus": "Comentário oral de uma cena literária",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-434",
    "language": "fr",
    "level": "C2",
    "tag": "EXPR",
    "uiTitle": "Figuras de linguagem",
    "grammarFocus": "Metáfora, metonímia, antítese, litote",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-435",
    "language": "fr",
    "level": "C2",
    "tag": "CULT",
    "uiTitle": "Baudelaire e Rimbaud",
    "grammarFocus": "A poesia de Baudelaire e de Rimbaud",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-436",
    "language": "fr",
    "level": "C2",
    "tag": "CULT",
    "uiTitle": "L'Étranger",
    "grammarFocus": "Análise de estilo em L'Étranger, de Camus",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-437",
    "language": "fr",
    "level": "C2",
    "tag": "GRAM",
    "uiTitle": "Sintaxe literária",
    "grammarFocus": "Período composto, subordinadas encaixadas e hipérbato",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-438",
    "language": "fr",
    "level": "C2",
    "tag": "MISS",
    "uiTitle": "Comentário literário",
    "grammarFocus": "Comentário dissertativo (estilo bac de français)",
    "theme": "Tema 85: Literatura clássica",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "Você analisa grandes textos da literatura francesa."
  },
  {
    "id": "fr-c2-v5-439",
    "language": "fr",
    "level": "C2",
    "tag": "DIAL",
    "uiTitle": "Sotaques",
    "grammarFocus": "O francês de Paris, de Marselha e do Québec",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-440",
    "language": "fr",
    "level": "C2",
    "tag": "VOC",
    "uiTitle": "O francês no mundo",
    "grammarFocus": "Variações regionais e francofonia",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-441",
    "language": "fr",
    "level": "C2",
    "tag": "VOC",
    "uiTitle": "Argot e verlan",
    "grammarFocus": "Gírias, argot e verlan modernos",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-442",
    "language": "fr",
    "level": "C2",
    "tag": "GRAM",
    "uiTitle": "Mudar de registro",
    "grammarFocus": "Mudança consciente de registro e harmonia de estilo",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-443",
    "language": "fr",
    "level": "C2",
    "tag": "EXPR",
    "uiTitle": "Ler nas entrelinhas",
    "grammarFocus": "Subtexto: ironia, litote e crítica velada",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-444",
    "language": "fr",
    "level": "C2",
    "tag": "REVIEW",
    "uiTitle": "Revisão dos temas 85 e 86",
    "grammarFocus": "Lições 505–515: ouvir, produzir e falar",
    "theme": "Tema 86: Variações da língua",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "O francês muda de Paris a Marselha, do Québec a Dakar."
  },
  {
    "id": "fr-c2-v5-445",
    "language": "fr",
    "level": "C2",
    "tag": "DIAL",
    "uiTitle": "Abrir um debate formal",
    "grammarFocus": "Protocolos de um debate formal",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  },
  {
    "id": "fr-c2-v5-446",
    "language": "fr",
    "level": "C2",
    "tag": "EXPR",
    "uiTitle": "Clarificar e reformular",
    "grammarFocus": "Clarificação e precisão",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  },
  {
    "id": "fr-c2-v5-447",
    "language": "fr",
    "level": "C2",
    "tag": "GRAM",
    "uiTitle": "Síntese gramatical C2",
    "grammarFocus": "Revisão das estruturas avançadas",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  },
  {
    "id": "fr-c2-v5-448",
    "language": "fr",
    "level": "C2",
    "tag": "MISS",
    "uiTitle": "Redação final",
    "grammarFocus": "Fechamento persuasivo e apelo final",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  },
  {
    "id": "fr-c2-v5-449",
    "language": "fr",
    "level": "C2",
    "tag": "MISS",
    "uiTitle": "Apresentação final",
    "grammarFocus": "Apresentação oral e defesa",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  },
  {
    "id": "fr-c2-v5-450",
    "language": "fr",
    "level": "C2",
    "tag": "REVIEW",
    "uiTitle": "Revisão final",
    "grammarFocus": "Lições 511–521: ouvir, produzir e falar",
    "theme": "Tema 87: Avaliação final C2",
    "arcCharacters": {
      "learner": "Lucas",
      "local": "Hélène"
    },
    "arcSummary": "A prova final: você debate e defende suas ideias em francês."
  }
];
