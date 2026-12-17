import { getVerbConjugation } from '@/app/actions/getVerbConjugation';
import { resolveConjugationPreviewTense } from '@/lib/grammarBridge/usagePedagogy';
import { buildConjugationPreviewFromVerbDoc } from '@/lib/verbs/buildConjugationPreview';
import { mapPreviewTenseToVerbKey, pickAvailableTense } from '@/lib/verbs/tenseKeys';
import type { GrammarBridgeResult, SupportedLanguage } from '@/types';
import { extractVerbOnlyForm } from '@/utils/conjugationHelper';
import { mergeFormationTable } from '@/lib/grammarBridge/formation';

/**
 * Overwrite verbSpotlight.conjugationPreview from the Firestore verb cache.
 * Uses the grammar-focus tense when present; never substitutes présent for another tense.
 */
export async function hydrateConjugationPreview(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
): Promise<GrammarBridgeResult> {
  const spotlight = bridge.verbSpotlight;
  if (!spotlight?.infinitive?.trim()) return bridge;

  const verbDoc = await getVerbConjugation(spotlight.infinitive, language);
  if (!verbDoc?.conjugations) return bridge;

  const previewTense = resolveConjugationPreviewTense(grammarFocus, language);
  const mapped = mapPreviewTenseToVerbKey(previewTense);

  // Rare paradigms we still do not store — leave Gemini rows (usually []).
  if (mapped === null) {
    return bridge;
  }

  const tenseKey = pickAvailableTense(verbDoc.conjugations, mapped, { allowFallback: false });
  if (!tenseKey) return bridge;

  const preview = buildConjugationPreviewFromVerbDoc(verbDoc, tenseKey, language);
  if (preview.length === 0) return bridge;

  return {
    ...bridge,
    verbSpotlight: {
      ...spotlight,
      conjugationPreview: preview,
    },
  };
}

/**
 * Formation lessons: the model table's forms are replaced by the verb bank's
 * (generate-once cache), so the paradigm the learner copies is never invented.
 */
export async function hydrateFormationTable(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
): Promise<GrammarBridgeResult> {
  const formation = bridge.formation;
  const infinitive = formation?.table.infinitive?.trim();
  if (!formation || !infinitive) return bridge;

  const mapped = mapPreviewTenseToVerbKey(resolveConjugationPreviewTense(grammarFocus, language));
  if (mapped === null) return bridge;

  try {
    const verbDoc = await getVerbConjugation(infinitive, language);
    if (!verbDoc?.conjugations) return bridge;
    const tenseKey = pickAvailableTense(verbDoc.conjugations, mapped, { allowFallback: false });
    if (!tenseKey) return bridge;
    const forms = verbDoc.conjugations[tenseKey] as Record<string, string> | undefined;
    if (!forms) return bridge;
    return {
      ...bridge,
      formation: mergeFormationTable(formation, forms, (pronoun, form) =>
        extractVerbOnlyForm(pronoun, form, language),
      ),
    };
  } catch (err) {
    console.warn('[hydrateFormationTable] verb bank unavailable, keeping the model table:', err);
    return bridge;
  }
}
