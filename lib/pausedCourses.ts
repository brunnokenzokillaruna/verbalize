import type { SupportedLanguage } from '@/types';

/**
 * Courses closed for works. Learners of a paused course see a notice with the way to
 * another course; nothing they did is deleted. To reopen a course, take it off this list:
 * the notice, the sign-up, the profile and the public texts follow it.
 */
const PAUSED_COURSES: readonly SupportedLanguage[] = ['en'];

export function isCoursePaused(language: SupportedLanguage): boolean {
  return PAUSED_COURSES.includes(language);
}

const OPEN_NAMES = (
  [
    ['fr', 'francês'],
    ['en', 'inglês'],
  ] as const
)
  .filter(([language]) => !isCoursePaused(language))
  .map(([, name]) => name);

/** The open courses in running text: "francês", or "francês e inglês". */
export const OPEN_COURSES = OPEN_NAMES.join(' e ');

/** The same, to start a sentence. */
export const OPEN_COURSES_TITLE = OPEN_COURSES.charAt(0).toUpperCase() + OPEN_COURSES.slice(1);
