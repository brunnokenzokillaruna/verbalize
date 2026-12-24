import { getLessonsForLanguage } from '@/lib/curriculum';
import { getThemeName } from '@/lib/curriculum/passportThemes';
import { getPassportScene, type PassportScene } from '@/lib/passportScenes';
import type { SupportedLanguage } from '@/types';

/** The painting of the theme an optional stop belongs to: the one its lessons open with. */
export function getStopScene({
  language,
  themeLessonId,
}: {
  language: SupportedLanguage;
  themeLessonId: string;
}): PassportScene {
  const lesson = getLessonsForLanguage(language).find(({ id }) => id === themeLessonId);
  return getPassportScene(language, getThemeName(lesson?.theme ?? ''));
}
