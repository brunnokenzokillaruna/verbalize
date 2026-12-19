/**
 * Regressions for errors the lesson evaluation battery found in our own
 * post-processing (not in the model output). Offline.
 * Run: npx tsx test-lesson-eval-fixes.ts
 */
import { inferChangeHint } from './lib/grammarBridge/helpers';
import { applyPtBrLocalizationFixes } from './lib/grammarBridge/ptBrLocalization';
import type { GrammarBridgeResult } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

// 1. Compare hint: never claim a partitive change that the sentences don't show.
const habiter = inferChangeHint(
  { target: "J'habite dans un très grand appartement", label: 'Afirmativa' },
  { target: "Je n'habite pas à Paris", label: 'Negativa' },
);
assert(habiter === 'Na negação, o verbo fica entre ne e pas', 'ne…pas hint when there is no partitive');
const partitive = inferChangeHint(
  { target: 'Je bois du café', label: 'Afirmativa' },
  { target: 'Je ne bois pas de café', label: 'Negativa' },
);
assert(partitive === 'Na negação, du/de la/des viram de', 'partitive hint only when du → de is shown');
assert(
  inferChangeHint({ target: 'I like it', label: 'Afirmativa' }, { target: "I don't like it", label: 'Negativa' }) === undefined,
  'no French hint for an English pair',
);

// 2. "durante" is only added when the bridge example uses pendant.
const symptoms = {
  bridge: { portuguese: 'Eu estou com dor de cabeça e tenho febre.', target: "J'ai mal à la tête et j'ai de la fièvre.", difference: 'Em francês, a dor vem com avoir mal à.' },
} as unknown as GrammarBridgeResult;
const fixed = applyPtBrLocalizationFixes(symptoms, 'relato de sintomas e duração (depuis, pendant)', 'fr');
assert(!/durante/.test(fixed.bridge?.difference ?? ''), 'no "durante" note when the example has no pendant');
const duration = {
  bridge: { portuguese: 'Eu dormi por duas horas.', target: "J'ai dormi pendant deux heures.", difference: '' },
} as unknown as GrammarBridgeResult;
assert(/durante/.test(applyPtBrLocalizationFixes(duration, 'duração com pendant', 'fr').bridge?.difference ?? ''), '"durante" note kept for pendant examples');

async function sentenceBuilderChecks() {
// The validator module loads the Gemini client; no call is made here.
process.env.GEMINI_API_KEY ??= 'test-key-not-used';
const { sentenceBuilderContradictsItsSentence } = await import('./lib/practiceExercises/validateGeneratedExercises');
// 3. A sentence-builder whose correctOrder builds only part of its own sentence is broken.
assert(
  sentenceBuilderContradictsItsSentence(
    { french_sentence: "J'ai mal à la tête et de la fièvre.", translation: 'Estou com dor de cabeça.' },
    ["J'ai", 'mal', 'à', 'la', 'tête'],
  ),
  'partial correctOrder vs french_sentence is rejected',
);
assert(
  !sentenceBuilderContradictsItsSentence(
    { french_sentence: "J'ai mal à la tête.", translation: 'Estou com dor de cabeça.' },
    ["J'ai", 'mal', 'à', 'la', 'tête'],
  ),
  'matching sentence passes',
);
assert(!sentenceBuilderContradictsItsSentence({ translation: 'x' }, ['a', 'b']), 'no sentence field → nothing to compare');

}

sentenceBuilderChecks().then(() => console.log('\nAll lesson-eval regression tests passed.'));
