import { z } from 'zod';

const reviewTopicSchema = z.object({
  topicIndex: z.number().int().min(0),
  example: z.string().trim().min(1),
  translationPt: z.string().trim().min(1),
  rulePt: z.string().trim().min(1),
});

const reviewChallengeSchema = z.object({
  topicIndex: z.number().int().min(0),
  type: z.string(),
  data: z.record(z.string(), z.unknown()),
});

/** What the model returns for a REVIEW session. */
export const checkpointSessionSchema = z.object({
  topics: z.array(reviewTopicSchema).min(1),
  challenges: z.array(reviewChallengeSchema).min(2),
});
