'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowDownAZ, Clock3, Search, X } from 'lucide-react';
import { LibraryHead, type LibraryKind } from '@/components/vocabulary/LibraryHead';
import { isVandertrampVerb } from '@/lib/pedagogy/vandertramp';
import { normalizeForSearch } from '@/utils/vocabPageHelpers';
import type { SupportedLanguage } from '@/types';

/** Verbs shown before "Mostrar mais" in the recent view. */
const PREVIEW_COUNT = 24;

export type LearnedVerb = {
  id: string;
  word: string;
  translation?: string;
  imageUrl?: string;
  learnedAt: number;
};

type SortMode = 'recent' | 'alpha';

type LearnedVerbsSectionProps = {
  verbs: LearnedVerb[];
  query: string;
  placeholder: string;
  error: string | null;
  language: SupportedLanguage;
  /** Items of each kind; while searching, how many match. */
  kindCounts: Record<LibraryKind, number>;
  onKindChange: (kind: LibraryKind) => void;
  onQueryChange: (query: string) => void;
  /** Open the conjugation of any verb, from the list or typed. */
  onOpen: (word: string) => void;
};

function VerbCard({ verb, usesEtre, onClick }: { verb: LearnedVerb; usesEtre: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="vb-card vb-verb">
      <span className="vb-photo block w-full">
        {verb.imageUrl ? (
          <Image src={verb.imageUrl} alt="" fill sizes="(max-width: 768px) 45vw, 200px" className="object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/verbs/bota.webp" alt="" className="vb-photo-tag" draggable={false} />
        )}
      </span>
      <span className="vb-card-text w-full">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="vb-word">{verb.word}</span>
          {usesEtre && (
            <span className="vb-badge" title="Usa être no passé composé">
              être
            </span>
          )}
        </span>
        <span className={`vb-meaning ${verb.translation ? '' : 'italic'}`}>
          {verb.translation || 'tradução a caminho…'}
        </span>
      </span>
    </button>
  );
}

/** Right page: one field that filters the learner's verbs and conjugates any other, then the verbs. */
export function LearnedVerbsSection({
  verbs,
  query,
  placeholder,
  error,
  language,
  kindCounts,
  onKindChange,
  onQueryChange,
  onOpen,
}: LearnedVerbsSectionProps) {
  const [sort, setSort] = useState<SortMode>('recent');
  const [showAll, setShowAll] = useState(false);

  const trimmed = query.trim();
  const needle = normalizeForSearch(trimmed);

  const sorted = useMemo(
    () =>
      sort === 'recent'
        ? [...verbs].sort((a, b) => b.learnedAt - a.learnedAt)
        : [...verbs].sort((a, b) => a.word.localeCompare(b.word, language)),
    [verbs, sort, language],
  );
  const results = useMemo(() => {
    if (!needle) return sorted;
    return verbs
      .filter(
        (v) => normalizeForSearch(v.word).includes(needle) || normalizeForSearch(v.translation ?? '').includes(needle),
      )
      .sort((a, b) => {
        // Verbs that start with the query come first.
        const aStarts = normalizeForSearch(a.word).startsWith(needle) ? 0 : 1;
        const bStarts = normalizeForSearch(b.word).startsWith(needle) ? 0 : 1;
        return aStarts - bStarts || a.word.localeCompare(b.word, language);
      });
  }, [verbs, sorted, needle, language]);

  const exact = results.some((v) => normalizeForSearch(v.word) === needle);
  const visible = needle || showAll || sort === 'alpha' ? results : results.slice(0, PREVIEW_COUNT);
  const hiddenCount = results.length - visible.length;

  return (
    <section aria-labelledby="library-heading" className="vb-right">
      <LibraryHead kind="verb" counts={kindCounts} onKindChange={onKindChange} />

      <form
        role="search"
        className="vb-tools is-last"
        onSubmit={(event) => {
          event.preventDefault();
          if (trimmed) onOpen(trimmed);
        }}
      >
        <div className="vb-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={placeholder}
            aria-label="Qual verbo você quer ver?"
          />
          {query && (
            <button type="button" onClick={() => onQueryChange('')} aria-label="Limpar busca">
              <X size={17} />
            </button>
          )}
        </div>
        {trimmed ? (
          <button type="submit" className="vb-conjugate">
            Conjugar
          </button>
        ) : (
          verbs.length > 1 && (
            <div className="vb-seg" role="group" aria-label="Ordenar verbos">
              <button type="button" aria-pressed={sort === 'recent'} aria-label="Recentes" title="Recentes" onClick={() => setSort('recent')}>
                <Clock3 size={17} aria-hidden="true" />
              </button>
              <button type="button" aria-pressed={sort === 'alpha'} aria-label="De A a Z" title="De A a Z" onClick={() => setSort('alpha')}>
                <ArrowDownAZ size={18} aria-hidden="true" />
              </button>
            </div>
          )
        )}
      </form>

      <div key={sort} className="vb-list" tabIndex={-1}>
        {error && (
          <p role="alert" className="bg-error-bg text-error mb-3 rounded-xl px-4 py-3 text-[15px] font-semibold">
            {error}
          </p>
        )}
        {needle && !exact && !error && (
          <p className="text-text-secondary mb-3 text-[15px] leading-snug" aria-live="polite">
            {results.length > 0
              ? `Não é nenhum destes? Toque em Conjugar para ver “${trimmed}”.`
              : `Você ainda não viu “${trimmed}” nas lições. Toque em Conjugar para ver mesmo assim.`}
          </p>
        )}
        {verbs.length === 0 && !needle && (
          <div className="mx-auto flex max-w-xs flex-col items-center py-8 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/verbs/engrenagens.webp" alt="" className="bg-creme-100 w-32 rounded-[24px] p-3" draggable={false} />
            <p className="text-text-secondary mt-4 text-[16px] leading-snug">
              Digite qualquer verbo no campo acima para ver todas as formas dele.
            </p>
          </div>
        )}
        <div className="vb-cards">
          {visible.map((verb) => (
            <VerbCard
              key={verb.id}
              verb={verb}
              usesEtre={language === 'fr' && isVandertrampVerb(verb.word)}
              onClick={() => onOpen(verb.word)}
            />
          ))}
        </div>
        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="text-text-primary hover:bg-surface-raised focus-visible:ring-primary mx-auto mt-3 block cursor-pointer rounded-xl px-4 py-2.5 text-[15px] font-bold focus-visible:ring-2 focus-visible:outline-none"
          >
            Mostrar mais {hiddenCount}
          </button>
        )}
      </div>
    </section>
  );
}
