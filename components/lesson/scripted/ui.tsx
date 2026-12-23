'use client';

import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Loader2, Volume2 } from 'lucide-react';
import { LESSON_PRIMARY_BUTTON } from '@/components/lesson/LessonBottomBar';
import { Tuca, type TucaExpression } from '@/components/mascot/Tuca';
import { useLessonSlots } from './LessonFrame';

export const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg';

/** Name of the stage. Its instruction is said by Tuca, until there is feedback to give. */
export function StageTitle({
  children,
  sub,
  optional,
}: {
  children: ReactNode;
  sub?: ReactNode;
  /** Gives its room to the content on short screens, where only screen readers get it. */
  optional?: boolean;
}) {
  return (
    <>
      <h1
        className={`font-display text-text-primary short:text-[21px] text-[23px] leading-tight font-bold text-balance sm:text-[28px] ${optional ? 'short:sr-only' : ''}`}
      >
        {children}
      </h1>
      {sub && (
        <TucaSays expression="feliz" tone="info">
          {sub}
        </TucaSays>
      )}
    </>
  );
}

/** The button that always leads to the next step. `disabledLabel` says what is missing. */
export function NextBar({
  label,
  onClick,
  disabledLabel,
}: {
  label: string;
  onClick: () => void;
  disabledLabel?: string | null;
}) {
  const { action } = useLessonSlots();
  const disabled = !!disabledLabel;
  if (!action) return null;
  return createPortal(
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`${LESSON_PRIMARY_BUTTON} min-h-14 !py-3 ${
        disabled
          ? 'border-border bg-surface-raised text-text-secondary cursor-not-allowed border'
          : 'bg-primary text-on-accent hover:bg-primary-dark cursor-pointer border-b-4 active:translate-y-[2px] active:border-b-2'
      }`}
      style={
        disabled
          ? undefined
          : {
              borderBottomColor:
                'color-mix(in srgb, var(--color-shadow) 35%, var(--color-primary-dark))',
            }
      }
    >
      <span>{disabledLabel ?? label}</span>
      {!disabled && <ArrowRight size={19} strokeWidth={2.5} aria-hidden />}
    </button>,
    action,
  );
}

type TucaTone = 'info' | 'good' | 'almost';

const TUCA_BUBBLE: Record<TucaTone, string> = {
  info: 'border-border-strong bg-surface',
  good: 'border-success bg-success-bg',
  almost: 'border-warning-border bg-warning-bg',
};

const TONE_OF: Partial<Record<TucaExpression, TucaTone>> = {
  feliz: 'good',
  animado: 'good',
  quase: 'almost',
};

/** Tuca speaks right above the button, always in view: instructions, hints and feedback. */
export function TucaSays({
  children,
  expression = 'pensativo',
  tone = TONE_OF[expression] ?? 'info',
}: {
  children: ReactNode;
  expression?: TucaExpression;
  /** By default it follows the expression. */
  tone?: TucaTone;
}) {
  const { tuca } = useLessonSlots();
  if (!tuca) return null;
  return createPortal(
    <div className="animate-rise flex items-end gap-1.5">
      <Tuca
        variant="cabeca"
        size={66}
        expression={expression}
        motion="nenhum"
        className="-ml-1 shrink-0"
      />
      <div
        role="status"
        className={`text-text-primary mb-1.5 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 px-3.5 py-2 text-[16px] leading-snug ${TUCA_BUBBLE[tone]}`}
      >
        {children}
      </div>
    </div>,
    tuca,
  );
}

export type OptionState = 'idle' | 'selected' | 'right' | 'wrong';

const OPTION_STYLE: Record<OptionState, string> = {
  idle: 'border-border-strong bg-surface text-text-primary hover:border-primary',
  selected: 'border-primary bg-primary-light text-text-primary',
  right: 'border-success bg-success-bg text-text-primary',
  wrong: 'border-error bg-error-bg text-text-primary',
};

export function OptionButton({
  state = 'idle',
  disabled,
  pressed,
  onClick,
  className = '',
  lang,
  children,
}: {
  state?: OptionState;
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
  className?: string;
  lang?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      lang={lang}
      disabled={disabled}
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-12 rounded-xl border-2 border-b-4 px-4 py-2.5 text-[16px] font-semibold transition-colors disabled:cursor-default ${OPTION_STYLE[state]} ${FOCUS_RING} ${className}`}
    >
      {children}
    </button>
  );
}

export function SoundButton({
  label,
  loading,
  onClick,
  color,
  size = 48,
}: {
  label: string;
  loading: boolean;
  onClick: () => void;
  color: string;
  size?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-label={label}
      className={`text-branco grid shrink-0 place-items-center rounded-full ${FOCUS_RING}`}
      style={{ width: size, height: size, backgroundColor: color }}
    >
      {loading ? (
        <Loader2 size={size * 0.42} className="animate-spin" />
      ) : (
        <Volume2 size={size * 0.42} />
      )}
    </button>
  );
}

/** Two quiet buttons that stay side by side, also on the narrowest phones. */
export const BUTTON_PAIR =
  'flex justify-center gap-2 [&>button]:px-2.5 [&>button]:text-[14px] min-[374px]:[&>button]:whitespace-nowrap sm:gap-2.5 sm:[&>button]:px-4 sm:[&>button]:text-[15px]';

export const QUIET_BUTTON = `min-h-11 rounded-xl border border-border-strong bg-surface px-4 text-[15px] font-semibold text-text-primary transition-colors hover:border-primary disabled:opacity-60 ${FOCUS_RING}`;
