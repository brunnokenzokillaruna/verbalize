import { Flame, ArrowLeftRight } from 'lucide-react';
import type { UserDocument } from '@/types';
import { getEffectiveStreak } from '@/lib/stats';

export interface LangLabel {
  name: string;
  flag: string;
  countryCode: string;
}

interface StatsRowProps {
  profile: UserDocument;
  lang: LangLabel;
  theme: string;
  onShowLangSheet: () => void;
}

export function StatsRow({ profile, lang, theme, onShowLangSheet }: StatsRowProps) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-4 md:gap-4">
      {/* Streak card */}
      <div
        className="card-lift relative overflow-hidden rounded-2xl p-5 animate-slide-up-spring delay-75 flex flex-col"
        style={{
          background: theme === 'dark'
            ? 'linear-gradient(135deg, var(--color-vocab-bg) 0%, var(--color-vocab-bg) 100%)'
            : 'linear-gradient(135deg, var(--color-vocab-bg) 0%, var(--color-warning-border) 100%)',
          border: '1px solid',
          borderColor: theme === 'dark' ? 'color-mix(in srgb, var(--color-highlight) 20%, transparent)' : 'color-mix(in srgb, var(--color-vocab) 20%, transparent)',
        }}
      >
        {/* Decorative orbs */}
        <div
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, var(--color-highlight) 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -left-4 bottom-0 h-16 w-16 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, var(--color-vocab) 0%, transparent 70%)' }}
        />

        {/* Top row: label + flame */}
        <div className="relative flex items-center justify-between mb-3">
          <span
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: theme === 'dark' ? 'color-mix(in srgb, var(--color-highlight) 55%, transparent)' : 'var(--color-warning)' }}
          >
            Sequência
          </span>
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl animate-glow-amber shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--color-highlight), var(--color-vocab))',
              boxShadow: '0 4px 12px color-mix(in srgb, var(--color-vocab) 40%, transparent)',
            }}
          >
            <Flame size={16} color="var(--color-light)" />
          </div>
        </div>

        {/* Big number */}
        {(() => {
          const currentStreak = getEffectiveStreak(profile);

          return (
            <>
              <p
                className="relative text-4xl font-bold leading-none tabular-nums"
                style={{ color: theme === 'dark' ? 'var(--color-highlight)' : 'var(--color-warning)' }}
              >
                {currentStreak}
              </p>
              <p
                className="relative text-xs mt-0.5 font-medium"
                style={{ color: theme === 'dark' ? 'color-mix(in srgb, var(--color-highlight) 65%, transparent)' : 'var(--color-warning)' }}
              >
                {currentStreak === 1 ? 'dia seguido' : 'dias seguidos'}
              </p>

              {/* Weekly progress dots */}
              <div className="relative flex gap-1 mt-4">
                {Array.from({ length: 7 }).map((_, i) => {
                  const filled = currentStreak === 0 ? 0
                    : currentStreak % 7 === 0 ? 7
                    : currentStreak % 7;
                  const isActive = i < filled;
                  return (
                    <div
                      key={i}
                      className="h-1.5 flex-1 rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: isActive
                          ? (theme === 'dark' ? 'var(--color-highlight)' : 'var(--color-vocab)')
                          : (theme === 'dark' ? 'color-mix(in srgb, var(--color-highlight) 15%, transparent)' : 'color-mix(in srgb, var(--color-vocab) 20%, transparent)'),
                        boxShadow: isActive ? '0 0 4px color-mix(in srgb, var(--color-vocab) 50%, transparent)' : 'none',
                      }}
                    />
                  );
                })}
              </div>
            </>
          );
        })()}
      </div>

      {/* Language card */}
      <div
        className="card-lift flex flex-col justify-between rounded-2xl p-5 animate-slide-up-spring delay-150"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://flagcdn.com/w40/${lang.countryCode}.png`}
            alt={lang.name}
            className="h-7 w-auto object-contain rounded-sm"
          />
          <button
            type="button"
            onClick={onShowLangSheet}
            className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
            }}
          >
            <ArrowLeftRight size={11} />
            Trocar
          </button>
        </div>
        <div className="mt-2">
          <p className="font-semibold text-sm leading-none" style={{ color: 'var(--color-text-primary)' }}>
            {lang.name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            Idioma atual
          </p>
        </div>
      </div>
    </div>
  );
}
