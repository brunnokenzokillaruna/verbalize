'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Loader2, Languages, AlertCircle, BookMarked } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getVerbConjugation, getVerbWithExamples } from '@/app/actions/getVerbConjugation';
import { getUserVocabulary, updateVocabImage, updateVocabTranslation } from '@/services/firestore';
import type { VerbDocument, SupportedLanguage, UserVocabularyDocument } from '@/types';
import { LANG_META } from './data';
import { VerbTenseList } from '@/components/verbs/VerbTenseList';
import { VerbResultHero } from '@/components/verbs/VerbResultHero';
import { VerbAuxiliaryHint } from '@/components/verbs/VerbAuxiliaryHint';
import { VerbDrillSession } from '@/components/verbs/VerbDrillSession';
import { VerbSprintCard } from '@/components/verbs/VerbSprintCard';
import { VerbSearchField } from '@/components/verbs/VerbSearchField';
import { LearnedVerbsSection, type LearnedVerb } from '@/components/verbs/LearnedVerbsSection';
import { describeVocabWord } from '@/app/actions/describeVocabWord';
import { getVocabImage } from '@/app/actions/getVocabImage';
import { useVocabWordClasses } from '@/hooks/useVocabWordClasses';
import { isVerbItem } from '@/lib/vocabWordClass';
import { pickBatchTranslation } from '@/lib/vocabTranslation';
import { isMissingImage, isMissingTranslation } from '@/utils/vocabHelpers';
import { PassportDesk, PassportPageHeader, PassportSheet } from '@/components/ui/PassportDesk';
import {
  readVerbFromCache,
  writeVerbToCache,
  readBestSprintScore,
} from '@/utils/verbChallengeStorage';

const SPRINT_POOL_SIZE = 10;
/** Cards filled per visit, so an old bank does not spend the photo quota at once. */
const VERB_FILL_PER_VISIT = 12;

/**
 * Fills missing translations and photos of learned verbs, most recent first.
 * Same path as "Completar" in Vocabulário: the main meaning when there is no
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
    .sort((a, b) => (b.firstSeen?.toMillis?.() ?? 0) - (a.firstSeen?.toMillis?.() ?? 0))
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

// ── Page ──────────────────────────────────────────────────────────────────────

export default function VerbsPage() {
  const { profile } = useAuthStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [verb, setVerb] = useState<VerbDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTense, setSelectedTense] = useState('present');
  const [vocabItems, setVocabItems] = useState<UserVocabularyDocument[]>([]);
  const [verbsLoading, setVerbsLoading] = useState(true);

  // Drill state
  const [drillState, setDrillState] = useState<'idle' | 'loading' | 'running'>('idle');
  const [drillVerbs, setDrillVerbs] = useState<VerbDocument[]>([]);
  const [bestSprintScore, setBestSprintScore] = useState<number | null>(null);

  const verbCacheRef = useRef<Map<string, VerbDocument>>(new Map());

  const language = (profile?.currentTargetLanguage ?? 'fr') as SupportedLanguage;
  const langMeta = LANG_META[language];

  // Switching language starts over on the list.
  useEffect(() => {
    setVerb(null);
    setInput('');
    setError(null);
  }, [language]);

  useEffect(() => {
    const uid = profile?.uid;
    if (!uid) {
      setVerbsLoading(false);
      return;
    }
    let active = true;
    setVerbsLoading(true);
    getUserVocabulary(uid, language)
      .then((items) => {
        if (!active) return;
        setVocabItems(items);
      })
      .catch((err) => console.error('[verbs] Falha ao carregar verbos', err))
      .finally(() => {
        if (active) setVerbsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile?.uid, language]);

  // Older banks saved many verbs as nouns; this sorts them once.
  useVocabWordClasses(profile?.uid, vocabItems, language, setVocabItems);

  const verbItems = useMemo(() => vocabItems.filter(isVerbItem), [vocabItems]);
  const learnedVerbs = useMemo<LearnedVerb[]>(() => verbItems.map((item) => ({
    id: item.id,
    word: item.word,
    translation: isMissingTranslation(item) ? undefined : item.translation.trim(),
    imageUrl: item.imageUrl,
    firstSeen: item.firstSeen?.toMillis?.() ?? 0,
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
      const uid = profile?.uid;
      if (image?.imageUrl && uid && openVerbItem) {
        await updateVocabImage(uid, openVerbItem.word, language, image.imageUrl, openVerbItem.id);
        setVocabItems((current) => current.map((item) => (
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
    const uid = profile?.uid;
    if (!uid) return;
    const fresh = verbItems.filter((item) => !fillStarted.current.has(item.id));
    if (fresh.length === 0) return;
    fresh.forEach((item) => fillStarted.current.add(item.id));
    void fillVerbCards(uid, language, fresh, () => fillLanguage.current === language, (id, patch) => {
      setVocabItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    });
  }, [profile?.uid, language, verbItems]);

  useEffect(() => {
    if (!profile?.uid) return;
    setBestSprintScore(readBestSprintScore(profile.uid, language));
  }, [profile?.uid, language]);

  function cacheVerb(doc: VerbDocument) {
    verbCacheRef.current.set(doc.infinitive.toLowerCase(), doc);
    writeVerbToCache(language, doc);
  }

  function getCachedVerb(word: string): VerbDocument | undefined {
    const key = word.toLowerCase();
    return (
      verbCacheRef.current.get(key) ??
      readVerbFromCache(language, word) ??
      undefined
    );
  }

  async function handleSearch(infinitive: string) {
    const clean = infinitive.trim();
    if (!clean) return;
    setInput(clean);
    setLoading(true);
    setError(null);
    setVerb(null);

    const result = await getVerbWithExamples(clean, language);
    setLoading(false);

    if (!result) {
      setError('Não foi possível encontrar o verbo. Verifique a ortografia e tente novamente.');
    } else {
      cacheVerb(result);
      setVerb(result);
      setSelectedTense('present');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function clearVerbResult() {
    setVerb(null);
    setInput('');
    setError(null);
    setSelectedTense('present');
  }

  const startDrill = useCallback(async () => {
    if (learnedVerbs.length === 0 || !profile?.uid) return;
    setDrillState('loading');
    setError(null);

    const poolSize = Math.min(SPRINT_POOL_SIZE, learnedVerbs.length);
    const shuffled = [...learnedVerbs].sort(() => 0.5 - Math.random()).slice(0, poolSize);
    const docs: VerbDocument[] = [];
    const toFetch: string[] = [];

    for (const { word } of shuffled) {
      const cached = getCachedVerb(word);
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
        setError('Não foi possível carregar os verbos para o sprint.');
      }
    } catch {
      setDrillState('idle');
      setError('Erro ao iniciar o sprint.');
    }
  }, [learnedVerbs, language, profile?.uid, verbCacheRef]);

  function handleDrillClose() {
    setDrillState('idle');
    if (profile?.uid) {
      setBestSprintScore(readBestSprintScore(profile.uid, language));
    }
  }

  function handleReviewFromDrill(word: string) {
    handleSearch(word);
  }

  const showList = !verb && !loading;

  return (
    <PassportDesk language={language} className="pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12 animate-fade-in">
      <PassportPageHeader
        Icon={BookMarked}
        language={language}
        title="Verbos"
        subtitle="Conjugue qualquer verbo e treine os que você já viu nas lições."
      />

      <main className="px-2.5 sm:px-5">
        <PassportSheet className="px-0 sm:px-0" innerClassName="px-4 py-5 sm:px-6 sm:py-6 flex flex-col gap-7">
          {showList && (
            <>
              <VerbSearchField
                query={input}
                placeholder={langMeta.placeholder}
                conjugating={loading}
                onQueryChange={(value) => {
                  setInput(value);
                  setError(null);
                }}
                onSubmit={handleSearch}
              />

              {error && <ErrorNote message={error} />}

              {verbsLoading ? (
                <div className="flex flex-col items-center gap-3 py-12 text-center" role="status">
                  <Loader2 size={18} className="animate-spin" style={{ color: 'var(--color-primary)' }} aria-hidden />
                  <p className="text-sm font-medium text-text-muted">Carregando seus verbos…</p>
                </div>
              ) : (
                <>
                  {!input.trim() &&
                    (learnedVerbs.length > 0 ? (
                      <VerbSprintCard
                        verbCount={learnedVerbs.length}
                        bestScore={bestSprintScore}
                        loading={drillState === 'loading'}
                        onStart={startDrill}
                      />
                    ) : (
                      <EmptyVerbs />
                    ))}

                  <LearnedVerbsSection
                    verbs={learnedVerbs}
                    query={input}
                    language={language}
                    onOpen={handleSearch}
                    onConjugate={handleSearch}
                  />
                </>
              )}
            </>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-4 py-16 text-center animate-fade-in" role="status">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full animate-pulse"
                style={{ backgroundColor: 'var(--color-primary-light)' }}
              >
                <Languages size={24} style={{ color: 'var(--color-primary)' }} aria-hidden />
              </div>
              <div>
                <p className="font-display text-xl font-bold text-text-primary">Conjugando {input.trim()}…</p>
                <p className="mt-1 text-sm text-text-muted">Isso leva alguns segundos na primeira vez.</p>
              </div>
            </div>
          )}

          {verb && !loading && (
            <div className="flex flex-col gap-6 animate-slide-up-spring">
              <VerbResultHero
                infinitive={verb.infinitive}
                translation={verb.translation}
                language={language}
                langLabel={langMeta.label}
                imageUrl={heroImage}
                onClear={clearVerbResult}
              />

              <VerbAuxiliaryHint infinitive={verb.infinitive} language={language} />

              <VerbTenseList
                verb={verb}
                selectedTense={selectedTense}
                onSelectTense={setSelectedTense}
                language={language}
              />
            </div>
          )}
        </PassportSheet>
      </main>

      {drillState === 'running' && profile?.uid && (
        <VerbDrillSession
          verbs={drillVerbs}
          language={language}
          uid={profile.uid}
          onClose={handleDrillClose}
          onReviewVerb={handleReviewFromDrill}
        />
      )}
    </PassportDesk>
  );
}

function ErrorNote({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl p-4 text-sm animate-scale-in"
      style={{
        backgroundColor: 'var(--color-error-bg)',
        color: 'var(--color-error)',
        border: '1px solid color-mix(in srgb, var(--color-error) 25%, transparent)',
      }}
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}

function EmptyVerbs() {
  return (
    <section
      aria-labelledby="verbs-empty-heading"
      className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-strong px-6 py-8 text-center"
    >
      <span
        className="flex h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--color-verb-bg)', color: 'var(--color-verb)' }}
        aria-hidden
      >
        <Languages size={22} />
      </span>
      <h2 id="verbs-empty-heading" className="font-display text-[19px] font-bold leading-tight text-text-primary">
        Seus verbos aparecem aqui
      </h2>
      <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
        Cada lição concluída traz verbos novos para esta lista e para o sprint de conjugação. Enquanto isso, busque
        qualquer verbo no campo acima.
      </p>
    </section>
  );
}
