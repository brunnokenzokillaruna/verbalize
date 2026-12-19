'use client';

import type { ReactNode } from 'react';
import type { ExerciseType, SupportedLanguage, ProficiencyLevel } from '@/types';
import type { ImmersionMode } from '@/lib/immersion';
import { getExerciseTypeMetaWithContext, EXERCISE_TYPE_META } from '@/lib/exerciseTypeMeta';
import { HelpCircle } from 'lucide-react';
import { shouldUseTargetLanguageInstructions } from '@/lib/immersion';

type MetaContext = {
  language?: SupportedLanguage;
  level?: ProficiencyLevel;
  immersionMode?: ImmersionMode;
};

function useInstruction(type: ExerciseType, { language, level, immersionMode = 'auto' }: MetaContext) {
  const meta = getExerciseTypeMetaWithContext(type, { language, level, immersionMode });
  const ptInstruction = EXERCISE_TYPE_META[type].instruction;
  const showPtHelp =
    !!language &&
    !!level &&
    shouldUseTargetLanguageInstructions(language, level, immersionMode) &&
    meta.instruction !== ptInstruction;
  return { meta, ptInstruction, showPtHelp };
}

/** Instruction line; in immersion mode a help icon reveals the Portuguese version. */
function InstructionText({
  text,
  ptInstruction,
  showPtHelp,
  className,
}: {
  text: string;
  ptInstruction: string;
  showPtHelp: boolean;
  className: string;
}) {
  return (
    <p className={`flex items-start gap-1.5 ${className}`}>
      <span>{text}</span>
      {showPtHelp && (
        <span className="group relative mt-1 shrink-0" tabIndex={0} aria-label={ptInstruction}>
          <HelpCircle size={15} className="text-text-muted" aria-hidden />
          <span
            role="tooltip"
            className="pointer-events-none absolute left-1/2 top-full z-10 mt-1.5 w-52 -translate-x-1/2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[12px] font-medium text-text-secondary opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          >
            {ptInstruction}
          </span>
        </span>
      )}
    </p>
  );
}

interface ExerciseTypeShellProps extends MetaContext {
  type: ExerciseType;
  children: ReactNode;
  /** Hide instruction when the child component shows its own */
  hideInstruction?: boolean;
  /** Hide type header when parent already shows session header */
  hideHeader?: boolean;
}

/**
 * Frame around every exercise: the same plain card for all types, so the
 * learner's eye goes to the content, not to a different border each time.
 */
export function ExerciseTypeShell({
  type,
  children,
  hideInstruction = false,
  hideHeader = false,
  language,
  level,
  immersionMode = 'auto',
}: ExerciseTypeShellProps) {
  const { meta, ptInstruction, showPtHelp } = useInstruction(type, { language, level, immersionMode });
  const Icon = meta.icon;

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-3 duration-500" data-exercise-type={type}>
      {!hideHeader && (
        <div className="flex items-start gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
            style={{ backgroundColor: meta.accentBg, color: meta.accent }}
            aria-hidden
          >
            <Icon size={20} strokeWidth={2.25} />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em]" style={{ color: meta.accent }}>
              {meta.title}
            </p>
            {!hideInstruction && (
              <InstructionText
                text={meta.instruction}
                ptInstruction={ptInstruction}
                showPtHelp={showPtHelp}
                className="mt-0.5 text-[14px] font-medium leading-snug text-text-secondary"
              />
            )}
          </div>
        </div>
      )}

      <div className="relative rounded-2xl border border-border bg-surface shadow-sm">
        {meta.variant === 'speed' && (
          <div
            className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
            style={{ backgroundColor: meta.accentBg, color: meta.accent }}
          >
            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: meta.accent }} />
            Rápido
          </div>
        )}
        <div className="relative px-4 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>
  );
}

interface ExerciseSessionHeaderProps extends MetaContext {
  type: ExerciseType;
  exerciseIndex: number;
  total: number;
}

/** Above each practice exercise: its number, its name and what to do. */
export function ExerciseSessionHeader({
  type,
  exerciseIndex,
  total,
  language,
  level,
  immersionMode = 'auto',
}: ExerciseSessionHeaderProps) {
  const { meta, ptInstruction, showPtHelp } = useInstruction(type, { language, level, immersionMode });
  const Icon = meta.icon;

  return (
    <div className="flex items-start gap-3.5">
      <span
        className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full"
        style={{ backgroundColor: meta.accentBg, color: meta.accent }}
        aria-hidden
      >
        <Icon size={21} strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-text-muted">
          Prática<span className="sr-only">, exercício {exerciseIndex + 1} de {total}</span>
        </p>
        <h1 className="mt-0.5 font-display text-[22px] sm:text-[26px] font-bold leading-[1.15] tracking-tight text-text-primary">
          {meta.title}
        </h1>
        <InstructionText
          text={meta.instruction}
          ptInstruction={ptInstruction}
          showPtHelp={showPtHelp}
          className="mt-1 text-[14px] sm:text-[15px] leading-snug text-text-secondary"
        />
      </div>
    </div>
  );
}
