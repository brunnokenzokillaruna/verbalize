'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ChevronRight, Search } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { isVandertrampVerb } from '@/lib/pedagogy/vandertramp';
import type { SupportedLanguage } from '@/types';

/** Verbs shown before "Mostrar todos" in the recent view. */
const PREVIEW_COUNT = 8;

export type LearnedVerb = {
  id: string;
  word: string;
  translation?: string;
  imageUrl?: string;
  firstSeen: number;
};

type SortMode = 'recent' | 'alpha';

type LearnedVerbsSectionProps = {
  verbs: LearnedVerb[];
  query: string;
  language: SupportedLanguage;
  /** Open one of the learner's verbs. */
  onOpen: (word: string) => void;
  /** Conjugate the typed text (a verb not in the list). */
  onConjugate: (word: string) => void;
};

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function VerbRow({
  verb,
  showEtreBadge,
  onClick,
}: {
  verb: LearnedVerb;
  showEtreBadge: boolean;
  onClick: () => void;
}) {
  const translation = verb.translation?.trim();
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="group flex min-h-[60px] w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 text-left transition-colors hover:border-border-strong active:translate-y-px cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg"
          style={{ backgroundColor: 'var(--color-verb-bg)' }}
          aria-hidden
        >
          {verb.imageUrl ? (
            <Image src={verb.imageUrl} alt="" fill sizes="44px" className="object-cover" />
          ) : (
            <span className="font-display text-[17px] font-bold" style={{ color: 'var(--color-verb)' }}>
              {verb.word.charAt(0).toUpperCase()}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-display text-[17px] font-bold leading-tight text-text-primary">
              {verb.word}
            </span>
            {showEtreBadge && (
              <span
                className="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                style={{ color: 'var(--color-verb)', backgroundColor: 'var(--color-verb-bg)' }}
                title="Usa être no passé composé (DR MRS VANDERTRAMP)"
              >
                être
              </span>
            )}
          </span>
          <span
            className={`mt-0.5 block truncate text-[13px] ${
              translation ? 'text-text-secondary' : 'italic text-text-muted'
            }`}
          >
            {translation || 'tradução a caminho…'}
          </span>
        </span>
        <ChevronRight
          size={18}
          className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </button>
    </li>
  );
}

function SortToggle({ value, onChange }: { value: SortMode; onChange: (mode: SortMode) => void }) {
  const options: { key: SortMode; label: string }[] = [
    { key: 'recent', label: 'Recentes' },
    { key: 'alpha', label: 'A–Z' },
  ];
  return (
    <div className="flex rounded-lg border border-border bg-surface-raised p-0.5" role="group" aria-label="Ordenar verbos">
      {options.map(({ key, label }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active ? 'bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function LearnedVerbsSection({
  verbs,
  query,
  language,
  onOpen,
  onConjugate,
}: LearnedVerbsSectionProps) {
  const [sort, setSort] = useState<SortMode>('recent');
  const [showAll, setShowAll] = useState(false);

  const showEtre = (word: string) => language === 'fr' && isVandertrampVerb(word);

  const byRecent = useMemo(() => [...verbs].sort((a, b) => b.firstSeen - a.firstSeen), [verbs]);
  const byLetter = useMemo(() => {
    const groups = new Map<string, LearnedVerb[]>();
    const sorted = [...verbs].sort((a, b) => a.word.localeCompare(b.word, language));
    for (const verb of sorted) {
      const letter = normalize(verb.word).charAt(0).toUpperCase() || '#';
      groups.set(letter, [...(groups.get(letter) ?? []), verb]);
    }
    return [...groups.entries()];
  }, [verbs, language]);

  const trimmed = query.trim();
  const needle = normalize(trimmed);
  const results = useMemo(() => {
    if (!needle) return [];
    return verbs
      .filter((v) => normalize(v.word).includes(needle) || normalize(v.translation ?? '').includes(needle))
      .sort((a, b) => {
        // Verbs that start with the query come first.
        const aStarts = normalize(a.word).startsWith(needle) ? 0 : 1;
        const bStarts = normalize(b.word).startsWith(needle) ? 0 : 1;
        return aStarts - bStarts || a.word.localeCompare(b.word, language);
      });
  }, [verbs, needle, language]);

  // ── Searching ───────────────────────────────────────────────────────────────
  if (needle) {
    const exact = results.some((v) => normalize(v.word) === needle);
    return (
      <section aria-labelledby="verbs-results-heading" className="flex flex-col gap-3 animate-fade-in">
        <SectionHeading
          id="verbs-results-heading"
          title={results.length > 0 ? 'Nos seus verbos' : 'Fora da sua lista'}
          description={
            results.length > 0
              ? `${results.length} ${results.length === 1 ? 'verbo combina' : 'verbos combinam'} com “${trimmed}”.`
              : `Você ainda não viu “${trimmed}” nas lições, mas pode conjugar mesmo assim.`
          }
        />
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {results.map((verb) => (
            <VerbRow key={verb.id} verb={verb} showEtreBadge={showEtre(verb.word)} onClick={() => onOpen(verb.word)} />
          ))}
          {!exact && (
            <li className="sm:col-span-2">
              <button
                type="button"
                onClick={() => onConjugate(trimmed)}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-dashed border-border-strong px-4 py-2.5 text-left transition-colors hover:bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Search size={16} className="shrink-0 text-text-muted" aria-hidden />
                <span className="min-w-0 flex-1 text-[15px] text-text-secondary">
                  Conjugar <span className="font-display font-bold text-text-primary">{trimmed}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-text-muted" aria-hidden />
              </button>
            </li>
          )}
        </ul>
      </section>
    );
  }

  if (verbs.length === 0) return null;

  // ── Browsing ────────────────────────────────────────────────────────────────
  const recentVisible = showAll ? byRecent : byRecent.slice(0, PREVIEW_COUNT);
  const hiddenCount = byRecent.length - recentVisible.length;

  return (
    <section aria-labelledby="verbs-list-heading" className="flex flex-col gap-3">
      <SectionHeading
        id="verbs-list-heading"
        title="Seus verbos"
        description={`${verbs.length} ${verbs.length === 1 ? 'verbo visto' : 'verbos vistos'} nas lições.`}
        aside={<SortToggle value={sort} onChange={setSort} />}
      />

      {sort === 'recent' ? (
        <>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recentVisible.map((verb) => (
              <VerbRow key={verb.id} verb={verb} showEtreBadge={showEtre(verb.word)} onClick={() => onOpen(verb.word)} />
            ))}
          </ul>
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
      ) : (
        <div className="flex flex-col gap-4">
          {byLetter.length > 3 && (
            <nav aria-label="Ir para a letra" className="flex flex-wrap gap-1.5">
              {byLetter.map(([letter]) => (
                <a
                  key={letter}
                  href={`#verbs-letter-${letter}`}
                  className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-border bg-surface px-2 text-sm font-bold text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {letter}
                </a>
              ))}
            </nav>
          )}
          {byLetter.map(([letter, list]) => (
            <div key={letter} id={`verbs-letter-${letter}`} className="flex scroll-mt-6 flex-col gap-2">
              <h3 className="flex items-center gap-3 font-display text-base font-bold text-text-muted">
                {letter}
                <span className="h-px flex-1 bg-border" aria-hidden />
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {list.map((verb) => (
                  <VerbRow key={verb.id} verb={verb} showEtreBadge={showEtre(verb.word)} onClick={() => onOpen(verb.word)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
