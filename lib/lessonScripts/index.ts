import sons from './content/fr-a1-v5-005.json';
import bilhete from './content/fr-a1-v5-018.json';
import cafe from './content/fr-a1-v5-043.json';
import partitivos from './content/fr-a1-v5-044.json';
import pedidos from './content/fr-a1-v5-046.json';
import prendre from './content/fr-a1-v5-047.json';
import cozinha from './content/fr-a1-v6-016.json';
import escola from './content/fr-b1-v5-299.json';
import { parseLessonScript } from './check';
import { hasLessonScript } from './ids';
import type { LessonScript } from './schema';

/** Version 1 of each prepared lesson. The database takes over once it holds a newer version. */
const SEEDS: Record<string, unknown> = Object.fromEntries(
  [sons, bilhete, cafe, partitivos, pedidos, prendre, cozinha, escola].map((s) => [s.lessonId, s]),
);

export function getSeedLessonScript(lessonId: string): LessonScript | null {
  return hasLessonScript(lessonId) ? parseLessonScript(SEEDS[lessonId]) : null;
}

export function listSeedLessonIds(): string[] {
  return Object.keys(SEEDS);
}
