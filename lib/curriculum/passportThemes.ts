import type { LessonDefinition, ProficiencyLevel, SupportedLanguage, UserDocument } from '@/types';
import { getLessonsForLanguage } from '@/lib/curriculum';
import { resolveFrontierLessonId } from '@/lib/curriculum/lessonProgress';

export type PassportTheme = {
  /** Theme label without the "Tema N:" prefix. */
  name: string;
  number: number;
  levels: ProficiencyLevel[];
  lessons: LessonDefinition[];
  /** Index of the theme's first lesson in the full catalog. */
  startIndex: number;
};

const THEME_LABEL = /^Tema\s+(\d+)\s*:\s*(.+)$/i;

/** A lesson's theme without the "Tema N:" prefix. */
export function getThemeName(theme: string): string {
  return theme.match(THEME_LABEL)?.[2]?.trim() ?? theme;
}

/** Groups the catalog into consecutive theme runs (each theme = one passport spread). */
export function buildPassportThemes(lessons: LessonDefinition[]): PassportTheme[] {
  const themes: PassportTheme[] = [];
  lessons.forEach((lesson, index) => {
    const last = themes[themes.length - 1];
    const raw = lesson.theme || `Nível ${lesson.level}`;
    if (last && last.lessons[0]!.theme === lesson.theme) {
      last.lessons.push(lesson);
      if (!last.levels.includes(lesson.level)) last.levels.push(lesson.level);
      return;
    }
    const match = raw.match(THEME_LABEL);
    themes.push({
      name: getThemeName(raw),
      number: match ? Number(match[1]) : themes.length + 1,
      levels: [lesson.level],
      lessons: [lesson],
      startIndex: index,
    });
  });
  return themes;
}

export type PassportProgress = {
  language: SupportedLanguage;
  /** CEFR level of the next lesson to study. */
  level: ProficiencyLevel;
  /** Lessons before the frontier (done or skipped), minus the new optional ones. */
  lessonsDone: number;
  lessonsTotal: number;
  /** Themes whose every lesson is stamped. */
  themesDone: number;
  themesTotal: number;
  /** Theme the learner is in now (null when the course is finished). */
  currentTheme: PassportTheme | null;
  started: boolean;
};

const themesCache = new Map<SupportedLanguage, PassportTheme[]>();

function themesFor(language: SupportedLanguage): PassportTheme[] {
  let themes = themesCache.get(language);
  if (!themes) {
    themes = buildPassportThemes(getLessonsForLanguage(language));
    themesCache.set(language, themes);
  }
  return themes;
}

/**
 * Lessons added behind the learner's current one that they have not done yet:
 * open and optional. Ids from other languages or ahead of the frontier are ignored.
 */
export function getPendingCatchUp(
  lessons: LessonDefinition[],
  frontierIndex: number,
  catchUpLessons: readonly string[] | undefined,
): Set<string> {
  if (!catchUpLessons?.length) return new Set();
  const wanted = new Set(catchUpLessons);
  return new Set(
    lessons
      .slice(0, Math.max(0, frontierIndex))
      .filter((lesson) => wanted.has(lesson.id))
      .map((lesson) => lesson.id),
  );
}

/**
 * Theme number today of a theme numbered in the v5 catalog. French gained themes
 * in v6, so its numbers shifted; English kept the v5 ones.
 */
export function currentThemeNumber(language: SupportedLanguage, v5Theme: number): number {
  const suffix = `-v5-${String((v5Theme - 1) * 6 + 1).padStart(3, '0')}`;
  const theme = themesFor(language).find((t) => t.lessons.some((l) => l.id.endsWith(suffix)));
  return theme?.number ?? v5Theme;
}

/** Where the learner stands in one language's passport. */
export function getPassportProgress(
  language: SupportedLanguage,
  lessonProgress: UserDocument['lessonProgress'],
  catchUpLessons: readonly string[] = [],
): PassportProgress {
  const lessons = getLessonsForLanguage(language);
  const frontierId = resolveFrontierLessonId(language, lessonProgress?.[language]);
  const frontier = Math.max(0, lessons.findIndex((l) => l.id === frontierId));
  const themes = themesFor(language);
  const pending = getPendingCatchUp(lessons, frontier, catchUpLessons);
  const themesDone = themes.filter(
    (t) => t.startIndex + t.lessons.length <= frontier && !t.lessons.some((l) => pending.has(l.id)),
  ).length;
  const currentTheme =
    themes.find((t) => frontier >= t.startIndex && frontier < t.startIndex + t.lessons.length) ?? null;
  return {
    language,
    level: (lessons[frontier]?.level ?? lessons[lessons.length - 1]?.level ?? 'A1') as ProficiencyLevel,
    lessonsDone: frontier - pending.size,
    lessonsTotal: lessons.length,
    themesDone,
    themesTotal: themes.length,
    currentTheme,
    started: frontier > 0,
  };
}

/** The number printed on a lesson's stamp: its position inside its theme. */
export function getPassportLessonNumber(lesson: LessonDefinition): number | undefined {
  for (const theme of buildPassportThemes(getLessonsForLanguage(lesson.language))) {
    const index = theme.lessons.findIndex((l) => l.id === lesson.id);
    if (index >= 0) return index + 1;
  }
  return undefined;
}
