/**
 * Lessons that have a prepared script. Kept apart from the scripts themselves
 * so the browser can ask "is this one prepared?" without downloading them.
 */
const PREPARED_LESSON_IDS: ReadonlySet<string> = new Set([
  'fr-a1-v5-001',
  'fr-a1-v5-002',
  'fr-a1-v5-003',
  'fr-a1-v5-004',
  'fr-a1-v5-005',
  'fr-a1-v5-006',
  'fr-a1-v5-007',
  'fr-a1-v5-008',
  'fr-a1-v5-009',
  'fr-a1-v5-010',
  'fr-a1-v5-011',
  'fr-a1-v5-013',
  'fr-a1-v5-014',
  'fr-a1-v5-015',
  'fr-a1-v5-016',
  'fr-a1-v5-017',
  'fr-a1-v5-018',
  'fr-a1-v5-019',
  'fr-a1-v5-020',
  'fr-a1-v5-021',
  'fr-a1-v5-022',
  'fr-a1-v5-023',
  'fr-a1-v5-043',
  'fr-a1-v5-044',
  'fr-a1-v5-046',
  'fr-a1-v5-047',
  'fr-a1-v6-001',
  'fr-a1-v6-002',
  'fr-a1-v6-003',
  'fr-a1-v6-004',
  'fr-a1-v6-005',
  'fr-a1-v6-006',
  'fr-a1-v6-016',
  'fr-b1-v5-299',
]);

export function hasLessonScript(lessonId: string | null | undefined): boolean {
  return !!lessonId && PREPARED_LESSON_IDS.has(lessonId);
}
