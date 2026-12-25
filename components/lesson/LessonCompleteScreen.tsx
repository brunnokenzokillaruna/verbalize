'use client';

import React from 'react';
import { Tuca } from '@/components/mascot/Tuca';
import { ProductionWeekStat } from '@/components/lesson/ProductionWeekStat';
import type { WeeklyProductionBreakdown } from '@/lib/productionStatsHelpers';
import { LESSON_CTA_PAINT, LESSON_PRIMARY_BUTTON } from '@/components/lesson/LessonBottomBar';
import { POSTAGE_STAMP_CSS, PostageStamp } from '@/components/dashboard/PostageStamp';
import { Confetti } from '@/components/ui/Confetti';
import { useCountUp } from '@/hooks/useCountUp';
import { lessonResultLine } from '@/lib/tucaFalas';
import type { LessonTag } from '@/types';

interface LessonCompleteScreenProps {
  totalExercises: number;
  correctExercises: number;
  newVocabulary: string[];
  newExpressions?: string[];
  weeklyProduction?: WeeklyProductionBreakdown;
  /** The lesson's tag and id: the passport stamp it earns lands on this screen. */
  lessonTag?: LessonTag;
  lessonId?: string;
  /** Number printed on the stamp: position of the lesson in its passport page. */
  lessonNumber?: number;
  onExit: () => void;
}

export function LessonCompleteScreen({
  totalExercises,
  correctExercises,
  newVocabulary,
  newExpressions = [],
  weeklyProduction,
  lessonTag,
  lessonId,
  lessonNumber = 1,
  onExit,
}: LessonCompleteScreenProps) {
  const pct = totalExercises > 0 ? Math.min(Math.round((correctExercises / totalExercises) * 100), 100) : 100;
  const isPerfect = pct === 100;
  // The score counts up and the bar fills with it, after Tuca lands.
  const shownPct = useCountUp(pct, { duration: 1100, delay: 350 });

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden px-5 py-10">
      <style dangerouslySetInnerHTML={{ __html: POSTAGE_STAMP_CSS }} />
      {pct >= 80 && <Confetti count={isPerfect ? 64 : 28} delay={isPerfect ? 1300 : 1400} />}

      {/* Tuca comemora ao lado do selo da lição, que recebe o carimbo */}
      <div className="flex items-end gap-3">
        <div className="animate-scale-in">
          <Tuca
            size={158}
            expression={pct >= 80 ? 'animado' : 'feliz'}
            motion={pct >= 60 ? 'comemorar' : 'acenar'}
            accessory={lessonTag === 'MISS' ? 'capelo' : 'auto'}
          />
        </div>
        {lessonTag && (
          <div className="animate-rise mb-5 [--stamp-w:112px]" aria-hidden="true">
            <PostageStamp tag={lessonTag} status="completed" lessonNumber={lessonNumber} seed={lessonId ?? lessonTag} justStamped />
          </div>
        )}
      </div>

      <div className="animate-slide-up delay-75 text-center">
        <h1 className="font-display text-text-primary text-[32px] leading-tight font-bold tracking-tight text-balance">
          {isPerfect ? 'Você acertou tudo!' : 'Lição concluída!'}
        </h1>
        <p className="text-text-secondary mt-2 text-[17px]">
          {Math.min(correctExercises, totalExercises)} de {totalExercises} exercícios certos,{' '}
          <span className="text-text-primary font-bold">
            <span aria-hidden="true" className="tabular-nums">{shownPct}%</span>
            <span className="sr-only">{pct}%</span>
          </span>{' '}
          de acerto
        </p>
      </div>

      <div className="animate-slide-up bg-surface-raised h-3 w-full max-w-sm overflow-hidden rounded-full delay-150">
        <div
          className={`h-full origin-left rounded-full ${isPerfect ? 'bg-highlight' : 'bg-primary'} ${shownPct === pct && pct > 0 ? 'vz-shine' : ''}`}
          style={{ width: `${shownPct}%` }}
        />
      </div>

      <p className="text-text-primary animate-slide-up max-w-sm text-center text-[16px] font-semibold text-balance">
        {lessonResultLine(pct)}
      </p>

      {weeklyProduction && <ProductionWeekStat breakdown={weeklyProduction} />}

      <NewItems items={newVocabulary} one="palavra nova" many="palavras novas" />
      <NewItems items={newExpressions} one="expressão nova" many="expressões novas" />

      <div className="animate-slide-up w-full max-w-sm delay-300">
        <button type="button" onClick={onExit} className={`${LESSON_PRIMARY_BUTTON} ${LESSON_CTA_PAINT}`}>
          Voltar ao passaporte
        </button>
      </div>
    </div>
  );
}

function NewItems({ items, one, many }: { items: string[]; one: string; many: string }) {
  if (items.length === 0) return null;
  return (
    <section className="animate-slide-up border-border bg-surface w-full max-w-sm rounded-2xl border p-4 delay-225">
      <h2 className="text-text-primary text-[16px] font-bold">
        {items.length} {items.length === 1 ? one : many}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((w, i) => (
          <li
            key={w}
            className="animate-pop bg-vocab-bg text-vocab rounded-lg px-3 py-1.5 text-[15px] font-bold"
            style={{ animationDelay: `${900 + i * 70}ms` }}
          >
            {w}
          </li>
        ))}
      </ul>
    </section>
  );
}
