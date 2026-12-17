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
    const match = raw.match(/^Tema\s+(\d+)\s*:\s*(.+)$/i);
    themes.push({
      name: match ? match[2]!.trim() : raw,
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
  /** Lessons before the frontier (done or skipped). */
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

/** Where the learner stands in one language's passport. */
export function getPassportProgress(
  language: SupportedLanguage,
  lessonProgress: UserDocument['lessonProgress'],
): PassportProgress {
  const lessons = getLessonsForLanguage(language);
  const frontierId = resolveFrontierLessonId(language, lessonProgress?.[language]);
  const frontier = Math.max(0, lessons.findIndex((l) => l.id === frontierId));
  const themes = themesFor(language);
  const themesDone = themes.filter((t) => t.startIndex + t.lessons.length <= frontier).length;
  const currentTheme =
    themes.find((t) => frontier >= t.startIndex && frontier < t.startIndex + t.lessons.length) ?? null;
  return {
    language,
    level: (lessons[frontier]?.level ?? lessons[lessons.length - 1]?.level ?? 'A1') as ProficiencyLevel,
    lessonsDone: frontier,
    lessonsTotal: lessons.length,
    themesDone,
    themesTotal: themes.length,
    currentTheme,
    started: frontier > 0,
  };
}
