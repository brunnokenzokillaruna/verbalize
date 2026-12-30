import { getLessonById } from '../../lib/curriculum';
import { GRAMMAR_CHAPTERS, GRAMMAR_TOPICS, openingLessonNumber } from '../../lib/grammarGuide/map';
import { WRITTEN_TOPIC_IDS } from '../../lib/grammarGuide/pages';

export const MAP_FILE = 'docs/gramatica/mapa.md';

const byLesson = [...GRAMMAR_TOPICS].sort((a, b) => openingLessonNumber(a) - openingLessonNumber(b));

export function renderGrammarMap(): string {
  const written = GRAMMAR_TOPICS.filter((t) => WRITTEN_TOPIC_IDS.has(t.id)).length;
  const pairs = GRAMMAR_TOPICS.filter((t) => t.kind === 'par').length;
  const extras = GRAMMAR_TOPICS.filter((t) => t.extra).length;
  const next = byLesson.find((t) => !WRITTEN_TOPIC_IDS.has(t.id));
  return [
    '# Mapa da gramática',
    '',
    'Arquivo gerado por `npx tsx scripts/grammar/map.ts` a partir de `lib/grammarGuide/map.ts`. Não edite à mão.',
    '',
    `**${GRAMMAR_TOPICS.length} assuntos: ${GRAMMAR_TOPICS.length - pairs} guias e ${pairs} pares que confundem.** ` +
      `${written} prontos, ${GRAMMAR_TOPICS.length - written} faltando.` +
      (next ? ` Próximo: ${next.title} (\`${next.id}\`).` : ''),
    '',
    `Um assunto abre quando o aluno chega à lição indicada. Os ${extras} marcados com ➕ vão além das lições: ` +
      'preparam para viver fora e abrem quando o aluno já tem vocabulário para eles.',
    ...Object.entries(GRAMMAR_CHAPTERS).flatMap(([chapter, name]) => [
      '',
      `## ${name}`,
      '',
      '| Situação | Tipo | Assunto | O que ensina | Abre na lição | Tema |',
      '|---|---|---|---|---|---|',
      ...byLesson
        .filter((t) => t.chapter === chapter)
        .map((t) => {
          const lesson = getLessonById(t.lessonId);
          return (
            `| ${WRITTEN_TOPIC_IDS.has(t.id) ? '✅ Pronto' : '⬜ Falta'} | ${t.kind === 'par' ? 'Par' : 'Guia'} ` +
            `| ${t.title}${t.extra ? ' ➕' : ''} | ${t.covers} | ${openingLessonNumber(t)} | ${lesson?.theme} (${lesson?.level}) |`
          );
        }),
    ]),
    '',
  ].join('\n');
}
