import type { LessonTag } from '@/types';

/** Full-bleed colour (under white text) and ink (text and outlines) of each lesson type that has prepared lessons. */
const THEMES: Partial<Record<LessonTag, { cover: string; ink: string }>> = {
  DIAL: { cover: 'var(--type-cover-red)', ink: 'var(--stamp-ink-red)' },
  VOC: { cover: 'var(--type-cover-blue)', ink: 'var(--stamp-ink-blue)' },
  GRAM: { cover: 'var(--type-cover-green)', ink: 'var(--stamp-ink-green)' },
  VERB: { cover: 'var(--type-cover-teal)', ink: 'var(--stamp-ink-teal)' },
  EXPR: { cover: 'var(--type-cover-orange)', ink: 'var(--stamp-ink-orange)' },
  PRON: { cover: 'var(--type-cover-violet)', ink: 'var(--stamp-ink-violet)' },
  MISS: { cover: 'var(--type-cover-magenta)', ink: 'var(--stamp-ink-magenta)' },
  CULT: { cover: 'var(--type-cover-sienna)', ink: 'var(--stamp-ink-sienna)' },
};

export function getLessonTypeTheme(tag: LessonTag): { cover: string; ink: string } {
  return THEMES[tag] ?? { cover: 'var(--color-cover)', ink: 'var(--color-primary)' };
}
