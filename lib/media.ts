/**
 * Songs, podcasts, recorded lines and videos live in Cloudflare R2, not in the deployment.
 * Content keeps the short path (/audio/songs/x.mp3), which is also the key in the bucket.
 * New files are sent by scripts/upload-media.ts.
 */
export const MEDIA_ORIGIN = 'https://media.pineclair.com';

/** The address a browser should load a content path from. */
export function mediaUrl(path: string): string {
  return /^\/(audio|video)\//.test(path) ? `${MEDIA_ORIGIN}${path}` : path;
}
