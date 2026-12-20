/**
 * Image bank without Gemini: grammar example queries and vocab queries.
 * Run: npx tsx test-grammar-example-image.ts
 */
import { buildGrammarExampleQuery, grammarExampleCacheKey } from './lib/grammarExampleImage';
import { buildVocabImageQueries, cleanGlossForImageQuery, pickBestPhoto } from './lib/vocabImageSearch';

let failed = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${ok ? '' : ` → got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

check('drops pronouns, articles, auxiliaries', buildGrammarExampleQuery('Você poderia fechar a porta?'), 'fechar porta');
check('strips highlight markers', buildGrammarExampleQuery('Eu ^^gostaria de^^ um café, por favor.'), 'café');
check('only grammar words → no photo', buildGrammarExampleQuery('Eu sou, ele é.'), null);
check('keeps at most 3 words', buildGrammarExampleQuery('O garçom trouxe pão, queijo e vinho tinto.'), 'garçom trouxe pão');
check('cache key is accent-free slug', grammarExampleCacheKey('garçom trouxe pão'), 'frase_garcom-trouxe-pao');

check('gloss drops grammar notes', cleanGlossForImageQuery('(condicional de vouloir)'), '');
check('gloss keeps first meaning', cleanGlossForImageQuery('garçom / atendente'), 'garçom');
check('vocab: PT gloss with pt-BR, then the word in French',
  buildVocabImageQueries('serveur', 'fr', 'garçom'),
  [{ keyword: 'garçom', locale: 'pt-BR' }, { keyword: 'serveur', locale: 'fr-FR' }]);
check('vocab: placeholder gloss → the word only',
  buildVocabImageQueries('croissant', 'fr', 'croissant'),
  [{ keyword: 'croissant', locale: 'fr-FR' }]);
check('vocab: hook keyword first, in English',
  buildVocabImageQueries('chat', 'fr', 'gato', 'cat portrait')[0],
  { keyword: 'cat portrait' });

const photos = [
  { imageUrl: 'https://images.pexels.com/photos/1/a.jpeg', photographer: 'A', alt: 'random hands' },
  { imageUrl: 'https://images.pexels.com/photos/2/b.jpeg', photographer: 'B', alt: 'cup of coffee' },
];
check('pick: alt score wins', pickBestPhoto(photos, 'coffee cup')?.photographer, 'B');
check('pick: ties keep Pexels order', pickBestPhoto(photos, 'café')?.photographer, 'A');
check('pick: excluded photos skipped',
  pickBestPhoto(photos, 'café', undefined, ['https://images.pexels.com/photos/1/a.jpeg?w=300'])?.photographer, 'B');

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('All passed');
