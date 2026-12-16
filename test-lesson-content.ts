/**
 * Prepared lesson content: the picker builds a full, varied session from a
 * reviewed bank, respects the learner's allowed types, and gives up (so the
 * app generates live) when the bank cannot fill a session.
 *
 *   npx tsx test-lesson-content.ts
 */
process.env.GEMINI_API_KEY ??= 'test-key-not-used';

async function main() {
  const { pickPreparedExercises, getLessonContent } = await import('./lib/lessonContent');
  const { lessonContentSchema } = await import('./lib/lessonContent/schema');
  let failures = 0;
  const check = (name: string, ok: boolean) => {
    console.log(`${ok ? 'ok' : 'FAIL'} - ${name}`);
    if (!ok) failures++;
  };
  const seeded = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const ex = (type: string, n: number) => ({ type, data: { sentence: `${type} ${n}` } });
  const bank = [
    ex('context-choice', 1), ex('context-choice', 2), ex('context-choice', 3),
    ex('error-correction', 1), ex('grammar-trap', 1), ex('reverse-translation', 1),
    ex('sentence-builder', 1), ex('word-bank-translation', 1),
  ];
  const all = new Set(bank.map((e) => e.type)) as Set<never>;

  for (let s = 1; s <= 20; s++) {
    const session = pickPreparedExercises(bank, all, { random: seeded(s) });
    const counts = new Map<string, number>();
    session.forEach((e) => counts.set(e.type, (counts.get(e.type) ?? 0) + 1));
    if (session.length !== 5 || [...counts.values()].some((c) => c > 2) || counts.size < 4) {
      check(`seed ${s}: 5 exercises, ≤2 per type, ≥4 types`, false);
    }
  }
  check('full sessions with variety for 20 seeds', failures === 0);

  const first = pickPreparedExercises(bank, all, { tagExclusive: 'grammar-trap' as never, random: seeded(3) });
  check('tag-exclusive type comes first', first[0]?.type === 'grammar-trap');

  const prod = pickPreparedExercises(bank, all, { requiredProduction: 'reverse-translation' as never, random: seeded(5) });
  check('required production type is in the session', prod.some((e) => e.type === 'reverse-translation'));

  const narrow = new Set(['context-choice', 'error-correction']) as Set<never>;
  check('too few allowed exercises → [] (generate live)', pickPreparedExercises(bank, narrow).length === 0);

  const session = pickPreparedExercises(bank, all, { random: seeded(7) });
  (session[0].data as unknown as Record<string, unknown>).sentence = 'changed';
  check('picked exercises are copies (bank stays intact)', !bank.some((e) => e.data.sentence === 'changed'));

  check('unknown lesson → no prepared content', getLessonContent('fr-zz-000') === null);
  check(
    'schema rejects content without a reviewer',
    !lessonContentSchema.safeParse({ lessonId: 'x', language: 'fr', level: 'A1', grammarBridge: null, exercises: [] }).success,
  );

  // End to end: with content in the registry, the server actions serve it with no Gemini call.
  const { LESSON_CONTENT_DATA } = await import('./lib/curriculum/content/registry');
  const { FRENCH_LESSONS } = await import('./lib/curriculum');
  const lesson = FRENCH_LESSONS.find((l) => l.tag === 'GRAM' && l.level === 'B1');
  if (lesson) {
    const bridge = { bridge: { target: 'Il faut que tu viennes.', portuguese: 'É preciso que você venha.' }, explanation: ['x'] };
    LESSON_CONTENT_DATA[lesson.id] = {
      lessonId: lesson.id, language: lesson.language, level: lesson.level,
      reviewedBy: 'test', reviewedAt: '2026-12-16', grammarBridge: bridge, exercises: bank,
    };
    const { generateGrammarBridge } = await import('./app/actions/generateGrammarBridge');
    const served = await generateGrammarBridge({
      dialogue: '', grammarFocus: lesson.grammarFocus, language: lesson.language, tag: lesson.tag, level: lesson.level, lessonId: lesson.id,
    });
    check('bridge action serves the reviewed rule', (served as unknown as typeof bridge)?.bridge?.target === bridge.bridge.target);
    const { generatePracticeExercises } = await import('./app/actions/generatePracticeExercises');
    const { knownVocabularyFor } = await import('./scripts/lesson-eval/knownVocab');
    const practice = await generatePracticeExercises({
      dialogue: '', newVocabulary: [], verbWord: '', grammarFocus: lesson.grammarFocus, tag: lesson.tag,
      language: lesson.language, level: lesson.level, knownVocabulary: knownVocabularyFor(lesson.language, lesson.level),
      previousTopics: [], lessonId: lesson.id,
    });
    check('practice action serves 5 reviewed exercises', practice?.length === 5 && practice.every((e) => bank.some((b) => b.type === e.type)));
  } else {
    check('a French B1 grammar lesson exists for the end-to-end check', false);
  }

  if (failures) {
    console.error(`\n${failures} lesson-content check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll lesson-content checks passed');
}

main();
