'use client';

import { ArrowRight, Flame, Loader2 } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { praise } from '@/lib/tucaFalas';
import { LessonBottomBar, LESSON_CTA_PAINT, LESSON_PRIMARY_BUTTON } from './LessonBottomBar';

export type CheckButtonState = 'idle' | 'disabled' | 'correct' | 'incorrect';

interface CheckButtonProps {
  state: CheckButtonState;
  /** @deprecated Analysis lives on the exercise screen — banner shows status only. */
  correctAnswer?: string;
  /** @deprecated Analysis lives on the exercise screen — banner shows status only. */
  hint?: string;
  retryNotice?: string | null;
  /** @deprecated Analysis lives on the exercise screen — banner shows status only. */
  elaborationHint?: string | null;
  onCheck: () => void;
  onContinue: () => void;
  loading?: boolean;
  /** Right answers in a row, including this one. From 3 a combo badge appears. */
  streak?: number;
}

const COMBO_FROM = 3;

/**
 * Bottom check/continue bar. The result banner says only whether the answer was right;
 * the detailed correction stays on the exercise itself, just above.
 */
export function CheckButton({
  state,
  retryNotice,
  onCheck,
  onContinue,
  loading = false,
  streak = 0,
}: CheckButtonProps) {
  const isResult = state === 'correct' || state === 'incorrect';
  const isCorrect = state === 'correct';
  const tone = isCorrect ? 'success' : 'error';
  const showCombo = isCorrect && streak >= COMBO_FROM;

  function handleClick() {
    if (isResult) {
      onContinue();
    } else if (state === 'idle') {
      onCheck();
    }
  }

  const top = (
    <>
      {retryNotice && !isResult && (
        <div className="border-b border-warning/30 bg-warning-bg">
          <p className="mx-auto w-full max-w-lg md:max-w-2xl lg:max-w-4xl px-4 sm:px-6 py-2.5 text-[14px] font-semibold text-warning">
            {retryNotice}
          </p>
        </div>
      )}
      {isResult && (
        <div
          className="animate-slide-up"
          style={{ backgroundColor: `var(--color-${tone}-bg)` }}
          role="status"
          aria-live="polite"
        >
          <div className="mx-auto flex w-full max-w-lg md:max-w-2xl lg:max-w-4xl items-center gap-3 px-4 sm:px-6 py-3">
            <Tuca
              variant="cabeca"
              size={52}
              expression={isCorrect ? 'animado' : 'quase'}
              motion={isCorrect ? 'nenhum' : 'errar'}
              className={`-my-1 shrink-0 ${isCorrect ? 'animate-correct' : ''}`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-bold leading-tight" style={{ color: `var(--color-${tone})` }}>
                {isCorrect ? praise(streak) : 'Não foi dessa vez'}
              </p>
              {!isCorrect && (
                <p className="mt-0.5 text-[13px] text-text-secondary">Veja a correção logo acima. A próxima é sua!</p>
              )}
            </div>
            {showCombo && (
              <span
                className="animate-combo-in ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-black tabular-nums"
                style={{
                  animationDelay: '120ms',
                  color: 'var(--color-warning)',
                  backgroundColor: 'var(--color-warning-bg)',
                  borderColor: 'color-mix(in srgb, var(--color-vocab) 35%, transparent)',
                  boxShadow: '0 3px 0 color-mix(in srgb, var(--color-vocab) 30%, transparent)',
                }}
                aria-label={`${streak} acertos seguidos`}
              >
                <Flame size={15} strokeWidth={2.5} className="animate-flame" style={{ color: 'var(--color-vocab)' }} aria-hidden />
                {streak} seguidas
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );

  const disabled = state === 'disabled' || loading;
  const bg = `var(--color-${tone})`;

  return (
    <LessonBottomBar top={top} className={isResult ? 'border-t-0' : ''}>
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className={[
          LESSON_PRIMARY_BUTTON,
          disabled
            ? 'cursor-not-allowed border border-border bg-surface-raised text-text-muted'
            : isResult
              ? 'cursor-pointer text-on-accent border-b-4 active:translate-y-[2px] active:border-b-2'
              : LESSON_CTA_PAINT,
          isResult ? (isCorrect ? 'animate-correct vz-shine' : 'animate-shake') : '',
        ].join(' ')}
        style={
          disabled || !isResult
            ? undefined
            : {
                backgroundColor: bg,
                borderBottomColor: `color-mix(in srgb, var(--color-shadow) 35%, ${bg})`,
                boxShadow: `0 6px 16px color-mix(in srgb, ${bg} 22%, transparent)`,
              }
        }
      >
        {loading ? (
          <Loader2 size={20} className="animate-spin" />
        ) : isResult ? (
          <>
            Continuar
            <ArrowRight size={19} strokeWidth={2.5} aria-hidden />
          </>
        ) : (
          'Verificar'
        )}
      </button>
      {state === 'disabled' && !loading && (
        <p className="mt-2 text-center text-[12px] text-text-muted">Responda para verificar.</p>
      )}
    </LessonBottomBar>
  );
}
