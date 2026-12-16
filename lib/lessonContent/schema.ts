import { z } from 'zod';

/**
 * Prepared lesson content: the Grammar Bridge and a bank of practice exercises,
 * generated once offline from the lesson spec, reviewed by a strong model, and
 * stored in lib/curriculum/content/<lang>/<lessonId>.json. Every learner then
 * gets the same reviewed rule and exercises instead of a fresh, unchecked draft.
 */
export const lessonContentSchema = z.object({
  lessonId: z.string().min(1),
  language: z.enum(['fr', 'en']),
  level: z.string().min(1),
  /** Model that reviewed the content, and when. */
  reviewedBy: z.string().min(1),
  reviewedAt: z.string().min(1),
  /** Normalized GrammarBridgeResult, without dialogueExample (the dialogue is still per learner). */
  grammarBridge: z.record(z.string(), z.unknown()).nullable(),
  /** Reviewed exercises; the app picks PRACTICE_EXERCISE_COUNT of them per session. */
  exercises: z
    .array(z.object({ type: z.string().min(1), data: z.record(z.string(), z.unknown()) }))
    .default([]),
});

export type LessonContent = z.infer<typeof lessonContentSchema>;
