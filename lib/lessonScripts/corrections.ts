import { parseLessonScript } from './check';
import type { LessonScript } from './schema';

/** One proposed fix: the text at `path` (e.g. "stages.1.items.0.hint") changes from `current` to `replacement`. */
export interface ScriptCorrection {
  path: string;
  current: string;
  replacement: string;
  reason: string;
}

/** Pictures, ids and structure are never touched by an automatic correction. */
const LOCKED_KEYS = new Set([
  'id',
  'lessonId',
  'language',
  'tag',
  'type',
  'kind',
  'infinitive',
  'who',
  'line',
  'speaker',
  'narrator',
  'objective',
  'tone',
  'tongue',
  'image',
  'background',
  // What the picture shows: only a person looking at it can change these.
  'facts',
  'notInScene',
]);
const MAX_TEXT = 400;

/** Every text an automatic correction may change, with its path. */
export function listEditableTexts(script: LessonScript): Array<{ path: string; text: string }> {
  const out: Array<{ path: string; text: string }> = [];
  const walk = (value: unknown, path: string, key: string) => {
    if (typeof value === 'string') {
      if (!LOCKED_KEYS.has(key)) out.push({ path, text: value });
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}.${i}`, key));
      // An empty slot at the end lets a check add one more accepted answer.
      if (key === 'alsoOk') out.push({ path: `${path}.${value.length}`, text: '' });
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) walk(v, path ? `${path}.${k}` : k, k);
    }
  };
  walk(script, '', '');
  return out;
}

/**
 * Applies the corrections together and returns the new script, or null when
 * any of them does not match the text on record or the result is inconsistent.
 */
export function applyCorrections(
  script: LessonScript,
  corrections: ScriptCorrection[],
): LessonScript | null {
  const editable = new Map(listEditableTexts(script).map((t) => [t.path, t.text]));
  const next = structuredClone(script) as unknown as Record<string, unknown>;

  for (const { path, current, replacement } of corrections) {
    const text = replacement.trim();
    if (!text || text.length > MAX_TEXT || editable.get(path) !== current) return null;
    const keys = path.split('.');
    const last = keys.pop()!;
    let target: Record<string, unknown> = next;
    for (const key of keys) target = target[key] as Record<string, unknown>;
    target[last] = text;
  }
  return parseLessonScript(next);
}
