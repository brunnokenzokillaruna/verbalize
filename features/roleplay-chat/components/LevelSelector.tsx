'use client';

import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { ProficiencyLevel } from '@/types';

const LEVELS: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const LEVEL_THEME_PT: Record<ProficiencyLevel, string> = {
  A1: 'primeiras trocas',
  A2: 'rotina do dia a dia',
  B1: 'resolver problemas',
  B2: 'negociar e argumentar',
  C1: 'nuance profissional',
  C2: 'ambiguidade e persuasão',
};

/**
 * The scenes' level: a quiet line under the scene heading ("Nível A2 · do seu
 * progresso") that opens the six levels when the learner wants another one.
 */
export function LevelSelector({
  level,
  fromProfile,
  onChange,
}: {
  level: ProficiencyLevel;
  /** True while the level still matches the one inferred from the user's progress. */
  fromProfile: boolean;
  onChange: (next: ProficiencyLevel) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-snug text-text-secondary">
        <span>
          Nível <span className="font-bold text-text-primary">{level}</span> · {LEVEL_THEME_PT[level]}
          {fromProfile ? ', pelo seu progresso' : ''}
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="-mx-1 inline-flex min-h-[32px] items-center gap-1 rounded-lg px-1 font-semibold text-primary underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-text-primary"
        >
          {open ? 'Fechar' : 'Trocar nível'}
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      </div>

      {open && (
        <div className="flex flex-wrap gap-1.5 animate-fade-in" role="radiogroup" aria-label="Nível das cenas">
          {LEVELS.map((option) => {
            const active = option === level;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`flex min-h-[36px] items-center gap-1 rounded-full border px-3.5 text-[13px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active ? 'border-transparent' : 'border-border bg-surface text-text-secondary hover:border-border-strong'
                }`}
                style={
                  active
                    ? {
                        color: 'var(--color-on-cover)',
                        background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
                      }
                    : undefined
                }
              >
                {active && <Check size={13} aria-hidden />}
                {option}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
