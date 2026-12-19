import type { LessonTag } from '@/types';

export type StampStatus = 'completed' | 'current' | 'locked';

export type StampShape =
  | 'ticket'
  | 'oval'
  | 'ring'
  | 'rect'
  | 'pill'
  | 'seal'
  | 'hexagon'
  | 'shield'
  | 'arch';

export type StampVariant = {
  shape: StampShape;
  color: string;
};

/** Label + abbreviation per lesson tag. */
export const STAMP_STYLES: Record<LessonTag, { label: string; abbr: string }> = {
  GRAM: { label: 'Gramática', abbr: 'GRAM' },
  VOC: { label: 'Vocabulário', abbr: 'VOC' },
  DIAL: { label: 'Diálogo', abbr: 'DIAL' },
  MISS: { label: 'Missão', abbr: 'MISS' },
  PRON: { label: 'Pronúncia', abbr: 'PRON' },
  VERB: { label: 'Verbos', abbr: 'VERB' },
  EXPR: { label: 'Expressões', abbr: 'EXPR' },
  CULT: { label: 'Cultura', abbr: 'CULT' },
  REVIEW: { label: 'Checkpoint', abbr: 'REVIEW' },
};

/**
 * Passport-ink stamp designs, one per lesson type (see TAG_VARIANT). Each pairs
 * its own shape with its own ink, so no two lesson types share a look.
 */
export const STAMP_VARIANTS: StampVariant[] = [
  { shape: 'ticket', color: 'var(--color-info)' },
  { shape: 'oval', color: 'var(--color-vocab)' },
  { shape: 'ring', color: 'var(--color-success)' },
  { shape: 'rect', color: 'var(--color-verb)' },
  { shape: 'pill', color: 'var(--color-gold-dark)' },
  { shape: 'seal', color: 'var(--color-text-secondary)' },
  { shape: 'hexagon', color: 'var(--color-primary-dark)' },
  { shape: 'shield', color: 'var(--color-text-primary)' },
  { shape: 'arch', color: 'var(--color-gold)' },
];

/** Each lesson type has its own stamp design (index into STAMP_VARIANTS). */
const TAG_VARIANT: Record<LessonTag, number> = {
  VOC: 0, // ticket, blue
  DIAL: 1, // oval, gold
  GRAM: 2, // double circle, green
  PRON: 3, // rectangle, deep blue
  EXPR: 4, // rounded label, dark gold
  REVIEW: 5, // scalloped seal, slate
  VERB: 6, // hexagon, dark green
  MISS: 7, // shield, navy ink
  CULT: 8, // arch, yellow gold
};

export function stampVariantIndex(tag: LessonTag | string): number {
  return TAG_VARIANT[tag as LessonTag] ?? TAG_VARIANT.GRAM;
}

export const STAMP_CURRENT_COLOR = 'var(--color-gold)';
export const STAMP_LOCKED_COLOR = 'var(--color-text-muted)';

/** Deterministic slight tilt so completed stamps feel hand-pressed. */
export function stampRotation(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return (h % 15) - 7;
}

/** Small deterministic integer for SVG noise seeds. */
export function stampNoiseSeed(seed: string): number {
  let h = 7;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 17 + seed.charCodeAt(i)) % 997;
  }
  return h;
}
