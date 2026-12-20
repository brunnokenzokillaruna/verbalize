'use server';

import { searchPexelsPhotos } from '@/services/pexels';
import { getCachedImage, saveImageCache } from '@/services/firestore';
import { pickBestPhoto } from '@/lib/vocabImageSearch';
import { buildGrammarExampleQuery, grammarExampleCacheKey } from '@/lib/grammarExampleImage';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import { pexelsBudgetAllows } from '@/lib/pexelsBudget';
import type { SupportedLanguage, VocabImageResult } from '@/types';

/** Queries Pexels had no photo for, so this server does not ask again. */
const queriesWithoutPhoto = new Set<string>();

/**
 * Photo for a grammar example sentence, from the shared image bank.
 * Flow: image_cache ("frase_<query>") → Pexels (pt-BR locale) → save to the bank.
 * No Gemini: the query comes from the Portuguese sentence itself.
 */
export async function getGrammarExampleImage(
  portuguese: string,
  language: SupportedLanguage,
  options?: { cacheOnly?: boolean },
): Promise<VocabImageResult | null> {
  const query = buildGrammarExampleQuery(portuguese);
  if (!query) return null;
  const cacheKey = grammarExampleCacheKey(query);
  if (queriesWithoutPhoto.has(cacheKey)) return null;

  try {
    const cached = await getCachedImage(cacheKey);
    const rejected = cached?.rejectedImageUrls ?? [];
    if (
      cached?.approved &&
      cached.imageUrl &&
      !rejected.some((url) => urlsAreSamePhoto(url, cached.imageUrl))
    ) {
      return { imageUrl: cached.imageUrl, imageAlt: cached.photographer };
    }

    if (options?.cacheOnly) return null;

    // Grammar photos are a nice extra: they are the first to stop when the
    // free Pexels plan runs low, so vocabulary cards keep their searches.
    const candidates = await searchPexelsPhotos(query, {
      perPage: 6,
      maxPages: 1,
      locale: 'pt-BR',
      priority: 'extra',
    });
    const best = pickBestPhoto(candidates, query, undefined, rejected);
    if (!best) {
      // An empty answer can be a skipped search; only remember a real "no photo".
      if (candidates.length === 0 && pexelsBudgetAllows('extra')) queriesWithoutPhoto.add(cacheKey);
      return null;
    }

    await saveImageCache(cacheKey, {
      language,
      imageUrl: best.imageUrl,
      photographer: best.photographer,
      searchKeyword: query,
      searchLocale: 'pt-BR',
      translation: portuguese.replace(/\^\^/g, '').slice(0, 160),
      approved: true,
      kind: 'grammar_example',
    });
    return { imageUrl: best.imageUrl, imageAlt: best.photographer };
  } catch (err) {
    console.error('[getGrammarExampleImage] Error:', err);
    return null;
  }
}
