import { canonicalVocabKey } from '@/lib/vocabCanonical';
import type { UserVocabularyDocument, VocabWordClass } from '@/types';
import type { LessonScript } from './schema';

export interface LessonSavedItem {
  word: string;
  translation: string;
  imageUrl?: string;
  /** Page the item is shown on: Verbos, Palavras or Expressões. */
  wordClass: VocabWordClass;
  entryType?: UserVocabularyDocument['entryType'];
}

/** Everything a prepared lesson adds to the learner's bank when it ends, verbs first. */
export function lessonSavedItems(script: LessonScript): LessonSavedItem[] {
  const verbs = script.verbs ?? [];
  const verbKeys = new Set(verbs.map((v) => canonicalVocabKey(v.infinitive)));
  return [
    ...verbs.map((v) => ({ word: v.infinitive, translation: v.pt, wordClass: 'verb' as const })),
    ...script.newItems
      .filter((item) => !verbKeys.has(canonicalVocabKey(item.word)))
      .map((item): LessonSavedItem => {
        const base = { word: item.word, translation: item.pt, imageUrl: item.image };
        if (item.kind === 'word') return { ...base, wordClass: 'word' };
        return {
          ...base,
          wordClass: item.kind === 'phrasal_verb' ? 'verb' : 'expression',
          entryType: item.kind,
        };
      }),
  ];
}
