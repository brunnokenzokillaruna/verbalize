'use client';

import { useRef, useEffect } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { useReviewSoundFeedback } from '@/hooks/useReviewSoundFeedback';
import { ReviewDesk } from '@/components/ui/ReviewDesk';
import type { ReviewTheme } from './reviewThemes';
import type { UserVocabularyDocument } from '@/types';
import type { ReviewResult } from './reviewTypes';
import { Confetti } from '@/components/ui/Confetti';
import { CountUp } from '@/components/ui/CountUp';

interface ReviewResultsScreenProps {
  theme: ReviewTheme;
  results: ReviewResult[];
  sessionItems: UserVocabularyDocument[];
  savingResults: boolean;
  correctLabel?: string;
  incorrectLabel?: string;
  hasMoreDue?: boolean;
  onFinish: () => void;
  onClose: () => void;
}

export function ReviewResultsScreen({
  theme,
  results,
  sessionItems,
  savingResults,
  correctLabel = 'Correto',
  incorrectLabel = 'Errado',
  hasMoreDue = false,
  onFinish,
  onClose,
}: ReviewResultsScreenProps) {
  const correctCount = results.filter((r) => r.correct).length;
  const pct = Math.round((correctCount / Math.max(results.length, 1)) * 100);
  const containerRef = useRef<HTMLDivElement>(null);
  const completionSoundPlayedRef = useRef(false);
  const { playSessionComplete } = useReviewSoundFeedback();

  const translationMap = Object.fromEntries(
    sessionItems.map((item) => [item.word, item.translation]),
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.querySelector<HTMLButtonElement>('.rv-footer button')?.focus();
  }, []);

  useEffect(() => {
    if (completionSoundPlayedRef.current) return;
    completionSoundPlayedRef.current = true;
    playSessionComplete(pct);
  }, [pct, playSessionComplete]);

  const missedCount = results.length - correctCount;

  return (
    <ReviewDesk
      ref={containerRef}
      label={theme.resultsTitle}
      strap={
        <div className="rv-strap-row">
          <button type="button" onClick={onClose} className="rv-close" aria-label="Fechar">
            <X size={22} strokeWidth={2.4} />
          </button>
          <p className="rv-strap-title">{theme.resultsTitle}</p>
          <span className="w-11" />
        </div>
      }
      footer={
        <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={onFinish} disabled={savingResults} className="rv-cta">
            {savingResults ? (
              <Loader2 size={20} className="animate-spin" aria-label="Salvando" />
            ) : hasMoreDue ? (
              'Salvar e continuar'
            ) : (
              'Concluir'
            )}
          </button>
        </div>
      }
    >
      {pct >= 80 && <Confetti count={pct === 100 ? 56 : 26} delay={600} />}
      <div className="flex shrink-0 items-center gap-4 px-6 pt-5 pb-4 sm:px-9">
        <Tuca
          size={116}
          expression={pct >= 50 ? 'animado' : 'piscadinha'}
          motion={pct >= 50 ? 'comemorar' : 'parado'}
          className="shrink-0"
        />
        <div className="min-w-0">
          <p className="rv-title">
            <CountUp value={correctCount} delay={250} /> de {results.length} na memória
          </p>
          <p className="rv-text">
            {missedCount === 0
              ? 'Todas elas demoram mais para voltar.'
              : missedCount === 1
                ? 'A que faltou volta mais cedo para você treinar.'
                : `As outras ${missedCount} voltam mais cedo para você treinar.`}
          </p>
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-8">
        {results.map((r, i) => {
          const translation = translationMap[r.word];
          return (
            <li
              key={`${r.word}-${i}`}
              className="animate-rise border-border flex min-h-14 items-center gap-3 border-b py-2.5 last:border-b-0"
              style={{ animationDelay: `${200 + Math.min(i, 12) * 40}ms` }}
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                  r.correct ? 'bg-success-bg text-success' : 'bg-error-bg text-error'
                }`}
                aria-hidden="true"
              >
                {r.correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-text-primary block text-[16px] font-bold">{r.word}</span>
                {translation && translation !== r.word && (
                  <span className="text-text-secondary block text-[14px]">{translation}</span>
                )}
              </span>
              <span className={`shrink-0 text-[14px] font-bold ${r.correct ? 'text-success' : 'text-error'}`}>
                {r.correct ? correctLabel : incorrectLabel}
              </span>
            </li>
          );
        })}
      </ul>
    </ReviewDesk>
  );
}
