import type { GrammarStep, GrammarStepType } from '@/lib/grammarBridge/types';

/** Steps whose `target` / `portuguese` sentences are drawn with the ^^highlight^^ applied. */
const HIGHLIGHTING_STEPS: ReadonlySet<GrammarStepType> = new Set<GrammarStepType>([
  'regra',
  'formula',
  'compare',
  'pattern',
  'item',
  'transfer',
  'formation-reuse',
  'formation-lookalike',
  'formation-usage',
]);

const HIGHLIGHTED_KEYS: ReadonlySet<string> = new Set(['target', 'portuguese']);

function stripMarkers(value: unknown, keepSentences: boolean, key = ''): unknown {
  if (typeof value === 'string') {
    return keepSentences && HIGHLIGHTED_KEYS.has(key) ? value : value.replace(/\^\^/g, '');
  }
  if (Array.isArray(value)) return value.map((item) => stripMarkers(item, keepSentences));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, stripMarkers(v, keepSentences, k)]),
    );
  }
  return value;
}

/**
 * The model puts ^^ in any field, not only where the prompt asks for it. Drops
 * the marker from every text the step shows as is, so it never reaches the learner.
 */
export function stripStrayHighlightMarkers(step: GrammarStep): GrammarStep {
  return stripMarkers(step, HIGHLIGHTING_STEPS.has(step.type)) as GrammarStep;
}
