import { stripDefiniteArticle } from '@/lib/frenchArticle';
import type { UserVocabularyDocument, VocabWordClass } from '@/types';

const EXPRESSION_ENTRY_TYPES = new Set(['chunk', 'collocation', 'expression']);

/**
 * The class an item can be given without asking Gemini, or null when it must
 * be classified. Older lessons saved every "vocabulário novo" as a noun, even
 * verbs such as "décrocher", so a stored 'noun' alone proves nothing.
 */
export function knownWordClass(
  item: Pick<UserVocabularyDocument, 'wordClass' | 'wordType' | 'entryType'>,
): VocabWordClass | null {
  if (item.wordClass) return item.wordClass;
  if (item.wordType === 'verb' || item.entryType === 'phrasal_verb') return 'verb';
  if (item.entryType && EXPRESSION_ENTRY_TYPES.has(item.entryType)) return 'expression';
  return null;
}

/**
 * Class used to place an item while it waits to be classified: a multi-word
 * item reads as an expression, a single word as a word.
 */
export function wordClassOf(
  item: Pick<UserVocabularyDocument, 'word' | 'wordClass' | 'wordType' | 'entryType'>,
): VocabWordClass {
  const known = knownWordClass(item);
  if (known) return known;
  // "le poste" is one noun with its article, not a phrase.
  return /\s/.test(stripDefiniteArticle(item.word)) ? 'expression' : 'word';
}

export function isVerbItem(item: Pick<UserVocabularyDocument, 'word' | 'wordClass' | 'wordType' | 'entryType'>): boolean {
  return wordClassOf(item) === 'verb';
}

/** Image-match exercises: a photo shows a thing or an action, not a phrase. */
export function suitsImageMatch(
  item: Pick<UserVocabularyDocument, 'word' | 'wordClass' | 'wordType' | 'entryType'>,
): boolean {
  return wordClassOf(item) !== 'expression';
}
