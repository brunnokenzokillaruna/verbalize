'use client';

import { useState, type ReactNode } from 'react';
import { Brain, ChevronRight, ImageIcon, Layers, Loader2, Shuffle } from 'lucide-react';
import { isPassiveOnlyVocabulary } from '@/lib/vocabKnowledgeMode';
import { SRS_BAR_COLOR } from '@/components/vocabulary/SrsBar';
import type { ReviewMode } from '@/hooks/useVocabReview';
import type { UserVocabularyDocument } from '@/types';

type VocabularyReviewHubProps = {
  dueCount: number;
  reviewedTodayCount: number;
  sessionPreview: UserVocabularyDocument[];
  contextLoading: boolean;
  onStartReview: (mode: ReviewMode) => void;
  onReshuffle: () => void;
};

type OtherMode = {
  mode: ReviewMode;
  title: string;
  description: string;
  estimate: string;
  icon: ReactNode;
};

const OTHER_MODES: OtherMode[] = [
  {
    mode: 'context',
    title: 'Em contexto',
    description: 'Complete frases do dia a dia.',
    estimate: '~5 min',
    icon: <Brain size={18} aria-hidden />,
  },
  {
    mode: 'visual',
    title: 'Com imagens',
    description: 'Ligue cada palavra à sua imagem.',
    estimate: '~4 min',
    icon: <ImageIcon size={18} aria-hidden />,
  },
];

/**
 * Today's review: how much is due, the words in this round, one main way to
 * start (flashcards) and the two other modes as secondary choices.
 */
export function VocabularyReviewHub({
  dueCount,
  reviewedTodayCount,
  sessionPreview,
  contextLoading,
  onStartReview,
  onReshuffle,
}: VocabularyReviewHubProps) {
  const [startingMode, setStartingMode] = useState<ReviewMode | null>(null);

  const sessionCount = sessionPreview.length;
  const remainingAfterSession = Math.max(0, dueCount - sessionCount);
  const totalToday = dueCount + reviewedTodayCount;
  const pct = totalToday > 0 ? Math.round((reviewedTodayCount / totalToday) * 100) : 0;
  const busy = startingMode !== null || contextLoading;

  async function handleStart(mode: ReviewMode) {
    setStartingMode(mode);
    try {
      await onStartReview(mode);
    } finally {
      setStartingMode(null);
    }
  }

  const isLoading = (mode: ReviewMode) => startingMode === mode || (mode === 'context' && contextLoading);

  return (
    <section
      aria-labelledby="review-heading"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-4 sm:p-6 animate-slide-up-spring"
    >
      <div>
        <p className="text-[13px] font-semibold text-text-muted">Revisão de hoje</p>
        <h2 id="review-heading" className="mt-0.5 font-display text-[26px] sm:text-[28px] font-bold leading-tight tracking-tight text-text-primary">
          {dueCount} {dueCount === 1 ? 'palavra para revisar' : 'palavras para revisar'}
        </h2>
        <p className="mt-1 text-[15px] leading-snug text-text-secondary">
          {remainingAfterSession > 0
            ? `Esta rodada tem ${sessionCount}, as mais atrasadas primeiro. As outras ${remainingAfterSession} ficam para a próxima.`
            : sessionCount === 1
              ? 'Tudo cabe numa rodada.'
              : `Todas as ${sessionCount} cabem numa rodada.`}
        </p>

        {reviewedTodayCount > 0 && (
          <div className="mt-3 flex items-center gap-3">
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-surface-raised"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Revisão de hoje"
            >
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: 'var(--color-success)' }} />
            </div>
            <span className="shrink-0 text-[13px] font-semibold text-text-secondary tabular-nums">
              {reviewedTodayCount} de {totalToday} feitas
            </span>
          </div>
        )}
      </div>

      {/* The words in this round */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[13px] font-semibold text-text-muted">Nesta rodada</h3>
          <button
            type="button"
            onClick={onReshuffle}
            disabled={busy}
            className="-mr-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold text-text-secondary hover:text-text-primary cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Shuffle size={14} aria-hidden />
            Trocar palavras
          </button>
        </div>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {sessionPreview.map((item) => {
            const level = Math.min(Math.max(item.srsLevel ?? 0, 0), 5);
            const passiveOnly = isPassiveOnlyVocabulary(item);
            return (
              <li
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-2.5 py-1.5 text-sm font-medium text-text-primary"
                title={passiveOnly ? 'Você ainda não usou esta palavra numa resposta' : undefined}
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: SRS_BAR_COLOR[level] }} aria-hidden />
                {item.word}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Main way to review */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleStart('flashcard')}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-bold transition-transform active:translate-y-0.5 cursor-pointer disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          style={{
            color: 'var(--color-on-cover)',
            background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
            boxShadow: busy ? 'none' : '0 3px 0 var(--color-primary-dark)',
          }}
        >
          {isLoading('flashcard') ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Layers size={18} aria-hidden />}
          Revisar com cartões
          <span className="font-semibold opacity-75">· ~3 min</span>
        </button>

        <p className="text-[13px] font-semibold text-text-muted">Ou revise de outro jeito</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {OTHER_MODES.map((option) => (
            <button
              key={option.mode}
              type="button"
              disabled={busy}
              onClick={() => handleStart(option.mode)}
              className="flex items-center gap-3 rounded-xl border border-border bg-bg px-3.5 py-3 text-left transition-colors hover:border-border-strong active:translate-y-px cursor-pointer disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
              >
                {isLoading(option.mode) ? <Loader2 size={18} className="animate-spin" aria-hidden /> : option.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="text-[15px] font-bold text-text-primary">{option.title}</span>
                  <span className="text-[12px] font-medium text-text-muted">{option.estimate}</span>
                </span>
                <span className="block text-[13px] leading-snug text-text-secondary">{option.description}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
