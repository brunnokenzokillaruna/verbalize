'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  getLearnerScenarios,
  scenarioThemeStatus,
  sortScenariosForLearner,
  type ScenarioThemeStatus,
} from '@/features/roleplay-chat/scenarios';
import type { PresetScenarioId, RoleplayScenarioId } from '@/features/roleplay-chat/types';
import type { ProficiencyLevel, SupportedLanguage } from '@/types';

function ThemeBadge({ status, theme }: { status: ScenarioThemeStatus; theme: number }) {
  const label =
    status === 'studied' ? 'Já estudado' : status === 'current' ? 'Tema atual' : `Tema ${theme}`;
  const reached = status !== 'upcoming';
  return (
    <span
      className="inline-block rounded-md px-1.5 py-0.5 text-[12px] font-semibold leading-tight"
      style={{
        backgroundColor: reached ? 'var(--color-success-bg)' : 'var(--color-surface-raised)',
        color: reached ? 'var(--color-success)' : 'var(--color-text-muted)',
      }}
      title={
        reached
          ? 'Você já estudou o conteúdo desta cena nas lições.'
          : `O conteúdo desta cena é ensinado no Tema ${theme}.`
      }
    >
      {label}
    </span>
  );
}

/** Gap between scene cards in the phone carousel (gap-2). */
const CARD_GAP = 8;

const ARROW_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-primary transition-opacity cursor-pointer disabled:cursor-default disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

/** Distance from one scene card to the next in the phone carousel. */
function cardStep(track: HTMLElement | null): number {
  const card = track?.firstElementChild as HTMLElement | null;
  return card ? card.offsetWidth + CARD_GAP : 0;
}

function cardStyle(active: boolean, dashed = false) {
  return {
    backgroundColor: active ? 'var(--color-primary-light)' : 'var(--color-surface)',
    border: active
      ? '2px solid var(--color-primary)'
      : `1px ${dashed ? 'dashed' : 'solid'} var(--color-border${dashed ? '-strong' : ''})`,
    padding: active ? 'calc(0.875rem - 1px) calc(1rem - 1px)' : '0.875rem 1rem',
  };
}

export function ScenarioPicker({
  level,
  language,
  selectedId,
  learnerTheme = null,
  onSelect,
  onCreateCustom,
}: {
  level: ProficiencyLevel;
  language: SupportedLanguage;
  selectedId: RoleplayScenarioId | null;
  /** Learner's current curriculum theme, when known. */
  learnerTheme?: number | null;
  onSelect: (id: PresetScenarioId) => void;
  onCreateCustom: () => void;
}) {
  const scenarios = sortScenariosForLearner(getLearnerScenarios(level, language), learnerTheme);
  const total = scenarios.length + 1;
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  // Phones: the scenes sit side by side and scroll sideways, like a carousel.
  const onScroll = useCallback(() => {
    const track = trackRef.current;
    const step = cardStep(track);
    if (!track || !step) return;
    setCurrent(Math.min(total - 1, Math.round(track.scrollLeft / step)));
  }, [total]);
  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(total - 1, index));
    trackRef.current?.scrollTo({ left: clamped * cardStep(trackRef.current), behavior: 'smooth' });
  };

  // A new level brings a new list: start again from the first scene.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    setCurrent(0);
  }, [level]);

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 items-stretch gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0"
        role="group"
        aria-roledescription="carrossel"
        aria-label="Cenas"
      >
        {scenarios.map((scenario) => {
          const active = selectedId === scenario.id;
          const themeStatus = scenarioThemeStatus(scenario, learnerTheme);
          return (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(scenario.id as PresetScenarioId)}
              className="flex w-[82%] shrink-0 snap-start flex-col gap-1 rounded-xl text-left sm:w-auto transition-colors active:translate-y-px cursor-pointer hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              style={cardStyle(active)}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-[15px] font-bold leading-snug text-text-primary">{scenario.titlePt}</span>
                {active && (
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-cover)' }}
                    aria-hidden
                  >
                    <Check size={13} />
                  </span>
                )}
              </span>
              <span className="text-[13px] leading-snug text-text-secondary">{scenario.descriptionPt}</span>
              <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-text-muted">
                <span>
                  Você: {scenario.userRolePt} · fala com: {scenario.characterRolePt}
                </span>
                {themeStatus && scenario.curriculumTheme != null && (
                  <ThemeBadge status={themeStatus} theme={scenario.curriculumTheme} />
                )}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={selectedId === 'custom'}
          onClick={onCreateCustom}
          className="flex w-[82%] shrink-0 snap-start items-center gap-3 rounded-xl text-left sm:w-auto transition-colors active:translate-y-px cursor-pointer hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          style={cardStyle(selectedId === 'custom', true)}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
            aria-hidden
          >
            <Sparkles size={16} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold leading-snug text-text-primary">Criar a minha cena</span>
            <span className="block text-[13px] leading-snug text-text-secondary">
              Descreva a situação e escolha os papéis.
            </span>
          </span>
        </button>
      </div>

      {/* Phones: arrows and the position in the carousel. */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          aria-label="Cena anterior"
          className={ARROW_CLASS}
        >
          <ChevronLeft size={18} strokeWidth={2.5} aria-hidden />
        </button>
        <span className="text-[12px] font-semibold text-text-muted" aria-live="polite">
          Cena {current + 1} de {total}
        </span>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={current >= total - 1}
          aria-label="Próxima cena"
          className={ARROW_CLASS}
        >
          <ChevronRight size={18} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
    </div>
  );
}
