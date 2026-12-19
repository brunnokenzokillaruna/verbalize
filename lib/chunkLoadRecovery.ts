/**
 * Recovery for "ChunkLoadError" after a new deploy.
 *
 * Next.js splits lazy screens into hashed chunks. When a new version is
 * deployed while a user still has the old page open, the old chunk files no
 * longer exist on the server (404, served as text/plain), so the first lazy
 * screen opened afterwards fails to load. This module:
 *  - retries a failed dynamic import (covers flaky networks);
 *  - lets pages preload their lazy screens up front, so a deploy in the middle
 *    of a lesson does not break the next step;
 *  - reloads the page once when a chunk really is gone, with a guard that
 *    prevents reload loops.
 */

const RELOAD_KEY = 'verbalize:chunk-reload-at';
const RELOAD_GUARD_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (name === 'ChunkLoadError') return true;
  if (typeof message !== 'string') return false;
  return (
    /Loading (CSS )?chunk [\w-]+ failed/i.test(message) ||
    /Failed to fetch dynamically imported module/i.test(message) ||
    /error loading dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message)
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Retries a dynamic import a few times before giving up. */
export function importWithRetry<T>(
  loader: () => Promise<T>,
  retries = 2,
  delayMs = 600,
): () => Promise<T> {
  return async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await loader();
      } catch (error) {
        lastError = error;
        if (!isChunkLoadError(error) || attempt === retries) break;
        await wait(delayMs * (attempt + 1));
      }
    }
    throw lastError;
  };
}

/**
 * Reloads the page so the browser picks up the newest deploy. Returns false
 * (and does nothing) when a reload already happened in the last 30 s, so a
 * chunk that is missing even after reloading cannot cause a loop.
 */
export function reloadForNewDeploy(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_GUARD_MS) return false;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable (private mode): still reload once.
  }
  window.location.reload();
  return true;
}

/** Fires every loader in the background and ignores failures. */
export function preloadChunks(loaders: ReadonlyArray<() => Promise<unknown>>): void {
  for (const load of loaders) {
    load().catch(() => {
      // A failure here is retried when the screen is actually rendered.
    });
  }
}
