'use client';

import { Check, X, ArrowRight, Loader2 } from 'lucide-react';
import { LessonBottomBar, LESSON_PRIMARY_BUTTON } from './LessonBottomBar';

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
}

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
}: CheckButtonProps) {
  const isResult = state === 'correct' || state === 'incorrect';
  const isCorrect = state === 'correct';
  const tone = isCorrect ? 'success' : 'error';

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
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-on-accent"
              style={{ backgroundColor: `var(--color-${tone})` }}
              aria-hidden
            >
              {isCorrect ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-bold leading-tight" style={{ color: `var(--color-${tone})` }}>
                {isCorrect ? 'Correto!' : 'Resposta incorreta'}
              </p>
              {!isCorrect && (
                <p className="mt-0.5 text-[13px] text-text-secondary">Veja a correção logo acima.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  const disabled = state === 'disabled' || loading;
  const bg = isCorrect ? 'var(--color-success)' : state === 'incorrect' ? 'var(--color-error)' : 'var(--color-primary)';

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
            : 'cursor-pointer text-on-accent border-b-4 active:translate-y-[2px] active:border-b-2',
          isResult ? (isCorrect ? 'animate-correct' : 'animate-shake') : '',
        ].join(' ')}
        style={
          disabled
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
