import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { describeVocabWord } from '@/app/actions/describeVocabWord';
import { getVerbConjugation, getVerbWithExamples } from '@/app/actions/getVerbConjugation';
import { getVocabImage } from '@/app/actions/getVocabImage';
import type { LearnedVerb } from '@/components/verbs/LearnedVerbsSection';
import { isVerbItem } from '@/lib/vocabWordClass';
import { pickBatchTranslation } from '@/lib/vocabTranslation';
import { updateVocabImage, updateVocabTranslation } from '@/services/firestore';
import type { SupportedLanguage, UserVocabularyDocument, VerbDocument } from '@/types';
import { readBestSprintScore, readVerbFromCache, writeVerbToCache } from '@/utils/verbChallengeStorage';
import { isMissingImage, isMissingTranslation } from '@/utils/vocabHelpers';
import { lastLearnedMs } from '@/utils/vocabPageHelpers';

const SPRINT_POOL_SIZE = 10;
/** Cards filled per visit, so an old bank does not spend the photo quota at once. */
const VERB_FILL_PER_VISIT = 12;

/**
 * Fills missing translations and photos of learned verbs, most recent first.
 * Same path as "Completar" on the word cards: the main meaning when there is no
 * translation yet (never one narrow use), and a photo searched in English for
 * that meaning, checked against Pexels' descriptions.
 */
async function fillVerbCards(
  uid: string,
  language: SupportedLanguage,
  verbs: UserVocabularyDocument[],
  isActive: () => boolean,
  onUpdate: (id: string, patch: Partial<UserVocabularyDocument>) => void,
) {
  const pending = verbs
    .filter((item) => isMissingTranslation(item) || isMissingImage(item))
    .sort((a, b) => lastLearnedMs(b) - lastLearnedMs(a))
    .slice(0, VERB_FILL_PER_VISIT);

  for (const item of pending) {
    if (!isActive()) return;
    const needsTranslation = isMissingTranslation(item);
    try {
      const described = await describeVocabWord(
        item.word,
        language,
        needsTranslation ? undefined : item.translation,
      );
      if (!described || !isActive()) continue;

      let translation = item.translation;
      if (needsTranslation) {
        const picked = pickBatchTranslation(
          item.word,
          described.translation ? [{ word: item.word, translation: described.translation }] : null,
          false,
        );
        if (picked) {
          translation = picked;
          await updateVocabTranslation(uid, item.word, language, picked, item.id);
          onUpdate(item.id, { translation: picked, translationConfirmed: true });
        }
      }

      if (!isMissingImage(item)) continue;
      if (!described.imageKeyword) {
        await updateVocabImage(uid, item.word, language, '', item.id);
        onUpdate(item.id, { imageSkipped: true });
        continue;
      }
      const meaning = translation && translation !== item.word ? translation : undefined;
      const image = await getVocabImage(item.word, meaning ?? item.word, language, [], undefined, {
        translation: meaning,
        precomputedKeyword: described.imageKeyword,
        keywordOnly: true,
        replaceUnreviewedBank: true,
      });
      if (image?.imageUrl) {
        await updateVocabImage(uid, item.word, language, image.imageUrl, item.id);
        onUpdate(item.id, { imageUrl: image.imageUrl });
      }
    } catch (err) {
      console.error('[verbs] Falha ao completar', item.word, err);
    }
  }
}

/**
 * The verbs of the Palavras page: the learner's list, one open verb with its
 * photo, and the one-minute drill.
 */
export function useVerbLibrary({
  uid,
  items,
  language,
  setItems,
  fillCards,
}: {
  uid: string | undefined;
  /** The whole word bank; the hook picks the verbs. */
  items: UserVocabularyDocument[];
  language: SupportedLanguage;
  setItems: Dispatch<SetStateAction<UserVocabularyDocument[]>>;
  /** Complete missing meanings and photos. On only while the verbs are in view, to spare the photo quota. */
  fillCards: boolean;
}) {
  const [verb, setVerb] = useState<VerbDocument | null>(null);
  const [conjugating, setConjugating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTense, setSelectedTense] = useState('present');
  const [drillState, setDrillState] = useState<'idle' | 'loading' | 'running'>('idle');
  const [drillVerbs, setDrillVerbs] = useState<VerbDocument[]>([]);
  const [sprintError, setSprintError] = useState<string | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const verbCacheRef = useRef<Map<string, VerbDocument>>(new Map());

  // Switching language starts over on the list.
  useEffect(() => {
    setVerb(null);
    setError(null);
    verbCacheRef.current.clear();
  }, [language]);

  const verbItems = useMemo(() => items.filter(isVerbItem), [items]);
  const learnedVerbs = useMemo<LearnedVerb[]>(() => verbItems.map((item) => ({
    id: item.id,
    word: item.word,
    translation: isMissingTranslation(item) ? undefined : item.translation.trim(),
    imageUrl: item.imageUrl,
    learnedAt: lastLearnedMs(item),
  })), [verbItems]);

  // Photo of the open verb: the learner's card when it has one, otherwise
  // the same search the cards use (saved on the card when it is theirs).
  const [heroImage, setHeroImage] = useState<string | null | undefined>(undefined);
  const openVerbKey = verb ? `${verb.infinitive.toLowerCase()}|${language}` : '';
  const openVerbItem = useMemo(
    () => (verb ? verbItems.find((item) => item.word.trim().toLowerCase() === verb.infinitive.trim().toLowerCase()) : undefined),
    [verb, verbItems],
  );
  const openVerbImage = openVerbItem?.imageUrl;
  useEffect(() => {
    if (!verb) {
      setHeroImage(undefined);
      return;
    }
    if (openVerbImage) {
      setHeroImage(openVerbImage);
      return;
    }
    if (openVerbItem?.imageSkipped) {
      setHeroImage(null);
      return;
    }
    let active = true;
    setHeroImage(undefined);
    void (async () => {
      const translation = openVerbItem && !isMissingTranslation(openVerbItem)
        ? openVerbItem.translation
        : verb.translation;
      const described = await describeVocabWord(verb.infinitive, language, translation || undefined);
      if (!described?.imageKeyword) {
        if (active) setHeroImage(null);
        return;
      }
      const meaning = translation || described.translation || undefined;
      const image = await getVocabImage(verb.infinitive, meaning ?? verb.infinitive, language, [], undefined, {
        translation: meaning,
        precomputedKeyword: described.imageKeyword,
        keywordOnly: true,
        replaceUnreviewedBank: true,
      });
      if (!active) return;
      setHeroImage(image?.imageUrl ?? null);
      if (image?.imageUrl && uid && openVerbItem) {
        await updateVocabImage(uid, openVerbItem.word, language, image.imageUrl, openVerbItem.id);
        setItems((current) => current.map((item) => (
          item.id === openVerbItem.id ? { ...item, imageUrl: image.imageUrl } : item
        )));
      }
    })().catch((err) => {
      console.error('[verbs] Falha ao buscar imagem do verbo', err);
      if (active) setHeroImage(null);
    });
    return () => {
      active = false;
    };
    // openVerbItem is read only through openVerbImage / its id, so a card
    // update does not restart the search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openVerbKey, openVerbImage, openVerbItem?.id, openVerbItem?.imageSkipped]);

  // Each update re-renders verbItems, so the run must not stop on that: it
  // stops only when the page closes or the language changes.
  const fillStarted = useRef(new Set<string>());
  const fillLanguage = useRef<SupportedLanguage | null>(null);
  useEffect(() => {
    fillLanguage.current = language;
    return () => {
      fillLanguage.current = null;
    };
  }, [language]);
  useEffect(() => {
    if (!uid || !fillCards) return;
    const fresh = verbItems.filter((item) => !fillStarted.current.has(item.id));
    if (fresh.length === 0) return;
    fresh.forEach((item) => fillStarted.current.add(item.id));
    void fillVerbCards(uid, language, fresh, () => fillLanguage.current === language, (id, patch) => {
      setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    });
  }, [uid, language, verbItems, fillCards, setItems]);

  useEffect(() => {
    if (!uid) return;
    setBestScore(readBestSprintScore(uid, language));
  }, [uid, language]);

  const cacheVerb = useCallback((doc: VerbDocument) => {
    verbCacheRef.current.set(doc.infinitive.toLowerCase(), doc);
    writeVerbToCache(language, doc);
  }, [language]);

  const openVerb = useCallback(async (infinitive: string) => {
    const clean = infinitive.trim();
    if (!clean) return;
    setConjugating(clean);
    setError(null);
    setVerb(null);
    try {
      const result = await getVerbWithExamples(clean, language);
      if (result) {
        cacheVerb(result);
        setVerb(result);
        setSelectedTense('present');
      } else {
        setError('Não foi possível encontrar o verbo. Verifique a ortografia e tente novamente.');
      }
    } catch (err) {
      console.error('[verbs] Falha ao conjugar', err);
      setError('Não foi possível conjugar agora. Tente de novo.');
    } finally {
      setConjugating(null);
    }
  }, [language, cacheVerb]);

  const closeVerb = useCallback(() => {
    setVerb(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const startDrill = useCallback(async () => {
    if (learnedVerbs.length === 0 || !uid) return;
    setDrillState('loading');
    setSprintError(null);

    const poolSize = Math.min(SPRINT_POOL_SIZE, learnedVerbs.length);
    const shuffled = [...learnedVerbs].sort(() => 0.5 - Math.random()).slice(0, poolSize);
    const docs: VerbDocument[] = [];
    const toFetch: string[] = [];

    for (const { word } of shuffled) {
      const cached = verbCacheRef.current.get(word.toLowerCase()) ?? readVerbFromCache(language, word);
      if (cached) {
        docs.push(cached);
        verbCacheRef.current.set(word.toLowerCase(), cached);
      } else {
        toFetch.push(word);
      }
    }

    try {
      if (toFetch.length > 0) {
        const fetched = await Promise.all(toFetch.map((w) => getVerbConjugation(w, language)));
        for (const doc of fetched) {
          if (doc) {
            cacheVerb(doc);
            docs.push(doc);
          }
        }
      }

      if (docs.length > 0) {
        setDrillVerbs(docs);
        setDrillState('running');
      } else {
        setDrillState('idle');
        setSprintError('Não foi possível carregar os verbos para o treino. Tente de novo.');
      }
    } catch {
      setDrillState('idle');
      setSprintError('Não foi possível começar o treino. Tente de novo.');
    }
  }, [learnedVerbs, language, uid, cacheVerb]);

  const closeDrill = useCallback(() => {
    setDrillState('idle');
    if (uid) setBestScore(readBestSprintScore(uid, language));
  }, [uid, language]);

  return {
    learnedVerbs,
    verb,
    /** Photo of the open verb; undefined while it loads, null when none fits. */
    heroImage,
    /** The verb being conjugated, for the waiting screen. */
    conjugating,
    error,
    clearError,
    selectedTense,
    setSelectedTense,
    openVerb,
    closeVerb,
    drillState,
    drillVerbs,
    sprintError,
    bestScore,
    startDrill,
    closeDrill,
  };
}
