'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { ReviewDesk } from '@/components/ui/ReviewDesk';
import { ConjugationSpeedExercise } from '@/components/lesson/ConjugationSpeedExercise';
import { generateLocalDrill, SPRINT_TENSE_KEYS } from '@/utils/verbDrillGenerator';
import { saveBestSprintScore, readBestSprintScore } from '@/utils/verbChallengeStorage';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { Confetti } from '@/components/ui/Confetti';
import { CountUp } from '@/components/ui/CountUp';
import { TENSE_LABELS } from '@/utils/conjugationHelper';
import type { VerbDocument, ConjugationSpeedData, SupportedLanguage } from '@/types';

const DRILL_DURATION = 60;
const COUNTDOWN_SECONDS = 3;
const noop = () => {};

type MissedEntry = {
  verb: string;
  pronoun: string;
  tense: string;
  correctForm: string;
};

interface VerbDrillSessionProps {
  verbs: VerbDocument[];
  language: SupportedLanguage;
  uid: string;
  onClose: () => void;
  onReviewVerb?: (word: string) => void;
}

export function VerbDrillSession({
  verbs,
  language,
  uid,
  onClose,
  onReviewVerb,
}: VerbDrillSessionProps) {
  const [gameState, setGameState] = useState<'countdown' | 'playing' | 'done'>('countdown');
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [timeLeft, setTimeLeft] = useState(DRILL_DURATION);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempted, setTotalAttempted] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const [currentDrill, setCurrentDrill] = useState<ConjugationSpeedData | null>(null);
  const [drillNo, setDrillNo] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [combo, setCombo] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [missedVerbs, setMissedVerbs] = useState<MissedEntry[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const sessionEndPlayedRef = useRef(false);
  const gameStateRef = useRef(gameState);
  const timeLeftRef = useRef(timeLeft);
  const comboRef = useRef(combo);
  const scoreRef = useRef(score);

  const { play: playSound } = useSoundEffects();

  gameStateRef.current = gameState;
  timeLeftRef.current = timeLeft;
  comboRef.current = combo;
  scoreRef.current = score;

  const nextQuestion = useCallback(() => {
    if (verbs.length === 0) return;
    const randomVerb = verbs[Math.floor(Math.random() * verbs.length)];
    const drill = generateLocalDrill(randomVerb, { allowedTenses: SPRINT_TENSE_KEYS });
    setCurrentDrill(drill);
    setDrillNo((n) => n + 1);
    setAnswered(false);
  }, [verbs]);

  function resetRound() {
    setGameState('countdown');
    setCountdown(COUNTDOWN_SECONDS);
    setTimeLeft(DRILL_DURATION);
    setScore(0);
    setCorrectCount(0);
    setTotalAttempted(0);
    setCombo(0);
    setMissedVerbs([]);
    setShowExitConfirm(false);
    sessionEndPlayedRef.current = false;
    setIsNewRecord(false);
    setCurrentDrill(null);
    setAnswered(false);
  }

  function finishRound(finalScore: number) {
    const previousBest = readBestSprintScore(uid, language) ?? 0;
    const best = saveBestSprintScore(uid, language, finalScore);
    setBestScore(best);
    setIsNewRecord(finalScore > previousBest && finalScore > 0);
    setGameState('done');
  }

  // Countdown before play
  useEffect(() => {
    if (gameState !== 'countdown') return;
    if (countdown <= 0) {
      setGameState('playing');
      nextQuestion();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameState, countdown, nextQuestion]);

  // Game timer
  useEffect(() => {
    if (gameState !== 'playing' || showExitConfirm) return;
    if (timeLeft <= 0) {
      finishRound(scoreRef.current);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState, timeLeft, showExitConfirm, uid, language]);

  useEffect(() => {
    if (gameState === 'done' && !sessionEndPlayedRef.current) {
      sessionEndPlayedRef.current = true;
      playSound('session-end');
    }
  }, [gameState, playSound]);

  function handleAnswer(correct: boolean) {
    if (answered) return;
    setAnswered(true);
    setTotalAttempted((t) => t + 1);

    const drill = currentDrill;

    if (correct) {
      setCorrectCount((c) => c + 1);
      const nextCombo = comboRef.current + 1;
      const points = 10 + comboRef.current * 2;
      setScore((s) => s + points);
      setCombo(nextCombo);
      if (nextCombo >= 3) {
        playSound('combo', { comboLevel: Math.min(nextCombo, 5) });
      } else {
        playSound('correct');
      }
    } else {
      setCombo(0);
      playSound('incorrect');
      if (drill) {
        setMissedVerbs((prev) => {
          const exists = prev.some((m) => m.verb === drill.verb && m.correctForm === drill.correctForm);
          if (exists) return prev;
          return [
            ...prev,
            {
              verb: drill.verb,
              pronoun: drill.pronoun,
              tense: drill.tense,
              correctForm: drill.correctForm,
            },
          ];
        });
      }
    }

    const delay = correct ? 650 : 1800;
    setTimeout(() => {
      if (gameStateRef.current === 'playing' && timeLeftRef.current > 0) {
        nextQuestion();
      }
    }, delay);
  }

  function handleCloseRequest() {
    if (gameState === 'playing') {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showExitConfirm) {
          setShowExitConfirm(false);
        } else {
          handleCloseRequest();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, showExitConfirm]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const getFocusable = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetWidth > 0 || el.offsetHeight > 0);

    const focusable = getFocusable();
    focusable[0]?.focus();

    const handleFocusTrap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusableElements = getFocusable();
      if (focusableElements.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const active = document.activeElement as HTMLElement;

      if (e.shiftKey) {
        if (active === first || !focusableElements.includes(active)) {
          last.focus();
          e.preventDefault();
        }
      } else if (active === last || !focusableElements.includes(active)) {
        first.focus();
        e.preventDefault();
      }
    };

    container.addEventListener('keydown', handleFocusTrap);
    return () => container.removeEventListener('keydown', handleFocusTrap);
  }, [gameState, showExitConfirm]);

  // ── Countdown ────────────────────────────────────────────────────────────────
  if (gameState === 'countdown') {
    return (
      <ReviewDesk
        ref={containerRef}
        label="Um minuto de conjugação"
        strap={
          <div className="rv-strap-row">
            <button type="button" onClick={onClose} className="rv-close" aria-label="Fechar o treino">
              <X size={22} strokeWidth={2.4} />
            </button>
            <p className="rv-strap-title">Um minuto de conjugação</p>
            <span className="w-11" />
          </div>
        }
      >
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-8 text-center">
          <div className="bg-creme-100 grid aspect-square w-[min(48%,26dvh)] place-items-center rounded-[28px] shadow-[0_0_0_2px_var(--color-creme-300),0_5px_0_2px_var(--color-creme-300)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/verbs/cronometro.webp" alt="" className="w-[80%]" draggable={false} />
          </div>
          <p
            key={countdown}
            className="font-display text-text-primary animate-scale-in mt-5 text-[84px] leading-none font-bold tabular-nums"
            aria-live="assertive"
          >
            {countdown || 'Já!'}
          </p>
          <p className="rv-text mt-4 max-w-xs">Escolha a forma certa o mais rápido que puder. Acertos seguidos valem mais.</p>
        </div>
      </ReviewDesk>
    );
  }

  // ── Done ─────────────────────────────────────────────────────────────────────
  if (gameState === 'done') {
    const accuracy = totalAttempted > 0 ? correctCount / totalAttempted : 0;

    return (
      <ReviewDesk
        ref={containerRef}
        label="Resultado do treino"
        strap={
          <div className="rv-strap-row">
            <button type="button" onClick={onClose} className="rv-close" aria-label="Fechar">
              <X size={22} strokeWidth={2.4} />
            </button>
            <p className="rv-strap-title">Tempo esgotado</p>
            <span className="w-11" />
          </div>
        }
        footer={
          <div className="flex gap-3 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={onClose} className="rv-cta is-quiet">
              Sair
            </button>
            <button type="button" onClick={resetRound} className="rv-cta">
              Treinar de novo
            </button>
          </div>
        }
      >
        {isNewRecord && <Confetti count={48} delay={500} />}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-8">
          <div className="flex items-center gap-4 pt-5 pb-4">
            <Tuca
              size={124}
              expression={accuracy >= 0.5 ? 'animado' : 'piscadinha'}
              motion={accuracy >= 0.5 ? 'comemorar' : 'parado'}
              className="shrink-0"
            />
            <div className="min-w-0">
              {bestScore > 0 && (
                <p className="rv-label">{isNewRecord ? 'Novo recorde!' : `Seu recorde: ${bestScore} pontos`}</p>
              )}
              <p className="rv-title">
                <CountUp value={score} duration={1000} delay={300} /> pontos
              </p>
              <p className="rv-text">
                {totalAttempted === 0
                  ? 'Nenhuma resposta desta vez. Tente de novo!'
                  : `Você acertou ${correctCount} de ${totalAttempted}.`}
              </p>
            </div>
          </div>

          {missedVerbs.length > 0 && (
            <>
              <h2 className="text-text-primary text-[17px] font-bold">Para rever com calma</h2>
              <ul className="mt-1">
                {missedVerbs.slice(0, 5).map((m) => (
                  <li key={`${m.verb}-${m.correctForm}`} className="border-border border-b last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        onReviewVerb?.(m.verb);
                        onClose();
                      }}
                      className="focus-visible:ring-primary flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg py-2 text-left focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="text-text-primary block text-[16px] font-bold">{m.correctForm}</span>
                        <span className="text-text-secondary block text-[14px]">
                          {m.verb}, {TENSE_LABELS[m.tense] ?? m.tense}
                        </span>
                      </span>
                      <ChevronRight size={18} className="text-text-secondary shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </ReviewDesk>
    );
  }

  // ── Playing ──────────────────────────────────────────────────────────────────
  const urgent = timeLeft <= 10;
  return (
    <ReviewDesk
      ref={containerRef}
      label="Um minuto de conjugação"
      strap={
        <div className="rv-strap-row">
          <button type="button" onClick={handleCloseRequest} className="rv-close" aria-label="Sair do treino">
            <X size={22} strokeWidth={2.4} />
          </button>
          <div className="rv-track" role="timer" aria-label={`${timeLeft} segundos restantes`}>
            <span
              className={urgent ? 'is-urgent' : ''}
              style={{ transform: `scaleX(${timeLeft / DRILL_DURATION})`, transition: 'transform 1s linear' }}
            />
          </div>
          <span className="rv-count">{timeLeft} s</span>
        </div>
      }
    >
      <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-y-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex h-10 shrink-0 items-center justify-between">
          <p className="text-text-primary text-[17px] font-bold tabular-nums" aria-live="polite">
            {score} pontos
          </p>
          {combo >= 2 && (
            <p
              key={combo}
              className="bg-ocre-400 text-tinta-900 animate-combo-in rounded-full px-3.5 py-1 text-[15px] font-bold"
            >
              {combo} seguidas!
            </p>
          )}
        </div>

        {currentDrill && (
          <div className="mt-[7dvh] pb-4">
            <ConjugationSpeedExercise
              key={drillNo}
              data={currentDrill}
              language={language}
              variant="drill"
              onAnswer={handleAnswer}
              answered={answered}
              setIsExerciseReady={noop}
              submitTrigger={0}
            />
          </div>
        )}
      </div>

      {showExitConfirm && (
        <div className="bg-scrim/50 animate-fade-in fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="exit-sprint-title"
            className="bg-bg animate-scale-in w-full max-w-sm rounded-[24px] p-6 text-center"
          >
            <h3 id="exit-sprint-title" className="rv-title">
              Sair do treino?
            </h3>
            <p className="rv-text">Os pontos desta rodada serão perdidos.</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={onClose} className="rv-cta is-forgot">
                Sair
              </button>
              <button type="button" onClick={() => setShowExitConfirm(false)} className="rv-cta">
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </ReviewDesk>
  );
}
