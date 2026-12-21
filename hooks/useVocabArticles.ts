import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { addFrenchArticles } from '@/app/actions/addFrenchArticles';
import { updateVocabArticles } from '@/services/firestore';
import { hasDefiniteArticle } from '@/lib/frenchArticle';
import { canonicalVocabKey } from '@/lib/vocabCanonical';
import { knownWordClass } from '@/lib/vocabWordClass';
import type { SupportedLanguage, UserVocabularyDocument } from '@/types';

/**
 * Lessons teach French nouns with their article ("le poste"). Words saved
 * before that are checked once: nouns get their article in the saved item,
 * and every checked item is marked so it is not asked about again.
 */
export function useVocabArticles(
  uid: string | undefined,
  items: UserVocabularyDocument[],
  language: SupportedLanguage,
  setItems: Dispatch<SetStateAction<UserVocabularyDocument[]>>,
): void {
  const attempted = useRef(new Set<string>());

  useEffect(() => {
    if (!uid || language !== 'fr') return;
    // Wait for the verb / word / expression class; only single words can be nouns.
    const pending = items.filter(
      (item) =>
        item.id &&
        !item.articleChecked &&
        knownWordClass(item) === 'word' &&
        !hasDefiniteArticle(item.word) &&
        !/\s/.test(item.word.trim()) &&
        !attempted.current.has(item.id),
    );
    if (pending.length === 0) return;
    pending.forEach((item) => attempted.current.add(item.id));

    void (async () => {
      const answers = await addFrenchArticles(pending.map((item) => item.word));
      const updates: Array<{ id: string; word?: string }> = [];
      for (const item of pending) {
        const answer = answers[item.word.trim()];
        if (answer === undefined) continue;
        updates.push(answer ? { id: item.id, word: answer } : { id: item.id });
      }
      if (updates.length === 0) return;
      await updateVocabArticles(uid, updates);
      const byId = new Map(updates.map((update) => [update.id, update.word]));
      setItems((current) => current.map((item) => {
        if (!byId.has(item.id)) return item;
        const word = byId.get(item.id);
        return word
          ? { ...item, word, wordKey: canonicalVocabKey(word), articleChecked: true }
          : { ...item, articleChecked: true };
      }));
    })().catch((err) => console.error('[useVocabArticles]', err));
  }, [uid, items, language, setItems]);
}
