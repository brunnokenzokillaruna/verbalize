/**
 * Smoke tests for the English phrasal-verb piggyback (no Gemini call).
 * Run: npx tsx test-phrasal-verbs-pedagogy.ts
 */
import {
  buildPhrasalVerbExerciseGuidance,
  buildPhrasalVerbHookGuidance,
  enrichHookWithPhrasalVerbChunks,
  ENGLISH_PHRASAL_VERBS,
  findPhrasalVerbsInText,
  lessonTeachesPhrasalVerbs,
  pickPhrasalVerbsForLesson,
} from './lib/pedagogy/phrasalVerbs';
import { ENGLISH_LESSONS } from './lib/curriculum/english';
import type { HookResult } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

const phrases = ENGLISH_PHRASAL_VERBS.map((p) => p.phrase);
assert(ENGLISH_PHRASAL_VERBS.length >= 200, `bank has breadth (got ${ENGLISH_PHRASAL_VERBS.length})`);
assert(new Set(phrases).size === phrases.length, 'bank has no duplicates');
assert(ENGLISH_PHRASAL_VERBS.filter((p) => p.minLevel === 'A1').length >= 15, 'A1 has an everyday core');

// ── Picks ──
const routine = pickPhrasalVerbsForLesson({
  language: 'en', level: 'A1', tag: 'DIAL', theme: 'Tema 7: Rotina diária', grammarFocus: 'A rotina de manhã à noite',
});
assert(routine.some((p) => p.phrase === 'wake up' || p.phrase === 'get up'), 'routine scene suggests wake up / get up');
assert(routine.every((p) => p.minLevel === 'A1'), 'A1 picks stay at A1');

const travel = pickPhrasalVerbsForLesson({
  language: 'en', level: 'B1', tag: 'DIAL', theme: 'Tema 48: Imprevistos de viagem', grammarFocus: 'Um voo cancelado',
});
assert(travel.length === 5 && travel.every((p) => p.topics.includes('travel') || p.topics.includes('problems')), 'travel trouble picks fit the scene');

const again = pickPhrasalVerbsForLesson({
  language: 'en', level: 'B1', tag: 'DIAL', theme: 'Tema 48: Imprevistos de viagem', grammarFocus: 'Um voo cancelado',
});
assert(JSON.stringify(again) === JSON.stringify(travel), 'picks are stable for the same lesson');

assert(pickPhrasalVerbsForLesson({ language: 'fr', level: 'B1', tag: 'DIAL', theme: 'x' }).length === 0, 'French gets no phrasal verbs');

// ── Hook guidance ──
const hookA1 = buildPhrasalVerbHookGuidance({ language: 'en', level: 'A1', tag: 'GRAM', theme: 'Tema 7: Rotina diária', grammarFocus: 'Advérbios de frequência' });
assert(hookA1.includes('exactly 1 phrasal verb'), 'A1 / grammar lesson asks for exactly one');
assert(hookA1.includes('"phrasal_verb"'), 'hook guidance asks for phrasal_verb chunks');
const hookB1 = buildPhrasalVerbHookGuidance({ language: 'en', level: 'B1', tag: 'DIAL', theme: 'Tema 46: Sentimentos e relações', grammarFocus: 'Conversa sobre um amigo' });
assert(hookB1.includes('1–2 phrasal verbs'), 'B1 dialogue asks for one or two');
assert(buildPhrasalVerbHookGuidance({ language: 'fr', level: 'B1', tag: 'DIAL', theme: 'x' }) === '', 'no block for French');
assert(
  buildPhrasalVerbHookGuidance({ language: 'en', level: 'A2', tag: 'VERB', theme: 'Tema 28', grammarFocus: 'Phrasal verbs de viagem: get on, get off' }) === '',
  'no extra block when the lesson already teaches phrasal verbs',
);

// ── Detection ──
const found = (t: string) => findPhrasalVerbsInText(t).map((p) => p.phrase);
assert(found('Emma: I woke up late today.').includes('wake up'), 'detects irregular past (woke up)');
assert(found("Jake: Can you pick me up at six?").includes('pick up'), 'detects separated object pronoun (pick me up)');
assert(found('Emma: We ran out of milk.').includes('run out of'), 'detects three-word phrasal verb');
assert(found('Jake: She is filling out the form.').includes('fill out'), 'detects -ing form');
assert(!found('Emma: Put the box on the table.').includes('put on'), 'a noun phrase between verb and particle is not put on');
assert(found('Jake: I tidied up the kitchen and chopped up the onions.').includes('tidy up') && found('Jake: I tidied up the kitchen and chopped up the onions.').includes('chop up'), 'detects -ied and doubled-consonant forms');
assert(found('Emma: Can you come on Friday? Go over there.').length === 0, 'ambiguous look-alikes are not detected');
assert(found('Emma: Nice to meet you.').length === 0, 'no false hit on plain sentences');

// ── Chunk enrichment ──
const hook: Pick<HookResult, 'dialogue' | 'newChunks'> = {
  dialogue: 'Emma: Did you find out what happened?\nJake: Yeah, the train broke down.',
  newChunks: [{ phrase: 'find out', translation: 'descobrir', entryType: 'expression' }],
};
const enriched = enrichHookWithPhrasalVerbChunks(hook, 'en');
assert(enriched.newChunks!.find((c) => c.phrase === 'find out')?.entryType === 'phrasal_verb', 'model chunk is retyped as phrasal_verb');
assert(enriched.newChunks!.some((c) => c.phrase === 'break down' && c.entryType === 'phrasal_verb'), 'missing phrasal verb is added for review');
assert(enrichHookWithPhrasalVerbChunks(hook, 'fr') === hook, 'French hook untouched');

// ── Practice guidance ──
const practice = buildPhrasalVerbExerciseGuidance({ language: 'en', tag: 'DIAL', grammarFocus: 'x', dialogue: hook.dialogue });
assert(practice.includes('Exactly 1 of the exercises') && practice.includes('"find out"'), 'practice drills a phrasal verb the dialogue used');
assert(buildPhrasalVerbExerciseGuidance({ language: 'en', tag: 'GRAM', grammarFocus: 'x', dialogue: hook.dialogue }) === '', 'grammar lessons keep all exercises on the form');
assert(buildPhrasalVerbExerciseGuidance({ language: 'en', tag: 'DIAL', grammarFocus: 'x', dialogue: 'Emma: Hi.' }) === '', 'no drill when the dialogue used none');

// ── Curriculum ──
const dedicated = ENGLISH_LESSONS.filter((l) => lessonTeachesPhrasalVerbs(l.grammarFocus, l.uiTitle));
assert(dedicated.length >= 15, `curriculum focuses on phrasal verbs in at least 15 lessons (got ${dedicated.length})`);
for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
  assert(dedicated.some((l) => l.level === level), `${level} has a lesson focused on phrasal verbs`);
}

console.log('\nAll phrasal-verb pedagogy checks passed.');
