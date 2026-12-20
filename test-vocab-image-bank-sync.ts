/**
 * A photo the admin replaces in the bank also changes in saved vocabulary.
 * Run: npx tsx test-vocab-image-bank-sync.ts
 */
import { planVocabImageSync, vocabImageBankKey } from './lib/vocabImageBankSync';
import type { ImageCacheDocument, UserVocabularyDocument } from './types';

let failed = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${ok ? '' : ` → got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

const item = (id: string, word: string, imageUrl?: string) =>
  ({ id, uid: 'u', language: 'fr', word, imageUrl } as unknown as UserVocabularyDocument);
const bankEntry = (imageUrl: string, extra: Partial<ImageCacheDocument> = {}) =>
  ({ word: '', language: 'fr', imageUrl, photographer: 'p', approved: true, ...extra } as ImageCacheDocument);

const NEW = 'https://images.pexels.com/photos/2/new.jpeg';
const OLD = 'https://images.pexels.com/photos/1/old.jpeg';

check('key matches getVocabImage', vocabImageBankKey('café', 'fr'), 'café_fr');

const REJ = 'https://images.pexels.com/photos/9/bad.jpeg';
const bank = new Map<string, ImageCacheDocument>([
  [vocabImageBankKey('chat', 'fr'), bankEntry(NEW)],
  [vocabImageBankKey('pain', 'fr'), bankEntry(OLD + '?w=300')],
  [vocabImageBankKey('eau', 'fr'), bankEntry(NEW)],
  // Admin rejected REJ and has not chosen another photo yet.
  [vocabImageBankKey('pomme', 'fr'), bankEntry(REJ, { approved: false, rejectedImageUrls: [REJ] })],
]);
const plan = planVocabImageSync(
  [
    item('a', 'chat', OLD), // bank photo differs → bank wins
    item('b', 'pain', OLD), // same photo, other size → nothing
    item('d', 'eau'), // no photo → bank photo
    item('e', 'pomme', REJ), // rejected photo → taken off
    item('f', 'pomme', OLD), // another learner's photo while admin decides → kept
    item('g', 'riz', OLD), // bank has nothing → learner photo seeds the bank
    item('h', 'riz', NEW), // second learner, same word → bank seeded only once
  ],
  bank,
  'fr',
);
check('item updates', plan.itemUpdates, [
  { id: 'a', imageUrl: NEW },
  { id: 'd', imageUrl: NEW },
  { id: 'e', imageUrl: null },
]);
check('bank seeds', plan.bankSeeds, [{ key: 'riz_fr', imageUrl: OLD }]);

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('All passed');
