/**
 * Smoke tests for the roleplay ↔ curriculum v5 link (no Gemini call).
 * Run: npx tsx test-roleplay-curriculum.ts
 */
import { ENGLISH_LESSONS, FRENCH_LESSONS } from './lib/curriculum';
import {
  buildCurriculumCoachPromptSection,
  buildRoleplayCurriculumContext,
  buildThemeScenario,
  curriculumAppliesToLevel,
  parseTheme,
} from './features/roleplay-chat/curriculumContext';
import { getLearnerCurriculumContext } from './features/roleplay-chat/learnerCurriculum';
import { buildRoleplaySystemInstruction } from './features/roleplay-chat/prompts';
import { CUSTOM_SCENARIO_LIMITS, createCustomScenario } from './features/roleplay-chat/buildCustomScenario';
import {
  ROLEPLAY_SCENARIOS,
  getLearnerScenarios,
  getScenariosForLevel,
  scenarioThemeStatus,
  sortScenariosForLearner,
} from './features/roleplay-chat/scenarios';
import type { ProficiencyLevel } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

assert(parseTheme('Tema 3: Do aeroporto ao centro')?.number === 3, 'parseTheme reads the number');
assert(parseTheme('Revisão')?.number === undefined, 'parseTheme rejects non-theme text');

// Very first lesson: theme 1, nothing studied, goals from upcoming lessons.
const first = buildRoleplayCurriculumContext(FRENCH_LESSONS, FRENCH_LESSONS[0]!.id)!;
assert(first.themeNumber === 1 && first.studied.length === 0, 'first lesson → theme 1, nothing studied');
const firstScene = buildThemeScenario(first);
assert(firstScene.goalsPt.length > 0, `first scene still has goals: ${firstScene.goalsPt.join(' / ')}`);
assert(firstScene.characterName === 'Camille', 'FR scene uses the arc local character');

// Frontier opens theme 3 → scene stays on theme 2 (fully studied).
const theme3Start = FRENCH_LESSONS.findIndex((l) => l.theme.startsWith('Tema 3:'));
const atTheme3 = buildRoleplayCurriculumContext(FRENCH_LESSONS, FRENCH_LESSONS[theme3Start]!.id)!;
assert(atTheme3.themeNumber === 2, 'new theme frontier → scene on the theme just finished');
assert(atTheme3.studiedInTheme.length >= 3, 'finished theme has studied lessons');
assert(
  atTheme3.studied.every((s) => FRENCH_LESSONS.findIndex((l) => l.id === s.id) < theme3Start),
  'studied list only holds lessons before the frontier',
);
assert(
  atTheme3.upcoming.every((s) => FRENCH_LESSONS.findIndex((l) => l.id === s.id) >= theme3Start),
  'upcoming list only holds lessons from the frontier on',
);

// Mid-theme frontier.
const mid = buildRoleplayCurriculumContext(ENGLISH_LESSONS, ENGLISH_LESSONS[theme3Start + 3]!.id)!;
assert(mid.themeNumber === 3, 'mid-theme frontier → current theme');
assert(mid.missionPt !== undefined, `theme 3 has a mission: ${mid.missionPt}`);

// Level boundary: first A2 lesson must not fall back to an A1 theme.
const firstA2 = ENGLISH_LESSONS.findIndex((l) => l.level === 'A2');
const a2 = buildRoleplayCurriculumContext(ENGLISH_LESSONS, ENGLISH_LESSONS[firstA2]!.id)!;
assert(a2.level === 'A2', 'first A2 lesson → A2 context (no cross-level fallback)');

// Every frontier in both catalogs yields a valid scene inside the custom limits.
for (const lessons of [FRENCH_LESSONS, ENGLISH_LESSONS]) {
  for (const lesson of lessons) {
    const ctx = buildRoleplayCurriculumContext(lessons, lesson.id);
    if (!ctx) {
      assert(false, `context for ${lesson.id}`);
      continue;
    }
    const scene = buildThemeScenario(ctx);
    const custom = createCustomScenario({ ...scene, level: scene.level });
    const ok =
      scene.titlePt.length <= CUSTOM_SCENARIO_LIMITS.titlePt &&
      scene.objectivePt.length <= CUSTOM_SCENARIO_LIMITS.objectivePt &&
      scene.characterRolePt.length <= CUSTOM_SCENARIO_LIMITS.characterRolePt &&
      scene.userRolePt.length <= CUSTOM_SCENARIO_LIMITS.userRolePt &&
      scene.goalsPt.length > 0 &&
      scene.goalsPt.length <= 3 &&
      scene.goalsPt.every((g) => g.length <= 120) &&
      custom.titlePt === scene.titlePt;
    if (!ok) assert(false, `theme scene for ${lesson.id} fits the custom limits`);
  }
}
console.log('OK: every frontier in both catalogs builds a valid theme scene');

// Live prompt carries the curriculum block only when given.
const ctx = getLearnerCurriculumContext('fr', FRENCH_LESSONS[40]!.id)!;
const scene = buildThemeScenario(ctx);
const withCourse = buildRoleplaySystemInstruction({ language: 'fr', level: ctx.level, scenario: scene, curriculum: ctx });
const without = buildRoleplaySystemInstruction({ language: 'fr', level: ctx.level, scenario: scene });
assert(withCourse.includes('WHAT THE LEARNER HAS STUDIED'), 'Live prompt includes the studied block');
assert(!without.includes('WHAT THE LEARNER HAS STUDIED'), 'Live prompt omits it without curriculum');
console.log(`   prompt size: ${without.length} → ${withCourse.length} chars`);
console.log(`   coach block: ${buildCurriculumCoachPromptSection(ctx).length} chars`);
assert(curriculumAppliesToLevel(ctx, ctx.level), 'context applies at its own level');
assert(!curriculumAppliesToLevel(ctx, 'C1'), 'context does not apply at another level');

// Learner helper: bad ids are ignored, legacy/unknown ids fall back safely.
assert(getLearnerCurriculumContext('fr', '../../etc') === null, 'malformed id → null');
assert(getLearnerCurriculumContext('en', undefined) === null, 'missing id → null');

// Presets: every preset has a theme (v5 numbering) inside its level band.
const BANDS: Record<ProficiencyLevel, [number, number]> = {
  A1: [1, 20], A2: [21, 38], B1: [39, 52], B2: [53, 64], C1: [65, 70], C2: [71, 75],
};
for (const s of ROLEPLAY_SCENARIOS) {
  const [lo, hi] = BANDS[s.level];
  if (s.curriculumTheme == null || s.curriculumTheme < lo || s.curriculumTheme > hi) {
    assert(false, `${s.id} theme ${s.curriculumTheme} inside ${s.level} band`);
  }
}
console.log('OK: every preset maps to a theme of its own level');

// Theme numbers shown to the learner point at a theme of the same level in the live catalog.
for (const [language, lessons] of [['fr', FRENCH_LESSONS], ['en', ENGLISH_LESSONS]] as const) {
  for (const level of Object.keys(BANDS) as ProficiencyLevel[]) {
    for (const s of getLearnerScenarios(level, language)) {
      const theme = lessons.find((l) => l.theme.startsWith(`Tema ${s.curriculumTheme}: `));
      if (theme?.level !== level) assert(false, `${language} ${s.id} → theme ${s.curriculumTheme} is ${theme?.level}`);
    }
  }
}
const cafeV5 = 8;
const cafeNow = (language: 'fr' | 'en') =>
  getLearnerScenarios('A1', language).find((s) => s.id === 'a1-cafe')!.curriculumTheme;
assert(cafeNow('en') === cafeV5, 'English keeps the v5 theme numbers');
assert(cafeNow('fr') === 10, `French café moved to theme 10 (got ${cafeNow('fr')})`);

const a1Sorted = sortScenariosForLearner(getScenariosForLevel('A1'), 8);
assert(
  a1Sorted.slice(0, 2).every((s) => (s.curriculumTheme ?? 0) <= 8) &&
    a1Sorted.slice(2).every((s) => (s.curriculumTheme ?? 0) > 8),
  `reached A1 scenes come first: ${a1Sorted.map((s) => `${s.id}(${s.curriculumTheme})`).join(', ')}`,
);
const cafe = ROLEPLAY_SCENARIOS.find((s) => s.id === 'a1-cafe')!;
assert(scenarioThemeStatus(cafe, 8) === 'current', 'café at theme 8 → current');
assert(scenarioThemeStatus(cafe, 9) === 'studied', 'café after theme 8 → studied');
assert(scenarioThemeStatus(cafe, 2) === 'upcoming', 'café before theme 8 → upcoming');
assert(scenarioThemeStatus(cafe, null) === null, 'no progress → no badge');

console.log('\nAll roleplay curriculum checks passed.');
