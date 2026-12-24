import type { SupportedLanguage } from '@/types';

/**
 * Per-language passport cover, in the paints of the mascot: olive for FR, navy denim for EN.
 * Values are colour tokens from app/globals.css, never raw colours.
 */
export const PASSPORT_COVERS: Record<SupportedLanguage, { cover: string; coverDeep: string; foil: string; code: string }> = {
  fr: { cover: 'var(--color-oliva-700)', coverDeep: 'var(--color-oliva-900)', foil: 'var(--color-ocre-400)', code: 'FRA' },
  en: { cover: 'var(--color-jeans-700)', coverDeep: 'var(--color-jeans-900)', foil: 'var(--color-ocre-400)', code: 'USA' },
};
