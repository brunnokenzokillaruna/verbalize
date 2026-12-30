'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import { useSoundEffects } from '@/hooks/useSoundEffects';

import { TranslationTooltip } from '@/components/lesson/TranslationTooltip';
import { CheckButton } from '@/components/lesson/CheckButton';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonLoadingScreen } from '@/components/lesson/LessonLoadingScreen';
import { LessonErrorScreen } from '@/components/lesson/LessonErrorScreen';
import { LessonPhaseContent } from '@/components/lesson/LessonPhaseContent';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import { LessonContinueButton } from '@/components/lesson/LessonContinueButton';
import { LessonCompleteViews } from '@/components/lesson/LessonCompleteViews';
import { LessonDesk } from '@/components/lesson/LessonDesk';
import { LessonTutorChat } from '@/components/lesson/LessonTutorChat';
import { getPassportLessonNumber, getThemeName } from '@/lib/curriculum/passportThemes';
import { getPassportScene } from '@/lib/passportScenes';
import { useLessonTutorStore } from '@/store/lessonTutorStore';
import { buildLessonTutorContext, type TutorScreen } from '@/lib/lessonTutor/context';
import { getLessonStages } from '@/components/lesson/LessonProgressHeader';
import { getExerciseTypeMeta } from '@/lib/exerciseTypeMeta';

import { useLessonAudio } from './hooks/useLessonAudio';
import { useLessonFlow } from './hooks/useLessonFlow';
import { useLessonBootstrap } from './hooks/useLessonBootstrap';
import { useLessonTooltip } from './hooks/useLessonTooltip';
import { useWordTooltipPrefetch } from './hooks/useWordTooltipPrefetch';
import { useLessonExerciseHandlers } from './hooks/useLessonExerciseHandlers';
import { phaseToStage } from './utils';
import { preloadLessonScreens, ScriptedLesson } from './dynamicScreens';

import { reportLessonFinished } from '@/app/actions/lessonScripts';
import type { ScriptItemSignal } from '@/lib/lessonScripts/schema';
import type { GrammarBridgeResult, Exercise } from '@/types';

export default function LessonPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLessonId = searchParams.get('id') ?? undefined;
  const { user, profile } = useAuthStore();
  const store = useLessonStore();

  const { play: playSound } = useSoundEffects();

  const playCompletionSound = useCallback(() => {
    if (store.lesson?.tag === 'REVIEW' && store.checkpointSession) {
      const total = store.checkpointSession.productionExercises.length;
      const correct = store.checkpointProductionCorrect;
      playSound(total > 0 && correct >= total ? 'perfect' : 'complete');
      return;
    }
    const total = store.exercises.length;
    const isPerfect = total > 0 && store.correctCount >= total;
    playSound(isPerfect ? 'perfect' : 'complete');
  }, [
    store.lesson?.tag,
    store.checkpointSession,
    store.checkpointProductionCorrect,
    store.exercises.length,
    store.correctCount,
    playSound,
  ]);

  const {
    isPlaying,
    playingLineIdx,
    narratedRange,
    isLoadingAudio,
    speakerVoices,
    handleAudioButton,
    playDialogue,
    stopAudio,
    audioFailed,
  } = useLessonAudio(
    store.phase,
    store.lesson,
    store.hook,
  );

  const exitingRef = useRef(false);
  const lessonInitiatedRef = useRef(false);
  const grammarBridgePrefetchRef = useRef<Promise<GrammarBridgeResult | null> | null>(null);
  const exercisesPrefetchRef = useRef<Promise<Exercise[] | null> | null>(null);
  const exercisesFallbackRef = useRef<Exercise[] | null>(null);

  // Fetch every lesson screen up front so a deploy mid-lesson can't break the next step.
  useEffect(() => {
    preloadLessonScreens();
  }, []);

  useEffect(() => {
    if (!user || !profile) {
      router.replace('/?auth=login');
    }
  }, [user, profile, router]);

  const {
    fetchAiExercises,
    advanceFromMission,
    advanceFromVocabulary,
    advanceFromHook,
    advanceFromGrammar,
    advanceFromPhonetics,
    advanceFromRolePlay,
    advanceFromBriefing,
    advanceFromCheckpointProduction,
    advanceFromDebrief,
    finishLesson,
    exitLesson,
    openGrammarTopic,
  } = useLessonFlow({
    exitingRef,
    grammarBridgePrefetchRef,
    exercisesPrefetchRef,
    exercisesFallbackRef,
  });

  const { hookError, setHookError } = useLessonBootstrap({
    requestedLessonId,
    exitingRef,
    lessonInitiatedRef,
    grammarBridgePrefetchRef,
    exercisesPrefetchRef,
    exercisesFallbackRef,
    fetchAiExercises,
  });

  const { tooltip, handleWordClick, closeTooltip } = useLessonTooltip();
  useWordTooltipPrefetch({ grammarBridgePrefetchRef });

  const {
    exerciseAnswer,
    setIsExerciseReady,
    submitTrigger,
    exerciseRetryKey,
    retryNotice,
    currentExercise,
    currentReviewExercise,
    checkState,
    answerStreak,
    resetExerciseState,
    handleAnswer,
    handleCheck,
    handleReviewAnswer,
    handleContinue,
    handleReviewContinue,
  } = useLessonExerciseHandlers(
    user,
    playSound,
    playCompletionSound,
    finishLesson,
    advanceFromCheckpointProduction,
  );

  function handleRetry() {
    setHookError(false);
    resetExerciseState();
    lessonInitiatedRef.current = false;
    store.reset();
  }

  const phase = store.phase;

  // ── Lesson tutor ("Tirar dúvida") ───────────────────────────────────────────
  const [tutorOpen, setTutorOpen] = useState(false);
  const openTutor = useCallback(() => setTutorOpen(true), []);
  const closeTutor = useCallback(() => setTutorOpen(false), []);
  // Built when the learner asks, not on every render. The grammar card on screen
  // is read from the tutor store at that moment: subscribing the whole page to
  // it re-rendered the page on every card change, rebuilt the grammar steps and
  // set the card again, in a loop that crashed the grammar step (React #185).
  const tutorContextRef = useRef<() => string>(() => '');
  tutorContextRef.current = () => {
    const lesson = store.lesson;
    if (!lesson) return '';
    const stageKey = phaseToStage(phase);
    const stageLabel = phase === 'scripted'
      ? store.script?.script.stages[store.scriptStage]?.label
      : getLessonStages(lesson.tag).find((s) => s.key === stageKey)?.label
        ?? (phase === 'review' ? 'Revisão dos erros' : undefined);
    let screen: TutorScreen | null = null;
    const exercise = phase === 'review' ? currentReviewExercise : phase === 'practice' || phase === 'production' ? currentExercise : null;
    if (exercise) {
      const status = exerciseAnswer === null ? 'o aluno ainda não respondeu' : exerciseAnswer ? 'o aluno acertou' : 'o aluno errou';
      screen = { label: `Exercício: ${getExerciseTypeMeta(exercise.type).title} (${status})`, data: exercise.data };
    } else if (phase === 'grammar') {
      screen = useLessonTutorStore.getState().screen;
    } else if (phase === 'scripted' && store.script) {
      const stage = store.script.script.stages[store.scriptStage];
      if (stage) screen = { label: `${stage.label}: ${stage.title}`, data: stage };
    } else if (phase === 'vocabulary') {
      screen = { label: 'Apresentação das palavras novas da lição' };
    } else if (phase === 'hook') {
      screen = { label: 'Diálogo da lição (ouvir e ler)' };
    } else if (phase === 'phonetics') {
      screen = { label: 'Dica de pronúncia', data: store.hook?.phoneticsTip };
    } else if (phase === 'mission' || phase === 'role-play') {
      screen = { label: phase === 'mission' ? 'Briefing da missão' : 'Conversa da missão', data: store.missionBriefing };
    }
    return buildLessonTutorContext({ lesson, hook: store.hook, stageLabel, screen });
  };
  const getTutorContext = useCallback(() => tutorContextRef.current(), []);

  const handleAdvance = useCallback(() => {
    switch (phase) {
      case 'vocabulary':
        advanceFromVocabulary();
        break;
      case 'hook':
        advanceFromHook();
        break;
      case 'mission':
        advanceFromMission();
        break;
      case 'phonetics':
        advanceFromPhonetics();
        break;
      case 'role-play':
        advanceFromRolePlay();
        break;
      case 'briefing':
        advanceFromBriefing();
        break;
      case 'debrief':
        finishLesson();
        advanceFromDebrief();
        playCompletionSound();
        break;
      default:
        advanceFromGrammar();
    }
  }, [
    phase,
    advanceFromVocabulary,
    advanceFromHook,
    advanceFromMission,
    advanceFromPhonetics,
    advanceFromRolePlay,
    advanceFromBriefing,
    advanceFromDebrief,
    advanceFromGrammar,
    finishLesson,
    playCompletionSound,
    resetExerciseState,
  ]);

  function handleScriptedFinish(signals: ScriptItemSignal[]) {
    const { script, lesson } = store;
    if (!script || !lesson) return;
    const correct = signals.filter((s) => s.firstTry).length;
    store.setScriptScore({ correct, total: signals.length });
    void finishLesson();
    playSound(correct === signals.length ? 'perfect' : 'complete');
    store.setPhase('complete');
    if (user && script.canReport) {
      user
        .getIdToken()
        .then((idToken) => reportLessonFinished({ idToken, lessonId: lesson.id, version: script.version, signals }))
        .catch((err) => console.error('[lesson] could not send the lesson signals:', err));
    }
  }

  /** Progress inside steps that hold several items (exercises, questions). */
  function getStageStatus(): { progress: number; detail: string } | null {
    const counted = (index: number, total: number, noun: string) =>
      total > 0 ? { progress: index / total, detail: `${noun} ${Math.min(index + 1, total)} de ${total}` } : null;
    if (phase === 'practice') return counted(store.exerciseIndex, store.exercises.length, 'Exercício');
    if (phase === 'review') return counted(store.reviewIndex, store.reviewExercises.length, 'Revisão');
    if (phase === 'production') {
      return counted(store.checkpointProductionIndex, store.checkpointSession?.productionExercises.length ?? 0, 'Desafio');
    }
    return null;
  }

  if (hookError) {
    return (
      <LessonDesk>
        <LessonErrorScreen onRetry={handleRetry} onExit={exitLesson} />
      </LessonDesk>
    );
  }

  if (exitingRef.current) {
    return <div style={{ backgroundColor: 'var(--color-bg)', minHeight: '100dvh' }} />;
  }

  if (phase === 'idle' || phase === 'loading') {
    return <LessonLoadingScreen />;
  }

  if (phase === 'complete') {
    return (
      <LessonDesk language={store.lesson?.language}>
        <LessonCompleteViews onExit={exitLesson} onOpenGrammar={openGrammarTopic} />
      </LessonDesk>
    );
  }

  if (phase === 'scripted' && store.script && store.lesson) {
    return (
      <LessonDesk language={store.lesson.language}>
        <ScriptedLesson
          loaded={store.script}
          title={store.lesson.uiTitle ?? store.lesson.theme}
          lessonNumber={getPassportLessonNumber(store.lesson)}
          scene={getPassportScene(store.lesson.language, getThemeName(store.lesson.theme))}
          audio={{ isPlaying, isLoading: isLoadingAudio, failed: audioFailed, lineIndex: playingLineIdx, play: playDialogue, stop: stopAudio }}
          onExit={exitLesson}
          onAskTutor={openTutor}
          onFinish={handleScriptedFinish}
        />
        <LessonTutorChat
          open={tutorOpen}
          onClose={closeTutor}
          language={store.lesson.language}
          lessonKey={store.lesson.id}
          getContext={getTutorContext}
        />
      </LessonDesk>
    );
  }

  const stageStatus = getStageStatus();

  return (
    <LessonDesk language={store.lesson?.language}>
      <LessonProgressHeader
        currentStage={phaseToStage(phase)}
        tag={store.lesson?.tag}
        title={store.lesson?.uiTitle ?? store.lesson?.theme}
        stageProgress={stageStatus?.progress}
        stageDetail={stageStatus?.detail}
        onExit={exitLesson}
        onAskTutor={openTutor}
      />

      <main
        className={`vz-tactile mx-auto max-w-lg md:max-w-2xl lg:max-w-4xl px-4 sm:px-6 pt-5 sm:pt-8 ${
          phase === 'grammar' ? 'pb-20' : 'pb-40'
        }`}
      >
        <LessonStepBoundary
          stepKey={`${phase}-${store.exerciseIndex}-${store.reviewIndex}-${store.checkpointProductionIndex}`}
          // A broken grammar card shouldn't cost the lesson: go on to the exercises.
          onSkip={phase === 'grammar' ? advanceFromGrammar : undefined}
        >
        <LessonPhaseContent
          phase={phase}
          exerciseAnswer={exerciseAnswer}
          setIsExerciseReady={setIsExerciseReady}
          submitTrigger={submitTrigger}
          exerciseRetryKey={exerciseRetryKey}
          currentExercise={currentExercise}
          currentReviewExercise={currentReviewExercise}
          isPlaying={isPlaying}
          isLoadingAudio={isLoadingAudio}
          playingLineIdx={playingLineIdx}
          narratedRange={narratedRange}
          speakerVoices={speakerVoices}
          onAudioButton={handleAudioButton}
          onWordClick={handleWordClick}
          onAnswer={handleAnswer}
          onReviewAnswer={handleReviewAnswer}
          onAdvanceFromGrammar={advanceFromGrammar}
        />
        </LessonStepBoundary>

        {(phase === 'grammar' || phase === 'phonetics' || phase === 'role-play') &&
          store.exercisesPrefetchStatus === 'error' &&
          !store.isLoading && (
            <p className="mt-4 rounded-xl bg-warning-bg px-4 py-3 text-center text-[14px] font-semibold text-warning">
              Os exercícios desta lição não carregaram. Toque de novo para tentar outra vez.
            </p>
          )}

        {phase !== 'practice' && phase !== 'review' && phase !== 'production' && phase !== 'grammar' && (
          <LessonContinueButton
            phase={phase}
            isLoading={store.isLoading}
            rolePlayComplete={store.rolePlayComplete}
            lessonTag={store.lesson?.tag}
            onAdvance={handleAdvance}
          />
        )}
      </main>

      {(phase === 'practice' || phase === 'review' || phase === 'production') && (
        <CheckButton
          key={`${phase}-${phase === 'review' ? store.reviewIndex : phase === 'production' ? store.checkpointProductionIndex : store.exerciseIndex}-${exerciseRetryKey}`}
          state={checkState}
          streak={answerStreak}
          retryNotice={retryNotice}
          onCheck={handleCheck}
          onContinue={
            phase === 'review'
              ? handleReviewContinue
              : phase === 'production'
                ? handleContinue
                : handleContinue
          }
        />
      )}

      {store.lesson && (
        <LessonTutorChat
          open={tutorOpen}
          onClose={closeTutor}
          language={store.lesson.language}
          lessonKey={store.lesson.id}
          getContext={getTutorContext}
        />
      )}

      {store.lesson && (
        <TranslationTooltip
          word={tooltip.word}
          language={store.lesson.language}
          translation={tooltip.translation}
          explanation={tooltip.explanation}
          example={tooltip.example}
          partOfSpeech={tooltip.partOfSpeech}
          infinitive={tooltip.infinitive}
          isOpen={tooltip.isOpen}
          isLoading={tooltip.isLoading}
          onClose={closeTooltip}
        />
      )}
    </LessonDesk>
  );
}
