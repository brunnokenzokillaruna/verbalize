import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { classifyVocabWords } from '@/app/actions/classifyVocabWords';
import { updateVocabWordClasses } from '@/services/firestore';
import { knownWordClass } from '@/lib/vocabWordClass';
import type { SupportedLanguage, UserVocabularyDocument, VocabWordClass } from '@/types';

/**
 * Classifies, once, saved items that have no verb / word / expression class
 * yet (older learners' banks), saves the answer and updates the list, so
 * verbs leave Vocabulário for Verbos and phrases move to Expressões.
 */
export function useVocabWordClasses(
  uid: string | undefined,
  items: UserVocabularyDocument[],
  language: SupportedLanguage,
  setItems: Dispatch<SetStateAction<UserVocabularyDocument[]>>,
): void {
  const attempted = useRef(new Set<string>());

  useEffect(() => {
    if (!uid) return;
    const pending = items.filter(
      (item) => item.id && !knownWordClass(item) && !attempted.current.has(item.id),
    );
    if (pending.length === 0) return;
    pending.forEach((item) => attempted.current.add(item.id));

    void (async () => {
      const classes = await classifyVocabWords(pending.map((item) => item.word), language);
      const updates: Array<{ id: string; wordClass: VocabWordClass }> = [];
      for (const item of pending) {
        const wordClass = classes[item.word.trim()];
        if (wordClass) updates.push({ id: item.id, wordClass });
      }
      if (updates.length === 0) return;
      await updateVocabWordClasses(uid, updates);
      const byId = new Map(updates.map((update) => [update.id, update.wordClass]));
      setItems((current) => current.map((item) => {
        const wordClass = byId.get(item.id);
        if (!wordClass) return item;
        return { ...item, wordClass, ...(wordClass === 'verb' ? { wordType: 'verb' as const } : {}) };
      }));
    })().catch((err) => console.error('[useVocabWordClasses]', err));
  }, [uid, items, language, setItems]);
}
