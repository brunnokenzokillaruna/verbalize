'use server';

import { callGeminiJSON } from '@/services/gemini';
import { getCachedVerb, saveVerbCache } from '@/services/firestore';
import {
  buildFullVerbTablePrompt,
  buildMissingTensesPrompt,
  buildTenseExamplesPrompt,
  extractTenseExamples,
  FULL_TABLE_TENSES_BY_LANG,
  mergeVerbConjugations,
  type TenseExamplesPayload,
} from '@/lib/verbs/generateVerbTable';
import {
  CORE_TENSES_BY_LANG,
  hasVerbTense,
  missingCoreTenses,
  VERB_TABLE_VERSION,
  type VerbTenseKey,
} from '@/lib/verbs/tenseKeys';
import {
  getTenseCategories,
  mergeTenseGuides,
  missingCategoryKeys,
} from '@/lib/verbs/tenseUsage';
import type { VerbDocument, SupportedLanguage } from '@/types';
import { unstable_cacheLife as cacheLife } from 'next/cache';
import { normalizeConjugations } from '@/utils/conjugationHelper';

type UpgradePayload = {
  conjugations?: Partial<VerbDocument['conjugations']>;
};

type ExamplesPayload = {
  tenseExamples?: TenseExamplesPayload;
};

/** Room for ~30 short sentence pairs (10 tenses × up to 4 uses) plus JSON. */
const EXAMPLES_MAX_TOKENS = 3600;

/**
 * Returns conjugation data for a verb (lessons, drills, tooltips).
 * Flow: Firestore → lazy-upgrade missing core tenses → else Gemini full generate → save → return.
 * A brand-new verb also gets its per-use examples, generated in parallel.
 *
 * `tableVersion` is part of the Next cache key so expanding the tense set invalidates stale entries.
 */
export async function getVerbConjugation(
  infinitive: string,
  language: SupportedLanguage,
): Promise<VerbDocument | null> {
  return getVerbConjugationCached(infinitive, language, VERB_TABLE_VERSION, false);
}

/**
 * Same as getVerbConjugation, and also makes sure every tense has one example
 * per use (Verb Explorer page). Verbs saved before usage categories keep their
 * conjugations as they are; only the missing examples are generated and added.
 */
export async function getVerbWithExamples(
  infinitive: string,
  language: SupportedLanguage,
): Promise<VerbDocument | null> {
  return getVerbConjugationCached(infinitive, language, VERB_TABLE_VERSION, true);
}

async function getVerbConjugationCached(
  infinitive: string,
  language: SupportedLanguage,
  tableVersion: number,
  withExamples: boolean,
): Promise<VerbDocument | null> {
  'use cache';
  cacheLife('weeks');
  void tableVersion;

  const clean = infinitive.trim().toLowerCase();
  if (!clean) return null;

  try {
    const cached = await getCachedVerb(clean, language);
    if (cached?.conjugations?.present) {
      cached.conjugations = normalizeConjugations(cached.conjugations, language);
      return await maybeUpgradeVerbDocument(cached, language, withExamples);
    }

    const { systemPrompt, prompt } = buildFullVerbTablePrompt(clean, language);
    const [data, examples] = await Promise.all([
      callGeminiJSON<VerbDocument>(prompt, systemPrompt, 2800, undefined, 'lightweight'),
      requestExamples(clean, language, allCategories(FULL_TABLE_TENSES_BY_LANG[language], language)),
    ]);

    if (!data || !data.infinitive || !data.conjugations?.present) {
      console.error('[getVerbConjugation] Invalid response from Gemini');
      return null;
    }

    data.infinitive = clean;
    data.language = language;
    data.tableVersion = VERB_TABLE_VERSION;
    data.conjugations = normalizeConjugations(data.conjugations, language);
    data.tenseGuides = mergeTenseGuides(language, data.conjugations, undefined, examples);
    // Old prompt shape: never persist the transient alias field.
    delete (data as { tenseExamples?: unknown }).tenseExamples;

    await saveVerbCache(data);
    return data;
  } catch (err) {
    console.error('[getVerbConjugation] Error:', err);
    return null;
  }
}

/** Every category of every listed tense: used for a brand-new verb. */
function allCategories(
  tenses: readonly VerbTenseKey[],
  language: SupportedLanguage,
): Partial<Record<VerbTenseKey, string[]>> {
  const out: Partial<Record<VerbTenseKey, string[]>> = {};
  for (const tense of tenses) {
    const cats = getTenseCategories(tense, language).map((c) => c.key);
    if (cats.length > 0) out[tense] = cats;
  }
  return out;
}

/** Ask for the given tense → category examples. Never throws: a failure means "no examples yet". */
async function requestExamples(
  infinitive: string,
  language: SupportedLanguage,
  missing: Partial<Record<VerbTenseKey, string[]>>,
): Promise<TenseExamplesPayload | undefined> {
  if (Object.keys(missing).length === 0) return undefined;
  try {
    const { systemPrompt, prompt } = buildTenseExamplesPrompt(infinitive, language, missing);
    const patch = await callGeminiJSON<ExamplesPayload>(
      prompt,
      systemPrompt,
      EXAMPLES_MAX_TOKENS,
      undefined,
      'lightweight',
    );
    return extractTenseExamples(patch);
  } catch (err) {
    console.warn('[getVerbConjugation] Tense examples request failed:', err);
    return undefined;
  }
}

/**
 * Fill the gaps of a stored verb without touching what is already there:
 * missing curriculum tenses always, missing per-use examples when asked.
 */
async function maybeUpgradeVerbDocument(
  cached: VerbDocument,
  language: SupportedLanguage,
  withExamples: boolean,
): Promise<VerbDocument> {
  let current: VerbDocument = { ...cached };
  let dirty = false;

  const missing = missingCoreTenses(cached.conjugations, language);
  if (missing.length > 0) {
    try {
      const { systemPrompt, prompt } = buildMissingTensesPrompt(
        cached.infinitive,
        language,
        missing,
      );
      const patch = await callGeminiJSON<UpgradePayload>(
        prompt,
        systemPrompt,
        1400,
        undefined,
        'lightweight',
      );
      const merged = mergeVerbConjugations(cached.conjugations, patch?.conjugations);
      current = { ...current, conjugations: normalizeConjugations(merged, language) };
      dirty = true;
      console.info(
        `[getVerbConjugation] Upgraded ${cached.infinitive}_${language} with: ${missing.join(', ')}`,
      );
    } catch (err) {
      console.warn('[getVerbConjugation] Upgrade failed; returning cached table:', err);
    }
  }

  if (withExamples) {
    const tenses = [
      ...new Set([
        ...CORE_TENSES_BY_LANG[language],
        ...(Object.keys(current.conjugations) as VerbTenseKey[]),
      ]),
    ].filter((key) => hasVerbTense(current.conjugations, key));

    const missingExamples: Partial<Record<VerbTenseKey, string[]>> = {};
    for (const tense of tenses) {
      const cats = missingCategoryKeys(tense, language, current.tenseGuides?.[tense]);
      if (cats.length > 0) missingExamples[tense] = cats;
    }

    const patch = await requestExamples(current.infinitive, language, missingExamples);
    if (patch) {
      current = {
        ...current,
        tenseGuides: mergeTenseGuides(language, current.conjugations, current.tenseGuides, patch),
      };
      dirty = true;
      console.info(
        `[getVerbConjugation] Added tense examples for ${current.infinitive}_${language}: ${Object.keys(missingExamples).join(', ')}`,
      );
    }
  }

  if (dirty || current.tableVersion !== VERB_TABLE_VERSION) {
    current = { ...current, tableVersion: VERB_TABLE_VERSION };
    try {
      await saveVerbCache(current);
    } catch (err) {
      console.warn('[getVerbConjugation] Could not save upgraded verb:', err);
    }
  }

  return current;
}
