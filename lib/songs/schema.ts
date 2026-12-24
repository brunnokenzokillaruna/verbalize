import { z } from 'zod';

const timeRange = z.tuple([z.number().nonnegative(), z.number().positive()]);

const songLine = z.object({
  id: z.string(),
  section: z.enum(['verse', 'chorus', 'bridge', 'outro']),
  text: z.string(),
  pt: z.string(),
  /** When each word of `text` (see `songWords`) is sung: start and end, in seconds. */
  times: z.array(timeRange).min(1),
});

const songGap = z.object({
  lineId: z.string(),
  /** The word left out, without punctuation. */
  answer: z.string(),
  /** Three choices, the answer included. */
  options: z.array(z.string()).length(3),
  /** Said when the learner gets it right. */
  why: z.string(),
});

export const songLessonSchema = z.object({
  id: z.string(),
  language: z.enum(['fr', 'en']),
  /** Any lesson of the theme this song belongs to: theme numbers shift, lesson ids do not. */
  themeLessonId: z.string(),
  title: z.string(),
  titlePt: z.string(),
  /** What the learner gets out of it, shown on the first screen. */
  goal: z.string(),
  /** Null until the final recording exists: the song stays out of the passport. */
  audioSrc: z.string().nullable(),
  duration: z.number().positive(),
  image: z.object({ src: z.string(), alt: z.string() }).nullable(),
  keywords: z
    .array(z.object({ word: z.string(), pt: z.string() }))
    .min(4)
    .max(5),
  question: z.object({
    text: z.string(),
    options: z.array(z.string()).length(3),
    answer: z.string(),
    why: z.string(),
  }),
  lines: z.array(songLine).min(4),
  gaps: z.array(songGap).length(4),
  /** Lines of the chorus the learner sings at the end. */
  singLineIds: z.array(z.string()).min(2),
});

export type SongLesson = z.infer<typeof songLessonSchema>;
export type SongLine = SongLesson['lines'][number];
export type SongGap = SongLesson['gaps'][number];

/** Splits a line into sung words. French "!", "?" and "« »" stay with their word. */
export function songWords(text: string): string[] {
  return text.match(/(?:«\s)?\S+(?:\s[!?;:»]\S*)*/g) ?? [];
}

/** The word without the punctuation around it, for comparing with an answer. */
export function bareWord(word: string): string {
  return word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
}

type Timed = Pick<SongLine, 'times'>;
export const lineStart = (line: Timed) => line.times[0][0];
export const lineEnd = (line: Timed) => line.times[line.times.length - 1][1];
