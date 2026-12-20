/**
 * Lesson cover photos follow the curriculum theme, never a random scene.
 * Run: npx tsx test-lesson-scene-keyword.ts
 */
import { buildLessonSceneKeyword } from './lib/lessonSceneKeyword';
import { getLessonsForLanguage } from './lib/curriculum';

let failed = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${ok ? '' : ` → got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

check('grammar title uses the theme scene',
  buildLessonSceneKeyword('Tema 39: Entrevista de emprego', 'Usos do conditionnel'), 'job interview office');
check('unknown theme and title → no photo', buildLessonSceneKeyword('Tema 99: Xyz', 'Usos do subjonctif'), null);

for (const language of ['fr', 'en'] as const) {
  const missing = getLessonsForLanguage(language).filter((l) => !buildLessonSceneKeyword(l.theme, l.uiTitle));
  check(`every ${language} lesson has a scene`, missing.map((l) => l.id), []);
}

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('All passed');
