/** Writes docs/gramatica/mapa.md and docs/gramatica/progresso.md.  npx tsx scripts/grammar/map.ts */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { MAP_FILE, renderGrammarMap } from './mapReport';
import { PROGRESS_FILE, renderGrammarProgress } from './progressReport';

for (const [path, text] of [
  [MAP_FILE, renderGrammarMap()],
  [PROGRESS_FILE, renderGrammarProgress()],
] as const) {
  const file = join(__dirname, '..', '..', path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  console.log(path);
}
