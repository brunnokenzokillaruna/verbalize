'use client';

import { Check, Sparkles } from 'lucide-react';
import {
  getScenariosForLevel,
  scenarioThemeStatus,
  sortScenariosForLearner,
  type ScenarioThemeStatus,
} from '@/features/roleplay-chat/scenarios';
import type { PresetScenarioId, RoleplayScenarioId } from '@/features/roleplay-chat/types';
import type { ProficiencyLevel } from '@/types';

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
  selectedId,
  learnerTheme = null,
  onSelect,
  onCreateCustom,
}: {
  level: ProficiencyLevel;
  selectedId: RoleplayScenarioId | null;
  /** Learner's current curriculum theme (1–75), when known. */
  learnerTheme?: number | null;
  onSelect: (id: PresetScenarioId) => void;
  onCreateCustom: () => void;
}) {
  const scenarios = sortScenariosForLearner(getScenariosForLevel(level), learnerTheme);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {scenarios.map((scenario) => {
        const active = selectedId === scenario.id;
        const themeStatus = scenarioThemeStatus(scenario, learnerTheme);
        return (
          <button
            key={scenario.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(scenario.id as PresetScenarioId)}
            className="flex flex-col gap-1 rounded-xl text-left transition-colors active:translate-y-px cursor-pointer hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
        className="flex items-center gap-3 rounded-xl text-left transition-colors active:translate-y-px cursor-pointer hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
  );
}
