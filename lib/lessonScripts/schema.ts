import { z } from 'zod';

/**
 * A prepared lesson: everything the learner sees, written ahead of time in the
 * stages of its own lesson type (DIAL: ouvir, adivinhar, ler, atuar; VOC:
 * explorar, memória, escutar, descrever). Stored in Firestore
 * (`lesson_scripts/{lessonId}`), seeded by lib/lessonScripts/content.
 */

const text = z.string().trim().min(1);

const choiceItem = z.object({
  id: text,
  question: text,
  options: z.array(text).min(2).max(4),
  answer: z.number().int().min(0),
  right: text,
  hint: text,
});

const listenStage = z.object({
  type: z.literal('listen'),
  label: text,
  cta: text,
  title: text,
  subtitle: text,
  image: text,
  prompt: text,
  options: z.array(text).min(3),
  answers: z.array(text).min(1),
});

const guessStage = z.object({
  type: z.literal('guess'),
  label: text,
  cta: text,
  title: text,
  image: text,
  items: z.array(choiceItem).min(1),
});

const readStage = z.object({
  type: z.literal('read'),
  label: text,
  cta: text,
  title: text,
  notes: z.array(z.object({ line: text, phrase: text, pt: text })),
  tip: text,
});

const actStage = z.object({
  type: z.literal('act'),
  label: text,
  cta: text,
  title: text,
  setup: text,
  speaker: text,
  /** Said by Tuca when every turn is done. */
  done: text,
  turns: z
    .array(
      z.object({
        id: text,
        cue: text,
        cuePt: text,
        task: text,
        model: text,
        alsoOk: z.array(text),
        mustHave: z.array(text).min(1),
        help: text,
      }),
    )
    .min(1),
});

const exploreStage = z.object({
  type: z.literal('explore'),
  label: text,
  cta: text,
  title: text,
});

const memoryStage = z.object({
  type: z.literal('memory'),
  label: text,
  cta: text,
  title: text,
  articles: z.object({
    title: text,
    options: z.array(text).min(2),
    items: z.array(z.object({ id: text, noun: text, answer: text })).min(1),
  }),
});

const listenTapStage = z.object({
  type: z.literal('listen-tap'),
  label: text,
  cta: text,
  title: text,
  items: z
    .array(z.object({ id: text, audio: text, pt: text, question: text, answer: text }))
    .min(1),
});

const describeStage = z.object({
  type: z.literal('describe'),
  label: text,
  cta: text,
  title: text,
  /** Said by Tuca when every step is done. */
  done: text,
  steps: z
    .array(
      z.discriminatedUnion('kind', [
        z.object({
          kind: z.literal('complete'),
          id: text,
          sentence: text,
          pt: text,
          options: z.array(text).min(2),
          answer: text,
          hint: text,
        }),
        z.object({
          kind: z.literal('order'),
          id: text,
          words: z.array(text).min(2),
          pt: text,
          answer: text,
          hint: text,
        }),
        z.object({
          kind: z.literal('speak'),
          id: text,
          task: text,
          model: z.array(text).min(1),
          mustHave: z.array(text).min(1),
          help: text,
        }),
      ]),
    )
    .min(1),
});

export const lessonStageSchema = z.discriminatedUnion('type', [
  listenStage,
  guessStage,
  readStage,
  actStage,
  exploreStage,
  memoryStage,
  listenTapStage,
  describeStage,
]);

export const lessonScriptSchema = z.object({
  lessonId: text,
  language: z.enum(['fr', 'en']),
  tag: z.enum(['GRAM', 'VOC', 'PRON', 'DIAL', 'MISS', 'VERB', 'EXPR', 'CULT', 'REVIEW']),
  /** The question of the opening screen. */
  question: text,
  goal: text,
  startLabel: text,
  /** Items saved to the learner's vocabulary when the lesson ends. */
  newItems: z
    .array(
      z.object({
        word: text,
        pt: text,
        kind: z.enum(['word', 'chunk', 'collocation', 'expression', 'phrasal_verb']),
        image: text.optional(),
      }),
    )
    .min(1),
  cast: z.array(z.object({ id: text, name: text, image: text })),
  dialogue: z.array(z.object({ id: text, who: text, text, pt: text, sceneBreak: text.optional() })),
  /** The illustrated scene of a VOC lesson. Positions are percentages of the scene box. */
  scene: z
    .object({
      background: text,
      alt: text,
      /** Decoration only: drawn over the background, not tappable. */
      figures: z.array(
        z.object({
          image: text,
          x: z.number(),
          top: z.number(),
          width: z.number(),
          clipBottom: z.number(),
        }),
      ),
      objects: z.array(
        z.object({
          word: text,
          pt: text,
          sentence: text,
          sentencePt: text,
          note: text,
          /** Picture of the object alone (memory cards). */
          image: text,
          x: z.number(),
          y: z.number(),
          width: z.number(),
          height: z.number(),
          /** true: already painted in the background, only the tap area is placed. */
          inBackground: z.boolean().optional(),
        }),
      ),
      facts: z.array(text),
      notInScene: z.array(text),
    })
    .nullable(),
  stages: z.array(lessonStageSchema).min(1),
});

export type LessonScript = z.infer<typeof lessonScriptSchema>;
export type ScriptStage = LessonScript['stages'][number];
export type StageOf<T extends ScriptStage['type']> = Extract<ScriptStage, { type: T }>;
export type ScriptScene = NonNullable<LessonScript['scene']>;

/** `testing`: still checked after learners finish it. `stable`: checks stopped. */
export type LessonScriptStatus = 'testing' | 'stable';

export interface LoadedLessonScript {
  script: LessonScript;
  version: number;
  status: LessonScriptStatus;
  /** False when the database is not set up: reports cannot be saved. */
  canReport: boolean;
}

/** What happened on one item, sent (without the learner's id) when the lesson ends. */
export interface ScriptItemSignal {
  itemId: string;
  firstTry: boolean;
  /** A free answer the evaluator refused, so the check can tell if it was in fact fine. */
  refusedAnswer?: string;
}
