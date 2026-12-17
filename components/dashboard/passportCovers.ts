import type { SupportedLanguage } from '@/types';

/**
 * Per-language passport cover, in the Brazilian flag palette: green for FR, blue for EN.
 * Values are colour tokens from app/globals.css, never raw colours.
 */
export const PASSPORT_COVERS: Record<SupportedLanguage, { cover: string; coverDeep: string; foil: string; code: string }> = {
  fr: { cover: 'var(--color-verde-700)', coverDeep: 'var(--color-verde-900)', foil: 'var(--color-gold)', code: 'FRA' },
  en: { cover: 'var(--color-azul-700)', coverDeep: 'var(--color-azul-900)', foil: 'var(--color-gold)', code: 'USA' },
};
