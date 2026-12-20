/**
 * Image bank without Gemini: grammar example queries and vocab queries.
 * Run: npx tsx test-grammar-example-image.ts
 */
import { buildGrammarExampleQuery, grammarExampleCacheKey } from './lib/grammarExampleImage';
import {
  EXTRA_HOURLY_CAP,
  ESSENTIAL_HOURLY_CAP,
  pexelsBudgetAllows,
  recordPexelsHeaders,
  recordPexelsRateLimited,
  recordPexelsSearch,
  resetPexelsBudgetForTests,
} from './lib/pexelsBudget';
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

// Free Pexels plan: 200/hour, 20,000/month.
const t0 = 1_800_000_000_000;
resetPexelsBudgetForTests();
for (let i = 0; i < EXTRA_HOURLY_CAP; i++) recordPexelsSearch(t0 + i);
check('budget: extra photos stop at the hourly cap', pexelsBudgetAllows('extra', t0 + 200), false);
check('budget: vocab still allowed past the extra cap', pexelsBudgetAllows('essential', t0 + 200), true);
for (let i = EXTRA_HOURLY_CAP; i < ESSENTIAL_HOURLY_CAP; i++) recordPexelsSearch(t0 + i);
check('budget: everything stops before 200/hour', pexelsBudgetAllows('essential', t0 + 300), false);
check('budget: an hour later it is free again', pexelsBudgetAllows('extra', t0 + 60 * 60 * 1000 + 300), true);

resetPexelsBudgetForTests();
recordPexelsHeaders(new Headers({ 'x-ratelimit-remaining': '1500', 'x-ratelimit-reset': String(t0 / 1000 + 86400) }));
check('budget: extra photos stop when the month runs low', pexelsBudgetAllows('extra', t0), false);
check('budget: vocab keeps the monthly reserve', pexelsBudgetAllows('essential', t0), true);
check('budget: new month clears the count', pexelsBudgetAllows('extra', t0 + 86400 * 1000 + 1), true);

resetPexelsBudgetForTests();
recordPexelsRateLimited(t0);
check('budget: 429 pauses every search', pexelsBudgetAllows('essential', t0 + 60_000), false);
check('budget: pause ends after 15 minutes', pexelsBudgetAllows('essential', t0 + 15 * 60_000 + 1), true);

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('All passed');
