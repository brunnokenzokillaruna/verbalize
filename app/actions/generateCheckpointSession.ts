'use server';

import { callGeminiJSON } from '@/services/gemini';
import {
  pickReviewTopics,
  planReviewChallenges,
  REVIEW_EXERCISE_TYPES,
  type ReviewMistake,
} from '@/lib/curriculum/checkpointAssessment';
import { getCheckpointWindow } from '@/lib/curriculum/checkpointWindow';
import { checkpointSessionSchema } from '@/lib/schemas/checkpoint';
import { validateAndSanitizeExercises } from '@/lib/practiceExercises/validateGeneratedExercises';
import { gateExerciseAnswerKeys } from '@/lib/practiceExercises/verifyAnswerKeys';
import { LANG_LABEL, LEVEL_EXERCISE_DESCRIPTORS } from '@/lib/practiceExercises/constants';
import { buildTypeDescriptions } from '@/lib/practiceExercises/exerciseTypeDescriptions';
import type {
  CheckpointSessionResult,
  Exercise,
  ProficiencyLevel,
  ReviewTopic,
  SupportedLanguage,
} from '@/types';

/** A review with fewer challenges than this isn't worth showing. */
const MIN_CHALLENGES = 3;
/** Lessons before the review that belong to its two themes. */
const REVIEW_WINDOW = 11;

interface GenerateCheckpointSessionParams {
  language: SupportedLanguage;
  level: ProficiencyLevel;
  lessonId: string;
  theme: string;
  knownVocabulary: string[];
  /** The learner's open mistakes, newest first. */
  mistakes?: ReviewMistake[];
  /** Lessons of the block the learner has not done (new optional ones). */
  skippedLessonIds?: string[];
}

/**
 * Builds a REVIEW session: three points (the learner's own mistakes first) and
 * short, varied challenges on each of them.
 */
export async function generateCheckpointSession(
  params: GenerateCheckpointSessionParams,
): Promise<CheckpointSessionResult | null> {
  const { language, level } = params;
  const skipped = new Set(params.skippedLessonIds ?? []);
  const window = getCheckpointWindow(language, params.lessonId, REVIEW_WINDOW).filter(
    (item) => !skipped.has(item.id),
  );
  const seeds = pickReviewTopics(window, params.mistakes ?? []);
  if (seeds.length === 0) return null;

  const plan = planReviewChallenges(seeds.length);
  const lang = LANG_LABEL[language];
  const typeDescriptions = buildTypeDescriptions(lang);
  const usedTypes = [...new Set(plan.map((slot) => slot.type))];

  const topicsBlock = seeds
    .map((seed, i) => {
      const context = seed.mistakeContext?.trim().slice(0, 300);
      return `${i}. ${seed.grammarFocus.slice(0, 200)}${context ? `\n   The learner got this wrong: ${context}` : ''}`;
    })
    .join('\n');
  const planBlock = plan.map((slot, i) => `${i + 1}. topicIndex ${slot.topicIndex}, type "${slot.type}"`).join('\n');

  const systemPrompt = `You write short remedial practice for Brazilian Portuguese speakers learning ${lang}. Return ONLY valid JSON matching the schema. No markdown.`;

  const prompt = `The learner is reviewing the points below, most of them because they made a mistake. Write a one-line reminder of each point and short challenges that make them get it right this time.

LEVEL: ${LEVEL_EXERCISE_DESCRIPTORS[level]}
THEME of the last lessons (use it for situations when it fits): ${params.theme}

POINTS:
${topicsBlock}

Known vocabulary (prefer these words): ${params.knownVocabulary.slice(-80).join(', ') || '(beginner)'}

Return JSON:
{
  "topics": [
    {
      "topicIndex": 0,
      "example": "One short, correct, natural ${lang} sentence that shows the point",
      "translationPt": "Its Brazilian Portuguese translation",
      "rulePt": "The rule in ONE short, simple PT-BR sentence (max 18 words). No jargon, no lists"
    }
  ],
  "challenges": [
    { "topicIndex": 0, "type": "…", "data": { "…fields of that type…": "…" } }
  ]
}

"topics": exactly ${seeds.length} items, one per point, in the same order.
"challenges": exactly ${plan.length} items, in this order:
${planBlock}

Fields of each type:
${usedTypes.map((type) => typeDescriptions[type]).join('\n')}

Rules:
- Each challenge must be impossible to get right without applying its point.
- Where the learner's mistake is given, aim at that same confusion with a NEW sentence. Never repeat the sentence of the mistake.
- Never reuse a "topics" example sentence, or the same sentence twice, in the challenges: the learner has just read the examples.
- Every sentence is something a person would really say in daily life.
- Only test the points above. Do not require structures above the learner's level.`;

  try {
    const raw = await callGeminiJSON<unknown>(prompt, systemPrompt, 8192, undefined, 'standard');
    const parsed = checkpointSessionSchema.safeParse(raw);
    if (!parsed.success) {
      console.error('[generateCheckpointSession] Schema validation failed:', parsed.error.flatten());
      return null;
    }

    const topics: ReviewTopic[] = [];
    for (const [i, seed] of seeds.entries()) {
      const written = parsed.data.topics.find((topic) => topic.topicIndex === i);
      if (!written) {
        console.error(`[generateCheckpointSession] Missing reminder for point ${i}`);
        return null;
      }
      topics.push({
        grammarFocus: seed.grammarFocus,
        lessonId: seed.lessonId,
        level: seed.level ?? level,
        // Firestore rejects undefined values, so the key is left out.
        ...(seed.mistakeId && { mistakeId: seed.mistakeId }),
        example: written.example,
        translationPt: written.translationPt,
        rulePt: written.rulePt,
      });
    }

    // Checked one by one so each challenge keeps its link to the point it trains.
    const topicOf = new Map<Exercise, number>();
    const checked = await Promise.all(
      parsed.data.challenges
        .filter((challenge) => challenge.topicIndex < topics.length)
        .map(async ({ topicIndex, type, data }) => {
          const [exercise] = await validateAndSanitizeExercises(
            [{ type, data } as unknown as Exercise],
            new Set(REVIEW_EXERCISE_TYPES),
            language,
            { level },
          );
          if (exercise) topicOf.set(exercise, topicIndex);
          return exercise;
        }),
    );
    const exercises = await gateExerciseAnswerKeys(
      checked.filter((exercise): exercise is Exercise => !!exercise),
      language,
    );
    if (exercises.length < MIN_CHALLENGES) {
      console.error(`[generateCheckpointSession] Only ${exercises.length} valid challenges`);
      return null;
    }

    return {
      topics,
      productionExercises: exercises,
      exerciseTopics: exercises.map((exercise) => topicOf.get(exercise) ?? 0),
    };
  } catch (err) {
    console.error('[generateCheckpointSession] Error:', err);
    return null;
  }
}
