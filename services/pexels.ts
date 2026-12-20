import { getPexelsKey } from '@/lib/env';
import {
  pexelsBudgetAllows,
  recordPexelsHeaders,
  recordPexelsRateLimited,
  recordPexelsSearch,
  type PexelsPriority,
} from '@/lib/pexelsBudget';

interface PexelsPhoto {
  src: {
    large2x: string;
    large: string;
    medium: string;
  };
  photographer: string;
  alt: string | null;
}

export interface PexelsPhotoResult {
  imageUrl: string;
  photographer: string;
  alt: string;
}

/** Pexels search locales we use: pt-BR for Portuguese glosses, fr-FR / en-US for target words. */
export type PexelsLocale = 'pt-BR' | 'fr-FR' | 'en-US';

interface PexelsResponse {
  photos?: PexelsPhoto[];
  error?: string;
}

async function fetchPexelsPage(
  keyword: string,
  page: number,
  perPage: number,
  locale?: PexelsLocale,
  priority: PexelsPriority = 'essential',
): Promise<PexelsPhoto[]> {
  const apiKey = getPexelsKey();
  const params = new URLSearchParams({
    query: keyword,
    per_page: String(perPage),
    page: String(page),
    orientation: 'landscape',
  });
  // Pexels understands non-English queries when the locale matches, so a
  // Portuguese gloss can be searched directly, without asking Gemini to translate it.
  if (locale) params.set('locale', locale);

  let res: Response | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    if (!pexelsBudgetAllows(priority)) {
      console.warn(`[Pexels] Skipped (${priority}) to stay inside the free plan: "${keyword}"`);
      return [];
    }
    recordPexelsSearch();
    res = await fetch(`https://api.pexels.com/v1/search?${params}`, {
      headers: { Authorization: apiKey },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      recordPexelsHeaders(res.headers);
      break;
    }

    if (res.status === 429) {
      // Retrying only spends more of the hour: pause every search instead.
      recordPexelsRateLimited();
      console.error(`[Pexels] Rate limited (429) for keyword: "${keyword}"`);
      return [];
    }

    const retryable = res.status >= 500;
    if (!retryable || attempt === 2) {
      console.error(`[Pexels] API error ${res.status} for keyword: "${keyword}"`);
      return [];
    }

    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }

  if (!res?.ok) return [];

  const data: PexelsResponse = await res.json();
  return data.photos ?? [];
}

function mapPhoto(photo: PexelsPhoto): PexelsPhotoResult {
  return {
    imageUrl: photo.src.large || photo.src.medium || photo.src.large2x,
    photographer: photo.photographer,
    alt: photo.alt?.trim() ?? '',
  };
}

/**
 * Searches Pexels for multiple landscape photos matching the keyword.
 */
export async function searchPexelsPhotos(
  keyword: string,
  options?: {
    page?: number;
    perPage?: number;
    maxPages?: number;
    locale?: PexelsLocale;
    /** extra = nice-to-have photo; skipped first when the free plan runs low. */
    priority?: PexelsPriority;
  },
): Promise<PexelsPhotoResult[]> {
  const page = options?.page ?? 1;
  const perPage = options?.perPage ?? 8;
  const maxPages = options?.maxPages ?? 1;
  const results: PexelsPhotoResult[] = [];

  for (let currentPage = page; currentPage < page + maxPages; currentPage++) {
    const photos = await fetchPexelsPage(
      keyword,
      currentPage,
      perPage,
      options?.locale,
      options?.priority,
    );
    if (photos.length === 0) break;
    results.push(...photos.map(mapPhoto));
    if (photos.length < perPage) break;
  }

  return results;
}

/**
 * Searches Pexels for a single landscape image matching the keyword.
 * Returns null if no results or on error.
 * Runs server-side only (uses PEXELS_API_KEY).
 */
export async function searchPexels(
  keyword: string,
  page = 1,
): Promise<{ imageUrl: string; photographer: string } | null> {
  const photos = await searchPexelsPhotos(keyword, { page, perPage: 1, maxPages: 1 });
  const photo = photos[0];
  if (!photo) {
    console.warn(`[Pexels] No results for keyword: "${keyword}"`);
    return null;
  }

  return {
    imageUrl: photo.imageUrl,
    photographer: photo.photographer,
  };
}
