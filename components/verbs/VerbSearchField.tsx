'use client';

import { Loader2, Search, X } from 'lucide-react';

type VerbSearchFieldProps = {
  query: string;
  placeholder: string;
  conjugating: boolean;
  onQueryChange: (query: string) => void;
  onSubmit: (query: string) => void;
};

/**
 * The page's main tool: one field that filters the learner's verbs as they type
 * and, on Enter or the button, opens the full conjugation of any verb.
 */
export function VerbSearchField({
  query,
  placeholder,
  conjugating,
  onQueryChange,
  onSubmit,
}: VerbSearchFieldProps) {
  const canSubmit = !conjugating && query.trim().length > 0;

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit(query);
      }}
      className="flex flex-col gap-2"
    >
      <label htmlFor="verb-search" className="text-[15px] font-semibold text-text-primary">
        Qual verbo você quer ver?
      </label>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            aria-hidden
          />
          <input
            id="verb-search"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={placeholder}
            className="h-12 w-full rounded-xl border border-border-strong bg-surface pl-11 pr-10 text-base text-text-primary placeholder:text-text-muted transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpar busca"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted hover:text-text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={!canSubmit}
          className="h-12 shrink-0 rounded-xl px-5 text-sm font-bold transition-all active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed"
          style={{
            backgroundColor: canSubmit ? 'var(--color-primary)' : 'var(--color-surface-raised)',
            color: canSubmit ? 'var(--color-on-cover)' : 'var(--color-text-muted)',
            boxShadow: canSubmit ? '0 3px 0 var(--color-primary-dark)' : 'none',
          }}
        >
          {conjugating ? <Loader2 size={16} className="animate-spin" aria-label="Conjugando" /> : 'Conjugar'}
        </button>
      </div>
      <p className="text-[13px] leading-snug text-text-muted">
        Funciona com qualquer verbo, mesmo os que ainda não apareceram nas lições.
      </p>
    </form>
  );
}
