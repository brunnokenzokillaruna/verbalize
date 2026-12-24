/**
 * Sends the recordings in public/audio and the videos in public/video to Cloudflare R2, where the app plays them from.
 * Files that are already there are skipped, so running it again is safe.
 *
 *   npx tsx scripts/upload-media.ts              shows what is new
 *   npx tsx scripts/upload-media.ts --write      sends the new files
 *   npx tsx scripts/upload-media.ts --write --replace    also overwrites files that changed
 *   npx tsx scripts/upload-media.ts --cors       lets browsers fetch the recordings (once per bucket)
 *
 * The environment adds the Cloudflare token to requests to api.cloudflare.com. Elsewhere,
 * set CLOUDFLARE_API_TOKEN.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { inParallel, localFile, publishedMd5 } from './mediaFiles';

const BUCKET = 'verbalize-media';
const PARALLEL = 6;
/** One day: a replaced recording reaches everyone by the next day. */
const CACHE_CONTROL = 'public, max-age=86400';
const TYPES: Record<string, string> = { '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };

async function cloudflare(path: string, init: RequestInit = {}): Promise<unknown> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN ?? 'added-by-the-environment'}`,
        ...init.headers,
      },
    });
    if (res.ok) return ((await res.json()) as { result: unknown }).result;
    const busy = res.status === 429 || res.status >= 500;
    if (!busy || attempt === 4) throw new Error(`${path}: ${res.status} ${await res.text()}`);
    await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
  }
}

async function bucketPath(): Promise<string> {
  let account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!account) {
    const accounts = (await cloudflare('/accounts')) as { id: string }[];
    if (accounts.length !== 1) throw new Error('Set CLOUDFLARE_ACCOUNT_ID');
    account = accounts[0].id;
  }
  return `/accounts/${account}/r2/buckets/${BUCKET}`;
}

async function main() {
  const flags = new Set(process.argv.slice(2));

  if (flags.has('--cors')) {
    const allowed = { origins: ['*'], methods: ['GET', 'HEAD'] };
    await cloudflare(`${await bucketPath()}/cors`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules: [{ allowed, maxAgeSeconds: 86400 }] }),
    });
    console.log('CORS is set');
    return;
  }

  const paths = ['audio', 'video'].flatMap((folder) => {
    const root = localFile(folder);
    if (!existsSync(root)) return [];
    return readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((name) => TYPES[extname(name)])
      .map((name) => `/${join(folder, name).replaceAll('\\', '/')}`);
  });
  const fresh: string[] = [];
  const changed: string[] = [];
  await inParallel(paths, async (path) => {
    const published = await publishedMd5(path);
    const local = createHash('md5')
      .update(readFileSync(localFile(path)))
      .digest('hex');
    if (published === null) fresh.push(path);
    else if (published !== local) changed.push(path);
  });
  console.log(`${paths.length} files here, ${fresh.length} new, ${changed.length} changed`);
  for (const path of changed) console.log(`changed: ${path}`);
  if (!flags.has('--write')) return;

  const queue = flags.has('--replace') ? [...fresh, ...changed] : fresh;
  const bucket = queue.length > 0 ? await bucketPath() : '';
  await inParallel(
    queue,
    async (path) => {
      await cloudflare(`${bucket}/objects${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': TYPES[extname(path)], 'Cache-Control': CACHE_CONTROL },
        body: new Uint8Array(readFileSync(localFile(path))),
      });
      console.log(`sent ${path}`);
    },
    PARALLEL,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
