import { ENGLISH_LESSONS } from '../../lib/curriculum/english';
import { FRENCH_LESSONS } from '../../lib/curriculum/french';
import { hasLessonScript } from '../../lib/lessonScripts/ids';
import podcasts from '../../lib/podcasts/catalog.json';
import type { LessonDefinition } from '../../types';

export const STATUS_FILES = [
  { language: 'fr', file: 'docs/licoes/controle-frances.md' },
  { language: 'en', file: 'docs/licoes/controle-ingles.md' },
] as const;

const COURSES = {
  fr: { name: 'francês', lessons: FRENCH_LESSONS },
  en: { name: 'inglês', lessons: ENGLISH_LESSONS },
};

type State = 'pronta' | 'falta' | 'automática';

/** A review is built from each learner's own mistakes, so it never gets a script. */
const stateOf = (lesson: LessonDefinition): State =>
  lesson.tag === 'REVIEW' ? 'automática' : hasLessonScript(lesson.id) ? 'pronta' : 'falta';

const MARK: Record<State, string> = {
  pronta: '✅ Pronta',
  falta: '⬜ Falta',
  automática: '🔁 Automática',
};

const count = (lessons: LessonDefinition[], state: State) =>
  lessons.filter((l) => stateOf(l) === state).length;

/**
 * What is still to be recorded for the French course, first things first. The counts are
 * read from the app; the order and the credits (ElevenLabs, 0.44 per letter) are decisions.
 */
function recordingPriorities(missingLessons: number, themes: number) {
  const recorded = podcasts.filter((p) => p.language === 'fr').length;
  return [
    '',
    '## O que falta, em ordem de prioridade',
    '',
    'A ordem vale para as gravações com o ElevenLabs. Os créditos são estimativas de 30/12/2026.',
    '',
    '| Ordem | O que fazer | Falta | Créditos | Por que nesta ordem |',
    '|---|---|---|---|---|',
    recorded === themes
      ? `| ✅ | Podcasts dos temas | Nada: ${themes} de ${themes} gravados | 0 | |`
      : `| 0 | Podcasts dos temas | ${themes - recorded} de ${themes} episódios | 850 por episódio | Os roteiros já estão aprovados: falta gravar e montar. |`,
    `| 1 | Lições, na ordem do curso, com as palavras novas | ${missingLessons} lições: escrever o roteiro e gravar | 70 mil | São o centro do curso. Sem roteiro, o aluno recebe conteúdo criado na hora, com vozes que mudam. |`,
    '| 2 | Conjugação dos verbos já ensinados | Página dos verbos, ainda com a voz do Google | 16 mil | Deixa a página dos verbos com a voz da Camille. |',
    '| 3 | Gramática | Ver o [progresso da gramática](../gramatica/progresso.md) | 70 mil | Complementa as lições e pode avançar aos poucos. |',
    '',
    '**Regra para a voz não mudar:** todo texto novo é gravado com as vozes dos personagens antes de ir ao ar, ' +
      'inclusive as palavras do vocabulário. Assim, nada depende da assinatura depois de gravado.',
  ];
}

export function renderLessonStatus(language: keyof typeof COURSES) {
  const { name, lessons } = COURSES[language];
  const ready = count(lessons, 'pronta');
  const missing = count(lessons, 'falta');
  const next = lessons.find((l) => stateOf(l) === 'falta');
  const positions = new Map(lessons.map((l, i) => [l.id, i + 1]));

  const levels = [...new Set(lessons.map((l) => l.level))];
  const themes = [...new Set(lessons.map((l) => l.theme))];

  const markdown = [
    `# Controle das lições de ${name}`,
    '',
    'Arquivo gerado por `npx tsx scripts/lessons/status.ts`. Não edite à mão.',
    '',
    `**${ready} prontas, ${missing} faltando.** As ${count(lessons, 'automática')} revisões são montadas ` +
      'pelo app com os erros de cada aluno e não precisam de roteiro.',
    '',
    next
      ? `**Próxima a criar:** lição ${positions.get(next.id)}, ${next.uiTitle} (\`${next.id}\`), ${next.theme}.`
      : '**Todas as lições têm roteiro.**',
    '',
    '| Nível | Prontas | Faltam | Automáticas |',
    '|---|---|---|---|',
    ...levels.map((level) => {
      const own = lessons.filter((l) => l.level === level);
      return `| ${level} | ${count(own, 'pronta')} | ${count(own, 'falta')} | ${count(own, 'automática')} |`;
    }),
    ...(language === 'fr' ? recordingPriorities(missing, themes.length) : []),
    ...themes.flatMap((theme) => {
      const own = lessons.filter((l) => l.theme === theme);
      return [
        '',
        `## ${theme} (${own[0].level})`,
        '',
        '| Nº | Situação | Tipo | Lição | Id |',
        '|---|---|---|---|---|',
        ...own.map(
          (l) =>
            `| ${positions.get(l.id)} | ${MARK[stateOf(l)]} | ${l.tag} | ${l.uiTitle ?? l.theme} | \`${l.id}\` |`,
        ),
      ];
    }),
    '',
  ].join('\n');

  return { markdown, summary: `${ready} prontas, ${missing} faltando` };
}
