import { normalizeFormKey } from '@/lib/grammarBridge/visualPedagogy';

/** One colour per grammatical form, the same on the timeline and on the decision guide. */
export const FORM_COLORS = [
  { stroke: 'var(--color-primary)', fill: 'var(--color-primary-light)' },
  { stroke: 'var(--color-vocab)', fill: 'var(--color-vocab-bg)' },
  { stroke: 'var(--color-verb)', fill: 'var(--color-verb-bg)' },
  { stroke: 'var(--color-success)', fill: 'var(--color-success-bg)' },
] as const;

export function formColor(form: string | undefined, formColors: Record<string, number>) {
  const slot = formColors[normalizeFormKey(form)] ?? 0;
  return FORM_COLORS[slot % FORM_COLORS.length];
}
