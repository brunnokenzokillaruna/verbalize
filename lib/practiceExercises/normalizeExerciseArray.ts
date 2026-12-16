import type { Exercise } from '@/types';

const OPTION_TEXT_KEYS = ['text', 'option', 'label', 'value', 'content', 'answer'] as const;

/**
 * Gemini sometimes sends a string option as an object (`{ "text": "…" }`).
 * Exercises whose options are real objects (grammar-trap `{sentence, …}`,
 * image-match `{word, …}`, bridge-choice) are left alone: only objects that
 * carry nothing but a text-like field are flattened to that string.
 */
function coerceOptionToString(option: unknown): unknown {
  if (!option || typeof option !== 'object' || Array.isArray(option)) return option;
  const obj = option as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 0 || keys.length > 2) return option;
  for (const key of OPTION_TEXT_KEYS) {
    const value = obj[key];
    if (typeof value === 'string') {
      const others = keys.filter((k) => k !== key);
      // Allow one harmless companion such as an id/index, never `isCorrect`/`sentence`.
      if (others.every((k) => k === 'id' || k === 'index')) return value;
    }
  }
  return option;
}

function coerceStringOptions(exercise: Exercise): Exercise {
  const data = (exercise as { data?: unknown }).data;
  if (!data || typeof data !== 'object') return exercise;
  const record = data as Record<string, unknown>;
  if (Array.isArray(record.options)) {
    record.options = record.options.map(coerceOptionToString);
  }
  return exercise;
}

/**
 * Gemini sometimes wraps the array in an object despite "JSON array only" instructions.
 * Accept common shapes so we don't throw away an otherwise usable response.
 */
export function normalizeExerciseArray(raw: unknown): Exercise[] | null {
  let list: Exercise[] | null = null;

  if (Array.isArray(raw)) {
    list = raw.length > 0 ? (raw as Exercise[]) : null;
  } else if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    for (const key of ['exercises', 'data', 'items', 'practice'] as const) {
      const value = obj[key];
      if (Array.isArray(value) && value.length > 0) {
        list = value as Exercise[];
        break;
      }
    }
  }

  if (!list) return null;
  return list.map((ex) => (ex && typeof ex === 'object' ? coerceStringOptions(ex) : ex));
}
