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
      className="relative w-full rounded-2xl p-4 text-left transition-colors active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      style={{
        backgroundColor: active ? 'var(--color-primary-light)' : 'var(--color-surface)',
        border: active ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
        padding: active ? 'calc(1rem - 1px)' : undefined,
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={{
            color: 'var(--color-on-cover)',
            background: 'linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%)',
          }}
          aria-hidden
        >
          <BookOpen size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold" style={{ color: 'var(--color-verb)' }}>
            Do seu tema atual
          </span>
          <span className="mt-0.5 block font-display text-[19px] font-bold leading-tight text-text-primary">
            {scenario.titlePt}
          </span>
          <span className="mt-1 block text-sm leading-snug text-text-secondary">{scenario.descriptionPt}</span>
          <span className="mt-2 block text-[13px] text-text-muted">
            Com {scenario.characterName}, só com o que você já estudou.
          </span>
        </span>
        {active && (
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-cover)' }}
            aria-hidden
          >
            <Check size={14} />
          </span>
        )}
      </div>
    </button>
  );
}
