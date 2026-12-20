'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, RefreshCw, X, Check, Search } from 'lucide-react';
import {
  fetchAllImageCache,
  translateMissingEntries,
  fetchPexelsAlternatives,
  fetchPexelsFromCustomPrompt,
  replaceImageCacheEntry,
  approveImageCacheEntry,
  rejectImageCacheEntry,
} from '@/app/actions/adminImages';
import type { ImageCacheDocument } from '@/types';
import { LanguageFlag } from '@/components/LanguageFlag';
import type { SupportedLanguage } from '@/types';

type ReviewFilter = 'pending' | 'approved' | 'all';

function isSceneEntry(entry: ImageCacheDocument) {
  return (
    entry.kind === 'lesson_scene' ||
    entry.kind === 'grammar_example' ||
    entry.word.startsWith('scene_') ||
    entry.word.startsWith('frase_')
  );
}

/** The admin kept or chose this photo; automatic picks stay pending until then. */
function isReviewedGood(entry: ImageCacheDocument) {
  return !!entry.approved && !!entry.reviewed;
}

function matchesQuery(entry: ImageCacheDocument, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return `${entry.word} ${entry.translation ?? ''} ${entry.photographer}`.toLowerCase().includes(needle);
}

function filterEntries(
  all: ImageCacheDocument[],
  scenesMode: boolean,
  reviewFilter: ReviewFilter,
  query: string,
) {
  return all.filter((entry) => {
    if (isSceneEntry(entry) !== scenesMode) return false;
    if (!matchesQuery(entry, query)) return false;
    if (reviewFilter === 'pending') return !isReviewedGood(entry);
    if (reviewFilter === 'approved') return isReviewedGood(entry);
    return true;
  });
}

export function ImageCacheManager() {
  const [allEntries, setAllEntries] = useState<ImageCacheDocument[]>([]);
  const [entries, setEntries] = useState<ImageCacheDocument[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [showScenes, setShowScenes] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [query, setQuery] = useState('');

  // Replacement state
  const [replacing, setReplacing] = useState(false);
  const [alternatives, setAlternatives] = useState<Array<{ imageUrl: string; photographer: string }>>([]);
  const [loadingAlts, setLoadingAlts] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [seenUrls, setSeenUrls] = useState<string[]>([]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [loadingCustom, setLoadingCustom] = useState(false);

  function showList(all: ImageCacheDocument[], scenesMode: boolean, filter: ReviewFilter, search: string) {
    setEntries(filterEntries(all, scenesMode, filter, search));
    setIndex(0);
  }

  useEffect(() => {
    fetchAllImageCache()
      .then((all) => {
        setAllEntries(all);
        showList(all, false, 'all', '');

        // Translate missing entries in a separate, non-blocking step (vocab only)
        const missingKeys = all
          .filter((e) => !e.approved && !e.translation && !isSceneEntry(e))
          .map((e) => e.word);

        if (missingKeys.length > 0) {
          const CHUNK = 20;
          const chunks: string[][] = [];
          for (let i = 0; i < missingKeys.length; i += CHUNK) {
            chunks.push(missingKeys.slice(i, i + CHUNK));
          }
          Promise.all(chunks.map((chunk) => translateMissingEntries(chunk)))
            .then((results) => {
              const merged = Object.assign({}, ...results) as Record<string, string>;
              setAllEntries((prev) =>
                prev.map((e) =>
                  merged[e.word] ? { ...e, translation: merged[e.word] } : e,
                ),
              );
              setEntries((prev) =>
                prev.map((e) =>
                  merged[e.word] ? { ...e, translation: merged[e.word] } : e,
                ),
              );
            })
            .catch(() => {});
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function setMode(scenesMode: boolean) {
    setShowScenes(scenesMode);
    setQuery('');
    showList(allEntries, scenesMode, reviewFilter, '');
    closeReplace();
  }

  function setFilter(next: ReviewFilter) {
    setReviewFilter(next);
    showList(allEntries, showScenes, next, query);
    closeReplace();
  }

  function setSearch(next: string) {
    setQuery(next);
    showList(allEntries, showScenes, reviewFilter, next);
    closeReplace();
  }

  const current = entries[index];
  const total = entries.length;

  function closeReplace() {
    setReplacing(false);
    setAlternatives([]);
    setSeenUrls([]);
    setCustomPrompt('');
  }

  function removeCurrentAndAdvance() {
    setEntries((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next;
    });
    // Keep index in bounds: if we removed the last item, go back one
    setIndex((i) => (i >= entries.length - 1 ? Math.max(0, entries.length - 2) : i));
    closeReplace();
  }

  function prev() {
    if (total < 1) return;
    setIndex((i) => (i > 0 ? i - 1 : total - 1));
    closeReplace();
  }

  function next() {
    if (total < 1) return;
    setIndex((i) => (i < total - 1 ? i + 1 : 0));
    closeReplace();
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') prev();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function patchEntry(word: string, patch: Partial<ImageCacheDocument>) {
    setAllEntries((prev) => prev.map((entry) => (entry.word === word ? { ...entry, ...patch } : entry)));
    setEntries((prev) => prev.map((entry) => (entry.word === word ? { ...entry, ...patch } : entry)));
  }

  async function handleApprove() {
    if (!current || approving) return;
    setApproving(true);
    try {
      await approveImageCacheEntry(current.word);
      // Update the full list too, so the photo shows under "Aprovadas" right
      // away instead of disappearing until the page reloads.
      patchEntry(current.word, { approved: true, reviewed: true });
      if (reviewFilter === 'pending') {
        removeCurrentAndAdvance();
      } else {
        setIndex((i) => (i < entries.length - 1 ? i + 1 : i));
      }
      closeReplace();
    } finally {
      setApproving(false);
    }
  }

  async function handleReject() {
    if (!current || rejecting) return;
    setRejecting(true);
    try {
      await rejectImageCacheEntry(current.word, current.imageUrl);
      const rejectedImageUrls = current.rejectedImageUrls?.includes(current.imageUrl)
        ? current.rejectedImageUrls
        : [...(current.rejectedImageUrls ?? []), current.imageUrl];
      patchEntry(current.word, { approved: false, reviewed: false, rejectedImageUrls });
      await handleStartReplace();
    } finally {
      setRejecting(false);
    }
  }

  async function handleStartReplace() {
    if (!current) return;
    const initialExcludes = [current.imageUrl];
    setSeenUrls(initialExcludes);
    setReplacing(true);
    setLoadingAlts(true);
    try {
      const alts = await fetchPexelsAlternatives(
        current.word,
        current.imageUrl,
        current.translation,
        current.searchKeyword,
      );
      setAlternatives(alts);
      setSeenUrls([...initialExcludes, ...alts.map((a) => a.imageUrl)]);
    } finally {
      setLoadingAlts(false);
    }
  }

  async function handleCustomSearch() {
    if (!customPrompt.trim() || loadingCustom) return;
    setLoadingCustom(true);
    try {
      const alts = await fetchPexelsFromCustomPrompt(customPrompt.trim(), seenUrls);
      setAlternatives(alts);
      setSeenUrls((prev) => [...prev, ...alts.map((a) => a.imageUrl)]);
    } finally {
      setLoadingCustom(false);
    }
  }

  async function handleSelectAlt(imageUrl: string, photographer: string) {
    if (!current || saving) return;
    setSaving(imageUrl);
    try {
      await replaceImageCacheEntry(current.word, imageUrl, photographer);
      const rejectedImageUrls = [
        ...(current.rejectedImageUrls ?? []),
        ...(current.imageUrl === imageUrl ? [] : [current.imageUrl]),
      ];
      patchEntry(current.word, { imageUrl, photographer, approved: true, reviewed: true, rejectedImageUrls });
      closeReplace();
    } finally {
      setSaving(null);
    }
  }

  // ── Parse word and language from cache key (e.g. "chat_fr" or "scene_fr-a1-001") ──
  const isScene = current ? isSceneEntry(current) : false;
  const langSuffix = isScene ? '' : (current?.word.match(/_([a-z]{2})$/)?.[1] ?? '');
  const wordDisplay = isScene
    ? (current?.word.replace(/^(scene|frase)_/, '') ?? '')
    : langSuffix
      ? current?.word.slice(0, -(langSuffix.length + 1))
      : current?.word;

  const pool = allEntries.filter((entry) => isSceneEntry(entry) === showScenes);
  const pendingCount = pool.filter((entry) => !isReviewedGood(entry)).length;
  const approvedCount = pool.filter((entry) => isReviewedGood(entry)).length;

  const filters: Array<{ id: ReviewFilter; label: string; count: number }> = [
    { id: 'all', label: 'Todas', count: pool.length },
    { id: 'pending', label: 'Pendentes', count: pendingCount },
    { id: 'approved', label: 'Aprovadas', count: approvedCount },
  ];

  const controls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode(false)}
          className="rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest"
          style={{
            backgroundColor: showScenes ? 'var(--color-surface-raised)' : 'var(--color-primary-light)',
            color: showScenes ? 'var(--color-text-muted)' : 'var(--color-primary)',
            border: '1px solid var(--color-border)',
          }}
        >
          Vocabulário
        </button>
        <button
          type="button"
          onClick={() => setMode(true)}
          className="rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest"
          style={{
            backgroundColor: showScenes ? 'var(--color-vocab-bg)' : 'var(--color-surface-raised)',
            color: showScenes ? 'var(--color-vocab)' : 'var(--color-text-muted)',
            border: '1px solid var(--color-border)',
          }}
        >
          Cenas
        </button>
      </div>
      <div className="flex gap-1.5">
        {filters.map((filter) => {
          const active = reviewFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setFilter(filter.id)}
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: active ? 'var(--color-text-primary)' : 'var(--color-surface-raised)',
                color: active ? 'var(--color-bg)' : 'var(--color-text-secondary)',
              }}
            >
              {filter.label} · {filter.count}
            </button>
          );
        })}
      </div>
      <input
        type="search"
        value={query}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar palavra ou tradução"
        className="w-full rounded-xl px-3 py-2 text-sm outline-none"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-primary)',
        }}
      />
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div
          className="h-6 w-6 rounded-full border-2 animate-spin"
          style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
        />
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex flex-col gap-3 py-4">
        {controls}
        <p className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {query.trim()
            ? 'Nenhuma imagem com essa busca.'
            : reviewFilter === 'pending'
              ? 'Nada pendente neste grupo.'
              : 'Nenhuma imagem em cache ainda.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {controls}

      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {index + 1} / {total}
        </p>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: isReviewedGood(current) ? 'var(--color-success-bg, var(--color-success-bg))' : 'var(--color-surface-raised)',
              color: isReviewedGood(current) ? 'var(--color-success, var(--color-success))' : 'var(--color-text-muted)',
            }}
          >
            {isReviewedGood(current) ? 'Boa' : current.approved ? 'Automática · revisar' : 'Pendente'}
          </span>
          {isScene && (
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: 'var(--color-vocab-bg)', color: 'var(--color-vocab)' }}
            >
              {current.word.startsWith('frase_') ? 'Exemplo de gramática' : 'Cena de lição'}
            </span>
          )}
          {langSuffix && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
            >
              <LanguageFlag language={langSuffix as SupportedLanguage} size="xs" />
              {langSuffix === 'fr' ? 'Francês' : 'Inglês'}
            </span>
          )}
        </div>
      </div>

      {/* ── Image card with nav arrows ── */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{ border: '1px solid var(--color-border)' }}
      >
        <div className="relative aspect-video w-full">
          <Image
            src={current.imageUrl}
            alt={wordDisplay ?? ''}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 600px"
          />
          {/* Word + credit overlay */}
          <div
            className="absolute bottom-0 left-0 right-0 px-4 py-3"
            style={{ background: 'linear-gradient(transparent, color-mix(in srgb, var(--color-shadow) 72%, transparent))' }}
          >
            <p className="font-display text-lg font-bold text-on-accent">
              {wordDisplay}
              {current.translation && (
                <span className="ml-2 text-sm font-normal text-on-accent/75">
                  — {current.translation}
                </span>
              )}
            </p>
            <p className="text-xs text-on-accent/70">📷 {current.photographer}</p>
          </div>
        </div>

        {/* Prev arrow */}
        <button
          type="button"
          onClick={prev}
          aria-label="Anterior"
          className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full transition-opacity active:opacity-60"
          style={{ backgroundColor: 'color-mix(in srgb, var(--color-shadow) 45%, transparent)', color: 'var(--color-light)' }}
        >
          <ChevronLeft size={20} />
        </button>

        {/* Next arrow */}
        <button
          type="button"
          onClick={next}
          aria-label="Próxima"
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full transition-opacity active:opacity-60"
          style={{ backgroundColor: 'color-mix(in srgb, var(--color-shadow) 45%, transparent)', color: 'var(--color-light)' }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* ── Action buttons ── */}
      {!replacing && (
        <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleApprove}
            disabled={approving || rejecting}
            className="flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all active:scale-95 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--color-success-bg, var(--color-success-bg))',
              borderColor: 'var(--color-success, var(--color-success))',
              color: 'var(--color-success, var(--color-success))',
            }}
          >
            {approving ? (
              <div
                className="h-4 w-4 rounded-full border-2 animate-spin"
                style={{ borderColor: 'color-mix(in srgb, var(--color-success) 30%, transparent)', borderTopColor: 'var(--color-success, var(--color-success))' }}
              />
            ) : (
              <Check size={18} strokeWidth={2.5} />
            )}
            Boa
          </button>
          <button
            type="button"
            onClick={handleReject}
            disabled={approving || rejecting}
            className="flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all active:scale-95 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {rejecting ? (
              <div
                className="h-4 w-4 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-text-secondary)' }}
              />
            ) : (
              <X size={16} />
            )}
            Não combina
          </button>
        </div>
        <button
          type="button"
          onClick={handleStartReplace}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-all active:scale-95"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <RefreshCw size={15} />
          Trocar imagem
        </button>
      </div>
      )}

      {/* ── Alternatives grid ── */}
      {replacing && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              Escolha uma alternativa
            </p>
            <button
              type="button"
              onClick={closeReplace}
              className="transition-opacity active:opacity-60"
              style={{ color: 'var(--color-text-muted)' }}
              aria-label="Cancelar"
            >
              <X size={16} />
            </button>
          </div>

          {loadingAlts ? (
            <div className="flex items-center justify-center py-8">
              <div
                className="h-5 w-5 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
              />
            </div>
          ) : alternatives.length === 0 ? (
            <p className="py-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
              Nenhuma alternativa encontrada.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {alternatives.map((alt) => (
                <button
                  key={alt.imageUrl}
                  type="button"
                  onClick={() => handleSelectAlt(alt.imageUrl, alt.photographer)}
                  disabled={saving !== null}
                  className="relative aspect-video overflow-hidden rounded-xl transition-opacity active:opacity-70 disabled:opacity-50"
                >
                  <Image
                    src={alt.imageUrl}
                    alt={wordDisplay ?? ''}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 200px"
                  />
                  {saving === alt.imageUrl && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ backgroundColor: 'color-mix(in srgb, var(--color-shadow) 40%, transparent)' }}
                    >
                      <div
                        className="h-5 w-5 rounded-full border-2 animate-spin"
                        style={{ borderColor: 'color-mix(in srgb, var(--color-light) 40%, transparent)', borderTopColor: 'var(--color-light)' }}
                      />
                    </div>
                  )}
                  <div
                    className="absolute bottom-0 left-0 right-0 px-2 py-1"
                    style={{ background: 'linear-gradient(transparent, color-mix(in srgb, var(--color-shadow) 60%, transparent))' }}
                  >
                    <p className="truncate text-[10px] text-on-accent/70">📷 {alt.photographer}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* ── Custom prompt search ── */}
          {!loadingAlts && (
            <div className="flex flex-col gap-2 pt-1">
              <div
                className="h-px w-full"
                style={{ backgroundColor: 'var(--color-border)' }}
              />
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                Buscar com texto personalizado:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleCustomSearch(); }}
                  placeholder="ex: woman drinking coffee table"
                  disabled={loadingCustom}
                  className="flex-1 rounded-xl px-3 py-2 text-sm outline-none disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={handleCustomSearch}
                  disabled={!customPrompt.trim() || loadingCustom}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--color-primary-light)',
                    borderColor: 'var(--color-primary)',
                    color: 'var(--color-primary)',
                  }}
                  aria-label="Buscar"
                >
                  {loadingCustom ? (
                    <div
                      className="h-4 w-4 rounded-full border-2 animate-spin"
                      style={{ borderColor: 'color-mix(in srgb, var(--color-shadow) 15%, transparent)', borderTopColor: 'var(--color-primary)' }}
                    />
                  ) : (
                    <Search size={15} />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
