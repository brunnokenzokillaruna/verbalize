'use client';

import { X, Check } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import type { LessonStage, LessonTag } from '@/types';

type StageDef = { key: LessonStage; label: string };

const STANDARD: StageDef[] = [
  { key: 'vocabulary', label: 'Vocabulário' },
  { key: 'hook',       label: 'Diálogo' },
  { key: 'grammar',    label: 'Gramática' },
  { key: 'practice',   label: 'Prática' },
];

export const STAGES_BY_TAG: Record<LessonTag, StageDef[]> = {
  GRAM: STANDARD,
  VOC: STANDARD,
  DIAL: STANDARD,
  VERB: STANDARD,
  EXPR: STANDARD,
  PRON: [
    { key: 'vocabulary', label: 'Vocabulário' },
    { key: 'hook',       label: 'Diálogo' },
    { key: 'phonetics',  label: 'Fonética' },
    { key: 'practice',   label: 'Prática' },
  ],
  MISS: [
    { key: 'mission',    label: 'Missão' },
    { key: 'vocabulary', label: 'Vocabulário' },
    { key: 'role-play',  label: 'Conversa' },
    { key: 'practice',   label: 'Prática' },
  ],
  CULT: [
    { key: 'vocabulary', label: 'Vocabulário' },
    { key: 'hook',       label: 'Diálogo' },
    { key: 'grammar',    label: 'Cultura' },
    { key: 'practice',   label: 'Prática' },
  ],
  REVIEW: [
    { key: 'briefing',   label: 'Seus erros' },
    { key: 'production', label: 'Mini desafios' },
    { key: 'debrief',    label: 'O que melhorou' },
  ],
};

export function getLessonStages(tag?: LessonTag): StageDef[] {
  return (tag && STAGES_BY_TAG[tag]) || STANDARD;
}

interface LessonProgressHeaderProps {
  currentStage: LessonStage | string;
  /** Steps of a prepared lesson, in place of the default ones of the tag. */
  stages?: Array<{ key: string; label: string }>;
  tag?: LessonTag;
  /** Lesson name shown above the steps (e.g. "No café"). */
  title?: string;
  /** @deprecated The current step's bar is always full; progress shows in stageDetail. */
  stageProgress?: number;
  /** Short status for the current step, e.g. "Exercício 3 de 10". */
  stageDetail?: string;
  onExit: () => void;
  /** @deprecated No longer shown. */
  onComplete?: () => void;
  /** Opens the lesson tutor chat ("Tirar dúvida"). */
  onAskTutor?: () => void;
}

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocre-400';
const ICON_BUTTON = `grid h-11 w-11 shrink-0 place-items-center rounded-full bg-creme-50/12 text-creme-50 transition-colors hover:bg-creme-50/22 active:translate-y-px ${FOCUS}`;

/**
 * Lesson top bar: leave, where you are (lesson name and step), sound, and the
 * four steps of the lesson with their names, so learners always know what comes next.
 */
export function LessonProgressHeader({
  currentStage,
  stages: customStages,
  tag,
  title,
  stageDetail,
  onExit,
  onAskTutor,
}: LessonProgressHeaderProps) {
  const stages = customStages ?? getLessonStages(tag);
  const found = stages.findIndex((s) => s.key === currentStage);
  // The mistake review after practice belongs to the last step.
  const currentIndex = found >= 0 ? found : currentStage === 'review' ? stages.length - 1 : 0;
  const current = stages[currentIndex];

  return (
    <header className="lesson-strap sticky top-0 z-40 w-full">
      <div className="mx-auto w-full max-w-lg md:max-w-2xl lg:max-w-4xl px-4 sm:px-6 pt-2.5 pb-3.5">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className={ICON_BUTTON} aria-label="Sair da lição" title="Sair da lição">
            <X size={20} strokeWidth={2.25} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            {title && (
              <p className="truncate text-[15px] font-bold leading-tight">{title}</p>
            )}
            <p className="mt-0.5 truncate text-[13px] leading-tight text-creme-100">
              <span className="font-bold text-ocre-200">{current.label}</span>
              <span aria-hidden> · </span>
              <span key={stageDetail ?? currentIndex} className="inline-block animate-rise">
                {stageDetail ?? `Etapa ${currentIndex + 1} de ${stages.length}`}
              </span>
            </p>
          </div>

          {onAskTutor && (
            <button
              type="button"
              onClick={onAskTutor}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-creme-50 px-3 text-[15px] font-bold text-tinta-900 transition-[translate,background-color] hover:bg-ocre-200 active:translate-y-px ${FOCUS}`}
              aria-label="Tirar dúvida"
              title="Tirar dúvida"
            >
              <Tuca variant="cabeca" size={26} expression="feliz" motion="nenhum" className="-ml-1" />
              <span className="hidden min-[380px]:inline">Dúvida</span>
            </button>
          )}

          {/* Balances the exit button so the title stays centred when there is no tutor button */}
          {!onAskTutor && <span className="h-11 w-11 shrink-0" aria-hidden />}
        </div>

        <ol className="mt-2.5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }} aria-label="Etapas da lição">
          {stages.map((stage, i) => {
            const done = i < currentIndex;
            const active = i === currentIndex;
            // Done steps are gold; the current one is full too, in cream, so it
            // reads as "you are here", not "half done".
            const fill = done || active ? 1 : 0;
            return (
              <li key={stage.key} className="flex min-w-0 flex-col gap-1.5" aria-current={active ? 'step' : undefined}>
                <span className="relative block h-1.5 overflow-hidden rounded-full bg-creme-50/22">
                  <span
                    key={active ? 'active' : done ? 'done' : 'todo'}
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-700 ease-out ${
                      active ? 'bg-creme-50 vz-shine animate-fill' : 'bg-ocre-400'
                    }`}
                    style={{ width: `${fill * 100}%`, position: 'absolute' }}
                  />
                </span>
                <span
                  className={`hidden min-[380px]:flex items-center justify-center gap-1 truncate leading-none ${stages.length > 4 ? 'text-[11px]' : 'text-[12px]'} ${
                    active ? 'font-bold text-creme-50' : 'font-medium text-creme-100/85'
                  }`}
                >
                  {done && <Check size={11} strokeWidth={3} className="shrink-0 text-ocre-400 animate-pop" aria-hidden />}
                  <span className="truncate">{stage.label}</span>
                  {done && <span className="sr-only"> (concluída)</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </header>
  );
}
