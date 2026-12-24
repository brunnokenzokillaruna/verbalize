/**
 * Writes lib/podcasts/catalog.json, the short list of recorded episodes the passport uses.
 * Run it after recording an episode: npx tsx scripts/podcast-catalog.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listPodcasts } from '../lib/podcasts';
import { summarizePodcasts } from '../lib/podcasts/summarize';

const catalog = summarizePodcasts(listPodcasts());
writeFileSync(
  join(__dirname, '..', 'lib', 'podcasts', 'catalog.json'),
  `${JSON.stringify(catalog, null, 2)}\n`,
);
console.log(`${catalog.length} episodes in the catalog`);
