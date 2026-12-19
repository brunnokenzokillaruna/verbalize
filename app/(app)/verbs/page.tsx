'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2, Languages, AlertCircle, BookMarked } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getVerbConjugation } from '@/app/actions/getVerbConjugation';
import { getUserVocabulary, updateVocabTranslation } from '@/services/firestore';
import type { VerbDocument, SupportedLanguage, UserVocabularyDocument } from '@/types';
import { LANG_META } from './data';
import { VerbTenseList } from '@/components/verbs/VerbTenseList';
import { VerbResultHero } from '@/components/verbs/VerbResultHero';
import { VerbAuxiliaryHint } from '@/components/verbs/VerbAuxiliaryHint';
import { VerbDrillSession } from '@/components/verbs/VerbDrillSession';
import { VerbSprintCard } from '@/components/verbs/VerbSprintCard';
import { VerbSearchField } from '@/components/verbs/VerbSearchField';
import { LearnedVerbsSection, type LearnedVerb } from '@/components/verbs/LearnedVerbsSection';
import { translateWordsBatch } from '@/app/actions/translateWord';
import { pickBatchTranslation } from '@/lib/vocabTranslation';
import { isMissingTranslation } from '@/utils/vocabHelpers';
import { PassportDesk, PassportPageHeader, PassportSheet } from '@/components/ui/PassportDesk';
import {
  readVerbFromCache,
  writeVerbToCache,
  readBestSprintScore,
} from '@/utils/verbChallengeStorage';

const SPRINT_POOL_SIZE = 10;
const VERB_TRANSLATION_BATCH = 12;

async function fillMissingVerbTranslations(
  uid: string,
  language: SupportedLanguage,
  missing: UserVocabularyDocument[],
  isActive: () => boolean,
  onTranslated: (id: string, translation: string) => void,
) {
  for (let index = 0; index < missing.length; index += VERB_TRANSLATION_BATCH) {
    if (!isActive()) return;
    const batch = missing.slice(index, index + VERB_TRANSLATION_BATCH);
    const results = await translateWordsBatch(
      batch.map((item) => item.word),
      language,
      undefined,
      'initial',
    );
    for (const item of batch) {
      if (!isActive()) return;
      const translation = pickBatchTranslation(item.word, results, false);
      if (!translation) continue;
      try {
        await updateVocabTranslation(uid, item.word, language, translation, item.id);
      } catch (err) {
        console.error('[verbs] Falha ao salvar tradução de', item.word, err);
        continue;
      }
      onTranslated(item.id, translation);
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
  const [learnedVerbs, setLearnedVerbs] = useState<LearnedVerb[]>([]);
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
        const verbItems = items.filter((item) => item.wordType === 'verb');
        setLearnedVerbs(
          verbItems.map((item) => ({
            id: item.id,
            word: item.word,
            translation: isMissingTranslation(item) ? undefined : item.translation.trim(),
            firstSeen: item.firstSeen?.toMillis?.() ?? 0,
          })),
        );
        const missing = verbItems.filter(isMissingTranslation);
        if (missing.length > 0) {
          void fillMissingVerbTranslations(uid, language, missing, () => active, (id, translation) => {
            setLearnedVerbs((current) => current.map((verb) => (
              verb.id === id ? { ...verb, translation } : verb
            )));
          });
        }
      })
      .finally(() => {
        if (active) setVerbsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile?.uid, language]);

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

    const result = await getVerbConjugation(clean, language);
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
