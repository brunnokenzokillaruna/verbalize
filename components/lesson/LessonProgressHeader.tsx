'use client';

import { X, Volume2, VolumeX, Check } from 'lucide-react';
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
    { key: 'briefing',      label: 'Briefing' },
    { key: 'comprehension', label: 'Escuta' },
    { key: 'production',    label: 'Produção' },
    { key: 'debrief',       label: 'Resultado' },
  ],
};

export function getLessonStages(tag?: LessonTag): StageDef[] {
  return (tag && STAGES_BY_TAG[tag]) || STANDARD;
}

interface LessonProgressHeaderProps {
  currentStage: LessonStage;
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
  isMuted?: boolean;
  onToggleMute?: () => void;
  /** Opens the lesson tutor chat ("Tirar dúvida"). */
  onAskTutor?: () => void;
}

const ICON_BUTTON =
  'grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

/**
 * Lesson top bar: leave, where you are (lesson name and step), sound, and the
 * four steps of the lesson with their names, so learners always know what comes next.
 */
export function LessonProgressHeader({
  currentStage,
  tag,
  title,
  stageDetail,
  onExit,
  isMuted = false,
  onToggleMute,
  onAskTutor,
}: LessonProgressHeaderProps) {
  const stages = getLessonStages(tag);
  const found = stages.findIndex((s) => s.key === currentStage);
  // The mistake review after practice belongs to the last step.
  const currentIndex = found >= 0 ? found : currentStage === 'review' ? stages.length - 1 : 0;
  const current = stages[currentIndex];

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-border backdrop-blur-xl"
      style={{ backgroundColor: 'color-mix(in srgb, var(--color-bg) 88%, transparent)' }}
    >
      <div className="mx-auto w-full max-w-lg md:max-w-2xl lg:max-w-4xl px-4 sm:px-6 pt-3 pb-2.5">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className={ICON_BUTTON} aria-label="Sair da lição" title="Sair da lição">
            <X size={20} strokeWidth={2.25} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            {title && (
              <p className="truncate text-[15px] font-bold leading-tight text-text-primary">{title}</p>
            )}
            <p className="mt-0.5 truncate text-[13px] leading-tight text-text-secondary">
              <span className="font-semibold text-primary">{current.label}</span>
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
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-primary-light px-3 text-[14px] font-bold text-primary transition-colors hover:bg-primary hover:text-white active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              aria-label="Tirar dúvida"
              title="Tirar dúvida"
            >
              <Tuca variant="cabeca" size={26} expression="feliz" motion="nenhum" className="-ml-1" />
              <span className="hidden min-[360px]:inline">Dúvida</span>
            </button>
          )}

          {onToggleMute ? (
            <button
              type="button"
              onClick={onToggleMute}
              className={ICON_BUTTON}
              aria-label={isMuted ? 'Ativar sons' : 'Silenciar sons'}
              title={isMuted ? 'Ativar sons' : 'Silenciar sons'}
            >
              {isMuted ? <VolumeX size={19} /> : <Volume2 size={19} />}
            </button>
          ) : (
            <span className="h-10 w-10 shrink-0" aria-hidden />
          )}
        </div>

        <ol className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }} aria-label="Etapas da lição">
          {stages.map((stage, i) => {
            const done = i < currentIndex;
            const active = i === currentIndex;
            // Done steps are full green; the current step is full in the
            // highlight gold so it reads as "you are here", not "half done".
            const fill = done || active ? 1 : 0;
            return (
              <li key={stage.key} className="flex min-w-0 flex-col gap-1.5" aria-current={active ? 'step' : undefined}>
                <span className="relative block h-1.5 overflow-hidden rounded-full bg-surface-raised">
                  <span
                    key={active ? 'active' : done ? 'done' : 'todo'}
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-700 ease-out ${
                      active ? 'bg-highlight vz-shine animate-fill' : 'bg-primary'
                    }`}
                    style={{ width: `${fill * 100}%`, position: 'absolute' }}
                  />
                </span>
                <span
                  className={`hidden min-[380px]:flex items-center justify-center gap-1 truncate text-[11px] leading-none ${
                    active ? 'font-bold text-text-primary' : done ? 'font-medium text-text-secondary' : 'font-medium text-text-muted'
                  }`}
                >
                  {done && <Check size={11} strokeWidth={3} className="shrink-0 text-primary animate-pop" aria-hidden />}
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
