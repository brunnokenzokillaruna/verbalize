import { z } from 'zod';

const timeRange = z.tuple([z.number().nonnegative(), z.number().positive()]);

const podcastLine = z.object({
  id: z.string(),
  /** A character with a fixed voice (lib/characterVoices). */
  speaker: z.string(),
  text: z.string(),
  pt: z.string(),
  /** What the voice reads when it is not just `text`: with emotion tags such as "[laughs]". */
  say: z.string().optional(),
  /** When each word of `text` (see `songWords`) is said. Written by scripts/podcast-audio.ts. */
  times: z.array(timeRange),
});

const picture = z.object({ src: z.string(), alt: z.string() });

const question = z.object({
  text: z.string(),
  options: z.array(z.string()).length(3),
  answer: z.string(),
  why: z.string(),
});

const ending = z.object({
  text: z.string(),
  pt: z.string(),
  right: z.boolean(),
  /** Null: the picture of the episode. */
  image: picture.nullable(),
  lines: z.array(podcastLine).min(1),
});

export const podcastSchema = z.object({
  id: z.string(),
  language: z.enum(['fr', 'en']),
  /** Any lesson of the theme this episode belongs to: theme numbers shift, lesson ids do not. */
  themeLessonId: z.string(),
  title: z.string(),
  titlePt: z.string(),
  /** What the learner gets out of it, shown on the first screen. */
  goal: z.string(),
  image: picture,
  /** The conversation. Null until it is recorded: the episode stays out of the passport. */
  audioSrc: z.string().nullable(),
  duration: z.number().nonnegative(),
  words: z
    .array(z.object({ word: z.string(), pt: z.string() }))
    .min(4)
    .max(10),
  /** The one thing to find out while listening without the text. */
  question,
  lines: z.array(podcastLine).min(8),
  /** Each one can replay the line that answers it. */
  checks: z.array(question.extend({ lineId: z.string() })).length(3),
  /** The scene goes on, and the learner decides how it ends. */
  choice: z.object({
    /** Said by Tuca. */
    prompt: z.string(),
    /** Who the learner listens to first. */
    caller: z.string(),
    /** A phone call, or someone right there. */
    onPhone: z.boolean(),
    /** One file with the call and the three endings, played by stretches. */
    audioSrc: z.string().nullable(),
    lines: z.array(podcastLine).min(1),
    endings: z.array(ending).length(3),
  }),
});

export type PodcastLesson = z.infer<typeof podcastSchema>;
export type PodcastLine = PodcastLesson['lines'][number];
export type PodcastEnding = PodcastLesson['choice']['endings'][number];
