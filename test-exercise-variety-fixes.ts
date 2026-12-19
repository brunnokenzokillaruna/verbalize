/**
 * Checks the exercise-variety fixes: retired types, pool limits, no retry on two-option items.
 * Run: npx tsx test-exercise-variety-fixes.ts
 */
import { getAllowedExerciseTypes } from './lib/practiceExercises/constants';
import { supportsDesirableDifficulty } from './lib/practiceExercises/desirableDifficulty';
import { stripRetiredExercises } from './lib/practiceExercises/sessionBalance';
import type { ExerciseType } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
  console.log(`OK: ${message}`);
}

const a2Voc = getAllowedExerciseTypes('A2', 80, 'VOC');
const a2Pron = getAllowedExerciseTypes('A2', 80, 'PRON');
const b1Voc = getAllowedExerciseTypes('B1', 300, 'VOC');

assert(!a2Voc.includes('paraphrase'), 'paraphrase is not offered below B1');
assert(b1Voc.includes('paraphrase'), 'paraphrase is offered from B1');
assert(!a2Voc.includes('connected-speech'), 'connected-speech stays out of non-PRON lessons');
assert(a2Pron.includes('connected-speech'), 'connected-speech is offered in PRON lessons');
assert(
  !b1Voc.some((t) => (t as string) === 'logic-connectors' || (t as string) === 'shadowing'),
  'retired types are never in the pool',
);

assert(!supportsDesirableDifficulty('minimal-pair'), 'minimal-pair has no second try');
assert(!supportsDesirableDifficulty('inference-tone'), 'inference-tone has no second try');
assert(supportsDesirableDifficulty('context-choice'), 'four-option items keep the second try');

const cached = [
  { type: 'context-choice' },
  { type: 'logic-connectors' },
  { type: 'shadowing' },
  { type: 'audio-dictation' },
] as { type: ExerciseType | string }[];
assert(
  stripRetiredExercises(cached).map((e) => e.type).join(',') === 'context-choice,audio-dictation',
  'old cached sessions drop retired types',
);

console.log('\nAll exercise-variety fix tests passed.');
