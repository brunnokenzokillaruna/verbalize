import { z } from 'zod';

/**
 * A prepared lesson: everything the learner sees, written ahead of time in the
 * stages of its own lesson type (DIAL: ouvir, adivinhar, ler, atuar; VOC:
 * explorar, memória, escutar, descrever; and so on for each type). Stored in Firestore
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
        /** Who says the cue, when it is not the speaker of the stage. */
        speaker: text.optional(),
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
  /** The words on the cards, when the scene has too many for one game. */
  words: z.array(text).min(3).optional(),
  /** Left out when the words take no article, like numbers. */
  articles: z
    .object({
      title: text,
      options: z.array(text).min(2),
      items: z.array(z.object({ id: text, noun: text, answer: text })).min(1),
    })
    .optional(),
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

/** Something the learner says or writes freely, checked against a model. */
const freePrompt = z.object({
  id: text,
  task: text,
  /** The first one is shown when the learner asks for the answer. */
  models: z.array(text).min(1),
  mustHave: z.array(text).min(1),
  help: text,
});

const gapItem = z.object({
  id: text,
  sentence: text,
  pt: text,
  options: z.array(text).min(2).max(4),
  answer: text,
  hint: text,
});

const header = { label: text, cta: text, title: text };

/* Gramática: the learner sees the pattern before anyone states the rule. */

const tone = z.enum(['blue', 'pink', 'yellow', 'grey']);

const observeStage = z.object({
  ...header,
  type: z.literal('observe'),
  subtitle: text,
  sentences: z
    .array(z.object({ before: text, mark: text, after: text, pt: text, tone, base: text }))
    .min(2)
    .max(4),
  clue: text,
});

const discoverStage = z.object({
  ...header,
  type: z.literal('discover'),
  subtitle: text,
  items: z.array(gapItem.extend({ base: text, right: text })).min(1),
});

const ruleStage = z.object({
  ...header,
  type: z.literal('rule'),
  subtitle: text,
  rows: z.array(z.object({ from: text, to: text, example: text, pt: text, tone })).min(1),
  note: text,
  tip: text,
});

const trapStage = z.object({
  ...header,
  type: z.literal('trap'),
  subtitle: text,
  items: z.array(choiceItem).min(1),
});

const createStage = z.object({
  ...header,
  type: z.literal('create'),
  subtitle: text,
  prompts: z
    .array(
      freePrompt.extend({
        /** Up to three words this one sentence needs, never the form the lesson trains. */
        words: z
          .array(z.object({ word: text, pt: text }))
          .max(3)
          .optional(),
      }),
    )
    .min(1),
  done: text,
});

/* Verbos: a workout, from pictures to speed to real sentences. */

const actionStage = z.object({
  ...header,
  type: z.literal('action'),
  subtitle: text,
  scenes: z.array(z.object({ image: text, sentence: text, pt: text })).min(2),
  tip: text,
});

const buildStage = z.object({
  ...header,
  type: z.literal('build'),
  subtitle: text,
  rows: z
    .array(
      z.object({
        id: text,
        pronoun: text,
        stem: text,
        /** "–" when the form has no ending. */
        ending: text,
        options: z.array(text).min(2).max(4),
        audio: text,
        hint: text,
      }),
    )
    .min(2),
  tip: text,
});

const sprintStage = z.object({
  ...header,
  type: z.literal('sprint'),
  verb: text,
  seconds: z.number().int().min(20).max(120),
  items: z
    .array(
      z.object({ id: text, subject: text, options: z.array(text).min(2).max(4), answer: text }),
    )
    .min(4),
});

const useStage = z.object({
  ...header,
  type: z.literal('use'),
  subtitle: text,
  steps: z.array(gapItem.extend({ time: text, image: text })).min(1),
  prompt: freePrompt,
  done: text,
});

/* Expressões: a guess, the literal meaning, who you can say it to, a chat. */

const hunchStage = z.object({
  ...header,
  type: z.literal('hunch'),
  expression: text,
  literal: text,
  image: text,
  item: choiceItem,
});

const originStage = z.object({
  ...header,
  type: z.literal('origin'),
  subtitle: text,
  cards: z.array(z.object({ phrase: text, literal: text, meaning: text, story: text })).min(1),
});

const registerStage = z.object({
  ...header,
  type: z.literal('register'),
  subtitle: text,
  items: z
    .array(z.object({ id: text, to: text, says: text, pt: text, fits: z.boolean(), explain: text }))
    .min(2),
  scale: z.object({
    from: text,
    to: text,
    /** Position from 0 (`from`) to 100 (`to`). */
    marks: z.array(z.object({ phrase: text, at: z.number().min(0).max(100) })).min(2),
  }),
});

const chatStage = z.object({
  ...header,
  type: z.literal('chat'),
  contact: text,
  about: text,
  turns: z
    .array(
      z.object({
        id: text,
        incoming: text,
        incomingPt: text,
        options: z.array(text).min(2).max(4),
        answer: z.number().int().min(0),
        hint: text,
      }),
    )
    .min(1),
  last: z.object({ incoming: text, incomingPt: text, prompt: freePrompt }),
  done: text,
});

/* Pronúncia: ear, mouth, voice. Letters between { } are the sound being trained. */

const contrastStage = z.object({
  ...header,
  type: z.literal('contrast'),
  subtitle: text,
  items: z
    .array(
      z.object({
        id: text,
        options: z.array(z.object({ word: text, pt: text })).length(2),
        answer: z.number().int().min(0).max(1),
      }),
    )
    .min(2),
  hint: text,
});

const mouthStage = z.object({
  ...header,
  type: z.literal('mouth'),
  subtitle: text,
  sounds: z
    .array(z.object({ word: text, pt: text, tongue: z.enum(['front', 'back']), caption: text }))
    .length(2),
  /** The air also goes out through the nose, with the lips open. */
  nasal: z.boolean().optional(),
  trickTitle: text,
  trick: z.array(text).min(2),
  /** Only when the list is not about combinations of letters. */
  spellingsTitle: text.optional(),
  spellingsSub: text.optional(),
  spellings: z.array(z.object({ letters: text, sound: text, words: z.array(text).min(1) })),
});

const recordStage = z.object({
  ...header,
  type: z.literal('record'),
  subtitle: text,
  items: z.array(z.object({ id: text, text, pt: text, tip: text })).min(1),
});

const twisterStage = z.object({
  ...header,
  type: z.literal('twister'),
  subtitle: text,
  id: text,
  text,
  pt: text,
  tip: text,
});

/* Missão: objectives to reach in a conversation where the other side is only heard. */

const briefingStage = z.object({
  ...header,
  type: z.literal('briefing'),
  subtitle: text,
  image: text,
  board: z.array(z.object({ time: text, place: text, info: text, gone: z.boolean() })),
  objectives: z.array(z.object({ id: text, label: text })).min(2),
  backpack: z.array(z.object({ word: text, pt: text })).min(1),
});

const missionStage = z.object({
  ...header,
  type: z.literal('mission'),
  speaker: text,
  turns: z
    .array(
      z.object({
        id: text,
        /** The objective this turn completes. */
        objective: text,
        cue: text,
        cuePt: text,
        prompt: freePrompt.omit({ id: true }),
      }),
    )
    .min(2),
  done: text,
});

const outcomeStage = z.object({
  ...header,
  type: z.literal('outcome'),
  subtitle: text,
  tip: text,
});

/* Cultura: a short illustrated story, then the learner's own view. */

const storyStage = z.object({
  ...header,
  type: z.literal('story'),
  narrator: text,
  pages: z
    .array(
      z.object({
        title: text,
        image: text,
        text,
        pt: text,
        notes: z.array(z.object({ phrase: text, pt: text })),
      }),
    )
    .min(1),
});

const truefalseStage = z.object({
  ...header,
  type: z.literal('truefalse'),
  subtitle: text,
  items: z
    .array(z.object({ id: text, statement: text, pt: text, isTrue: z.boolean(), explain: text }))
    .min(2),
});

const compareStage = z.object({
  ...header,
  type: z.literal('compare'),
  subtitle: text,
  there: text,
  rows: z
    .array(z.object({ topic: text, there: text, brazil: text, phrase: text, phrasePt: text }))
    .min(1),
  tip: text,
});

const opinionStage = z.object({
  ...header,
  type: z.literal('opinion'),
  subtitle: text,
  id: text,
  choices: z.array(z.object({ label: text, pt: text, model: text, help: text })).min(2),
  reasons: z.array(z.object({ phrase: text, pt: text })),
  task: text,
  mustHave: z.array(text).min(1),
  done: text,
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
  observeStage,
  discoverStage,
  ruleStage,
  trapStage,
  createStage,
  actionStage,
  buildStage,
  sprintStage,
  useStage,
  hunchStage,
  originStage,
  registerStage,
  chatStage,
  contrastStage,
  mouthStage,
  recordStage,
  twisterStage,
  briefingStage,
  missionStage,
  outcomeStage,
  storyStage,
  truefalseStage,
  compareStage,
  opinionStage,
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
  /** Verbs the lesson introduces, in the infinitive: saved to the learner's Verbos page. */
  verbs: z.array(z.object({ infinitive: text, pt: text })).optional(),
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
