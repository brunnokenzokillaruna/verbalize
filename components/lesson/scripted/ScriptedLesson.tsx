'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import type { LoadedLessonScript, ScriptItemSignal, ScriptStage } from '@/lib/lessonScripts/schema';
import { useLessonStore } from '@/store/lessonStore';
import { ActStage } from './ActStage';
import { DescribeStage } from './DescribeStage';
import { ExploreStage } from './ExploreStage';
import { GuessStage } from './GuessStage';
import { ListenStage } from './ListenStage';
import { ListenTapStage } from './ListenTapStage';
import { MemoryStage } from './MemoryStage';
import { Opening } from './Opening';
import { ReadStage } from './ReadStage';
import { ReportError } from './ReportError';
import { getLessonTypeTheme } from './theme';
import type { DialogueAudio, StageProps } from './types';

interface ScriptedLessonProps {
  loaded: LoadedLessonScript;
  title: string;
  lessonNumber?: number;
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
  }
}

/** A prepared lesson, from its opening screen to the last stage of its own type. */
export function ScriptedLesson({
  loaded,
  title,
  lessonNumber,
  audio,
  onExit,
  onAskTutor,
  onFinish,
}: ScriptedLessonProps) {
  const { script, version, canReport } = loaded;
  const stageIndex = useLessonStore((s) => s.scriptStage);
  const setStageIndex = useLessonStore((s) => s.setScriptStage);
  const [detail, setDetail] = useState<string | undefined>();
  const signals = useRef(new Map<string, ScriptItemSignal>());
  const { ink } = getLessonTypeTheme(script.tag);
  const stage = script.stages[stageIndex];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stageIndex]);

  const onItem = useCallback((signal: ScriptItemSignal) => {
    if (!signals.current.has(signal.itemId)) signals.current.set(signal.itemId, signal);
  }, []);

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
        onExit={onExit}
        onStart={goNext}
      />
    );

  return (
    <>
      <LessonProgressHeader
        currentStage={stage.type}
        stages={script.stages.map((s) => ({ key: s.type, label: s.label }))}
        accent={ink}
        title={title}
        stageDetail={detail}
        onExit={onExit}
        onAskTutor={onAskTutor}
      />
      <main className="vz-tactile mx-auto max-w-lg px-4 pt-5 pb-40 sm:px-6 sm:pt-8 md:max-w-2xl lg:max-w-4xl">
        <LessonStepBoundary stepKey={`scripted-${stage.type}`}>
          <StageContent
            key={stage.type}
            script={script}
            stage={stage}
            audio={audio}
            onItem={onItem}
            onDetail={setDetail}
            onNext={goNext}
          />
          {canReport && (
            <ReportError
              key={`report-${stage.type}`}
              lessonId={script.lessonId}
              version={version}
              stage={stage.label}
            />
          )}
        </LessonStepBoundary>
      </main>
    </>
  );
}
