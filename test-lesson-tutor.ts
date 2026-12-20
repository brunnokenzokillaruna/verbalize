/**
 * Lesson tutor ("Tirar dúvida"): context and prompt building, no Gemini.
 * Run: npx tsx test-lesson-tutor.ts
 */
import {
  TUTOR_LIMITS,
  buildLessonTutorContext,
  buildTutorPrompt,
  buildTutorSystemPrompt,
  cleanTutorReply,
  describeScreenData,
  trimTutorHistory,
  type TutorMessage,
} from './lib/lessonTutor/context';

let failures = 0;
function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    failures++;
    return;
  }
  console.log(`OK: ${message}`);
}

// ── Screen data ─────────────────────────────────────────────────────────────
const cuidado = {
  id: 'step-7',
  trap: {
    wrong: "Si j'aurais du temps, je t'aiderais.",
    right: "Si j'avais du temps, je t'aiderais.",
    explanation: "Brasileiro às vezes mete o condicional logo após o 'se'. Em francês, 'si' pede imparfait.",
  },
  formColors: { imparfait: 1 },
  imageUrl: 'https://images.pexels.com/x.jpg',
  empty: '',
  none: null,
};
const described = describeScreenData(cuidado);
assert(described.includes("j'aurais") && described.includes("j'avais"), 'screen data keeps the sentences');
assert(!described.includes('pexels') && !described.includes('formColors') && !described.includes('step-7'), 'screen data drops media, colors and ids');
assert(!described.includes('"empty"') && !described.includes('"none"'), 'screen data drops empty values');
assert(describeScreenData({ text: 'x'.repeat(10_000) }).length <= TUTOR_LIMITS.screenChars, 'screen data is capped');
assert(describeScreenData(undefined) === '', 'no data → empty string');

// ── Lesson context ──────────────────────────────────────────────────────────
const lesson = {
  language: 'fr' as const,
  level: 'B1' as const,
  tag: 'GRAM' as const,
  grammarFocus: 'Si + imparfait, conditionnel',
  theme: 'Planos e hipóteses',
  uiTitle: 'Se eu pudesse…',
};
const ctx = buildLessonTutorContext({
  lesson,
  hook: {
    dialogue: "Léa: Si j'avais le temps, je partirais.\nTom: Moi aussi !",
    dialogueTranslations: ['Se eu tivesse tempo, eu viajaria.', 'Eu também!'],
    newVocabulary: ['partir', 'le temps'],
    grammarFocus: 'Si + imparfait, conditionnel',
  },
  stageLabel: 'Gramática',
  screen: { label: 'Gramática · Evitar erro · Radar de erro', data: cuidado },
});
assert(ctx.includes('francês') && ctx.includes('B1'), 'context names language and level');
assert(ctx.includes('Se eu pudesse'), 'context names the lesson');
assert(ctx.includes('(= Se eu tivesse tempo, eu viajaria.)'), 'dialogue lines carry their translation');
assert(ctx.includes('Radar de erro') && ctx.includes("j'aurais"), 'context includes the current screen');
assert(buildLessonTutorContext({ lesson: null }) === '', 'no lesson → empty context');
assert(
  buildLessonTutorContext({ lesson, hook: { dialogue: 'a\n'.repeat(5000), newVocabulary: [], grammarFocus: '' } }).length <=
    TUTOR_LIMITS.contextChars,
  'context is capped',
);

// ── History ─────────────────────────────────────────────────────────────────
const long: TutorMessage[] = Array.from({ length: 30 }, (_, i) => ({
  role: i % 2 === 0 ? 'user' : 'tutor',
  text: `msg ${i}`,
}));
const trimmed = trimTutorHistory(long);
assert(trimmed.length <= TUTOR_LIMITS.historyMessages, 'history keeps only recent messages');
assert(trimmed[0].role === 'user', 'history starts with a learner turn');
assert(trimmed[trimmed.length - 1].text === 'msg 29', 'history keeps the newest message');

// ── Prompt ──────────────────────────────────────────────────────────────────
const prompt = buildTutorPrompt(ctx, [
  { role: 'user', text: "Qual a diferença entre j'aurais e j'avais?" },
]);
assert(prompt.includes("ALUNO: Qual a diferença entre j'aurais e j'avais?"), 'prompt carries the question');
assert(prompt.includes('CONTEXTO DA LIÇÃO') && prompt.includes('Radar de erro'), 'prompt carries the lesson context');
const system = buildTutorSystemPrompt('fr');
assert(system.includes('português do Brasil') && system.includes('francês'), 'system prompt: PT-BR answers about French');
assert(system.includes('UMA pergunta curta'), 'system prompt asks to check understanding');
assert(system.includes('AINDA NÃO respondeu'), 'system prompt does not give away unanswered exercises');
assert(buildTutorSystemPrompt('en').includes('inglês'), 'system prompt adapts to English');

// ── Reply cleanup ───────────────────────────────────────────────────────────
assert(cleanTutorReply('TUTOR: Olha só') === 'Olha só', 'strips a leaked TUTOR: prefix');
assert(cleanTutorReply('## Título\nTexto') === 'Título\nTexto', 'strips markdown headings');

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('\nAll lesson tutor checks passed');
