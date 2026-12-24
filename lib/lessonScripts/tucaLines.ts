import { applyCorrections, listEditableTexts } from './corrections';
import type { LessonScript } from './schema';

/** What Tuca says in a prepared lesson: his way of talking, never an exercise or its answer. */
const TUCA_KEYS = new Set([
  'subtitle',
  'setup',
  'clue',
  'note',
  'tip',
  'hint',
  'right',
  'explain',
  'story',
  'done',
]);

const keyOf = (path: string) => path.slice(path.lastIndexOf('.') + 1);

/** The exercise a line talks about (a question, a card), without the lines themselves. Null for a line about the whole stage. */
function exerciseOf(script: LessonScript, path: string): string | null {
  const keys = path.split('.').slice(0, -1);
  if (keys.length < 3) return null;
  let value: unknown = script;
  for (const key of keys) value = (value as Record<string, unknown> | undefined)?.[key];
  return JSON.stringify(value, (key, v) => (TUCA_KEYS.has(key) ? undefined : v)) ?? null;
}

/**
 * The stored lesson with Tuca's lines from the bundled one. `base` is the bundled lesson
 * the stored one came from: a line that is no longer equal to it was corrected, and stays.
 * So does a line about an exercise that is not the same in both lessons.
 */
export function withBundledTucaLines(
  stored: LessonScript,
  base: LessonScript,
  bundled: LessonScript,
): LessonScript {
  const before = new Map(listEditableTexts(base).map((t) => [t.path, t.text]));
  const after = new Map(listEditableTexts(bundled).map((t) => [t.path, t.text]));
  const changes = listEditableTexts(stored).flatMap(({ path, text }) => {
    const replacement = after.get(path);
    if (!TUCA_KEYS.has(keyOf(path)) || !replacement || replacement === text) return [];
    if (before.get(path) !== text || exerciseOf(stored, path) !== exerciseOf(bundled, path)) return [];
    return [{ path, current: text, replacement, reason: '' }];
  });
  return changes.length > 0 ? (applyCorrections(stored, changes) ?? stored) : stored;
}
