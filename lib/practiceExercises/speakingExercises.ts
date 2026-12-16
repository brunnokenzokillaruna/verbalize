import type { ExerciseTypeId } from './constants';

/**
 * Exercise types that need the learner to speak out loud. When the learner says
 * they can't speak right now (bus, library…), these are dropped for the rest of
 * the lesson.
 */
export const SPEAKING_EXERCISE_TYPES = [
  'speak-repeat',
  'minimal-pair-production',
  'shadowing',
  'listen-and-respond',
  'prompted-monologue',
] as const satisfies readonly ExerciseTypeId[];

export function isSpeakingExerciseType(type: string): boolean {
  return (SPEAKING_EXERCISE_TYPES as readonly string[]).includes(type);
}

/**
 * Removes speaking exercises that come after `currentIndex`. Everything up to and
 * including the current exercise is kept, so the current index stays valid.
 */
export function dropUpcomingSpeakingExercises<T extends { type: string }>(
  exercises: T[],
  currentIndex: number,
): T[] {
  return exercises.filter(
    (ex, i) => i <= currentIndex || !isSpeakingExerciseType(ex.type),
  );
}

/**
 * Removes every speaking exercise. Falls back to the original list when nothing
 * would be left, so a lesson never ends up with an empty practice block.
 */
export function withoutSpeakingExercises<T extends { type: string }>(exercises: T[]): T[] {
  const filtered = exercises.filter((ex) => !isSpeakingExerciseType(ex.type));
  return filtered.length > 0 ? filtered : exercises;
}
