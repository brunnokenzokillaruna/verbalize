import type { SupportedLanguage } from '@/types';
import { TENSE_LABELS } from '@/utils/conjugationHelper';

export { TENSE_LABELS };

/**
 * Tenses grouped by when the action happens, in the order a learner steps
 * through them. Only the tenses stored for a verb are shown.
 */
export const TENSE_GROUPS: { key: string; label: string; tenses: string[] }[] = [
  { key: 'now', label: 'Agora', tenses: ['present', 'presentContinuous'] },
  { key: 'past', label: 'Antes', tenses: ['past', 'imperfect', 'pastContinuous', 'pluperfect'] },
  { key: 'future', label: 'Depois', tenses: ['nearFuture', 'future', 'futurePerfect'] },
  { key: 'mood', label: 'Outros', tenses: ['conditional', 'conditionalPast', 'subjunctive'] },
];

export const LANG_META: Record<SupportedLanguage, { label: string; flag: string; placeholder: string }> = {
  fr: { label: 'Francês', flag: '🇫🇷', placeholder: 'Qualquer verbo: être, aller…' },
  en: { label: 'Inglês',  flag: '🇺🇸', placeholder: 'Qualquer verbo: to be, to go…' },
};
