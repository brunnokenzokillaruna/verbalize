'use client';

import { useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { POSTAGE_STAMP_CSS, PostageStamp, STAMP_PAINT } from '@/components/dashboard/PostageStamp';
import type { StopKind } from '@/components/dashboard/lessonStampConfig';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import { LessonFrame } from '@/components/lesson/scripted/LessonFrame';
import { FOCUS_RING, NextBar } from '@/components/lesson/scripted/ui';
import { Tuca } from '@/components/mascot/Tuca';
import { Confetti } from '@/components/ui/Confetti';
import { MUSIC_COVER } from '@/components/music/theme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { PassportScene } from '@/lib/passportScenes';
import type { SupportedLanguage } from '@/types';

export interface StopStage {
  key: string;
  /** In the header. */
  label: string;
  /** On the list of the opening screen. */
  step: string;
  render: (props: StopStageControls) => ReactNode;
}

export interface StopStageControls {
  /** Short status for the header, e.g. "Lacuna 2 de 4". */
  onDetail: (detail: string | undefined) => void;
  onNext: () => void;
}

interface StopLessonProps {
  /** Of the song or episode. */
  id: string;
  kind: StopKind;
  /** The painting of the theme. */
  scene: PassportScene;
  heading: string;
  /** Under the heading, e.g. how long it takes. */
  note: string;
  exitLabel: string;
  title: string;
  goal: string;
  language: SupportedLanguage;
  stages: readonly StopStage[];
  doneTitle: string;
  doneText: ReactNode;
  /** Before each stage: stops what is still playing. */
  onStageChange: () => void;
  onExit: () => void;
  /** Saves the stamp. Rejects when it could not be saved. */
  onFinish: () => Promise<void>;
}

/** An optional stop after a theme: opening screen, stages, and the stamp at the end. */
export function StopLesson(props: StopLessonProps) {
  const { id, kind, title, stages, onStageChange, onExit, onFinish } = props;
  /** -1: opening screen. stages.length: the end. */
  const [index, setIndex] = useState(-1);
  const [detail, setDetail] = useState<string | undefined>();
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const stampRef = useRef<HTMLDivElement>(null);
  const { play } = useSoundEffects();

  async function save() {
    setSaving(true);
    setSaveFailed(false);
    try {
      await onFinish();
    } catch (error) {
      console.error(`[StopLesson] Could not save the ${kind} stamp:`, error);
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function goNext() {
    onStageChange();
    setDetail(undefined);
    setIndex(index + 1);
    if (index === stages.length - 1) {
      play('complete');
      void save();
    }
  }

  if (index === -1) return <Opening {...props} onStart={goNext} />;

  if (index >= stages.length)
    return (
      <LessonFrame key="done">
        <div className="short:gap-3 mx-auto flex min-h-full max-w-lg flex-col items-center justify-center gap-5 text-center">
          <style dangerouslySetInnerHTML={{ __html: POSTAGE_STAMP_CSS }} />
          <Confetti count={64} delay={840} from={stampRef} accent={STAMP_PAINT[kind]} />
          <div className="flex items-end gap-3">
            <Tuca expression="animado" motion="comemorar" size={150} />
            <div ref={stampRef} className="animate-rise mb-5 [--stamp-w:112px]" aria-hidden="true">
              <PostageStamp tag={kind} status="completed" seed={id} justStamped />
            </div>
          </div>
          <h1 className="font-display text-text-primary text-[30px] leading-tight font-bold">
            {props.doneTitle}
          </h1>
          <p className="text-text-secondary text-[17px]">{props.doneText}</p>
          {saveFailed && (
            <p role="alert" className="text-error text-[16px]">
              O selo não foi salvo. Confira a internet e tente de novo.
            </p>
          )}
          <NextBar
            label={saveFailed ? 'Salvar de novo' : 'Voltar ao passaporte'}
            disabledLabel={saving ? 'Salvando o selo' : null}
            onClick={saveFailed ? () => void save() : onExit}
          />
        </div>
      </LessonFrame>
    );

  const { key, render } = stages[index];
  return (
    <LessonFrame
      key={key}
      header={
        <LessonProgressHeader
          currentStage={key}
          stages={stages.map((s) => ({ key: s.key, label: s.label }))}
          title={title}
          stageDetail={detail}
          onExit={onExit}
        />
      }
    >
      <LessonStepBoundary stepKey={`${kind}-${key}`}>
        {render({ onDetail: setDetail, onNext: goNext })}
      </LessonStepBoundary>
    </LessonFrame>
  );
}

function Opening({
  id,
  kind,
  scene,
  heading,
  note,
  exitLabel,
  title,
  goal,
  language,
  stages,
  onExit,
  onStart,
}: StopLessonProps & { onStart: () => void }) {
  return (
    <LessonFrame bleed>
      <style dangerouslySetInnerHTML={{ __html: POSTAGE_STAMP_CSS }} />
      <div className="flex min-h-full flex-col">
        <div className="lesson-scene short:min-h-40 min-h-52 flex-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={scene.src} alt="" draggable={false} style={{ objectPosition: `${scene.focus} 60%` }} />
          <header className="absolute inset-x-0 top-0 z-10 mx-auto flex w-full max-w-lg items-center gap-2.5 px-4 pt-3 sm:px-6 md:max-w-2xl lg:max-w-4xl">
            <button
              type="button"
              onClick={onExit}
              aria-label={exitLabel}
              className={`bg-bg text-text-primary grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-md ${FOCUS_RING}`}
            >
              <X size={20} strokeWidth={2.25} />
            </button>
            <div className="bg-bg text-text-primary min-w-0 rounded-2xl px-3.5 py-1.5 shadow-md">
              <p className="text-[14px] leading-tight font-bold">{heading}</p>
              <p className="text-text-secondary truncate text-[14px] leading-tight">{note}</p>
            </div>
          </header>
          <div className="lesson-scene-tuca">
            <Tuca expression="animado" motion="acenar" />
          </div>
          {/* The stamp this stop earns. */}
          <div className="lesson-scene-stamp" aria-hidden="true">
            <PostageStamp tag={kind} status="new" seed={id} />
          </div>
        </div>
        <div className="lesson-paper-over short:pb-3 pb-5">
          <div className="short:pt-4 mx-auto w-full max-w-lg px-5 pt-5 sm:px-6 md:max-w-2xl lg:max-w-4xl">
            <h1
              lang={language}
              className="font-display text-text-primary text-[26px] leading-tight font-bold"
            >
              {title}
            </h1>
            <p className="text-text-secondary mt-2 text-[16px]">{goal}</p>
            <ol className="short:mt-2 short:gap-1 mt-3 flex flex-col gap-2">
              {stages.map((stage, i) => (
                <li
                  key={stage.key}
                  className="text-text-primary flex items-center gap-3 text-[16px]"
                >
                  <span
                    className="text-branco grid h-7 w-7 shrink-0 place-items-center rounded-full text-[14px] font-bold"
                    style={{ backgroundColor: MUSIC_COVER }}
                  >
                    {i + 1}
                  </span>
                  {stage.step}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <NextBar label="Começar" onClick={onStart} />
      </div>
    </LessonFrame>
  );
}
