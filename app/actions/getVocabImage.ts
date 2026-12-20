'use server';

import { searchPexelsPhotos } from '@/services/pexels';
import { getCachedImage, saveImageCache } from '@/services/firestore';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { buildVocabImageQueries, pickBestPhoto } from '@/lib/vocabImageSearch';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { SupportedLanguage, VocabImageResult } from '@/types';

function isRejectedPhoto(url: string, rejected: string[] = []): boolean {
  return rejected.some((blocked) => urlsAreSamePhoto(blocked, url));
}

export interface GetVocabImageOptions {
  translation?: string;
  precomputedKeyword?: string;
  /** When false, always re-search even if a cached image exists. */
  allowCached?: boolean;
  /** Kept for callers; every search now keeps the closest photo. */
  acceptBestEffort?: boolean;
}

/**
 * Returns an image for a vocabulary word from the shared image bank.
 *
 * Flow: image_cache (the bank) → Pexels → save to the bank.
 * No Gemini: the query is the PT-BR meaning searched with Pexels' pt-BR locale
 * (or the word itself in its own language), and the photo is picked by Pexels'
 * relevance plus alt-text score. Once a word has a photo it is reused by every
 * learner, so Pexels is only called the first time a word shows up.
 */
export async function getVocabImage(
  word: string,
  _sentence: string,
  language: SupportedLanguage,
  excludeUrls: string[] = [],
  precomputedKeyword?: string,
  options?: GetVocabImageOptions,
): Promise<VocabImageResult | null> {
  try {
    const cleanWord = sanitizeVocabularyToken(word);
    const cacheKey = `${cleanWord}_${language}`;
    const translation = options?.translation?.trim();
    const keywordHint = options?.precomputedKeyword ?? precomputedKeyword;
    const cached = await getCachedImage(cacheKey);
    const adminRejected = cached?.rejectedImageUrls ?? [];
    const blocked = [...excludeUrls, ...adminRejected];

    if (
      options?.allowCached !== false &&
      cached?.approved &&
      cached.imageUrl &&
      !isRejectedPhoto(cached.imageUrl, blocked)
    ) {
      return { imageUrl: cached.imageUrl, imageAlt: cached.photographer };
    }

    const queries = buildVocabImageQueries(cleanWord, language, translation, keywordHint);
    for (const query of queries) {
      const candidates = await searchPexelsPhotos(query.keyword, {
        perPage: 8,
        maxPages: 1,
        locale: query.locale,
      });
      const best = pickBestPhoto(candidates, query.keyword, translation, blocked);
      if (!best) continue;

      // Only fill the bank when it has no approved photo for this word yet.
      // excludeUrls is a per-lesson "already used by another card" list, so an
      // approved bank photo skipped for that reason must stay as it is.
      const bankHasApproved = Boolean(
        cached?.approved && cached.imageUrl && !isRejectedPhoto(cached.imageUrl, adminRejected),
      );
      if (!bankHasApproved) {
        await saveImageCache(cacheKey, {
          language,
          imageUrl: best.imageUrl,
          photographer: best.photographer,
          searchKeyword: query.keyword,
          ...(query.locale ? { searchLocale: query.locale } : {}),
          approved: true,
          kind: 'vocab',
          ...(translation ? { translation } : {}),
        });
      }
      return { imageUrl: best.imageUrl, imageAlt: best.photographer };
    }

    return null;
  } catch (err) {
    console.error('[getVocabImage] Error:', err);
    return null;
  }
}
