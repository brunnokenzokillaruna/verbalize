/**
 * Writes lib/songs/catalog.json, the short list of finished songs the passport uses.
 * Run it after adding or timing a song: npx tsx scripts/song-catalog.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listSongs } from '../lib/songs';
import { summarizeSongs } from '../lib/songs/summarize';

const catalog = summarizeSongs(listSongs());
writeFileSync(
  join(__dirname, '..', 'lib', 'songs', 'catalog.json'),
  `${JSON.stringify(catalog, null, 2)}\n`,
);
console.log(`${catalog.length} songs in the catalog`);
