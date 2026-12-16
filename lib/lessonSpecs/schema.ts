import { z } from 'zod';

/**
 * Lesson spec ("ficha da lição"): what a lesson must teach, written once offline
 * by a strong model, reviewed, and stored in lib/lessonSpecs/<lang>/<lessonId>.json.
 * The live generators (hook, Grammar Bridge, practice) follow it instead of
 * guessing the content from the curriculum's short focus title.
 */

const example = z.object({
  target: z.string().min(1),
  pt: z.string().min(1),
});

export const lessonSpecFormSchema = z.object({
  /** e.g. "même si + indicatif", "Present perfect (have/has + past participle)". */
  name: z.string().min(1),
  /** When the learner uses it, in simple PT-BR. */
  whenToUse: z.string().min(1),
  /** Formula with real pieces: "[même si] + [verbo no indicativo]". */
  pattern: z.string().min(1),
  /** How Portuguese says the same thing (and where it differs). */
  ptEquivalent: z.string().min(1),
  example,
});

export const lessonSpecTrapSchema = z.object({
  wrong: z.string().min(1),
  right: z.string().min(1),
  /** The Portuguese sentence the learner has in mind when making the mistake. */
  ptThought: z.string().min(1),
  why: z.string().min(1),
});

export const lessonSpecSentenceSchema = z.object({
  target: z.string().min(1),
  pt: z.string().min(1),
  /** Which form (by name) the sentence shows. */
  form: z.string().min(1),
  note: z.string().optional(),
});

export const lessonSpecSchema = z.object({
  lessonId: z.string().min(1),
  language: z.enum(['fr', 'en']),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  /** One or two PT-BR sentences: what the learner walks away able to do. */
  focusSummary: z.string().min(1),
  forms: z.array(lessonSpecFormSchema).min(1).max(8),
  /** The choice the learner must learn to make (or how to use the single form right). */
  mainContrast: z.string().min(1),
  brazilianTraps: z.array(lessonSpecTrapSchema).min(1).max(4),
  modelSentences: z.array(lessonSpecSentenceSchema).min(8).max(16),
  /** Related points NOT taught here (other lessons cover them). */
  outOfScope: z.array(z.string()).max(8),
  visualHint: z.enum(['timeline', 'decision', 'table']).nullable(),
});

export type LessonSpec = z.infer<typeof lessonSpecSchema>;
export type LessonSpecForm = z.infer<typeof lessonSpecFormSchema>;
