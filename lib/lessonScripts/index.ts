import cafe from './content/fr-a1-v5-043.json';
import cozinha from './content/fr-a1-v6-016.json';
import { parseLessonScript } from './check';
import { hasLessonScript } from './ids';
import type { LessonScript } from './schema';

/** Version 1 of each prepared lesson. The database takes over once it holds a newer version. */
const SEEDS: Record<string, unknown> = {
  [cafe.lessonId]: cafe,
  [cozinha.lessonId]: cozinha,
};

export function getSeedLessonScript(lessonId: string): LessonScript | null {
  return hasLessonScript(lessonId) ? parseLessonScript(SEEDS[lessonId]) : null;
}

export function listSeedLessonIds(): string[] {
  return Object.keys(SEEDS);
}
