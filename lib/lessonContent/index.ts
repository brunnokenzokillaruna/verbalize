import { LESSON_CONTENT_DATA } from '@/lib/curriculum/content/registry';
import type { Exercise, GrammarBridgeResult } from '@/types';
import { PRACTICE_EXERCISE_COUNT, type ExerciseTypeId } from '@/lib/practiceExercises/constants';
import { stripRetiredExercises } from '@/lib/practiceExercises/sessionBalance';
import { pinProductionOrder, pinTagExclusiveFirst } from '@/utils/exerciseVariety';
import { lessonContentSchema, type LessonContent } from './schema';

export type { LessonContent } from './schema';

const cache = new Map<string, LessonContent | null>();

/** Reviewed content for a lesson, or null when it has none (the app then generates live). */
export function getLessonContent(lessonId?: string | null): LessonContent | null {
  if (!lessonId || process.env.LESSON_CONTENT_DISABLED === '1') return null;
  if (cache.has(lessonId)) return cache.get(lessonId)!;
  const raw = LESSON_CONTENT_DATA[lessonId];
  const parsed = raw ? lessonContentSchema.safeParse(raw) : null;
  if (raw && !parsed?.success) {
    console.warn(`[lessonContent] ${lessonId}: invalid prepared content — generating live`);
  }
  const content = parsed?.success ? parsed.data : null;
  cache.set(lessonId, content);
  return content;
}

/** The reviewed Grammar Bridge, or null. A deep copy, so callers can enrich it. */
export function getPreparedGrammarBridge(lessonId?: string | null): GrammarBridgeResult | null {
  const bridge = getLessonContent(lessonId)?.grammarBridge;
  return bridge ? (structuredClone(bridge) as unknown as GrammarBridgeResult) : null;
}

const MAX_SAME_TYPE = 2;

/**
 * Picks one practice session from a reviewed bank: only types this learner may
 * get, at most 2 of a type, distinct types first, shuffled so repeat visits vary.
 * Returns [] when the bank cannot fill a full session (the caller then generates live).
 */
export function pickPreparedExercises(
  bank: Array<{ type: string; data: Record<string, unknown> }>,
  allowed: ReadonlySet<ExerciseTypeId>,
  options: {
    tagExclusive?: ExerciseTypeId | null;
    requiredProduction?: ExerciseTypeId | null;
    random?: () => number;
    count?: number;
  } = {},
): Exercise[] {
  const count = options.count ?? PRACTICE_EXERCISE_COUNT;
  const random = options.random ?? Math.random;
  const usable = stripRetiredExercises(
    bank
      .filter((ex) => allowed.has(ex.type as ExerciseTypeId))
      .map((ex) => structuredClone(ex) as unknown as Exercise),
  );
  if (usable.length < count) return [];

  const shuffled = [...usable];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Must-haves first (tag-exclusive type, required production), then one of each
  // type, then second copies.
  const picked: Exercise[] = [];
  const take = (ex: Exercise) => {
    if (picked.length < count && !picked.includes(ex)) picked.push(ex);
  };
  for (const must of [options.tagExclusive, options.requiredProduction]) {
    const ex = must ? shuffled.find((e) => e.type === must) : undefined;
    if (ex) take(ex);
  }
  const seen = new Set(picked.map((e) => e.type));
  for (const ex of shuffled) {
    if (!seen.has(ex.type)) {
      seen.add(ex.type);
      take(ex);
    }
  }
  for (const ex of shuffled) {
    if (picked.filter((e) => e.type === ex.type).length < MAX_SAME_TYPE) take(ex);
  }
  if (picked.length < count) return [];

  let session = pinTagExclusiveFirst(picked, options.tagExclusive ?? null);
  if (options.requiredProduction) session = pinProductionOrder(session, options.requiredProduction);
  return session;
}
