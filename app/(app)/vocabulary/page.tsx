'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { getUserVocabulary, getUserMistakes } from '@/services/firestore';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

import { PassportBook, type PassportBookPage } from '@/components/ui/PassportBook';
import { VocabularyReviewPage } from '@/components/vocabulary/VocabularyReviewPage';
import { VocabularyLibrarySection } from '@/components/vocabulary/VocabularyLibrarySection';
import { VocabularyLoadingState } from '@/components/vocabulary/VocabularyLoadingState';
import { LIBRARY_KINDS, type LibraryKind } from '@/components/vocabulary/LibraryHead';
import { LearnedVerbsSection } from '@/components/verbs/LearnedVerbsSection';
import { VerbDrillSession } from '@/components/verbs/VerbDrillSession';
import { VerbPages } from '@/components/verbs/VerbPages';
import { PassportLoader } from '@/components/ui/PassportLoader';
import { FlashcardReviewSession } from '@/components/vocabulary/FlashcardReviewSession';
import { ContextReviewSession } from '@/components/vocabulary/ContextReviewSession';
import { ContextReviewLoading } from '@/components/vocabulary/ContextReviewLoading';
import { VisualReviewSession } from '@/components/vocabulary/VisualReviewSession';

import { LANG_META } from '@/lib/verbs/tenseGroups';
import { useVerbLibrary } from '@/hooks/useVerbLibrary';
import { useVocabEnrich } from '@/hooks/useVocabEnrich';
import { useVocabWordClasses } from '@/hooks/useVocabWordClasses';
import { useVocabArticles } from '@/hooks/useVocabArticles';
import { wordClassOf } from '@/lib/vocabWordClass';
import { useVocabReview } from '@/hooks/useVocabReview';
import {
  computeVocabCounts,
  filterVocabulary,
  isReviewedToday,
  type SrsFilter,
} from '@/utils/vocabPageHelpers';

/** Links into one part of the page: /vocabulary?ver=verbos */
const KIND_PARAMS: Record<string, LibraryKind> = { palavras: 'word', verbos: 'verb', expressoes: 'expression' };

/** Palavras: the learner's words, verbs and expressions, with everything to practise them. */
export default function VocabularyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const linkedVerb = searchParams.get('verbo')?.trim() ?? '';
  const linkedKind = linkedVerb ? 'verb' : KIND_PARAMS[searchParams.get('ver') ?? ''];
  const { user, profile } = useAuthStore();
  const [items, setItems] = useState<UserVocabularyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [libraryTab, setLibraryTab] = useState<LibraryKind>(linkedKind ?? 'word');
  const [page, setPage] = useState<PassportBookPage>(linkedKind ? 'right' : 'left');
  const [searchQuery, setSearchQuery] = useState('');
  const [srsFilter, setSrsFilter] = useState<SrsFilter>('all');
  const [mistakeCount, setMistakeCount] = useState(0);

  const language = (profile?.currentTargetLanguage ?? 'fr') as SupportedLanguage;

  const loadVocabulary = useCallback(async (opts?: { silent?: boolean }) => {
    if (!user) return;
    const silent = opts?.silent === true;
    if (!silent) setLoading(true);
    try {
      const vocab = await getUserVocabulary(user.uid, language);
      setItems(vocab);
    } catch (err) {
      console.error('[VocabularyPage] loadVocabulary failed:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user, language]);

  useEffect(() => {
    if (!user) {
      setMistakeCount(0);
      return;
    }
    let cancelled = false;
    getUserMistakes(user.uid, language)
      .then((list) => {
        if (!cancelled) setMistakeCount(list.length);
      })
      .catch(() => {
        if (!cancelled) setMistakeCount(0);
      });
    return () => {
      cancelled = true;
    };
  }, [user, language]);

  const refreshVocabulary = useCallback(
    () => loadVocabulary({ silent: true }),
    [loadVocabulary],
  );

  const { enrichingWords, handleEnrichItem } = useVocabEnrich(user, items, language, setItems);
  useVocabWordClasses(user?.uid, items, language, setItems);
  useVocabArticles(user?.uid, items, language, setItems);

  const verbs = useVerbLibrary({
    uid: user?.uid,
    items,
    language,
    setItems,
    fillCards: libraryTab === 'verb',
  });
  const { openVerb, closeVerb } = verbs;

  function showVerb(word: string) {
    setLibraryTab('verb');
    setPage('right');
    setSearchQuery(word);
    void openVerb(word);
  }

  // A link to one verb (/vocabulary?verbo=aller) opens it once the bank is here.
  const openedLink = useRef('');
  useEffect(() => {
    if (loading || !linkedVerb || openedLink.current === linkedVerb) return;
    openedLink.current = linkedVerb;
    setLibraryTab('verb');
    setPage('right');
    setSearchQuery(linkedVerb);
    void openVerb(linkedVerb);
  }, [loading, linkedVerb, openVerb]);

  // Switching language starts over.
  useEffect(() => {
    setSearchQuery('');
    setSrsFilter('all');
  }, [language]);

  const {
    isReviewActive,
    closeAllReview,
    rawDueToday,
    sessionPreview,
    sessionItems,
    flashcardPhase,
    visualPhase,
    contextPhase,
    contextLoading,
    reviewItems,
    cardIdx,
    answered,
    lastCorrect,
    results,
    savingResults,
    wordImageMap,
    visualImagePool,
    reshuffleSession,
    startReview,
    beginFlashcardSession,
    handleFlashcardAnswer,
    finishFlashcardReview,
    beginVisualSession,
    skipVisualItem,
    handleVisualAnswer,
    handleVisualContinue,
    finishVisualReview,
    handleContextAnswer,
    handleContextContinue,
    finishContextReview,
  } = useVocabReview(user, profile, items, language, refreshVocabulary);

  useEffect(() => {
    void loadVocabulary();
  }, [loadVocabulary]);

  const reviewedTodayCount = items.filter((item) => isReviewedToday(item)).length;

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isReviewActive) {
        closeAllReview();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isReviewActive, closeAllReview]);

  if (loading) return <VocabularyLoadingState />;
  if (verbs.conjugating) {
    return (
      <PassportLoader title={`Conjugando ${verbs.conjugating}…`} detail="Isso leva alguns segundos na primeira vez." />
    );
  }

  const byKind: Record<LibraryKind, UserVocabularyDocument[]> = { word: [], verb: [], expression: [] };
  for (const item of items) byKind[wordClassOf(item)].push(item);
  // One search for the three lists: their counts show where the matches are.
  const kindCounts = Object.fromEntries(
    LIBRARY_KINDS.map((kind) => [kind, filterVocabulary(byKind[kind], searchQuery, 'all').length]),
  ) as Record<LibraryKind, number>;
  const libraryItems = byKind[libraryTab];
  const counts = computeVocabCounts(libraryItems);
  const filteredItems = filterVocabulary(libraryItems, searchQuery, srsFilter);

  function handleKindChange(kind: LibraryKind) {
    setLibraryTab(kind);
    setSrsFilter('all');
    verbs.clearError();
  }

  function handleSearchChange(query: string) {
    setSearchQuery(query);
    verbs.clearError();
  }

  const hasMoreDue = rawDueToday.length > sessionItems.length;

  return (
    <>
      {verbs.verb ? (
        <PassportBook title="Palavras" language={language} className="is-verb">
          <VerbPages
            verb={verbs.verb}
            language={language}
            imageUrl={verbs.heroImage}
            selectedTense={verbs.selectedTense}
            onSelectTense={verbs.setSelectedTense}
            onBack={() => {
              closeVerb();
              setSearchQuery('');
            }}
          />
        </PassportBook>
      ) : (
        <PassportBook title="Palavras" language={language} page={page}>
          <nav className="vb-tabs" aria-label="Partes da página">
            {([
              { key: 'left', label: 'Praticar', count: rawDueToday.length },
              { key: 'right', label: 'Minha coleção', count: items.length },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-current={page === tab.key ? 'page' : undefined}
                onClick={() => setPage(tab.key)}
              >
                {tab.label}
                <span>{tab.count}</span>
              </button>
            ))}
          </nav>

          <VocabularyReviewPage
            empty={items.length === 0}
            dueCount={rawDueToday.length}
            reviewedTodayCount={reviewedTodayCount}
            sessionPreview={sessionPreview}
            contextLoading={contextLoading}
            mistakeCount={mistakeCount}
            onStartReview={startReview}
            onReshuffle={reshuffleSession}
            onOpenMistakes={() => router.push('/profile')}
            verbCount={verbs.learnedVerbs.length}
            bestScore={verbs.bestScore}
            drillLoading={verbs.drillState === 'loading'}
            drillError={verbs.sprintError}
            onStartDrill={verbs.startDrill}
          />

          {libraryTab === 'verb' ? (
            <LearnedVerbsSection
              verbs={verbs.learnedVerbs}
              query={searchQuery}
              placeholder={LANG_META[language].placeholder}
              error={verbs.error}
              language={language}
              kindCounts={kindCounts}
              onKindChange={handleKindChange}
              onQueryChange={handleSearchChange}
              onOpen={showVerb}
            />
          ) : (
            <VocabularyLibrarySection
              items={filteredItems}
              language={language}
              searchQuery={searchQuery}
              srsFilter={srsFilter}
              layoutMode={layoutMode}
              newCount={counts.newCount}
              learningCount={counts.learningCount}
              masteredCount={counts.masteredCount}
              totalCount={counts.totalCount}
              enrichingWords={enrichingWords}
              onSearchChange={handleSearchChange}
              onSrsFilterChange={setSrsFilter}
              onLayoutChange={setLayoutMode}
              onEnrich={handleEnrichItem}
              kind={libraryTab}
              kindCounts={kindCounts}
              onKindChange={handleKindChange}
              onConjugate={showVerb}
            />
          )}
        </PassportBook>
      )}

      {verbs.drillState === 'running' && user && (
        <VerbDrillSession
          verbs={verbs.drillVerbs}
          language={language}
          uid={user.uid}
          onClose={verbs.closeDrill}
          onReviewVerb={showVerb}
        />
      )}
      {contextLoading && (
        <ContextReviewLoading
          wordCount={sessionPreview.length}
          onClose={closeAllReview}
        />
      )}
      {flashcardPhase && (
        <FlashcardReviewSession
          state={flashcardPhase}
          items={sessionItems}
          currentIdx={cardIdx}
          results={results}
          language={language}
          savingResults={savingResults}
          hasMoreDue={hasMoreDue}
          onStart={beginFlashcardSession}
          onAnswer={handleFlashcardAnswer}
          onFinish={finishFlashcardReview}
          onClose={closeAllReview}
        />
      )}
      {visualPhase && (
        <VisualReviewSession
          state={visualPhase}
          sessionItems={sessionItems}
          imagePool={visualImagePool}
          currentIdx={cardIdx}
          answered={answered}
          lastCorrect={lastCorrect}
          results={results}
          language={language}
          savingResults={savingResults}
          hasMoreDue={hasMoreDue}
          onStart={beginVisualSession}
          onAnswer={handleVisualAnswer}
          onContinue={handleVisualContinue}
          onSkipUnavailable={skipVisualItem}
          onFinish={finishVisualReview}
          onClose={closeAllReview}
        />
      )}
      {contextPhase && (
        <ContextReviewSession
          state={contextPhase}
          items={reviewItems}
          sessionItems={sessionItems}
          currentIdx={cardIdx}
          answered={answered}
          lastCorrect={lastCorrect}
          results={results}
          language={language}
          wordImageMap={wordImageMap}
          savingResults={savingResults}
          hasMoreDue={hasMoreDue}
          onAnswer={handleContextAnswer}
          onContinue={handleContextContinue}
          onFinish={finishContextReview}
          onClose={closeAllReview}
        />
      )}
    </>
  );
}
