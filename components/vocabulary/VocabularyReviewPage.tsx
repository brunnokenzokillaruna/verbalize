'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Layers, Loader2, Timer } from 'lucide-react';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips } from '@/components/dashboard/useTucaTips';
import { VERB_LINES, VOCABULARY_DONE_LINES, VOCABULARY_DUE_LINES, VOCABULARY_EMPTY_LINES } from '@/lib/tucaFalas';
import { SCENES } from '@/lib/passportScenes';
import type { ReviewMode } from '@/hooks/useVocabReview';

type VocabularyReviewPageProps = {
  dueCount: number;
  reviewedTodayCount: number;
  /** How many words this round has. */
  sessionCount: number;
  contextLoading: boolean;
  onStartReview: (mode: ReviewMode) => void | Promise<void>;
  /** No words, verbs or expressions yet. */
  empty: boolean;
  verbCount: number;
  bestScore: number | null;
  drillLoading: boolean;
  drillError: string | null;
  onStartDrill: () => void;
};

const DUE_LINES = [...VOCABULARY_DUE_LINES, ...VERB_LINES];
const DONE_LINES = [...VOCABULARY_DONE_LINES, ...VERB_LINES];

const OTHER_MODES: { mode: ReviewMode; title: string; image: string }[] = [
  { mode: 'context', title: 'Frases', image: '/vocabulary/contexto.webp' },
  { mode: 'visual', title: 'Imagens', image: '/vocabulary/imagens.webp' },
];

/**
 * Left page: one main action, the round of the day (words, verbs and
 * expressions together), and a quiet row with the other ways to practise.
 * With nothing to review, the verb drill becomes the main button.
 */
export function VocabularyReviewPage({
  dueCount,
  reviewedTodayCount,
  sessionCount,
  contextLoading,
  onStartReview,
  empty,
  verbCount,
  bestScore,
  drillLoading,
  drillError,
  onStartDrill,
}: VocabularyReviewPageProps) {
  const [startingMode, setStartingMode] = useState<ReviewMode | null>(null);
  const canDrill = verbCount > 0;
  const tuca = useTucaTips(
    empty
      ? VOCABULARY_EMPTY_LINES
      : dueCount > 0
        ? canDrill ? DUE_LINES : VOCABULARY_DUE_LINES
        : canDrill ? DONE_LINES : VOCABULARY_DONE_LINES,
  );

  const busy = startingMode !== null || contextLoading || drillLoading;
  const isLoading = (mode: ReviewMode) => startingMode === mode || (mode === 'context' && contextLoading);

  async function handleStart(mode: ReviewMode) {
    setStartingMode(mode);
    try {
      await onStartReview(mode);
    } finally {
      setStartingMode(null);
    }
  }

  if (empty) {
    return (
      <section className="vb-left" aria-labelledby="review-heading">
        <div className="vb-scene">
          <TucaScene scene={SCENES.biblioteca} {...tuca} />
        </div>
        <div className="vb-today">
          <h2 id="review-heading" className="vb-title">
            Sua coleção começa na primeira lição
          </h2>
          <p className="vb-sub">As palavras, os verbos e as expressões que você aprender aparecem aqui.</p>
          <Link href="/dashboard" className="pp-cta vb-cta">
            Ir para a próxima lição
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="vb-left" aria-labelledby="review-heading">
      <div className="vb-scene">
        <TucaScene scene={SCENES.biblioteca} {...tuca} />
      </div>

      <div className="vb-today">
        <h2 id="review-heading" className="vb-title">
          {dueCount === 0
            ? 'Tudo em dia'
            : `${reviewedTodayCount > 0 ? 'Mais ' : ''}${sessionCount} ${sessionCount === 1 ? 'palavra' : 'palavras'} para hoje`}
        </h2>
        <p className="vb-sub">
          {dueCount === 0
            ? reviewedTodayCount > 0
              ? `Você revisou ${reviewedTodayCount} ${reviewedTodayCount === 1 ? 'palavra' : 'palavras'} hoje. As próximas aparecem aqui quando chegar a hora.`
              : 'Nenhuma palavra para revisar agora. As próximas aparecem aqui quando chegar a hora.'
            : [
                reviewedTodayCount > 0 && `Você já revisou ${reviewedTodayCount} hoje.`,
                dueCount > sessionCount ? `${dueCount} no total, um pouco por dia.` : 'Tudo cabe em uma rodada.',
              ].filter(Boolean).join(' ')}
        </p>

        {dueCount > 0 && (
          <>
            <button type="button" disabled={busy} onClick={() => void handleStart('flashcard')} className="pp-cta vb-cta">
              {isLoading('flashcard') ? (
                <Loader2 size={19} className="animate-spin" aria-hidden="true" />
              ) : (
                <Layers size={19} strokeWidth={2.4} aria-hidden="true" />
              )}
              Começar revisão
            </button>

            <h3 className="vb-modes-title">Outros treinos</h3>
            <div className="vb-modes">
              {OTHER_MODES.map(({ mode, title, image }) => (
                <PracticeButton
                  key={mode}
                  title={title}
                  image={image}
                  loading={isLoading(mode)}
                  disabled={busy}
                  onClick={() => void handleStart(mode)}
                />
              ))}
              {canDrill && (
                <PracticeButton
                  title="Conjugação"
                  image="/verbs/cronometro.webp"
                  loading={drillLoading}
                  disabled={busy}
                  onClick={onStartDrill}
                />
              )}
            </div>
          </>
        )}

        {dueCount === 0 && canDrill && (
          <>
            <div className="vb-record">
              <span className="vb-object">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/verbs/trofeu.webp" alt="" draggable={false} />
              </span>
              <span>
                {bestScore ? 'Seu recorde na conjugação' : 'Enquanto isso, treine seus verbos'}
                <b>{bestScore ? `${bestScore} pontos` : 'Quantos você acerta em um minuto?'}</b>
              </span>
            </div>
            <button type="button" onClick={onStartDrill} disabled={busy} className="pp-cta vb-cta">
              {drillLoading ? (
                <Loader2 size={19} className="animate-spin" aria-hidden="true" />
              ) : (
                <Timer size={20} strokeWidth={2.4} aria-hidden="true" />
              )}
              {drillLoading ? 'Preparando os verbos…' : 'Um minuto de conjugação'}
            </button>
          </>
        )}

        {drillError && (
          <p role="alert" className="bg-error-bg text-error mt-3 rounded-xl px-3.5 py-2 text-[14px] font-semibold">
            {drillError}
          </p>
        )}
      </div>
    </section>
  );
}

type PracticeButtonProps = {
  title: string;
  image: string;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
};

function PracticeButton({ title, image, loading, disabled, onClick }: PracticeButtonProps) {
  return (
    <button type="button" disabled={disabled} aria-busy={loading} onClick={onClick} className="vb-mode">
      <span className="vb-object">
        {loading ? (
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" draggable={false} />
        )}
      </span>
      <span className="vb-mode-title">{title}</span>
    </button>
  );
}
