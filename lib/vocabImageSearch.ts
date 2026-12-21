import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { normalizeWord } from '@/lib/wordTooltipUtils';
import { urlsAreSamePhoto } from '@/utils/canonicalImageKey';
import type { PexelsLocale } from '@/services/pexels';
import type { SupportedLanguage } from '@/types';

const TARGET_LOCALE: Record<SupportedLanguage, PexelsLocale> = {
  fr: 'fr-FR',
  en: 'en-US',
};

const STOP_WORDS = new Set([
  'isolated',
  'white',
  'background',
  'neutral',
  'the',
  'and',
  'for',
  'with',
  'uma',
  'um',
  'de',
  'da',
  'do',
]);

/** People appear in most stock photos, so they never prove a match alone. */
const GENERIC_PHOTO_WORDS = new Set([
  'person',
  'people',
  'man',
  'men',
  'woman',
  'women',
  'girl',
  'boy',
  'photo',
  'image',
]);

export interface PexelsPhotoCandidate {
  imageUrl: string;
  photographer: string;
  alt: string;
}

function tokenizeMeaning(text: string): string[] {
  return normalizeWord(text)
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function isPlaceholderTranslation(word: string, translation: string | undefined): boolean {
  if (!translation?.trim()) return true;
  return normalizeWord(word) === normalizeWord(translation);
}

export function scorePhotoCandidate(
  photo: PexelsPhotoCandidate,
  keyword: string,
  translation?: string,
): number {
  const altTokens = tokenizeMeaning(photo.alt || '');
  const keywordTokens = tokenizeMeaning(keyword);
  const translationTokens = translation ? tokenizeMeaning(translation) : [];
  const targets = [...new Set([...keywordTokens, ...translationTokens])];
  if (targets.length === 0) return photo.alt ? 1 : 0;

  let score = 0;
  for (const target of targets) {
    if (altTokens.some((alt) => alt.includes(target) || target.includes(alt))) {
      score += 2;
    }
  }

  if (photo.alt.trim()) score += 1;
  return score;
}

export interface VocabImageQuery {
  keyword: string;
  /** Pexels locale for the query; undefined means an English query. */
  locale?: PexelsLocale;
}

/**
 * Turns a PT-BR gloss into a short photo query: drops grammar notes in
 * parentheses ("(condicional de vouloir)") and keeps only the first meaning
 * ("garçom / atendente" → "garçom").
 */
export function cleanGlossForImageQuery(translation: string): string {
  return translation
    .replace(/\([^)]*\)?/g, ' ')
    .split(/[\/;,]| ou /)[0]
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Picks the Pexels query for a vocabulary card without calling Gemini:
 * an English keyword from the hook when there is one, otherwise the PT-BR
 * meaning searched with the pt-BR locale, otherwise the word itself searched
 * in its own language.
 */
export function buildVocabImageQueries(
  word: string,
  language: SupportedLanguage,
  translation?: string,
  precomputedKeyword?: string,
): VocabImageQuery[] {
  const cleanWord = sanitizeVocabularyToken(word);
  const queries: VocabImageQuery[] = [];
  const push = (query: VocabImageQuery) => {
    if (!query.keyword) return;
    if (queries.some((q) => q.keyword === query.keyword && q.locale === query.locale)) return;
    queries.push(query);
  };

  if (precomputedKeyword?.trim()) push({ keyword: precomputedKeyword.trim() });

  if (!isPlaceholderTranslation(cleanWord, translation)) {
    const gloss = cleanGlossForImageQuery(translation ?? '');
    if (gloss && normalizeWord(gloss) !== normalizeWord(cleanWord)) {
      push({ keyword: gloss, locale: 'pt-BR' });
    }
  }

  push({ keyword: cleanWord, locale: TARGET_LOCALE[language] });
  return queries;
}

/**
 * Best photo by alt-text score. Ties keep Pexels' own relevance order, which
 * is what matters for non-English queries (alt texts come back in English).
 */
export function pickBestPhoto(
  candidates: PexelsPhotoCandidate[],
  keyword: string,
  translation?: string,
  excludeUrls: string[] = [],
): PexelsPhotoCandidate | null {
  const filtered = candidates.filter(
    (photo) => !excludeUrls.some((excluded) => urlsAreSamePhoto(excluded, photo.imageUrl)),
  );
  if (filtered.length === 0) return null;

  const scored = filtered.map((photo, index) => ({
    photo,
    index,
    score: scorePhotoCandidate(photo, keyword, translation),
  }));
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored[0]?.photo ?? null;
}

/**
 * For an English keyword: the first photo (Pexels' relevance order) whose
 * description names the keyword's subject. When no description names it, the
 * top result stands; it came from an English query that describes the meaning,
 * which is far closer than a search on the source word itself.
 */
export function pickPhotoMatchingKeyword(
  candidates: PexelsPhotoCandidate[],
  keyword: string,
  excludeUrls: string[] = [],
): PexelsPhotoCandidate | null {
  const filtered = candidates.filter(
    (photo) => !excludeUrls.some((excluded) => urlsAreSamePhoto(excluded, photo.imageUrl)),
  );
  if (filtered.length === 0) return null;

  const targets = tokenizeMeaning(keyword).filter((token) => !GENERIC_PHOTO_WORDS.has(token));
  if (targets.length === 0) return filtered[0];

  // "phone" ~ "phones", "answer" ~ "answering"; short words must match whole.
  const same = (a: string, b: string) => {
    if (a.replace(/s$/, '') === b.replace(/s$/, '')) return true;
    const [short, long] = a.length <= b.length ? [a, b] : [b, a];
    return short.length >= 4 && long.startsWith(short);
  };
  const hits = (photo: PexelsPhotoCandidate) => {
    const alt = tokenizeMeaning(photo.alt || '');
    return targets.filter((target) => alt.some((token) => same(token, target))).length;
  };

  let best = filtered[0];
  let bestHits = hits(best);
  for (const photo of filtered.slice(1)) {
    if (bestHits === targets.length) break;
    const count = hits(photo);
    if (count > bestHits) {
      best = photo;
      bestHits = count;
    }
  }
  return best;
}
