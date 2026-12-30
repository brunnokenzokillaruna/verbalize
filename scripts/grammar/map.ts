/** Writes docs/gramatica/mapa.md.  npx tsx scripts/grammar/map.ts */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { MAP_FILE, renderGrammarMap } from './mapReport';

const file = join(__dirname, '..', '..', MAP_FILE);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, renderGrammarMap());
console.log(MAP_FILE);
