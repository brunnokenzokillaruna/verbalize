'use client';

import { Loader2, Timer } from 'lucide-react';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips, type TucaLine } from '@/components/dashboard/useTucaTips';
import { SCENES } from '@/lib/passportScenes';

type VerbSprintPageProps = {
  verbCount: number;
  bestScore: number | null;
  loading: boolean;
  error: string | null;
  onStart: () => void;
};

const TIPS: TucaLine[] = [
  { text: 'Verbo é igual bota: quanto mais usa, mais confortável fica.', expression: 'piscadinha' },
  { text: 'Um minuto só. Topa bater o seu recorde?', expression: 'animado' },
  { text: 'Toque em um verbo para ver e ouvir todas as formas.', expression: 'feliz' },
];
const EMPTY_TIPS: TucaLine[] = [
  { text: 'Já pode pesquisar qualquer verbo. Eu conjugo para você!', expression: 'animado' },
];

/** Left page: a 60-second sprint with the learner's verbs. */
export function VerbSprintPage({ verbCount, bestScore, loading, error, onStart }: VerbSprintPageProps) {
  const empty = verbCount === 0;
  const tuca = useTucaTips(empty ? EMPTY_TIPS : TIPS);

  return (
    <section className="vb-left" aria-labelledby="sprint-heading">
      <div className="vb-scene">
        <TucaScene scene={SCENES.oficina} {...tuca} />
      </div>
      <div className="vb-today">
        <h2 id="sprint-heading" className="vb-title">
          {empty ? 'Seus verbos aparecem aqui' : 'Um minuto de conjugação'}
        </h2>
        <p className="vb-sub">
          {empty
            ? 'Cada lição concluída traz verbos novos para a sua lista e para o treino.'
            : `Escolha a forma certa ${verbCount === 1 ? 'do seu verbo' : `dos seus ${verbCount} verbos`}. Acertos seguidos valem mais.`}
        </p>
        {!empty && (
          <>
            <div className="vb-record">
              <span className="vb-object">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/verbs/trofeu.webp" alt="" draggable={false} />
              </span>
              {bestScore ? (
                <span>
                  Seu recorde
                  <b>{bestScore} pontos</b>
                </span>
              ) : (
                <span>
                  Nenhum recorde ainda
                  <b>O primeiro é seu</b>
                </span>
              )}
            </div>
            {error && (
              <p role="alert" className="bg-error-bg text-error mt-3 rounded-xl px-3.5 py-2 text-[14px] font-semibold">
                {error}
              </p>
            )}
            <button type="button" onClick={onStart} disabled={loading} className="pp-cta vb-cta">
              {loading ? (
                <Loader2 size={19} className="animate-spin" aria-hidden="true" />
              ) : (
                <Timer size={20} strokeWidth={2.4} aria-hidden="true" />
              )}
              {loading ? 'Preparando os verbos…' : 'Começar'}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
