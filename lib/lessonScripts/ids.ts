/**
 * Lessons that have a prepared script. Kept apart from the scripts themselves
 * so the browser can ask "is this one prepared?" without downloading them.
 */
const PREPARED_LESSON_IDS: ReadonlySet<string> = new Set(['fr-a1-v5-043', 'fr-a1-v6-016']);

export function hasLessonScript(lessonId: string | null | undefined): boolean {
  return !!lessonId && PREPARED_LESSON_IDS.has(lessonId);
}
