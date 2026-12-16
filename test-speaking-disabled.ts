/**
 * Smoke tests for "não posso falar agora" (speaking off for the rest of a lesson).
 * Run: npx tsx test-speaking-disabled.ts
 */
import {
  dropUpcomingSpeakingExercises,
  isSpeakingExerciseType,
  withoutSpeakingExercises,
} from './lib/practiceExercises/speakingExercises';
import { useLessonStore } from './store/lessonStore';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const types = (list: { type: string }[]) => list.map((e) => e.type).join(',');

assert(isSpeakingExerciseType('shadowing'), 'shadowing is speaking');
assert(isSpeakingExerciseType('listen-and-respond'), 'listen-and-respond is speaking');
assert(!isSpeakingExerciseType('audio-dictation'), 'dictation is not speaking');
assert(!isSpeakingExerciseType('minimal-pair'), 'minimal-pair (listening) is not speaking');

const session = [
  { type: 'context-choice' },
  { type: 'speak-repeat' },
  { type: 'shadowing' },
  { type: 'audio-dictation' },
  { type: 'prompted-monologue' },
];

assert(
  types(dropUpcomingSpeakingExercises(session, 1)) === 'context-choice,speak-repeat,audio-dictation',
  'keeps current speaking item, drops the ones ahead',
);
assert(
  types(withoutSpeakingExercises(session)) === 'context-choice,audio-dictation',
  'removes all speaking items',
);
const allSpeaking = [{ type: 'speak-repeat' }, { type: 'shadowing' }];
assert(withoutSpeakingExercises(allSpeaking) === allSpeaking, 'never empties a block');

// Store: practice
const store = useLessonStore.getState();
store.setExercises(session as never);
store.setPhase('practice');
store.nextExercise();
useLessonStore.getState().disableSpeaking();
let s = useLessonStore.getState();
assert(s.speakingDisabled, 'flag set');
assert(s.exerciseIndex === 1, 'index unchanged');
assert(types(s.exercises) === 'context-choice,speak-repeat,audio-dictation', 'practice filtered');

// Store: review generated afterwards is filtered too
s.setReview({ id: 'm1' } as never, session as never);
assert(types(useLessonStore.getState().reviewExercises) === 'context-choice,audio-dictation', 'review filtered');

// Store: checkpoint production keeps its fixed list
s.reset();
s = useLessonStore.getState();
assert(!s.speakingDisabled, 'reset clears flag');
s.setExercises(session as never);
s.setPhase('production');
s.disableSpeaking();
assert(useLessonStore.getState().exercises.length === session.length, 'production list untouched');

console.log('test-speaking-disabled: all passed');
