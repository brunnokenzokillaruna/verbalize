'use client';

import { useEffect, useState } from 'react';
import { getGrammarExampleImage } from '@/app/actions/getGrammarExampleImage';
import { buildGrammarExampleQuery } from '@/lib/grammarExampleImage';
import type { SupportedLanguage, VocabImageResult } from '@/types';

/** One request per query per page load: steps re-mount as the learner swipes. */
const photoRequests = new Map<string, Promise<VocabImageResult | null>>();

/**
 * New Pexels searches this tab may start for grammar photos. Photos already in
 * the bank are always shown; only photos that are not there yet spend this,
 * so one lesson can't use up the free Pexels plan (200 searches an hour).
 */
const NEW_SEARCHES_PER_WINDOW = 4;
const SEARCH_WINDOW_MS = 15 * 60 * 1000;
const newSearchTimes: number[] = [];

function takeNewSearchSlot(): boolean {
  const now = Date.now();
  while (newSearchTimes.length > 0 && newSearchTimes[0] <= now - SEARCH_WINDOW_MS) {
    newSearchTimes.shift();
  }
  if (newSearchTimes.length >= NEW_SEARCHES_PER_WINDOW) return false;
  newSearchTimes.push(now);
  return true;
}

/** Resolves once the browser has the picture, so it never shows as an empty frame. */
function preloadImage(url: string): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

async function loadPhoto(portuguese: string, language: SupportedLanguage) {
  let photo = await getGrammarExampleImage(portuguese, language, { cacheOnly: true });
  if (!photo && takeNewSearchSlot()) photo = await getGrammarExampleImage(portuguese, language);
  if (!photo?.imageUrl) return null;
  return (await preloadImage(photo.imageUrl)) ? photo : null;
}

function requestPhoto(portuguese: string, language: SupportedLanguage, query: string) {
  let pending = photoRequests.get(query);
  if (!pending) {
    pending = loadPhoto(portuguese, language).catch(() => null);
    photoRequests.set(query, pending);
  }
  return pending;
}

/**
 * Starts loading the photos of a whole grammar flow, in step order, so each
 * photo is ready (or known to be missing) before its step is on screen.
 */
export function prefetchExamplePhotos(sentences: string[], language: SupportedLanguage): void {
  for (const portuguese of sentences) {
    const query = buildGrammarExampleQuery(portuguese);
    if (query) void requestPhoto(portuguese, language, query);
  }
}

type PhotoState = { query: string; photo: VocabImageResult | null; failed: boolean };

interface ExamplePhotoProps {
  /** Portuguese sentence of the example; the photo query comes from it. */
  portuguese: string;
  language: SupportedLanguage;
  /** banner = wide photo above a card; thumb = square photo beside a row. */
  variant?: 'banner' | 'thumb';
  className?: string;
}

/**
 * Photo from the shared Pexels bank that shows the situation of a grammar
 * example, so the rule is seen in a scene and not only read. Renders nothing
 * when the sentence has no concrete words or no photo was found.
 */
export function ExamplePhoto({
  portuguese,
  language,
  variant = 'banner',
  className = '',
}: ExamplePhotoProps) {
  const query = buildGrammarExampleQuery(portuguese);
  const [state, setState] = useState<PhotoState | null>(null);

  useEffect(() => {
    if (!query) return;
    let alive = true;
    requestPhoto(portuguese, language, query).then((photo) => {
      if (alive) setState({ query, photo, failed: false });
    });
    return () => {
      alive = false;
    };
  }, [portuguese, language, query]);

  if (!query) return null;
  const current = state?.query === query ? state : null;
  // Nothing on screen until the picture is ready: a placeholder that then
  // vanishes (no photo found) looked like a photo that loaded and disappeared.
  if (!current || !current.photo?.imageUrl || current.failed) return null;

  const isBanner = variant === 'banner';
  const frame = isBanner
    ? 'relative self-stretch overflow-hidden aspect-[16/7]'
    : 'relative h-14 w-14 shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-16';

  return (
    <div className={`${frame} bg-surface-raised ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={current.photo!.imageUrl}
        alt=""
        className="motion-safe:animate-fade-in h-full w-full object-cover"
        onError={() => setState({ ...current, failed: true })}
      />
      {isBanner && current.photo?.imageAlt && (
        <span className="absolute right-2 bottom-1.5 rounded bg-black/35 px-1.5 py-0.5 text-[9px] font-medium text-white/85">
          Foto: {current.photo.imageAlt} · Pexels
        </span>
      )}
    </div>
  );
}
