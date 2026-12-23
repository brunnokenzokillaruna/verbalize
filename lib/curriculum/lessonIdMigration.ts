import type { SupportedLanguage, UserDocument } from '@/types';
import type { CurriculumSyncNotice, CurriculumSyncReport } from '@/types/curriculumSync';
import { getLessonsForLanguage } from '@/lib/curriculum';
import { INITIAL_LESSON_PROGRESS } from '@/lib/curriculum/lessonProgress';
import { levelFromLessonId } from '@/lib/curriculum/levelFromLessonId';
import { V4_ENGLISH_LESSON_IDS, V4_FRENCH_LESSON_IDS } from '@/lib/curriculum/legacy/v4LessonIds';

/**
 * Bump when lesson IDs or order change in a breaking way.
 * v4: French catalog retagged/rethemed (IDs preserved; local REVIEW swaps only).
 * v5: both catalogs rebuilt (75 themes × 6 lessons, new `xx-a1-v5-001` ids).
 *     Saved v1–v4 ids are first resolved to a v4 id, then mapped to v5 by their
 *     relative position inside the same CEFR level (never changes level).
 * v6: French only. 12 new themes inserted between the v5 ones and a few lessons
 *     split. Every v5 id survives, so nobody moves back; new lessons a learner
 *     has already passed become optional catch-up lessons (see computeCatchUpLessonIds).
 */
export const CURRICULUM_VERSION = 6;

const V4_IDS: Record<SupportedLanguage, readonly string[]> = {
  fr: V4_FRENCH_LESSON_IDS,
  en: V4_ENGLISH_LESSON_IDS,
};

/** Lessons per theme in v5; frontier migration snaps to the start of a theme. */
const V5_THEME_SIZE = 6;

/**
 * For each v5 theme (1–75): the 1-based v4 position where its main structure was
 * taught, or null when v4 never taught it (then a proportional position is used).
 * A learner whose v4 frontier is at position k has "covered" a theme when its
 * anchor < k. Their v5 frontier is the first uncovered theme of the same level.
 */
const V5_THEME_ANCHORS: Record<SupportedLanguage, ReadonlyArray<number | null>> = {
  fr: [
    // A1
    15, 21, 24, 43, 76, 91, 74, 53, 65, 45, 71, 29, 78, 32, 50, 25, 88, 113, 104, 120,
    // A2
    158, 168, 170, 229, 232, 152, 125, 148, 150, 128, 138, 167, 165, 233, 174, 183, 226, 229,
    // B1
    237, 241, 245, 247, 293, 251, 263, 327, 239, 334, 249, 332, null, 328,
    // B2
    337, 355, 340, 341, 342, 343, 243, 361, 356, 387, 376, 388,
    // C1
    391, 395, 412, 414, 407, 417,
    // C2
    433, 445, 434, 424, 450,
  ],
  en: [
    // A1
    13, 18, 82, 59, 69, 44, 49, 29, 61, 56, 65, 96, 71, 26, 113, 79, 219, 102, 91, 112,
    // A2
    121, 127, 131, 157, 152, 138, 84, 115, 136, 118, 221, 246, 312, 229, null, 232, 303, 222,
    // B1
    324, 237, 241, 243, 252, 247, 304, 158, 163, 326, 333, 339, 335, 323,
    // B2
    null, null, null, null, null, null, null, null, null, null, null, null,
    // C1
    null, null, null, null, null, null,
    // C2
    null, null, null, null, null,
  ],
};

/**
 * v5 French lessons whose topic was replaced in v6 by something the learner may
 * never have seen, although the id (and so the "done" stamp) stayed the same.
 */
const V6_REPLACED_LESSON_NUMBERS = new Set([118, 149, 197, 225, 226, 261, 281, 287]);

const isV5LessonId = (id: string) => id.includes('-v5-');
const isV6LessonId = (id: string) => id.includes('-v6-');

/** The v5 catalog, in order: v6 only inserted lessons between the v5 ones. */
function getV5Lessons(language: SupportedLanguage) {
  return getLessonsForLanguage(language).filter((lesson) => isV5LessonId(lesson.id));
}

/**
 * A learner about to start the lesson right after an inserted block has not seen
 * that block yet: start them at its first lesson instead of skipping it.
 */
function snapToInsertedBlock(language: SupportedLanguage, frontierId: string): string {
  const lessons = getLessonsForLanguage(language);
  let index = lessons.findIndex((lesson) => lesson.id === frontierId);
  if (index < 0 || isV6LessonId(frontierId)) return frontierId;
  while (index > 0 && isV6LessonId(lessons[index - 1]!.id)) index -= 1;
  return lessons[index]!.id;
}

/** Lessons that are new to a learner although their progress is already past them. */
export function computeCatchUpLessonIds(
  language: SupportedLanguage,
  frontierId: string | undefined,
): string[] {
  const lessons = getLessonsForLanguage(language);
  const frontierIndex = lessons.findIndex((lesson) => lesson.id === frontierId);
  if (language !== 'fr' || frontierIndex <= 0) return [];
  return lessons
    .slice(0, frontierIndex)
    .filter(
      (lesson) =>
        isV6LessonId(lesson.id) ||
        (isV5LessonId(lesson.id) && V6_REPLACED_LESSON_NUMBERS.has(Number(lesson.id.slice(-3)))),
    )
    .map((lesson) => lesson.id);
}

const V1_LESSON_COUNT = 418;
const V2_LESSON_COUNT = 430;

/** v1→v2: 12 lessons inserted (both fr and en). 0-based anchor index in v1 list. */
const V1_INSERTION_ANCHORS: ReadonlyArray<{ afterIndex: number; count: number }> = [
  { afterIndex: 118, count: 2 },
  { afterIndex: 176, count: 1 },
  { afterIndex: 177, count: 1 },
  { afterIndex: 187, count: 1 },
  { afterIndex: 195, count: 2 },
  { afterIndex: 202, count: 1 },
  { afterIndex: 205, count: 1 },
  { afterIndex: 219, count: 1 },
  { afterIndex: 239, count: 2 },
];

/** v2→v3: 14 English-only lessons. 0-based anchor index in the v2 EN catalog (430 lessons). */
export const V2_EN_INSERTION_ANCHORS: ReadonlyArray<{ afterIndex: number; count: number }> = [
  { afterIndex: 113, count: 3 },
  { afterIndex: 139, count: 4 },
  { afterIndex: 202, count: 1 },
  { afterIndex: 210, count: 1 },
  { afterIndex: 214, count: 3 },
  { afterIndex: 277, count: 2 },
];

function insertionShiftStrictlyBefore(
  index: number,
  anchors: ReadonlyArray<{ afterIndex: number; count: number }>,
): number {
  let shift = 0;
  for (const { afterIndex, count } of anchors) {
    if (afterIndex < index) shift += count;
  }
  return shift;
}

function frontierShiftForOldIndex(
  oldIndex: number,
  anchors: ReadonlyArray<{ afterIndex: number; count: number }>,
): number {
  if (oldIndex <= 0) return 0;
  return insertionShiftStrictlyBefore(oldIndex - 1, anchors);
}

function contentShiftForOldIndex(
  oldIndex: number,
  anchors: ReadonlyArray<{ afterIndex: number; count: number }>,
): number {
  return insertionShiftStrictlyBefore(oldIndex, anchors);
}

export function parseLessonSequenceIndex(
  id: string,
): { language: SupportedLanguage; index: number } | null {
  const match = id.match(/^(fr|en)-[a-z]\d-(\d{3})$/i);
  if (!match) return null;

  const language = match[1] as SupportedLanguage;
  const sequence = Number.parseInt(match[2]!, 10);
  if (Number.isNaN(sequence) || sequence < 1) return null;

  return { language, index: sequence - 1 };
}

/** @deprecated Use parseLessonSequenceIndex — kept for validation scripts. */
export function parseLegacyLessonIndex(id: string): number | null {
  const parsed = parseLessonSequenceIndex(id);
  if (!parsed || parsed.index >= V1_LESSON_COUNT) return null;
  return parsed.index;
}

/** Resolves a pre-v4 sequence index to its id in the frozen v4 catalog. */
function v4IdAtIndex(language: SupportedLanguage, index: number): string | null {
  const lessons = V4_IDS[language].map((id) => ({ id }));
  // French keeps historical ids (001–430) and inserts new lessons with 9xx ids.
  // Migration must resolve the pre-insert sequence, not the shifted array index.
  if (language === 'fr') {
    const match = lessons.find((lesson) => {
      const parsed = parseLessonSequenceIndex(lesson.id);
      return parsed?.language === 'fr' && parsed.index === index;
    });
    return match?.id ?? null;
  }
  if (index < 0 || index >= lessons.length) return null;
  return lessons[index]!.id;
}

function applyAnchorChain(
  language: SupportedLanguage,
  startIndex: number,
  fromVersion: number,
  mode: 'frontier' | 'content',
): number | null {
  let index = startIndex;

  if (fromVersion < 2) {
    if (index >= V1_LESSON_COUNT) return null;
    const shift =
      mode === 'frontier'
        ? frontierShiftForOldIndex(index, V1_INSERTION_ANCHORS)
        : contentShiftForOldIndex(index, V1_INSERTION_ANCHORS);
    index += shift;
  } else if (fromVersion < 3) {
    if (index >= V2_LESSON_COUNT) return null;
  }

  if (language === 'en' && fromVersion < 3) {
    const shift =
      mode === 'frontier'
        ? frontierShiftForOldIndex(index, V2_EN_INSERTION_ANCHORS)
        : contentShiftForOldIndex(index, V2_EN_INSERTION_ANCHORS);
    index += shift;
  }

  return index;
}

/** Resolves any stored v1–v4 id to an id of the frozen v4 catalog. */
function resolveV4LessonId(
  language: SupportedLanguage,
  storedId: string,
  fromVersion: number,
  mode: 'frontier' | 'content',
): string | null {
  if (fromVersion >= 4 && V4_IDS[language].includes(storedId)) return storedId;

  const parsed = parseLessonSequenceIndex(storedId);
  if (!parsed || parsed.language !== language) return null;

  // A v4 id stored without a version (or with a stale one) is still a v4 id.
  if (V4_IDS[language].includes(storedId) && fromVersion >= 3) return storedId;

  const v4Index = applyAnchorChain(language, parsed.index, Math.min(fromVersion, 3), mode);
  if (v4Index === null) return null;
  return v4IdAtIndex(language, v4Index);
}

/**
 * Maps a v4 id to the current catalog by its relative position inside the same
 * CEFR level. Frontier ids snap back to the start of their theme, so a learner
 * may revisit a little, but never skips unseen lessons or changes level.
 */
function mapV4IdToCurrent(
  language: SupportedLanguage,
  v4Id: string,
  mode: 'frontier' | 'content',
): string | null {
  const v4Ids = V4_IDS[language];
  const v4Index = v4Ids.indexOf(v4Id);
  const level = levelFromLessonId(v4Id);
  if (v4Index < 0 || !level) return null;

  const v4LevelIdx = v4Ids
    .map((id, i) => (levelFromLessonId(id) === level ? i : -1))
    .filter((i) => i >= 0);
  const lessons = getV5Lessons(language);
  const levelIdx = lessons
    .map((lesson, i) => (lesson.level === level ? i : -1))
    .filter((i) => i >= 0);
  if (v4LevelIdx.length === 0 || levelIdx.length === 0) return null;

  const fraction = v4LevelIdx.indexOf(v4Index) / v4LevelIdx.length;
  if (mode === 'content') {
    const target = Math.min(levelIdx[0]! + Math.floor(fraction * levelIdx.length), levelIdx[levelIdx.length - 1]!);
    return lessons[target]?.id ?? null;
  }

  // Frontier: first theme of this level whose main structure the learner has not reached yet.
  const position = v4Index + 1;
  const firstTheme = levelIdx[0]! / V5_THEME_SIZE;
  const themeCount = levelIdx.length / V5_THEME_SIZE;
  const v4LevelStart = v4LevelIdx[0]! + 1;
  for (let t = 0; t < themeCount; t += 1) {
    const anchor =
      V5_THEME_ANCHORS[language][firstTheme + t] ??
      v4LevelStart + Math.floor((t / themeCount) * v4LevelIdx.length);
    if (anchor >= position) return lessons[(firstTheme + t) * V5_THEME_SIZE]?.id ?? null;
  }
  // Everything in this level was covered: resume at the level's closing theme.
  return lessons[(firstTheme + themeCount - 1) * V5_THEME_SIZE]?.id ?? null;
}

function migrateLessonId(
  language: SupportedLanguage,
  storedId: string,
  fromVersion: number,
  mode: 'frontier' | 'content',
): string | null {
  const lessons = getLessonsForLanguage(language);
  if (lessons.some((lesson) => lesson.id === storedId)) return storedId;

  const v4Id = resolveV4LessonId(language, storedId, fromVersion, mode);
  if (!v4Id) return null;
  return mapV4IdToCurrent(language, v4Id, mode);
}

export function migrateFrontierLessonId(
  language: SupportedLanguage,
  storedId: string,
  fromVersion = 1,
): string | null {
  const migrated = migrateLessonId(language, storedId, fromVersion, 'frontier');
  return migrated && fromVersion < 6 ? snapToInsertedBlock(language, migrated) : migrated;
}

export function migrateContentLessonId(
  language: SupportedLanguage,
  storedId: string,
  fromVersion = 1,
): string | null {
  return migrateLessonId(language, storedId, fromVersion, 'content');
}

export function getStoredCurriculumVersion(profile: Pick<UserDocument, 'curriculumVersion'>): number {
  return profile.curriculumVersion ?? 1;
}

export function needsCurriculumMigration(profile: Pick<UserDocument, 'curriculumVersion'>): boolean {
  return getStoredCurriculumVersion(profile) < CURRICULUM_VERSION;
}

export function isFutureCurriculumVersion(profile: Pick<UserDocument, 'curriculumVersion'>): boolean {
  return getStoredCurriculumVersion(profile) > CURRICULUM_VERSION;
}

export function migrateLessonProgressRecord(
  lessonProgress: UserDocument['lessonProgress'],
  fromVersion: number,
): { lessonProgress: NonNullable<UserDocument['lessonProgress']>; changes: CurriculumSyncReport['progressChanges'] } {
  const next: NonNullable<UserDocument['lessonProgress']> = {
    fr: lessonProgress?.fr ?? INITIAL_LESSON_PROGRESS.fr,
    en: lessonProgress?.en ?? INITIAL_LESSON_PROGRESS.en,
  };
  const changes: CurriculumSyncReport['progressChanges'] = [];

  for (const language of ['fr', 'en'] as SupportedLanguage[]) {
    const currentId = lessonProgress?.[language];
    if (!currentId) continue;

    const migratedId = migrateFrontierLessonId(language, currentId, fromVersion);
    if (!migratedId || migratedId === currentId) continue;

    next[language] = migratedId;
    changes.push({ language, from: currentId, to: migratedId });
  }

  return { lessonProgress: next, changes };
}

export function buildCurriculumSyncNotice(report: CurriculumSyncReport): CurriculumSyncNotice | null {
  const details: string[] = [];

  for (const change of report.progressChanges) {
    details.push(`${change.language.toUpperCase()}: ${change.from} → ${change.to}`);
  }
  for (const change of report.sanitizedChanges) {
    details.push(`${change.language.toUpperCase()}: ${change.from} → ${change.to} (${change.reason})`);
  }
  if (report.mistakesUpdated > 0) {
    details.push(`${report.mistakesUpdated} registro(s) de erro atualizado(s).`);
  }
  if (report.pregenCleared > 0) {
    details.push(`${report.pregenCleared} cache(s) de lição limpo(s).`);
  }

  const enChanges = report.progressChanges.filter((change) => change.language === 'en');
  const frChanges = report.progressChanges.filter((change) => change.language === 'fr');

  const hasChanges =
    report.migrated ||
    report.progressChanges.length > 0 ||
    report.sanitizedChanges.length > 0 ||
    report.mistakesUpdated > 0 ||
    report.pregenCleared > 0;

  if (!hasChanges) return null;

  const addedLessons = report.catchUpAdded > 0 || frChanges.length > 0;
  // v6 only touched French: learners who have not passed any new lesson notice nothing.
  if (
    report.migrated &&
    report.fromVersion === 5 &&
    report.toVersion === 6 &&
    !addedLessons &&
    report.sanitizedChanges.length === 0
  ) {
    return null;
  }

  const onlySanitized = !report.migrated && report.sanitizedChanges.length > 0;
  const englishV3Migration = report.toVersion === 3 && enChanges.length > 0 && frChanges.length === 0;
  const bothLanguagesMigrated = frChanges.length > 0 && enChanges.length > 0;

  let title = 'Progresso corrigido';
  let message =
    'Corrigimos referências de lições inválidas no seu perfil para evitar bugs no caminho de estudo.';

  if (report.migrated) {
    if (report.fromVersion === 5 && report.toVersion === 6) {
      title = 'Francês com 12 temas novos';
      message =
        report.catchUpAdded > 0
          ? 'Dividimos as lições mais carregadas e criamos temas novos. Seu progresso está guardado e você continua de onde parou. As lições novas que ficaram para trás aparecem com o selo "Nova" e são opcionais.'
          : 'Dividimos as lições mais carregadas e criamos temas novos. Seu progresso está guardado e o próximo tema é um dos novos.';
    } else if (report.fromVersion < 5 && report.toVersion >= 5) {
      title = 'Currículo novo';
      message =
        'Reorganizamos todas as lições em temas do dia a dia, sem repetições e sem lacunas. Você continua no seu nível, no início do tema equivalente ao ponto onde parou.';
    } else if (englishV3Migration) {
      title = 'Currículo de inglês atualizado';
      message =
        'Seu progresso em inglês foi ajustado para incluir 14 novas lições (collocations, phrasal verbs e conversação). Nada foi perdido.';
    } else if (bothLanguagesMigrated || frChanges.length > 0) {
      title = 'Currículo atualizado';
      message =
        'Seu progresso foi ajustado para incluir novas lições. Nada foi perdido — continue de onde parou.';
    } else {
      title = 'Currículo atualizado';
      message = 'Seu progresso foi sincronizado com o catálogo mais recente de lições.';
    }
  } else if (!onlySanitized) {
    title = 'Progresso sincronizado';
    message = 'Ajustamos seu progresso para ficar consistente com o catálogo atual de lições.';
  }

  return {
    reportVersion: report.toVersion,
    title,
    message,
    details,
  };
}

export function buildUserCurriculumMigrationUpdates(
  profile: UserDocument,
): Partial<UserDocument> | null {
  if (!needsCurriculumMigration(profile)) return null;

  const fromVersion = getStoredCurriculumVersion(profile);
  const { lessonProgress, changes } = migrateLessonProgressRecord(profile.lessonProgress, fromVersion);

  return {
    lessonProgress,
    ...(fromVersion < 6 && { catchUpLessons: computeCatchUpLessonIds('fr', lessonProgress.fr) }),
    curriculumVersion: CURRICULUM_VERSION,
    curriculumMigrationMeta: {
      version: CURRICULUM_VERSION,
      fromVersion,
      progressChanges: changes,
    },
  };
}

export function shouldClearPregenCacheOnMigration(
  profile: UserDocument,
  progressChanges: CurriculumSyncReport['progressChanges'],
): boolean {
  const fromVersion = getStoredCurriculumVersion(profile);
  if (fromVersion >= CURRICULUM_VERSION) return false;

  if (fromVersion < 2) return true;
  // v5 rebuilt every lesson; v6 changed French topics and the review format of both languages.
  if (fromVersion < 6) return true;

  return progressChanges.some((change) => change.language === 'en');
}
