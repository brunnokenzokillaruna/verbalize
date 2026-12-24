import type { SupportedLanguage } from '@/types';

/**
 * Courses closed for works. Learners of a paused course see a notice with the way to
 * another course; nothing they did is deleted. To reopen a course, take it off this list:
 * the notice, the onboarding and the profile follow it. The public page does not change.
 */
const PAUSED_COURSES: readonly SupportedLanguage[] = ['en'];

export function isCoursePaused(language: SupportedLanguage): boolean {
  return PAUSED_COURSES.includes(language);
}
