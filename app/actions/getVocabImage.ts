'use server';

import { searchPexelsPhotos } from '@/services/pexels';
import { getCachedImage, saveImageCache } from '@/services/firestore';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { stripDefiniteArticle } from '@/lib/frenchArticle';
import { vocabImageBankKey } from '@/lib/vocabImageBankSync';
import { buildVocabImageQueries, cleanGlossForImageQuery, pickBestPhoto, pickPhotoMatchingKeyword } from '@/lib/vocabImageSearch';
import { normalizeWord } from '@/lib/wordTooltipUtils';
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
  /**
   * Search only the English keyword (no PT-BR / source-word fallbacks, whose
   * photos cannot be checked against the meaning) and prefer a photo whose
   * description names it.
   */
  keywordOnly?: boolean;
  /**
   * Re-search when the bank photo was picked automatically by the old
   * PT-BR / source-word search (and put the new one in the bank), or for
   * another meaning of the word (new photo used here only). Photos the admin
   * reviewed stay.
   */
  replaceUnreviewedBank?: boolean;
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
    // "le poste" is searched and stored as "poste", so both share one photo.
    const cleanWord = sanitizeVocabularyToken(stripDefiniteArticle(word));
    const cacheKey = vocabImageBankKey(word, language);
    const translation = options?.translation?.trim();
    const keywordHint = options?.precomputedKeyword ?? precomputedKeyword;
    const legacyKey = `${sanitizeVocabularyToken(word)}_${language}`;
    const cached =
      (await getCachedImage(cacheKey)) ??
      (legacyKey !== cacheKey ? await getCachedImage(legacyKey) : null);
    const adminRejected = cached?.rejectedImageUrls ?? [];
    const blocked = [...excludeUrls, ...adminRejected];

    const keywordOnly = Boolean(options?.keywordOnly && keywordHint?.trim());
    // A bank photo picked automatically from a PT-BR or source-word search
    // (the old way) cannot be trusted; neither can one found for another
    // meaning of the word. Admin-reviewed photos always stay.
    const bankOldStyle = Boolean(cached && (cached.searchLocale || !cached.searchKeyword));
    const bankOtherMeaning = Boolean(
      translation &&
      cached?.translation &&
      normalizeWord(cleanGlossForImageQuery(translation)) !==
        normalizeWord(cleanGlossForImageQuery(cached.translation)),
    );
    const bankIsStale = Boolean(
      options?.replaceUnreviewedBank &&
      keywordHint?.trim() &&
      cached &&
      !cached.reviewed &&
      (bankOldStyle || bankOtherMeaning),
    );

    if (
      options?.allowCached !== false &&
      !bankIsStale &&
      cached?.approved &&
      cached.imageUrl &&
      !isRejectedPhoto(cached.imageUrl, blocked)
    ) {
      return { imageUrl: cached.imageUrl, imageAlt: cached.photographer };
    }

    const queries = keywordOnly
      ? [{ keyword: keywordHint!.trim() }]
      : buildVocabImageQueries(cleanWord, language, translation, keywordHint);
    for (const query of queries) {
      const candidates = await searchPexelsPhotos(query.keyword, {
        perPage: keywordOnly ? 15 : 8,
        maxPages: 1,
        locale: query.locale,
      });
      const best = keywordOnly
        ? pickPhotoMatchingKeyword(candidates, query.keyword, blocked)
        : pickBestPhoto(candidates, query.keyword, translation, blocked);
      if (!best) continue;

      // Only fill the bank when it has no approved photo for this word yet.
      // excludeUrls is a per-lesson "already used by another card" list, so an
      // approved bank photo skipped for that reason must stay as it is.
      const bankHasApproved = Boolean(
        cached?.approved && cached.imageUrl && !isRejectedPhoto(cached.imageUrl, adminRejected),
      );
      // A photo for another meaning is used here only; the bank keeps its own.
      if (!bankHasApproved || (bankIsStale && bankOldStyle)) {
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
