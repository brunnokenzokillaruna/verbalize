'use client';

import { useState } from 'react';
import { Languages } from 'lucide-react';

interface RevealableTranslationProps {
  text: string;
  /** Once the exercise is answered the translation is always shown. */
  answered: boolean;
  label?: string;
}

/**
 * PT-BR translation that stays hidden until the learner asks for it or answers,
 * so the exercise is solved from the target language, not from the Portuguese.
 */
export function RevealableTranslation({
  text,
  answered,
  label = 'Tradução',
}: RevealableTranslationProps) {
  const [revealed, setRevealed] = useState(false);
  if (!text) return null;

  if (!answered && !revealed) {
    return (
      <button
        type="button"
        onClick={() => setRevealed(true)}
        className="mx-auto flex items-center gap-1.5 rounded-full border border-dashed border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
      >
        <Languages size={13} />
        Mostrar tradução
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
      <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[var(--color-text-muted)]">
        {label}
      </span>
      <p className="mt-1 text-sm italic leading-relaxed text-[var(--color-text-secondary)]">{text}</p>
    </div>
  );
}
