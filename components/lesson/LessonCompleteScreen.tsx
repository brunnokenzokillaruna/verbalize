'use client';

import { useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { ProductionWeekStat } from '@/components/lesson/ProductionWeekStat';
import type { WeeklyProductionBreakdown } from '@/lib/productionStatsHelpers';
import { LESSON_CTA_PAINT, LESSON_PRIMARY_BUTTON } from '@/components/lesson/LessonBottomBar';
import { POSTAGE_STAMP_CSS, PostageStamp, STAMP_PAINT } from '@/components/dashboard/PostageStamp';
import type { GrammarTopic } from '@/lib/grammarGuide/map';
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
  /** Pages of the grammar guide opened by this lesson. */
  grammarTopics?: GrammarTopic[];
  onOpenGrammar?: (topicId: string) => void;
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
  grammarTopics = [],
  onOpenGrammar,
  onExit,
}: LessonCompleteScreenProps) {
  const pct = totalExercises > 0 ? Math.min(Math.round((correctExercises / totalExercises) * 100), 100) : 100;
  const isPerfect = pct === 100;
  const stampRef = useRef<HTMLDivElement>(null);
  // The score counts up and the bar fills with it, after Tuca lands.
  const shownPct = useCountUp(pct, { duration: 1100, delay: 350 });

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden px-5 py-10">
      <style dangerouslySetInnerHTML={{ __html: POSTAGE_STAMP_CSS }} />
      {/* Thrown by the postmark, at the moment it hits the stamp */}
      {pct >= 80 && (
        <Confetti
          count={isPerfect ? 110 : 56}
          delay={840}
          from={lessonTag ? stampRef : undefined}
          accent={lessonTag && STAMP_PAINT[lessonTag]}
          grand={isPerfect}
        />
      )}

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
          <div ref={stampRef} className="animate-rise mb-5 [--stamp-w:112px]" aria-hidden="true">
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
        {onOpenGrammar &&
          grammarTopics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onOpenGrammar(topic.id)}
              className="border-border-strong bg-surface text-text-primary hover:border-primary focus-visible:ring-primary mt-3 flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="min-w-0">
                <span className="text-text-secondary block text-[14px] leading-snug">Aprofundar na gramática</span>
                <span className="block text-[16px] leading-snug font-bold">{topic.title}</span>
              </span>
              <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" className="shrink-0" />
            </button>
          ))}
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
