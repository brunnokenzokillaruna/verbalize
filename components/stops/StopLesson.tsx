'use client';

import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { LessonProgressHeader } from '@/components/lesson/LessonProgressHeader';
import { LessonStepBoundary } from '@/components/lesson/LessonStepBoundary';
import { LessonFrame } from '@/components/lesson/scripted/LessonFrame';
import { FOCUS_RING, NextBar } from '@/components/lesson/scripted/ui';
import { Tuca } from '@/components/mascot/Tuca';
import { MUSIC_COVER, MUSIC_INK } from '@/components/music/theme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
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
  /** For error reports, e.g. "music". */
  name: string;
  heading: string;
  /** Under the heading, e.g. how long it takes. */
  note: string;
  exitLabel: string;
  title: string;
  goal: string;
  language: SupportedLanguage;
  stamp: (size: number) => ReactNode;
  stages: readonly StopStage[];
  doneTitle: string;
  doneText: ReactNode;
  /** Before each stage: stops what is still playing. */
  onStageChange: () => void;
  onExit: () => void;
  /** Saves the seal. Rejects when it could not be saved. */
  onFinish: () => Promise<void>;
}

/** An optional stop after a theme: opening screen, stages, and the seal at the end. */
export function StopLesson(props: StopLessonProps) {
  const { name, title, stages, stamp, onStageChange, onExit, onFinish } = props;
  /** -1: opening screen. stages.length: the end. */
  const [index, setIndex] = useState(-1);
  const [detail, setDetail] = useState<string | undefined>();
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const { play } = useSoundEffects();

  async function save() {
    setSaving(true);
    setSaveFailed(false);
    try {
      await onFinish();
    } catch (error) {
      console.error(`[StopLesson] Could not save the ${name} seal:`, error);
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
          <Tuca expression="animado" motion="comemorar" size={150} />
          <span className="animate-stamp-slam" style={{ color: MUSIC_INK }}>
            {stamp(104)}
          </span>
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
      <LessonStepBoundary stepKey={`${name}-${key}`}>
        {render({ onDetail: setDetail, onNext: goNext })}
      </LessonStepBoundary>
    </LessonFrame>
  );
}

function Opening({
  heading,
  note,
  exitLabel,
  title,
  goal,
  language,
  stamp,
  stages,
  onExit,
  onStart,
}: StopLessonProps & { onStart: () => void }) {
  return (
    <LessonFrame bleed>
      <div className="flex min-h-full flex-col" style={{ backgroundColor: MUSIC_COVER }}>
        <header className="text-branco mx-auto flex w-full max-w-lg items-center gap-3 px-4 pt-3 sm:px-6 md:max-w-2xl lg:max-w-4xl">
          <button
            type="button"
            onClick={onExit}
            aria-label={exitLabel}
            className={`bg-surface text-text-primary grid h-11 w-11 shrink-0 place-items-center rounded-full ${FOCUS_RING}`}
          >
            <X size={20} strokeWidth={2.25} />
          </button>
          <div>
            <p className="text-[16px] leading-tight font-bold">{heading}</p>
            <p className="text-[15px] leading-tight opacity-90">{note}</p>
          </div>
        </header>
        <div className="text-branco short:min-h-28 relative mx-auto flex min-h-40 w-full max-w-lg flex-1 items-end justify-center overflow-hidden">
          <span className="absolute inset-0 grid place-items-center opacity-25" aria-hidden>
            {stamp(300)}
          </span>
          <Tuca expression="animado" motion="falar" size={176} className="relative" />
        </div>
        <div className="bg-bg short:pb-3 rounded-t-[28px] pb-5">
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
