'use client';

import { BookOpen, Check } from 'lucide-react';
import type { RoleplayScenario } from '@/features/roleplay-chat/types';

/** Featured scene built from the learner's current lesson theme. */
export function ThemeSceneCard({
  scenario,
  active,
  onSelect,
}: {
  scenario: RoleplayScenario;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className="relative w-full rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.99] cursor-pointer"
      style={{
        backgroundColor: active ? 'var(--color-primary-light)' : 'var(--color-surface)',
        border: active ? '2px solid var(--color-primary)' : '1.5px solid var(--color-border)',
        boxShadow: active ? 'none' : '0 2px 0 var(--color-border)',
      }}
    >
      <div className="flex items-start gap-2.5">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
        >
          <BookOpen size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold uppercase tracking-wide text-text-muted">
            Pratique o que você está estudando
          </span>
          <span className="mt-0.5 block text-sm font-bold text-text-primary leading-snug">
            {scenario.titlePt}
          </span>
          <span className="mt-0.5 block text-xs text-text-secondary leading-snug">
            {scenario.descriptionPt}
          </span>
          <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-wide text-text-muted">
            Com {scenario.characterName} · só com o que você já estudou
          </span>
        </span>
        {active && (
          <span
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}
          >
            <Check size={13} />
          </span>
        )}
      </div>
    </button>
  );
}
