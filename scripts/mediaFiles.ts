/** Finds recordings by their content path: first in public/ (just made), then in R2. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mediaUrl } from '../lib/media';

const PUBLIC = join(__dirname, '..', 'public');
const PARALLEL = 16;

export const localFile = (path: string) => join(PUBLIC, path);

/** Runs `work` on every item, a few at a time. */
export async function inParallel<T>(
  items: T[],
  work: (item: T) => Promise<void>,
  limit = PARALLEL,
) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (let next = queue.shift(); next !== undefined; next = queue.shift()) await work(next);
    }),
  );
}

/** The MD5 of the published file, or null when R2 does not have it. */
export async function publishedMd5(path: string): Promise<string | null> {
  // The query skips the edge cache, so a "not found" is never remembered.
  const url = `${mediaUrl(path)}?check=${Date.now()}`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { method: 'HEAD' }).catch((error: unknown) => {
      if (attempt === 3) throw new Error(`Could not reach ${url}`, { cause: error });
      return null;
    });
    if (res?.status === 404) return null;
    if (res?.ok) return (res.headers.get('etag') ?? '').replace(/^W\/|"/g, '');
    if (attempt === 3) throw new Error(`${url}: ${res?.status}`);
    await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
  }
}

/** The paths that exist neither in public/ nor in R2. */
export async function missingMedia(paths: Iterable<string>): Promise<string[]> {
  const missing: string[] = [];
  const elsewhere = [...new Set(paths)].filter((path) => !existsSync(localFile(path)));
  await inParallel(elsewhere, async (path) => {
    if ((await publishedMd5(path)) === null) missing.push(path);
  });
  return missing.sort();
}

export async function readMedia(path: string): Promise<Buffer> {
  if (existsSync(localFile(path))) return readFileSync(localFile(path));
  const res = await fetch(mediaUrl(path));
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
