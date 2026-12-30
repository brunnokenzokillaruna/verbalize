'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ImageMatchExercise } from '@/components/lesson/ImageMatchExercise';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { ReviewReady } from './ReviewReady';
import { ReviewSessionShell } from './ReviewSessionShell';
import { ReviewResultsScreen } from './ReviewResultsScreen';
import { ReviewActionFooter } from './ReviewActionFooter';
import { buildImageMatchFromReviewWords, MIN_VISUAL_REVIEW_ITEMS } from '@/utils/imageMatchBuilder';
import { REVIEW_THEMES } from './reviewThemes';
import { praise } from '@/lib/tucaFalas';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';
import type { ReviewResult } from './reviewTypes';

const THEME = REVIEW_THEMES.visual;

interface VisualReviewSessionProps {
  state: 'ready' | 'running' | 'done';
  sessionItems: UserVocabularyDocument[];
  imagePool: Array<{ word: string; translation: string; imageUrl?: string }>;
  currentIdx: number;
  answered: boolean;
  lastCorrect: boolean | null;
  results: ReviewResult[];
  language: SupportedLanguage;
  savingResults: boolean;
  hasMoreDue?: boolean;
  onAnswer: (correct: boolean) => void;
  onContinue: () => void;
  onSkipUnavailable: () => void;
  onFinish: () => void;
  onClose: () => void;
  onStart: () => void;
}

export function VisualReviewSession({
  state,
  sessionItems,
  imagePool,
  currentIdx,
  answered,
  lastCorrect,
  results,
  language,
  savingResults,
  hasMoreDue,
  onAnswer,
  onContinue,
  onSkipUnavailable,
  onFinish,
  onClose,
  onStart,
}: VisualReviewSessionProps) {
  const total = sessionItems.length;
  const currentItem = state === 'running' ? sessionItems[currentIdx] : null;
  const [isExerciseReady, setIsExerciseReady] = useState(false);
  const [submitTrigger, setSubmitTrigger] = useState(0);
  const skipHandledRef = useRef<number | null>(null);

  useEffect(() => {
    skipHandledRef.current = null;
    setIsExerciseReady(false);
    setSubmitTrigger(0);
  }, [currentIdx]);

  // Build once per card. Rebuilding on every ready/selection re-render reshuffles options.
  const exercise = useMemo(() => {
    if (state !== 'running' || !currentItem) return null;
    return buildImageMatchFromReviewWords(currentItem.word, imagePool);
    // imagePool is captured when the card opens; do not reshuffle on parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stabilize options for currentIdx
  }, [state, currentIdx, currentItem?.word]);

  useEffect(() => {
    if (state !== 'running' || exercise || !currentItem) return;
    if (skipHandledRef.current === currentIdx) return;
    skipHandledRef.current = currentIdx;
    onSkipUnavailable();
  }, [state, exercise, currentItem, currentIdx, onSkipUnavailable]);

  if (state === 'done') {
    return (
      <ReviewResultsScreen
        theme={THEME}
        results={results}
        sessionItems={sessionItems}
        savingResults={savingResults}
        hasMoreDue={hasMoreDue}
        onFinish={onFinish}
        onClose={onClose}
      />
    );
  }

  if (state === 'ready') {
    const playableCount = sessionItems.length;
    const canStart = playableCount >= MIN_VISUAL_REVIEW_ITEMS;
    return (
      <ReviewSessionShell theme={THEME} current={0} total={playableCount || 1} onCloseRequest={onClose}>
        <ReviewReady
          object="imagens"
          title="Qual imagem é a certa?"
          text={
            canStart
              ? `Ligue cada palavra à sua imagem. São ${playableCount} nesta rodada.`
              : `Esta revisão precisa de pelo menos ${MIN_VISUAL_REVIEW_ITEMS} palavras com imagem. Complete algumas na sua lista.`
          }
          action="Começar"
          disabled={!canStart}
          onStart={onStart}
        />
      </ReviewSessionShell>
    );
  }

  if (!currentItem) return null;

  const footer = (
    <ReviewActionFooter
      answered={answered}
      lastCorrect={lastCorrect}
      isExerciseReady={isExerciseReady}
      isLast={currentIdx + 1 >= total}
      feedbackCorrect={`${praise(currentIdx)} Palavra e imagem, juntinhas na memória.`}
      feedbackWrong="Quase! Olhe bem a imagem certa, sem pressa, e siga."
      onSubmit={() => setSubmitTrigger((t) => t + 1)}
      onContinue={onContinue}
    />
  );

  if (!exercise || exercise.type !== 'image-match') {
    return (
      <ReviewSessionShell
        theme={THEME}
        current={currentIdx + 1}
        total={total}
        onCloseRequest={onClose}
      >
        <p className="text-center text-[15px] p-6 text-text-secondary">
          Preparando próxima palavra…
        </p>
      </ReviewSessionShell>
    );
  }

  return (
    <ReviewSessionShell
      theme={THEME}
      current={currentIdx + 1}
      total={total}
      onCloseRequest={onClose}
      footer={footer}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-hide px-5 py-3 mx-auto max-w-xl w-full [&>*:first-child]:mt-auto [&>*:last-child]:mb-auto gap-4 sm:gap-5 animate-slide-up pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="min-w-0">
            <p className="rv-label">Qual imagem mostra</p>
            <h2 className="rv-title break-words">{exercise.data.targetWord}</h2>
          </div>
          <AudioPlayerButton text={exercise.data.targetWord} language={language} size="lg" savedWord />
        </div>

        <ImageMatchExercise
          key={currentIdx}
          data={exercise.data}
          onAnswer={onAnswer}
          answered={answered}
          setIsExerciseReady={setIsExerciseReady}
          submitTrigger={submitTrigger}
          variant="gallery"
          hidePrompt
          accentColor={THEME.accent}
        />
      </div>
    </ReviewSessionShell>
  );
}
