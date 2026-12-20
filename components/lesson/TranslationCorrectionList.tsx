import React from 'react';
import { isSuggestion, type TranslationCorrection } from '@/lib/reverseTranslationCorrections';

interface TranslationCorrectionListProps {
  corrections: TranslationCorrection[];
}

/**
 * One row per difference between the learner's sentence and the correction, so
 * no mistake is left unmentioned — including the ones the prose analysis skips.
 *
 * Red = a real error. Yellow = what the learner wrote is correct, there is only
 * a more natural option (a recommendation, not a mistake).
 */
export function TranslationCorrectionList({ corrections }: TranslationCorrectionListProps) {
  if (corrections.length === 0) return null;

  return (
    <ul className="flex flex-col gap-2.5">
      {corrections.map((correction, index) => {
        const suggestion = isSuggestion(correction);
        return (
          <li
            key={`${correction.learner}-${correction.correct}-${index}`}
            className="flex flex-col gap-0.5"
          >
            <p className="text-sm leading-relaxed">
              {correction.learner ? (
                suggestion ? (
                  <span className="font-semibold text-warning">{correction.learner}</span>
                ) : (
                  <span className="font-semibold text-[var(--color-error)] line-through decoration-[var(--color-error)]/50">
                    {correction.learner}
                  </span>
                )
              ) : (
                <span className="text-xs font-black uppercase tracking-wider text-[var(--color-text-muted)]">
                  faltou
                </span>
              )}
              <span className="mx-1.5 text-[var(--color-text-muted)]" aria-hidden>
                →
              </span>
              {correction.correct ? (
                <span
                  className={
                    suggestion
                      ? 'rounded-md bg-warning/15 px-1.5 py-0.5 font-bold text-[var(--color-text-primary)]'
                      : 'font-bold text-[var(--color-text-primary)]'
                  }
                >
                  {correction.correct}
                </span>
              ) : (
                <span className="text-xs font-black uppercase tracking-wider text-[var(--color-text-muted)]">
                  remova
                </span>
              )}
              {suggestion && (
                <span className="ml-2 align-middle text-[9px] font-black uppercase tracking-wider text-warning">
                  sugestão
                </span>
              )}
            </p>
            {correction.why && (
              <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {correction.why}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Shown under an answer graded correct: yellow tips for a more natural wording.
 * Renders nothing when there are no suggestions.
 */
export function TranslationSuggestionBox({ corrections }: TranslationCorrectionListProps) {
  const suggestions = corrections.filter(isSuggestion);
  if (suggestions.length === 0) return null;

  return (
    <div className="p-4.5 rounded-xl bg-warning/10 border border-warning/20 animate-in fade-in slide-in-from-top-2 duration-400">
      <p className="text-[10px] font-black uppercase tracking-wider text-warning mb-2">
        Correto! Uma dica para soar mais natural
      </p>
      <TranslationCorrectionList corrections={suggestions} />
    </div>
  );
}
