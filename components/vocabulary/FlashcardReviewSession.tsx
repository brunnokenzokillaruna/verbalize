'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, RotateCw, X } from 'lucide-react';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { useAudio } from '@/hooks/useAudio';
import { useReviewSoundFeedback } from '@/hooks/useReviewSoundFeedback';
import { getWordVoice } from '@/lib/voiceConfig';
import { ReviewReady } from './ReviewReady';
import { ReviewSessionShell } from './ReviewSessionShell';
import { ReviewResultsScreen } from './ReviewResultsScreen';
import { REVIEW_THEMES } from './reviewThemes';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';
import type { ReviewResult } from './reviewTypes';
import { isMissingTranslation } from '@/utils/vocabHelpers';

type CardDirection = 'fr-to-pt' | 'pt-to-fr';
type CardExit = 'none' | 'left' | 'right';

const FLIP_DURATION_MS = 420;
const EXIT_DURATION_MS = 260;
const THEME = REVIEW_THEMES.flashcard;

interface FlashcardReviewSessionProps {
  state: 'ready' | 'running' | 'done';
  items: UserVocabularyDocument[];
  currentIdx: number;
  results: ReviewResult[];
  language: SupportedLanguage;
  savingResults: boolean;
  hasMoreDue?: boolean;
  onStart: () => void;
  onAnswer: (correct: boolean) => void;
  onFinish: () => void;
  onClose: () => void;
}

function pickDirection(item: UserVocabularyDocument): CardDirection {
  const canPtToFr = !isMissingTranslation(item);
  if (!canPtToFr) return 'fr-to-pt';
  return Math.random() < 0.5 ? 'fr-to-pt' : 'pt-to-fr';
}

export function FlashcardReviewSession({
  state,
  items,
  currentIdx,
  results,
  language,
  savingResults,
  hasMoreDue,
  onStart,
  onAnswer,
  onFinish,
  onClose,
}: FlashcardReviewSessionProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [cardExit, setCardExit] = useState<CardExit>('none');
  const [streak, setStreak] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audio = useAudio(getWordVoice(language));
  const { speak, stop: stopAudio } = audio;
  /** The word was already played on this card's front, so turning it stays silent. */
  const heardRef = useRef(false);
  const { playAnswer, playCombo, playTap } = useReviewSoundFeedback();
  const total = items.length;
  const currentItem = state === 'running' ? items[currentIdx] : null;

  const directions = useMemo(() => items.map((item) => pickDirection(item)), [items]);

  useEffect(() => {
    setIsFlipped(false);
    setIsAnimating(false);
    setCardExit('none');
    heardRef.current = false;
    stopAudio();
  }, [currentIdx, state, stopAudio]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      stopAudio();
    };
  }, [stopAudio]);

  if (state === 'done') {
    return (
      <ReviewResultsScreen
        theme={THEME}
        results={results}
        sessionItems={items}
        savingResults={savingResults}
        hasMoreDue={hasMoreDue}
        correctLabel="Lembrei"
        incorrectLabel="Esqueci"
        onFinish={onFinish}
        onClose={onClose}
      />
    );
  }

  if (state === 'ready') {
    return (
      <ReviewSessionShell theme={THEME} current={0} total={total} onCloseRequest={onClose}>
        <ReviewReady
          object="cartoes"
          title={`${total} ${total === 1 ? 'cartão pronto' : 'cartões prontos'}`}
          text="Tente lembrar, vire o cartão e diga se acertou."
          action="Começar"
          onStart={onStart}
        />
      </ReviewSessionShell>
    );
  }

  if (!currentItem) return null;

  const direction = directions[currentIdx];
  const promptText =
    direction === 'fr-to-pt'
      ? 'Qual é a tradução?'
      : language === 'fr'
        ? 'Como se diz em francês?'
        : 'Como se diz em inglês?';
  const frontText = direction === 'fr-to-pt' ? currentItem.word : currentItem.translation;

  function advanceAfterExit(correct: boolean) {
    exitTimerRef.current = setTimeout(() => {
      setCardExit('none');
      setIsAnimating(false);
      setIsFlipped(false);
      onAnswer(correct);
    }, EXIT_DURATION_MS);
  }

  function handleAnswer(correct: boolean) {
    if (isAnimating || cardExit !== 'none') return;

    stopAudio();
    if (correct) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak >= 2) playCombo(nextStreak);
      else playAnswer(true);
    } else {
      setStreak(0);
      playAnswer(false);
    }

    setIsAnimating(true);
    setCardExit(correct ? 'right' : 'left');

    advanceAfterExit(correct);
  }

  function handleTouchStart(e: React.TouchEvent) {
    if (!isFlipped) return;
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (!isFlipped || touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 50) handleAnswer(true);
    else if (delta < -50) handleAnswer(false);
    touchStartX.current = null;
  }

  function handleFlip() {
    if (isFlipped || isAnimating || cardExit !== 'none' || !currentItem) return;
    playTap();
    setIsFlipped(true);
    if (!heardRef.current) speak(currentItem.word, language).catch(() => {});
  }

  const canAnswer = isFlipped && !isAnimating && cardExit === 'none';
  const exitTransform =
    cardExit === 'left'
      ? 'translateX(-115%) rotate(-10deg)'
      : cardExit === 'right'
        ? 'translateX(115%) rotate(10deg)'
        : undefined;
  const flipTransition = `transform ${FLIP_DURATION_MS}ms cubic-bezier(0.77, 0, 0.175, 1)`;
  const face =
    'absolute inset-0 flex flex-col overflow-hidden rounded-[24px] border border-border bg-surface shadow-[0_4px_0_var(--color-border-strong)]';
  const wordSize = currentItem.imageUrl
    ? 'text-[clamp(1.75rem,7vw,2.375rem)]'
    : 'text-[clamp(2.125rem,9vw,2.875rem)]';
  // On both faces, so the card keeps its look when it turns.
  const picture = currentItem.imageUrl ? (
    <div className="relative m-2.5 mb-0 h-[46%] shrink-0 overflow-hidden rounded-[16px]">
      <Image
        src={currentItem.imageUrl}
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, 420px"
      />
    </div>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/vocabulary/etiqueta.webp"
      alt=""
      draggable={false}
      className="mx-auto mt-[12%] h-[30%] shrink-0 object-contain"
    />
  );

  return (
    <ReviewSessionShell
      theme={THEME}
      current={currentIdx + 1}
      total={total}
      onCloseRequest={onClose}
    >
      <div
        className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        onKeyDown={(e) => {
          if (!canAnswer) return;
          if (e.key === 'ArrowLeft') handleAnswer(false);
          if (e.key === 'ArrowRight') handleAnswer(true);
        }}
      >
        <p
          className="text-text-secondary flex h-8 items-center justify-center text-[15px] font-bold"
          aria-live="polite"
        >
          {streak >= 2 ? `${streak} seguidas!` : ''}
        </p>

        <div className="relative min-h-0 flex-1">
          {/* The rest of the deck */}
          <div className={`${face} translate-y-3 scale-[0.95] opacity-60`} aria-hidden="true" />
          <div className={`${face} translate-y-1.5 scale-[0.975]`} aria-hidden="true" />

          <div
            key={currentIdx}
            className="absolute inset-0 touch-pan-y [perspective:1200px]"
            style={{
              transform: exitTransform,
              opacity: exitTransform ? 0 : 1,
              transition: `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.23, 1, 0.32, 1), opacity ${EXIT_DURATION_MS}ms ease`,
              cursor: isFlipped ? 'default' : 'pointer',
            }}
            onClick={handleFlip}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Front */}
            <div
              className={face}
              aria-hidden={isFlipped}
              inert={isFlipped}
              style={{
                backfaceVisibility: 'hidden',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: flipTransition,
              }}
            >
              {picture}
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5 text-center">
                <p className="rv-label">{promptText}</p>
                <p
                  lang={direction === 'fr-to-pt' ? language : 'pt-BR'}
                  className={`font-display text-text-primary w-full leading-tight font-bold break-words ${wordSize}`}
                >
                  {frontText}
                </p>
                {direction === 'fr-to-pt' && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      heardRef.current = true;
                    }}
                  >
                    <AudioPlayerButton text={currentItem.word} language={language} size="lg" savedWord audio={audio} />
                  </span>
                )}
              </div>
            </div>

            {/* Back */}
            <div
              className={face}
              aria-hidden={!isFlipped}
              inert={!isFlipped}
              style={{
                backfaceVisibility: 'hidden',
                transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
                transition: flipTransition,
              }}
            >
              {picture}
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-5 text-center">
                <p
                  lang={language}
                  className={`font-display text-text-primary leading-tight font-bold break-words ${wordSize}`}
                >
                  {currentItem.word}
                </p>
                <p className="text-text-secondary text-[clamp(1.25rem,5vw,1.5rem)] leading-snug font-semibold">
                  {currentItem.translation}
                </p>
                <div className="mt-3">
                  <AudioPlayerButton text={currentItem.word} language={language} size="lg" savedWord audio={audio} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          {isFlipped ? (
            <>
              <button
                type="button"
                disabled={!canAnswer}
                onClick={() => handleAnswer(false)}
                className="rv-cta is-forgot disabled:opacity-70"
              >
                <X size={20} strokeWidth={2.8} aria-hidden="true" />
                Esqueci
              </button>
              <button
                type="button"
                disabled={!canAnswer}
                onClick={() => handleAnswer(true)}
                className="rv-cta is-known disabled:opacity-70"
              >
                <Check size={20} strokeWidth={2.8} aria-hidden="true" />
                Lembrei
              </button>
            </>
          ) : (
            <button type="button" onClick={handleFlip} className="rv-cta">
              <RotateCw size={19} strokeWidth={2.4} aria-hidden="true" />
              Virar o cartão
            </button>
          )}
        </div>
      </div>
    </ReviewSessionShell>
  );
}
