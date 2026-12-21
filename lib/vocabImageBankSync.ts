import { stripDefiniteArticle } from '@/lib/frenchArticle';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { ImageCacheDocument, SupportedLanguage, UserVocabularyDocument } from '@/types';

/**
 * image_cache key for a vocabulary word, as getVocabImage writes it. "le
 * poste" and "poste" share one photo: the key leaves out the article.
 */
export function vocabImageBankKey(word: string, language: SupportedLanguage): string {
  return `${sanitizeVocabularyToken(stripDefiniteArticle(word))}_${language}`;
}

export interface VocabImageUpdate {
  id: string;
  /** null = the learner's photo was rejected by the admin and nothing replaces it yet. */
  imageUrl: string | null;
}

export interface VocabImageBankSeed {
  key: string;
  imageUrl: string;
  /** PT-BR meaning saved with the word, shown to the admin. */
  translation?: string;
}

export interface VocabImageSyncPlan {
  itemUpdates: VocabImageUpdate[];
  /** Words the bank has no photo for yet: the learner's photo becomes the bank's. */
  bankSeeds: VocabImageBankSeed[];
}

/**
 * One photo per word, decided in the bank:
 * - the bank has a photo learners can see → every learner gets that photo;
 * - the learner's photo was rejected by the admin → it is taken off;
 * - the bank has no photo for the word → the learner's photo goes into the
 *   bank (so the admin sees it and every other learner gets the same one).
 */
export function planVocabImageSync(
  items: UserVocabularyDocument[],
  bank: Map<string, ImageCacheDocument>,
  language: SupportedLanguage,
): VocabImageSyncPlan {
  const itemUpdates: VocabImageUpdate[] = [];
  const bankSeeds: VocabImageBankSeed[] = [];
  const seeded = new Set<string>();

  for (const item of items) {
    if (!item.id) continue;
    const key = vocabImageBankKey(item.word, language);
    const entry = bank.get(key);
    const rejected = entry?.rejectedImageUrls ?? [];
    const isRejected = (url: string) => rejected.some((r) => urlsAreSamePhoto(r, url));
    const bankPhoto = entry?.approved && entry.imageUrl && !isRejected(entry.imageUrl)
      ? entry.imageUrl
      : null;

    // "Completar" found no photo that can show this word (an abstract word):
    // only a photo the admin picked by hand may fill it later.
    if (item.imageSkipped && !item.imageUrl && !entry?.reviewed) continue;

    if (bankPhoto) {
      if (!item.imageUrl || !urlsAreSamePhoto(item.imageUrl, bankPhoto)) {
        itemUpdates.push({ id: item.id, imageUrl: bankPhoto });
      }
      continue;
    }

    if (!item.imageUrl) continue;
    if (isRejected(item.imageUrl)) {
      itemUpdates.push({ id: item.id, imageUrl: null });
      continue;
    }

    // The admin rejected the bank photo and has not picked another one yet
    // (the entry exists without an approved photo): leave the learner's own
    // photo alone instead of making it the bank's choice.
    if (entry?.imageUrl) continue;

    if (!seeded.has(key)) {
      seeded.add(key);
      bankSeeds.push({
        key,
        imageUrl: item.imageUrl,
        ...(item.translation ? { translation: item.translation } : {}),
      });
    }
  }

  return { itemUpdates, bankSeeds };
}
