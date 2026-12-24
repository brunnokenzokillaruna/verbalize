import type { LessonTag } from '@/types';

/** `new`: added behind the learner's current lesson, open and not stamped yet. */
export type StampStatus = 'completed' | 'current' | 'new' | 'locked';

/** The optional stops after a theme's lessons. */
export type StopKind = 'music' | 'podcast' | 'video';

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
  REVIEW: { label: 'Revisão', abbr: 'REVIEW' },
};

/**
 * Passport-ink stamp designs, one per lesson type (see TAG_VARIANT). Each pairs
 * its own shape with its own ink. The inks live outside the app palette on
 * purpose (--stamp-ink-* in globals.css), so no two lesson types share a colour
 * and none of them looks like the gold of the lesson waiting to be started.
 */
export const STAMP_VARIANTS: StampVariant[] = [
  { shape: 'ticket', color: 'var(--stamp-ink-blue)' },
  { shape: 'oval', color: 'var(--stamp-ink-red)' },
  { shape: 'ring', color: 'var(--stamp-ink-green)' },
  { shape: 'rect', color: 'var(--stamp-ink-violet)' },
  { shape: 'pill', color: 'var(--stamp-ink-orange)' },
  { shape: 'seal', color: 'var(--stamp-ink-slate)' },
  { shape: 'hexagon', color: 'var(--stamp-ink-teal)' },
  { shape: 'shield', color: 'var(--stamp-ink-magenta)' },
  { shape: 'arch', color: 'var(--stamp-ink-sienna)' },
];

/** Each lesson type has its own stamp design (index into STAMP_VARIANTS). */
const TAG_VARIANT: Record<LessonTag, number> = {
  VOC: 0, // ticket, blue
  DIAL: 1, // oval, red
  GRAM: 2, // double circle, green
  PRON: 3, // rectangle, violet
  EXPR: 4, // rounded label, orange
  REVIEW: 5, // scalloped seal, slate
  VERB: 6, // hexagon, teal
  MISS: 7, // shield, magenta
  CULT: 8, // arch, sienna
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
  return (((h % 15) + 15) % 15) - 7;
}

/** Small deterministic integer for SVG noise seeds. */
export function stampNoiseSeed(seed: string): number {
  let h = 7;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 17 + seed.charCodeAt(i)) % 997;
  }
  return h;
}

/** sessionStorage key: the id of the lesson, song or episode just finished, so its stamp lands on the dashboard. */
export const JUST_STAMPED_KEY = 'verbalize_just_stamped';

/** sessionStorage key: a lesson of the theme whose optional stops the passport opens on. */
export const OPEN_STOPS_KEY = 'verbalize_open_stops';
