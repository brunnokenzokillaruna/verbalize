'use client';

import React from 'react';
import { Tuca } from '@/components/mascot/Tuca';
import { ProductionWeekStat } from '@/components/lesson/ProductionWeekStat';
import type { WeeklyProductionBreakdown } from '@/lib/productionStatsHelpers';
import { BridgeIcon } from '@/components/lesson/grammar-bridge/BridgeIcon';
import { LessonStamp } from '@/components/dashboard/LessonStamp';
import { Confetti } from '@/components/ui/Confetti';
import { useCountUp } from '@/hooks/useCountUp';
import type { LessonTag } from '@/types';

interface LessonCompleteScreenProps {
  totalExercises: number;
  correctExercises: number;
  newVocabulary: string[];
  weeklyProduction?: WeeklyProductionBreakdown;
  /** The lesson's tag and id: the passport stamp it earns lands on this screen. */
  lessonTag?: LessonTag;
  lessonId?: string;
  onExit: () => void;
}

export function LessonCompleteScreen({
  totalExercises,
  correctExercises,
  newVocabulary,
  weeklyProduction,
  lessonTag,
  lessonId,
  onExit,
}: LessonCompleteScreenProps) {
  const pct = totalExercises > 0 ? Math.min(Math.round((correctExercises / totalExercises) * 100), 100) : 100;
  const isPerfect = pct === 100;
  // The score counts up and the bar fills with it, after Tuca lands.
  const shownPct = useCountUp(pct, { duration: 1100, delay: 350 });

  return (
    <div
      className="relative flex min-h-dvh flex-col items-center justify-center gap-7 px-5 py-12 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Background glow orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 rounded-full blur-3xl opacity-30"
          style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--color-primary) 40%, transparent) 0%, transparent 70%)' }}
        />
        {isPerfect && (
          <div
            className="absolute bottom-1/4 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--color-vocab) 50%, transparent) 0%, transparent 70%)' }}
          />
        )}
      </div>

      {pct >= 80 && <Confetti count={isPerfect ? 64 : 28} delay={isPerfect ? 1300 : 1400} />}

      {/* Tuca comemora: pula quando foi bem, sorri quando ainda dá para melhorar */}
      <div className="relative animate-scale-in">
        <Tuca
          size={168}
          expression={pct >= 80 ? 'animado' : 'feliz'}
          motion={pct >= 60 ? 'comemorar' : 'acenar'}
          accessory={lessonTag === 'MISS' ? 'capelo' : 'auto'}
        />
        {isPerfect && (
          <span className="absolute top-0 -right-3 text-2xl animate-bounce" aria-hidden>⭐</span>
        )}
        {lessonTag && (
          <span
            className="absolute -bottom-2 -left-14 animate-stamp-slam"
            style={{ animationDelay: '700ms' }}
            aria-hidden="true"
          >
            <span className="vz-stamp-ink inline-flex rounded-full" style={{ color: 'color-mix(in srgb, var(--color-primary) 45%, transparent)' }}>
              <LessonStamp tag={lessonTag} status="completed" size={72} seed={lessonId ?? String(lessonTag)} />
            </span>
          </span>
        )}
      </div>

      {/* Score */}
      <div className="text-center animate-slide-up delay-75">
        <h1 className="font-serif text-3xl font-black italic tracking-tight text-[var(--color-text-primary)]">
          {isPerfect ? 'Desempenho Perfeito!' : 'Lição Concluída!'}
        </h1>
        
        <div className="mt-3.5 flex items-baseline justify-center gap-1.5">
          <span
            className="font-serif text-5xl font-black italic"
            style={{ color: isPerfect ? 'var(--color-vocab)' : 'var(--color-primary)' }}
          >
            <span aria-hidden="true" className="tabular-nums">{shownPct}%</span>
            <span className="sr-only">{pct}%</span>
          </span>
          <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-text-muted)]">de acerto</span>
        </div>
        
        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          {Math.min(correctExercises, totalExercises)} de {totalExercises} exercícios corretos
        </p>

        {pct >= 80 && (
          <div
            className="mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest border animate-slide-up"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-success) 6%, transparent)',
              color: 'var(--color-success)',
              borderColor: 'color-mix(in srgb, var(--color-success) 20%, transparent)',
              borderBottomWidth: '3px',
              borderBottomColor: 'var(--color-success)',
              animationDelay: '1500ms',
              animationFillMode: 'both'
            }}
          >
            <BridgeIcon kind="brilho" size="xs" />
            Isento de revisão por excelência
          </div>
        )}
      </div>

      {/* Score bar */}
      <div className="w-full max-w-xs animate-slide-up delay-150 rounded-full border border-[var(--color-border)] p-[3px] bg-[var(--color-surface-raised)] shadow-[inset_0_1px_3px_color-mix(in_srgb,var(--color-shadow)_5%,transparent)]">
        <div className="h-3 w-full rounded-full overflow-hidden bg-text-primary/5">
          <div
            className={`h-full rounded-full ${shownPct === pct && pct > 0 ? 'vz-shine' : ''}`}
            style={{
              width: `${shownPct}%`,
              background: isPerfect
                ? 'linear-gradient(90deg, var(--color-highlight), var(--color-highlight))'
                : 'linear-gradient(90deg, var(--color-primary), var(--color-primary-dark))',
            }}
          />
        </div>
      </div>

      {weeklyProduction && <ProductionWeekStat breakdown={weeklyProduction} />}

      {/* Learned words passport box */}
      {newVocabulary.length > 0 && (
        <div
          className="w-full max-w-sm rounded-2xl p-5 border border-[var(--color-border)] border-b-[4px] bg-[var(--color-surface)] shadow-md animate-slide-up delay-225"
        >
          <p className="mb-4 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] border-b border-[var(--color-border)]/50 pb-2 flex justify-between items-center">
            <span>Vocabulário Adquirido</span>
            <span className="bg-[var(--color-vocab-bg)] text-[var(--color-vocab)] px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider">{newVocabulary.length} palavras</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {newVocabulary.map((w, i) => (
              <span
                key={w}
                className="animate-pop rounded-xl px-3 py-1.5 text-sm font-bold border border-b-[2px] transition-transform hover:scale-105"
                style={{
                  animationDelay: `${900 + i * 70}ms`,
                  backgroundColor: 'var(--color-vocab-bg)',
                  borderColor: 'color-mix(in srgb, var(--color-vocab) 25%, transparent)',
                  borderBottomColor: 'var(--color-vocab)',
                  color: 'var(--color-vocab)',
                }}
              >
                {w}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="w-full max-w-sm animate-slide-up delay-300">
        <button
          type="button"
          onClick={onExit}
          className="cta-shimmer relative flex w-full items-center justify-center rounded-2xl py-4 text-base font-bold text-on-accent transition-all duration-100 active:translate-y-[2px] active:border-b-[2px] border border-b-[4px]"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-info) 100%)',
            borderBottomColor: 'color-mix(in srgb, var(--color-shadow) 35%, transparent)',
            boxShadow: '0 8px 24px color-mix(in srgb, var(--color-primary) 30%, transparent)',
          }}
        >
          Retornar ao Painel
        </button>
      </div>
    </div>
  );
}
