import { getLessonsForLanguage } from '@/lib/curriculum';
import { resolveFrontierLessonId } from '@/lib/curriculum/lessonProgress';
import type { LessonDefinition, UserDocument } from '@/types';

/**
 * Every subject of the grammar guide, written or not, in the order each chapter teaches it.
 * A subject opens when the learner reaches its lesson, so that the guide never runs ahead of
 * the course. docs/gramatica/mapa.md is generated from this list.
 */
export const GRAMMAR_CHAPTERS = {
  nomes: 'Nomes e artigos',
  adjetivos: 'Adjetivos e comparações',
  pronomes: 'Pronomes',
  preposicoes: 'Preposições',
  tempos: 'Tempos verbais',
  verbos: 'Verbos que confundem',
  frase: 'Negação e perguntas',
  ligar: 'Ligar as ideias',
  expressoes: 'Expressões e tom',
} as const;

export type GrammarChapter = keyof typeof GRAMMAR_CHAPTERS;

export type GrammarTopic = {
  /** Part of the address of the page and name of the content file: never changes. */
  id: string;
  /** `guia` explains one subject; `par` compares things that learners mix up. */
  kind: 'guia' | 'par';
  chapter: GrammarChapter;
  title: string;
  /** What the page teaches, in one line. */
  covers: string;
  /** Lesson that opens it: the last one it depends on. */
  lessonId: string;
};

const topic = (
  chapter: GrammarChapter,
  kind: GrammarTopic['kind'],
  id: string,
  title: string,
  covers: string,
  lessonId: string,
): GrammarTopic => ({ id, kind, chapter, title, covers, lessonId });

export const GRAMMAR_TOPICS: readonly GrammarTopic[] = [
  // nomes
  topic('nomes', 'guia', 'genero', 'Masculino ou feminino', 'O gênero dos nomes, os finais que entregam e o que muda do português', 'fr-a1-v6-010'),
  topic('nomes', 'guia', 'artigos-indefinidos', 'Un, une, des', 'Artigos indefinidos e o plural des, que o português costuma deixar de fora', 'fr-a1-v5-020'),
  topic('nomes', 'guia', 'artigos-definidos', "Le, la, l', les", "Artigos definidos, o l' antes de vogal e quando não há artigo", 'fr-a1-v5-023'),
  topic('nomes', 'par', 'un-ou-le', 'Un ou le?', 'Falar de algo pela primeira vez × falar de algo que os dois já conhecem', 'fr-a1-v5-023'),
  topic('nomes', 'guia', 'plural', 'O plural dos nomes', 'Plural em -s, -x e -aux, e o que muda na escrita mas não no som', 'fr-a1-v5-028'),
  topic('nomes', 'guia', 'partitivos', "Du, de la, de l'", 'Partitivos: uma parte ou uma quantidade que não se conta', 'fr-a1-v5-044'),
  topic('nomes', 'par', 'des-ou-de', 'Du pain ou pas de pain?', 'Du, de la e des viram de depois da negação, e a exceção com être', 'fr-a1-v6-015'),
  topic('nomes', 'guia', 'quantidades', 'Quantidades com de', 'Un kilo de, un peu de, assez de, beaucoup de, trop de', 'fr-a1-v6-033'),
  topic('nomes', 'par', 'le-ou-du', "J'aime le café, je bois du café", 'Artigo definido para gostos × partitivo para o que se consome', 'fr-a1-v5-086'),
  topic('nomes', 'par', 'tres-ou-beaucoup', 'Très ou beaucoup?', 'Très com adjetivo e advérbio × beaucoup com verbo, e beaucoup de com nome', 'fr-a1-v6-032'),
  topic('nomes', 'par', 'peu-ou-un-peu', 'Peu ou un peu?', 'Pouco × um pouco, e a diferença de opinião entre os dois', 'fr-a1-v6-033'),
  topic('nomes', 'par', 'jour-ou-journee', 'Jour ou journée?', 'An e année, jour e journée, matin e matinée: contar × viver a duração', 'fr-a1-v6-041'),
  topic('nomes', 'guia', 'tout', 'Tout, toute, tous, toutes', 'Tout antes do nome, sozinho e como advérbio, com o som de tous', 'fr-a2-v5-161'),
  topic('nomes', 'guia', 'indefinidos', 'Quelques, plusieurs, certains', 'Quelques, plusieurs, certains, un autre, le même, aucun', 'fr-b1-v5-303'),
  topic('nomes', 'par', 'chaque-ou-chacun', 'Chaque, chacun ou tous les?', 'Cada um antes do nome × cada um sozinho × todos os', 'fr-b1-v5-303'),
  topic('nomes', 'guia', 'nominalizacao', 'Do verbo ao nome', 'Découvrir e la découverte: transformar ações em nomes', 'fr-b2-v5-323'),

  // adjetivos
  topic('adjetivos', 'guia', 'adjetivos', 'A concordância do adjetivo', 'Masculino, feminino, singular e plural, e o que se ouve', 'fr-a1-v5-057'),
  topic('adjetivos', 'guia', 'lugar-do-adjetivo', 'O lugar do adjetivo', 'Depois do nome e os poucos que vêm antes', 'fr-a1-v5-058'),
  topic('adjetivos', 'guia', 'femininos-irregulares', 'Femininos que mudam mais', 'Heureuse, sportive, blanche, longue, gentille', 'fr-a1-v6-028'),
  topic('adjetivos', 'guia', 'bel-nouvel-vieil', 'Beau, nouveau, vieux', 'As três formas do singular: beau, bel, belle', 'fr-a1-v6-029'),
  topic('adjetivos', 'par', 'neuf-ou-nouveau', 'Neuf ou nouveau?', 'Novo de fábrica × novo para você', 'fr-a1-v6-029'),
  topic('adjetivos', 'par', 'adjetivo-antes-ou-depois', 'Un grand homme, un homme grand', 'Adjetivos que mudam de sentido conforme o lugar', 'fr-a1-v5-058'),
  topic('adjetivos', 'guia', 'demonstrativos', 'Ce, cet, cette, ces', 'Este, esse e aquele em uma palavra só, e o -ci e -là', 'fr-a1-v5-059'),
  topic('adjetivos', 'guia', 'possessivos', 'Mon, ton, son, notre, votre, leur', 'Os possessivos e o mon antes de vogal feminina', 'fr-a1-v5-035'),
  topic('adjetivos', 'par', 'son-ou-leur', 'Son, sa ou leur?', 'Dele, dela, deles e delas em francês', 'fr-a1-v5-035'),
  topic('adjetivos', 'guia', 'comparativo', 'Plus, moins, aussi… que', 'Comparar qualidades', 'fr-a2-v5-152'),
  topic('adjetivos', 'guia', 'superlativo', 'Le plus, le moins', 'O superlativo e o lugar dele na frase', 'fr-a2-v5-153'),
  topic('adjetivos', 'par', 'bon-ou-bien', 'Bon ou bien?', "Adjetivo × advérbio, com c'est bon e c'est bien", 'fr-a2-v5-154'),
  topic('adjetivos', 'par', 'meilleur-ou-mieux', 'Meilleur ou mieux?', 'Os dois “melhor” do francês, e pire e pis', 'fr-a2-v5-154'),
  topic('adjetivos', 'guia', 'comparar-quantidades', 'Plus de, moins de, autant de', 'Comparar quantidades de coisas', 'fr-a2-v5-226'),
  topic('adjetivos', 'par', 'aussi-ou-autant', 'Aussi ou autant?', 'Tão × tanto', 'fr-a2-v5-226'),
  topic('adjetivos', 'guia', 'adverbios-ment', 'Advérbios em -ment', 'Como se formam, as formas -emment e -amment e o lugar na frase', 'fr-a2-v5-206'),
  topic('adjetivos', 'par', 'si-tellement-tant', 'Si, tellement ou tant?', 'Tão e tanto com intensidade', 'fr-b1-v5-280'),
  topic('adjetivos', 'par', 'fatigant-ou-fatiguant', 'Fatigant ou fatiguant?', 'Adjetivo verbal × particípio presente', 'fr-b2-v5-356'),

  // pronomes
  topic('pronomes', 'guia', 'pronomes-sujeito', 'Je, tu, il, elle…', 'Quem faz a ação, e por que o pronome nunca some', 'fr-a1-v5-002'),
  topic('pronomes', 'par', 'on-ou-nous', 'On ou nous?', 'A gente × nós, e a concordância com on', 'fr-a1-v5-095'),
  topic('pronomes', 'par', 'tu-ou-vous', 'Tu ou vous?', 'Com quem usar cada um', 'fr-a1-v5-110'),
  topic('pronomes', 'guia', 'pronomes-tonicos', 'Moi, toi, lui, eux', 'Depois de preposição, sozinho e para dar ênfase', 'fr-a1-v6-020'),
  topic('pronomes', 'par', 'cest-ou-il-y-a', "C'est, il y a ou voilà?", 'Identificar × dizer que existe × mostrar', 'fr-a1-v6-002'),
  topic('pronomes', 'par', 'cest-ou-il-est', "C'est ou il est?", 'Apresentar × descrever, com profissões', 'fr-a2-v5-214'),
  topic('pronomes', 'guia', 'pronomes-cod', 'Le, la, les no lugar do nome', 'O objeto direto e o lugar dele antes do verbo', 'fr-a2-v5-164'),
  topic('pronomes', 'guia', 'pronomes-coi', 'Lui, leur', 'O objeto indireto: a quem', 'fr-a2-v5-170'),
  topic('pronomes', 'par', 'le-ou-lui', 'Le ou lui?', 'Direto × indireto, com os verbos em que o português engana', 'fr-a2-v5-171'),
  topic('pronomes', 'guia', 'pronome-y', 'O pronome y', 'Lugares e complementos com à', 'fr-a2-v5-182'),
  topic('pronomes', 'guia', 'pronome-en', 'O pronome en', 'Quantidades e complementos com de', 'fr-a2-v5-183'),
  topic('pronomes', 'par', 'y-ou-en', 'Y ou en?', 'À × de no lugar do nome', 'fr-a2-v5-183'),
  topic('pronomes', 'guia', 'lugar-do-pronome', 'O lugar do pronome', 'Com um verbo, dois verbos, negação e ordem', 'fr-a2-v5-225'),
  topic('pronomes', 'guia', 'pronomes-duplos', 'Dois pronomes juntos', 'Me le, le lui, lui en: a ordem', 'fr-b1-v6-065'),
  topic('pronomes', 'par', 'lui-ou-y', "Je pense à lui ou j'y pense?", 'Pessoa × coisa depois de à e de de', 'fr-b1-v6-070'),
  topic('pronomes', 'guia', 'quelquun-quelque-chose', "Quelqu'un, quelque chose, quelque part", 'Alguém, algo, em algum lugar e os seus opostos', 'fr-a2-v5-191'),
  topic('pronomes', 'par', 'ce-ou-ca', 'Ce, ça ou cela?', 'Isto, isso e aquilo antes de être e dos outros verbos', 'fr-b1-v5-266'),
  topic('pronomes', 'guia', 'pronomes-demonstrativos', 'Celui, celle, ceux, celles', 'O que, a que, o de, a de, com -ci e -là', 'fr-b1-v5-267'),
  topic('pronomes', 'guia', 'pronomes-possessivos', 'Le mien, le tien, le sien', 'O meu, o seu, o dele', 'fr-b1-v5-302'),
  topic('pronomes', 'par', 'qui-ou-que', 'Qui ou que?', 'Os dois “que” que ligam frases', 'fr-a2-v5-212'),
  topic('pronomes', 'guia', 'relativos', 'Qui, que, où, dont', 'Os relativos simples lado a lado', 'fr-b1-v5-239'),
  topic('pronomes', 'guia', 'relativos-compostos', 'Lequel, auquel, duquel', 'Relativos depois de preposição', 'fr-b2-v5-351'),
  topic('pronomes', 'guia', 'relativos-neutros', 'Ce qui, ce que, ce dont', 'O que, aquilo que, aquilo de que', 'fr-b2-v5-369'),
  topic('pronomes', 'guia', 'mise-en-relief', "C'est… qui, c'est… que", 'Dar destaque a uma parte da frase', 'fr-b2-v5-368'),
  topic('pronomes', 'guia', 'deslocamento', "Ce livre, je l'adore", 'Pôr o assunto no começo ou no fim da frase', 'fr-c2-v5-430'),

  // preposicoes
  topic('preposicoes', 'par', 'a-ou-de', 'À ou de?', 'Lugar e origem, de quem é, para que serve e o que tem dentro', 'fr-a1-v5-017'),
  topic('preposicoes', 'guia', 'contracoes', 'Au, aux, du, des', 'O que se junta com à e de, e o que nunca se junta', 'fr-a1-v5-017'),
  topic('preposicoes', 'guia', 'preposicoes-de-lugar', 'Dans, sur, sous, devant, derrière', 'Onde as coisas estão', 'fr-a1-v5-027'),
  topic('preposicoes', 'par', 'chez-ou-a', 'Chez ou à?', 'Pessoa × lugar: chez le médecin, à la pharmacie', 'fr-a1-v6-021'),
  topic('preposicoes', 'guia', 'lugares-com-de', 'À côté de, en face de, près de', 'Expressões de lugar que pedem de', 'fr-a1-v5-076'),
  topic('preposicoes', 'par', 'dans-ou-sur', 'Dans ou sur?', 'O “em” do português: dans la rue, sur la place, dans le bus', 'fr-a1-v5-076'),
  topic('preposicoes', 'guia', 'pour-infinitivo', 'Pour + verbo', 'Dizer para que você faz algo', 'fr-a1-v6-045'),
  topic('preposicoes', 'guia', 'paises-e-cidades', 'En France, au Brésil, à Paris', 'Países, cidades e de onde você vem', 'fr-a1-v5-116'),
  topic('preposicoes', 'par', 'en-ou-dans', 'En ou dans?', 'En voiture, dans la voiture, en été, dans la maison', 'fr-a1-v5-116'),
  topic('preposicoes', 'par', 'avant-ou-devant', 'Avant ou devant?', 'Antes no tempo × na frente no espaço, e avant de', 'fr-a2-v6-059'),
  topic('preposicoes', 'par', 'depuis-ou-pendant', 'Depuis, pendant ou il y a?', 'Desde e há, durante, e há tanto tempo atrás', 'fr-a2-v5-195'),
  topic('preposicoes', 'par', 'pendant-ou-pour', 'Pendant ou pour?', 'Duração que aconteceu × duração prevista', 'fr-a2-v5-195'),
  topic('preposicoes', 'par', 'dans-ou-en-tempo', 'Dans deux jours ou en deux jours?', 'Daqui a × no prazo de', 'fr-a2-v5-197'),
  topic('preposicoes', 'guia', 'tempo', "De… à, jusqu'à, à partir de, dès", 'Começo e fim no tempo', 'fr-a2-v5-197'),
  topic('preposicoes', 'par', 'pour-ou-par', 'Pour ou par?', 'O “por” e o “para” do português', 'fr-b1-v5-260'),
  topic('preposicoes', 'par', 'grace-a-ou-a-cause-de', 'Grâce à ou à cause de?', 'Causa boa × causa ruim, e em razão de', 'fr-b1-v5-261'),
  topic('preposicoes', 'par', 'entre-ou-parmi', 'Entre ou parmi?', 'Entre dois × no meio de vários', 'fr-b1-v5-303'),

  // tempos
  topic('tempos', 'guia', 'etre-e-avoir', 'Être e avoir no presente', 'Os dois verbos de tudo: ser, estar e ter', 'fr-a1-v5-008'),
  topic('tempos', 'guia', 'presente-er', 'O presente dos verbos em -er', 'As terminações, o som e o presente para o que está acontecendo', 'fr-a1-v5-033'),
  topic('tempos', 'guia', 'er-especiais', 'Verbos em -er que mudam', 'Acheter, préférer, appeler, manger, commencer, payer', 'fr-a1-v6-034'),
  topic('tempos', 'guia', 'verbos-pronominais', "Se lever, s'appeler", 'Verbos com me, te, se', 'fr-a1-v5-039'),
  topic('tempos', 'guia', 'presente-ir-re', 'Finir, partir, vendre', 'O presente dos verbos em -ir e em -re', 'fr-a2-v5-159'),
  topic('tempos', 'guia', 'presente-irregulares', 'Os irregulares do dia a dia', 'Aller, faire, venir, prendre, pouvoir, vouloir, devoir', 'fr-a1-v6-039'),
  topic('tempos', 'guia', 'concordancia-verbal', 'Quem manda no verbo', "On, tout le monde, la plupart, c'est moi qui suis", 'fr-b2-v5-368'),
  topic('tempos', 'guia', 'imperativo', 'O imperativo', 'Pedir, mandar e proibir, com pronomes e verbos pronominais', 'fr-a2-v5-209'),
  topic('tempos', 'guia', 'futur-proche', 'Je vais + verbo', 'O futuro mais usado na conversa', 'fr-a1-v5-092'),
  topic('tempos', 'guia', 'en-train-de', 'Être en train de', 'Estar fazendo: quando dizer e quando o presente basta', 'fr-a1-v5-098'),
  topic('tempos', 'guia', 'passe-recent', 'Venir de + verbo', 'Acabar de fazer algo', 'fr-a1-v5-099'),
  topic('tempos', 'guia', 'passe-compose-avoir', 'O passé composé com avoir', 'Formação, particípios e uso', 'fr-a2-v5-124'),
  topic('tempos', 'guia', 'passe-compose-etre', 'O passé composé com être', 'Aller, venir, verbos pronominais e a concordância', 'fr-a2-v5-135'),
  topic('tempos', 'par', 'avoir-ou-etre', 'Avoir ou être no passado?', 'A escolha do auxiliar e os verbos que aceitam os dois', 'fr-b1-v6-069'),
  topic('tempos', 'guia', 'concordancia-participio', 'A concordância do particípio', 'Com être, com avoir e com os pronominais', 'fr-a2-v5-165'),
  topic('tempos', 'guia', 'imparfait', 'O imparfait', 'Hábitos, descrições e como as coisas eram', 'fr-a2-v5-140'),
  topic('tempos', 'par', 'imparfait-ou-passe-compose', 'Imparfait ou passé composé?', 'Cenário × acontecimento', 'fr-a2-v5-147'),
  topic('tempos', 'guia', 'plus-que-parfait', 'O plus-que-parfait', 'O passado antes do passado', 'fr-b1-v5-284'),
  topic('tempos', 'guia', 'tres-passados', 'Os três passados juntos', 'Passé composé, imparfait e plus-que-parfait na mesma história', 'fr-b1-v5-285'),
  topic('tempos', 'guia', 'futur-simple', 'O futur simple', 'Formação e verbos irregulares', 'fr-a2-v5-215'),
  topic('tempos', 'par', 'futur-proche-ou-simple', 'Futur proche ou futur simple?', 'Vou fazer × farei', 'fr-a2-v5-202'),
  topic('tempos', 'guia', 'futur-anterieur', 'O futur antérieur', 'O que já vai estar feito', 'fr-b2-v5-333'),
  topic('tempos', 'guia', 'conditionnel-present', 'O conditionnel présent', 'Desejo, conselho e gentileza', 'fr-b1-v5-231'),
  topic('tempos', 'guia', 'conditionnel-passe', 'O conditionnel passé', 'O que teria acontecido', 'fr-b2-v5-326'),
  topic('tempos', 'guia', 'subjonctif-formacao', 'O subjonctif: como se forma', 'Verbos regulares e irregulares', 'fr-b1-v5-273'),
  topic('tempos', 'guia', 'subjonctif-usos', 'O subjonctif: quando se usa', 'Vontade, emoção, necessidade e conjunções', 'fr-b1-v5-297'),
  topic('tempos', 'par', 'indicatif-ou-subjonctif', 'Indicatif ou subjonctif?', 'Je pense que × je ne pense pas que, e espérer', 'fr-b2-v5-315'),
  topic('tempos', 'par', 'que-ou-infinitivo', 'Je veux partir ou je veux que tu partes?', 'Uma pessoa × duas pessoas', 'fr-b1-v6-062'),
  topic('tempos', 'guia', 'subjonctif-passe', 'O subjonctif passé', 'Formação e a diferença para o présent', 'fr-c1-v5-387'),
  topic('tempos', 'guia', 'gerondif', 'O gérondif', 'En regardant: ao mesmo tempo e de que jeito', 'fr-b1-v5-278'),
  topic('tempos', 'par', 'gerondif-ou-participe', 'En partant ou partant?', 'Gérondif × participe présent, e ayant fini', 'fr-b2-v5-358'),
  topic('tempos', 'guia', 'infinitivo-passado', 'Après avoir fini', 'Depois de ter feito', 'fr-b2-v5-335'),
  topic('tempos', 'guia', 'voz-passiva', 'A voz passiva', 'Ser feito por alguém, e o on no lugar dela', 'fr-b1-v5-260'),
  topic('tempos', 'guia', 'passiva-pronominal', 'Ça se vend bien', 'A passiva com se', 'fr-b2-v5-321'),
  topic('tempos', 'guia', 'passe-simple', 'O passé simple', 'Reconhecer na leitura', 'fr-c1-v5-410'),
  topic('tempos', 'guia', 'subjonctif-literario', 'O subjonctif dos livros', 'Imparfait e plus-que-parfait do subjonctif, só para reconhecer', 'fr-c2-v5-422'),
  topic('tempos', 'guia', 'tempos-compostos', 'Os tempos compostos lado a lado', 'Plus-que-parfait, futur antérieur, conditionnel passé', 'fr-b2-v5-381'),

  // verbos
  topic('verbos', 'par', 'avoir-ou-etre-expressoes', "J'ai faim: avoir ou être?", 'O que o português diz com estar e o francês com avoir', 'fr-a1-v6-008'),
  topic('verbos', 'par', 'jouer-ou-faire', 'Jouer à, jouer de ou faire de?', 'Esportes, instrumentos e atividades', 'fr-a1-v5-088'),
  topic('verbos', 'par', 'venir-ou-aller', 'Venir ou aller?', 'Vir × ir, do ponto de vista de quem fala', 'fr-a1-v5-083'),
  topic('verbos', 'par', 'partir-sortir-quitter', 'Partir, sortir, quitter ou laisser?', 'Os “sair” e “deixar” do francês', 'fr-a1-v5-093'),
  topic('verbos', 'par', 'dire-parler', 'Dire, parler ou raconter?', 'Dizer, falar e contar', 'fr-a1-v5-100'),
  topic('verbos', 'par', 'voir-regarder', 'Voir ou regarder? Entendre ou écouter?', 'Perceber × prestar atenção', 'fr-a1-v6-046'),
  topic('verbos', 'par', 'apprendre-etudier', 'Apprendre, étudier ou enseigner?', 'Aprender e ensinar com o mesmo verbo', 'fr-a1-v5-112'),
  topic('verbos', 'par', 'rentrer-revenir', 'Rentrer, revenir ou retourner?', 'Os três “voltar”', 'fr-a2-v5-128'),
  topic('verbos', 'par', 'attendre-esperer', 'Attendre ou espérer?', 'Os dois “esperar”', 'fr-a2-v5-159'),
  topic('verbos', 'par', 'devoir-ou-il-faut', 'Devoir ou il faut?', 'Dever × é preciso', 'fr-a2-v5-177'),
  topic('verbos', 'par', 'visiter-ou-voir', 'Visiter ou rendre visite?', 'Lugar × pessoa', 'fr-a2-v5-171'),
  topic('verbos', 'par', 'savoir-ou-connaitre', 'Savoir ou connaître?', 'Saber × conhecer', 'fr-a2-v5-207'),
  topic('verbos', 'guia', 'verbos-a-de-infinitivo', 'Commencer à, essayer de', 'Verbos que pedem à, de ou nada antes do infinitivo', 'fr-a2-v5-221'),
  topic('verbos', 'par', 'demander-ou-poser', 'Demander ou poser une question?', 'Pedir, perguntar e fazer uma pergunta', 'fr-a2-v5-221'),
  topic('verbos', 'par', 'se-souvenir-ou-se-rappeler', 'Se souvenir ou se rappeler?', 'Lembrar de × lembrar', 'fr-a2-v5-221'),
  topic('verbos', 'par', 'apporter-ou-amener', 'Apporter, amener, emporter ou emmener?', 'Trazer e levar coisas e pessoas', 'fr-a2-v5-221'),
  topic('verbos', 'guia', 'verbos-e-preposicoes', 'Verbos e suas preposições', 'Verbos com à, com de e sem nada, comparados ao português', 'fr-b1-v6-070'),
  topic('verbos', 'par', 'penser-a-ou-de', 'Penser à ou penser de?', 'Ter na cabeça × ter uma opinião', 'fr-b1-v6-070'),
  topic('verbos', 'guia', 'manquer-plaire', 'Tu me manques, ça me plaît', 'Verbos que invertem a frase', 'fr-b1-v5-281'),
  topic('verbos', 'par', 'faire-ou-rendre', 'Faire ou rendre?', 'Fazer rir × deixar feliz, e mandar fazer', 'fr-b2-v5-344'),

  // frase
  topic('frase', 'guia', 'negacao', 'Ne… pas', "A negação básica e o n' antes de vogal", 'fr-a1-v5-010'),
  topic('frase', 'par', 'oui-ou-si', 'Oui, si, moi aussi, moi non plus', 'Concordar e discordar conforme a pergunta', 'fr-a1-v6-023'),
  topic('frase', 'guia', 'negacoes', 'Jamais, plus, rien, personne', 'As outras negações e o lugar de cada uma', 'fr-a2-v5-189'),
  topic('frase', 'par', 'plus-ou-ne-plus', 'Plus ou ne… plus?', 'Mais × não mais, e o som do s', 'fr-a2-v5-185'),
  topic('frase', 'par', 'deja-encore-toujours', 'Déjà, encore ou toujours?', 'Já, ainda e sempre, e as respostas negativas', 'fr-a2-v5-188'),
  topic('frase', 'guia', 'ni-aucun', 'Ni… ni, aucun', 'Nem… nem e nenhum', 'fr-b1-v6-071'),
  topic('frase', 'guia', 'ne-expletif', 'O ne que não nega', "Avant qu'il ne parte: reconhecer e não confundir", 'fr-b2-v5-371'),
  topic('frase', 'guia', 'perguntas-sim-nao', 'Perguntas de sim ou não', 'Entonação, est-ce que e o que muda no tom', 'fr-a1-v5-070'),
  topic('frase', 'guia', 'perguntas', 'Qui, que, où, quand, comment', 'As palavras de pergunta com est-ce que', 'fr-a1-v5-082'),
  topic('frase', 'guia', 'quel', 'Quel, quelle, quels, quelles', 'Qual e que antes do nome', 'fr-a1-v5-064'),
  topic('frase', 'par', 'que-quoi-quel', 'Que, quoi ou quel?', 'As três maneiras de perguntar “o quê” e “qual”', 'fr-a1-v5-081'),
  topic('frase', 'guia', 'inversao', 'Perguntas com inversão', 'Avez-vous, y a-t-il e o t entre vogais', 'fr-a1-v6-047'),
  topic('frase', 'par', 'quel-ou-lequel', 'Quel ou lequel?', 'Com o nome × no lugar do nome', 'fr-a2-v5-151'),

  // ligar
  topic('ligar', 'par', 'pourquoi-parce-que', 'Pourquoi ou parce que?', 'Os “porquês” do português em duas palavras, e pour', 'fr-a1-v6-044'),
  topic('ligar', 'guia', 'conectores-narrativa', "D'abord, puis, ensuite, enfin", 'Contar em ordem', 'fr-a2-v5-136'),
  topic('ligar', 'par', 'parce-que-car-comme', 'Parce que, car, comme ou puisque?', 'Explicar a causa, e o lugar de cada um', 'fr-b1-v5-308'),
  topic('ligar', 'par', 'donc-ou-alors', 'Donc ou alors?', 'Consequência × reação e passagem', 'fr-b1-v5-310'),
  topic('ligar', 'par', 'mais-pourtant', 'Mais, pourtant ou par contre?', 'Os contrastes do dia a dia', 'fr-b1-v5-310'),
  topic('ligar', 'par', 'quand-ou-si', 'Quand ou si?', 'Certo que vai acontecer × talvez, e o futuro depois de quand', 'fr-b1-v5-243'),
  topic('ligar', 'par', 'quand-pendant-que', 'Quand, pendant que ou lorsque?', 'No momento em que × enquanto', 'fr-a2-v5-147'),
  topic('ligar', 'guia', 'si-real', 'Si + presente', 'O que pode acontecer de verdade', 'fr-b1-v5-242'),
  topic('ligar', 'guia', 'si-hipotetico', 'Si + imparfait', 'O que você imagina', 'fr-b1-v5-248'),
  topic('ligar', 'guia', 'tres-tipos-de-si', 'Os três tipos de si', 'Real, imaginado e impossível lado a lado', 'fr-b2-v5-328'),
  topic('ligar', 'guia', 'si-mistas', 'Condicionais mistas', 'Passado que muda o presente', 'fr-b2-v5-362'),
  topic('ligar', 'guia', 'discurso-indireto', 'Il dit que, il demande si', 'Contar o que alguém diz ou pergunta', 'fr-b1-v5-255'),
  topic('ligar', 'guia', 'discurso-indireto-passado', "Il a dit qu'il viendrait", 'O que muda nos tempos, nos dias e nas ordens', 'fr-b2-v5-339'),
  topic('ligar', 'par', 'cependant-en-revanche', 'Cependant, en revanche ou néanmoins?', 'Os contrastes da escrita', 'fr-b2-v5-364'),
  topic('ligar', 'par', 'bien-que-ou-meme-si', 'Bien que, même si ou malgré?', 'Embora, mesmo que e apesar de', 'fr-b2-v5-314'),
  topic('ligar', 'guia', 'consequencia', "Si bien que, d'où, faute de", 'Causa e consequência na escrita', 'fr-c1-v5-389'),
  topic('ligar', 'guia', 'argumentar', "D'une part… d'autre part", 'Organizar argumentos', 'fr-b2-v5-365'),
  topic('ligar', 'guia', 'reformular', 'Autrement dit, bref', 'Reformular e resumir', 'fr-c1-v5-401'),
  topic('ligar', 'guia', 'inversao-estilistica', 'Peut-être viendra-t-il', 'A inversão fora das perguntas', 'fr-c1-v5-392'),

  // expressoes
  topic('expressoes', 'guia', 'pedir-com-educacao', "Je voudrais, s'il vous plaît", 'Pedir com gentileza no dia a dia', 'fr-a1-v5-046'),
  topic('expressoes', 'guia', 'expressoes-com-faire', 'Il fait beau, faire les courses', 'Expressões com faire e o tempo que faz', 'fr-a1-v5-069'),
  topic('expressoes', 'guia', 'datas-e-horas', 'Datas e horas', 'Le 14 juillet, il est huit heures, en 2026', 'fr-a1-v5-063'),
  topic('expressoes', 'par', 'lundi-ou-le-lundi', 'Lundi ou le lundi?', 'Esta segunda × toda segunda', 'fr-a1-v6-041'),
  topic('expressoes', 'guia', 'numeros', 'Os números sem susto', '70, 80 e 90, os plurais de cent e vingt, e mille', 'fr-a1-v5-118'),
  topic('expressoes', 'guia', 'frances-falado', 'O francês que se ouve', "Je sais pas, t'as vu, y a: a fala do dia a dia", 'fr-a2-v5-149'),
  topic('expressoes', 'par', 'falsos-amigos', 'Falsos amigos', 'Palavras que parecem portuguesas e enganam', 'fr-a2-v5-208'),
  topic('expressoes', 'guia', 'conselhos-e-intencoes', "Tu devrais, j'ai l'intention de", 'Dar conselho, opinião e falar de planos', 'fr-b1-v5-245'),
  topic('expressoes', 'guia', 'expressoes-animais', 'Poser un lapin', 'Expressões idiomáticas com animais', 'fr-b2-v5-374'),
  topic('expressoes', 'guia', 'expressoes-comida', 'Les carottes sont cuites', 'Expressões idiomáticas com comida', 'fr-b2-v5-375'),
  topic('expressoes', 'par', 'registros', 'Familier, courant ou soutenu?', 'A mesma ideia em três tons', 'fr-c1-v5-398'),
  topic('expressoes', 'guia', 'formulas-formais', 'Veuillez agréer', 'Cartas e e-mails formais', 'fr-c1-v5-400'),];

export function getGrammarTopic(id: string): GrammarTopic | null {
  return GRAMMAR_TOPICS.find((t) => t.id === id) ?? null;
}

const lessons: LessonDefinition[] = getLessonsForLanguage('fr');
const positions = new Map(lessons.map((l, i) => [l.id, i + 1]));

/** Position in the course (1 is the first) of the lesson that opens a subject. */
export function openingLessonNumber(topic: GrammarTopic): number {
  return positions.get(topic.lessonId) ?? Infinity;
}

/** Position in the course of the lesson the learner is in now. */
export function currentLessonNumber(progress: UserDocument['lessonProgress'] | undefined): number {
  return positions.get(resolveFrontierLessonId('fr', progress?.fr)) ?? 1;
}

/** Open from the moment the learner gets to the lesson that teaches the subject. */
export function isTopicOpen(topic: GrammarTopic, lessonNumber: number): boolean {
  return openingLessonNumber(topic) <= lessonNumber;
}
