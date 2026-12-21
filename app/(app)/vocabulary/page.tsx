'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getUserVocabulary, getUserMistakes } from '@/services/firestore';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

import { LANG_LABEL } from '@/components/vocabulary/constants';
import { VocabularyHeader } from '@/components/vocabulary/VocabularyHeader';
import { PassportDesk, PassportSheet } from '@/components/ui/PassportDesk';
import { VocabularyReviewHub } from '@/components/vocabulary/VocabularyReviewHub';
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

function VocabularyReviewComplete({ reviewedTodayCount }: { reviewedTodayCount: number }) {
  return (
    <section
      aria-labelledby="review-done-heading"
      className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5 animate-slide-up-spring"
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}
        aria-hidden
      >
        <CheckCircle2 size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-text-muted">Revisão de hoje</p>
        <h2 id="review-done-heading" className="font-display text-[19px] sm:text-xl font-bold leading-tight text-text-primary">
          Tudo em dia
        </h2>
        <p className="mt-0.5 text-[13px] sm:text-sm leading-snug text-text-secondary">
          {reviewedTodayCount > 0
            ? `Você revisou ${reviewedTodayCount} ${reviewedTodayCount === 1 ? 'palavra' : 'palavras'} hoje. As próximas aparecem aqui quando chegar a hora.`
            : 'Nenhuma palavra para revisar agora. As próximas aparecem aqui quando chegar a hora.'}
        </p>
      </div>
    </section>
  );
}

function MistakesNudge({ count, onOpen }: { count: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-border-strong cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <AlertCircle size={18} className="shrink-0" style={{ color: 'var(--color-warning)' }} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-text-primary">
          {count === 1 ? '1 erro de gramática para rever' : `${count} erros de gramática para rever`}
        </span>
        <span className="block text-[13px] text-text-secondary">Ficam no seu perfil, junto do que você errou nas lições.</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden />
    </button>
  );
}

export default function VocabularyPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const [items, setItems] = useState<UserVocabularyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [libraryTab, setLibraryTab] = useState<'word' | 'expression'>('word');
  const [searchQuery, setSearchQuery] = useState('');
  const [srsFilter, setSrsFilter] = useState<SrsFilter>('all');
  const [mistakeCount, setMistakeCount] = useState(0);

  const language = (profile?.currentTargetLanguage ?? 'fr') as SupportedLanguage;
  const lang = LANG_LABEL[language];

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
  const libraryTabs = (
    <div
      role="tablist"
      aria-label="Tipo de item"
      className="grid grid-cols-2 rounded-xl border border-border bg-surface-raised p-1"
    >
      {([
        { key: 'word', label: 'Palavras', count: wordItems.length },
        { key: 'expression', label: 'Expressões', count: expressionItems.length },
      ] as const).map((tab) => {
        const active = libraryTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              setLibraryTab(tab.key);
              setSrsFilter('all');
            }}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active ? 'bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {tab.label}
            <span className="text-[12px] font-bold tabular-nums opacity-70">{tab.count}</span>
          </button>
        );
      })}
    </div>
  );
  const hasMoreDue = rawDueToday.length > sessionItems.length;

  return (
    <>
      <PassportDesk language={language} className="pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12 animate-fade-in">
        <VocabularyHeader language={language} langLabel={lang.label} />

        <main className="px-2.5 sm:px-5">
          <PassportSheet className="px-0 sm:px-0" innerClassName="px-4 py-5 sm:px-6 sm:py-6 flex flex-col gap-7">
          {rawDueToday.length > 0 ? (
            <VocabularyReviewHub
              dueCount={rawDueToday.length}
              reviewedTodayCount={reviewedTodayCount}
              sessionPreview={sessionPreview}
              contextLoading={contextLoading}
              onStartReview={startReview}
              onReshuffle={reshuffleSession}
            />
          ) : (
            <VocabularyReviewComplete reviewedTodayCount={reviewedTodayCount} />
          )}

          {mistakeCount > 0 && <MistakesNudge count={mistakeCount} onOpen={() => router.push('/profile')} />}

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
            tabs={libraryTabs}
          />
          </PassportSheet>
        </main>
      </PassportDesk>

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
