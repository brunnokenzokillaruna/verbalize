import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { ImageCacheDocument, SupportedLanguage, UserVocabularyDocument } from '@/types';

/** image_cache key for a vocabulary word, as getVocabImage writes it. */
export function vocabImageBankKey(word: string, language: SupportedLanguage): string {
  return `${sanitizeVocabularyToken(word)}_${language}`;
}

export interface VocabImageUpdate {
  id: string;
  imageUrl: string;
}

/**
 * Which saved vocabulary items should show the bank's photo instead of their
 * own: the bank is where the admin picks or replaces photos, so an approved
 * bank photo wins over the one the learner saw when the word was new.
 * Items without a photo get the bank's photo too.
 */
export function planVocabImageSync(
  items: UserVocabularyDocument[],
  bank: Map<string, ImageCacheDocument>,
  language: SupportedLanguage,
): VocabImageUpdate[] {
  const updates: VocabImageUpdate[] = [];
  for (const item of items) {
    if (!item.id) continue;
    const entry = bank.get(vocabImageBankKey(item.word, language));
    if (!entry?.approved || !entry.imageUrl) continue;
    const rejected = entry.rejectedImageUrls ?? [];
    if (rejected.some((url) => urlsAreSamePhoto(url, entry.imageUrl))) continue;
    if (item.imageUrl && urlsAreSamePhoto(item.imageUrl, entry.imageUrl)) continue;
    updates.push({ id: item.id, imageUrl: entry.imageUrl });
  }
  return updates;
}
