import { Loader2, Timer, Trophy } from 'lucide-react';

type VerbSprintCardProps = {
  verbCount: number;
  bestScore: number | null;
  loading: boolean;
  onStart: () => void;
};

/** The practice entry point: a 60-second multiple-choice sprint with the learner's verbs. */
export function VerbSprintCard({ verbCount, bestScore, loading, onStart }: VerbSprintCardProps) {
  const hasRecord = bestScore !== null && bestScore > 0;

  return (
    <section
      aria-labelledby="sprint-heading"
      className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5 animate-slide-up-spring"
    >
      <div className="flex items-start gap-3.5">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{
            color: 'var(--color-on-cover)',
            background: 'linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%)',
          }}
          aria-hidden
        >
          <Timer size={20} strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="sprint-heading" className="font-display text-[19px] sm:text-xl font-bold leading-tight tracking-tight text-text-primary">
            Sprint de conjugação
          </h2>
          <p className="mt-1 text-[13px] sm:text-sm leading-snug text-text-secondary">
            60 segundos de múltipla escolha com {verbCount === 1 ? 'o seu verbo' : `os seus ${verbCount} verbos`}.
            Acertos seguidos valem mais.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onStart}
          disabled={loading}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-bold transition-transform active:translate-y-0.5 disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          style={{
            color: 'var(--color-on-cover)',
            background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
            boxShadow: loading ? 'none' : '0 3px 0 var(--color-primary-dark)',
          }}
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Preparando…
            </>
          ) : (
            'Começar sprint'
          )}
        </button>

        <div className="shrink-0 text-right" aria-live="polite">
          <p className="text-[11px] font-semibold text-text-muted">Seu recorde</p>
          {hasRecord ? (
            <p className="flex items-center justify-end gap-1 font-display text-xl font-bold leading-tight tabular-nums text-text-primary">
              <Trophy size={15} style={{ color: 'var(--color-verb)' }} aria-hidden />
              {bestScore}
              <span className="text-xs font-semibold text-text-muted">pts</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-text-secondary">ainda nenhum</p>
          )}
        </div>
      </div>
    </section>
  );
}
