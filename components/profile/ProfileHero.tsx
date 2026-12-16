import type { ReactNode } from 'react';
import { Flame, BookOpen, Mic, PenLine, MessageCircle } from 'lucide-react';
import { LanguageFlag } from '@/components/LanguageFlag';
import { getEffectiveStreak } from '@/lib/stats';
import {
  getCumulativeProductionBreakdown,
  getWeeklyProductionBreakdown,
} from '@/lib/productionStatsHelpers';
import type { UserDocument, SupportedLanguage } from '@/types';

type ProfileHeroProps = {
  profile: UserDocument;
  mistakeCount?: number;
};

export function ProfileHero({ profile, mistakeCount = 0 }: ProfileHeroProps) {
  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const streak = getEffectiveStreak(profile);
  const language = profile.currentTargetLanguage as SupportedLanguage;
  const weeklyProduction = getWeeklyProductionBreakdown(profile);
  const cumulative = getCumulativeProductionBreakdown(profile);
  const oralRate =
    cumulative.oralAttempts > 0
      ? Math.round((cumulative.oralAccepted / cumulative.oralAttempts) * 100)
      : null;
  const spontaneousRate =
    cumulative.oralSpontaneousAttempts > 0
      ? Math.round(
          (cumulative.oralSpontaneousAccepted / cumulative.oralSpontaneousAttempts) * 100,
        )
      : null;
  const showWeeklyBreakdown =
    weeklyProduction.oralEcho > 0 ||
    weeklyProduction.oralSpontaneous > 0 ||
    weeklyProduction.written > 0;
  const showCumulativeBreakdown =
    cumulative.oralAccepted > 0 ||
    cumulative.writtenAccepted > 0 ||
    cumulative.oralSpontaneousAccepted > 0;

  return (
    <div
      className="rounded-2xl border border-border bg-surface p-5 animate-slide-up-spring"
    >
      <div className="flex items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
            boxShadow: '0 2px 0 var(--color-primary-dark)',
          }}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-text-primary truncate">
            {profile.name}
          </p>
          <p className="text-xs text-text-muted truncate">{profile.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <LanguageFlag language={language} size="sm" />
            {profile.profession && (
              <span className="text-[10px] font-bold text-text-secondary truncate">
                {profile.profession}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <InlineStat
          icon={<Flame size={13} />}
          value={streak}
          label={streak === 1 ? 'dia seguido' : 'dias seguidos'}
          accent="var(--color-warning)"
          bg="var(--color-warning-bg)"
        />
        <InlineStat
          icon={<BookOpen size={13} />}
          value={profile.totalLessonsCompleted}
          label={profile.totalLessonsCompleted === 1 ? 'lição' : 'lições'}
          accent="var(--color-primary)"
          bg="var(--color-primary-light)"
        />
        {mistakeCount > 0 && (
          <InlineStat
            icon={<span className="text-[11px] font-extrabold">!</span>}
            value={mistakeCount}
            label={mistakeCount === 1 ? 'erro' : 'erros'}
            accent="var(--color-error)"
            bg="var(--color-error-bg)"
          />
        )}
      </div>

      {(showWeeklyBreakdown || showCumulativeBreakdown) && (
        <div className="mt-4 flex flex-col gap-2">
          {showWeeklyBreakdown && (
            <div className="flex flex-wrap gap-2">
              <p className="w-full text-[10px] font-black uppercase tracking-widest text-text-muted">
                Produção esta semana
              </p>
              {weeklyProduction.oralEcho > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-error-bg text-error border border-[color-mix(in_srgb,var(--color-error)_25%,transparent)]">
                  <Mic size={12} />
                  {weeklyProduction.oralEcho} eco
                </span>
              )}
              {weeklyProduction.oralSpontaneous > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-verb-bg text-verb border border-[color-mix(in_srgb,var(--color-verb)_25%,transparent)]">
                  <MessageCircle size={12} />
                  {weeklyProduction.oralSpontaneous}{' '}
                  {weeklyProduction.oralSpontaneous === 1 ? 'espontânea' : 'espontâneas'}
                </span>
              )}
              {weeklyProduction.written > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-success-bg text-success border border-[color-mix(in_srgb,var(--color-success)_25%,transparent)]">
                  <PenLine size={12} />
                  {weeklyProduction.written}{' '}
                  {weeklyProduction.written === 1 ? 'escrita' : 'escritas'}
                </span>
              )}
            </div>
          )}
          {showCumulativeBreakdown && (
            <p className="text-xs text-text-muted leading-relaxed">
              {cumulative.oralAccepted > 0 && oralRate !== null && (
                <>
                  Oral: {cumulative.oralAccepted}/{cumulative.oralAttempts} aceitas (~{oralRate}
                  %).
                </>
              )}
              {cumulative.oralSpontaneousAccepted > 0 && spontaneousRate !== null && (
                <>
                  {' '}
                  Espontânea: {cumulative.oralSpontaneousAccepted}/
                  {cumulative.oralSpontaneousAttempts} (~{spontaneousRate}%).
                </>
              )}
              {cumulative.writtenAccepted > 0 && (
                <>
                  {' '}
                  Escrita: {cumulative.writtenAccepted}/{cumulative.writtenAttempts} aceitas.
                </>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function InlineStat({
  icon,
  value,
  label,
  accent,
  bg,
}: {
  icon: ReactNode;
  value: number;
  label: string;
  accent: string;
  bg: string;
}) {
  return (
    <div
      className="flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5 border border-border min-w-0"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: bg, color: accent }}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold leading-none text-text-primary">{value}</p>
        <p className="text-[10px] font-medium text-text-muted truncate mt-0.5">{label}</p>
      </div>
    </div>
  );
}
