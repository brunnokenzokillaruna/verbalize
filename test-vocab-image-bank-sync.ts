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

const bank = new Map<string, ImageCacheDocument>([
  [vocabImageBankKey('chat', 'fr'), bankEntry(NEW)],
  [vocabImageBankKey('pain', 'fr'), bankEntry(OLD + '?w=300')],
  [vocabImageBankKey('lait', 'fr'), bankEntry(NEW, { approved: false })],
  [vocabImageBankKey('eau', 'fr'), bankEntry(NEW)],
]);
check(
  'replaced photo, same photo other size, pending bank photo, missing photo',
  planVocabImageSync(
    [item('a', 'chat', OLD), item('b', 'pain', OLD), item('c', 'lait', OLD), item('d', 'eau'), item('e', 'riz', OLD)],
    bank,
    'fr',
  ),
  [{ id: 'a', imageUrl: NEW }, { id: 'd', imageUrl: NEW }],
);

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('All passed');
