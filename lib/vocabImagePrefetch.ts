import { devLog } from '@/lib/devLog';
import { getVocabImage, type GetVocabImageOptions } from '@/app/actions/getVocabImage';
import { describeVocabWord } from '@/app/actions/describeVocabWord';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { lookupStoredTranslation } from '@/lib/vocabTranslation';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { HookResult, LessonDefinition, SupportedLanguage, VocabImageResult } from '@/types';

type PrefetchVocabImagesParams = {
  hook: HookResult;
  lesson: LessonDefinition;
  setVocabImage: (word: string, image: VocabImageResult | null) => void;
  /** Live PT-BR glosses — preferred over hook.vocabTranslations (usually empty on live hooks). */
  translations?: Record<string, string>;
};

function resolvePrefetchTranslation(
  word: string,
  hook: HookResult,
  translations?: Record<string, string>,
): string | undefined {
  return (
    lookupStoredTranslation(translations ?? {}, word) ??
    hook.vocabTranslations?.[word]?.translation
  );
}

type VocabPhotoPlan =
  | { skip: true }
  | { skip: false; keyword?: string; options: GetVocabImageOptions };

/**
 * Live hooks carry no imageKeywords, so without this the photo came from a
 * PT-BR or source-word search that cannot be checked against the meaning.
 * One cached call turns the in-context gloss into an English photo query.
 */
async function planVocabPhoto(
  word: string,
  hook: HookResult,
  language: SupportedLanguage,
  translation: string | undefined,
): Promise<VocabPhotoPlan> {
  const hookKeyword = hook.imageKeywords?.[word];
  const base: GetVocabImageOptions = { translation, acceptBestEffort: true };
  if (hookKeyword) {
    return { skip: false, keyword: hookKeyword, options: { ...base, precomputedKeyword: hookKeyword } };
  }

  const described = await describeVocabWord(word, language, translation);
  if (!described) return { skip: false, options: base };
  // Abstract word: a random photo would teach the wrong meaning.
  if (!described.imageKeyword) return { skip: true };
  return {
    skip: false,
    keyword: described.imageKeyword,
    options: {
      ...base,
      precomputedKeyword: described.imageKeyword,
      keywordOnly: true,
      replaceUnreviewedBank: true,
    },
  };
}

/**
 * Fetches vocabulary images in parallel (lessons have at most 2 words).
 * Prefer calling after the vocab-card translations land so Pexels search/validation
 * have a PT-BR meaning. acceptBestEffort keeps a closest photo instead of an empty card.
 */
export async function prefetchVocabImages({
  hook,
  lesson,
  setVocabImage,
  translations,
}: PrefetchVocabImagesParams): Promise<void> {
  const words = hook.newVocabulary.map(sanitizeVocabularyToken);
  const dialogue = hook.dialogue;
  const language = lesson.language;

  if (words.length === 0) return;

  const tImages = performance.now();
  devLog(`[Timing] Buscando imagens (${words.length} palavras)...`);

  const plans = new Map<string, VocabPhotoPlan>();
  const imageResults = await Promise.all(
    words.map(async (word) => {
      const t = performance.now();
      const translation = resolvePrefetchTranslation(word, hook, translations);
      const plan = await planVocabPhoto(word, hook, language, translation);
      plans.set(word, plan);
      const result = plan.skip
        ? null
        : await getVocabImage(word, dialogue, language, [], plan.keyword, plan.options);
      setVocabImage(word, result);
      devLog(`[Timing] Imagem '${word}': ${(performance.now() - t).toFixed(0)}ms`);
      return { word, result };
    }),
  );

  devLog(`[Timing] ✅ Todas as imagens (paralelo): ${(performance.now() - tImages).toFixed(0)}ms`);

  const usedUrls: string[] = [];
  const refetchWords: Array<{ word: string; fallback: VocabImageResult }> = [];

  imageResults.forEach(({ word, result }) => {
    if (result?.imageUrl && usedUrls.some((u) => urlsAreSamePhoto(u, result.imageUrl))) {
      refetchWords.push({ word, fallback: result });
    } else if (result?.imageUrl) {
      usedUrls.push(result.imageUrl);
    }
  });

  if (refetchWords.length === 0) return;

  for (const { word, fallback } of refetchWords) {
    const plan = plans.get(word);
    const result = plan && !plan.skip
      ? await getVocabImage(word, dialogue, language, [...usedUrls], plan.keyword, plan.options)
      : null;

    if (result?.imageUrl && !usedUrls.some((u) => urlsAreSamePhoto(u, result.imageUrl))) {
      setVocabImage(word, result);
      usedUrls.push(result.imageUrl);
    } else {
      setVocabImage(word, fallback);
      if (fallback.imageUrl) usedUrls.push(fallback.imageUrl);
    }
  }
}
