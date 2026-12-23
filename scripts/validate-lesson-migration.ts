/**
 * Validates the curriculum and the migration of saved progress (v1–v5 → v6).
 * Run: npx tsx scripts/validate-lesson-migration.ts
 *
 * Checks:
 *  1. Structure: 6 lessons per theme (fr 87 themes, en 75), levels in order, unique ids,
 *     checkpoints closing every even theme.
 *  2. Prerequisites: each structure is taught after what it depends on.
 *  3. Migration: every v4 id maps to a valid current id in the same CEFR level, at the
 *     start of a theme, in non-decreasing order; older v1–v3 ids still resolve.
 *  4. v5 → v6: every v5 id survives, nobody moves back past a lesson they finished,
 *     and every new lesson behind the learner is offered as a catch-up lesson.
 */
import { FRENCH_LESSONS } from '../lib/curriculum/french';
import { ENGLISH_LESSONS } from '../lib/curriculum/english';
import type { LessonDefinition, SupportedLanguage, UserDocument } from '../types';
import {
  CURRICULUM_VERSION,
  buildCurriculumSyncNotice,
  buildUserCurriculumMigrationUpdates,
  computeCatchUpLessonIds,
  migrateContentLessonId,
  migrateFrontierLessonId,
} from '../lib/curriculum/lessonIdMigration';
import { levelFromLessonId } from '../lib/curriculum/levelFromLessonId';
import { V4_ENGLISH_LESSON_IDS, V4_FRENCH_LESSON_IDS } from '../lib/curriculum/legacy/v4LessonIds';

let failures = 0;
function check(ok: boolean, message: string): void {
  if (!ok) {
    failures += 1;
    console.error(`✗ ${message}`);
  }
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const CATALOGS: Record<SupportedLanguage, LessonDefinition[]> = { fr: FRENCH_LESSONS, en: ENGLISH_LESSONS };
const THEME_COUNT: Record<SupportedLanguage, number> = { fr: 87, en: 75 };
const V4: Record<SupportedLanguage, readonly string[]> = { fr: V4_FRENCH_LESSON_IDS, en: V4_ENGLISH_LESSON_IDS };

check(CURRICULUM_VERSION === 6, `CURRICULUM_VERSION should be 6 (got ${CURRICULUM_VERSION})`);

// ── 1. Structure ──────────────────────────────────────────────────────────────
for (const [language, lessons] of Object.entries(CATALOGS) as [SupportedLanguage, LessonDefinition[]][]) {
  check(lessons.length === THEME_COUNT[language] * 6, `${language}: expected ${THEME_COUNT[language] * 6} lessons, got ${lessons.length}`);
  check(new Set(lessons.map((l) => l.id)).size === lessons.length, `${language}: duplicate ids`);

  const themes = new Map<string, LessonDefinition[]>();
  for (const lesson of lessons) {
    check(levelFromLessonId(lesson.id) === lesson.level, `${language}: id/level mismatch on ${lesson.id}`);
    themes.set(lesson.theme, [...(themes.get(lesson.theme) ?? []), lesson]);
  }
  check(themes.size === THEME_COUNT[language], `${language}: expected ${THEME_COUNT[language]} themes, got ${themes.size}`);

  let n = 0;
  let lastLevel = 0;
  for (const [theme, items] of themes) {
    n += 1;
    check(items.length === 6, `${language}: "${theme}" has ${items.length} lessons`);
    check(theme.startsWith(`Tema ${n}: `), `${language}: theme ${n} is out of order ("${theme}")`);
    const levels = new Set(items.map((l) => l.level));
    check(levels.size === 1, `${language}: "${theme}" mixes levels`);
    const level = LEVELS.indexOf(items[0]!.level);
    check(level >= lastLevel, `${language}: "${theme}" goes back a level`);
    lastLevel = level;
    if (n % 2 === 0) check(items[5]!.tag === 'REVIEW', `${language}: "${theme}" should end with a checkpoint`);
  }
}

// ── 2. Prerequisites: [language, later structure, must come after] ────────────
const PREREQS: Array<[SupportedLanguage, RegExp, RegExp]> = [
  ['fr', /Passé composé com être/, /Passé composé com avoir/],
  ['fr', /Concordância do particípio com être/, /Passé composé com être/],
  ['fr', /pronominais no passé composé/, /Passé composé com être/],
  ['fr', /Imparfait \(cenário/, /Imparfait: formação/],
  ['fr', /Imparfait: formação/, /Passé composé com avoir/],
  ['fr', /COD no passé composé/, /Pronomes COD/],
  ['fr', /Pronomes duplos: a ordem/, /Pronomes COI/],
  ['fr', /Conditionnel présent: formação/, /Futur simple: verbos regulares/],
  ['fr', /si \+ presente, futuro/, /Futur simple: irregulares/],
  ['fr', /si \+ imparfait, conditionnel présent/, /Conditionnel présent: formação/],
  ['fr', /Indicativo × subjonctif com verbos de opinião/, /Subjonctif présent: formação/],
  ['fr', /Concessão com subjonctif/, /Subjonctif présent: irregulares/],
  ['fr', /Plus-que-parfait: formação/, /Imparfait: formação/],
  ['fr', /Si \+ plus-que-parfait, conditionnel passé/, /Plus-que-parfait: formação/],
  ['fr', /Conditionnel passé: formação/, /Conditionnel présent: formação/],
  ['fr', /Discurso indireto no passado/, /Conditionnel présent: formação/],
  ['fr', /Subjonctif passé/, /Subjonctif présent: formação/],
  ['fr', /Pronome y:/, /Contrações com à/],
  ['fr', /Avoir mal à/, /Contrações com à/],
  ['en', /Present continuous: negativo/, /Present continuous: afirmativo/],
  ['en', /Simple present × present continuous/, /Present continuous: afirmativo/],
  ['en', /Simple present: perguntas com do\/does/, /Simple present com I, you, we, they/],
  ['en', /Simple past: negativo e perguntas/, /Simple past dos verbos regulares/],
  ['en', /Past continuous: formação/, /Simple past de to be/],
  ['en', /Present perfect com for e since/, /Present perfect: formação/],
  ['en', /Present perfect × simple past/, /Present perfect: formação/],
  ['en', /Present perfect continuous/, /Present perfect com for e since/],
  ['en', /Past perfect: formação/, /Past continuous: formação/],
  ['en', /Second conditional/, /First conditional/],
  ['en', /Third conditional/, /Past perfect: formação/],
  ['en', /Condicionais mistas/, /Third conditional/],
  ['en', /Reported speech: perguntas/, /Reported speech: afirmações/],
  ['en', /Voz passiva: simple past/, /Voz passiva: simple present/],
  ['en', /Voz passiva: present perfect/, /Present perfect: formação/],
  ['en', /Modais de dedução no passado/, /Modais de dedução no presente/],
  ['en', /Will × going to/, /Be going to para planos/],
  ['en', /Pronomes objeto/, /Pronomes sujeito/],
];
for (const [language, later, earlier] of PREREQS) {
  const lessons = CATALOGS[language];
  const laterIdx = lessons.findIndex((l) => later.test(l.grammarFocus));
  const earlierIdx = lessons.findIndex((l) => earlier.test(l.grammarFocus));
  check(laterIdx >= 0, `${language}: no lesson teaches ${later}`);
  check(earlierIdx >= 0, `${language}: no lesson teaches ${earlier}`);
  check(laterIdx > earlierIdx, `${language}: ${later} (#${laterIdx + 1}) comes before ${earlier} (#${earlierIdx + 1})`);
}

// ── 3. Migration ──────────────────────────────────────────────────────────────
for (const language of ['fr', 'en'] as SupportedLanguage[]) {
  const lessons = CATALOGS[language];
  const ids = lessons.map((l) => l.id);
  let lastIndex = -1;
  for (const v4Id of V4[language]) {
    const migrated = migrateFrontierLessonId(language, v4Id, 4);
    check(!!migrated && ids.includes(migrated), `${language}: ${v4Id} did not migrate`);
    if (!migrated) continue;
    const index = ids.indexOf(migrated);
    check(levelFromLessonId(migrated) === levelFromLessonId(v4Id), `${language}: ${v4Id} → ${migrated} changed level`);
    check(index % 6 === 0, `${language}: ${v4Id} → ${migrated} is not the start of a theme`);
    check(index >= lastIndex, `${language}: ${v4Id} → ${migrated} goes backwards`);
    lastIndex = index;

    const content = migrateContentLessonId(language, v4Id, 4);
    check(!!content && levelFromLessonId(content) === levelFromLessonId(v4Id), `${language}: content ${v4Id} → ${content}`);
  }

  // Current ids are kept; the first lesson stays the first lesson.
  check(migrateFrontierLessonId(language, ids[10]!, 6) === ids[10], `${language}: current id was changed`);
  check(migrateFrontierLessonId(language, V4[language][0]!, 4) === ids[0], `${language}: first lesson should map to first lesson`);
  // Older ids (v1) still resolve to something valid.
  const legacy = `${language}-a2-150`;
  const fromV1 = migrateFrontierLessonId(language, legacy, 1);
  check(!!fromV1 && ids.includes(fromV1), `${language}: v1 id ${legacy} did not migrate (${fromV1})`);
}

// Known cases (1-based v4 catalog positions): where a v4 learner should resume.
const EXPECTED: Array<[SupportedLanguage, number, string]> = [
  ['fr', 21, 'Tema 2: Documentos e identidade'], // v4 position 21: about to learn avoir
  ['fr', 168, 'Tema 30: Uma viagem passada'], // about to learn the passé composé with être
  ['fr', 170, 'Tema 31: Achados e perdidos'],
  ['en', 152, 'Tema 24: Infância e lembranças'], // has not reached used to (157) yet
];
for (const [language, position, theme] of EXPECTED) {
  const v4Id = V4[language][position - 1]!;
  const migrated = migrateFrontierLessonId(language, v4Id, 4);
  const got = CATALOGS[language].find((l) => l.id === migrated)?.theme;
  check(got === theme, `${language}: ${v4Id} should resume at "${theme}", got "${got}"`);
}

// ── 4. v5 → v6 ────────────────────────────────────────────────────────────────
for (const language of ['fr', 'en'] as SupportedLanguage[]) {
  const lessons = CATALOGS[language];
  const ids = lessons.map((l) => l.id);
  const v5Ids = ids.filter((id) => id.includes('-v5-'));
  check(v5Ids.length === 450, `${language}: ${v5Ids.length} of 450 v5 ids survive`);
  v5Ids.forEach((id, i) => {
    check(id.endsWith(`-v5-${String(i + 1).padStart(3, '0')}`), `${language}: v5 order changed at ${id}`);
    const migrated = migrateFrontierLessonId(language, id, 5)!;
    const index = ids.indexOf(migrated);
    const lastDone = i === 0 ? -1 : ids.indexOf(v5Ids[i - 1]!);
    check(index > lastDone && index <= ids.indexOf(id), `${language}: ${id} → ${migrated} moves past or behind finished lessons`);
    // Everything before the frontier was either done in v5 or is offered as new.
    const catchUp = new Set(computeCatchUpLessonIds(language, migrated));
    for (const before of ids.slice(0, index)) {
      check(before.includes('-v5-') || catchUp.has(before), `${language}: ${before} would look done for a learner at ${id}`);
    }
    check([...catchUp].every((c) => ids.indexOf(c) < index), `${language}: catch-up lesson ahead of ${migrated}`);
  });
}

const profileAt = (fr: string, en: string) =>
  ({ lessonProgress: { fr, en }, curriculumVersion: 5 }) as unknown as UserDocument;
const noticeFor = (fr: string, en: string) => {
  const updates = buildUserCurriculumMigrationUpdates(profileAt(fr, en))!;
  return buildCurriculumSyncNotice({
    uid: 'test',
    fromVersion: 5,
    toVersion: CURRICULUM_VERSION,
    migrated: true,
    progressChanges: updates.curriculumMigrationMeta!.progressChanges,
    sanitizedChanges: [],
    mistakesUpdated: 0,
    pregenCleared: 1,
    catchUpAdded: updates.catchUpLessons!.length,
  });
};
check(noticeFor('fr-a1-v5-001', 'en-a2-v5-150') === null, 'an English-only learner should see no v6 notice');
check(noticeFor('fr-a1-v5-024', 'en-a1-v5-001') === null, 'a learner before every new theme should see no v6 notice');
check(noticeFor('fr-a1-v5-025', 'en-a1-v5-001') !== null, 'a learner moved to a new theme should be told');
check(noticeFor('fr-a2-v5-130', 'en-a1-v5-001') !== null, 'a learner with catch-up lessons should be told');
check(
  migrateFrontierLessonId('fr', 'fr-a1-v5-025', 5) === 'fr-a1-v6-001',
  'a learner about to start old theme 5 should start the first inserted theme',
);

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log('✓ Curriculum v6 structure, prerequisites and migration are valid.');
