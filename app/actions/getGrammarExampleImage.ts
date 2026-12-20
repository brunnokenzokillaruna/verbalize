'use server';

import { searchPexelsPhotos } from '@/services/pexels';
import { getCachedImage, saveImageCache } from '@/services/firestore';
import { pickBestPhoto } from '@/lib/vocabImageSearch';
import { buildGrammarExampleQuery, grammarExampleCacheKey } from '@/lib/grammarExampleImage';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { SupportedLanguage, VocabImageResult } from '@/types';

/**
 * Photo for a grammar example sentence, from the shared image bank.
 * Flow: image_cache ("frase_<query>") → Pexels (pt-BR locale) → save to the bank.
 * No Gemini: the query comes from the Portuguese sentence itself.
 */
export async function getGrammarExampleImage(
  portuguese: string,
  language: SupportedLanguage,
): Promise<VocabImageResult | null> {
  const query = buildGrammarExampleQuery(portuguese);
  if (!query) return null;
  const cacheKey = grammarExampleCacheKey(query);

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

    const candidates = await searchPexelsPhotos(query, { perPage: 6, maxPages: 1, locale: 'pt-BR' });
    const best = pickBestPhoto(candidates, query, undefined, rejected);
    if (!best) return null;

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
