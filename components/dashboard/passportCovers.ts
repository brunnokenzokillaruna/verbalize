import type { SupportedLanguage } from '@/types';

/** Per-language passport cover, after the real booklets: EU burgundy (FR), US navy (EN). */
export const PASSPORT_COVERS: Record<SupportedLanguage, { cover: string; coverDeep: string; foil: string; code: string }> = {
  fr: { cover: '#5A1B27', coverDeep: '#3D1019', foil: '#D4B25A', code: 'FRA' },
  en: { cover: '#1C2B4D', coverDeep: '#121D36', foil: '#D4B25A', code: 'USA' },
};
