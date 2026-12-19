/**
 * Generates ONE lesson with the app's real functions, in the app's order, and
 * writes everything the judge needs. Run in its own process per lesson so the
 * in-memory quota counters start fresh, like a server instance would.
 *
 *   npx tsx scripts/lesson-eval/generateOne.ts <lessonId> <outDir>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { format } from 'node:util';
import { loadEnv, trackGeminiFetch, writeJson, type UsageMap } from './common';
import { knownVocabularyFor } from './knownVocab';

loadEnv();

// Outside the Next runtime 'use cache' functions throw on cacheLife(); make them plain functions.
const nextCache = createRequire(join(process.cwd(), 'package.json'))('next/cache') as Record<string, unknown>;
nextCache.unstable_cacheLife = () => {};
nextCache.unstable_cacheTag = () => {};

const [lessonId, outDir] = process.argv.slice(2);
if (!lessonId || !outDir) {
  console.error('usage: generateOne.ts <lessonId> <outDir>');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const logLines: string[] = [];
for (const lvl of ['warn', 'error'] as const) {
  const orig = console[lvl].bind(console);
  console[lvl] = (...args: unknown[]) => {
    logLines.push(`[${lvl}] ${format(...args)}`);
    orig(...args);
  };
}
const usage: UsageMap = {};
trackGeminiFetch(usage, join(outDir, 'gemini-raw.jsonl'));

const TAGS_WITH_GRAMMAR_PHASE = new Set(['GRAM', 'VERB', 'CULT', 'VOC', 'DIAL', 'EXPR']);

/** Everything produced so far — written as-is if a step hangs (watchdog below). */
const state: Record<string, unknown> = {};
let currentStep = 'start';
const STEP_TIMEOUT_MS = Number(process.env.LESSON_EVAL_STEP_TIMEOUT_MS ?? 240_000);

async function timed<T>(timings: Record<string, number>, name: string, fn: () => Promise<T>): Promise<T | null> {
  const t = Date.now();
  currentStep = name;
  const watchdog = setTimeout(() => {
    console.error(`${name} TIMEOUT after ${STEP_TIMEOUT_MS / 1000}s`);
    writeJson(join(outDir, 'artifacts.json'), { ...state, timedOut: name, log: logLines, timings: { ...timings, [name]: Date.now() - t }, usage });
    writeFileSync(join(outDir, 'log.txt'), logLines.join('\n'), 'utf8');
    process.exit(3);
  }, STEP_TIMEOUT_MS);
  try {
    return await fn();
  } catch (e) {
    console.error(`${name} FAILED:`, e instanceof Error ? e.message : String(e));
    return null;
  } finally {
    clearTimeout(watchdog);
    timings[name] = Date.now() - t;
  }
}

async function main() {
  const { getLessonById, getPreviousTopics } = await import('../../lib/curriculum');
  const { generateMinimalHook } = await import('../../app/actions/generateHook');
  const { enrichHookMetadata } = await import('../../app/actions/enrichHookMetadata');
  const { generateGrammarBridge } = await import('../../app/actions/generateGrammarBridge');
  const { generatePracticeExercises } = await import('../../app/actions/generatePracticeExercises');
  const { buildGrammarSteps } = await import('../../lib/grammarBridge/buildGrammarSteps');
  const { filterHookVocabularyForKnownWords, filterKnownFromNewChunks } = await import('../../lib/hookVocabulary');
  const { preferRicherExerciseSet } = await import('../../lib/practiceExercises/resolveAiPracticeExercises');
  const { assemblePracticeSession } = await import('../../utils/assemblePracticeExercises');
  const { applyAdaptiveTier } = await import('../../lib/practiceExercises/adaptiveTier');
  const { collectLocalBridgeIssues } = await import('../../lib/grammarBridge/verifyGrammarBridge');

  const lesson = getLessonById(lessonId);
  if (!lesson) throw new Error(`lesson ${lessonId} not found`);
  const known = knownVocabularyFor(lesson.language, lesson.level);
  const mastered = known.slice(0, Math.floor(known.length / 3));
  const timings: Record<string, number> = {};
  const started = Date.now();
  Object.assign(state, { lesson, knownVocabularySize: known.length, timings });

  const minimal = await timed(timings, 'hook', () =>
    generateMinimalHook({
      language: lesson.language,
      level: lesson.level,
      tag: lesson.tag,
      interests: ['viagens', 'cultura'],
      theme: lesson.theme,
      uiTitle: lesson.uiTitle,
      grammarFocus: lesson.grammarFocus,
      knownVocabulary: known,
      arcCharacters: lesson.arcCharacters,
      arcSummary: lesson.arcSummary,
      lessonId: lesson.id,
    } as Parameters<typeof generateMinimalHook>[0]),
  );
  let hook = minimal ? filterHookVocabularyForKnownWords(minimal, known) : null;
  if (hook && !hook.dialogueVerbs?.length) {
    const partial = await timed(timings, 'enrich', () =>
      enrichHookMetadata({ dialogue: hook!.dialogue, language: lesson.language, tag: lesson.tag, level: lesson.level }),
    );
    if (partial && Object.keys(partial).length) {
      if (partial.newChunks?.length) partial.newChunks = filterKnownFromNewChunks(partial.newChunks, known);
      hook = { ...hook, ...partial };
    }
  }

  state.hook = hook;
  let bridge = null;
  let steps = null;
  let localIssues: unknown[] = [];
  const bridgeFocus = hook ? (lesson.tag === 'VOC' ? lesson.grammarFocus : hook.grammarFocus ?? lesson.grammarFocus) : '';
  if (hook && TAGS_WITH_GRAMMAR_PHASE.has(lesson.tag)) {
    bridge = await timed(timings, 'bridge', () =>
      generateGrammarBridge({
        dialogue: hook!.dialogue,
        grammarFocus: bridgeFocus,
        language: lesson.language,
        tag: lesson.tag,
        lessonRole: lesson.lessonRole,
        level: lesson.level,
        curriculumFocus: lesson.grammarFocus,
        lessonId: lesson.id,
      } as Parameters<typeof generateGrammarBridge>[0]),
    );
    if (bridge) {
      const hints = [...(hook.dialogueVerbs ?? []), ...(hook.newVocabulary ?? [])];
      steps = buildGrammarSteps(bridge, lesson.language, lesson.tag, lesson.grammarFocus, hints);
      localIssues = collectLocalBridgeIssues(bridge, lesson.language, bridgeFocus);
    }
  }
  Object.assign(state, { bridgeFocus, bridge, steps, localIssues, exercises: [] });

  let exercises: unknown[] = [];
  if (hook) {
    const raw = await timed(timings, 'practice', () =>
      generatePracticeExercises({
        dialogue: hook!.dialogue,
        newVocabulary: hook!.newVocabulary,
        verbWord: hook!.verbWord ?? '',
        grammarFocus: lesson.grammarFocus,
        theme: lesson.theme,
        uiTitle: lesson.uiTitle,
        tag: lesson.tag,
        lessonRole: lesson.lessonRole,
        language: lesson.language,
        level: lesson.level,
        knownVocabulary: known,
        masteredVocabulary: mastered,
        previousTopics: getPreviousTopics(lesson.language, lesson.id),
        grammarBridge: bridge ?? hook!.grammarBridge ?? null,
        openMistakes: [],
        lessonId: lesson.id,
      } as Parameters<typeof generatePracticeExercises>[0]),
    );
    const chosen = preferRicherExerciseSet(raw, null) ?? [];
    let merged = assemblePracticeSession(chosen as never, [], lesson.tag, true, lesson.level);
    merged = merged.filter((e: { type: string }) => e.type !== 'image-match' && e.type !== 'shadowing' && e.type !== 'logic-connectors');
    exercises = applyAdaptiveTier(merged, mastered) as unknown[];
  }

  writeJson(join(outDir, 'artifacts.json'), {
    lesson,
    knownVocabularySize: known.length,
    hook,
    bridgeFocus,
    bridge,
    steps,
    exercises,
    localIssues,
    log: logLines,
    timings: { ...timings, total: Date.now() - started },
    usage,
  });
  writeFileSync(join(outDir, 'log.txt'), logLines.join('\n'), 'utf8');
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    writeJson(join(outDir, 'artifacts.json'), { lessonId, fatal: e instanceof Error ? e.message : String(e), log: logLines, usage });
    process.exit(1);
  });
