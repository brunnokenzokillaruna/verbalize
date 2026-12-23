/**
 * REVIEW lessons: which points are trained, the challenges of each one and what
 * happens to the learner's saved mistakes afterwards. No Gemini call.
 * Run: npx tsx test-review-mistakes.ts
 */
import assert from 'node:assert/strict';
import { FRENCH_LESSONS } from './lib/curriculum/french';
import {
  pickReviewTopics,
  planMistakeUpdates,
  planReviewChallenges,
  summarizeTopicResults,
  type ReviewMistake,
} from './lib/curriculum/checkpointAssessment';
import { getCheckpointWindow } from './lib/curriculum/checkpointWindow';
import { useLessonStore } from './store/lessonStore';
import type { CheckpointSessionResult, Exercise } from './types';

const review = FRENCH_LESSONS.find((l) => l.tag === 'REVIEW' && l.theme.startsWith('Tema 10:'))!;
const window = getCheckpointWindow('fr', review.id, 11);
const mistake = (id: string, grammarFocus: string, lessonId: string): ReviewMistake => ({
  id,
  grammarFocus,
  lessonId,
  level: 'A1',
  mistakeContext: 'ctx',
});

// ── Topics ───────────────────────────────────────────────────────────────────
const none = pickReviewTopics(window, []);
assert.equal(none.length, 3, 'no mistakes → three points of the block');
assert.ok(none.every((t) => !t.mistakeId && window.some((w) => w.id === t.lessonId)));

const mistakes = [
  mistake('new-out', 'Fora do bloco, recente', 'fr-a1-v5-002'),
  mistake('in', window[3]!.grammarFocus, window[3]!.id),
  mistake('old-out', 'Fora do bloco, antigo', 'fr-a1-v5-001'),
  mistake('legacy', 'Lições 1–11: ouvir, produzir e falar', 'fr-a1-v5-012'),
];
assert.deepEqual(
  pickReviewTopics(window, mistakes).map((t) => t.mistakeId),
  ['in', 'old-out', 'new-out'],
  "block's mistake first, then the oldest; a failed old checkpoint is not a point",
);
const one = pickReviewTopics(window, [mistakes[1]!]);
assert.equal(one.length, 3, 'one mistake → filled up with the block');
assert.equal(new Set(one.map((t) => t.grammarFocus)).size, 3, 'no repeated point');
assert.deepEqual(pickReviewTopics([], []), [], 'nothing to review');

for (const lesson of FRENCH_LESSONS.filter((l) => l.tag === 'REVIEW')) {
  assert.equal(pickReviewTopics(getCheckpointWindow('fr', lesson.id, 11), []).length, 3, lesson.id);
}

// ── Challenges ───────────────────────────────────────────────────────────────
const plan = planReviewChallenges(3);
assert.equal(plan.length, 6);
assert.equal(new Set(plan.map((p) => p.type)).size, 5, 'five different formats');
assert.equal(plan.filter((p) => p.type === 'listen-and-respond').length, 1, 'one spoken answer');
for (const i of [0, 1, 2]) assert.equal(plan.filter((p) => p.topicIndex === i).length, 2);

// ── Results ──────────────────────────────────────────────────────────────────
const session: CheckpointSessionResult = {
  topics: ['a', 'b', 'c'].map((grammarFocus, i) => ({
    grammarFocus,
    lessonId: `l${i}`,
    level: 'A1',
    ...(i < 2 && { mistakeId: `m-${grammarFocus}` }),
    example: 'x',
    translationPt: 'x',
    rulePt: 'x',
  })),
  productionExercises: plan.map(({ type }, i) => ({ type, data: { i } }) as unknown as Exercise),
  exerciseTopics: plan.map((p) => p.topicIndex),
};
const answers = (...correct: boolean[]) => correct.map((c, exerciseIndex) => ({ exerciseIndex, correct: c }));
const names = (r: ReturnType<typeof summarizeTopicResults>) => [
  r.mastered.map((t) => t.grammarFocus).join(''),
  r.comingBack.map((t) => t.grammarFocus).join(''),
];

const allRight = answers(true, true, true, true, true, true);
assert.deepEqual(names(summarizeTopicResults(session, allRight)), ['abc', '']);
assert.deepEqual(
  planMistakeUpdates(session, allRight).map((u) => u.type === 'clear' && u.mistakeId),
  ['m-a', 'm-b'],
  'mastered mistakes are forgotten',
);

const mixed = answers(true, true, true, false, true, false);
assert.deepEqual(names(summarizeTopicResults(session, mixed)), ['b', 'ac']);
assert.deepEqual(
  planMistakeUpdates(session, mixed).map((u) => `${u.type}:${u.topic.grammarFocus}`),
  ['save:a', 'clear:b', 'save:c'],
  'a wrong answer is saved under the real point, with its own lesson',
);

// ── Skipping speech does not clear a mistake ─────────────────────────────────
const store = useLessonStore.getState();
store.reset();
store.setCheckpointSession(session);
for (let i = 0; i < 6; i++) {
  useLessonStore.getState().recordCheckpointProduction(true, session.productionExercises[i]!.type === 'listen-and-respond');
  useLessonStore.getState().nextCheckpointProduction();
}
const { checkpointResults } = useLessonStore.getState();
assert.equal(checkpointResults.length, 5, 'the skipped item is not a result');
assert.deepEqual(names(summarizeTopicResults(session, checkpointResults)), ['ac', 'b']);
assert.deepEqual(planMistakeUpdates(session, checkpointResults).map((u) => u.topic.grammarFocus), ['a']);

console.log('test-review-mistakes: all passed');
