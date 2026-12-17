import { getLessonsForLanguage } from '@/lib/curriculum';
import { resolveFrontierLessonId } from '@/lib/curriculum/lessonProgress';
import type { SupportedLanguage } from '@/types';
import {
  buildRoleplayCurriculumContext,
  type RoleplayCurriculumContext,
} from './curriculumContext';

/** Lesson ids are short slugs like `fr-a1-v5-013`; reject anything else early. */
const LESSON_ID_PATTERN = /^[a-z]{2}-[abc][12]-[a-z0-9-]{1,32}$/i;

/**
 * Resolves the learner's stored frontier id (legacy ids included) against the
 * live catalog for `language`. Returns null when there is no usable id.
 */
export function getLearnerCurriculumContext(
  language: SupportedLanguage,
  lessonId: string | undefined | null,
): RoleplayCurriculumContext | null {
  if (!lessonId || typeof lessonId !== 'string' || !LESSON_ID_PATTERN.test(lessonId)) {
    return null;
  }
  const resolved = resolveFrontierLessonId(language, lessonId);
  return buildRoleplayCurriculumContext(getLessonsForLanguage(language), resolved);
}
