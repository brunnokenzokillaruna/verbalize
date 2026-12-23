import type { CheckpointWindowItem } from '@/lib/curriculum/checkpointWindow';
import type { ExerciseTypeId } from '@/lib/practiceExercises/constants';
import type {
  CheckpointSessionResult,
  Exercise,
  LessonMistakeDocument,
  ReviewChallengeResult,
  ReviewTopic,
} from '@/types';

/** Points trained per review, and challenges per point. */
export const REVIEW_TOPIC_COUNT = 3;
export const CHALLENGES_PER_TOPIC = 2;

/** What the client sends about an open mistake (Firestore documents hold a Timestamp). */
export type ReviewMistake = Pick<
  LessonMistakeDocument,
  'id' | 'grammarFocus' | 'mistakeContext' | 'lessonId' | 'level'
>;

/** A point chosen for the review, before the model writes its example and rule. */
export interface ReviewTopicSeed extends Pick<ReviewTopic, 'grammarFocus' | 'lessonId' | 'mistakeId'> {
  mistakeContext?: string;
  level?: LessonMistakeDocument['level'];
}

export function toReviewMistakes(mistakes: LessonMistakeDocument[]): ReviewMistake[] {
  return mistakes.map(({ id, grammarFocus, mistakeContext, lessonId, level }) => ({
    id,
    grammarFocus,
    mistakeContext,
    lessonId,
    level,
  }));
}

/** Evenly spaced picks, so the filler topics span the whole block. */
function sampleEvenly<T>(items: T[], count: number): T[] {
  if (count <= 0) return [];
  if (items.length <= count) return items;
  if (count === 1) return [items[Math.floor(items.length / 2)]!];
  return Array.from(
    { length: count },
    (_, i) => items[Math.round((i * (items.length - 1)) / (count - 1))]!,
  );
}

/**
 * Chooses what the review trains: the learner's mistakes from this block first,
 * then their oldest pending mistakes, then grammar of the block to fill the rest.
 */
export function pickReviewTopics(
  window: CheckpointWindowItem[],
  mistakes: ReviewMistake[],
  count = REVIEW_TOPIC_COUNT,
): ReviewTopicSeed[] {
  const windowIds = new Set(window.map((item) => item.id));
  // Older versions of the review saved a failed review itself as a "mistake".
  const usable = mistakes.filter((m) => m.grammarFocus.trim() && !/^Lições \d/.test(m.grammarFocus));
  const ordered = [
    ...usable.filter((m) => windowIds.has(m.lessonId)),
    // `mistakes` comes newest first.
    ...usable.filter((m) => !windowIds.has(m.lessonId)).reverse(),
  ];

  const picked: ReviewTopicSeed[] = [];
  const seen = new Set<string>();
  const add = (seed: ReviewTopicSeed) => {
    if (picked.length >= count || seen.has(seed.grammarFocus)) return;
    seen.add(seed.grammarFocus);
    picked.push(seed);
  };

  for (const m of ordered) {
    add({
      grammarFocus: m.grammarFocus,
      lessonId: m.lessonId,
      level: m.level,
      mistakeId: m.id,
      mistakeContext: m.mistakeContext,
    });
  }

  const fresh = window.filter((item) => !seen.has(item.grammarFocus));
  const structures = fresh.filter((item) => item.tag === 'GRAM' || item.tag === 'VERB');
  const toSeed = ({ grammarFocus, id }: CheckpointWindowItem) => ({ grammarFocus, lessonId: id });
  sampleEvenly(structures, count - picked.length).map(toSeed).forEach(add);
  fresh.map(toSeed).forEach(add);
  return picked;
}

const RECOGNITION_TYPES: ExerciseTypeId[] = [
  'grammar-trap',
  'context-choice',
  'sentence-builder',
  'bridge-choice',
];
const PRODUCTION_TYPES: ExerciseTypeId[] = ['reverse-translation', 'listen-and-respond'];

/** Types the review can use whatever the learner's level. */
export const REVIEW_EXERCISE_TYPES: ReadonlySet<ExerciseTypeId> = new Set([
  ...RECOGNITION_TYPES,
  ...PRODUCTION_TYPES,
]);

/**
 * The review's challenges in order: first recognise each point, then produce it,
 * with a different format for each point.
 */
export function planReviewChallenges(
  topicCount: number,
): Array<{ topicIndex: number; type: ExerciseTypeId }> {
  return [RECOGNITION_TYPES, PRODUCTION_TYPES].flatMap((types) =>
    Array.from({ length: topicCount }, (_, i) => ({
      topicIndex: i,
      type: types[i % types.length]!,
    })),
  );
}

interface TopicOutcome {
  topic: ReviewTopic;
  /** First challenge of the point answered wrong. */
  missed?: Exercise;
  /** Every challenge of the point was done and right, so its mistake can be forgotten. */
  cleared: boolean;
}

function topicOutcomes(
  session: CheckpointSessionResult,
  results: ReviewChallengeResult[],
): TopicOutcome[] {
  return session.topics.map((topic, topicIndex) => {
    const own = results.filter((r) => session.exerciseTopics[r.exerciseIndex] === topicIndex);
    const total = session.exerciseTopics.filter((t) => t === topicIndex).length;
    const wrong = own.find((r) => !r.correct);
    return {
      topic,
      missed: wrong && session.productionExercises[wrong.exerciseIndex],
      cleared: !wrong && total >= CHALLENGES_PER_TOPIC && own.length === total,
    };
  });
}

/** Splits the points between what is solid now and what the next review brings back. */
export function summarizeTopicResults(
  session: CheckpointSessionResult,
  results: ReviewChallengeResult[],
): { mastered: ReviewTopic[]; comingBack: ReviewTopic[] } {
  const comesBack = ({ topic, missed, cleared }: TopicOutcome) =>
    !!missed || (!!topic.mistakeId && !cleared);
  const outcomes = topicOutcomes(session, results);
  return {
    mastered: outcomes.filter((o) => !comesBack(o)).map((o) => o.topic),
    comingBack: outcomes.filter(comesBack).map((o) => o.topic),
  };
}

export type MistakeUpdate =
  | { type: 'clear'; topic: ReviewTopic; mistakeId: string }
  | { type: 'save'; topic: ReviewTopic; exercise: Exercise };

/** What to write in the learner's saved mistakes once the challenges are over. */
export function planMistakeUpdates(
  session: CheckpointSessionResult,
  results: ReviewChallengeResult[],
): MistakeUpdate[] {
  return topicOutcomes(session, results).flatMap(({ topic, missed, cleared }): MistakeUpdate[] => {
    if (missed) return [{ type: 'save', topic, exercise: missed }];
    if (cleared && topic.mistakeId) return [{ type: 'clear', topic, mistakeId: topic.mistakeId }];
    return [];
  });
}
