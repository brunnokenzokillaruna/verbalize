import type { SupportedLanguage } from '@/types';

const KEY = 'verbalize_last_language';

/** The language studied last on this device. Known before the profile arrives, so the first screen can use its colours. */
export function readLastLanguage(): SupportedLanguage {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

export function saveLastLanguage(language: SupportedLanguage): void {
  try {
    localStorage.setItem(KEY, language);
  } catch {
    // Storage can be blocked: the first screen then keeps the default cover.
  }
}
