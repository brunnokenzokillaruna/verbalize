'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Layers, Loader2, Shuffle, Timer } from 'lucide-react';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips } from '@/components/dashboard/useTucaTips';
import { VERB_LINES, VOCABULARY_DONE_LINES, VOCABULARY_DUE_LINES, VOCABULARY_EMPTY_LINES } from '@/lib/tucaFalas';
import { SRS_BAR_COLOR } from '@/components/vocabulary/SrsBar';
import { SCENES } from '@/lib/passportScenes';
import { isPassiveOnlyVocabulary } from '@/lib/vocabKnowledgeMode';
import type { ReviewMode } from '@/hooks/useVocabReview';
import type { UserVocabularyDocument } from '@/types';

type VocabularyReviewPageProps = {
  dueCount: number;
  reviewedTodayCount: number;
  /** The words of this round. */
  sessionPreview: UserVocabularyDocument[];
  contextLoading: boolean;
  mistakeCount: number;
  onStartReview: (mode: ReviewMode) => void | Promise<void>;
  onReshuffle: () => void;
  onOpenMistakes: () => void;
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

const OTHER_MODES: { mode: ReviewMode; title: string; description: string; object: string }[] = [
  { mode: 'context', title: 'Em frases', description: 'Complete frases do dia a dia', object: 'contexto' },
  { mode: 'visual', title: 'Com imagens', description: 'Ligue a palavra à imagem', object: 'imagens' },
];

/**
 * Left page: what to review today (words, verbs and expressions together), two
 * other ways to do it, and the one-minute verb drill. With nothing to review,
 * the drill becomes the main button.
 */
export function VocabularyReviewPage({
  dueCount,
  reviewedTodayCount,
  sessionPreview,
  contextLoading,
  mistakeCount,
  onStartReview,
  onReshuffle,
  onOpenMistakes,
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

  const sessionCount = sessionPreview.length;
  const remaining = Math.max(0, dueCount - sessionCount);
  const totalToday = dueCount + reviewedTodayCount;
  const pct = totalToday > 0 ? Math.round((reviewedTodayCount / totalToday) * 100) : 0;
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
            : `${dueCount} ${dueCount === 1 ? 'palavra para revisar' : 'palavras para revisar'}`}
        </h2>
        <p className="vb-sub">
          {dueCount === 0
            ? reviewedTodayCount > 0
              ? `Você revisou ${reviewedTodayCount} ${reviewedTodayCount === 1 ? 'palavra' : 'palavras'} hoje. As próximas aparecem aqui quando chegar a hora.`
              : 'Nenhuma palavra para revisar agora. As próximas aparecem aqui quando chegar a hora.'
            : remaining > 0
              ? `Esta rodada tem ${sessionCount}. As outras ${remaining} ficam para a próxima.`
              : 'Tudo cabe em uma rodada.'}
        </p>

        {dueCount > 0 && reviewedTodayCount > 0 && (
          <div className="vb-progress">
            <div
              className="vb-progress-track"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Revisão de hoje"
            >
              <span style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
            <span className="tabular-nums">
              {reviewedTodayCount} de {totalToday} feitas
            </span>
          </div>
        )}

        {dueCount > 0 && (
          <>
            <div className="vb-round">
              <ul aria-label="Palavras desta rodada">
                {sessionPreview.map((item) => {
                  const level = Math.min(Math.max(item.srsLevel ?? 0, 0), 5);
                  return (
                    <li
                      key={item.id}
                      title={isPassiveOnlyVocabulary(item) ? 'Você ainda não usou esta palavra numa resposta' : undefined}
                    >
                      <span style={{ backgroundColor: SRS_BAR_COLOR[level] }} aria-hidden="true" />
                      {item.word}
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={onReshuffle} disabled={busy} className="vb-shuffle" aria-label="Trocar palavras" title="Trocar palavras">
                <Shuffle size={17} aria-hidden="true" />
              </button>
            </div>

            <button type="button" disabled={busy} onClick={() => void handleStart('flashcard')} className="pp-cta vb-cta">
              {isLoading('flashcard') ? (
                <Loader2 size={19} className="animate-spin" aria-hidden="true" />
              ) : (
                <Layers size={19} strokeWidth={2.4} aria-hidden="true" />
              )}
              Revisar com cartões
            </button>

            <div className="vb-modes">
              {OTHER_MODES.map(({ mode, title, description, object }) => (
                <button key={mode} type="button" disabled={busy} onClick={() => void handleStart(mode)} className="vb-mode">
                  <span className="vb-object">
                    {isLoading(mode) ? (
                      <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/vocabulary/${object}.webp`} alt="" draggable={false} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="vb-mode-title">{title}</span>
                    <span className="vb-mode-note">{description}</span>
                  </span>
                </button>
              ))}
              {canDrill && (
                <button type="button" disabled={busy} onClick={onStartDrill} className="vb-mode is-drill">
                  <span className="vb-object">
                    {drillLoading ? (
                      <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/verbs/cronometro.webp" alt="" draggable={false} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="vb-mode-title">Um minuto de conjugação</span>
                    <span className="vb-mode-note">
                      {drillLoading ? 'Preparando os verbos…' : bestScore ? `Seu recorde: ${bestScore} pontos` : 'Escolha a forma certa dos seus verbos'}
                    </span>
                  </span>
                </button>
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

        {mistakeCount > 0 && (
          <button type="button" onClick={onOpenMistakes} className="vb-mistakes">
            <span>
              {mistakeCount === 1 ? '1 erro de gramática para rever' : `${mistakeCount} erros de gramática para rever`}
              <span> no perfil</span>
            </span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
