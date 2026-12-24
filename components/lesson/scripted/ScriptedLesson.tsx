'use client';

import { useCallback, useRef, useState } from 'react';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import type { LoadedLessonScript, ScriptItemSignal, ScriptStage } from '@/lib/lessonScripts/schema';
import type { PassportScene } from '@/lib/passportScenes';
import { useLessonStore } from '@/store/lessonStore';
import { ActStage } from './ActStage';
import { CompareStage, OpinionStage, StoryStage, TrueFalseStage } from './CultureStages';
import { DescribeStage } from './DescribeStage';
import { ExploreStage } from './ExploreStage';
import { ChatStage, HunchStage, OriginStage, RegisterStage } from './ExpressionStages';
import type { FreeAnswer } from './FreePrompt';
import { CreateStage, DiscoverStage, ObserveStage, RuleStage, TrapStage } from './GrammarStages';
import { GuessStage } from './GuessStage';
import { LessonFrame } from './LessonFrame';
import { ListenStage } from './ListenStage';
import { ListenTapStage } from './ListenTapStage';
import { MemoryStage } from './MemoryStage';
import { BriefingStage, MissionStage, OutcomeStage } from './MissionStages';
import { Opening } from './Opening';
import { ContrastStage, MouthStage, RecordStage, TwisterStage } from './PronunciationStages';
import { ReadStage } from './ReadStage';
import { ReportError } from './ReportError';
import type { DialogueAudio, StageProps } from './types';
import { ActionStage, BuildStage, SprintStage, UseStage } from './VerbStages';

interface ScriptedLessonProps {
  loaded: LoadedLessonScript;
  title: string;
  lessonNumber?: number;
  /** Painting of the lesson's theme, behind the opening screen. */
  scene: PassportScene;
  audio: DialogueAudio;
  onExit: () => void;
  onAskTutor: () => void;
  /** One signal per graded item, in the order they were answered. */
  onFinish: (signals: ScriptItemSignal[]) => void;
}

function StageContent(props: StageProps<ScriptStage>) {
  const { stage } = props;
  switch (stage.type) {
    case 'listen':
      return <ListenStage {...props} stage={stage} />;
    case 'guess':
      return <GuessStage {...props} stage={stage} />;
    case 'read':
      return <ReadStage {...props} stage={stage} />;
    case 'act':
      return <ActStage {...props} stage={stage} />;
    case 'explore':
      return <ExploreStage {...props} stage={stage} />;
    case 'memory':
      return <MemoryStage {...props} stage={stage} />;
    case 'listen-tap':
      return <ListenTapStage {...props} stage={stage} />;
    case 'describe':
      return <DescribeStage {...props} stage={stage} />;
    case 'observe':
      return <ObserveStage {...props} stage={stage} />;
    case 'discover':
      return <DiscoverStage {...props} stage={stage} />;
    case 'rule':
      return <RuleStage {...props} stage={stage} />;
    case 'trap':
      return <TrapStage {...props} stage={stage} />;
    case 'create':
      return <CreateStage {...props} stage={stage} />;
    case 'action':
      return <ActionStage {...props} stage={stage} />;
    case 'build':
      return <BuildStage {...props} stage={stage} />;
    case 'sprint':
      return <SprintStage {...props} stage={stage} />;
    case 'use':
      return <UseStage {...props} stage={stage} />;
    case 'hunch':
      return <HunchStage {...props} stage={stage} />;
    case 'origin':
      return <OriginStage {...props} stage={stage} />;
    case 'register':
      return <RegisterStage {...props} stage={stage} />;
    case 'chat':
      return <ChatStage {...props} stage={stage} />;
    case 'contrast':
      return <ContrastStage {...props} stage={stage} />;
    case 'mouth':
      return <MouthStage {...props} stage={stage} />;
    case 'record':
      return <RecordStage {...props} stage={stage} />;
    case 'twister':
      return <TwisterStage {...props} stage={stage} />;
    case 'briefing':
      return <BriefingStage {...props} stage={stage} />;
    case 'mission':
      return <MissionStage {...props} stage={stage} />;
    case 'outcome':
      return <OutcomeStage {...props} stage={stage} />;
    case 'story':
      return <StoryStage {...props} stage={stage} />;
    case 'truefalse':
      return <TrueFalseStage {...props} stage={stage} />;
    case 'compare':
      return <CompareStage {...props} stage={stage} />;
    case 'opinion':
      return <OpinionStage {...props} stage={stage} />;
  }
}

/** A prepared lesson, from its opening screen to the last stage of its own type. */
export function ScriptedLesson({
  loaded,
  title,
  lessonNumber,
  scene,
  audio,
  onExit,
  onAskTutor,
  onFinish,
}: ScriptedLessonProps) {
  const { script, version, canReport } = loaded;
  const stageIndex = useLessonStore((s) => s.scriptStage);
  const setStageIndex = useLessonStore((s) => s.setScriptStage);
  const [detail, setDetail] = useState<string | undefined>();
  const [answers, setAnswers] = useState<Record<string, FreeAnswer>>({});
  const signals = useRef(new Map<string, ScriptItemSignal>());
  const stage = script.stages[stageIndex];

  const onItem = useCallback((signal: ScriptItemSignal) => {
    if (!signals.current.has(signal.itemId)) signals.current.set(signal.itemId, signal);
  }, []);

  const onAnswer = useCallback((turnId: string, answer: FreeAnswer) => {
    setAnswers((now) => ({ ...now, [turnId]: answer }));
  }, []);

  function goBack() {
    setDetail(undefined);
    setStageIndex(stageIndex - 1);
  }

  function goNext() {
    audio.stop();
    setDetail(undefined);
    if (stageIndex < script.stages.length - 1) setStageIndex(stageIndex + 1);
    else onFinish([...signals.current.values()]);
  }

  if (!stage)
    return (
      <Opening
        script={script}
        title={title}
        lessonNumber={lessonNumber}
        scene={scene}
        onExit={onExit}
        onStart={goNext}
      />
    );

  return (
    <LessonFrame
      key={stage.type}
      header={
        <LessonProgressHeader
          currentStage={stage.type}
          stages={script.stages.map((s) => ({ key: s.type, label: s.label }))}
          title={title}
          stageDetail={detail}
          onExit={onExit}
          onAskTutor={onAskTutor}
        />
      }
      extra={
        canReport && (
          <ReportError lessonId={script.lessonId} version={version} stage={stage.label} />
        )
      }
    >
      <LessonStepBoundary stepKey={`scripted-${stage.type}`}>
        <StageContent
          script={script}
          stage={stage}
          audio={audio}
          onItem={onItem}
          onDetail={setDetail}
          onNext={goNext}
          answers={answers}
          onAnswer={onAnswer}
          onBack={goBack}
        />
      </LessonStepBoundary>
    </LessonFrame>
  );
}
