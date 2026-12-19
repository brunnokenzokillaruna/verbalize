import type { ReactNode } from 'react';
import { MessageCircle, Mic, PenLine } from 'lucide-react';
import {
  getCumulativeProductionBreakdown,
  getWeeklyProductionBreakdown,
} from '@/lib/productionStatsHelpers';
import { CollapsibleSection } from '@/components/ui/CollapsibleSection';
import type { UserDocument } from '@/types';

type Row = {
  key: string;
  icon: ReactNode;
  title: string;
  hint: string;
  accepted: number;
  attempts: number;
  week: number;
  color: string;
};

/** Speaking and writing practice: acceptance rate per kind, plus this week's count. */
export function ProductionStats({ profile }: { profile: UserDocument }) {
  const total = getCumulativeProductionBreakdown(profile);
  const week = getWeeklyProductionBreakdown(profile);

  const rows: Row[] = [
    {
      key: 'echo',
      icon: <Mic size={15} />,
      title: 'Fala guiada',
      hint: 'Repetir frases em voz alta',
      accepted: Math.max(0, total.oralAccepted - total.oralSpontaneousAccepted),
      attempts: Math.max(0, total.oralAttempts - total.oralSpontaneousAttempts),
      week: week.oralEcho,
      color: 'var(--color-vocab)',
    },
    {
      key: 'spontaneous',
      icon: <MessageCircle size={15} />,
      title: 'Fala espontânea',
      hint: 'Responder com suas palavras',
      accepted: total.oralSpontaneousAccepted,
      attempts: total.oralSpontaneousAttempts,
      week: week.oralSpontaneous,
      color: 'var(--color-verb)',
    },
    {
      key: 'written',
      icon: <PenLine size={15} />,
      title: 'Escrita',
      hint: 'Escrever frases livres',
      accepted: total.writtenAccepted,
      attempts: total.writtenAttempts,
      week: week.written,
      color: 'var(--color-success)',
    },
  ];

  const hasAny = rows.some((r) => r.attempts > 0);

  const totalAccepted = rows.reduce((sum, r) => sum + r.accepted, 0);
  const totalAttempts = rows.reduce((sum, r) => sum + r.attempts, 0);
  const summary =
    totalAttempts === 0
      ? 'Nenhuma frase ainda'
      : `${totalAccepted} de ${totalAttempts} frases aceitas${week.total > 0 ? ` · ${week.total} esta semana` : ''}`;

  return (
    <CollapsibleSection
      title="Sua produção"
      description={
        week.total > 0
          ? `Frases aceitas quando você fala ou escreve nas lições. Esta semana: ${week.total}.`
          : 'Frases aceitas quando você fala ou escreve nas lições.'
      }
      summary={summary}
    >
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      {!hasAny ? (
        <p className="text-sm text-text-secondary">
          Quando você falar ou escrever nas lições, sua taxa de acerto aparece aqui.
        </p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {rows.map((r) => {
            const pct = r.attempts > 0 ? Math.round((r.accepted / r.attempts) * 100) : null;
            return (
              <li key={r.key} className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ color: r.color, backgroundColor: `color-mix(in srgb, ${r.color} 13%, transparent)` }}
                  aria-hidden="true"
                >
                  {r.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="min-w-0 truncate">
                      <span className="text-sm font-bold text-text-primary">{r.title}</span>
                      <span className="ml-1.5 hidden sm:inline text-xs text-text-muted">{r.hint}</span>
                    </p>
                    <p className="shrink-0 text-sm font-bold tabular-nums" style={{ color: pct === null ? 'var(--color-text-muted)' : r.color }}>
                      {pct === null ? '—' : `${pct}%`}
                    </p>
                  </div>
                  <div
                    className="mt-1.5 h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--color-surface-raised)' }}
                    role="progressbar"
                    aria-label={`${r.title}: taxa de acerto`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct ?? 0}
                  >
                    <div className="h-full rounded-full" style={{ width: `${pct ?? 0}%`, backgroundColor: r.color }} />
                  </div>
                  <p className="mt-1 text-xs text-text-muted tabular-nums">
                    {r.attempts > 0 ? `${r.accepted} de ${r.attempts} aceitas` : 'Nenhuma tentativa ainda'}
                    {r.week > 0 && ` · ${r.week} esta semana`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      </div>
    </CollapsibleSection>
  );
}
