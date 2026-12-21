'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { VocabCard } from '@/components/vocabulary/VocabCard';
import { VocabListRow } from '@/components/vocabulary/VocabListRow';
import { normalizeForSearch, type SrsFilter } from '@/utils/vocabPageHelpers';
import { stripDefiniteArticle } from '@/lib/frenchArticle';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

/** Words shown before "Mostrar mais" in the recent view. */
const PREVIEW_COUNT = 12;

type SortMode = 'recent' | 'alpha';
type LayoutMode = 'grid' | 'list';

type VocabularyLibrarySectionProps = {
  /** Words after search and stage filter. */
  items: UserVocabularyDocument[];
  language: SupportedLanguage;
  searchQuery: string;
  srsFilter: SrsFilter;
  layoutMode: LayoutMode;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  totalCount: number;
  enrichingWords: Set<string>;
  onSearchChange: (query: string) => void;
  onSrsFilterChange: (filter: SrsFilter) => void;
  onLayoutChange: (mode: LayoutMode) => void;
  onEnrich: (word: string) => void;
  /** 'expression' = the Expressões tab: list only, no photos. */
  kind?: 'word' | 'expression';
  /** Palavras / Expressões switch, shown above the heading. */
  tabs?: ReactNode;
};

function getFirstSeenMs(item: UserVocabularyDocument): number {
  return item.firstSeen?.toMillis?.() ?? 0;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { key: T; label: string; icon?: ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-lg border border-border bg-surface-raised p-0.5" role="group" aria-label={label}>
      {options.map((option) => {
        const active = value === option.key;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            aria-label={option.icon ? option.label : undefined}
            title={option.icon ? option.label : undefined}
            onClick={() => onChange(option.key)}
            className={`flex min-h-[32px] items-center justify-center rounded-md px-2.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active ? 'bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {option.icon ?? option.label}
          </button>
        );
      })}
    </div>
  );
}

export { Segmented as VocabSegmented };

export function VocabularyLibrarySection({
  items,
  language,
  searchQuery,
  srsFilter,
  layoutMode,
  newCount,
  learningCount,
  masteredCount,
  totalCount,
  enrichingWords,
  onSearchChange,
  onSrsFilterChange,
  onLayoutChange,
  onEnrich,
  kind = 'word',
  tabs,
}: VocabularyLibrarySectionProps) {
  const isExpressions = kind === 'expression';
  // Phrases have no photo, so they always show as a list.
  const effectiveLayout: LayoutMode = isExpressions ? 'list' : layoutMode;
  const [sort, setSort] = useState<SortMode>('recent');
  const [showAll, setShowAll] = useState(false);

  const isSearching = searchQuery.trim().length > 0;
  const isFiltered = isSearching || srsFilter !== 'all';

  const byRecent = useMemo(() => [...items].sort((a, b) => getFirstSeenMs(b) - getFirstSeenMs(a)), [items]);
  const byLetter = useMemo(() => {
    const groups = new Map<string, UserVocabularyDocument[]>();
    // "le poste" is listed under P: the article is not part of the order.
    const sorted = [...items].sort((a, b) =>
      stripDefiniteArticle(a.word).localeCompare(stripDefiniteArticle(b.word), language),
    );
    for (const item of sorted) {
      const letter = normalizeForSearch(stripDefiniteArticle(item.word)).charAt(0).toUpperCase() || '#';
      groups.set(letter, [...(groups.get(letter) ?? []), item]);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [items, language]);

  const filters: { key: SrsFilter; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: totalCount },
    { key: 'new', label: 'Novas', count: newCount },
    { key: 'learning', label: 'Praticando', count: learningCount },
    { key: 'mastered', label: 'Dominadas', count: masteredCount },
  ];

  function renderItems(list: UserVocabularyDocument[]) {
    if (effectiveLayout === 'grid') {
      return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {list.map((item, idx) => (
            <VocabCard
              key={item.id}
              item={item}
              language={language}
              animDelay={Math.min(idx, 12) * 30}
              onEnrich={onEnrich}
              enriching={enrichingWords.has(item.word)}
            />
          ))}
        </div>
      );
    }
    return (
      <ul className="flex flex-col gap-2">
        {list.map((item) => (
          <li key={item.id}>
            <VocabListRow item={item} language={language} onEnrich={onEnrich} enriching={enrichingWords.has(item.word)} />
          </li>
        ))}
      </ul>
    );
  }

  const viewControls = (
    <div className="flex items-center gap-1.5">
      <Segmented
        label="Ordenar"
        value={sort}
        onChange={setSort}
        options={[
          { key: 'recent', label: 'Recentes' },
          { key: 'alpha', label: 'A–Z' },
        ]}
      />
      {!isExpressions && <Segmented
        label="Mostrar como"
        value={layoutMode}
        onChange={onLayoutChange}
        options={[
          { key: 'grid', label: 'Cartões com imagem', icon: <LayoutGrid size={15} aria-hidden /> },
          { key: 'list', label: 'Lista', icon: <List size={15} aria-hidden /> },
        ]}
      />}
    </div>
  );

  // Searching or filtering: one flat list, alphabetical when sorted so.
  const flatList = sort === 'alpha' ? byLetter.flatMap(([, list]) => list) : byRecent;
  const visible = showAll || isFiltered ? flatList : flatList.slice(0, PREVIEW_COUNT);
  const hiddenCount = flatList.length - visible.length;

  return (
    <section aria-labelledby="words-heading" className="flex flex-col gap-4">
      {tabs}
      <SectionHeading
        id="words-heading"
        title={isExpressions ? 'Suas expressões' : 'Suas palavras'}
        description={isExpressions
          ? `${totalCount} ${totalCount === 1 ? 'expressão vista' : 'expressões vistas'} nas lições.`
          : `${totalCount} ${totalCount === 1 ? 'palavra vista' : 'palavras vistas'} nas lições. Os verbos ficam na página Verbos.`}
        aside={
          <div className="hidden sm:block">{viewControls}</div>
        }
      />

      {/* Search */}
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={isExpressions ? 'Buscar expressão ou tradução' : 'Buscar palavra ou tradução'}
          aria-label={isExpressions ? 'Buscar nas suas expressões' : 'Buscar nas suas palavras'}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="h-12 w-full rounded-xl border border-border-strong bg-surface pl-11 pr-10 text-base text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent [&::-webkit-search-cancel-button]:hidden"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Limpar busca"
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted hover:text-text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Stage filter */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por estágio">
        {filters.map(({ key, label, count }) => {
          const active = srsFilter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onSrsFilterChange(key)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active ? 'border-transparent' : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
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
              {label}
              <span className={`tabular-nums ${active ? 'opacity-80' : 'text-text-muted'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="sm:hidden">{viewControls}</div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-8 text-center">
          <p className="font-display text-[17px] font-bold text-text-primary">{isExpressions ? 'Nenhuma expressão encontrada' : 'Nenhuma palavra encontrada'}</p>
          <p className="max-w-xs text-sm text-text-secondary">
            {isSearching ? `Nada combina com “${searchQuery.trim()}” neste filtro.` : (isExpressions ? 'Nenhuma expressão neste estágio ainda.' : 'Nenhuma palavra neste estágio ainda.')}
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSrsFilterChange('all');
            }}
            className="mt-1 rounded-lg px-3 py-2 text-sm font-bold text-primary hover:bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-text-primary"
          >
            {isExpressions ? 'Ver todas as expressões' : 'Ver todas as palavras'}
          </button>
        </div>
      ) : sort === 'alpha' && !isFiltered ? (
        <div className="flex flex-col gap-5">
          {byLetter.length > 3 && (
            <nav aria-label="Ir para a letra" className="flex flex-wrap gap-1.5">
              {byLetter.map(([letter]) => (
                <a
                  key={letter}
                  href={`#words-letter-${letter}`}
                  className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-border bg-surface px-2 text-sm font-bold text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {letter}
                </a>
              ))}
            </nav>
          )}
          {byLetter.map(([letter, list]) => (
            <div key={letter} id={`words-letter-${letter}`} className="flex scroll-mt-6 flex-col gap-2">
              <h3 className="flex items-center gap-3 font-display text-base font-bold text-text-muted">
                {letter}
                <span className="h-px flex-1 bg-border" aria-hidden />
              </h3>
              {renderItems(list)}
            </div>
          ))}
        </div>
      ) : (
        <>
          {isFiltered && (
            <p className="text-[13px] text-text-muted" aria-live="polite">
              {items.length} {isExpressions ? (items.length === 1 ? 'expressão' : 'expressões') : (items.length === 1 ? 'palavra' : 'palavras')}
            </p>
          )}
          {renderItems(visible)}
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="self-center rounded-xl px-4 py-2.5 text-sm font-bold text-primary hover:bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-text-primary"
            >
              Mostrar mais {hiddenCount}
            </button>
          )}
        </>
      )}
    </section>
  );
}
