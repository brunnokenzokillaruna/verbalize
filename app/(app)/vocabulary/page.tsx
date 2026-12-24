'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { getUserVocabulary, getUserMistakes } from '@/services/firestore';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

import { VocabularyBook, type VocabularyPageKey } from '@/components/vocabulary/VocabularyBook';
import { VocabularyReviewPage } from '@/components/vocabulary/VocabularyReviewPage';
import { VocabularyLibrarySection } from '@/components/vocabulary/VocabularyLibrarySection';
import { VocabularyLoadingState } from '@/components/vocabulary/VocabularyLoadingState';
import { VocabularyEmptyState } from '@/components/vocabulary/VocabularyEmptyState';
import { FlashcardReviewSession } from '@/components/vocabulary/FlashcardReviewSession';
import { ContextReviewSession } from '@/components/vocabulary/ContextReviewSession';
import { ContextReviewLoading } from '@/components/vocabulary/ContextReviewLoading';
import { VisualReviewSession } from '@/components/vocabulary/VisualReviewSession';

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

export default function VocabularyPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const [items, setItems] = useState<UserVocabularyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [libraryTab, setLibraryTab] = useState<'word' | 'expression'>('word');
  const [page, setPage] = useState<VocabularyPageKey>('review');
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
  if (items.length === 0) return <VocabularyEmptyState />;

  // Verbs live on the Verbos page; the review below still covers them.
  const wordItems = items.filter((item) => wordClassOf(item) === 'word');
  const expressionItems = items.filter((item) => wordClassOf(item) === 'expression');
  const libraryItems = libraryTab === 'expression' ? expressionItems : wordItems;
  const counts = computeVocabCounts(libraryItems);
  const filteredItems = filterVocabulary(libraryItems, searchQuery, srsFilter);
  const hasMoreDue = rawDueToday.length > sessionItems.length;

  return (
    <>
      <VocabularyBook language={language} page={page}>
        <nav className="vb-tabs" aria-label="Páginas do vocabulário">
          {([
            { key: 'review', label: 'Revisar', count: rawDueToday.length },
            { key: 'words', label: 'Minhas palavras', count: wordItems.length + expressionItems.length },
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
          dueCount={rawDueToday.length}
          reviewedTodayCount={reviewedTodayCount}
          sessionPreview={sessionPreview}
          contextLoading={contextLoading}
          mistakeCount={mistakeCount}
          onStartReview={startReview}
          onReshuffle={reshuffleSession}
          onOpenMistakes={() => router.push('/profile')}
        />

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
          onSearchChange={setSearchQuery}
          onSrsFilterChange={setSrsFilter}
          onLayoutChange={setLayoutMode}
          onEnrich={handleEnrichItem}
          kind={libraryTab}
          wordCount={wordItems.length}
          expressionCount={expressionItems.length}
          onKindChange={(kind) => {
            setLibraryTab(kind);
            setSrsFilter('all');
          }}
        />
      </VocabularyBook>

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
