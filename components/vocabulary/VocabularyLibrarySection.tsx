'use client';

import { useMemo, useState } from 'react';
import { ArrowDownAZ, Clock3, LayoutGrid, List, Search, X } from 'lucide-react';
import { LIBRARY_KIND_LABELS, LIBRARY_KINDS, LibraryHead, type LibraryKind } from '@/components/vocabulary/LibraryHead';
import { Segmented } from '@/components/vocabulary/Segmented';
import { VocabCard } from '@/components/vocabulary/VocabCard';
import { VocabListRow } from '@/components/vocabulary/VocabListRow';
import { lastLearnedMs, normalizeForSearch, type SrsFilter } from '@/utils/vocabPageHelpers';
import { stripDefiniteArticle } from '@/lib/frenchArticle';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

/** Words shown before "Mostrar mais" in the recent view. */
const PREVIEW_COUNT = 24;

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
  kind: 'word' | 'expression';
  /** Items of each kind; while searching, how many match. */
  kindCounts: Record<LibraryKind, number>;
  onKindChange: (kind: LibraryKind) => void;
  /** Conjugate what was typed, when nothing in the bank matches it. */
  onConjugate: (word: string) => void;
};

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
  kind,
  kindCounts,
  onKindChange,
  onConjugate,
}: VocabularyLibrarySectionProps) {
  const isExpressions = kind === 'expression';
  // Phrases have no photo, so they always show as a list.
  const effectiveLayout: LayoutMode = isExpressions ? 'list' : layoutMode;
  const [sort, setSort] = useState<SortMode>('recent');
  const [showAll, setShowAll] = useState(false);

  const isSearching = searchQuery.trim().length > 0;
  const searched = searchQuery.trim();
  /** Another tab that has what was searched for. */
  const elsewhere = isSearching ? LIBRARY_KINDS.find((other) => other !== kind && kindCounts[other] > 0) : undefined;
  const isFiltered = isSearching || srsFilter !== 'all';

  const byRecent = useMemo(() => [...items].sort((a, b) => lastLearnedMs(b) - lastLearnedMs(a)), [items]);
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
        <div className="vb-cards">
          {list.map((item) => (
            <VocabCard
              key={item.id}
              item={item}
              language={language}
              onEnrich={onEnrich}
              enriching={enrichingWords.has(item.word)}
            />
          ))}
        </div>
      );
    }
    return (
      <ul className="vb-rows">
        {list.map((item) => (
          <li key={item.id}>
            <VocabListRow item={item} language={language} onEnrich={onEnrich} enriching={enrichingWords.has(item.word)} />
          </li>
        ))}
      </ul>
    );
  }

  // Searching or filtering: one flat list, alphabetical when sorted so.
  const flatList = sort === 'alpha' ? byLetter.flatMap(([, list]) => list) : byRecent;
  const visible = showAll || isFiltered ? flatList : flatList.slice(0, PREVIEW_COUNT);
  const hiddenCount = flatList.length - visible.length;

  return (
    <section aria-labelledby="library-heading" className="vb-right">
      <LibraryHead kind={kind} counts={kindCounts} onKindChange={onKindChange} />

      <div className="vb-tools">
        <div className="vb-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isExpressions ? 'Buscar expressão' : 'Buscar palavra'}
            aria-label={isExpressions ? 'Buscar nas suas expressões' : 'Buscar nas suas palavras'}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          {searchQuery && (
            <button type="button" onClick={() => onSearchChange('')} aria-label="Limpar busca">
              <X size={17} />
            </button>
          )}
        </div>
        <Segmented
          label="Ordenar"
          value={sort}
          onChange={setSort}
          options={[
            { key: 'recent', label: 'Recentes', icon: <Clock3 size={17} aria-hidden="true" /> },
            { key: 'alpha', label: 'De A a Z', icon: <ArrowDownAZ size={18} aria-hidden="true" /> },
          ]}
        />
        {!isExpressions && (
          <Segmented
            label="Mostrar como"
            value={layoutMode}
            onChange={onLayoutChange}
            options={[
              { key: 'grid', label: 'Cartões com imagem', icon: <LayoutGrid size={17} aria-hidden="true" /> },
              { key: 'list', label: 'Lista', icon: <List size={18} aria-hidden="true" /> },
            ]}
          />
        )}
      </div>

      <div className="vb-filters" role="group" aria-label="Filtrar por estágio">
        {filters.map(({ key, label, count }) => (
          <button key={key} type="button" aria-pressed={srsFilter === key} onClick={() => onSrsFilterChange(key)}>
            {label}
            <span>{count}</span>
          </button>
        ))}
      </div>

      {/* Only this part scrolls */}
      <div key={`${kind}-${sort}-${srsFilter}`} className="vb-list" tabIndex={-1}>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-8 text-center">
          <p className="font-display text-[17px] font-bold text-text-primary">
            {isFiltered
              ? isExpressions ? 'Nenhuma expressão encontrada' : 'Nenhuma palavra encontrada'
              : isExpressions ? 'Nenhuma expressão ainda' : 'Nenhuma palavra ainda'}
          </p>
          <p className="max-w-xs text-[15px] leading-snug text-text-secondary">
            {!isFiltered
              ? 'O que você aprender nas lições aparece aqui.'
              : !isSearching
                ? isExpressions ? 'Nenhuma expressão neste estágio ainda.' : 'Nenhuma palavra neste estágio ainda.'
                : elsewhere
                  ? `“${searched}” está em outra parte da sua coleção.`
                  : srsFilter === 'all'
                    ? `“${searched}” ainda não apareceu nas suas lições.`
                    : `Nada combina com “${searched}” neste filtro.`}
          </p>
          {isSearching && elsewhere && (
            <button type="button" onClick={() => onKindChange(elsewhere)} className="vb-conjugate mt-2">
              Ver em {LIBRARY_KIND_LABELS[elsewhere]}
            </button>
          )}
          {isSearching && !elsewhere && !isExpressions && srsFilter === 'all' && (
            <button type="button" onClick={() => onConjugate(searched)} className="vb-conjugate mt-2">
              É um verbo? Conjugar
            </button>
          )}
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSrsFilterChange('all');
              }}
              className="mt-1 rounded-lg px-3 py-2 text-[15px] font-bold text-text-primary hover:bg-surface-raised cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isExpressions ? 'Ver todas as expressões' : 'Ver todas as palavras'}
            </button>
          )}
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
              className="self-center rounded-xl px-4 py-2.5 text-sm font-bold text-text-primary hover:bg-surface-raised cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Mostrar mais {hiddenCount}
            </button>
          )}
        </>
      )}
      </div>
    </section>
  );
}
