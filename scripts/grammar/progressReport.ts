import { getLessonById } from '../../lib/curriculum';
import { GRAMMAR_TOPICS, openingLessonNumber, type GrammarTopic } from '../../lib/grammarGuide/map';
import { listGrammarLines } from '../../lib/grammarGuide/text';
import { listGrammarPages } from './pages';

export const PROGRESS_FILE = 'docs/gramatica/progresso.md';

/** Work on the page itself. Change it by hand when something is finished or planned. */
const FEATURES: readonly [done: boolean, text: string][] = [
  [true, 'Lista de assuntos por capítulo, com busca e filtro de pares que confundem'],
  [true, 'Cada assunto abre quando o aluno chega à lição dele'],
  [true, 'Página do assunto com tabelas, exemplos com áudio, exceções, erros comuns e treino'],
  [true, 'Botão “Aprofundar” no fim da lição que ensina um assunto pronto'],
  [true, 'Teste automático que confere artigos, exceções, áudios e este arquivo'],
  [false, 'Mostrar “Gramática” no menu para todos os alunos (quando os Temas 1 a 15 estiverem prontos)'],
];

const date = (iso: string) => iso.split('-').reverse().join('/');
const box = (done: boolean) => (done ? '[x]' : '[ ]');

export function renderGrammarProgress(): string {
  const pages = new Map(listGrammarPages().map((p) => [p.id, p]));
  const topics = [...GRAMMAR_TOPICS].sort((a, b) => openingLessonNumber(a) - openingLessonNumber(b));
  const isDone = (t: GrammarTopic) => pages.has(t.id);
  const count = (list: GrammarTopic[]) => `${list.filter(isDone).length} de ${list.length}`;
  const groupBy = (key: (t: GrammarTopic) => string) => {
    const groups = new Map<string, GrammarTopic[]>();
    for (const t of topics) groups.set(key(t), [...(groups.get(key(t)) ?? []), t]);
    return [...groups];
  };
  const themes = groupBy((t) => getLessonById(t.lessonId)!.theme!);
  const next = themes.find(([, list]) => !list.every(isDone));

  return [
    '# Progresso da gramática',
    '',
    'Arquivo gerado por `npx tsx scripts/grammar/map.ts`. Não edite à mão. O que cada assunto ensina está no [mapa](mapa.md).',
    '',
    `**${count(topics)} assuntos prontos.** ${next ? `Próximo: ${next[0]}.` : 'Tudo pronto!'}`,
    '',
    '| Nível | Prontos |',
    '|---|---|',
    ...groupBy((t) => getLessonById(t.lessonId)!.level).map(([level, list]) => `| ${level} | ${count(list)} |`),
    '',
    '## A página',
    '',
    ...FEATURES.map(([done, text]) => `- ${box(done)} ${text}`),
    '',
    '## Assuntos prontos',
    '',
    '| Lição | Assunto | Regras conferidas | Segunda leitura | Áudios | Treino |',
    '|---|---|---|---|---|---|',
    ...topics.filter(isDone).map((t) => {
      const page = pages.get(t.id)!;
      return (
        `| ${openingLessonNumber(t)} | ${t.title} | ${date(page.checkedAt)} ` +
        `| ${page.secondReadingAt ? date(page.secondReadingAt) : 'Falta'} ` +
        `| ${listGrammarLines(page).length} | ${page.practice.length} frases |`
      );
    }),
    '',
    '## Tema por tema',
    '',
    'O número é a lição que abre o assunto. ➕ vai além das lições.',
    ...themes.flatMap(([theme, list]) => [
      '',
      `### ${theme} (${count(list)})`,
      '',
      ...list.map((t) => `- ${box(isDone(t))} ${openingLessonNumber(t)}. ${t.title}${t.extra ? ' ➕' : ''}`),
    ]),
    '',
  ].join('\n');
}
