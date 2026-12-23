import type { LessonTag } from '@/types';

/** Full-bleed colour (under white text) and ink (text and outlines) of each lesson type that has prepared lessons. */
const THEMES: Partial<Record<LessonTag, { cover: string; ink: string }>> = {
  DIAL: { cover: 'var(--type-cover-red)', ink: 'var(--stamp-ink-red)' },
  VOC: { cover: 'var(--type-cover-blue)', ink: 'var(--stamp-ink-blue)' },
};

export function getLessonTypeTheme(tag: LessonTag): { cover: string; ink: string } {
  return THEMES[tag] ?? { cover: 'var(--color-cover)', ink: 'var(--color-primary)' };
}
