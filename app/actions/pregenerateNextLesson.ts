'use server';

import { generateHook } from './generateHook';
import { generateGrammarBridge } from './generateGrammarBridge';
import { generateMissionBriefing } from './generateMissionBriefing';
import { generatePracticeExercises } from './generatePracticeExercises';
import { generateCheckpointSession } from './generateCheckpointSession';
import {
  savePregeneratedLesson,
  tryStartPregeneratingLesson,
  abortPregeneratedLesson,
} from '@/services/firestore';
import { getPreviousTopics } from '@/lib/curriculum';
import { PRACTICE_EXERCISE_COUNT } from '@/lib/practiceExercises/constants';
import type { ReviewMistake } from '@/lib/curriculum/checkpointAssessment';
import { hasLessonScript } from '@/lib/lessonScripts/ids';
import { isAggressivePregenEnabled } from '@/lib/geminiDevGuard';
import type { LessonDefinition, LessonTag, GrammarBridgeResult, MissionBriefingResult } from '@/types';
import type { LearnerProfileHint } from '@/lib/hookGeneration/buildHookContext';

/** What a REVIEW lesson needs to know about the learner (read on the client). */
interface ReviewLearnerData {
  mistakes: ReviewMistake[];
  skippedLessonIds: string[];
}

const TAGS_WITH_GRAMMAR_PHASE: ReadonlySet<LessonTag> = new Set(['GRAM', 'VERB', 'CULT', 'VOC', 'DIAL', 'EXPR']);

/** In-process dedup: concurrent calls for the same uid+lesson share one promise. */
const pregenInFlight = new Map<string, Promise<boolean>>();

async function runPregenerateNextLesson(
  uid: string,
  lesson: LessonDefinition,
  interests: string[],
  knownVocabulary: string[],
  masteredVocabulary: string[] = [],
  learnerProfile?: LearnerProfileHint,
  review?: ReviewLearnerData,
): Promise<boolean> {
  if (!isAggressivePregenEnabled()) {
    console.info(`[pregenerateNextLesson] Skipped ${lesson.id} — pregen disabled (dev/preview).`);
    return true;
  }

  // A prepared lesson is served as it is: nothing to generate.
  if (hasLessonScript(lesson.id)) return true;

  const acquired = await tryStartPregeneratingLesson(uid, lesson.id);
  if (!acquired) {
    console.info(`[pregenerateNextLesson] Skipped ${lesson.id} — already generating or cached.`);
    return true;
  }

  // REVIEW: challenges on the learner's mistakes only — no hook / grammar bridge / practice pool.
  if (lesson.tag === 'REVIEW') {
    const checkpointSession = await generateCheckpointSession({
      language: lesson.language,
      level: lesson.level,
      lessonId: lesson.id,
      theme: lesson.theme,
      knownVocabulary,
      ...review,
    }).catch((err) => {
      console.error('[pregenerateNextLesson] checkpoint session error:', err);
      return null;
    });

    if (!checkpointSession) {
      await abortPregeneratedLesson(uid, lesson.id).catch(() => {});
      console.error('[pregenerateNextLesson] Checkpoint generation failed — cache cleared.');
      return false;
    }

    await savePregeneratedLesson(uid, lesson.id, { checkpointSession });
    return true;
  }

  const hook = await generateHook({
    language: lesson.language,
    level: lesson.level,
    tag: lesson.tag,
    interests,
    theme: lesson.theme,
    uiTitle: lesson.uiTitle,
    grammarFocus: lesson.grammarFocus,
    knownVocabulary,
    lessonId: lesson.id,
    learnerProfile,
  });
  if (!hook) {
    await abortPregeneratedLesson(uid, lesson.id).catch(() => {});
    console.error('[pregenerateNextLesson] Hook generation failed — cache cleared.');
    return false;
  }

  const needsGrammarBridge = TAGS_WITH_GRAMMAR_PHASE.has(lesson.tag);

  let grammarBridge: GrammarBridgeResult | null = null;
  if (needsGrammarBridge) {
    grammarBridge = await generateGrammarBridge({
      dialogue: hook.dialogue,
      grammarFocus: lesson.tag === 'VOC' ? lesson.grammarFocus : hook.grammarFocus,
      language: lesson.language,
      tag: lesson.tag,
      lessonRole: lesson.lessonRole,
      level: lesson.level,
      curriculumFocus: lesson.grammarFocus,
      lessonId: lesson.id,
    }).catch((err) => {
      console.error('[pregenerateNextLesson] grammar bridge error:', err);
      return null;
    });
  }

  let missionBriefing: MissionBriefingResult | null = null;
  if (lesson.tag === 'MISS') {
    missionBriefing = await generateMissionBriefing({
      grammarFocus: lesson.grammarFocus,
      theme: lesson.theme,
      uiTitle: lesson.uiTitle,
      language: lesson.language,
      dialogue: hook.dialogue,
    }).catch((err) => {
      console.error('[pregenerateNextLesson] mission briefing error:', err);
      return null;
    });
  }

  const exercises = await generatePracticeExercises({
    dialogue: hook.dialogue,
    newVocabulary: hook.newVocabulary,
    verbWord: hook.verbWord ?? '',
    grammarFocus: lesson.grammarFocus,
    theme: lesson.theme,
    uiTitle: lesson.uiTitle,
    tag: lesson.tag,
    lessonRole: lesson.lessonRole,
    language: lesson.language,
    level: lesson.level,
    knownVocabulary,
    masteredVocabulary,
    previousTopics: getPreviousTopics(lesson.language, lesson.id),
    lessonId: lesson.id,
    grammarBridge,
    maxAttempts: 1,
  }).catch((err) => {
    console.error('[pregenerateNextLesson] exercises error:', err);
    return null;
  });

  // Keep the hook and bridge even when the AI exercises fall short: opening the
  // lesson reuses them and only regenerates the exercises (applyPregenCache),
  // instead of paying again for the dialogue and the grammar bridge.
  if (!exercises || exercises.length < PRACTICE_EXERCISE_COUNT) {
    console.warn(
      `[pregenerateNextLesson] Exercises incomplete (${exercises?.length ?? 0}/${PRACTICE_EXERCISE_COUNT}) — saving hook/bridge; exercises regenerate on open.`,
    );
  }

  await savePregeneratedLesson(uid, lesson.id, {
    hook,
    ...(grammarBridge ? { grammarBridge } : {}),
    ...(missionBriefing ? { missionBriefing } : {}),
    ...(exercises?.length ? { exercises } : {}),
  });
  return true;
}

/**
 * Generates the full content for `lesson` in the background and caches it in
 * Firestore. REVIEW lessons cache their challenges; other tags cache
 * hook + optional grammar/mission/exercises.
 */
export async function pregenerateNextLesson(
  uid: string,
  lesson: LessonDefinition,
  interests: string[],
  knownVocabulary: string[],
  masteredVocabulary: string[] = [],
  learnerProfile?: LearnerProfileHint,
  review?: ReviewLearnerData,
): Promise<boolean> {
  const key = `${uid}_${lesson.id}`;
  const existing = pregenInFlight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      return await runPregenerateNextLesson(uid, lesson, interests, knownVocabulary, masteredVocabulary, learnerProfile, review);
    } catch (err) {
      console.error('[pregenerateNextLesson] Error:', err);
      await abortPregeneratedLesson(uid, lesson.id).catch(() => {});
      return false;
    } finally {
      pregenInFlight.delete(key);
    }
  })();

  pregenInFlight.set(key, promise);
  return promise;
}
