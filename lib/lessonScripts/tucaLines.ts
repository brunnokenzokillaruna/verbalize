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

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The items saved at the end and the words offered for each free sentence, unless a correction changed them. */
function withBundledWords(
  stored: LessonScript,
  base: LessonScript,
  bundled: LessonScript,
): LessonScript {
  const promptsOf = (script: LessonScript) =>
    script.stages.flatMap((s) => (s.type === 'create' ? s.prompts : []));
  const before = new Map(promptsOf(base).map((p) => [p.id, p]));
  const after = new Map(promptsOf(bundled).map((p) => [p.id, p]));
  return {
    ...stored,
    newItems: same(stored.newItems, base.newItems) ? bundled.newItems : stored.newItems,
    stages: stored.stages.map((stage) =>
      stage.type !== 'create'
        ? stage
        : {
            ...stage,
            prompts: stage.prompts.map((prompt) => {
              const next = after.get(prompt.id);
              const untouched = same(prompt.words, before.get(prompt.id)?.words);
              return next && untouched && same(prompt.models, next.models)
                ? { ...prompt, words: next.words }
                : prompt;
            }),
          },
    ),
  };
}

/**
 * The stored lesson with Tuca's lines and the word lists from the bundled one. `base` is the bundled lesson
 * the stored one came from: a line that is no longer equal to it was corrected, and stays.
 * So does a line about an exercise that is not the same in both lessons.
 */
export function withBundledTexts(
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
  const refreshed = changes.length > 0 ? (applyCorrections(stored, changes) ?? stored) : stored;
  return withBundledWords(refreshed, base, bundled);
}
