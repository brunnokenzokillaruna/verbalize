import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { grammarPageSchema, type GrammarPage } from '../../lib/grammarGuide/schema';

const CONTENT = join(__dirname, '..', '..', 'lib', 'grammarGuide', 'content');

/** Every written page of the grammar guide. Throws on one that breaks the schema. */
export function listGrammarPages(): GrammarPage[] {
  return readdirSync(CONTENT)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => {
      const page = grammarPageSchema.parse(JSON.parse(readFileSync(join(CONTENT, file), 'utf8')));
      if (`${page.id}.json` !== file) throw new Error(`${file} has the id ${page.id}`);
      return page;
    });
}
